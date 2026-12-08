import type { Filters } from './engine';
import { guides } from './guide';

export type Scope = 'guide' | 'all';
export type Surface = 'crate' | 'stories' | 'chart' | 'editions';

export interface State extends Filters {
    surface: Surface;
    story: string;
    view: string;
    selected: string;
    theme: string;
    depth: number;
    hub: string;
    pins: string[];
    scope: Scope;
}

export const views: Record<string, string> = {
    quadrant: '听感坐标',
    graph: '幕后关系',
    timeline: '音乐年表',
    matrix: '首发与再发现',
};

export const initial: State = {
    surface: 'crate',
    story: '',
    view: 'quadrant',
    year: 2025,
    kind: '',
    branch: '',
    query: '',
    certainty: '',
    selected: 'for-you',
    theme: 'paper',
    depth: 1,
    hub: '',
    pins: [],
    scope: 'guide',
};

const validStoryId = /^[a-z0-9-]+$/;

export function decode(hash: string): State {
    const p = new URLSearchParams(hash.replace(/^#/, ''));
    const s: State = { ...initial, pins: [] };
    if (Object.hasOwn(views, p.get('view') ?? '')) s.view = p.get('view')!;
    const rawSurface = p.get('surface');
    const rawStory = p.get('story') ?? '';
    const cleanStory = validStoryId.test(rawStory) ? rawStory : '';
    if (rawSurface === 'crate' || rawSurface === 'stories' || rawSurface === 'chart' || rawSurface === 'editions') {
        s.surface = rawSurface;
    } else if (cleanStory) {
        s.surface = 'stories';
    } else if (p.has('view') || p.has('scope') || p.has('hub') || p.has('certainty') || p.has('year') || p.has('kind') || p.has('branch') || p.has('query')) {
        // Backward compatibility: existing chart links without `surface` open directly into chart mode.
        s.surface = 'chart';
    }
    if (s.surface === 'stories' && cleanStory) s.story = cleanStory;
    const legacy = p.size > 0 && !p.has('scope') && !p.has('surface') && !cleanStory;
    s.scope = p.get('scope') === 'all' || legacy ? 'all' : 'guide';
    s.selected = legacy ? 'tatsuro' : guides[s.view].selected;
    for (const key of ['kind', 'branch', 'query', 'selected', 'hub', 'certainty'] as const) {
        if (p.has(key)) s[key] = p.get(key)!;
    }
    if (p.get('theme') === 'slate') s.theme = 'slate';
    const y = Number(p.get('year'));
    if (p.has('year') && Number.isFinite(y)) s.year = Math.max(1970, Math.min(2025, Math.round(y)));
    if (['0', '1', '2'].includes(p.get('depth') ?? '')) s.depth = Number(p.get('depth'));
    s.pins = [...new Set((p.get('pins') ?? '').split(',').filter(Boolean))].slice(0, 2);
    return s;
}

export function pin(ids: string[], id: string) {
    return ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id].slice(-2);
}

export function encode(s: State) {
    const p = new URLSearchParams();
    if (s.surface !== 'chart') p.set('surface', s.surface);
    if (s.surface === 'stories' && s.story) p.set('story', s.story);
    p.set('scope', s.scope);
    for (const [k, v] of Object.entries(s)) {
        if (k === 'surface' || k === 'story' || k === 'scope' || k === 'pins' || k === 'selected') continue;
        if (v !== initial[k as keyof State]) p.set(k, String(v));
    }
    if (s.selected !== guides[s.view].selected) p.set('selected', s.selected);
    if (s.pins.length) p.set('pins', s.pins.join(','));
    return '#' + p;
}
