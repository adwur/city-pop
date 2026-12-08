import { branches } from './data/model';
import type { AtlasNode } from './data/model';
import { separate } from './engine';
export function yearX(y: number) { return 176 + (Math.max(1965, Math.min(2025, y)) - 1965) * 12.25; }
export function laneY(branch: string) { return 84 + branches.indexOf(branch) * (360 / (branches.length - 1)); }
export function timeline(nodes: AtlasNode[]) { return separate(nodes.map(n => { const x = yearX(n.year), y = laneY(n.branch); return { id: n.id, x, y, ax: x, ay: y }; })); }
export function timeAxes() {
    const marks = [[1965, '前史'], [1970, '1970'], [1978, '1978'], [1987, '1987'], [2000, '2000'], [2010, '2010'], [2025, '2025']] as const;
    return '<path class="axis" d="M168 54H944"/>' +
        marks.map(([y, l]) => '<path class="grid" d="M' + yearX(y) + ' 54V468"/><text class="laneLabel" x="' + yearX(y) + '" y="42" text-anchor="middle">' + l + '</text>').join('') +
        branches.map(b => '<path class="grid" d="M168 ' + laneY(b) + 'H944"/><text class="laneLabel" x="16" y="' + (laneY(b) + 4.5) + '">' + b + '</text>').join('');
}
