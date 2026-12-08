import { trail } from './trajectory';
import { matrix, marketAxes } from './market';
import { timeline, timeAxes } from './chronology';
import { neighbors } from './network';
import { layout, labels, plot, width, height } from './engine';
import type { Point } from './engine';
import type { AtlasNode, Edge } from './data/model';
import type { State } from './state';
import { views } from './state';
import { guides } from './guide';
import { displayTitle } from './titles';

export const html = (v: unknown) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const colors = { artist: 'var(--blue)', album: 'var(--gold)', genre: 'var(--plum)', event: 'var(--ink)' };
export const kindNames = { artist: '艺人 / 幕后', album: '专辑', genre: '流派 / 根源', event: '传播事件' };

export function glyph(n: AtlasNode, r = 4.2) {
    const fill = colors[n.kind];
    if (n.kind === 'album') {
        const d = +(r + 0.9).toFixed(1);
        return '<path d="M 0 ' + (-d) + ' L ' + d + ' 0 0 ' + d + ' ' + (-d) + ' 0 Z" fill="' + fill + '" stroke="var(--bg)" stroke-width="1.1"/>';
    }
    if (n.kind === 'event') {
        const d = +(r + 0.6).toFixed(1);
        return '<path d="M0 ' + (-d) + ' L' + d + ' ' + (+(r * 0.85).toFixed(1)) + ' H' + (-d) + ' Z" fill="var(--surface)" stroke="' + fill + '" stroke-width="1.45"/>';
    }
    if (n.kind === 'genre') {
        const s = +(r * 0.88).toFixed(1);
        return '<rect x="' + (-s) + '" y="' + (-s) + '" width="' + (2 * s) + '" height="' + (2 * s) + '" fill="var(--surface)" stroke="' + fill + '" stroke-width="1.5"/>';
    }
    return '<circle r="' + (+(r * 0.92).toFixed(1)) + '" fill="' + fill + '" stroke="var(--bg)" stroke-width="1.1"/>';
}

function axisEnd(x: number, y: number, text: string, anchor = 'middle') {
    return `<text class="axisTitle axisEnd" x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
}

export function axes(mobile = false) {
    const { left, right, top, bottom } = plot;
    const mx = (left + right) / 2, my = (top + bottom) / 2;
    const w = right - left;
    const layers: string[] = [];
    for (let i = 0; i <= 4; i++) {
        const x = left + w * i / 4, y = top + (bottom - top) * i / 4;
        if (i !== 2) layers.push(`<path class="grid" d="M${x} ${top}V${bottom} M${left} ${y}H${right}"/>`);
    }
    // Delicate cartographic crosshairs with subtle midpoint ticks (zero tinted background boxes)
    const qx1 = left + w * 0.25, qx3 = left + w * 0.75;
    const qy1 = top + (bottom - top) * 0.25, qy3 = top + (bottom - top) * 0.75;
    layers.push(
        `<path class="axis" d="M${left} ${my}H${right} M${mx} ${top - 4}V${bottom + 4}"/>`,
        `<path class="axis" d="M${qx1} ${my - 3.5}V${my + 3.5} M${qx3} ${my - 3.5}V${my + 3.5} M${mx - 3.5} ${qy1}H${mx + 3.5} M${mx - 3.5} ${qy3}H${mx + 3.5}"/>`
    );
    if (mobile) {
        layers.push(axisEnd(left, 43, '欧美流行', 'start'), axisEnd(right, 43, '日本歌谣', 'end'),
            axisEnd(mx, 43, '日间海岸'), axisEnd(mx, 517, '夜间都市'));
    } else {
        layers.push(axisEnd(mx, 29, '日间海岸'), axisEnd(mx, 515, '夜间都市'),
            axisEnd(36, my + 4, '欧美流行'),
            axisEnd(964, my + 4, '日本歌谣'));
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
function relationLegend(visible: Set<keyof typeof relations>, view: string) {
    const y = view === 'timeline' ? 512 : 24;
    const keys = (Object.keys(relations) as (keyof typeof relations)[]).filter(key => visible.has(key));
    return keys.map((key, i) => {
        const r = relations[key], x = (view === 'timeline' ? 170 : 65) + i * 195;
        return `<path d="M${x} ${y}h29" fill="none" stroke="${r.color}" stroke-width="2" stroke-dasharray="${r.dash || 'none'}"/><text x="${x+38}" y="${y+5}" class="laneLabel">${r.name}</text>`;
    }).join('');
}

const chartNotes: Record<string, string> = {
    quadrant: '横轴区分欧美流行与日本本土歌谣取向，纵轴区分日间海岸与夜间都市意象。细引线末端的小点标示避让前的原始位置。',
    graph: '箭头从词曲编奏参与者指向所属组合或作品，也从风格来源指向受其影响的对象；节点间距用于排版。',
    timeline: '专辑按初版发行年、传播事件按发生年、人物与流派按早期代表节点排列；1965 年及更早的节点归入前史栏。',
    matrix: '横向比较日本初版发行期的专辑榜单与销量表现，纵向按海外再版、收藏、评论与致敬等整张专辑证据类型分行。资料不足表示缺少可比记录。'
};
const shapeNames = { artist: '圆形为艺人或幕后人员', album: '菱形为专辑', genre: '方形为流派', event: '三角形为传播事件' };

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

const captionFont = '500 18px "FM Editorial Serif", Georgia, serif';
const creditFont = '400 12.5px "Plus Jakarta Sans", "PingFang SC", "Microsoft YaHei UI", sans-serif';
const fullLabelFont = '450 12.5px "Plus Jakarta Sans", "PingFang SC", "Microsoft YaHei UI", sans-serif';
const mobileTitleSize = 38;
const mobileTitleFont = '500 ' + mobileTitleSize + 'px "FM Editorial Serif", Georgia, serif';

function sampleCaptions(points:Point[], db:Map<string,AtlasNode>, edges:Edge[], selected:string, view:string, near?:Set<string>, focusedOnly=false, mobile=false) {
    const placed: Box[] = [];
    const bounds = mobile ? {x:26, y:66, w:948, h:402} : labelBounds(view);
    const clearance = mobile ? 15 : 10;
    const obstacles = points.map(p => ({x:p.x-clearance, y:p.y-clearance, w:2*clearance, h:2*clearance}));
    const detailed = view === 'quadrant' && !mobile;
    const nameFont = mobile ? mobileTitleFont : detailed ? captionFont : '500 14.5px "Plus Jakarta Sans", "PingFang SC", "Microsoft YaHei UI", sans-serif';
    const nameSize = mobile ? mobileTitleSize : detailed ? 18 : 14.5;
    const nameClass = mobile ? 'mobileSampleTitle' : detailed ? 'sampleTitle' : 'sampleName';
    const markup: string[] = [];
    const ordered = points.filter(p => !focusedOnly || near?.has(p.id)).sort((a,b) => Number(b.id===selected)-Number(a.id===selected));
    for (const p of ordered) {
        const n = db.get(p.id)!;
        const title = displayTitle(n);
        const artist = edges.find(e => e.to===n.id && e.role==='artist');
        const credit = (artist ? db.get(artist.from)?.zh + ' · ' : '') + n.year;
        const tw = textWidth(title, nameFont, nameSize);
        const cw = detailed ? textWidth(credit, creditFont, 12.5) : 0;
        const w = Math.max(tw, cw) + 12, h = mobile ? 52 : detailed ? 46 : 26;
        const candidates: number[][] = [];
        for (const gap of [14, 25, 40, 62, 92, 130, 174]) {
            candidates.push([p.x+gap,p.y-h/2], [p.x-gap-w,p.y-h/2], [p.x-w/2,p.y-gap-h], [p.x-w/2,p.y+gap],
                [p.x+gap,p.y-gap-h], [p.x-gap-w,p.y-gap-h], [p.x+gap,p.y+gap], [p.x-gap-w,p.y+gap]);
        }
        const b = candidates.map(([x,y]) => ({x,y,w,h})).find(b => inside(b,bounds) &&
            !obstacles.some(o => intersects(o,b,2)) && !placed.some(o => intersects(o,b,5)));
        if (!b) continue;
        placed.push(b);
        const nearX = Math.max(b.x, Math.min(p.x,b.x+b.w)), nearY = Math.max(b.y, Math.min(p.y,b.y+b.h));
        if (Math.hypot(p.x-nearX,p.y-nearY)>24)
            markup.push(`<path class="leader" d="M${p.x} ${p.y} L${nearX} ${nearY}"/>`);
        const x = b.x + 4;
        const extra = detailed ? `<text class="nodeLabel sampleCredit" data-node="${html(n.id)}" x="${x}" y="${b.y+39}">${html(credit)}</text>` : '';
        markup.push(`<g data-node="${html(n.id)}" class="sampleCaption" opacity="${near && !near.has(n.id) ? .50 : 1}"><text class="nodeLabel ${nameClass}" data-node="${html(n.id)}" x="${x}" y="${b.y+(mobile ? 38 : 17)}">${html(title)}</text>${extra}</g>`);
    }
    return markup.join('');
}

const pointsCache = new Map<string, Point[]>();
function cachedPoints(nodes: AtlasNode[], edges: Edge[], view: State['view']): Point[] {
    const key = view + '|' + nodes.map(n => n.id + ':' + n.x + ',' + n.y + ',' + n.year + ',' + n.branch + ',' + (n.commercial ?? '') + ',' + (n.revival_basis ?? '')).join(';') +
        '|' + edges.length + ':' + (edges[0]?.from ?? '') + ':' + (edges.at(-1)?.to ?? '');
    const hit = pointsCache.get(key);
    if (hit) return hit;
    const pts = view === 'matrix' ? matrix(nodes) : view === 'timeline' ? timeline(nodes) : layout(view === 'quadrant' ? nodes.filter(n => n.kind !== 'event') : nodes, edges, view);
    if (pointsCache.size > 16) pointsCache.clear();
    pointsCache.set(key, pts);
    return pts;
}

export function chart(nodes: AtlasNode[], edges: Edge[], s: State, db: Map<string, AtlasNode>) {
    const pts = cachedPoints(nodes, edges, s.view);
    const by = new Map(pts.map(p => [p.id, p]));
    const graph = s.view === 'graph';
    const near = graph && s.depth && by.has(s.selected) ? neighbors(s.selected, edges, s.depth, new Set(by.keys())) : undefined;
    const sample = s.scope==='guide' && pts.length<=12;
    const mobile = sample && s.view==='quadrant' && typeof matchMedia==='function' && matchMedia('(max-width: 580px)').matches;
    const lines: string[] = [];
    const visibleRelations = new Set<keyof typeof relations>();
    if (graph || s.view === 'timeline') {
        for (const e of edges) {
            const key = relationKey(e.role);
            if (!graph && (key==='credit' || db.get(e.from)?.branch===db.get(e.to)?.branch)) continue;
            const a=by.get(e.from), b=by.get(e.to);
            if (!a || !b) continue;
            visibleRelations.add(key);
            const r = relations[key];
            const faded = near && (!near.has(e.from) || !near.has(e.to));
            const opacity = !graph
                ? (e.from === s.selected || e.to === s.selected ? .68 : .09)
                : faded ? .06 : .15 + .36 * e.weight;
            const pathD = !graph
                ? `M${a.x} ${a.y} Q${+((a.x + b.x) / 2).toFixed(1)} ${+(Math.min(a.y, b.y) - Math.min(28, Math.abs(b.x - a.x) * 0.08)).toFixed(1)} ${b.x} ${b.y}`
                : `M${a.x} ${a.y}L${b.x} ${b.y}`;
            const markerAttr = graph ? ` marker-end="url(#arrow-${key})"` : '';
            lines.push(`<path class="edge relation" data-from="${html(e.from)}" data-to="${html(e.to)}" style="stroke:${r.color}" stroke-dasharray="${r.dash || 'none'}" opacity="${opacity}" d="${pathD}"${markerAttr}><title>${html(e.musicology_note)}</title></path>`);
        }
    }
    const markers = Object.entries(relations).map(([key,r]) =>
        `<marker id="arrow-${key}" viewBox="0 0 10 10" refX="18" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 1.2L9 5L0 8.8Z" fill="${r.color}"/></marker>`).join('');
    const dots = pts.map(p => {
        const n = db.get(p.id)!;
        const leader = !graph && Math.hypot(p.ax-p.x,p.ay-p.y)>6 ? `<g class="positionLeader"><circle cx="${p.ax}" cy="${p.ay}" r="1.4" fill="var(--muted)"/><path class="leader" d="M${p.ax} ${p.ay}L${p.x} ${p.y}"/></g>` : '';
        const primary = displayTitle(n);
        const title = html(n.kind === 'album' ? primary + ' · ' + n.year : primary + ' · ' + n.en + ' · ' + n.year);
        return leader + `<g class="mark" opacity="${near && !near.has(p.id) ? .2 : 1}" data-node="${html(p.id)}" tabindex="0" role="button" aria-label="${title}" transform="translate(${p.x} ${p.y})">` +
            (p.id===s.selected ? `<circle class="selectedRing" r="${mobile ? 13 : 9.2}"/>` : '') + `<circle r="${mobile ? 18 : 8}" fill="transparent"/>` + glyph(n,mobile ? 8.2 : sample ? 5.2 : 4.2) + '</g>';
    }).join('');
    const bounds = labelBounds(s.view);
    const focusedOnly = !!near && near.size<=18 && !sample;
    const captions = sample || focusedOnly ? sampleCaptions(pts,db,edges,s.selected,s.view,near,focusedOnly,mobile) :
        labels(pts,db,s.selected,22,near).filter(l=>inside(l,bounds)).map(l => {
            const pt = by.get(l.id)!;
            const maxW = Math.max(16, l.w - 5);
            const realW = textWidth(l.text, fullLabelFont, 12.5);
            const fitAttr = realW > maxW ? ` textLength="${maxW}" lengthAdjust="spacing"` : '';
            const isLeft = l.x + l.w <= pt.x - 4;
            const isRight = l.x >= pt.x + 4;
            const tx = isLeft ? +(l.x + l.w - 2.5).toFixed(1) : isRight ? +(l.x + 2.5).toFixed(1) : +(l.x + l.w / 2).toFixed(1);
            const anchor = isLeft ? 'end' : isRight ? 'start' : 'middle';
            return `<text class="nodeLabel" data-node="${html(l.id)}" x="${tx}" y="${l.y+17}" text-anchor="${anchor}"${fitAttr}>${html(l.text)}</text>`;
        }).join('');
    const base = s.view==='matrix' ? marketAxes() : s.view==='timeline' ? timeAxes() : graph ? '' : axes(mobile);
    const centroid = s.view==='quadrant' && s.scope!=='guide' ? trail(nodes,s.year) : '';
    const kinds = new Set(pts.map(p => db.get(p.id)!.kind));
    const shapes = Array.from(kinds, kind => shapeNames[kind]).join('，');
    const outside = s.view==='matrix' ? nodes.filter(n => n.kind==='album').length - pts.length : 0;
    const notes = [chartNotes[s.view], shapes && shapes+'。',
        s.view==='timeline' && visibleRelations.size>0 && '箭头连接跨分支的风格、影响或传播关系。',
        centroid && '金色轨迹连起当年及更早的艺人和专辑样本的平均位置。',
        outside > 0 && '当前另有 '+outside+' 张专辑列在图外目录。'].filter(Boolean).join('');
    const title = s.scope==='guide' ? guides[s.view].title : views[s.view];
    return { points:pts, svg:`<svg id="plot" class="${mobile ? 'mobileSamplePlot' : ''}" viewBox="0 0 ${width} ${height}" role="group" aria-labelledby="plot-title" aria-describedby="plot-description"><title id="plot-title">${html(title)}</title><desc id="plot-description">${html(notes)}</desc><defs>${markers}</defs><g id="scene">${base}${relationLegend(visibleRelations,s.view)}${lines.join('')}${centroid}${dots}${captions}</g></svg>` };
}
