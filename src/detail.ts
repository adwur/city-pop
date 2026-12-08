import type { AtlasNode, Edge } from './data/model';
import { markets, missingMarketNote, roles, revivalLabels } from './data/model';
import { editions } from './data/listening-index';
import { html } from './chart';
import { displayTitle, isJapaneseTitledAlbum, secondaryTitleEntries } from './titles';

export { displayTitle as originalTitle } from './titles';

export interface AlbumCover { image: string; source: string; }

const certaintyNote = {
    verified: '条目史实有原始发行物、厂牌目录或公开出版资料印证。',
    consensus: '条目定位综合日本流行音乐史通行记述整理。',
    debatable: '学界与乐迷对该条目的风格归属或历史评价仍有不同意见。',
};

function secondaryNames(node: AtlasNode) {
    const entries = secondaryTitleEntries(node);
    if (!entries.length) return '';
    return '<p class="record-names">' +
        entries.map(item => '<span lang="' + item.lang + '">' + html(item.text) + '</span>').join('<span aria-hidden="true"> / </span>') +
        '</p>';
}

function axesInWords(node: AtlasNode) {
    const roots = node.x <= -60 ? '欧美色彩鲜明' : node.x < -20 ? '偏欧美' :
        node.x >= 60 ? '本土歌谣色彩鲜明' : node.x > 20 ? '偏本土歌谣' : '欧美与本土交融';
    const scene = node.y <= -60 ? '夜色浓' : node.y < -20 ? '偏夜间' :
        node.y >= 60 ? '日间感鲜明' : node.y > 20 ? '偏日间' : '日夜之间';
    return '<dl class="record-axis-words"><div><dt>音乐根源</dt><dd>' + roots +
        '</dd></div><div><dt>氛围场景</dt><dd>' + scene + '</dd></div></dl>';
}

function scale(left: string, right: string, value: number) {
    const point = Number.isFinite(value) ? Math.max(-100, Math.min(100, value)) : 0;
    return '<div class="record-scale"><div><span>' + left + '</span><span>' + right +
        '</span></div><i aria-hidden="true"><b style="left:' + ((point + 100) / 2) + '%"></b></i></div>';
}

function nodeButton(node: AtlasNode, label = displayTitle(node)) {
    const langAttr = node.kind === 'album' ? (isJapaneseTitledAlbum(node) ? ' lang="ja"' : ' lang="en"') : '';
    return '<button type="button" class="record-node"' + langAttr + ' data-node="' + html(node.id) + '">' + html(label) + '</button>';
}

function safeSource(url: string | undefined, label: string) {
    if (!url) return '';
    try {
        const source = new URL(url);
        if ((source.protocol !== 'https:' && source.protocol !== 'http:') || source.username || source.password) return '';
        return '<a href="' + html(source.href) + '" target="_blank" rel="noopener noreferrer">' +
            html(label) + ' <span class="record-host">' + html(source.hostname.replace(/^www\./, '')) + ' ↗</span></a>';
    } catch {
        return '';
    }
}

function sourceLinks(node: AtlasNode, coverSource?: string) {
    const entries = [[node.source, '条目资料'], [node.commercial_source, '发行期记录'], [node.market_source, '传播记录'], [node.platform_audience?.source, 'Last.fm 页面'], [coverSource, '专辑封面']] as const;
    const unique = new Map<string, string[]>();
    for (const [url, label] of entries) {
        if (url) unique.set(url, [...(unique.get(url) ?? []), label]);
    }
    return [...unique].map(([url, labels]) => safeSource(url, labels.join('、'))).filter(Boolean).join('');
}

export type DetailTab = 'overview' | 'relations' | 'market' | 'sources';
const tabTitles: Record<DetailTab, string> = {
    overview: '简介',
    relations: '署名与关联',
    market: '发行与传播',
    sources: '资料出处',
};

const streamingRestrictedArtists = new Set(['tatsuro', 'sugar-babe', 'niagara-triangle']);

function listenLinks(n: AtlasNode, artists: AtlasNode[]) {
    if (n.kind !== 'album') return '';
    const primary = artists[0];
    const q = encodeURIComponent((primary ? primary.en + ' ' : '') + displayTitle(n));
    const restricted = artists.some(a => streamingRestrictedArtists.has(a.id));
    const links = [
        ['YouTube Music', 'https://music.youtube.com/search?q=' + q],
        ['Spotify', 'https://open.spotify.com/search/' + q],
        ['Apple Music', 'https://music.apple.com/search?term=' + q],
        ['Discogs', 'https://www.discogs.com/search/?q=' + q + '&type=release'],
    ].map(([label, href]) =>
        '<a href="' + html(href) + '" target="_blank" rel="noopener noreferrer">' + label + ' ↗</a>'
    ).join('');
    const tip = restricted
        ? '<small class="record-listen-tip">山下达郎多数录音室专辑未上架主流流媒体，推荐通过 YouTube 或实体黑胶 / CD 聆听。</small>'
        : '';
    return '<div class="record-listen"><h4>试听与检索</h4><div class="record-listen-links">' + links + '</div>' + tip + '</div>';
}

function formatMarketNote(note: string) {
    // Visually separate dry verification caveats from the main sales/reception conclusion without altering innerText.
    const idx = note.search(/(?:海外问卷|无法据此|未核实|不能量化|缺少可比|不能分配给|两者均不能|当代跨国回流规模未知|原录音全球播放量未知)/);
    if (idx <= 0) return '<p class="record-detail-copy">' + html(note) + '</p>';
    return '<p class="record-detail-copy">' + html(note.slice(0, idx)) +
        '<span class="record-caveat">' + html(note.slice(idx)) + '</span></p>';
}

function recordRelations(n: AtlasNode, edges: Edge[]) {
    const all = edges.filter(edge => edge.from === n.id || edge.to === n.id);
    if (n.kind === 'album') {
        return all.filter(e => !(e.role === 'artist' && e.to === n.id));
    }
    if (n.kind === 'artist') {
        return all.filter(e => !(e.role === 'artist' && e.from === n.id));
    }
    return all;
}

export function detailTabs(n: AtlasNode, relations: Edge[]): DetailTab[] {
    const keys: DetailTab[] = ['overview'];
    if (relations.length) keys.push('relations');
    if (n.kind === 'album') keys.push('market');
    keys.push('sources');
    return keys;
}

function marketSummary(n: AtlasNode) {
    return '<dl><div><dt>日本初版反响</dt><dd>' + html(markets[n.commercial ?? 'unknown']) + '</dd></div>' +
        '<div><dt>再发现记录</dt><dd>' + html(revivalLabels[n.revival_basis ?? 'unknown']) + '</dd></div></dl>';
}

function relationRows(n: AtlasNode, relations: Edge[], db: Map<string, AtlasNode>) {
    return '<ul class="record-relations">' + relations.flatMap(e => {
        const outgoing = e.from === n.id, other = db.get(outgoing ? e.to : e.from);
        if (!other) return [];
        const role = e.role === 'artist' ? (outgoing ? '唱片' : '主艺人') :
            e.role === 'influence' ? (outgoing ? '影响了' : '影响来源') :
            e.role === 'revival' ? (outgoing ? '关联再发现' : '复兴关联') :
            e.role === 'inclusion' ? (outgoing ? '曲目获收录' : '收录来源') :
            e.role === 'curation' ? (outgoing ? '参与编选' : '编选者') :
            e.role === 'member' ? (outgoing ? '所属组合' : '成员') : roles[e.role];
        const debateTag = e.confidence === 'debatable' ? '<small class="credit-debate">归类存疑</small>' : '';
        const srcLink = safeSource(e.source, '出处');
        const foot = (debateTag || srcLink)
            ? '<footer class="credit-foot">' + debateTag + '<div class="record-sources">' + srcLink + '</div></footer>'
            : '';
        return '<li><div class="credit-line"><span class="credit-role">' + html(role) + '</span>' + nodeButton(other) +
            '<time>' + e.year + '</time></div><p>' + html(e.musicology_note) + '</p>' + foot + '</li>';
    }).join('') + '</ul>';
}

export function tabPanelContent(
    n: AtlasNode,
    allEdges: Edge[],
    db: Map<string, AtlasNode>,
    requested: DetailTab,
    compact = false,
    coverSource?: string
) {
    const relations = recordRelations(n, allEdges);
    const tabs = detailTabs(n, relations);
    const active = tabs.includes(requested) ? requested : tabs[0];
    if (active === 'overview') {
        const allWorks = allEdges.filter(e => e.role === 'artist' && e.from === n.id).map(e => db.get(e.to))
            .filter((v): v is AtlasNode => v?.kind === 'album').sort((a, b) => a.year - b.year);
        const works = compact ? allWorks.slice(0, 3) : allWorks;
        const artists = allEdges.filter(e => e.role === 'artist' && e.to === n.id).map(e => db.get(e.from)).filter((v): v is AtlasNode => !!v);
        const debate = n.confidence === 'debatable' ? '<small class="record-debate">归类存疑</small>' : '';
        const hearing = n.kind === 'event' ? '' : compact ? axesInWords(n) :
            '<section class="record-axes" aria-label="听感取向">' +
            scale('欧美流行', '日本本土歌谣', n.x) + scale('夜间都市', '日间海岸', n.y) +
            '</section>';
        const workLinks = works.length ? '<div class="record-works"><h4>收录专辑</h4><div>' + works.map(w => nodeButton(w)).join(' / ') + '</div></div>' : '';
        const edition = n.kind === 'event' ? editions.find(e => e.source === n.source) : undefined;
        const trackLink = edition ? '<button type="button" class="record-node record-edition-link" data-edition="' + html(edition.catalog) + '">选集曲目（' + edition.tracks.length + ' 首）</button>' : '';
        const listen = !compact ? listenLinks(n, artists) : '';
        return {
            section: active,
            content: '<div class="record-reading"><p class="record-note">' + html(n.musicology_note) + '</p>' + debate + '</div>' +
                hearing + workLinks + trackLink + listen,
        };
    }
    if (active === 'relations') {
        return { section: active, content: relationRows(n, relations, db) };
    }
    if (active === 'market') {
        const audience = n.platform_audience;
        const bands = { limited: '不足 1 万', medium: '1 万至 10 万', high: '10 万以上' };
        let body = '<section class="record-market" aria-label="发行与传播">' + marketSummary(n) + '</section>';
        if (n.market_note && n.market_note !== missingMarketNote) body += formatMarketNote(n.market_note);
        if (audience) {
            body += '<p class="record-detail-copy record-caveat">Last.fm 同名专辑页累计听众在' +
                bands[audience.band] + '区间（' + html(audience.observed_on) + ' 记录，不同语种词条未合并）。</p>';
        }
        body += '<div class="record-sources">' + sourceLinks(n) + '</div>';
        return { section: active, content: body };
    }
    return {
        section: active,
        content: '<p class="record-confidence">' + html(certaintyNote[n.confidence]) + '</p><div class="record-sources">' +
            sourceLinks(n, n.kind === 'album' ? coverSource : undefined) + '</div>',
    };
}

export function card(
    n: AtlasNode,
    allEdges: Edge[],
    db: Map<string, AtlasNode>,
    compact = false,
    cover?: AlbumCover,
    requestedTab: DetailTab = 'overview',
    idPrefix = 'detail'
) {
    const relations = recordRelations(n, allEdges);
    const tabs = detailTabs(n, relations);
    const active = tabs.includes(requestedTab) ? requestedTab : tabs[0];
    const artists = allEdges.filter(e => e.role === 'artist' && e.to === n.id).map(e => db.get(e.from)).filter((v): v is AtlasNode => !!v);
    const title = displayTitle(n);
    const titleLang = n.kind === 'album' ? (isJapaneseTitledAlbum(n) ? 'ja' : 'en') : 'zh';
    const kind = { album: '专辑', artist: '音乐人 / 乐队', genre: '流派', event: '传播事件' }[n.kind];
    const metaRight = n.kind === 'album'
        ? html(n.year) + ' 年发行 · ' + html(n.branch)
        : n.kind === 'artist'
            ? html(n.year) + ' 年起活跃 · ' + html(n.branch)
            : n.kind === 'event'
                ? html(n.year) + ' 年 · ' + html(n.branch)
                : html(n.branch);
    const safePrefix = html(idPrefix);
    const byline = artists.length ? '<p class="record-byline"><span>音乐人</span>' + artists.map(a => nodeButton(a, a.zh)).join(' / ') + '</p>' : '';
    const names = '<h3 id="' + safePrefix + '-record-title" lang="' + titleLang + '">' + html(title) + '</h3>' + secondaryNames(n) + byline;

    let identity = names;
    if (n.kind === 'album' && cover) {
        const artwork =
            '<figure class="record-artwork' + (compact ? ' record-artwork--compact' : '') + '">' +
                '<img class="record-cover" width="220" height="220" src="' + html(cover.image) + '" alt="《' + html(title) + '》专辑封面">' +
            '</figure>';
        identity = '<div class="record-identity">' + artwork + '<div class="record-title-block">' + names + '</div></div>';
    }

    const header = '<header class="record-header"><p class="record-meta"><span>' + kind + '</span><span>' + metaRight + '</span></p>' + identity + '</header>';
    const tabButtons = tabs.map(key => {
        const selected = key === active;
        const count = key === 'relations' ? '<small class="tab-count">' + relations.length + '</small>' : '';
        return '<button type="button" role="tab" id="' + safePrefix + '-tab-' + key + '" data-tab="' + key + '" data-record="' + html(n.id) +
            '" aria-selected="' + selected + '" tabindex="' + (selected ? '0' : '-1') + '">' + tabTitles[key] + count + '</button>';
    }).join('');
    const panels = tabs.map(key => {
        const selected = key === active;
        const { content } = tabPanelContent(n, allEdges, db, key, compact, cover?.source);
        return '<div class="record-tabpanel" role="tabpanel" id="' + safePrefix + '-panel-' + key + '" aria-labelledby="' +
            safePrefix + '-tab-' + key + '" data-panel="' + key + '"' +
            (selected ? ' tabindex="0"' : ' hidden="until-found"') + '><div class="record-panel-body">' + content + '</div></div>';
    }).join('');
    return '<section class="record-file' + (compact ? ' record-file--compact' : '') + '" data-record-card="' + html(n.id) + '">' +
        header +
        '<div class="record-tabs" role="tablist" aria-label="档案栏目">' + tabButtons + '</div>' +
        '<div class="record-panels">' + panels + '</div></section>';
}

export function activateCardTab(cardRoot: Element, key: DetailTab, focusTab = false): DetailTab {
    const tabs = Array.from(cardRoot.querySelectorAll<HTMLButtonElement>(':scope > .record-tabs > [role="tab"]'));
    const chosen = tabs.find(btn => btn.dataset.tab === key) ?? tabs[0];
    if (!chosen) return 'overview';
    const activeKey = (chosen.dataset.tab as DetailTab) || 'overview';
    for (const tab of tabs) {
        const selected = tab === chosen;
        tab.setAttribute('aria-selected', String(selected));
        tab.setAttribute('tabindex', selected ? '0' : '-1');
    }
    const panels = Array.from(cardRoot.querySelectorAll<HTMLElement>(':scope > .record-panels > [role="tabpanel"]'));
    for (const panel of panels) {
        const selected = panel.dataset.panel === activeKey;
        if (selected) {
            panel.removeAttribute('hidden');
            panel.setAttribute('tabindex', '0');
            const body = panel.querySelector<HTMLElement>('.record-panel-body');
            if (body) body.scrollTop = 0;
        } else {
            panel.setAttribute('hidden', 'until-found');
            panel.removeAttribute('tabindex');
        }
    }
    chosen.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focusTab) chosen.focus({ preventScroll: true });
    return activeKey;
}
