import type { AtlasNode } from './data/model';
import { anchored } from './engine';
export function trajectory(nodes: AtlasNode[], end: number) {
    const data = nodes.filter(n => n.kind === 'artist' || n.kind === 'album').sort((a, b) => a.year - b.year);
    let i = 0, x = 0, y = 0;
    const out: {
        x: number;
        y: number;
        year: number;
        count: number;
    }[] = [];
    for (let year = 1970; year <= end; year++) {
        while (i < data.length && data[i].year <= year) {
            const p = anchored(data[i++]);
            x += p.x;
            y += p.y;
        }
        if (i)
            out.push({ year, x: x / i, y: y / i, count: i });
    }
    return out;
}
export function trail(nodes: AtlasNode[], end: number) { const p = trajectory(nodes, end), last = p.at(-1); if (!last)
    return ''; return '<g class="trail"><path d="' + p.map((v, i) => (i ? 'L' : 'M') + v.x + ' ' + v.y).join(' ') + '"/><circle id="centroid" cx="' + last.x + '" cy="' + last.y + '" r="5"><title>' + last.year + ' 年累计样本重心 · ' + last.count + ' 个艺人及专辑</title></circle></g>'; }
