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

    const content = albums.length
        ? '<div class="albumWall">' + albums.map((a, i) => renderAlbumCard(idx, a, { eager: i < 12, selected: a.id === state.selected })).join('') + '</div>'
        : '<div class="emptyState"><p>当前条件下没有匹配的唱片。</p><button type="button" class="btnOutline" data-set-era="">查看全部唱片</button></div>';

    const markup =
        '<section class="pageShell" aria-labelledby="albumsHeading">' +
            '<header class="pageHead">' +
                '<div class="pageHeadMain">' +
                    '<h1 id="albumsHeading" tabindex="-1">唱片目录</h1>' +
                    '<span class="pageCount">' + albums.length + ' 张</span>' +
                '</div>' +
                '<div class="pageHeadTools">' +
                    sortSelect +
                '</div>' +
            '</header>' +
            '<div class="albumsFilters">' +
                '<div class="eraBar" role="group" aria-label="按年代筛选">' +
                    eraTabs +
                '</div>' +
            '</div>' +
            '<div class="albumsBody">' + content + '</div>' +
        '</section>';

    return { html: markup, ids: albums.map(a => a.id) };
}
