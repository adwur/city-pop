import type { AtlasNode, Edge } from './data/model';
import { markets, revivalLabels } from './data/model';
import { html } from './chart';
import { displayTitle, isJapaneseTitledAlbum } from './titles';
import type { AlbumCover } from './detail';

export type CrateFilter = 'all' | 'golden' | 'coast' | 'night' | 'lineage';
export type SubgenreFilter = '' | 'aor' | 'surf' | 'funk' | 'fusion' | 'tropical' | 'synth';
export type CrateSort = 'canonical' | 'year-asc' | 'year-desc' | 'coast-night' | 'west-east';

export interface CrateOptions {
    mood: CrateFilter;
    subgenre: SubgenreFilter;
    branch: string;
    sort: CrateSort;
    selected: string;
}

export const crateFilters: ReadonlyArray<{ id: CrateFilter; label: string }> = [
    { id: 'all', label: '全部' },
    { id: 'golden', label: '1976–88 黄金期' },
    { id: 'coast', label: '日间海岸' },
    { id: 'night', label: '夜间都会' },
    { id: 'lineage', label: '前史与 90s 后' },
];

export const subgenreFilters: ReadonlyArray<{ id: SubgenreFilter; label: string }> = [
    { id: '', label: '全部曲风' },
    { id: 'aor', label: '西海岸 AOR' },
    { id: 'surf', label: '冲浪与和声' },
    { id: 'funk', label: 'Funk / Boogie' },
    { id: 'fusion', label: '融合爵士' },
    { id: 'tropical', label: '热带与拉丁' },
    { id: 'synth', label: '合成器与新浪潮' },
];

export const crateSorts: ReadonlyArray<{ id: CrateSort; label: string }> = [
    { id: 'canonical', label: '代表作优先' },
    { id: 'year-asc', label: '发行年 ↑' },
    { id: 'year-desc', label: '发行年 ↓' },
    { id: 'coast-night', label: '日间 → 夜间' },
    { id: 'west-east', label: '欧美 → 歌谣' },
];

// Curated City Pop canon ordering so the default LP Wall opens directly on iconic pressings.
const canonicalRank = new Map<string, number>([
    'for-you', 'long-vacation', 'variety', 'pocket-park', 'reflections', 'after-5-clash',
    'timely', 'sunshower', 'awakening', 'love-trip', 'fuyukukan', 'midnight-cruisin',
    'ride-on-time', 'songs', 'first-light', 'relief-72-hours', 'cologne', 'spacy',
    'aqua-city', 'sea-breeze', 'pacific', 'surf-and-snow', 'crimson', 'pineapple',
    'thru-traffic', 'flying-beagle', 'sons-of-1973', 'flapper', 'heaven-beach', 'friday-magic',
    'ocean-side', 'adventure', 'mignonne', 'moonglow', 'cobalt-hour', 'big-wave',
    'bi-ki-ni', 'magical', 'seaside-lovers', 'summer-breeze', 'shylights', 'casiopea-debut',
    'mint-jams', 'seychelles', 'brasilian-skies', 'tropical-dandy', 'taian-yoko', 'monochrome',
    'monsters-in-town', 'communication', 'miss-m', 'coool', 'pearl-pierce', 'on-the-city-shore',
    'weekend-fly-to-the-sun', 'go-ahead', 'circus-town', 'who-are-you', 'cupid', 'i-love-you-so',
    'hold-me-tight', 'coconuts-high', 'tokyo-special', 'catch-the-nite', 'such-a-funky-thang',
    'quiet-life', 'melodies', 'each-time', 'another-summer', 'crystal-city', 'band-wagon',
    'lagoon', 'niagara-triangle-vol1', 'niagara-triangle-vol2', 'city-dive', 'tokyo-sniper',
].map((id, idx) => [id, idx]));

const coreBranches = new Set(['都会与律动', '海岸与度假', '融合与器乐', '歌谣与主流']);

// Explicit subgenre cues grounded in the 6 Western-root lineages of City Pop.
const subgenreSeeds: Record<Exclude<SubgenreFilter, ''>, { genres: string[]; pattern: RegExp; ids: Set<string> }> = {
    aor: {
        genres: ['g-aor'],
        pattern: /AOR|西海岸|电钢琴|Rhodes|软摇滚|成人抒情|洛杉矶/,
        ids: new Set(['first-light', 'reflections', 'manhattan-in-the-rain', 'gentle-travelin', 'midnight-cruisin', 'shylights', '246-3am', 'personally-inagaki', 'i-love-you-so', 'martini-hour', 'hold-me-tight', 'moderato', 'miss-m', 'ride-on-time', 'moonglow', 'aqua-city', 'rivers-island', 'first-finale', 'another-summer', 'thru-traffic', 'seaside-lovers', 'shogun-debut', 'abs-debut', 'yoshino-fujimal', 'quiet-life', 'request']),
    },
    surf: {
        genres: ['g-surf'],
        pattern: /冲浪|音墙|和声|海滩|夏日|假期|度假|海风|Beach Boys|Wall of Sound|Doo-Wop/i,
        ids: new Set(['long-vacation', 'each-time', 'big-wave', 'for-you', 'niagara-triangle-vol1', 'niagara-triangle-vol2', 'niagara-calendar-78', 'piper-summer-breeze', 'sunshine-kiz', 'surf-and-snow', 'overlap', 'chefs-special', 'mata-ashita', 'hitokakera-no-natsu', 'pineapple', 'utopia', 'bread-late-late-summer', 'bread-monday-morning', 'sea-breeze', 'heaven-beach', 'realtime-to-paradise']),
    },
    funk: {
        genres: ['g-funk', 'g-boogie', 'g-soul', 'g-disco'],
        pattern: /放克|灵魂|舞池|迪斯科|布吉|Boogie|Funk|Soul|R&B|切分|贝斯|打击乐|节奏/i,
        ids: new Set(['after-5-clash', 'variety', 'pocket-park', 'timely', 'bi-ki-ni', 'coool', 'wave-anri', 'flapper', 'twilight-zone', 'monochrome', 'monsters-in-town', 'lightn-up', 'lets-do-it', 'spacy', 'go-ahead', 'circus-town', 'love-trip', 'relief-72-hours', 'steps', 'cologne', 'magical', 'crystal-city', 'friday-magic', 'next-door', 'sexy-robot', 'its-friday', 'catch-the-nite', 'shake-it-paradise', 'such-a-funky-thang', 'mother-of-pearl', 'who-are-you', 'cupid', 'tokyo-special', 'sons-of-1973', 'obscure-ride']),
    },
    fusion: {
        genres: ['g-fusion', 'g-acid'],
        pattern: /融合|爵士|器乐|萨克斯|吉他手|即兴|Fusion|Jazz/i,
        ids: new Set(['seychelles', 'an-insatiable-high', 'brasilian-skies', 'jolly-jive', 'casiopea-debut', 'make-up-city', 'mint-jams', 'truth', 'flying-beagle', 'california-shower', 'kenji-shock', 'spring-is-nearly-here', 'orient', 'september-wind', 'farewell-seashore', 'sea-is-a-lady', 'shambara-debut', 'tokyo-special', 'seaside-lovers', 'band-wagon', 'lagoon']),
    },
    tropical: {
        genres: ['g-bossa', 'g-dub'],
        pattern: /热带|拉丁|波萨诺瓦|桑巴|雷鬼|海岛|巴哈马|冲绳|夏威夷|南洋|Bossa|Samba|Reggae/i,
        ids: new Set(['tropical-dandy', 'taian-yoko', 'paraiso', 'pacific', 'seychelles', 'brasilian-skies', 'coconuts-high', 'papa-hemingway', 'south-of-the-border', 'september-wind', 'farewell-seashore', 'mint-nakahara', 'lotos', 'bossa-nova-2001', 'utopia']),
    },
    synth: {
        genres: ['g-synth', 'g-sophisti'],
        pattern: /合成器|电子|鼓机|新浪潮|冷冽|DX7|LinnDrum|数字录音|法式|Synth|New Wave/i,
        ids: new Set(['fuyukukan', 'awakening', 'cliche', 'aventure', 'signifie', 'onuki-romantique', 'pocket-music', 'crimson', 'navigator', 'ocean-side', 'adventure', 'ra-mu-thanks-giving', 'communication', 'mugshot', 'sexy-robot', 'solid-state-survivor', 'utakata-no-opera', 'ladies-in-the-city', 'city-dive']),
    },
};

function matchesSubgenre(album: AtlasNode, sub: SubgenreFilter, edges: Edge[]) {
    if (!sub) return true;
    const rule = subgenreSeeds[sub];
    if (rule.ids.has(album.id)) return true;
    if (sub === 'fusion' && album.branch === '融合与器乐') return true;
    if (edges.some(e => e.to === album.id && rule.genres.includes(e.from))) return true;
    return rule.pattern.test(album.musicology_note);
}

function canonicalScore(n: AtlasNode) {
    const pinned = canonicalRank.get(n.id);
    if (pinned !== undefined) return pinned;
    const isGolden = n.year >= 1976 && n.year <= 1988 && coreBranches.has(n.branch);
    const tier = isGolden ? 200 : n.year <= 1975 ? 400 : 600;
    return tier + (n.confidence === 'consensus' ? 0 : 50);
}

export function filterAlbums(
    nodes: AtlasNode[],
    options: Pick<CrateOptions, 'mood' | 'subgenre' | 'branch' | 'sort'>,
    edges: Edge[] = []
) {
    const albums = nodes.filter(n => {
        if (n.kind !== 'album') return false;
        if (options.branch && n.branch !== options.branch) return false;
        if (options.mood === 'golden' && !(n.year >= 1976 && n.year <= 1988 && coreBranches.has(n.branch))) return false;
        if (options.mood === 'coast' && n.y < 20) return false;
        if (options.mood === 'night' && n.y > -20) return false;
        if (options.mood === 'lineage' && n.year >= 1976 && n.year <= 1988 && coreBranches.has(n.branch)) return false;
        if (options.subgenre && !matchesSubgenre(n, options.subgenre, edges)) return false;
        return true;
    });
    return albums.sort((a, b) => {
        if (options.sort === 'canonical') return canonicalScore(a) - canonicalScore(b) || a.year - b.year || a.id.localeCompare(b.id);
        if (options.sort === 'year-desc') return b.year - a.year || a.id.localeCompare(b.id);
        if (options.sort === 'coast-night') return b.y - a.y || a.year - b.year;
        if (options.sort === 'west-east') return a.x - b.x || a.year - b.year;
        return a.year - b.year || a.id.localeCompare(b.id);
    });
}

function mainArtistMap(edges: Edge[], db: Map<string, AtlasNode>) {
    const map = new Map<string, string>();
    for (const e of edges) {
        if (e.role !== 'artist' || map.has(e.to)) continue;
        const artist = db.get(e.from);
        if (artist) map.set(e.to, artist.zh);
    }
    return map;
}

function emptyCrateMarkup() {
    return '<div class="empty">当前筛选条件下没有唱片。 <button type="button" data-reset-crate>查看全部唱片</button></div>';
}

export function renderCrateGrid(
    albums: AtlasNode[],
    edges: Edge[],
    db: Map<string, AtlasNode>,
    albumArt: Map<string, AlbumCover>,
    selected: string
) {
    if (!albums.length) return emptyCrateMarkup();
    const artists = mainArtistMap(edges, db);
    return '<div class="crateGrid">' + albums.map((album, idx) => {
        const cover = albumArt.get(album.id);
        const title = displayTitle(album);
        const titleLang = isJapaneseTitledAlbum(album) ? 'ja' : 'en';
        const artist = artists.get(album.id) ?? '';
        const img = cover
            ? '<img width="280" height="280" src="' + html(cover.image) + '" alt="《' + html(title) + '》专辑封面" loading="' +
                (idx < 12 ? 'eager' : 'lazy') + '" decoding="async">'
            : '<span class="sleeveFallback" aria-hidden="true">' + html(title.slice(0, 2)) + '</span>';
        return '<button type="button" class="crateCard" data-crate-node="' + html(album.id) + '" data-branch="' + html(album.branch) + '" aria-pressed="' + (album.id === selected) + '">' +
            '<span class="vinylJacket">' + img + '</span>' +
            '<span class="crateMeta"><strong class="crateTitle" lang="' + titleLang + '">' + html(title) + '</strong>' +
            '<span class="crateSub"><span>' + html(artist) + '</span><time>' + album.year + '</time></span></span>' +
            '</button>';
    }).join('') + '</div>';
}

function atmosphereTag(album: AtlasNode) {
    if (album.y >= 20) return '日间海岸';
    if (album.y <= -20) return '夜间都会';
    return '昼夜之间';
}

const commercialSummary: Record<string, string> = {
    exceptional: '本土现象级畅销',
    high: '本土榜单热销',
    medium: '本土中坚成绩',
    limited: '初版流传有限',
};

function archivalStatus(album: AtlasNode) {
    const parts: string[] = [];
    if (album.commercial && album.commercial !== 'unknown') {
        parts.push(commercialSummary[album.commercial] ?? markets[album.commercial]);
    }
    if (album.revival_basis && album.revival_basis !== 'unknown') {
        parts.push(revivalLabels[album.revival_basis]);
    }
    return parts.length ? parts.join(' ／ ') : '—';
}

export function renderCrateTable(
    albums: AtlasNode[],
    edges: Edge[],
    db: Map<string, AtlasNode>,
    selected: string
) {
    if (!albums.length) return emptyCrateMarkup();
    const artists = mainArtistMap(edges, db);
    const rows = albums.map((album, idx) => {
        const title = displayTitle(album);
        const titleLang = isJapaneseTitledAlbum(album) ? 'ja' : 'en';
        const artist = artists.get(album.id) ?? '—';
        const active = album.id === selected;
        const num = String(idx + 1).padStart(3, '0');
        return '<tr class="crateTableRow' + (active ? ' is-selected' : '') + '" data-crate-node="' + html(album.id) + '">' +
            '<td class="colNum">' + num + '</td>' +
            '<td class="colYear"><time>' + album.year + '</time></td>' +
            '<td class="colTitle"><button type="button" class="crateTableBtn" data-crate-node="' + html(album.id) + '" aria-pressed="' + active + '"><strong lang="' + titleLang + '">' + html(title) + '</strong></button></td>' +
            '<td class="colArtist">' + html(artist) + '</td>' +
            '<td class="colBranch">' + html(album.branch) + '</td>' +
            '<td class="colMood">' + atmosphereTag(album) + '</td>' +
            '<td class="colStatus">' + html(archivalStatus(album)) + '</td>' +
            '</tr>';
    }).join('');
    return '<div class="crateTableWrap" role="region" aria-label="唱片目录索引">' +
        '<table class="crateTable">' +
        '<thead><tr><th scope="col" class="colNum">#</th><th scope="col" class="colYear">年份</th><th scope="col" class="colTitle">唱片名</th><th scope="col" class="colArtist">音乐人</th><th scope="col" class="colBranch">脉络</th><th scope="col" class="colMood">氛围</th><th scope="col" class="colStatus">发行与再发现</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>';
}
