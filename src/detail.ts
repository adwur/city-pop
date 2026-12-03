import type { AtlasNode, Edge } from './data/model';
import { markets, missingMarketNote, roles, revivalLabels } from './data/model';
import {editions} from './data/listening-index';
import { html } from './chart';

export interface AlbumCover { image: string; source: string; }

const certainty = {
    verified: '有据可查',
    consensus: '通行判断',
    debatable: '有争议',
};

export function originalTitle(node: AtlasNode) {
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
    const roots = node.x <= -60 ? '欧美色彩鲜明' : node.x < -20 ? '偏欧美' :
        node.x >= 60 ? '本土歌谣色彩鲜明' : node.x > 20 ? '偏本土歌谣' : '欧美与本土交融';
    const scene = node.y <= -60 ? '夜色浓' : node.y < -20 ? '偏夜间' :
        node.y >= 60 ? '日间感鲜明' : node.y > 20 ? '偏日间' : '日夜之间';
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

function sourceLinks(node: AtlasNode, coverSource?:string) {
    const entries = [[node.source, '档案资料'], [node.commercial_source, '发行期商绩'], [node.market_source, '传播记录'], [node.platform_audience?.source, 'Last.fm 听众'], [coverSource,'专辑封面']] as const;
    const unique = new Map<string, string[]>();
    for (const [url, label] of entries) {
        if (url) unique.set(url, [...(unique.get(url) ?? []), label]);
    }
    return [...unique].map(([url, labels]) => safeSource(url, labels.join('、'))).filter(Boolean).join('');
}

export type ReaderSection = 'relations'|'market'|'axes'|'sources';
const sectionTitles:Record<ReaderSection,string> = {
    relations:'署名与关联', market:'发行与传播', axes:'听感坐标', sources:'资料出处'
};

function recordRelations(n:AtlasNode, edges:Edge[]) {
    return edges.filter(edge=>edge.from===n.id || edge.to===n.id);
}

export function readerSections(n:AtlasNode, relations:Edge[]) {
    const keys:ReaderSection[]=[];
    if (relations.length) keys.push('relations');
    if (n.kind==='album') keys.push('market');
    if (n.kind!=='event') keys.push('axes');
    keys.push('sources');
    return keys;
}

function marketSummary(n:AtlasNode) {
    return '<dl><div><dt>日本发行期商绩</dt><dd>'+html(markets[n.commercial??'unknown'])+'</dd></div>'+
        '<div><dt>再发现记录</dt><dd>'+html(revivalLabels[n.revival_basis??'unknown'])+'</dd></div></dl>';
}

function relationRows(n:AtlasNode, relations:Edge[], db:Map<string,AtlasNode>) {
    return '<ul class="record-relations">'+relations.flatMap(e=>{
        const outgoing=e.from===n.id, other=db.get(outgoing?e.to:e.from);
        if(!other) return [];
        const role=e.role==='artist'?(outgoing?'唱片':'主艺人'):
            e.role==='influence'?(outgoing?'影响了':'影响来源'):
            e.role==='revival'?(outgoing?'关联再发现':'复兴关联'):
            e.role==='inclusion'?(outgoing?'曲目获收录':'原艺人或曲目出处'):
            e.role==='curation'?(outgoing?'参与编选':'编选者'):
            e.role==='member'?(outgoing?'所属组合':'成员'):roles[e.role];
        return '<li><div class="credit-line"><span class="credit-role">'+html(role)+'</span>'+nodeButton(other)+
            '<time>'+e.year+'</time></div><p>'+html(e.musicology_note)+'</p><footer class="credit-foot"><details>'+
            '<summary><small>'+html(certainty[e.confidence])+'</small></summary><small>关联权重 '+html(e.weight)+
            '</small></details><div class="record-sources">'+
            safeSource(e.source,'出处')+'</div></footer></li>';
    }).join('')+'</ul>';
}

export function readerPage(n:AtlasNode, allEdges:Edge[], db:Map<string,AtlasNode>, requested:ReaderSection, coverSource?:string) {
    const relations=recordRelations(n,allEdges), sections=readerSections(n,relations);
    const active=sections.includes(requested)?requested:sections[0];
    const nav=sections.map(key=>'<button type="button" data-section="'+key+'" aria-controls="readerContent" aria-pressed="'+
        (key===active)+'">'+sectionTitles[key]+'</button>').join('');
    let body='';
    if(active==='relations') {
        body=relationRows(n,relations,db);
    } else if(active==='market') {
        const audience=n.platform_audience;
        const bands={limited:'不足 1 万',medium:'1 万至不足 10 万',high:'至少 10 万'};
        body='<section class="record-market">'+marketSummary(n)+'</section>';
        if (n.market_note && n.market_note!==missingMarketNote) body+='<p>'+html(n.market_note)+'</p>';
        if(audience) body+='<p>截至 '+html(audience.observed_on)+'，Last.fm 专辑页累计独立听众'+
            bands[audience.band]+'。统计未区分国家或收听年份，其他版本可能另有页面。</p>';
        body+='<div class="record-sources">'+sourceLinks(n)+'</div>';
    } else if(active==='axes') {
        body='<p>'+html(n.musicology_note)+'</p>'+scale('欧美音乐','日本本土歌谣',n.x)+scale('夜间都市','日间海岸',n.y)+
            '<p class="record-scale-caption">听感由编者判定，两轴范围均为 −100 至 +100。</p>';
    } else {
        body='<p>'+html(certainty[n.confidence])+'</p><div class="record-sources">'+sourceLinks(n,n.kind==='album'?coverSource:undefined)+'</div>';
    }
    return {nav,section:active,content:'<h3 id="readerSectionTitle" class="visually-hidden">'+sectionTitles[active]+'</h3>'+body};
}

export function card(n:AtlasNode, allEdges:Edge[], db:Map<string,AtlasNode>, compact=false, cover?:AlbumCover) {
    const relations=recordRelations(n,allEdges);
    const artists=relations.filter(e=>e.role==='artist'&&e.to===n.id).map(e=>db.get(e.from)).filter((v):v is AtlasNode=>!!v);
    const works=relations.filter(e=>e.role==='artist'&&e.from===n.id).map(e=>db.get(e.to))
        .filter((v):v is AtlasNode=>v?.kind==='album').sort((a,b)=>a.year-b.year).slice(0,compact?1:3);
    const title=originalTitle(n);
    const kind={album:'专辑', artist:'音乐人 / 乐队', genre:'流派', event:'传播事件'}[n.kind];
    const yearLabel=n.kind==='album'?'发行':n.kind==='event'?'':'入谱';
    const byline=artists.length?'<p class="record-byline"><span>主艺人</span>'+artists.map(a=>nodeButton(a,a.zh)).join(' / ')+'</p>':'';
    const names='<h3>'+html(title)+'</h3>'+secondaryNames(n,title)+byline;
    const identity=n.kind==='album' && cover
        ? '<div class="record-identity"><img class="record-cover" width="160" height="160" src="'+html(cover.image)+
            '" alt="《'+html(title)+'》专辑封面"><div>'+names+'</div></div>'
        : names;
    const header='<header class="record-header"><p class="record-meta"><span>'+kind+'</span><span>'+html(n.year)+' 年'+yearLabel+
        '</span></p>'+identity+'</header>';
    const debate=n.confidence==='debatable'?'<small class="record-debate">归类有争议</small>':'';
    const hearing=compact&&n.kind!=='event'?axesInWords(n):'';
    const market=n.kind==='album'?'<section class="record-market" aria-label="发行与传播">'+marketSummary(n)+'</section>':'';
    const workLinks=works.length?'<div class="record-works"><h4>收录作品</h4><div>'+works.map(w=>nodeButton(w)).join(' / ')+'</div></div>':'';
    const edition=n.kind==='event'?editions.find(e=>e.source===n.source):undefined;
    const trackLink=edition?'<button type="button" class="record-node" data-edition="'+html(edition.catalog)+'">选集曲目（'+edition.tracks.length+' 首）</button>':'';
    const actions=readerSections(n,relations).map(key=>'<button type="button" data-reader="'+key+'" data-record="'+html(n.id)+
        '" aria-haspopup="dialog"><span>'+sectionTitles[key]+'</span>'+(key==='relations'?'<small>'+relations.length+'</small>':'')+
        '<span class="reader-arrow" aria-hidden="true">↗</span></button>').join('');
    return '<section class="record-file'+(compact?' record-file--compact':'')+'">'+header+
        '<div class="record-reading"><p class="record-note">'+html(n.musicology_note)+'</p>'+debate+'</div>'+
        hearing+workLinks+trackLink+market+'<div class="record-actions">'+actions+'</div></section>';
}
