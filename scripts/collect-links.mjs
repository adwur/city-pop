#!/usr/bin/env node
/**
 * Offline album direct-link collector & verifier for City Pop Lineage Atlas.
 *
 * Collects verified direct album URLs for:
 *   - Apple Music (reuse existing + iTunes Search API jp/us + global availability check)
 *   - YouTube Music (WEB_REMIX album search -> official OLAK5uy_ playlist)
 *   - Spotify (MusicBrainz release URL relations + Wikidata P2205 + Harmony GTIN lookup)
 *   - Discogs (MusicBrainz RG/release URL relations + Wikidata P1954)
 *
 * Caches intermediate results under .cache/link-collector/ so runs are resumable.
 * Usage:
 *   node scripts/collect-links.mjs [--phases=seed,itunes,ytm,mb,wikidata,harmony,emit] [--limit=N]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const CACHE_DIR = path.join(ROOT, '.cache', 'link-collector');
fs.mkdirSync(CACHE_DIR, { recursive: true });

const UA = 'CityPopLineageAtlas/1.0 (+https://github.com/city-pop-lineage-atlas)';
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const args = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/);
    return m ? [m[1], m[2] ?? 'true'] : [a, 'true'];
  })
);
const phases = new Set((args.phases || 'seed,itunes,ytm,mb,wikidata,harmony,emit').split(','));
const limit = args.limit ? Number(args.limit) : Infinity;

// Load catalog via existing TS register hook
await import(pathToFileURL(path.join(ROOT, 'scripts', 'register.mjs')).href);
const { nodes, edges } = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'catalog.ts')).href);
const linkFile = path.join(ROOT, 'src', 'data', 'listen-links.ts');
const { listenLinks } = fs.existsSync(linkFile)
  ? await import(pathToFileURL(linkFile).href)
  : { listenLinks: {} };
const { displayTitle } = await import(pathToFileURL(path.join(ROOT, 'src', 'titles.ts')).href);
const coverSources = JSON.parse(fs.readFileSync(path.join(ROOT, 'ui', 'album-art', 'sources.json'), 'utf8'));

const byId = new Map(nodes.map(n => [n.id, n]));
const albumArtists = new Map();
for (const e of edges) {
  if (e.role === 'artist') {
    const artist = byId.get(e.from);
    if (!artist) continue;
    const list = albumArtists.get(e.to) || [];
    list.push(artist);
    albumArtists.set(e.to, list);
  }
}
const albums = nodes.filter(n => n.kind === 'album').slice(0, limit);

// Cache helpers
function readCache(name, fallback = {}) {
  const file = path.join(CACHE_DIR, name + '.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback;
}
function writeCache(name, data) {
  const file = path.join(CACHE_DIR, name + '.json');
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Normalization & strict matching helpers
const JUNK_RE = /\b(karaoke|tribute|lo-?fi|8-?bit|music\s*box|orgel|piano\s*cover|piano\s*version|cover\s*version|in\s+the\s+style\s+of|made\s+famous|backing\s+track|sing-?along|ringtone|lullaby|chill\s*beats|remix\s*album)\b|カラオケ|オルゴール|トリビュート|カバー/i;
const COMPILATION_RE = /\b(greatest\s+hits|best\s+of|complete\s+singles|golden\s*☆?\s*best|anthology|super\s+best|essential|very\s+best|singles\s+collection)\b|ベスト|ゴールデン☆ベスト|全曲集/i;

function stripEditionNoise(s) {
  return String(s || '')
    .normalize('NFKC')
    .replace(/[（(][^）)]*(?:remaster|anniversary|edition|deluxe|bonus|karaoke|lacquer|mastered|reissue|lp|cd|vinyl|version|mix|盤|リマスター|記念|復刻|完全|限定|ボーナストラック|tracks|including|expanded|mono|stereo|\b19\d\d\b|\b20\d\d\b)[^）)]*[）)]/gi, ' ')
    .replace(/\[[^\]]*(?:remaster|anniversary|edition|deluxe|bonus|version|reissue|tracks|\b19\d\d\b|\b20\d\d\b)[^\]]*\]/gi, ' ')
    .replace(/\s*[-–—~〜]\s*(?:remaster(?:ed)?|20\d\d\s*remaster|\d+th\s*anniversary).*$/i, '')
    .trim();
}

function normKey(s) {
  return stripEditionNoise(s)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/['’`´"“”.,!?;:()\[\]{}・･\-–—_~〜/\\☆★♪♡♥]/g, '')
    .replace(/\s+/g, '');
}

function romanizeVariants(s) {
  const base = normKey(s);
  const out = new Set([base]);
  // Common Japanese Hepburn / Kunrei romanization variants
  const swaps = [
    ['ou', 'o'], ['oo', 'o'], ['oh', 'o'],
    ['uu', 'u'], ['uh', 'u'],
    ['si', 'shi'], ['ti', 'chi'], ['tu', 'tsu'], ['hu', 'fu'],
    ['sy', 'sh'], ['ty', 'ch'], ['zy', 'j'],
    ['nb', 'mb'], ['np', 'mp'], ['nm', 'mm'],
    ['wo', 'o'],
  ];
  for (const [a, b] of swaps) {
    if (base.includes(a)) out.add(base.replaceAll(a, b));
    if (base.includes(b)) out.add(base.replaceAll(b, a));
  }
  return [...out].filter(Boolean);
}

// Well-known artist name variants in Japanese streaming metadata
const EXTRA_ARTIST_NAMES = {
  yuming: ['Yumi Arai', '荒井由実', 'Yumi Matsutoya', '松任谷由実', 'ユーミン'],
  tatsuro: ['Tatsuro Yamashita', '山下達郎', 'Yamashita Tatsuro'],
  mariya: ['Mariya Takeuchi', '竹内まりや'],
  onuki: ['Taeko Ohnuki', 'Taeko Onuki', '大貫妙子'],
  ohtaki: ['Eiichi Ohtaki', 'Eiichi Otaki', '大滝詠一', '大瀧詠一', 'Niagara Fallin Stars'],
  hosono: ['Haruomi Hosono', '細野晴臣', 'Harry Hosono'],
  takanaka: ['Masayoshi Takanaka', '高中正義'],
  kadomatsu: ['Toshiki Kadomatsu', '角松敏生'],
  anri: ['Anri', '杏里'],
  'hiroshi-sato': ['Hiroshi Sato', 'Hiroshi Satoh', '佐藤博'],
  'kiyotaka-omega': ['S. Kiyotaka & Omega Tribe', 'S.Kiyotaka & Omega Tribe', '杉山清貴&オメガトライブ', '杉山清貴＆オメガトライブ', 'Kiyotaka Sugiyama & Omega Tribe', 'Omega Tribe'],
  'carlos-omega': ['1986 Omega Tribe', '1986オメガトライブ', 'Carlos Toshiki & Omega Tribe', 'カルロス・トシキ&オメガトライブ'],
  'junko-ohashi': ['Junko Ohashi', '大橋純子', 'Junko Ohashi & Minoya Central Station', '大橋純子&美乃家セントラル・ステイション'],
  'minoya': ['Minoya Central Station', '美乃家セントラル・ステイション', 'Junko Ohashi & Minoya Central Station'],
  'junko-yagami': ['Junko Yagami', '八神純子'],
  'meiko-nakahara': ['Meiko Nakahara', '中原めいこ'],
  'momoko-kikuchi': ['Momoko Kikuchi', '菊池桃子'],
  'ra-mu': ['RA MU', 'RAMU', 'ラ・ムー'],
  'minako-yoshida': ['Minako Yoshida', '吉田美奈子'],
  'miki-matsubara': ['Miki Matsubara', '松原みき'],
  'tomoko-aran': ['Tomoko Aran', '亜蘭知子'],
  'takako-mamiya': ['Takako Mamiya', '間宮貴子'],
  'kingo-hamada': ['Kingo Hamada', '濱田金吾', '浜田金吾'],
  'makoto-matsushita': ['Makoto Matsushita', '松下誠'],
  'ab-s': ["AB'S", 'ABS'],
  'casiopea': ['Casiopea', 'CASIOPEA', 'カシオペア'],
  't-square': ['THE SQUARE', 'T-SQUARE', 'ザ・スクェア'],
  'ymo': ['Yellow Magic Orchestra', 'YELLOW MAGIC ORCHESTRA', 'YMO', 'イエロー・マジック・オーケストラ'],
  'ryusenkei': ['Ryusenkei', '流線形', 'クニモンド瀧口'],
  'hitomitoi': ['Hitomitoi', '一十三十一'],
  'kirinji': ['KIRINJI', 'キリンジ', 'Kirinji'],
  'pizzicato-five': ['Pizzicato Five', 'ピチカート・ファイヴ', 'Pizzicato V'],
  'flippers-guitar': ["Flipper's Guitar", 'フリッパーズ・ギター'],
  'original-love': ['Original Love', 'ORIGINAL LOVE', 'オリジナル・ラブ'],
  'happy-end': ['Happy End', 'はっぴいえんど'],
  'sugar-babe': ['Sugar Babe', 'SUGAR BABE', 'シュガー・ベイブ'],
  'niagara-triangle': ['Niagara Triangle', 'ナイアガラ・トライアングル', '大滝詠一', '山下達郎', '伊藤銀次', '佐野元春', '杉真理'],
  'tin-pan-alley': ['Tin Pan Alley', 'ティン・パン・アレー', 'Caramel Mama', 'キャラメル・ママ'],
  'sadistic-mika-band': ['Sadistic Mika Band', 'サディスティック・ミカ・バンド'],
  'seiko-matsuda': ['Seiko Matsuda', '松田聖子'],
  'akina-nakamori': ['Akina Nakamori', '中森明菜'],
  'hiromi-iwasaki': ['Hiromi Iwasaki', '岩崎宏美'],
  'kyoko-koizumi': ['Kyoko Koizumi', '小泉今日子'],
  'yukiko-okada': ['Yukiko Okada', '岡田有希子'],
  'chisato-moritaka': ['Chisato Moritaka', '森高千里'],
  'miho-nakayama': ['Miho Nakayama', '中山美穂'],
  'shizuka-kudo': ['Shizuka Kudo', '工藤静香'],
  'mariko-tone': ['Mariko Tone', '刀根麻理子'],
  'kaoru-akimoto': ['Kaoru Akimoto', '秋元薫'],
  'cindy': ['Cindy', 'CINDY', 'シンディ'],
  'hitomi-tohyama': ['Hitomi Tohyama', '当山ひとみ', 'Penny'],
  'yurie-kokubu': ['Yurie Kokubu', '国分友里恵'],
  'rajie': ['Rajie', 'RAJIE', 'ラジ'],
  'epo': ['EPO', 'エポ'],
  'amii-ozaki': ['Amii Ozaki', '尾崎亜美'],
  'mayumi-itsuwari': ['Mayumi Itsuwa', '五輪真弓'],
  'mayumi-horikawa': ['Mayumi Horikawa', '堀川まゆみ'],
  'mioko-yamaguchi': ['Mioko Yamaguchi', '山口美央子'],
  'mari-iijima': ['Mari Iijima', '飯島真理'],
  'tomoko-soryo': ['Tomoko Soryo', '惣領智子', 'Tina'],
  'hiromi-ota': ['Hiromi Ohta', 'Hiromi Ota', '太田裕美'],
  'yuki-saito': ['Yuki Saito', '斉藤由貴'],
  'piper': ['Piper', 'PIPER', 'パイパー', 'Keisuke Yamamoto'],
  'shigeru-suzuki': ['Shigeru Suzuki', '鈴木茂'],
  'kenji-omura': ['Kenji Omura', '大村憲司'],
  'kazuhito-murata': ['Kazuhito Murata', '村田和人'],
  'yoshitaka-minami': ['Yoshitaka Minami', '南佳孝'],
  'junichi-inagaki': ['Junichi Inagaki', '稲垣潤一'],
  'akira-terao': ['Akira Terao', '寺尾聰'],
  'tetsuji-hayashi': ['Tetsuji Hayashi', '林哲司'],
  'masaki-matsubara': ['Masaki Matsubara', '松原正樹'],
  'tsugutoshi-goto': ['Tsugutoshi Goto', '後藤次利'],
  'takahiko-ishikawa': ['Takahiko Ishikawa', '石川鷹彦'],
  'ginji-ito': ['Ginji Ito', '伊藤銀次'],
  'masamichi-sugi': ['Masamichi Sugi', '杉真理'],
  'motoharu-sano': ['Motoharu Sano', '佐野元春'],
  'yasuhiro-abe': ['Yasuhiro Abe', '安部恭弘'],
  'hideki-saijo': ['Hideki Saijo', '西城秀樹'],
  'hiroshi-kamayatsu': ['Hiroshi Kamayatsu', 'かまやつひろし', 'Monsieur Kamayatsu'],
  'tatsuya-ishii': ['Tatsuya Ishii', '石井竜也'],
  'ryuichi-sakamoto': ['Ryuichi Sakamoto', '坂本龍一'],
  'yukihiro-takahashi': ['Yukihiro Takahashi', '高橋幸宏'],
  'akiko-yano': ['Akiko Yano', '矢野顕子'],
  'keiko-kimura': ['Keiko Kimura', '木村恵子'],
  'naomi-akimoto': ['Naomi Akimoto', '秋本奈緒美'],
  'kanako-wada': ['Kanako Wada', '和田加奈子'],
  'mami-ayukawa': ['Mami Ayukawa', '鮎川麻弥'],
  'noriyo-ikeda': ['Noriyo Ikeda', '池田典代'],
  'maki-asakawa': ['Maki Asakawa', '浅川マキ'],
  'bread-and-butter': ['Bread & Butter', 'ブレッド&バター', 'ブレッド＆バター'],
  'sunset-rollercoaster': ['Sunset Rollercoaster', '落日飛車', '落日飞车'],
  'yukika': ['YUKIKA', 'Yukika', '유키카', '寺本來可'],
  'night-tempo': ['Night Tempo'],
  'ginger-root': ['Ginger Root'],
  'lamp': ['Lamp', 'ランプ'],
  'suchmos': ['Suchmos', 'サチモス'],
  'yogee-new-waves': ['Yogee New Waves'],
  'fishmans': ['Fishmans', 'フィッシュマンズ'],
  'cornelius': ['Cornelius', 'コーネリアス'],
  'sadao-watanabe': ['Sadao Watanabe', '渡辺貞夫'],
  'kazuo-zaitsu': ['Kazuo Zaitsu', '財津和夫'],
  'tulip': ['Tulip', 'チューリップ'],
  'off-course': ['Off Course', 'オフコース'],
  'kazumasa-oda': ['Kazumasa Oda', '小田和正'],
  'southern-all-stars': ['Southern All Stars', 'サザンオールスターズ'],
  'yosui-inoue': ['Yosui Inoue', '井上陽水'],
  'akira-inoue': ['Akira Inoue', '井上鑑'],
  'masataka-matsutoya': ['Masataka Matsutoya', '松任谷正隆'],
  'seaside-lovers': ['Seaside Lovers', '井上鑑', '松任谷正隆', '佐藤博'],
  'pacific-project': ['Haruomi Hosono', 'Shigeru Suzuki', 'Tatsuro Yamashita', '細野晴臣'],
  'spectrum': ['Spectrum', 'スペクトラム'],
  'shogun': ['SHOGUN', 'Shogun'],
  'prism': ['PRISM', 'Prism'],
  'so-nice': ['So Nice', 'SO NICE'],
  'sentimental-city-romance': ['Sentimental City Romance', 'センチメンタル・シティ・ロマンス'],
  'moonriders': ['Moonriders', 'ムーンライダーズ'],
  'hachimitsu-pie': ['Hachimitsu Pie', 'はちみつぱい'],
  'hi-fi-set': ['Hi-Fi Set', 'ハイ・ファイ・セット'],
  'circus': ['Circus', 'サーカス'],
  'paris-match': ['paris match', 'Paris Match'],
  'cymbals': ['Cymbals', 'シンバルズ'],
  'round-table': ['ROUND TABLE', 'Round Table'],
  'lamp': ['Lamp'],
  'never-young-beach': ['never young beach'],
  'cero': ['cero'],
  'lucky-tapes': ['LUCKY TAPES', 'Lucky Tapes'],
  'shingo-nakamura': ['Shingo Nakamura'],
  'tokimeki-records': ['Tokimeki Records'],
  'blue-pepper': ['Blue Pepper'],
  'far-east-family-band': ['Far East Family Band'],
};

function artistTokensFor(album) {
  const artists = albumArtists.get(album.id) || [];
  const raw = [];
  for (const a of artists) {
    raw.push(a.en, a.ja, a.zh, ...(a.aliases || []), ...(EXTRA_ARTIST_NAMES[a.id] || []));
  }
  const keys = new Set();
  for (const r of raw) {
    if (!r) continue;
    for (const v of romanizeVariants(r)) {
      if (v.length >= 2) keys.add(v);
    }
    // Also add reversed western name ("Yamashita Tatsuro" <-> "Tatsuro Yamashita")
    const parts = r.trim().split(/\s+/);
    if (parts.length === 2 && /^[a-zA-Z.-]+$/.test(parts[0]) && /^[a-zA-Z.-]+$/.test(parts[1])) {
      for (const v of romanizeVariants(parts[1] + ' ' + parts[0])) keys.add(v);
    }
  }
  return { artists, raw: [...new Set(raw.filter(Boolean))], keys };
}

function titleTokensFor(album) {
  // Intentionally omit `album.aliases` because aliases often contain hit song titles (e.g. Christmas Eve on Melodies)
  const raw = [album.en, album.ja, album.zh, displayTitle(album)].filter(Boolean);
  const keys = new Set();
  for (const r of raw) {
    for (const v of romanizeVariants(r)) {
      if (v.length >= 2) keys.add(v);
    }
  }
  return { raw: [...new Set(raw)], keys };
}

function isArtistMatch(candidateArtist, album) {
  if (!candidateArtist) return false;
  const candVars = romanizeVariants(candidateArtist);
  const { keys } = artistTokensFor(album);
  for (const cv of candVars) {
    if (keys.has(cv)) return true;
  }
  // Split collaborations ("Artist A & Artist B", "Artist A, Artist B", "Artist A / Artist B")
  const parts = String(candidateArtist).split(/\s*(?:&|＆|,|、|\/|\bfeat\.?\b|\bwith\b|\band\b|\+)\s*/i).filter(Boolean);
  if (parts.length > 1) {
    for (const part of parts) {
      for (const pv of romanizeVariants(part)) {
        if (keys.has(pv)) return true;
      }
    }
  }
  // Allow substring match only for longer unambiguous names (>= 7 chars)
  for (const cv of candVars) {
    for (const k of keys) {
      if (k.length >= 7 && cv.length >= 7 && (cv.includes(k) || k.includes(cv))) return true;
    }
  }
  return false;
}

function titleMatchScore(candidateTitle, album) {
  if (!candidateTitle) return 0;
  // Reject junk unless original album title itself has the junk word
  const origStr = [album.en, album.ja, album.zh].join(' ');
  if (JUNK_RE.test(candidateTitle) && !JUNK_RE.test(origStr)) return -100;
  if (COMPILATION_RE.test(candidateTitle) && !COMPILATION_RE.test(origStr)) return -100;
  if (/\s*-\s*(?:Single|EP)\s*$/i.test(candidateTitle) && !/\bEP\b/i.test(origStr)) return -50;

  const candVars = romanizeVariants(candidateTitle);
  const { keys } = titleTokensFor(album);

  for (const cv of candVars) {
    if (keys.has(cv)) return 100;
  }
  // Prefix / containment match (e.g. "Timely!!" vs "Timely!! (Remaster)" or subtitle appended)
  for (const cv of candVars) {
    for (const k of keys) {
      if (k.length >= 4 && cv.length >= 4) {
        if (cv.startsWith(k) || k.startsWith(cv)) {
          const ratio = Math.min(cv.length, k.length) / Math.max(cv.length, k.length);
          if (ratio >= 0.55) return 80;
        }
        if (cv.includes(k) || k.includes(cv)) {
          const ratio = Math.min(cv.length, k.length) / Math.max(cv.length, k.length);
          if (ratio >= 0.65) return 75;
        }
      }
    }
  }
  return 0;
}

function cleanAppleUrl(u) {
  if (!u) return undefined;
  try {
    const parsed = new URL(u);
    if (parsed.hostname !== 'music.apple.com') return undefined;
    const m = parsed.pathname.match(/^\/([a-z]{2})\/album\/(?:[^/]+\/)?(\d+)/);
    if (!m) return undefined;
    parsed.search = '';
    parsed.hash = '';
    return { url: parsed.href, country: m[1], id: m[2] };
  } catch {
    return undefined;
  }
}

function cleanSpotifyUrl(u) {
  if (!u) return undefined;
  const m = String(u).match(/https?:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?album\/([A-Za-z0-9]{22})/);
  return m ? `https://open.spotify.com/album/${m[1]}` : undefined;
}

function cleanDiscogsUrl(u) {
  if (!u) return undefined;
  const m = String(u).match(/https?:\/\/(?:www\.)?discogs\.com\/(master|release)\/(\d+)/);
  return m ? `https://www.discogs.com/${m[1]}/${m[2]}` : undefined;
}

function cleanYtmUrl(u) {
  if (!u) return undefined;
  const m = String(u).match(/https?:\/\/music\.youtube\.com\/playlist\?list=(OLAK5uy_[A-Za-z0-9_-]+)/);
  return m ? `https://music.youtube.com/playlist?list=${m[1]}` : undefined;
}

// ============================================================
// PHASE 1: Seed from existing repo data
// ============================================================
const seeds = readCache('seeds', {});
if (phases.has('seed')) {
  for (const a of albums) {
    const urls = [coverSources[a.id], a.source, a.market_source, a.commercial_source].filter(Boolean);
    const entry = seeds[a.id] || {};
    for (const u of urls) {
      const ap = cleanAppleUrl(u);
      if (ap && !entry.apple) {
        entry.apple = ap.url;
        entry.appleId = ap.id;
        entry.appleCountry = ap.country;
      }
      const mbRg = u.match(/musicbrainz\.org\/release-group\/([a-f0-9-]{36})/);
      if (mbRg && !entry.mbRg) entry.mbRg = mbRg[1];
      const mbRel = u.match(/musicbrainz\.org\/release\/([a-f0-9-]{36})/);
      if (mbRel && !entry.mbRel) entry.mbRel = mbRel[1];
      const dc = cleanDiscogsUrl(u);
      if (dc && !entry.discogs) entry.discogs = dc;
      const sp = cleanSpotifyUrl(u);
      if (sp && !entry.spotify) entry.spotify = sp;
    }
    seeds[a.id] = entry;
  }
  writeCache('seeds', seeds);
  console.log('[seed] albums:', albums.length,
    'apple:', Object.values(seeds).filter(x => x.apple).length,
    'mbRg:', Object.values(seeds).filter(x => x.mbRg).length,
    'mbRel:', Object.values(seeds).filter(x => x.mbRel).length);
}

// ============================================================
// PHASE 2: iTunes Search API (missing Apple Music + US availability check)
// ============================================================
const itunesCache = readCache('itunes', {});
if (phases.has('itunes')) {
  let found = 0;
  let lastItunesCall = 0;
  async function itunesSearch(term, country) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const wait = Math.max(0, 3100 - (Date.now() - lastItunesCall));
      if (wait > 0) await sleep(wait);
      lastItunesCall = Date.now();
      try {
        const res = await fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&entity=album&limit=10`,
          { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(12000) }
        );
        if (res.status === 403 || res.status === 429) {
          console.warn(`[itunes] rate-limited (${res.status}), backing off...`);
          await sleep(15000 * (attempt + 1));
          continue;
        }
        if (!res.ok) return null;
        return await res.json();
      } catch (e) {
        await sleep(3000);
      }
    }
    return null;
  }

  for (const a of albums) {
    if (seeds[a.id]?.apple) continue;
    if (itunesCache[a.id]?.checked) {
      if (itunesCache[a.id].url) found++;
      continue;
    }
    const primary = (albumArtists.get(a.id) || [])[0];
    const queries = [
      { term: `${primary?.ja || primary?.en || ''} ${a.ja || a.en}`, country: 'jp' },
      ...(primary?.en && (primary.en !== primary.ja || a.en !== a.ja)
        ? [{ term: `${primary.en} ${a.en}`, country: 'jp' }]
        : []),
    ];
    let best = null;
    let hadApiFailure = false;
    for (const q of queries) {
      if (best && best.score >= 100) break;
      const data = await itunesSearch(q.term, q.country);
      if (!data) { hadApiFailure = true; continue; }
      for (const item of data.results || []) {
        if (item.collectionType !== 'Album') continue;
        if ((item.trackCount || 0) < 4) continue;
        if (!isArtistMatch(item.artistName, a)) continue;
        const tScore = titleMatchScore(item.collectionName, a);
        if (tScore < 75) continue;
        const relYear = item.releaseDate ? Number(item.releaseDate.slice(0, 4)) : null;
        if (relYear && relYear < a.year - 1) continue;
        let score = tScore;
        if (relYear && Math.abs(relYear - a.year) <= 1) score += 15;
        if (q.country === 'jp') score += 5;
        const ap = cleanAppleUrl(item.collectionViewUrl);
        if (!ap) continue;
        if (!best || score > best.score) {
          best = {
            url: ap.url,
            id: ap.id,
            country: ap.country,
            score,
            matchedArtist: item.artistName,
            matchedTitle: item.collectionName,
            trackCount: item.trackCount,
            releaseYear: relYear,
          };
        }
      }
    }
    if (!best && hadApiFailure) {
      console.warn(`[itunes] skipping cache for ${a.id} due to API failure`);
      continue;
    }
    itunesCache[a.id] = best ? { checked: true, ...best } : { checked: true, url: null };
    if (best) {
      found++;
      console.log(`  [itunes] + ${a.id} -> ${best.matchedArtist} / ${best.matchedTitle} (${best.country}, score=${best.score})`);
    }
    writeCache('itunes', itunesCache);
  }
  console.log('[itunes] newly found:', found);

  // Batch check US availability for all Apple Music IDs in 200-ID chunks
  const allAppleIds = [];
  for (const a of albums) {
    const id = seeds[a.id]?.appleId || itunesCache[a.id]?.id;
    if (id) allAppleIds.push([a.id, id]);
  }
  const usAvail = readCache('itunes_us_avail', {});
  const unchecked = allAppleIds.filter(([, id]) => !(id in usAvail));
  for (let i = 0; i < unchecked.length; i += 150) {
    const chunk = unchecked.slice(i, i + 150);
    const idsParam = chunk.map(([, id]) => id).join(',');
    try {
      const res = await fetch(`https://itunes.apple.com/lookup?id=${idsParam}&country=us`, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const data = await res.json();
        const foundIds = new Set((data.results || []).map(r => String(r.collectionId)));
        for (const [, id] of chunk) usAvail[id] = foundIds.has(id);
        writeCache('itunes_us_avail', usAvail);
      }
    } catch (e) {
      console.warn('[itunes-us] lookup err:', e.message);
    }
    await sleep(400);
  }
  const usTrue = Object.values(usAvail).filter(Boolean).length;
  console.log(`[itunes] US availability checked: ${usTrue}/${Object.keys(usAvail).length} available in US`);
}

// ============================================================
// PHASE 3: YouTube Music (WEB_REMIX Album Search)
// ============================================================
const ytmCache = readCache('ytm', {});
async function searchYtm(query, gl = 'JP') {
  const res = await fetch('https://music.youtube.com/youtubei/v1/search?prettyPrint=false', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': BROWSER_UA,
      'Origin': 'https://music.youtube.com',
      'Referer': 'https://music.youtube.com/',
    },
    body: JSON.stringify({
      context: {
        client: {
          clientName: 'WEB_REMIX',
          clientVersion: '1.20260101.01.00',
          hl: 'en',
          gl,
        },
      },
      query,
      params: 'EgWKAQIYAWoMEAMQBBAJEAoQBRAV', // Albums filter
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) return [];
  const data = await res.json();
  const tabs = data?.contents?.tabbedSearchResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents || [];
  const out = [];
  for (const sec of tabs) {
    const shelf = sec.musicShelfRenderer;
    if (!shelf) continue;
    for (const item of shelf.contents || []) {
      const r = item.musicResponsiveListItemRenderer;
      if (!r) continue;
      const cols = (r.flexColumns || []).map(c =>
        (c.musicResponsiveListItemFlexColumnRenderer?.text?.runs || []).map(x => x.text).join('')
      );
      const title = cols[0] || '';
      const meta = cols[1] || '';
      const metaParts = meta.split(' • ').map(s => s.trim());
      const type = metaParts[0] || '';
      const artist = metaParts[1] || '';
      const yearMatch = meta.match(/\b(19\d\d|20\d\d)\b/);
      const year = yearMatch ? Number(yearMatch[1]) : null;
      const browseId = r.navigationEndpoint?.browseEndpoint?.browseId || null;
      const playlistId = r.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer?.playNavigationEndpoint?.watchPlaylistEndpoint?.playlistId || null;
      if (playlistId && playlistId.startsWith('OLAK5uy_')) {
        out.push({ title, type, artist, year, browseId, playlistId });
      }
    }
  }
  return out;
}

if (phases.has('ytm')) {
  let found = 0;
  let processed = 0;
  for (const a of albums) {
    if (ytmCache[a.id]?.checked) {
      if (ytmCache[a.id].url) found++;
      continue;
    }
    const primary = (albumArtists.get(a.id) || [])[0];
    const queries = [
      { q: `${primary?.en || ''} ${displayTitle(a)}`, gl: 'JP' },
      ...(primary?.ja && primary.ja !== primary.en ? [{ q: `${primary.ja} ${a.ja || a.en}`, gl: 'JP' }] : []),
      { q: `${primary?.en || ''} ${a.en}`, gl: 'US' },
    ];
    let best = null;
    for (const { q, gl } of queries) {
      if (best && best.score >= 110) break;
      try {
        const hits = await searchYtm(q.trim(), gl);
        for (const h of hits) {
          if (!/^(Album|EP)$/i.test(h.type)) continue;
          if (!isArtistMatch(h.artist, a)) continue;
          const tScore = titleMatchScore(h.title, a);
          if (tScore < 75) continue;
          if (h.year && h.year < a.year - 1) continue;
          let score = tScore;
          if (h.type === 'Album') score += 5;
          if (h.year && Math.abs(h.year - a.year) <= 1) score += 15;
          if (gl === 'JP') score += 3;
          if (!best || score > best.score) {
            best = {
              url: `https://music.youtube.com/playlist?list=${h.playlistId}`,
              browseId: h.browseId,
              score,
              matchedArtist: h.artist,
              matchedTitle: h.title,
              matchedYear: h.year,
              gl,
            };
          }
        }
      } catch (e) {
        console.warn('[ytm] err for', a.id, e.message);
      }
      await sleep(220);
    }
    ytmCache[a.id] = best ? { checked: true, ...best } : { checked: true, url: null };
    if (best) found++;
    processed++;
    if (processed % 25 === 0) {
      writeCache('ytm', ytmCache);
      console.log(`[ytm] progress ${processed}/${albums.length}, total found=${found}`);
    }
  }
  writeCache('ytm', ytmCache);
  console.log('[ytm] done, total found:', found, '/', albums.length);
}

// ============================================================
// PHASE 4: MusicBrainz (RG resolution + Release URL relations + Barcodes)
// ============================================================
const mbCache = readCache('mb', {});
let lastMbCall = 0;
async function mbFetch(endpoint) {
  const wait = Math.max(0, 1150 - (Date.now() - lastMbCall));
  if (wait > 0) await sleep(wait);
  for (let attempt = 0; attempt < 4; attempt++) {
    lastMbCall = Date.now();
    try {
      const res = await fetch(`https://musicbrainz.org/ws/2/${endpoint}`, {
        headers: { 'User-Agent': UA, 'Accept': 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
      if (res.status === 503 || res.status === 429) {
        await sleep(2200 * (attempt + 1));
        continue;
      }
      if (res.status === 404) return null;
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      await sleep(2000 * (attempt + 1));
    }
  }
  return null;
}

function escapeLucene(s) {
  return String(s || '').replace(/([+\-&|!(){}[\]^"~*?:\\/])/g, '\\$1');
}

function extractUrlsFromRels(relations = []) {
  const out = { spotify: [], apple: [], discogsMaster: [], discogsRelease: [], ytm: [], wikidata: [] };
  for (const r of relations) {
    const u = r.url?.resource;
    if (!u) continue;
    const sp = cleanSpotifyUrl(u);
    if (sp) out.spotify.push(sp);
    const ap = cleanAppleUrl(u);
    if (ap) out.apple.push(ap.url);
    const dc = cleanDiscogsUrl(u);
    if (dc) {
      if (dc.includes('/master/')) out.discogsMaster.push(dc);
      else out.discogsRelease.push(dc);
    }
    const yt = cleanYtmUrl(u);
    if (yt) out.ytm.push(yt);
    const wd = u.match(/wikidata\.org\/wiki\/(Q\d+)/);
    if (wd) out.wikidata.push(wd[1]);
  }
  return out;
}

async function resolveMbForAlbum(a) {
  const seed = seeds[a.id] || {};
  const it = itunesCache[a.id] || {};
  let rgId = seed.mbRg || null;
  let relId = seed.mbRel || null;
  let resolvedVia = rgId ? 'seed-rg' : relId ? 'seed-rel' : null;

  // 1. If we have a release ID but no RG ID, fetch release -> RG
  if (!rgId && relId) {
    const rel = await mbFetch(`release/${relId}?inc=release-groups&fmt=json`);
    if (rel?.['release-group']?.id) rgId = rel['release-group'].id;
  }

  // 2. Try strict MusicBrainz release-group search (fast: usually 1 request)
  if (!rgId) {
    const primary = (albumArtists.get(a.id) || [])[0];
    const searchPairs = [
      [a.ja, primary?.ja],
      [a.en, primary?.ja],
      [a.en, primary?.en],
    ].filter(([t, ar]) => t && ar);
    const tried = new Set();
    let bestRg = null;
    for (const [t, ar] of searchPairs) {
      const q = `releasegroup:"${escapeLucene(t)}" AND artist:"${escapeLucene(ar)}"`;
      if (tried.has(q)) continue;
      tried.add(q);
      const data = await mbFetch(`release-group?query=${encodeURIComponent(q)}&fmt=json&limit=5`);
      for (const rg of data?.['release-groups'] || []) {
        const rgArtist = (rg['artist-credit'] || []).map(c => c.name).join(' ');
        if (!isArtistMatch(rgArtist, a)) continue;
        const tScore = titleMatchScore(rg.title, a);
        if (tScore < 75) continue;
        const rgYear = rg['first-release-date'] ? Number(rg['first-release-date'].slice(0, 4)) : null;
        if (rgYear && Math.abs(rgYear - a.year) > 3) continue;
        let score = tScore;
        if (rg['primary-type'] === 'Album') score += 10;
        if (rgYear && Math.abs(rgYear - a.year) <= 1) score += 15;
        if (!bestRg || score > bestRg.score) {
          bestRg = { id: rg.id, title: rg.title, artist: rgArtist, year: rgYear, score };
        }
      }
      if (bestRg && bestRg.score >= 110) break;
    }
    if (bestRg) {
      rgId = bestRg.id;
      resolvedVia = 'mb-search';
    }
  }

  // 3. Fallback: exact MB URL lookup from Apple Music ID
  const appleId = seed.appleId || it.id;
  const appleCountry = seed.appleCountry || it.country || 'jp';
  if (!rgId && appleId) {
    const urlCand = `https://music.apple.com/${appleCountry}/album/${appleId}`;
    const uData = await mbFetch(`url?resource=${encodeURIComponent(urlCand)}&inc=release-rels&fmt=json`);
    const foundRelId = uData?.relations?.[0]?.release?.id;
    if (foundRelId) {
      const rel = await mbFetch(`release/${foundRelId}?inc=release-groups&fmt=json`);
      if (rel?.['release-group']?.id) {
        rgId = rel['release-group'].id;
        resolvedVia = 'apple-url';
      }
    }
  }

  if (!rgId) return { checked: true, rgId: null };

  // Fetch RG url-rels (Discogs master, Wikidata) AND all releases in RG with url-rels (Spotify, Discogs release, Apple, barcodes)
  const rgData = await mbFetch(`release-group/${rgId}?inc=url-rels&fmt=json`);
  const rgUrls = extractUrlsFromRels(rgData?.relations);

  const relsData = await mbFetch(`release?release-group=${rgId}&inc=url-rels&limit=100&fmt=json`);
  const relUrls = { spotify: [], apple: [], discogsMaster: [], discogsRelease: [], ytm: [], wikidata: [] };
  const barcodes = new Set();
  for (const r of relsData?.releases || []) {
    if (r.barcode && /^\d{8,14}$/.test(r.barcode)) barcodes.add(r.barcode);
    const extracted = extractUrlsFromRels(r.relations);
    for (const k of Object.keys(relUrls)) relUrls[k].push(...extracted[k]);
  }

  return {
    checked: true,
    rgId,
    resolvedVia,
    rgTitle: rgData?.title,
    wikidata: [...new Set([...rgUrls.wikidata, ...relUrls.wikidata])],
    discogsMaster: [...new Set([...rgUrls.discogsMaster, ...relUrls.discogsMaster])],
    discogsRelease: [...new Set([...rgUrls.discogsRelease, ...relUrls.discogsRelease])],
    spotify: [...new Set([...rgUrls.spotify, ...relUrls.spotify])],
    apple: [...new Set([...rgUrls.apple, ...relUrls.apple])],
    ytm: [...new Set([...rgUrls.ytm, ...relUrls.ytm])],
    barcodes: [...barcodes].slice(0, 6),
  };
}

if (phases.has('mb')) {
  let processed = 0;
  for (const a of albums) {
    if (mbCache[a.id]?.checked) continue;
    const res = await resolveMbForAlbum(a);
    mbCache[a.id] = res;
    processed++;
    if (res.rgId) {
      console.log(`  [mb] ${a.id} (${res.resolvedVia}) -> sp:${res.spotify.length} dcM:${res.discogsMaster.length} dcR:${res.discogsRelease.length} bc:${res.barcodes.length}`);
    } else {
      console.log(`  [mb] ${a.id} -> NOT FOUND`);
    }
    if (processed % 10 === 0) writeCache('mb', mbCache);
  }
  writeCache('mb', mbCache);
  const vals = Object.values(mbCache);
  console.log('[mb] summary:',
    'rg:', vals.filter(x => x.rgId).length,
    'spotify:', vals.filter(x => x.spotify?.length).length,
    'discogs:', vals.filter(x => x.discogsMaster?.length || x.discogsRelease?.length).length,
    'barcodes:', vals.filter(x => x.barcodes?.length).length);
}

// ============================================================
// PHASE 5: Wikidata SPARQL batch enrichment by MusicBrainz RG ID
// ============================================================
const wdCache = readCache('wikidata', {});
if (phases.has('wikidata')) {
  const rgPairs = albums
    .map(a => [a.id, mbCache[a.id]?.rgId])
    .filter(([, rg]) => rg);
  for (let i = 0; i < rgPairs.length; i += 80) {
    const chunk = rgPairs.slice(i, i + 80);
    const values = chunk.map(([, rg]) => `"${rg}"`).join(' ');
    const sparql = `SELECT ?rg ?discogsMaster ?discogsRelease ?spotify ?apple WHERE {
      VALUES ?rg { ${values} }
      ?item wdt:P436 ?rg .
      OPTIONAL { ?item wdt:P1954 ?discogsMaster . }
      OPTIONAL { ?item wdt:P2206 ?discogsRelease . }
      OPTIONAL { ?item wdt:P2205 ?spotify . }
      OPTIONAL { ?item wdt:P2281 ?apple . }
    }`;
    try {
      const res = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(sparql), {
        headers: { 'User-Agent': UA, 'Accept': 'application/sparql-results+json' },
        signal: AbortSignal.timeout(20000),
      });
      if (res.ok) {
        const data = await res.json();
        const rgToAlbum = new Map(chunk.map(([aid, rg]) => [rg, aid]));
        for (const row of data.results?.bindings || []) {
          const aid = rgToAlbum.get(row.rg?.value);
          if (!aid) continue;
          const prev = wdCache[aid] || {};
          if (row.discogsMaster?.value && !prev.discogsMaster) {
            prev.discogsMaster = `https://www.discogs.com/master/${row.discogsMaster.value}`;
          }
          if (row.discogsRelease?.value && !prev.discogsRelease) {
            prev.discogsRelease = `https://www.discogs.com/release/${row.discogsRelease.value}`;
          }
          if (row.spotify?.value && !prev.spotify) {
            prev.spotify = cleanSpotifyUrl(`https://open.spotify.com/album/${row.spotify.value}`);
          }
          if (row.apple?.value && !prev.apple) {
            prev.apple = `https://music.apple.com/jp/album/${row.apple.value}`;
          }
          wdCache[aid] = prev;
        }
      }
    } catch (e) {
      console.warn('[wikidata] chunk err:', e.message);
    }
    await sleep(600);
  }
  writeCache('wikidata', wdCache);
  console.log('[wikidata] enriched albums:', Object.keys(wdCache).length,
    'discogs:', Object.values(wdCache).filter(x => x.discogsMaster || x.discogsRelease).length,
    'spotify:', Object.values(wdCache).filter(x => x.spotify).length);
}

// ============================================================
// PHASE 6: Harmony GTIN lookup for Spotify & Discogs where still missing
// ============================================================
const harmonyCache = readCache('harmony', {});
if (phases.has('harmony')) {
  let hits = 0;
  let count = 0;
  for (const a of albums) {
    const mb = mbCache[a.id] || {};
    const wd = wdCache[a.id] || {};
    const hasSp = Boolean(seeds[a.id]?.spotify || mb.spotify?.length || wd.spotify);
    const hasDc = Boolean(seeds[a.id]?.discogs || mb.discogsMaster?.length || mb.discogsRelease?.length || wd.discogsMaster || wd.discogsRelease);
    if (hasSp && hasDc) continue;
    if (!mb.barcodes?.length) continue;
    if (harmonyCache[a.id]?.checked) {
      if (harmonyCache[a.id].spotify || harmonyCache[a.id].discogs) hits++;
      continue;
    }
    let foundSp = null;
    let foundDc = null;
    for (const bc of mb.barcodes.slice(0, 3)) {
      if (!hasSp && !foundSp) {
        try {
          const res = await fetch(`https://harmony.pulsewidth.org.uk/release?gtin=${bc}&region=JP&spotify=`, {
            headers: { 'User-Agent': UA },
            signal: AbortSignal.timeout(15000),
          });
          if (res.ok) {
            const html = await res.text();
            const m = html.match(/https?:\/\/open\.spotify\.com\/album\/([A-Za-z0-9]{22})/) ||
                      html.match(/open\.spotify\.com%2Falbum%2F([A-Za-z0-9]{22})/);
            if (m) foundSp = `https://open.spotify.com/album/${m[1]}`;
          }
        } catch {}
        await sleep(350);
      }
      if (!hasDc && !foundDc) {
        try {
          const res = await fetch(`https://harmony.pulsewidth.org.uk/release?gtin=${bc}&region=JP&discogs=`, {
            headers: { 'User-Agent': UA },
            signal: AbortSignal.timeout(15000),
          });
          if (res.ok) {
            const html = await res.text();
            const m = html.match(/https?:\/\/(?:www\.)?discogs\.com\/(master|release)\/(\d+)/) ||
                      html.match(/discogs\.com%2F(master|release)%2F(\d+)/);
            if (m) foundDc = `https://www.discogs.com/${m[1]}/${m[2]}`;
          }
        } catch {}
        await sleep(350);
      }
      if ((hasSp || foundSp) && (hasDc || foundDc)) break;
    }
    harmonyCache[a.id] = { checked: true, spotify: foundSp, discogs: foundDc };
    if (foundSp || foundDc) {
      hits++;
      console.log(`  [harmony] + ${a.id} -> sp:${!!foundSp} dc:${!!foundDc}`);
    }
    count++;
    if (count % 15 === 0) writeCache('harmony', harmonyCache);
  }
  writeCache('harmony', harmonyCache);
  console.log('[harmony] total hits:', hits);
}

// ============================================================
// PHASE 7: Emit report & summary
// ============================================================
if (phases.has('emit')) {
  const usAvail = readCache('itunes_us_avail', {});
  // A partial run or a missing cache must not drop hand-checked links.
  const merged = { ...listenLinks };
  const stats = { total: albums.length, apple: 0, spotify: 0, youtubeMusic: 0, discogs: 0, any: 0, none: 0 };
  const missingAll = [];
  const missingStreaming = [];

  for (const a of albums) {
    const seed = seeds[a.id] || {};
    const it = itunesCache[a.id] || {};
    const ytm = ytmCache[a.id] || {};
    const mb = mbCache[a.id] || {};
    const wd = wdCache[a.id] || {};
    const hm = harmonyCache[a.id] || {};

    const existing = listenLinks[a.id];
    const entry = { ...existing };
    // A note can explain why a channel was deliberately omitted.
    if (!entry.note) {
      const appleInfo = cleanAppleUrl(seed.apple || it.url || mb.apple?.[0] || wd.apple);
      const spotify = seed.spotify || mb.spotify?.[0] || wd.spotify || hm.spotify;
      const youtubeMusic = ytm.url || mb.ytm?.[0];
      const discogs = seed.discogs || mb.discogsMaster?.[0] || wd.discogsMaster || mb.discogsRelease?.[0] || wd.discogsRelease || hm.discogs;
      if (!entry.youtubeMusic && youtubeMusic) entry.youtubeMusic = youtubeMusic;
      if (!entry.spotify && spotify) entry.spotify = spotify;
      if (!entry.apple && appleInfo) {
        entry.apple = appleInfo.url;
        if (appleInfo.country === 'jp' && usAvail[appleInfo.id] === false) entry.appleJpOnly = true;
      }
      if (!entry.discogs && discogs) entry.discogs = discogs;
    }

    if (entry.apple) stats.apple++;
    if (entry.spotify) stats.spotify++;
    if (entry.youtubeMusic) stats.youtubeMusic++;
    if (entry.discogs) stats.discogs++;
    if (entry.apple || entry.spotify || entry.youtubeMusic || entry.discogs) stats.any++;
    else {
      stats.none++;
      missingAll.push({ id: a.id, artist: (albumArtists.get(a.id) || [])[0]?.zh, title: displayTitle(a), year: a.year });
    }
    if (!entry.apple && !entry.spotify && !entry.youtubeMusic) {
      missingStreaming.push({ id: a.id, artist: (albumArtists.get(a.id) || [])[0]?.zh, title: displayTitle(a), year: a.year, hasDiscogs: Boolean(entry.discogs) });
    }
    merged[a.id] = entry;
  }

  writeCache('merged', merged);
  writeCache('report', { stats, missingAll, missingStreaming });

  // Emit src/data/listen-links.ts with verified direct URLs only
  const sortedIds = Object.keys(merged).sort();
  const lines = [
    "import type { AlbumListenLinks } from './model';",
    '',
    '// Verified direct album pages only (never search URLs).',
    '// Channels unavailable for an album are intentionally omitted.',
    '// Fill missing links via npm run refresh:links; existing links and notes are preserved.',
    'export const listenLinks: Readonly<Record<string, AlbumListenLinks>> = {',
  ];
  for (const id of sortedIds) {
    const entry = merged[id];
    if (!entry || (!entry.youtubeMusic && !entry.spotify && !entry.apple && !entry.discogs && !entry.note)) continue;
    lines.push(`  ${JSON.stringify(id)}: ${JSON.stringify(entry)},`);
  }
  lines.push('};', '');
  fs.writeFileSync(linkFile, lines.join('\n'), 'utf8');
  console.log('\nWrote src/data/listen-links.ts with', sortedIds.filter(id => Object.keys(merged[id] || {}).length > 0).length, 'albums.');

  console.log('\n=== COLLECTION REPORT ===');
  console.log(JSON.stringify(stats, null, 2));
  console.log(`Missing ALL links (${missingAll.length}):`, missingAll.slice(0, 20).map(x => `${x.id} (${x.artist} - ${x.title})`));
  console.log(`Missing streaming (${missingStreaming.length}), of which have Discogs: ${missingStreaming.filter(x => x.hasDiscogs).length}`);
}
