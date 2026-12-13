import type { AlbumCover, AtlasNode, Edge } from '../data/model';
import { roles } from '../data/model';
import { displayTitle, isJapaneseTitledAlbum } from '../titles';

export function esc(v: unknown): string {
    return String(v).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    }[c]!));
}

export type EraId = '' | '70s' | 'early80s' | 'late80s' | 'post90s';
export type SortId = 'canonical' | 'year-asc' | 'year-desc';

export interface EraBucket {
    id: Exclude<EraId, ''>;
    label: string;
    minYear: number;
    maxYear: number;
}

export const eraBuckets: ReadonlyArray<EraBucket> = [
    { id: '70s', label: '1970s', minYear: 1900, maxYear: 1979 },
    { id: 'early80s', label: '1980–84', minYear: 1980, maxYear: 1984 },
    { id: 'late80s', label: '1985–89', minYear: 1985, maxYear: 1989 },
    { id: 'post90s', label: '1990+', minYear: 1990, maxYear: 2025 },
];

export const sortOptions: ReadonlyArray<{ id: SortId; label: string }> = [
    { id: 'canonical', label: '精选顺序' },
    { id: 'year-asc', label: '发行年 · 从早到晚' },
    { id: 'year-desc', label: '发行年 · 从晚到早' },
];

export const canonicalOrder: readonly string[] = [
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
    'gold-digger', 'boku-no-naka-no-shounen', 'angel-touch-cindy', 'horo-kosaka', 'caramel-mama-tpa',
    'daydream-coast', 'kaze-tachinu', 'tropic-of-capricorn', 'rainbow-goblins', 'resort-square',
    'bitter-and-sweet', 'misslim', 'neuromantic', 'in-motion-yoshida', 'before-the-daylight',
    'boogie-woogie-mainland', 'pressures-and-pleasures', 'super-flight', 'cross-point',
    'dream-in-the-street', 'typhoon-lady', 'artisan', 'niagara-moon', 'yoru-no-tabibito',
];

const canonicalMap = new Map(canonicalOrder.map((id, idx) => [id, idx]));
const coreBranches = new Set(['都会与律动', '海岸与度假', '融合与器乐', '歌谣与主流']);

export interface ArchiveIndex {
    db: Map<string, AtlasNode>;
    albums: AtlasNode[];
    artists: AtlasNode[];
    genres: AtlasNode[];
    events: AtlasNode[];
    albumArtistMap: Map<string, AtlasNode[]>;
    artistAlbumsMap: Map<string, AtlasNode[]>;
    nodeEdgesMap: Map<string, Edge[]>;
    albumArt: Map<string, AlbumCover>;
}

export function buildArchiveIndex(
    nodes: AtlasNode[],
    edges: Edge[],
    albumArt: Map<string, AlbumCover>
): ArchiveIndex {
    const db = new Map(nodes.map(n => [n.id, n]));
    const albums = nodes.filter(n => n.kind === 'album');
    const artists = nodes.filter(n => n.kind === 'artist');
    const genres = nodes.filter(n => n.kind === 'genre');
    const events = nodes.filter(n => n.kind === 'event');
    const albumArtistMap = new Map<string, AtlasNode[]>();
    const artistAlbumsMap = new Map<string, AtlasNode[]>();
    const nodeEdgesMap = new Map<string, Edge[]>();

    for (const e of edges) {
        const fromList = nodeEdgesMap.get(e.from) ?? [];
        fromList.push(e);
        nodeEdgesMap.set(e.from, fromList);
        const toList = nodeEdgesMap.get(e.to) ?? [];
        toList.push(e);
        nodeEdgesMap.set(e.to, toList);

        if (e.role === 'artist') {
            const artist = db.get(e.from);
            const album = db.get(e.to);
            if (artist && album && album.kind === 'album') {
                const aList = albumArtistMap.get(album.id) ?? [];
                if (!aList.some(a => a.id === artist.id)) aList.push(artist);
                albumArtistMap.set(album.id, aList);

                const wList = artistAlbumsMap.get(artist.id) ?? [];
                if (!wList.some(w => w.id === album.id)) wList.push(album);
                artistAlbumsMap.set(artist.id, wList);
            }
        }
    }

    for (const list of artistAlbumsMap.values()) {
        list.sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));
    }

    return { db, albums, artists, genres, events, albumArtistMap, artistAlbumsMap, nodeEdgesMap, albumArt };
}

export function canonicalRank(n: AtlasNode): number {
    const pinned = canonicalMap.get(n.id);
    if (pinned !== undefined) return pinned;
    const isGolden = n.year >= 1976 && n.year <= 1988 && coreBranches.has(n.branch);
    const tier = isGolden ? 200 : n.year <= 1975 ? 400 : 600;
    return tier + (n.confidence === 'consensus' ? 0 : 50);
}

export function matchesEra(album: AtlasNode, era: EraId): boolean {
    if (!era) return true;
    const bucket = eraBuckets.find(b => b.id === era);
    if (!bucket) return true;
    return album.year >= bucket.minYear && album.year <= bucket.maxYear;
}

export function queryAlbums(
    idx: ArchiveIndex,
    opts: { era: EraId; sort: SortId }
): AtlasNode[] {
    const out = idx.albums.filter(album => matchesEra(album, opts.era));
    return out.sort((a, b) => {
        if (opts.sort === 'year-asc') return a.year - b.year || canonicalRank(a) - canonicalRank(b);
        if (opts.sort === 'year-desc') return b.year - a.year || canonicalRank(a) - canonicalRank(b);
        return canonicalRank(a) - canonicalRank(b) || a.year - b.year || a.id.localeCompare(b.id);
    });
}

export function primaryArtistText(idx: ArchiveIndex, albumId: string): string {
    const artists = idx.albumArtistMap.get(albumId);
    if (!artists?.length) return '';
    return artists.map(a => a.zh).join(' / ');
}

export function representativeCover(idx: ArchiveIndex, node: AtlasNode): AlbumCover | undefined {
    if (node.kind === 'album') return idx.albumArt.get(node.id);
    const ownAlbums = idx.artistAlbumsMap.get(node.id) ?? [];
    if (ownAlbums.length) {
        const sorted = [...ownAlbums].sort((a, b) => canonicalRank(a) - canonicalRank(b));
        for (const a of sorted) {
            const c = idx.albumArt.get(a.id);
            if (c) return c;
        }
    }
    const edges = idx.nodeEdgesMap.get(node.id) ?? [];
    for (const e of edges) {
        const otherId = e.from === node.id ? e.to : e.from;
        const direct = idx.albumArt.get(otherId);
        if (direct) return direct;
        const via = idx.artistAlbumsMap.get(otherId)?.[0];
        if (via && idx.albumArt.has(via.id)) return idx.albumArt.get(via.id);
    }
    return undefined;
}

export function albumCredits(idx: ArchiveIndex, albumId: string): Edge[] {
    return (idx.nodeEdgesMap.get(albumId) ?? []).filter(e =>
        e.to === albumId && e.confidence !== 'debatable' && idx.db.get(e.from)?.kind === 'artist' &&
        ['production', 'arrangement', 'composition', 'lyrics', 'bass', 'guitar', 'drums'].includes(e.role));
}

function sharedCredit(idx: ArchiveIndex, a: AtlasNode, b: AtlasNode): string {
    if (a.kind !== 'album') return '';
    const credits = albumCredits(idx, b.id);
    const same = albumCredits(idx, a.id).filter(e => credits.some(c => c.from === e.from && c.role === e.role));
    if (same.some(e => e.role === 'drums') && same.some(e => e.role === 'bass')) return '同一组鼓手与贝斯手';
    if (!same.length) return '';
    return roles[same[0].role] + ' · ' + idx.db.get(same[0].from)!.zh;
}

function directRoleReason(node: AtlasNode, role: Edge['role']): string {
    if (role === 'drums') return '鼓手参与';
    if (role === 'bass') return '贝斯参与';
    if (role === 'guitar') return '吉他参与';
    if (role === 'arrangement') return '参与编曲';
    if (role === 'composition') return '参与作曲';
    if (role === 'lyrics') return '参与作词';
    if (role === 'production') return '参与制作';
    if (role === 'curation') return '参与编选';
    if (role === 'influence') return node.kind === 'genre' ? '风格影响' : '脉络影响';
    if (role === 'revival') return '再发现关联';
    return roles[role];
}

export function relatedAlbumsFor(idx: ArchiveIndex, node: AtlasNode, limit = 4) {
    const scores = new Map<string, number>();
    const reasons = new Map<string, string>();
    const bump = (id: string, delta: number, reason: string) => {
        if (id === node.id) return;
        const target = idx.db.get(id);
        if (!target || target.kind !== 'album' || !idx.albumArt.has(id)) return;
        scores.set(id, (scores.get(id) ?? 0) + delta);
        if (!reasons.has(id)) reasons.set(id, reason);
    };

    if (node.kind === 'album') {
        const artists = idx.albumArtistMap.get(node.id) ?? [];
        for (const artist of artists) {
            for (const sibling of idx.artistAlbumsMap.get(artist.id) ?? []) {
                bump(sibling.id, 60, '同一音乐人');
            }
        }
        for (const e of idx.nodeEdgesMap.get(node.id) ?? []) {
            const otherId = e.from === node.id ? e.to : e.from;
            bump(otherId, 45, directRoleReason(node, e.role));
            const via = idx.db.get(otherId)!;
            for (const e2 of idx.nodeEdgesMap.get(otherId) ?? []) {
                const candidate = e2.from === otherId ? e2.to : e2.from;
                if (e.confidence === 'debatable' || e2.confidence === 'debatable') continue;
                const reason = via.kind === 'artist' ? '关联音乐人 · ' + via.zh :
                    via.kind === 'genre' ? '同一风格来源' :
                    e.role === 'inclusion' && e2.role === 'inclusion' ? '同一合辑收录' : '关联传播事件';
                bump(candidate, 18, reason);
            }
        }
        for (const a of idx.albums) {
            if (a.id === node.id) continue;
            if (a.branch === node.branch) {
                const dist = Math.hypot(a.x - node.x, a.y - node.y) + Math.abs(a.year - node.year) * 4;
                if (dist < 42) bump(a.id, Math.max(4, Math.round(28 - dist * 0.5)), '年代与听感相近');
            }
        }
    } else {
        for (const own of idx.artistAlbumsMap.get(node.id) ?? []) bump(own.id, 90, '主艺人作品');
        for (const e of idx.nodeEdgesMap.get(node.id) ?? []) {
            if (e.confidence === 'debatable') continue;
            const otherId = e.from === node.id ? e.to : e.from;
            bump(otherId, 55, directRoleReason(node, e.role));
            for (const a of idx.artistAlbumsMap.get(otherId) ?? []) bump(a.id, 20, '关联音乐人作品');
        }
    }

    return [...scores.entries()]
        .sort((a, b) => b[1] - a[1] || canonicalRank(idx.db.get(a[0])!) - canonicalRank(idx.db.get(b[0])!))
        .slice(0, limit)
        .map(([id]) => {
            const album = idx.db.get(id)!;
            return { album, reason: sharedCredit(idx, node, album) || reasons.get(id)! };
        });
}

export function albumTitleLang(node: AtlasNode): string {
    return node.kind === 'album' ? (isJapaneseTitledAlbum(node) ? 'ja' : 'en') : 'zh';
}

export const kindLabels: Record<AtlasNode['kind'], string> = {
    album: '专辑',
    artist: '音乐人 / 乐队',
    genre: '风格参考',
    event: '传播事件',
};

export const archiveDrawerLabels: Record<AtlasNode['kind'], string> = {
    album: '唱片档案',
    artist: '音乐人档案',
    genre: '风格档案',
    event: '事件记录',
};

export function renderAlbumCard(
    idx: ArchiveIndex,
    album: AtlasNode,
    opts: { eager?: boolean; selected?: boolean; showBranch?: boolean } = {}
): string {
    const cover = idx.albumArt.get(album.id);
    const title = displayTitle(album);
    const lang = albumTitleLang(album);
    const artist = primaryArtistText(idx, album.id);
    const img = cover
        ? '<img width="300" height="300" src="' + esc(cover.image) + '" alt="《' + esc(title) + '》专辑封面" loading="' +
          (opts.eager ? 'eager' : 'lazy') + '" decoding="async">'
        : '<span class="sleeveFallback" aria-hidden="true">' + esc(title.slice(0, 2)) + '</span>';

    return '<button type="button" class="albumCard" data-open-record="' + esc(album.id) + '" aria-pressed="' + Boolean(opts.selected) + '">' +
        '<span class="albumArtFrame">' + img + '</span>' +
        '<span class="albumMeta">' +
            '<strong class="albumTitle" lang="' + lang + '">' + esc(title) + '</strong>' +
            '<span class="albumSub"><span>' + esc(artist) + '</span><time>' + album.year + '</time></span>' +
            (opts.showBranch ? '<span class="albumBranch">' + esc(album.branch) + '</span>' : '') +
        '</span>' +
    '</button>';
}
