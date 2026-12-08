import type { AtlasNode } from '../data/model';
import { displayTitle } from '../titles';
import { listeningTrails, resolveTrailStops } from '../trails';
import type { ArchiveIndex } from './helpers';
import {
    albumTitleLang,
    esc,
    primaryArtistText,
    renderAlbumCard,
    representativeCover,
} from './helpers';

export const spotlightIds = ['for-you', 'long-vacation', 'after-5-clash', 'variety'] as const;

const spotlightTaglines: Record<string, string> = {
    'for-you': '1982 年录制于 CBS/Sony 六本木录音室，青山纯与伊藤广规的紧致节奏组配铃木英人封面，构成了西海岸律动与夏日度假声响的代表作。',
    'long-vacation': '1981 年大泷咏一与松本隆以层叠混响重塑冲浪流行，封面永井博笔下的湛蓝泳池成为整个时代最具辨识度的视觉符号。',
    'after-5-clash': '1984 年角松敏生将视角从假日海滩转向“下班五点后”的六本木舞池与机场高速，以干脆的击弦贝斯定格东京夜色。',
    'variety': '1984 年竹内玛莉亚全碟词曲、山下达郎编曲制作；收录曲《Plastic Love》跨越三十余年在海内外掀起新一轮重听热潮。',
};

const goldenShelfIds = ['pocket-park', 'sunshower', 'timely', 'awakening', 'love-trip', 'midnight-cruisin'];
const aorShelfIds = ['ride-on-time', 'first-light', 'seaside-lovers', 'thru-traffic'];
const kayoShelfIds = ['reflections', 'aqua-city', 'crimson', 'request'];

function pickAlbums(idx: ArchiveIndex, ids: readonly string[]): AtlasNode[] {
    return ids.map(id => idx.db.get(id)).filter((n): n is AtlasNode => n?.kind === 'album');
}

export function renderHeroSection(idx: ArchiveIndex, spotlightId: string, animate = false): string {
    const heroId = spotlightIds.includes(spotlightId as (typeof spotlightIds)[number]) ? spotlightId : spotlightIds[0];
    const hero = idx.db.get(heroId) ?? idx.albums[0];
    const heroCover = idx.albumArt.get(hero.id);
    const heroTitle = displayTitle(hero);
    const heroLang = albumTitleLang(hero);
    const heroArtist = primaryArtistText(idx, hero.id);
    const heroLead = spotlightTaglines[hero.id] ?? hero.musicology_note;

    const switcher = spotlightIds.map(id => {
        const node = idx.db.get(id);
        const cov = idx.albumArt.get(id);
        if (!node || !cov) return '';
        const t = displayTitle(node);
        return '<button type="button" class="heroPickBtn" data-spotlight="' + esc(id) + '" aria-pressed="' + (id === hero.id) + '">' +
            '<img src="' + esc(cov.image) + '" alt="" width="44" height="44" decoding="async">' +
            '<span><strong lang="' + albumTitleLang(node) + '">' + esc(t) + '</strong><small>' + node.year + '</small></span>' +
            '<i class="heroPickBar" aria-hidden="true"></i>' +
        '</button>';
    }).join('');

    return '<section class="homeHero' + (animate ? ' is-entering' : '') + '" aria-label="焦点唱片">' +
        '<div class="homeHeroMedia">' +
            '<button type="button" class="homeHeroCoverBtn" data-open-record="' + esc(hero.id) + '" aria-label="查看 ' + esc(heroTitle) + ' 唱片档案">' +
                (heroCover ? '<img class="homeHeroImg" src="' + esc(heroCover.image) + '" alt="《' + esc(heroTitle) + '》专辑封面" width="520" height="520" decoding="async">' : '') +
            '</button>' +
        '</div>' +
        '<div class="homeHeroCopy">' +
            '<p class="homeHeroMeta"><span>' + esc(hero.branch) + '</span><span>' + hero.year + '</span></p>' +
            '<h1 lang="' + heroLang + '">' + esc(heroTitle) + '</h1>' +
            '<p class="homeHeroArtist">' + esc(heroArtist) + '</p>' +
            '<p class="homeHeroDesc">' + esc(heroLead) + '</p>' +
            '<div class="homeHeroActions">' +
                '<button type="button" class="btnSolid" data-open-record="' + esc(hero.id) + '">翻阅唱片档案</button>' +
                '<button type="button" class="btnOutline" data-go-page="albums">浏览全部唱片</button>' +
            '</div>' +
            '<div class="heroPicker" role="group" aria-label="切换焦点唱片">' + switcher + '</div>' +
        '</div>' +
    '</section>';
}

export function renderHomePage(idx: ArchiveIndex, spotlightId: string, activeRecordId: string): string {
    const heroSection = renderHeroSection(idx, spotlightId);

    const goldenCards = pickAlbums(idx, goldenShelfIds).map(a =>
        renderAlbumCard(idx, a, { eager: true, selected: a.id === activeRecordId })
    ).join('');

    const goldenSection =
        '<section class="homeSection" aria-labelledby="sec-golden">' +
            '<header class="sectionBar">' +
                '<h2 id="sec-golden">代表唱片</h2>' +
                '<button type="button" class="textArrowBtn" data-go-page="albums">全部唱片 →</button>' +
            '</header>' +
            '<div class="shelfGrid shelfGrid--6">' + goldenCards + '</div>' +
        '</section>';

    const aorCards = pickAlbums(idx, aorShelfIds).map(a =>
        renderAlbumCard(idx, a, { selected: a.id === activeRecordId })
    ).join('');
    const kayoCards = pickAlbums(idx, kayoShelfIds).map(a =>
        renderAlbumCard(idx, a, { selected: a.id === activeRecordId })
    ).join('');

    const diptychSection =
        '<section class="moodDiptych" aria-label="西海岸 AOR 与都会歌谣">' +
            '<div class="moodBand moodBand--aor">' +
                '<header class="sectionBar">' +
                    '<h2>西海岸 AOR</h2>' +
                    '<button type="button" class="textArrowBtn" data-open-story="tokyo-studio-engine">阅读 AOR 专题 →</button>' +
                '</header>' +
                '<div class="shelfGrid shelfGrid--4">' + aorCards + '</div>' +
            '</div>' +
            '<div class="moodBand moodBand--kayo">' +
                '<header class="sectionBar">' +
                    '<h2>都会歌谣</h2>' +
                    '<button type="button" class="textArrowBtn" data-open-story="coast-to-midnight">阅读双重血统专题 →</button>' +
                '</header>' +
                '<div class="shelfGrid shelfGrid--4">' + kayoCards + '</div>' +
            '</div>' +
        '</section>';

    const [leadStory, ...otherStories] = listeningTrails;
    const featuredHomeStories = otherStories.slice(0, 4);
    const leadStops = resolveTrailStops(leadStory, idx.db);
    const leadCovers = leadStops
        .map(st => idx.db.get(st.id))
        .filter((n): n is AtlasNode => !!n)
        .map(n => representativeCover(idx, n))
        .filter((c): c is NonNullable<typeof c> => !!c)
        .slice(0, 4);

    const storiesSection =
        '<section class="homeSection" aria-labelledby="sec-stories">' +
            '<header class="sectionBar">' +
                '<h2 id="sec-stories">专题导读</h2>' +
                '<button type="button" class="textArrowBtn" data-go-page="editorial">全部专题与选集 →</button>' +
            '</header>' +
            '<div class="homeStoriesGrid">' +
                '<article class="homeStoryLead">' +
                    '<div class="homeStoryMosaic" aria-hidden="true">' +
                        leadCovers.map(c => '<img src="' + esc(c.image) + '" alt="" width="240" height="240" loading="lazy" decoding="async">').join('') +
                    '</div>' +
                    '<div class="homeStoryLeadBody">' +
                        '<p class="storyNumLine"><span>' + leadStory.index + '</span><span>' + esc(leadStory.era) + '</span></p>' +
                        '<h3><button type="button" class="stretchBtn" data-open-story="' + esc(leadStory.id) + '">' + esc(leadStory.title) + '</button></h3>' +
                        '<p>' + esc(leadStory.summary) + '</p>' +
                        '<span class="readMoreHint" aria-hidden="true">阅读全文 →</span>' +
                    '</div>' +
                '</article>' +
                '<div class="homeStoryList">' +
                    featuredHomeStories.map(tr => {
                        const stops = resolveTrailStops(tr, idx.db);
                        const cov = stops.map(st => idx.db.get(st.id)).filter((n): n is AtlasNode => !!n).map(n => representativeCover(idx, n)).find(Boolean);
                        return '<article class="homeStoryRow">' +
                            (cov ? '<img class="homeStoryThumb" src="' + esc(cov.image) + '" alt="" width="84" height="84" loading="lazy" decoding="async">' : '') +
                            '<div class="homeStoryRowBody">' +
                                '<p class="storyNumLine"><span>' + tr.index + '</span><span>' + esc(tr.era) + '</span></p>' +
                                '<h4><button type="button" class="stretchBtn" data-open-story="' + esc(tr.id) + '">' + esc(tr.title) + '</button></h4>' +
                                '<p>' + esc(tr.subtitle) + '</p>' +
                            '</div>' +
                        '</article>';
                    }).join('') +
                '</div>' +
            '</div>' +
        '</section>';

    return '<div class="homeFlow">' +
        heroSection +
        goldenSection +
        diptychSection +
        storiesSection +
    '</div>';
}
