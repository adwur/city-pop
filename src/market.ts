import type { AtlasNode, Market, RevivalBasis } from './data/model';
import { markets, revivalLabels } from './data/model';
export const levels: Market[] = ['unknown', 'limited', 'medium', 'high', 'exceptional'];
const evidenceRows = Object.keys(revivalLabels) as RevivalBasis[];
const x = (i: number) => 200 + i * 163, y = (i: number) => 433 - i * 82;
export function marketGroups(nodes: AtlasNode[]) {
    const groups = new Map<string, AtlasNode[]>(), unplotted: AtlasNode[] = [];
    for (const n of nodes) {
        if (n.kind !== 'album') continue;
        const key = (n.commercial ?? 'unknown') + '/' + (n.revival_basis ?? 'unknown');
        const entries = groups.get(key) ?? [];
        if (key === 'unknown/unknown' || entries.length >= 45) {
            unplotted.push(n);
            continue;
        }
        entries.push(n);
        groups.set(key, entries);
    }
    return { groups, unplotted };
}
export function matrix(nodes: AtlasNode[]) {
    return [...marketGroups(nodes).groups.values()].flatMap(group => {
        const cols = Math.min(9, Math.max(Math.ceil(group.length / 5), Math.ceil(Math.sqrt(group.length * 1.8))));
        const rows = Math.ceil(group.length / cols);
        return group.map((n, i) => {
            const cx = x(levels.indexOf(n.commercial ?? 'unknown')) + (i % cols - (cols - 1) / 2) * 16;
            const cy = y(evidenceRows.indexOf(n.revival_basis ?? 'unknown')) + (Math.floor(i / cols) - (rows - 1) / 2) * 16;
            return { id: n.id, x: cx, y: cy, ax: cx, ay: cy };
        });
    });
}
export function marketAxes() {
    return '<text class="axisTitle" x="18" y="34">再发现记录类型</text>' +
        '<path class="axis" d="M118 474H940"/>' +
        levels.map((v, i) => '<text class="laneLabel" x="' + x(i) + '" y="497" text-anchor="middle">' + markets[v] + '</text>').join('') +
        evidenceRows.map((row, i) => '<text class="laneLabel" x="18" y="' + (y(i) + 4) + '">' + revivalLabels[row] +
            '</text>' + (i < evidenceRows.length - 1 ? '<path class="grid" d="M118 ' + (y(i) - 41) + 'H940"/>' : '')).join('') +
        '<text class="laneLabel" x="529" y="521" text-anchor="middle">日本初版发行期成绩 →</text>';
}
