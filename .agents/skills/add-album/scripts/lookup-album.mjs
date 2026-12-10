#!/usr/bin/env node
/**
 * Single-album pre-ingestion lookup helper for the `add-album` skill.
 *
 * Usage:
 *   node .agents/skills/add-album/scripts/lookup-album.mjs --artist "Taeko Onuki" --album "Sunshower" [--year 1977]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const UA = 'CityPopLineageAtlas/1.0 (+https://github.com/city-pop-lineage-atlas)';
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const argv = process.argv.slice(2);
const opts = {};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) {
    const eq = a.indexOf('=');
    if (eq !== -1) opts[a.slice(2, eq)] = a.slice(eq + 1);
    else if (argv[i + 1] && !argv[i + 1].startsWith('--')) opts[a.slice(2)] = argv[++i];
    else opts[a.slice(2)] = 'true';
  }
}

if (!opts.artist || !opts.album) {
  console.error('Usage: node .agents/skills/add-album/scripts/lookup-album.mjs --artist "<artist>" --album "<album>" [--year <YYYY>]');
  process.exit(1);
}

const artistQuery = opts.artist.trim();
const albumQuery = opts.album.trim();
const yearQuery = opts.year ? Number(opts.year) : null;

// Load repo catalog for duplicate & artist matching
await import(pathToFileURL(path.join(ROOT, 'scripts', 'register.mjs')).href);
const { nodes, edges } = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'catalog.ts')).href);

const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/&/g, 'and')
  .replace(/['’`´"“”.,!?;:()\[\]{}・･\-–—_~〜/\\☆★♪♡♥\s]/g, '');

function matchNodes(kind, query) {
  const q = norm(query);
  if (!q) return [];
  const scored = [];
  for (const n of nodes) {
    if (n.kind !== kind) continue;
    const fields = [n.id, n.zh, n.ja, n.en, ...(n.aliases || [])].map(norm).filter(Boolean);
    let score = 0;
    for (const f of fields) {
      if (f === q) score = Math.max(score, 100);
      else if (f.includes(q) || q.includes(f)) score = Math.max(score, 70);
    }
    if (score > 0) scored.push({ score, id: n.id, zh: n.zh, ja: n.ja, en: n.en, year: n.year, branch: n.branch });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, 6);
}

const existingArtists = matchNodes('artist', artistQuery);
const existingAlbums = matchNodes('album', albumQuery);
const artistNames = [...new Set([
  artistQuery,
  existingArtists[0]?.ja,
  existingArtists[0]?.en,
].filter(Boolean))];

// 1. iTunes Search (JP & US)
async function lookupItunes() {
  const hits = [];
  const seen = new Set();
  const pairs = [
    ...artistNames.map(ar => ({ term: `${ar} ${albumQuery}`, country: 'jp' })),
    { term: `${artistNames[0]} ${albumQuery}`, country: 'us' },
  ];
  for (const { term, country } of pairs) {
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&entity=album&limit=6`;
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(12000) });
      if (!res.ok) continue;
      const data = await res.json();
      for (const item of data.results || []) {
        if (item.collectionType !== 'Album') continue;
        const key = `${country}:${item.collectionId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const viewUrl = item.collectionViewUrl ? item.collectionViewUrl.split('?')[0] : null;
        hits.push({
          country,
          id: String(item.collectionId),
          artist: item.artistName,
          title: item.collectionName,
          releaseDate: item.releaseDate?.slice(0, 10),
          trackCount: item.trackCount,
          url: viewUrl,
          artworkUrl: item.artworkUrl100?.replace('100x100bb', '600x600bb') || null,
        });
      }
    } catch {}
    if (hits.length >= 4 && country === 'jp') break;
  }
  // Check US availability of top JP hit
  const topJp = hits.find(h => h.country === 'jp');
  let jpOnly = false;
  if (topJp) {
    try {
      const r = await fetch(`https://itunes.apple.com/lookup?id=${topJp.id}&country=us`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(10000) });
      if (r.ok) {
        const d = await r.json();
        jpOnly = !(d.results || []).some(x => String(x.collectionId) === topJp.id);
      }
    } catch {}
  }
  return { hits: hits.slice(0, 6), topJpOnly: jpOnly };
}

// 2. YouTube Music (WEB_REMIX albums filter)
async function lookupYtm() {
  const out = [];
  for (const gl of ['JP', 'US']) {
    try {
      const res = await fetch('https://music.youtube.com/youtubei/v1/search?prettyPrint=false', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': BROWSER_UA,
          'Origin': 'https://music.youtube.com',
          'Referer': 'https://music.youtube.com/',
        },
        body: JSON.stringify({
          context: { client: { clientName: 'WEB_REMIX', clientVersion: '1.20260101.01.00', hl: 'en', gl } },
          query: `${artistQuery} ${albumQuery}`,
          params: 'EgWKAQIYAWoMEAMQBBAJEAoQBRAV',
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const tabs = data?.contents?.tabbedSearchResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents || [];
      for (const sec of tabs) {
        for (const item of sec.musicShelfRenderer?.contents || []) {
          const r = item.musicResponsiveListItemRenderer;
          if (!r) continue;
          const cols = (r.flexColumns || []).map(c =>
            (c.musicResponsiveListItemFlexColumnRenderer?.text?.runs || []).map(x => x.text).join('')
          );
          const playlistId = r.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer?.playNavigationEndpoint?.watchPlaylistEndpoint?.playlistId;
          if (playlistId?.startsWith('OLAK5uy_')) {
            out.push({
              gl,
              title: cols[0] || '',
              meta: cols[1] || '',
              url: `https://music.youtube.com/playlist?list=${playlistId}`,
            });
          }
        }
      }
    } catch {}
    if (out.length >= 3) break;
  }
  return out.slice(0, 5);
}

// 3. MusicBrainz RG + Releases URL relations + Barcodes + Credits preview
async function lookupMusicBrainz() {
  const esc = s => String(s).replace(/([+\-&|!(){}[\]^"~*?:\\/])/g, '\\$1');
  const mbGet = async ep => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const r = await fetch(`https://musicbrainz.org/ws/2/${ep}`, {
          headers: { 'User-Agent': UA, Accept: 'application/json' },
          signal: AbortSignal.timeout(15000),
        });
        if (r.status === 503 || r.status === 429) {
          await sleep(1800 * (attempt + 1));
          continue;
        }
        return r.ok ? await r.json() : null;
      } catch {
        await sleep(1500);
      }
    }
    return null;
  };
  let search = null;
  for (const ar of artistNames) {
    const q = `releasegroup:"${esc(albumQuery)}" AND artist:"${esc(ar)}"`;
    search = await mbGet(`release-group?query=${encodeURIComponent(q)}&fmt=json&limit=5`);
    if (search?.['release-groups']?.length) break;
    await sleep(1100);
  }
  if (!search?.['release-groups']?.length) {
    search = await mbGet(`release-group?query=${encodeURIComponent(`${albumQuery} ${artistNames[0]}`)}&fmt=json&limit=5`);
  }
  const candidates = (search?.['release-groups'] || []).map(rg => ({
    id: rg.id,
    title: rg.title,
    artist: (rg['artist-credit'] || []).map(c => c.name).join(' '),
    firstReleaseDate: rg['first-release-date'] || null,
    primaryType: rg['primary-type'] || null,
    score: rg.score,
    url: `https://musicbrainz.org/release-group/${rg.id}`,
  }));
  const best = (yearQuery
    ? candidates.find(c => c.firstReleaseDate && Math.abs(Number(c.firstReleaseDate.slice(0, 4)) - yearQuery) <= 1)
    : null) || candidates[0];
  if (!best) return { candidates: [], best: null };

  await sleep(1100);
  const rgData = await mbGet(`release-group/${best.id}?inc=url-rels&fmt=json`);
  await sleep(1100);
  const relsData = await mbGet(`release?release-group=${best.id}&inc=url-rels&limit=50&fmt=json`);

  const urls = { spotify: new Set(), apple: new Set(), discogs: new Set(), wikidata: new Set() };
  const barcodes = new Set();
  const collect = rels => {
    for (const r of rels || []) {
      const u = r.url?.resource;
      if (!u) continue;
      if (/open\.spotify\.com\/album\/[A-Za-z0-9]{22}/.test(u)) urls.spotify.add(u.match(/https?:\/\/open\.spotify\.com\/album\/[A-Za-z0-9]{22}/)[0]);
      if (/music\.apple\.com\/[a-z]{2}\/album\//.test(u)) urls.apple.add(u);
      if (/discogs\.com\/(master|release)\/\d+/.test(u)) urls.discogs.add(u.match(/https?:\/\/(?:www\.)?discogs\.com\/(?:master|release)\/\d+/)[0]);
      if (/wikidata\.org\/wiki\/Q\d+/.test(u)) urls.wikidata.add(u);
    }
  };
  collect(rgData?.relations);
  for (const rel of relsData?.releases || []) {
    if (rel.barcode && /^\d{8,14}$/.test(rel.barcode)) barcodes.add(rel.barcode);
    collect(rel.relations);
  }

  // Harmony GTIN fallback for Spotify if missing
  if (!urls.spotify.size && barcodes.size) {
    for (const bc of [...barcodes].slice(0, 2)) {
      try {
        const h = await fetch(`https://harmony.pulsewidth.org.uk/release?gtin=${bc}&region=JP&spotify=`, {
          headers: { 'User-Agent': UA },
          signal: AbortSignal.timeout(12000),
        });
        if (h.ok) {
          const html = await h.text();
          const m = html.match(/https?:\/\/open\.spotify\.com\/album\/([A-Za-z0-9]{22})/) ||
                    html.match(/open\.spotify\.com%2Falbum%2F([A-Za-z0-9]{22})/);
          if (m) {
            urls.spotify.add(`https://open.spotify.com/album/${m[1]}`);
            break;
          }
        }
      } catch {}
    }
  }

  return {
    candidates: candidates.slice(0, 4),
    best,
    coverArtArchive: `https://coverartarchive.org/release-group/${best.id}/front-500`,
    links: {
      spotify: [...urls.spotify],
      apple: [...urls.apple],
      discogs: [...urls.discogs],
      wikidata: [...urls.wikidata],
    },
    barcodes: [...barcodes].slice(0, 4),
  };
}

const [itunes, ytm, mb] = await Promise.all([lookupItunes(), lookupYtm(), lookupMusicBrainz()]);

const result = {
  query: { artist: artistQuery, album: albumQuery, year: yearQuery },
  repoCheck: {
    duplicateAlbums: existingAlbums,
    matchedArtists: existingArtists,
    existingArtistAlbumsCount: existingArtists[0]
      ? edges.filter(e => e.role === 'artist' && e.from === existingArtists[0].id).length
      : 0,
  },
  itunes,
  youtubeMusic: ytm,
  musicBrainz: mb,
};

console.log(JSON.stringify(result, null, 2));
