import { roles } from '../data/model';
import { displayTitle } from '../titles';
import { albumCredits, esc, primaryArtistText, type ArchiveIndex } from './helpers';

export interface FeatureProfile {
    artistId: string;
    leadAlbumId: string;
    selectionIds: readonly string[];
}

const currentFeature: FeatureProfile = {
    artistId: 'hayashi',
    leadAlbumId: 'back-mirror-hayashi',
    selectionIds: ['myself-matsubara', 'relief-72-hours', 'ocean-side'],
};

export function renderFeature(idx: ArchiveIndex, profile: FeatureProfile = currentFeature): string {
    const artist = idx.db.get(profile.artistId);
    const leadAlbum = idx.db.get(profile.leadAlbumId);
    const cover = idx.albumArt.get(profile.leadAlbumId);
    if (!artist || !leadAlbum || !cover) return '';

    const leadTitle = displayTitle(leadAlbum);
    const selections = profile.selectionIds.flatMap(id => {
        const album = idx.db.get(id);
        const art = idx.albumArt.get(id);
        if (!album || !art) return [];
        const jobs = albumCredits(idx, id).filter(e => e.from === artist.id).map(e => roles[e.role]);
        return '<li><button type="button" class="pickRow" data-open-record="' + esc(id) + '">' +
            '<img src="' + esc(art.image) + '" width="54" height="54" alt="" loading="lazy">' +
            '<span><strong>' + esc(displayTitle(album)) + '</strong><small>' + esc(primaryArtistText(idx, id)) + ' · ' + album.year + '</small></span>' +
            '<span class="pickRole">' + esc(jobs.join('、')) + '</span>' +
        '</button></li>';
    }).join('');

    return '<section id="feature" class="homePick" aria-labelledby="pickTitle">' +
        '<div class="pickSpread">' +
            '<button class="pickCover albumCard" type="button" data-open-record="' + esc(leadAlbum.id) + '">' +
                '<span class="albumArtFrame"><img width="240" height="240" src="' + esc(cover.image) + '" alt="' + esc(artist.zh + '《' + leadTitle + '》专辑封面') + '" loading="lazy"></span>' +
            '</button>' +
            '<div class="pickHeading"><p>音乐人特写</p><h2 id="pickTitle">' + esc(artist.zh) + '</h2><span lang="en">' + esc(artist.en) + '</span></div>' +
            '<div class="pickBody"><p>' + esc(artist.musicology_note) + '</p>' +
                '<button class="textArrowBtn" type="button" data-open-record="' + esc(artist.id) + '">查看音乐人档案 →</button></div>' +
            '<ul class="pickList" aria-label="' + esc(artist.zh + '参与的唱片') + '">' + selections + '</ul>' +
        '</div>' +
    '</section>';
}
