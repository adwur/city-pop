import type { Filters } from './engine';
export interface State extends Filters {
    view: string;
    selected: string;
    theme: string;
    depth: number;
    hub: string;
    pins: string[];
}
export const views: Record<string, string> = { quadrant: '双轴象限', graph: '谱系网络', timeline: '代际时间轴', matrix: '销量与回流' };
export const initial: State = { view: 'quadrant', year: 2025, kind: '', branch: '', query: '', certainty: '', selected: 'tatsuro', theme: 'paper', depth: 1, hub: '', pins: [] };
export function decode(hash: string): State {
    const p = new URLSearchParams(hash.replace(/^#/, '')), s = { ...initial };
    for (const key of ['kind', 'branch', 'query', 'selected', 'hub', 'certainty'] as const)
        if (p.has(key))
            s[key] = p.get(key)!;
    if (Object.hasOwn(views, p.get('view') ?? ''))
        s.view = p.get('view')!;
    if (p.get('theme') === 'slate')
        s.theme = 'slate';
    const y = Number(p.get('year'));
    if (p.has('year') && Number.isFinite(y))
        s.year = Math.max(1970, Math.min(2025, Math.round(y)));
    if (['0', '1', '2'].includes(p.get('depth') ?? ''))
        s.depth = Number(p.get('depth'));
    s.pins = [...new Set((p.get('pins') ?? '').split(',').filter(Boolean))].slice(0, 2);
    return s;
}
export function pin(ids: string[], id: string) { return ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id].slice(-2); }
export function encode(s: State) { const p = new URLSearchParams(); for (const [k, v] of Object.entries(s))
    if (v !== initial[k as keyof State])
        p.set(k, String(v)); return '#' + p; }
