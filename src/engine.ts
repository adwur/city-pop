import type { AtlasNode, Edge } from './data/model';
import { displayTitle } from './titles';
export const width = 1000, height = 532;
export const plot = { left: 64, right: 944, top: 52, bottom: 477 };
export interface Point {
    id: string;
    x: number;
    y: number;
    ax: number;
    ay: number;
}
export interface Label {
    id: string;
    text: string;
    x: number;
    y: number;
    w: number;
    h: number;
}
export interface Filters {
    year: number;
    kind: string;
    branch: string;
    query: string;
    certainty?: string;
}
export function norm(value: string) { return value.normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s・･.'’\-_/]/g, ''); }
export function createIndex(nodes: AtlasNode[]) {
    return nodes.map(n => ({ node: n, names: [n.zh, n.ja, n.en, ...n.aliases].map(norm), text: norm([n.zh, n.ja, n.en, ...n.aliases, n.branch, n.y > 20 ? '日间派 昼' : n.y < -20 ? '夜间派 夜' : '', n.kind === 'event' ? '传播事件' : n.x < 0 ? '洋乐' : '邦乐'].join(' ')) }));
}
export function query(index: ReturnType<typeof createIndex>, f: Filters) {
    const q = norm(f.query);
    const scores: {
        node: AtlasNode;
        score: number;
    }[] = [];
    for (const r of index) {
        const n = r.node;
        if (n.year > f.year || (f.certainty && n.confidence !== f.certainty) || (f.kind && n.kind !== f.kind) || (f.branch && n.branch !== f.branch))
            continue;
        let score = q ? 0 : 1;
        if (q) {
            for (const [i, name] of r.names.entries()) {
                const weight = name === q ? (i < 3 ? 100 : 94) : name.startsWith(q) ? 80 : name.includes(q) ? 64 : 0;
                score = Math.max(score, weight);
                if (!score && q.length >= 4 && Math.abs(name.length - q.length) <= 1 && oneEdit(name, q))
                    score = 35;
            }
            if (!score && r.text.includes(q))
                score = 24;
        }
        if (score)
            scores.push({ node: n, score });
    }
    return scores.sort((a, b) => b.score - a.score).map(row => row.node);
}
export function oneEdit(a: string, b: string) {
    if (Math.abs(a.length - b.length) > 1)
        return false;
    let i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) {
        if (a[i] === b[j]) {
            i++;
            j++;
            continue;
        }
        if (++edits > 1)
            return false;
        if (a.length >= b.length)
            i++;
        if (a.length <= b.length)
            j++;
    }
    return edits + a.length - i + b.length - j <= 1;
}
function hash(id: string) { let h = 2166136261; for (const c of id)
    h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function clamp(n: number, min: number, max: number) { return Math.max(min, Math.min(max, n)); }
export function anchored(n: AtlasNode) { const { left, right, top, bottom } = plot; return { x: left + (100 + n.x) / 200 * (right - left), y: bottom - (100 + n.y) / 200 * (bottom - top) }; }
export interface Convergence {
    steps: number;
    residual: number;
    settled: boolean;
}
export function layout(nodes: AtlasNode[], edges: Edge[], view: string, diagnostic?: Convergence): Point[] {
    const points = nodes.map(n => { const a = anchored(n), h = hash(n.id); const x = view === 'graph' ? 120 + h % 751 : a.x, y = view === 'graph' ? 84 + (h >>> 12) % 360 : a.y; return { id: n.id, x, y, ax: a.x, ay: a.y }; });
    if (view === 'graph') {
        const index = new Map(points.map((p, i) => [p.id, i]));
        const links = edges.flatMap(e => { const a = index.get(e.from), b = index.get(e.to); return a === undefined || b === undefined ? [] : [{ a, b, w: e.weight }]; });
        let stable = 0;
        for (let step = 0; step < 160; step++) {
            const displacement = points.map(() => [0, 0]);
            for (let a = 0; a < points.length; a++)
                for (let b = a + 1; b < points.length; b++) {
                    const dx = points[a].x - points[b].x || 0.01, dy = points[a].y - points[b].y || 0.01, d2 = Math.max(45, dx * dx + dy * dy), f = 1150 / (d2 * Math.sqrt(d2));
                    displacement[a][0] += dx * f;
                    displacement[a][1] += dy * f;
                    displacement[b][0] -= dx * f;
                    displacement[b][1] -= dy * f;
                }
            for (const l of links) {
                const a = points[l.a], b = points[l.b], dx = b.x - a.x, dy = b.y - a.y, d = Math.max(1, Math.hypot(dx, dy)), f = (d - 76) / d * .045 * l.w;
                displacement[l.a][0] += dx * f;
                displacement[l.a][1] += dy * f;
                displacement[l.b][0] -= dx * f;
                displacement[l.b][1] -= dy * f;
            }
            let residual = 0;
            const f = Math.pow(.955, step);
            points.forEach((p, i) => { const oldX = p.x, oldY = p.y; p.x = clamp(p.x + clamp(displacement[i][0] + (500 - p.x) * .002, -8, 8) * f, plot.left, plot.right); p.y = clamp(p.y + clamp(displacement[i][1] + (265 - p.y) * .003, -8, 8) * f, plot.top, plot.bottom); residual = Math.max(residual, Math.hypot(p.x - oldX, p.y - oldY)); });
            stable = residual < .12 ? stable + 1 : 0;
            if (diagnostic) {
                diagnostic.steps = step + 1;
                diagnostic.residual = residual;
                diagnostic.settled = stable >= 3;
            }
            if (stable >= 3)
                break;
        }
        points.forEach(p => { p.ax = p.x; p.ay = p.y; });
    }
    return separate(points);
}
export function separate(points: Point[]) {
    const bins = new Map<string, Point[]>(), size = 15;
    function cell(x: number, y: number) { return Math.floor(x / size) + ',' + Math.floor(y / size); }
    function fits(x: number, y: number) {
        if (x < plot.left || x > plot.right || y < plot.top || y > plot.bottom)
            return false;
        for (let a = -1; a <= 1; a++)
            for (let b = -1; b <= 1; b++)
                if (bins.get(cell(x + a * size, y + b * size))?.some(p => Math.hypot(x - p.x, y - p.y) < 14.1))
                    return false;
        return true;
    }
    for (const p of points) {
        let fitted = false;
        for (let ring = 0; ring < 75 && !fitted; ring++) {
            const steps = ring ? ring * 8 : 1;
            for (let j = 0; j < steps; j++) {
                const a = j / steps * Math.PI * 2;
                const x = p.ax + Math.cos(a) * ring * 9, y = p.ay + Math.sin(a) * ring * 9;
                if (fits(x, y)) {
                    p.x = x;
                    p.y = y;
                    fitted = true;
                    break;
                }
            }
        }
        if (!fitted)
            throw Error('布局容量不足');
        const key = cell(p.x, p.y);
        const bucket = bins.get(key) ?? [];
        bucket.push(p);
        bins.set(key, bucket);
    }
    return points;
}
export function labels(points: Point[], db: Map<string, AtlasNode>, selected: string, limit = 22, allowed?: Set<string>): Label[] {
    const output: Label[] = [];
    const ranked = points.filter(p => !allowed || allowed.has(p.id)).sort((a, b) => Number(b.id === selected) - Number(a.id === selected) || Number(!!db.get(b.id)?.hub) - Number(!!db.get(a.id)?.hub) || hash(a.id) % 89 - hash(b.id) % 89);
    for (const p of ranked) {
        const text = displayTitle(db.get(p.id)!);
        const w = Array.from(text).reduce((n, c) => n + (/[^\u0000-\u00ff]/.test(c) ? 14 : 8.2), 4), h = 26;
        for (const [x, y] of [[p.x + 11, p.y - 13], [p.x - 11 - w, p.y - 13], [p.x - w / 2, p.y - 37], [p.x - w / 2, p.y + 11]]) {
            if (x < 8 || x + w > width - 8 || y < 12 || y + h > height - 12)
                continue;
            if (points.some(q => q.x + 7 > x && q.x - 7 < x + w && q.y + 7 > y && q.y - 7 < y + h))
                continue;
            if (output.some(l => x < l.x + l.w + 3 && x + w + 3 > l.x && y < l.y + l.h + 2 && y + h + 2 > l.y))
                continue;
            output.push({ id: p.id, text, x, y, w, h });
            break;
        }
        if (output.length >= limit)
            break;
    }
    return output;
}
