import type { RouteState } from './router';
import type { ArchiveIndex } from './helpers';
import {
    eraBuckets,
    esc,
    queryAlbums,
    renderAlbumCard,
    sortOptions,
} from './helpers';

export function renderAlbumsPage(idx: ArchiveIndex, state: RouteState): { html: string; ids: string[] } {
    const albums = queryAlbums(idx, {
        era: state.era,
        sort: state.sort,
    });

    const eraTabs = [
        { id: '', label: '全部' },
        ...eraBuckets.map(b => ({ id: b.id, label: b.label })),
    ].map(item =>
        '<button type="button" class="pillTab" data-set-era="' + esc(item.id) + '" aria-pressed="' + (state.era === item.id) + '">' + esc(item.label) + '</button>'
    ).join('');

    const sortSelect =
        '<select id="albumSortSelect" class="cleanSelect" aria-label="排序方式">' +
            sortOptions.map(o => '<option value="' + o.id + '"' + (state.sort === o.id ? ' selected' : '') + '>' + o.label + '</option>').join('') +
        '</select>';

    const densities = [
        { id: 'gallery', label: '画廊', path: 'M2 2h8v8H2zM14 2h8v8h-8zM2 14h8v8H2zM14 14h8v8h-8z' },
        { id: 'compact', label: '唱片架', path: 'M2 2h5v5H2zM10 2h5v5h-5zM18 2h5v5h-5zM2 10h5v5H2zM10 10h5v5h-5zM18 10h5v5h-5zM2 18h5v5H2zM10 18h5v5h-5zM18 18h5v5h-5z' },
    ];
    const densitySwitch = '<div class="densitySwitch" role="group" aria-label="封面密度">' + densities.map(item =>
        '<button type="button" data-density="' + item.id + '" aria-pressed="' + (state.compact === (item.id === 'compact')) + '" title="' + item.label + '" aria-label="' + item.label + '">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + item.path + '"/></svg>' +
        '</button>'
    ).join('') + '</div>';

    const counts = new Map<number, number>();
    if (state.sort !== 'canonical') {
        for (const a of albums) counts.set(a.year, (counts.get(a.year) ?? 0) + 1);
    }
    const content = albums.length
        ? '<div class="albumWall' + (state.compact ? ' is-compact' : '') + (counts.size ? ' byYear' : '') + '">' + albums.map((a, i) => {
            const header = counts.size && a.year !== albums[i - 1]?.year
                ? '<h2 class="yearRule">' + a.year + '<span>' + counts.get(a.year) + ' 张</span></h2>'
                : '';
            return header + renderAlbumCard(idx, a, { eager: i < 12, selected: a.id === state.selected });
        }).join('') + '</div>' +
        '<button type="button" id="catalogPosition" title="返回目录顶部" aria-label="返回目录顶部" hidden><span></span> ↑</button>'
        : '<div class="emptyState"><p>当前条件下没有匹配的唱片。</p><button type="button" class="btnOutline" data-set-era="">查看全部唱片</button></div>';

    const markup =
        '<section class="pageShell" aria-labelledby="albumsHeading">' +
            '<header class="pageHead"><h1 id="albumsHeading" tabindex="-1">唱片目录</h1></header>' +
            '<div class="albumsFilters">' +
                '<div class="eraBar" role="group" aria-label="按年代筛选">' +
                    eraTabs +
                '</div>' +
                '<div class="pageHeadTools">' +
                    '<span class="pageCount" role="status">' + albums.length + ' 张</span>' +
                    sortSelect + densitySwitch +
                '</div>' +
            '</div>' +
            '<div class="albumsBody">' + content + '</div>' +
        '</section>';

    return { html: markup, ids: albums.map(a => a.id) };
}

export function bindCatalogPosition(main: HTMLElement): () => void {
    const button = main.querySelector<HTMLButtonElement>('#catalogPosition');
    if (!button) return () => {};
    const label = button.querySelector('span')!;
    const cards = main.querySelectorAll<HTMLElement>('.albumWall .albumCard');
    const mast = document.querySelector('.siteMast')!;
    const byYear = !!main.querySelector('.yearRule');
    let frame = 0;
    const update = () => {
        frame = 0;
        button.hidden = window.scrollY < window.innerHeight * 0.7;
        if (button.hidden) return;
        const top = mast.getBoundingClientRect().bottom;
        // Find the first visible row, including variable-height captions and year dividers.
        let lo = 0, hi = cards.length - 1;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (cards[mid].getBoundingClientRect().bottom <= top) lo = mid + 1;
            else hi = mid;
        }
        const year = byYear ? cards[lo].querySelector('time')!.textContent + ' · ' : '';
        const text = year + (lo + 1) + ' / ' + cards.length;
        if (label.textContent !== text) label.textContent = text;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    button.onclick = () => {
        main.querySelector<HTMLElement>('#albumsHeading')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
    };
}
