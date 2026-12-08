import { branches, markets, roles, revivalLabels } from './data/model';
import type { AtlasNode, Edge } from './data/model';
export interface Patch {
    version: 1;
    nodes: AtlasNode[];
    edges: Edge[];
    notes: Record<string, string>;
}
export const emptyPatch = (): Patch => ({ version: 1, nodes: [], edges: [], notes: {} });
function object(v: unknown): v is Record<string, unknown> { return !!v && typeof v === 'object' && !Array.isArray(v); }
function str(v: unknown) { return typeof v === 'string' && v.trim().length > 0 && v.length <= 12000; }
function link(v: unknown) { if (!str(v))
    return false; try {
    return ['http:', 'https:'].includes(new URL(String(v)).protocol);
}
catch {
    return false;
} }
function year(v: unknown) { return Number.isInteger(v) && Number(v) >= 1900 && Number(v) <= 2025; }
function coord(v: unknown) { return typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 100; }
const conf = (v: unknown) => ['verified', 'consensus', 'debatable'].includes(String(v));
export function applyPatch(base: AtlasNode[], baseEdges: Edge[], raw: unknown) {
    if (!object(raw) || raw.version !== 1 || !Array.isArray(raw.nodes) || !Array.isArray(raw.edges) || !object(raw.notes))
        throw Error('需要 version、nodes、edges 与 notes。');
    if (raw.nodes.length + base.length > 1200 || raw.edges.length > 4000)
        throw Error('超出离线布局容量。');
    const map = new Map(base.map(n => [n.id, n])), changed = new Set<string>();
    for (const n of raw.nodes) {
        if (!object(n) || !/^([a-z0-9]+-)*[a-z0-9]+$/.test(String(n.id)) || typeof n.id !== 'string' || changed.has(n.id) || !['artist', 'album', 'genre', 'event'].includes(String(n.kind)) || !str(n.zh) || !str(n.ja) || !str(n.en) || !Array.isArray(n.aliases) || !n.aliases.every(str) || !year(n.year) || !branches.includes(String(n.branch)) || !coord(n.x) || !coord(n.y) || !conf(n.confidence) || !str(n.musicology_note) || !link(n.source) || (n.hub !== undefined && typeof n.hub !== 'boolean') || (n.market_source !== undefined && !link(n.market_source)) || (n.commercial_source !== undefined && !link(n.commercial_source)))
            throw Error('节点字段或出处无效。');
        if (n.revival_basis !== undefined && (n.kind !== 'album' || !Object.hasOwn(revivalLabels,String(n.revival_basis))))
            throw Error('专辑再发现的资料类型无效。');
        if (n.platform_audience !== undefined) {
            const audience = n.platform_audience;
            if (n.kind !== 'album' || !object(audience) || !['limited','medium','high'].includes(String(audience.band)) ||
                !/^\d{4}-\d{2}-\d{2}$/.test(String(audience.observed_on)) || !link(audience.source))
                throw Error('专辑平台观察缺少有效的档位、日期或出处。');
        }
        if (n.kind === 'event' && (n.x !== 0 || n.y !== 0)) throw Error('传播事件没有听感坐标。');
        if (n.kind === 'album' && (!Object.hasOwn(markets, String(n.commercial)) || !Object.hasOwn(markets, String(n.revival)) || !str(n.market_note)))
            throw Error('专辑缺少双指标。');
        changed.add(n.id);
        map.set(n.id, n as unknown as AtlasNode);
    }
    const es = new Map<string, Edge>();
    for (const e of [...baseEdges, ...raw.edges]) {
        if (!object(e) || !map.has(String(e.from)) || !map.has(String(e.to)) || e.from === e.to || !Object.hasOwn(roles, String(e.role)) || !year(e.year) || typeof e.weight !== 'number' || !(e.weight > 0 && e.weight <= 1) || !conf(e.confidence) || !str(e.musicology_note) || !link(e.source))
            throw Error('关系字段或端点无效。');
        const target = map.get(String(e.to))!;
        if (['inclusion','curation','adaptation'].includes(String(e.role)) && target.kind === 'event' &&
            (e.year !== target.year || map.get(String(e.from))!.year > target.year))
            throw Error('传播关系应对应事件发生年，并晚于或等于所引用的作品或人物入谱年。');
        if (target.kind === 'album' && ((e.role === 'influence' && Number(e.year) > target.year) || (['artist', 'lyrics', 'composition', 'arrangement', 'production', 'bass', 'guitar', 'drums'].includes(String(e.role)) && e.year !== target.year)))
            throw Error('关系年份与作品冲突。');
        es.set([e.from, e.to, e.role, e.year].join('/'), e as unknown as Edge);
    }
    const edges = [...es.values()], covered = new Set(edges.flatMap(e => [e.from, e.to]));
    if ([...map.keys()].some(id => !covered.has(id)))
        throw Error('补丁会产生孤立节点。');
    for (const n of map.values())
        if (n.kind === 'album' && !edges.some(e => e.to === n.id && e.role === 'artist'))
            throw Error('专辑需要主艺人署名。');
    for (const [id, v] of Object.entries(raw.notes))
        if (!map.has(id) || typeof v !== 'string' || v.length > 8000)
            throw Error('笔记无效。');
    return { nodes: [...map.values()], edges, patch: raw as unknown as Patch };
}
export function download(blob: Blob, name: string) { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1200); }
