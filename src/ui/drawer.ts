import type { AtlasNode, Edge } from '../data/model';
import { markets, missingMarketNote, revivalLabels, roles } from '../data/model';
import { editions } from '../data/listening-index';
import { listenLinks } from '../data/listen-links';
import { displayTitle, secondaryTitleEntries } from '../titles';
import { firstPressings } from './pressings';
import type { ArchiveIndex } from './helpers';
import {
    albumTitleLang,
    albumCredits,
    archiveDrawerLabels,
    esc,
    kindLabels,
    primaryArtistText,
    relatedAlbumsFor,
    representativeCover,
} from './helpers';

const streamingRestrictedArtists = new Set(['tatsuro', 'sugar-babe', 'niagara-triangle']);

function safeLink(url: string | undefined, label: string): string {
    if (!url) return '';
    try {
        const parsed = new URL(url);
        if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || parsed.username || parsed.password) return '';
        return '<a href="' + esc(parsed.href) + '" target="_blank" rel="noopener noreferrer">' +
            esc(label) + ' <span class="sourceHost">' + esc(parsed.hostname.replace(/^www\./, '')) + ' ↗</span></a>';
    } catch {
        return '';
    }
}

function sourceLinksHtml(node: AtlasNode, coverSource?: string): string {
    const entries = [
        [node.source, '条目资料'],
        [firstPressings[node.id]?.source, '日本初版 LP'],
        [node.commercial_source, '发行期记录'],
        [node.market_source, '传播记录'],
        [node.platform_audience?.source, 'Last.fm 页面'],
        [coverSource, '专辑封面'],
    ] as const;
    const grouped = new Map<string, string[]>();
    for (const [url, label] of entries) {
        if (url) grouped.set(url, [...(grouped.get(url) ?? []), label]);
    }
    return [...grouped].map(([url, labels]) => safeLink(url, labels.join('、'))).filter(Boolean).join('');
}

function safeDirectHref(url: string | undefined): string {
    if (!url) return '';
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return '';
        return parsed.href;
    } catch {
        return '';
    }
}

function listenRow(node: AtlasNode, artists: AtlasNode[]): string {
    if (node.kind !== 'album') return '';
    const entry = listenLinks[node.id];
    const items: Array<[string, string | undefined]> = [
        ['YouTube Music', entry?.youtubeMusic],
        ['Spotify', entry?.spotify],
        [entry?.appleJpOnly ? 'Apple Music (JP)' : 'Apple Music', entry?.apple],
        ['Discogs', entry?.discogs],
    ];
    const links = items.map(([label, raw]) => {
        const href = safeDirectHref(raw);
        return href
            ? '<a class="listenLink" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ' ↗</a>'
            : '';
    });

    const hasStreaming = Boolean(entry?.youtubeMusic || entry?.spotify || entry?.apple);
    const restricted = entry?.discogs && artists.some(a => streamingRestrictedArtists.has(a.id));
    const tipText = entry?.note
        ?? (!hasStreaming && restricted
            ? '山下达郎多数录音室专辑未上架主流流媒体，此处仅保留已核实的实体发行档案页。'
            : !hasStreaming
                ? (entry?.discogs
                    ? '暂未核实到该专辑的主流流媒体上架页面，可通过 Discogs 发行档案或下方资料出处查阅。'
                    : '暂未核实到该专辑的主流流媒体直达页面，可通过下方资料出处查阅。')
                : '');
    const tip = tipText ? '<p class="drawerTip">' + esc(tipText) + '</p>' : '';
    const edition = links.pop();
    const streams = links.join('');
    if (!streams && !edition) return tip;
    return '<div class="drawerListen">' +
        (streams ? '<div><span>聆听</span>' + streams + '</div>' : '') +
        (edition ? '<div><span>版本</span>' + edition + '</div>' : '') +
    '</div>' + tip;
}

function renderCreditSummary(idx: ArchiveIndex, albumId: string): string {
    const people = new Map<string, string[]>();
    for (const edge of albumCredits(idx, albumId)) {
        const list = people.get(edge.from) ?? [];
        list.push(roles[edge.role]);
        people.set(edge.from, list);
    }
    if (!people.size) return '';
    const entries = [...people].slice(0, 4).map(([id, jobs]) =>
        '<div><dt>' + jobs.join('、') + '</dt><dd>' +
            '<button type="button" class="drawerEntityLink" data-open-record="' + esc(id) + '">' + esc(idx.db.get(id)!.zh) + '</button>' +
        '</dd></div>'
    ).join('');
    return '<section class="creditSummary"><header><h3>录音署名选摘</h3>' +
        '<button class="textArrowBtn" type="button" id="jumpCredits">逐条查阅 ↓</button></header>' +
        '<dl>' + entries + '</dl></section>';
}

function scaleRow(left: string, right: string, value: number): string {
    const pct = (Math.max(-100, Math.min(100, Number.isFinite(value) ? value : 0)) + 100) / 2;
    return '<div class="tendencyRow"><div><span>' + left + '</span><span>' + right + '</span></div>' +
        '<i aria-hidden="true"><b style="left:' + pct + '%"></b></i></div>';
}

function filteredRelations(node: AtlasNode, allEdges: Edge[]): Edge[] {
    const mine = allEdges.filter(e => e.from === node.id || e.to === node.id);
    if (node.kind === 'album') return mine.filter(e => !(e.role === 'artist' && e.to === node.id));
    if (node.kind === 'artist') return mine.filter(e => !(e.role === 'artist' && e.from === node.id));
    return mine;
}

function relationLabel(node: AtlasNode, e: Edge): string {
    const out = e.from === node.id;
    if (e.role === 'artist') return out ? '唱片' : '主艺人';
    if (e.role === 'influence') return out ? '影响了' : '影响来源';
    if (e.role === 'revival') return out ? '关联再发现' : '复兴关联';
    if (e.role === 'inclusion') return out ? '曲目获收录' : '收录来源';
    if (e.role === 'curation') return out ? '参与编选' : '编选者';
    if (e.role === 'member') return out ? '所属组合' : '成员';
    return roles[e.role];
}

export interface DrawerContext {
    node: AtlasNode;
    backNode?: AtlasNode;
    stepPosition?: { index: number; total: number };
    showAllCredits?: boolean;
}

export function renderDrawerContent(idx: ArchiveIndex, allEdges: Edge[], ctx: DrawerContext): string {
    const { node, backNode, stepPosition, showAllCredits } = ctx;
    const title = displayTitle(node);
    const titleLang = albumTitleLang(node);
    const cover = idx.albumArt.get(node.id);
    const artists = idx.albumArtistMap.get(node.id) ?? [];
    const ownAlbums = idx.artistAlbumsMap.get(node.id) ?? [];
    const relations = filteredRelations(node, allEdges);
    const related = relatedAlbumsFor(idx, node, 4);
    const pressing = firstPressings[node.id];
    const secondary = secondaryTitleEntries(node);

    const topLeft = backNode
        ? '<button type="button" id="recordBack" class="drawerNavBtn">← 返回 ' + esc(displayTitle(backNode)) + '</button>'
        : stepPosition
            ? '<span class="drawerCounter">' + (stepPosition.index + 1) + ' / ' + stepPosition.total + '</span>'
            : '<span class="drawerCounter">' + archiveDrawerLabels[node.kind] + '</span>';

    const stepBtns = stepPosition && stepPosition.total > 1
        ? '<button type="button" id="drawerPrev" class="drawerStepBtn" aria-label="上一项" title="上一项 (←)">‹</button>' +
          '<button type="button" id="drawerNext" class="drawerStepBtn" aria-label="下一项" title="下一项 (→)">›</button>'
        : '';

    const metaLine = node.kind === 'album'
        ? node.year + ' 年发行 · ' + node.branch
        : node.kind === 'artist'
            ? node.year + ' 年起活跃 · ' + node.branch
            : node.kind === 'event'
                ? node.year + ' 年 · ' + node.branch
                : node.branch;

    let artworkMarkup = '';
    if (node.kind === 'album' && cover) {
        artworkMarkup =
            '<figure class="drawerCoverFrame">' +
                '<img class="drawerCoverImg" width="240" height="240" src="' + esc(cover.image) + '" alt="《' + esc(title) + '》专辑封面">' +
            '</figure>';
    } else if (node.kind === 'artist') {
        const rep = representativeCover(idx, node);
        if (rep) {
            artworkMarkup =
                '<figure class="drawerCoverFrame drawerCoverFrame--artist">' +
                    '<img class="drawerCoverImg" width="240" height="240" src="' + esc(rep.image) + '" alt="' + esc(title) + ' 代表唱片封面">' +
                '</figure>';
        }
    }

    const headerHtml =
        '<header class="drawerHeader' + (artworkMarkup ? ' has-cover' : '') + '">' +
            '<p class="drawerKicker"><span>' + kindLabels[node.kind] + '</span><span>' + esc(metaLine) + '</span></p>' +
            '<div class="drawerIdentity">' +
                artworkMarkup +
                '<div class="drawerTitleCol">' +
                    '<h2 id="drawerRecordTitle" lang="' + titleLang + '">' + esc(title) + '</h2>' +
                    (pressing ? '<p class="drawerPressing">' + esc(pressing.label) + ' · ' + esc(pressing.catalog) + '</p>' : '') +
                    (secondary.length
                        ? '<p class="drawerAltNames">' + secondary.map(item => '<span lang="' + item.lang + '">' + esc(item.text) + '</span>').join(' / ') + '</p>'
                        : '') +
                    (artists.length
                        ? '<p class="drawerByline"><span>音乐人</span>' +
                            artists.map(a => '<button type="button" class="drawerEntityLink" data-open-record="' + esc(a.id) + '">' + esc(a.zh) + '</button>').join(' / ') +
                          '</p>'
                        : '') +
                    (node.confidence === 'debatable' ? '<span class="drawerTag">归类存疑</span>' : '') +
                '</div>' +
            '</div>' +
            listenRow(node, artists) +
        '</header>';

    // 1. Liner overview & listening tendency
    const overviewSection =
        '<section class="drawerBlock">' +
            '<p class="drawerProse">' + esc(node.musicology_note) + '</p>' +
            (node.kind === 'album' ? renderCreditSummary(idx, node.id) : '') +
            (node.kind !== 'event'
                ? '<div class="drawerTendency">' +
                    scaleRow('欧美律动', '日本歌谣', node.x) +
                    scaleRow('都市楼群意象', '度假海滨意象', node.y) +
                  '</div>'
                : '') +
        '</section>';

    // 2. Artist discography cover rack (when viewing an artist)
    let discographySection = '';
    if (node.kind === 'artist' && ownAlbums.length) {
        discographySection =
            '<section class="drawerBlock">' +
                '<h3 class="drawerBlockTitle">收录专辑</h3>' +
                '<div class="miniCoverGrid">' +
                    ownAlbums.map(album => {
                        const c = idx.albumArt.get(album.id);
                        const t = displayTitle(album);
                        return '<button type="button" class="miniCoverCard" data-open-record="' + esc(album.id) + '">' +
                            (c ? '<img src="' + esc(c.image) + '" alt="《' + esc(t) + '》专辑封面" width="140" height="140" loading="lazy" decoding="async">' : '') +
                            '<strong lang="' + albumTitleLang(album) + '">' + esc(t) + '</strong>' +
                            '<time>' + album.year + '</time>' +
                        '</button>';
                    }).join('') +
                '</div>' +
            '</section>';
    }

    // Event compilation shortcut
    let editionShortcut = '';
    if (node.kind === 'event') {
        const matchedEd = editions.find(ed => ed.source === node.source);
        if (matchedEd) {
            editionShortcut =
                '<section class="drawerBlock">' +
                    '<button type="button" class="btnOutline" data-open-edition="' + esc(matchedEd.catalog) + '">查看完整选集曲目（' + matchedEd.tracks.length + ' 首） →</button>' +
                '</section>';
        }
    }

    // 3. Market & reception (for albums)
    let marketSection = '';
    if (node.kind === 'album') {
        const audience = node.platform_audience;
        const bands = { limited: '不足 1 万', medium: '1 万至 10 万', high: '10 万以上' };
        const hasNote = Boolean(node.market_note && node.market_note !== missingMarketNote);
        marketSection =
            '<section class="drawerBlock">' +
                '<h3 class="drawerBlockTitle">发行与再发现</h3>' +
                '<dl class="drawerMetrics">' +
                    '<div><dt>日本初版反响</dt><dd>' + esc(markets[node.commercial ?? 'unknown']) + '</dd></div>' +
                    '<div><dt>再发现记录</dt><dd>' + esc(revivalLabels[node.revival_basis ?? 'unknown']) + '</dd></div>' +
                '</dl>' +
                (hasNote ? '<p class="drawerSubProse">' + esc(node.market_note) + '</p>' : '') +
                (audience
                    ? '<p class="drawerSubProse is-muted">Last.fm 同名专辑页累计听众在' + bands[audience.band] + '区间（' + esc(audience.observed_on) + ' 记录，不同语种词条未合并）。</p>'
                    : '') +
            '</section>';
    }

    // 4. Credits & lineage relations
    let relationsSection = '';
    if (relations.length) {
        const visible = showAllCredits ? relations : relations.slice(0, 8);
        const hiddenCount = relations.length - visible.length;
        const listMarkup = visible.flatMap(e => {
            const out = e.from === node.id;
            const other = idx.db.get(out ? e.to : e.from);
            if (!other) return [];
            const otherTitle = displayTitle(other);
            const src = safeLink(e.source, '出处');
            return '<li class="creditRow">' +
                '<div class="creditHead">' +
                    '<span class="creditRole">' + esc(relationLabel(node, e)) + '</span>' +
                    '<button type="button" class="drawerEntityLink" lang="' + albumTitleLang(other) + '" data-open-record="' + esc(other.id) + '">' + esc(otherTitle) + '</button>' +
                    '<time>' + e.year + '</time>' +
                '</div>' +
                '<p>' + esc(e.musicology_note) + '</p>' +
                (src || e.confidence === 'debatable'
                    ? '<div class="creditFoot">' + (e.confidence === 'debatable' ? '<span class="creditDebate">归类存疑</span>' : '') + src + '</div>'
                    : '') +
            '</li>';
        }).join('');

        relationsSection =
            '<section class="drawerBlock">' +
                '<h3 id="creditHeading" class="drawerBlockTitle" tabindex="-1">幕后与关联</h3>' +
                '<ul class="creditLedger">' + listMarkup + '</ul>' +
                (hiddenCount > 0 ? '<button type="button" id="expandAllCredits" class="textArrowBtn">展开其余 ' + hiddenCount + ' 条关联</button>' : '') +
            '</section>';
    }

    // 5. Related albums cover shelf
    let relatedSection = '';
    if (related.length) {
        relatedSection =
            '<section class="drawerBlock">' +
                '<h3 class="drawerBlockTitle">延伸聆听</h3>' +
                '<div class="miniCoverGrid">' +
                    related.map(({ album, reason }) => {
                        const c = idx.albumArt.get(album.id);
                        const t = displayTitle(album);
                        return '<button type="button" class="miniCoverCard" data-open-record="' + esc(album.id) + '">' +
                            (c ? '<img src="' + esc(c.image) + '" alt="《' + esc(t) + '》专辑封面" width="140" height="140" loading="lazy" decoding="async">' : '') +
                            '<strong lang="' + albumTitleLang(album) + '">' + esc(t) + '</strong>' +
                            '<span>' + esc(primaryArtistText(idx, album.id)) + ' · ' + album.year + '</span>' +
                            '<small>' + esc(reason) + '</small>' +
                        '</button>';
                    }).join('') +
                '</div>' +
            '</section>';
    }

    // 6. Sources footer
    const sourcesHtml = sourceLinksHtml(node, node.kind === 'album' ? cover?.source : undefined);
    const footerSection = sourcesHtml
        ? '<section class="drawerBlock drawerSourcesBlock">' +
            '<h3 class="drawerBlockTitle">资料出处</h3>' +
            '<div class="sourceList">' + sourcesHtml + '</div>' +
          '</section>'
        : '';

    return '<div class="drawerTopBar">' +
            '<div class="drawerTopLeft">' + topLeft + '</div>' +
            '<div class="drawerTopRight">' + stepBtns + '<button type="button" id="closeDrawer" class="drawerCloseBtn" aria-label="关闭档案抽屉">关闭 ×</button></div>' +
        '</div>' +
        '<div class="drawerScrollBody" data-record-id="' + esc(node.id) + '">' +
            headerHtml +
            overviewSection +
            discographySection +
            editionShortcut +
            marketSection +
            relationsSection +
            relatedSection +
            footerSection +
        '</div>';
}
