import { trail } from './trajectory';
import { matrix, marketAxes } from './market';
import { timeline, timeAxes } from './chronology';
import { neighbors } from './network';
import { layout, labels, plot, width, height } from './engine';
import type { Point } from './engine';
import type { AtlasNode, Edge } from './data/model';
import type { State } from './state';

export const html = (v: unknown) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const colors = { artist: 'var(--blue)', album: 'var(--gold)', genre: 'var(--plum)', event: 'var(--ink)' };
export const kindNames = { artist: '艺人 / 幕后', album: '专辑', genre: '流派 / 根源', event: '传播事件' };

export function glyph(n: AtlasNode, r = 5.5) {
    const fill = colors[n.kind];
    if (n.kind === 'album')
        return '<path d="M 0 ' + (-r - 1) + ' L ' + (r + 1) + ' 0 0 ' + (r + 1) + ' ' + (-r - 1) + ' 0 Z" fill="' + fill + '"/>';
    if (n.kind === 'event') return '<path d="M0 ' + (-r-1) + ' L' + (r+1) + ' ' + r + ' H' + (-r-1) + ' Z" fill="' + fill + '"/>';
    if (n.kind === 'genre')
        return '<rect x="' + (-r) + '" y="' + (-r) + '" width="' + (2 * r) + '" height="' + (2 * r) + '" rx="1" fill="' + fill + '"/>';
    return '<circle r="' + r + '" fill="' + fill + '"/>';
}

function axisEnd(x: number, y: number, text: string, anchor = 'middle') {
    return `<text class="axisTitle axisEnd" x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
}

export function axes(mobile = false) {
    const { left, right, top, bottom } = plot;
    const mx = (left + right) / 2, my = (top + bottom) / 2;
    const w = right - left, halfHeight = (bottom - top) / 2;
    const layers = [
        `<rect x="${left}" y="${top}" width="${w}" height="${halfHeight}" fill="var(--gold)" fill-opacity=".048"/>`,
        `<rect x="${left}" y="${my}" width="${w}" height="${halfHeight}" fill="var(--blue)" fill-opacity=".055"/>`
    ];
    for (let i = 0; i <= 4; i++) {
        const x = left + w * i / 4, y = top + (bottom - top) * i / 4;
        if (i !== 2) layers.push(`<path class="grid" d="M${x} ${top}V${bottom} M${left} ${y}H${right}"/>`);
    }
    layers.push(`<path class="axis" d="M${left - 8} ${my}H${right + 8} M${mx} ${top - 7}V${bottom + 7}"/>`);
    if (mobile) {
        // All four captions occupy the outer margins, leaving the measured plot area free.
        layers.push(axisEnd(left, 43, '−100 欧美', 'start'), axisEnd(right, 43, '日本 +100', 'end'),
            axisEnd(mx, 43, '日间海岸 +100'), axisEnd(mx, 517, '夜间都市 −100'));
    } else {
        layers.push(axisEnd(mx, 29, '＋100　日间 · 海岸度假'), axisEnd(mx, 516, '−100　夜间 · 都市夜色'),
            axisEnd(32, my - 7, '欧美流行'), axisEnd(32, my + 14, '洋乐 −100'),
            axisEnd(969, my - 7, '日本歌谣'), axisEnd(969, my + 14, '邦乐 +100'));
    }
    return layers.join('');
}

const relations = {
    credit: { color:'var(--blue)', dash:'', name:'演奏与署名' },
    style: { color:'var(--muted)', dash:'2 4', name:'风格参照' },
    influence: { color:'var(--gold)', dash:'', name:'音乐影响' },
    revival: { color:'var(--plum)', dash:'7 3', name:'传播与再发现' }
} as const;
function relationKey(role: Edge['role']): keyof typeof relations {
    if (role === 'curation' || role === 'inclusion' || role === 'adaptation') return 'revival';
    return role === 'style' || role === 'influence' || role === 'revival' ? role : 'credit';
}
function legends(view: string) {
    if (view === 'graph') {
        return Object.values(relations).map((r,i) => {
            const x = 65 + i * 195;
            return `<path d="M${x} 24h29" fill="none" stroke="${r.color}" stroke-width="2" stroke-dasharray="${r.dash || 'none'}"/><text x="${x+38}" y="29" class="laneLabel">${r.name}</text>`;
        }).join('') + '<text class="laneLabel" text-anchor="end" x="946" y="29">箭头指向关联对象</text>';
    }
    if (view === 'timeline') return '<text x="170" y="516" class="laneLabel">泳道为音乐分支 · 横向位置为入谱、发行或事件年份</text><text x="934" y="516" text-anchor="end" class="laneLabel">箭头连接跨分支关系</text>';
    if (view === 'matrix') return '<text x="929" y="32" text-anchor="end" class="laneLabel">每枚菱形代表一张唱片 · 资料不足单列</text>';
    return '';
}

interface Box { x: number; y: number; w: number; h: number }
function intersects(a: Box, b: Box, pad = 0) {
    return a.x < b.x+b.w+pad && a.x+a.w+pad > b.x && a.y < b.y+b.h+pad && a.y+a.h+pad > b.y;
}
function labelBounds(view: string): Box {
    if (view === 'timeline') return {x:164,y:59,w:786,h:417};
    if (view === 'matrix') return {x:105,y:57,w:845,h:411};
    if (view === 'graph') return {x:12,y:46,w:976,h:471};
    return {x:65,y:44,w:878,h:439};
}
function inside(b:Box, bounds:Box) {
    return b.x>=bounds.x && b.y>=bounds.y && b.x+b.w<=bounds.x+bounds.w && b.y+b.h<=bounds.y+bounds.h;
}

let measuring: CanvasRenderingContext2D | null | undefined;
function textWidth(s: string, font: string, fallbackSize: number) {
    if (measuring === undefined && typeof document !== 'undefined')
        measuring = document.createElement('canvas').getContext('2d');
    if (measuring) {
        measuring.font = font;
        return Math.ceil(measuring.measureText(s).width);
    }
    return Math.ceil(Array.from(s).reduce((sum, c) => sum + (/[^\u0000-\u00ff]/.test(c) ? fallbackSize : fallbackSize * .58), 0));
}

const captionFont = '600 20px Georgia, serif';
const creditFont = '14px system-ui, sans-serif';
const mobileTitleSize = 40;
const mobileTitleFont = '600 ' + mobileTitleSize + 'px Georgia, serif';

function sampleCaptions(points:Point[], db:Map<string,AtlasNode>, edges:Edge[], selected:string, view:string, near?:Set<string>, focusedOnly=false, mobile=false) {
    const placed: Box[] = [];
    const bounds = mobile ? {x:26, y:66, w:948, h:402} : labelBounds(view);
    const clearance = mobile ? 15 : 10;
    const obstacles = points.map(p => ({x:p.x-clearance, y:p.y-clearance, w:2*clearance, h:2*clearance}));
    const detailed = view === 'quadrant' && !mobile;
    const nameFont = mobile ? mobileTitleFont : detailed ? captionFont : '600 16px system-ui, sans-serif';
    const nameSize = mobile ? mobileTitleSize : detailed ? 20 : 16;
    const nameClass = mobile ? 'mobileSampleTitle' : detailed ? 'sampleTitle' : 'sampleName';
    const markup: string[] = [];
    const ordered = points.filter(p => !focusedOnly || near?.has(p.id)).sort((a,b) => Number(b.id===selected)-Number(a.id===selected));
    for (const p of ordered) {
        const n = db.get(p.id)!;
        const title = !focusedOnly && n.kind === 'album' && view !== 'timeline' ? n.en : n.zh;
        const artist = edges.find(e => e.to===n.id && e.role==='artist');
        const credit = (artist ? db.get(artist.from)?.zh + ' · ' : '') + n.year;
        const tw = textWidth(title, nameFont, nameSize);
        const cw = detailed ? textWidth(credit, creditFont, 14) : 0;
        const w = Math.max(tw, cw) + 6, h = mobile ? 53 : detailed ? 52 : 28;
        const candidates: number[][] = [];
        for (const gap of [15, 26, 42, 64, 94, 132, 176]) {
            candidates.push([p.x+gap,p.y-h/2], [p.x-gap-w,p.y-h/2], [p.x-w/2,p.y-gap-h], [p.x-w/2,p.y+gap],
                [p.x+gap,p.y-gap-h], [p.x-gap-w,p.y-gap-h], [p.x+gap,p.y+gap], [p.x-gap-w,p.y+gap]);
        }
        const b = candidates.map(([x,y]) => ({x,y,w,h})).find(b => inside(b,bounds) &&
            !obstacles.some(o => intersects(o,b,2)) && !placed.some(o => intersects(o,b,4)));
        if (!b) continue;
        placed.push(b);
        const nearX = Math.max(b.x, Math.min(p.x,b.x+b.w)), nearY = Math.max(b.y, Math.min(p.y,b.y+b.h));
        if (Math.hypot(p.x-nearX,p.y-nearY)>24)
            markup.push(`<path class="leader" d="M${p.x} ${p.y} L${nearX} ${nearY}"/>`);
        const x = b.x + 3;
        const extra = detailed ? `<text class="nodeLabel sampleCredit" data-node="${html(n.id)}" x="${x}" y="${b.y+45}" textLength="${cw}" lengthAdjust="spacingAndGlyphs">${html(credit)}</text>` : '';
        markup.push(`<g data-node="${html(n.id)}" class="sampleCaption" opacity="${near && !near.has(n.id) ? .50 : 1}"><text class="nodeLabel ${nameClass}" data-node="${html(n.id)}" x="${x}" y="${b.y+(mobile ? 39 : 19)}" textLength="${tw}" lengthAdjust="spacingAndGlyphs">${html(title)}</text>${extra}</g>`);
    }
    return markup.join('');
}

export function chart(nodes: AtlasNode[], edges: Edge[], s: State, db: Map<string, AtlasNode>) {
    const pts = s.view === 'matrix' ? matrix(nodes) : s.view === 'timeline' ? timeline(nodes) : layout(s.view === 'quadrant' ? nodes.filter(n => n.kind !== 'event') : nodes, edges, s.view);
    const by = new Map(pts.map(p => [p.id, p]));
    const graph = s.view === 'graph';
    const near = graph && s.depth && by.has(s.selected) ? neighbors(s.selected, edges, s.depth, new Set(by.keys())) : undefined;
    const sample = s.scope==='guide' && pts.length<=12;
    const mobile = sample && s.view==='quadrant' && typeof matchMedia==='function' && matchMedia('(max-width: 580px)').matches;
    const lines: string[] = [];
    if (graph || s.view === 'timeline') {
        for (const e of edges) {
            const key = relationKey(e.role);
            if (!graph && (key==='credit' || db.get(e.from)?.branch===db.get(e.to)?.branch)) continue;
            const a=by.get(e.from), b=by.get(e.to);
            if (!a || !b) continue;
            const r = relations[key];
            const faded = near && (!near.has(e.from) || !near.has(e.to));
            const opacity = faded ? .075 : .22 + .53 * e.weight;
            lines.push(`<path class="edge relation" style="stroke:${r.color}" stroke-dasharray="${r.dash || 'none'}" opacity="${opacity}" d="M${a.x} ${a.y}L${b.x} ${b.y}" marker-end="url(#arrow-${key})"><title>${html(e.musicology_note)}</title></path>`);
        }
    }
    const markers = Object.entries(relations).map(([key,r]) =>
        `<marker id="arrow-${key}" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${r.color}"/></marker>`).join('');
    const dots = pts.map(p => {
        const n = db.get(p.id)!;
        const leader = !graph && Math.hypot(p.ax-p.x,p.ay-p.y)>6 ? `<g class="positionLeader"><circle cx="${p.ax}" cy="${p.ay}" r="1.9" fill="var(--muted)"/><path class="leader" d="M${p.ax} ${p.ay}L${p.x} ${p.y}"/></g>` : '';
        const title = html(n.zh + ' · ' + n.en + ' · ' + n.year);
        return leader + `<g class="mark" opacity="${near && !near.has(p.id) ? .2 : 1}" data-node="${html(p.id)}" tabindex="0" role="button" aria-label="${title}" transform="translate(${p.x} ${p.y})"><title>${title}</title>` +
            (p.id===s.selected ? `<circle class="selectedRing" r="${mobile ? 14 : 10}"/>` : '') + `<circle r="${mobile ? 18 : 8}" fill="transparent"/>` + glyph(n,mobile ? 9 : sample ? 6.2 : 5.5) + '</g>';
    }).join('');
    const bounds = labelBounds(s.view);
    const focusedOnly = !!near && near.size<=18 && !sample;
    const captions = sample || focusedOnly ? sampleCaptions(pts,db,edges,s.selected,s.view,near,focusedOnly,mobile) :
        labels(pts,db,s.selected,22,near).filter(l=>inside(l,bounds)).map(l =>
            `<text class="nodeLabel" data-node="${html(l.id)}" x="${l.x+2}" y="${l.y+18}" textLength="${l.w-4}" lengthAdjust="spacingAndGlyphs">${html(l.text)}</text>`).join('');
    const base = s.view==='matrix' ? marketAxes() : s.view==='timeline' ? timeAxes() : graph ? '' : axes(mobile);
    return { points:pts, svg:`<svg id="plot" class="${mobile ? 'mobileSamplePlot' : ''}" viewBox="0 0 ${width} ${height}" role="group" aria-label="音乐谱系分析图"><defs>${markers}</defs><g id="scene">${base}${legends(s.view)}${lines.join('')}${s.view==='quadrant' && s.scope!=='guide' ? trail(nodes,s.year) : ''}${dots}${captions}</g></svg>` };
}
