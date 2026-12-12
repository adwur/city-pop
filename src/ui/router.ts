import type { EraId, SortId } from './helpers';

export type PageId = 'home' | 'albums' | 'editorial' | 'editions';
export type ThemeMode = 'paper' | 'slate';

export interface RouteState {
    page: PageId;
    era: EraId;
    sort: SortId;
    compact: boolean;
    story: string;
    selected: string;
    theme: ThemeMode;
}

const VALID_PAGES = new Set<PageId>(['home', 'albums', 'editorial', 'editions']);
const VALID_ERAS = new Set<EraId>(['', '70s', 'early80s', 'late80s', 'post90s']);
const VALID_SORTS = new Set<SortId>(['canonical', 'year-asc', 'year-desc']);

export const defaultRoute: RouteState = {
    page: 'home',
    era: '',
    sort: 'canonical',
    compact: false,
    story: '',
    selected: '',
    theme: 'paper',
};

export function decodeRoute(hash: string): RouteState {
    const raw = hash.replace(/^#\/?/, '');
    if (!raw) return { ...defaultRoute };
    const q = new URLSearchParams(raw);

    let page = (q.get('page') ?? '') as PageId;
    if (!VALID_PAGES.has(page)) {
        const rawPage = q.get('page');
        const surface = q.get('surface');
        if (rawPage === 'chronicle' || rawPage === 'library' || surface === 'crate' || surface === 'chart' || q.has('view')) {
            page = 'albums';
        } else if (surface === 'stories' || surface === 'editions') {
            page = 'editorial';
        } else {
            page = 'home';
        }
    }

    const eraParam = (q.get('era') ?? '') as EraId;
    const era = VALID_ERAS.has(eraParam) ? eraParam : '';
    const sort = VALID_SORTS.has((q.get('sort') ?? '') as SortId) ? (q.get('sort') as SortId) : 'canonical';
    // Old bookmarks used the secondary tab or the earlier surface parameter.
    if (page === 'editorial' && (q.get('etab') === 'editions' || q.get('surface') === 'editions')) {
        page = 'editions';
    }
    const story = page === 'editorial' ? q.get('story') ?? '' : '';
    const selected = q.get('record') ?? q.get('selected') ?? '';
    const theme: ThemeMode = q.get('theme') === 'slate' ? 'slate' : 'paper';

    return {
        page,
        era,
        sort,
        compact: q.get('density') === 'compact',
        story,
        selected,
        theme,
    };
}

export function encodeRoute(state: RouteState): string {
    const q = new URLSearchParams();
    if (state.page !== 'home') q.set('page', state.page);
    if (state.page === 'albums') {
        if (state.era) q.set('era', state.era);
        if (state.sort !== 'canonical') q.set('sort', state.sort);
        if (state.compact) q.set('density', 'compact');
    }
    if (state.page === 'editorial' && state.story) q.set('story', state.story);
    if (state.selected) q.set('record', state.selected);
    if (state.theme !== 'paper') q.set('theme', state.theme);
    const str = q.toString();
    return str ? '#' + str : '#';
}
