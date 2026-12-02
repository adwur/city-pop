import type { AtlasNode, Market } from './data/model';
import { markets } from './data/model';
import { separate } from './engine';
export const levels: Market[] = ['unknown', 'limited', 'medium', 'high', 'exceptional'];
const x = (i: number) => 200 + i * 163, y = (i: number) => 433 - i * 82;
export function matrix(nodes: AtlasNode[]) {
    const grouped = new Map<string, AtlasNode[]>();
    for (const n of nodes.filter(n => n.kind === 'album')) {
        const k = n.commercial + '/' + n.revival;
        const a = grouped.get(k) ?? [];
        a.push(n);
        grouped.set(k, a);
    }
    return separate([...grouped.values()].flatMap(a => { const cols = Math.min(9, Math.ceil(Math.sqrt(a.length * 1.8))); return a.map((n, i) => { const cx = x(levels.indexOf(n.commercial!)) + (i % cols - (cols - 1) / 2) * 16, cy = y(levels.indexOf(n.revival!)) + (Math.floor(i / cols) - (Math.ceil(a.length / cols) - 1) / 2) * 16; return { id: n.id, x: cx, y: cy, ax: cx, ay: cy }; }); }));
}
export function marketAxes() { return '<text class="axisTitle" x="24" y="32">当代全球回流</text><text class="axisTitle" x="491" y="520">发行时日本商业影响</text>' + levels.map((v, i) => '<text class="laneLabel" x="' + x(i) + '" y="489" text-anchor="middle">' + markets[v] + '</text><text class="laneLabel" x="18" y="' + (y(i) + 4) + '">' + markets[v] + '</text><path class="grid" d="M' + (x(i) - 81) + ' 64V474 M118 ' + (y(i) + 41) + 'H934"/>').join(''); }
