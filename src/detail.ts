import type { AtlasNode, Edge } from './data/model';
import { markets, roles } from './data/model';
import { html } from './chart';

const certainty = {
    verified: '有资料可核对',
    consensus: '较常见的听感判断',
    debatable: '归类存在争议',
};

function originalTitle(node: AtlasNode) {
    // For English-language covers, keep readable title case from the English field.
    const same = node.ja.normalize('NFKC').toLowerCase() === node.en.normalize('NFKC').toLowerCase();
    return node.kind === 'album' ? (same ? node.en : node.ja) : node.zh;
}

function secondaryNames(node: AtlasNode, title: string) {
    const seen = new Set([title.normalize('NFKC').toLowerCase()]);
    const alternate: string[] = [];
    for (const [name, lang] of [[node.zh, 'zh'], [node.ja, 'ja'], [node.en, 'en']]) {
        const key = name.normalize('NFKC').toLowerCase();
        if (name && !seen.has(key)) {
            seen.add(key);
            alternate.push('<span lang="' + lang + '">' + html(name) + '</span>');
        }
    }
    return alternate.length ? '<p class="record-names">' + alternate.join('<span aria-hidden="true"> / </span>') + '</p>' : '';
}

function axesInWords(node: AtlasNode) {
    const roots = node.x <= -60 ? '欧美音乐的影响更鲜明' : node.x < -20 ? '偏向欧美音乐根源' :
        node.x >= 60 ? '日本本土歌谣的影响更鲜明' : node.x > 20 ? '偏向日本本土歌谣' : '欧美音乐与日本歌谣相互交融';
    const scene = node.y <= -60 ? '夜色和都会感很突出' : node.y < -20 ? '更接近夜间都市' :
        node.y >= 60 ? '明朗的日间感很突出' : node.y > 20 ? '更接近日间海岸' : '介于白昼与夜色之间';
    return '<dl class="record-axis-words"><div><dt>音乐根源</dt><dd>' + roots +
        '</dd></div><div><dt>氛围场景</dt><dd>' + scene + '</dd></div></dl>';
}

function scale(left: string, right: string, value: number) {
    const point = Number.isFinite(value) ? Math.max(-100, Math.min(100, value)) : 0;
    return '<div class="record-scale"><div><span>' + left + '</span><b>' + (point > 0 ? '+' : '') +
        point + '</b><span>' + right + '</span></div><i aria-hidden="true"><b style="left:' +
        ((point + 100) / 2) + '%"></b></i></div>';
}

function nodeButton(node: AtlasNode, label = originalTitle(node)) {
    return '<button type="button" class="record-node" data-node="' + html(node.id) + '">' + html(label) + '</button>';
}

function safeSource(url: string | undefined, label: string) {
    if (!url) return '';
    try {
        const source = new URL(url);
        if ((source.protocol !== 'https:' && source.protocol !== 'http:') || source.username || source.password) return '';
        return '<a href="' + html(source.href) + '" target="_blank" rel="noopener noreferrer">' +
            html(label) + ' <span class="record-host">' + html(source.hostname.replace(/^www\./, '')) + '</span></a>';
    } catch {
        return '';
    }
}

function sourceLinks(node: AtlasNode) {
    const entries = [[node.source, '基础资料'], [node.commercial_source, '发行期商绩依据'], [node.market_source, '市场与回流依据']] as const;
    const unique = new Map<string, string[]>();
    for (const [url, label] of entries) {
        if (url) unique.set(url, [...(unique.get(url) ?? []), label]);
    }
    return [...unique].map(([url, labels]) => safeSource(url, labels.join('、'))).filter(Boolean).join('');
}

export function card(n: AtlasNode, allEdges: Edge[], db: Map<string, AtlasNode>, compact = false): string {
    const relations = allEdges.filter(e => e.from === n.id || e.to === n.id);
    const byId = (edge: Edge) => db.get(edge.from === n.id ? edge.to : edge.from);
    const artists = relations.filter(e => e.role === 'artist' && e.to === n.id).map(byId)
        .filter((node): node is AtlasNode => Boolean(node));
    const primaryLinks = relations.filter(e => e.role === 'artist' && e.from === n.id).map(byId)
        .filter((node): node is AtlasNode => node?.kind === 'album').sort((a, b) => a.year - b.year);
    const heading = originalTitle(n);
    const kind = n.kind === 'album' ? '专辑' : n.kind === 'genre' ? '流派' : '音乐人 / 乐队';
    const yearLabel = n.kind === 'album' ? '发行' : '入谱';
    const byline = artists.length ? '<p class="record-byline"><span>主艺人</span> ' +
        artists.map(a => nodeButton(a, a.zh)).join(' ') + '</p>' : '';
    const fileHeader = '<header class="record-header"><p class="record-meta"><span>' + kind + '</span><span>' +
        html(n.year) + ' 年' + yearLabel + '</span></p><h3>' + html(heading) + '</h3>' +
        secondaryNames(n, heading) + byline + '</header>';
    const works = primaryLinks.slice(0, compact ? 1 : 3);
    const workLinks = works.length ? '<div class="record-works"><h4>收录作品</h4><div>' +
        works.map(work => nodeButton(work)).join(' ') + '</div></div>' : '';
    const relationRows = relations.flatMap(e => {
        const other = byId(e);
        if (!other) return [];
        const outgoing = e.from === n.id;
        const line = e.role === 'influence' ? (outgoing ? '影响了' : '受到影响') :
            e.role === 'revival' ? (outgoing ? '关联再发现' : '复兴关联') :
            e.role === 'member' ? (outgoing ? '所属组合' : '成员') : roles[e.role];
        return '<li><div><span>' + html(line) + '</span>' + nodeButton(other) +
            '</div><p>' + html(e.musicology_note) + '</p><small>' + html(e.year) + ' 年 · ' +
            html(certainty[e.confidence]) + ' · 关联权重 ' + html(e.weight) + '</small>' +
            '<div class="record-sources">' + safeSource(e.source, '关系出处') + '</div></li>';
    });
    const relationDetails = relationRows.length ? '<details class="record-disclosure"><summary>署名与音乐关联 <small>' +
        relationRows.length + '</small></summary><ul class="record-relations">' + relationRows.join('') + '</ul></details>' : '';
    const market = n.kind === 'album' ? '<section class="record-market"><h4>这张唱片的传播</h4><dl>' +
        '<div><dt>日本发行期商绩</dt><dd>' + html(markets[n.commercial ?? 'unknown']) + '</dd></div>' +
        '<div><dt>当代回流关注度</dt><dd>' + html(markets[n.revival ?? 'unknown']) + '</dd></div></dl>' +
        (n.market_note ? '<details class="record-disclosure"><summary>两项指标怎样判定</summary><p>' +
            html(n.market_note) + '</p></details>' : '') + '</section>' : '';
    const coordinateDetails = '<details class="record-disclosure"><summary>查看双轴数值</summary>' +
        scale('欧美音乐', '日本本土歌谣', n.x) + scale('夜间都市', '日间海岸', n.y) +
        '<p class="record-scale-caption">刻度从 −100 到 +100。离中点越远，表示听感越偏向那一端。</p></details>';
    const links = sourceLinks(n);
    const sources = '<details class="record-disclosure"><summary>出处与归类依据</summary><p>' +
        html(n.branch) + ' · ' + html(certainty[n.confidence]) + '</p><div class="record-sources">' + links + '</div></details>';
    return '<section class="record-file' + (compact ? ' record-file--compact' : '') + '">' + fileHeader +
        '<div class="record-reading"><h4>为什么放在这里</h4>' + axesInWords(n) +
        '<p class="record-note">' + html(n.musicology_note) + '</p>' +
        (n.confidence === 'debatable' ? '<small class="record-debate">这一归类存在争议</small>' : '') +
        '</div>' + workLinks + market + coordinateDetails + relationDetails + sources + '</section>';
}
