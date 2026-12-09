import type { AtlasNode } from './data/model';

export interface Filters {
    year: number;
    kind: string;
    branch: string;
    query: string;
    certainty?: string;
}

export function norm(value: string) {
    return value
        .normalize('NFKC')
        .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[\s・･.'’\-_/]/g, '');
}

export function createIndex(nodes: AtlasNode[]) {
    return nodes.map(n => ({
        node: n,
        names: [n.zh, n.ja, n.en, ...n.aliases].map(norm),
        text: norm([
            n.zh,
            n.ja,
            n.en,
            ...n.aliases,
            n.branch,
            n.y > 20 ? '日间派 昼' : n.y < -20 ? '夜间派 夜' : '',
            n.kind === 'event' ? '传播事件' : n.x < 0 ? '洋乐' : '邦乐',
        ].join(' ')),
    }));
}

export function query(index: ReturnType<typeof createIndex>, f: Filters) {
    const q = norm(f.query);
    const scores: { node: AtlasNode; score: number }[] = [];
    for (const r of index) {
        const n = r.node;
        if (
            n.year > f.year ||
            (f.certainty && n.confidence !== f.certainty) ||
            (f.kind && n.kind !== f.kind) ||
            (f.branch && f.branch !== n.branch)
        ) {
            continue;
        }
        let score = q ? 0 : 1;
        if (q) {
            for (const [i, name] of r.names.entries()) {
                const weight = name === q ? (i < 3 ? 100 : 94) : name.startsWith(q) ? 80 : name.includes(q) ? 64 : 0;
                score = Math.max(score, weight);
                if (!score && q.length >= 4 && Math.abs(name.length - q.length) <= 1 && oneEdit(name, q)) {
                    score = 35;
                }
            }
            if (!score && r.text.includes(q)) {
                score = 24;
            }
        }
        if (score) scores.push({ node: n, score });
    }
    return scores.sort((a, b) => b.score - a.score).map(row => row.node);
}

export function oneEdit(a: string, b: string) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    let j = 0;
    let edits = 0;
    while (i < a.length && j < b.length) {
        if (a[i] === b[j]) {
            i++;
            j++;
            continue;
        }
        if (++edits > 1) return false;
        if (a.length >= b.length) i++;
        if (a.length <= b.length) j++;
    }
    return edits + a.length - i + b.length - j <= 1;
}
