import { roles } from '../data/model';
import { displayTitle } from '../titles';
import { albumCredits, esc, primaryArtistText, type ArchiveIndex } from './helpers';

export function renderFeature({ idx }: { idx: ArchiveIndex; editionArt: Map<string, string> }): string {
    const artist = idx.db.get('hayashi')!;
    const cover = idx.albumArt.get('back-mirror-hayashi')!;
    const selections = ['myself-matsubara', 'relief-72-hours', 'ocean-side'].map(id => {
        const album = idx.db.get(id)!;
        const jobs = albumCredits(idx, id).filter(e => e.from === artist.id).map(e => roles[e.role]);
        return '<li><button type="button" class="pickRow" data-open-record="' + id + '">' +
            '<img src="' + esc(idx.albumArt.get(id)!.image) + '" width="54" height="54" alt="" loading="lazy">' +
            '<span><strong>' + esc(displayTitle(album)) + '</strong><small>' + esc(primaryArtistText(idx, id)) + ' · ' + album.year + '</small></span>' +
            '<span class="pickRole">' + jobs.join('、') + '</span>' +
        '</button></li>';
    }).join('');
    return '<section id="feature" class="homePick" aria-labelledby="pickTitle">' +
        '<div class="pickSpread">' +
            '<button class="pickCover albumCard" type="button" data-open-record="back-mirror-hayashi">' +
                '<span class="albumArtFrame"><img width="240" height="240" src="' + esc(cover.image) + '" alt="林哲司《Back Mirror》专辑封面" loading="lazy"></span>' +
            '</button>' +
            '<div class="pickHeading"><p>音乐人特写</p><h2 id="pickTitle">' + esc(artist.zh) + '</h2><span lang="en">' + esc(artist.en) + '</span></div>' +
            '<div class="pickBody"><p>' + esc(artist.musicology_note) + '</p>' +
                '<button class="textArrowBtn" type="button" data-open-record="' + artist.id + '">查看音乐人档案 →</button></div>' +
            '<ul class="pickList" aria-label="林哲司参与的唱片">' + selections + '</ul>' +
        '</div>' +
    '</section>';
}
