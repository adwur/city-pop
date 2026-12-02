import type { Edge } from './data/model';
export const creditRoles = new Set(['lyrics', 'composition', 'arrangement', 'production', 'bass', 'guitar', 'drums']);
export function hubEdges(edges: Edge[], id: string) { return edges.filter(e => e.from === id && creditRoles.has(e.role)); }
export function shortest(from: string, to: string, edges: Edge[], directed = false) {
    if (from === to)
        return [] as Edge[];
    const adj = new Map<string, {
        id: string;
        edge: Edge;
    }[]>();
    function link(a: string, b: string, edge: Edge) { const bucket = adj.get(a) ?? []; bucket.push({ id: b, edge }); adj.set(a, bucket); }
    for (const e of edges) {
        link(e.from, e.to, e);
        if (!directed)
            link(e.to, e.from, e);
    }
    const prev = new Map<string, {
        id: string;
        edge: Edge;
    }>(), q = [from], seen = new Set(q);
    for (let i = 0; i < q.length; i++)
        for (const next of adj.get(q[i]) ?? []) {
            if (seen.has(next.id))
                continue;
            seen.add(next.id);
            prev.set(next.id, { id: q[i], edge: next.edge });
            if (next.id === to) {
                const path: Edge[] = [];
                let id = to;
                while (id !== from) {
                    const parent = prev.get(id)!;
                    path.push(parent.edge);
                    id = parent.id;
                }
                return path.reverse();
            }
            q.push(next.id);
        }
    return null;
}
export function neighbors(start: string, edges: Edge[], depth: number, allowed: Set<string>) {
    const found = new Set<string>();
    if (!allowed.has(start))
        return found;
    found.add(start);
    let front = [start];
    for (let i = 0; i < depth; i++) {
        const next = new Set<string>();
        for (const id of front)
            for (const e of edges) {
                const v = e.from === id ? e.to : e.to === id ? e.from : '';
                if (allowed.has(v) && !found.has(v)) {
                    found.add(v);
                    next.add(v);
                }
            }
        front = [...next];
    }
    return found;
}
