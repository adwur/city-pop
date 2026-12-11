import type { AtlasNode, Edge } from '../data/model';
import { editions } from '../data/listening-index';
import { directory } from '../directory';
import { listeningTrails, renderStoriesHome, renderStoryReader } from '../trails';
import type { RouteState } from './router';
import type { ArchiveIndex } from './helpers';
import { esc } from './helpers';

export function renderEditorialPage(
    idx: ArchiveIndex,
    allNodes: AtlasNode[],
    allEdges: Edge[],
    state: RouteState,
    trackQuery: string,
    editionArt: Map<string, string>,
    editorialArt: Map<string, string>,
    activeEditionCatalog: string
): string {
    if (state.editorialTab === 'stories' && state.story) {
        const trail = listeningTrails.find(t => t.id === state.story);
        if (trail) {
            return '<section class="pageShell storyReaderShell" aria-label="专题正文">' +
                renderStoryReader(trail.id, state.selected, idx.db, idx.albumArt, allEdges, editionArt, editorialArt) +
            '</section>';
        }
    }

    const head =
        '<header class="pageHead">' +
            '<div class="pageHeadMain">' +
                '<h1 id="editorialHeading" tabindex="-1">专题与选集</h1>' +
            '</div>' +
            '<div class="viewSwitch" role="group" aria-label="切换浏览内容">' +
                '<button type="button" data-editorial-tab="stories" aria-pressed="' + (state.editorialTab === 'stories') + '">专题文章</button>' +
                '<button type="button" data-editorial-tab="editions" aria-pressed="' + (state.editorialTab === 'editions') + '">经典合辑</button>' +
            '</div>' +
        '</header>';

    if (state.editorialTab === 'editions') {
        const rendered = renderEditionsMarkup(allNodes, trackQuery, editionArt, activeEditionCatalog);
        return '<section class="pageShell" aria-labelledby="editorialHeading">' +
            head +
            '<section class="editionsSection" id="editionsSection" aria-label="经典合辑">' +
                '<div class="editionsToolbar">' +
                    '<label class="visually-hidden" for="trackSearch">搜索合辑名、曲目或音乐人</label>' +
                    '<input id="trackSearch" class="editionsSearchInput" type="search" value="' + esc(trackQuery) + '" placeholder="搜索合辑名、曲目或音乐人…">' +
                    '<span id="trackStatus" class="trackStatus" role="status">' + esc(rendered.status) + '</span>' +
                    '<button type="button" id="trackReset" class="resetInlineBtn"' + (trackQuery ? '' : ' hidden') + '>清除</button>' +
                '</div>' +
                '<div id="editionList" class="editionsViewport">' + rendered.html + '</div>' +
            '</section>' +
        '</section>';
    }

    return '<section class="pageShell" aria-labelledby="editorialHeading">' +
        head +
        '<div class="storiesWrap">' + renderStoriesHome(idx.db, idx.albumArt, allEdges) + '</div>' +
    '</section>';
}

function parseEditionTracklists(allNodes: AtlasNode[], term: string): { olByName: Map<string, string>; matches: number; hasMarkup: boolean } {
    const result = directory(allNodes, term);
    const olByName = new Map<string, string>();
    if (!result.markup) return { olByName, matches: 0, hasMarkup: false };
    const parser = document.createElement('template');
    parser.innerHTML = result.markup;
    for (const item of Array.from(parser.content.querySelectorAll<HTMLDetailsElement>('details.edition'))) {
        const name = item.querySelector('summary b')?.textContent ?? '';
        const olHtml = item.querySelector('ol')?.outerHTML ?? '';
        if (name) olByName.set(name, olHtml);
    }
    return { olByName, matches: result.matches, hasMarkup: true };
}

export function renderEditionDeskPanel(
    allNodes: AtlasNode[],
    editionArt: Map<string, string>,
    catalog: string
): string {
    const ed = editions.find(e => e.catalog === catalog) ?? editions[0];
    const { olByName } = parseEditionTracklists(allNodes, '');
    const cover = editionArt.get(ed.catalog);
    const olHtml = olByName.get(ed.name) ?? '';

    return '<div class="editionDeskMobileBar">' +
        '<button type="button" class="editionBackTopBtn" data-editions-top>↑ 返回选集封面</button>' +
    '</div>' +
    '<header class="editionDeskHead">' +
        '<figure class="editionDeskCover">' +
            (cover ? '<img width="128" height="128" src="' + esc(cover) + '" alt="《' + esc(ed.name) + '》合辑封面" decoding="async">' : '') +
        '</figure>' +
        '<div class="editionDeskMeta">' +
            '<h3>' + esc(ed.name) + '</h3>' +
            '<p class="editionDeskSub">' + esc(ed.label) + ' · ' + ed.year + '</p>' +
            '<p class="editionDeskCode">' + esc(ed.catalog) + ' · ' + ed.tracks.length + ' 首曲目</p>' +
            '<a class="editionDeskLink" href="' + esc(ed.source) + '" target="_blank" rel="noopener noreferrer">厂牌发行页 ↗</a>' +
        '</div>' +
    '</header>' +
    '<div class="editionTrackList editionTrackList--desk">' + olHtml + '</div>';
}

export function renderEditionsMarkup(
    allNodes: AtlasNode[],
    rawTerm: string,
    editionArt: Map<string, string>,
    activeEditionCatalog: string
): { html: string; status: string } {
    const term = rawTerm.trim();
    const parsed = parseEditionTracklists(allNodes, term);
    if (!parsed.hasMarkup) {
        return {
            html: '<div class="emptyState"><p>没有匹配的曲目或音乐人。</p></div>',
            status: term ? '没有匹配的曲目' : '',
        };
    }

    // Search mode: direct expanded list of matched compilations and tracks
    if (term) {
        const cards = editions
            .filter(ed => parsed.olByName.has(ed.name))
            .map(ed => {
                const cover = editionArt.get(ed.catalog);
                return '<article class="editionSearchHit">' +
                    '<header class="editionHitHead">' +
                        (cover ? '<img class="editionHitCover" width="68" height="68" src="' + esc(cover) + '" alt="《' + esc(ed.name) + '》合辑封面" loading="lazy" decoding="async">' : '') +
                        '<div class="editionHitMeta">' +
                            '<h3>' + esc(ed.name) + '</h3>' +
                            '<p>' + esc(ed.label) + ' · ' + ed.year + ' · ' + esc(ed.catalog) + '</p>' +
                        '</div>' +
                    '</header>' +
                    '<div class="editionTrackList">' + (parsed.olByName.get(ed.name) ?? '') + '</div>' +
                '</article>';
            }).join('');

        return {
            html: '<div class="editionSearchResults">' + cards + '</div>',
            status: '找到 ' + parsed.matches + ' 首',
        };
    }

    // Zero-Jump Sticky Split Listening Desk: left shelves stay completely fixed while right desk swaps cleanly
    const selected = editions.find(e => e.catalog === activeEditionCatalog) ?? editions[0];
    const groups = [
        {
            title: '海外再版选集',
            subtitle: 'Light in the Attic · Cultures of Soul · Wewantsounds',
            list: editions.filter(ed => !ed.name.startsWith('CITY MUSIC TOKYO')),
        },
        {
            title: '日本本土企划：CITY MUSIC TOKYO',
            subtitle: 'Victor · Universal · Nippon Columbia',
            list: editions.filter(ed => ed.name.startsWith('CITY MUSIC TOKYO')),
        },
    ];

    const mobileJump =
        '<button type="button" class="editionMobileJump" data-jump-desk>' +
            '<span>当前选集：<strong id="editionMobileCurrent">' + esc(selected.name) + '</strong></span>' +
            '<em>查看曲目 ↓</em>' +
        '</button>';

    const leftCol = '<div class="editionCatalogCol">' + mobileJump + groups.map(group => {
        const sleeves = group.list.map(ed => {
            const cover = editionArt.get(ed.catalog);
            const active = ed.catalog === selected.catalog;
            return '<button type="button" class="editionSleeveBtn" data-select-edition="' + esc(ed.catalog) + '" aria-pressed="' + active + '">' +
                '<span class="editionSleeveArt">' +
                    (cover ? '<img class="editionCoverImg" width="240" height="240" src="' + esc(cover) + '" alt="《' + esc(ed.name) + '》合辑封面" loading="lazy" decoding="async">' : '') +
                '</span>' +
                '<span class="editionSleeveMeta">' +
                    '<strong>' + esc(ed.name) + '</strong>' +
                    '<span>' + esc(ed.label) + ' · ' + ed.year + '</span>' +
                '</span>' +
            '</button>';
        }).join('');

        return '<div class="editionGroup">' +
            '<header class="editionGroupHead"><h2>' + esc(group.title) + '</h2><small>' + esc(group.subtitle) + '</small></header>' +
            '<div class="editionShelf">' + sleeves + '</div>' +
        '</div>';
    }).join('') + '</div>';

    const rightCol =
        '<aside class="editionDeskCol" aria-label="选集曲目">' +
            '<section id="editionDeskPanel" class="editionDeskPanel">' +
                renderEditionDeskPanel(allNodes, editionArt, selected.catalog) +
            '</section>' +
        '</aside>';

    return { html: '<div class="editionSplit">' + leftCol + rightCol + '</div>', status: '' };
}
