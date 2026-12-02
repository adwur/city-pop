import { trail } from './trajectory';
import { matrix, marketAxes } from './market';
import { timeline, timeAxes } from './chronology';
import { neighbors } from './network';
import { layout, labels, plot, width, height } from './engine';
import type { Point } from './engine';
import type { AtlasNode, Edge } from './data/model';
import type { State } from './state';
export const html = (v: unknown) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const colors = { artist: 'var(--blue)', album: 'var(--gold)', genre: 'var(--plum)' };
export const kindNames = { artist: '艺人 / 幕后', album: '专辑', genre: '流派 / 根源' };
export function glyph(n: AtlasNode, r = 5.5) { const fill = colors[n.kind]; return n.kind === 'album' ? '<path d="M 0 ' + (-r - 1) + ' L ' + (r + 1) + ' 0 0 ' + (r + 1) + ' ' + (-r - 1) + ' 0 Z" fill="' + fill + '"/>' : n.kind === 'genre' ? '<rect x="' + (-r) + '" y="' + (-r) + '" width="' + (2 * r) + '" height="' + (2 * r) + '" rx="1" fill="' + fill + '"/>' : '<circle r="' + r + '" fill="' + fill + '"/>'; }
export function axes() {
    const { left, right, top, bottom } = plot, mx = (left + right) / 2, my = (top + bottom) / 2;
    let grid = '';
    for (let i = 0; i <= 8; i++) {
        const x = left + (right - left) * i / 8;
        grid += '<path class="grid" d="M' + x + ' ' + top + 'V' + bottom + '"/>';
    }
    for (let i = 0; i <= 4; i++) {
        const y = top + (bottom - top) * i / 4;
        grid += '<path class="grid" d="M' + left + ' ' + y + 'H' + right + '"/>';
    }
    return grid + '<path class="axis" d="M' + left + ' ' + my + 'H' + right + ' M' + mx + ' ' + top + 'V' + bottom + '"/>' +
        '<g class="axisTitle"><text x="' + mx + '" y="26" text-anchor="middle">日间 · 海岸度假</text><text x="' + mx + '" y="519" text-anchor="middle">夜间 · 都市霓虹</text><text x="14" y="' + (my - 14) + '">洋乐</text><text x="950" y="' + (my - 14) + '">邦乐</text></g>';
}
export function chart(nodes: AtlasNode[], edges: Edge[], s: State, db: Map<string, AtlasNode>) {
    const pts = s.view === 'matrix' ? matrix(nodes) : s.view === 'timeline' ? timeline(nodes) : layout(nodes, edges, s.view), by = new Map(pts.map(p => [p.id, p]));
    const g = s.view === 'graph';
    const near = g && s.depth && by.has(s.selected) ? neighbors(s.selected, edges, s.depth, new Set(by.keys())) : undefined;
    const links = g || s.view === 'timeline' ? edges.filter(e => g || ((e.role === 'style' || e.role === 'influence' || e.role === 'revival') && db.get(e.from)?.branch !== db.get(e.to)?.branch)).map(e => { const a = by.get(e.from), b = by.get(e.to); return a && b ? '<path class="edge" opacity="' + (near && (!near.has(e.from) || !near.has(e.to)) ? .09 : .24 + .5 * e.weight) + '" d="M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y + '" marker-end="url(#arrow)"><title>' + html(e.musicology_note) + '</title></path>' : ''; }).join('') : '';
    const dots = pts.map(p => {
        const n = db.get(p.id)!;
        const leader = !g && Math.hypot(p.ax - p.x, p.ay - p.y) > 6 ? '<path class="leader" d="M' + p.ax + ' ' + p.ay + 'L' + p.x + ' ' + p.y + '"/>' : '';
        return leader + '<g class="mark" opacity="' + (near && !near.has(p.id) ? .2 : 1) + '" data-node="' + html(p.id) + '" tabindex="0" role="button" aria-label="' + html(n.zh) + '" transform="translate(' + p.x + ' ' + p.y + ')"><title>' + html(n.zh + ' · ' + n.en + ' · ' + n.year) + '</title>' + (p.id === s.selected ? '<circle class="selectedRing" r="10"/>' : '') + '<circle r="8" fill="transparent"/>' + glyph(n) + '</g>';
    }).join('');
    const captions = labels(pts, db, s.selected, 22, near).map(l => '<text class="nodeLabel" data-node="' + html(l.id) + '" x="' + (l.x + 2) + '" y="' + (l.y + 18) + '" textLength="' + (l.w - 4) + '" lengthAdjust="spacingAndGlyphs">' + html(l.text) + '</text>').join('');
    return { points: pts, svg: '<svg id="plot" viewBox="0 0 ' + width + ' ' + height + '" role="group" aria-label="音乐谱系分析图"><defs><marker id="arrow" viewBox="0 0 10 10" refX="17" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--muted)"/></marker></defs><g id="scene">' + (s.view === 'matrix' ? marketAxes() : s.view === 'timeline' ? timeAxes() : g ? '' : axes()) + links + dots + (s.view === 'quadrant' ? trail(nodes, s.year) : '') + captions + '</g></svg>' };
}
