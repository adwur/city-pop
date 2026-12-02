import type { AtlasNode, Edge, Role } from './model';

const rediscovery = '网络再发现';
const overseas = '海外创作与转译';
const lita = 'https://lightintheattic.net/products/';
const wewantsounds = 'https://wewantsounds.bandcamp.com/album/';
const cultures = 'https://culturesofsoul.com/products/';

function event(id: string, zh: string, title: string, year: number, source: string, note: string, aliases: string[], branch = rediscovery): AtlasNode {
  return {
    id, kind: 'event', zh, ja: title, en: title, year, branch, x: 0, y: 0,
    confidence: 'verified', source, musicology_note: note, aliases
  };
}

const tokyoNights = event(
  'cultures-tokyo-nights', '《Tokyo Nights》女性 Boogie 选集', 'Tokyo Nights: Female J-Pop Boogie Funk – 1981 to 1988', 2017,
  cultures + 'tokyo-nights-female-j-pop-boogie-funk-1981-to-1988',
  '美国厂牌 Cultures of Soul 于 2017 年发行这套双黑胶。Eli Cohen 与 Deano Sounds 从 1981 至 1988 年的录音中编选 12 首，秋元薰的《Dress Down》、大桥纯子的两首歌与 RA MU 的《愛は心の仕事です》都在其中。',
  ['美国', 'Cultures of Soul', 'Eli Cohen', 'Deano Sounds', 'RA MU', '东京之夜']
);

const pacificOne = event(
  'pacific-breeze-1', '《Pacific Breeze》第一辑', 'Pacific Breeze: Japanese City Pop, AOR & Boogie 1976–1986', 2019,
  lita + 'pacific-breeze-japanese-city-pop-aor-boogie-1976-1986',
  '美国厂牌 Light in the Attic 将 1976 至 1986 年的 16 首日本录音编入第一辑。Andy Cabic、Zach Cowie 与 dublab 的 Mark “Frosty” McNeill 共同选曲，把大贯妙子的《くすりをたくさん》与阿川泰子的《L.A. Night》等放在同一套唱片上。',
  ['美国', 'Light in the Attic', 'dublab', 'LITA 163', '太平洋微风']
);

const saravah = event(
  'saravah-wewantsounds', 'Wewantsounds 再版《Saravah!》', 'Saravah! (Wewantsounds reissue)', 2019,
  wewantsounds + 'saravah',
  '高桥幸宏于 1978 年推出《Saravah!》。Wewantsounds 在 2019 年 10 月 4 日发行由小池光夫重新母带处理的版本，保留《Volare》《Elastic Dummy》《Present》等九首录音，听一张唱片便能比较他对迪斯科、波萨诺瓦与电子流行的不同处理。',
  ['欧洲', '法国', 'Wewantsounds', 'Yukihiro Takahashi', 'サラヴァ！', 'Mitsuo Koike']
);

const pacificTwo = event(
  'pacific-breeze-2', '《Pacific Breeze》第二辑', 'Pacific Breeze 2: Japanese City Pop, AOR & Boogie 1972–1986', 2020,
  lita + 'pacific-breeze-2-japanese-city-pop-aor-boogie-1972-1986',
  '美国厂牌 Light in the Attic 的第二辑收录 16 首，时间上溯至 1972 年。Bread & Butter 的《Pink Shadow》与杏里的《Last Summer Whisper》并列，另有 Piper、大野惠里，以及署名大桥纯子与美乃家中央乐团的录音。',
  ['美国', 'Light in the Attic', 'LITA 179', '太平洋微风']
);

const rainych = event(
  'rainych-stay-with-me', 'Rainych 翻唱《真夜中のドア》', 'Rainych – Mayonaka no Door / Stay With Me', 2020,
  'https://prtimes.jp/main/html/rd/p/000000032.000055377.html',
  '2020 年 10 月，印尼歌手 Rainych 翻唱松原美纪 1979 年的单曲。日本乐队 evening cinema 的原田夏树重新编曲，北京出身的静电场朔领导的团队制作音乐视频。这次跨国合作可以从发行方的制作说明和 Rainych 本人的访谈留言核对。',
  ['印度尼西亚', '印尼', '中国', '北京', '原田夏樹', '静電場朔', 'evening cinema', '松原美紀', 'The Orchard Japan'], overseas
);

const nightTempo = event(
  'miki-night-tempo-showa-groove', 'Night Tempo 再编辑松原美纪录音', '松原みき – Night Tempo presents ザ・昭和グルーヴ', 2021,
  'https://www.ponycanyon.co.jp/music/PCSP000003455',
  '2021 年 2 月 12 日，日本厂牌 Pony Canyon 发行韩国 DJ Night Tempo 的松原美纪再编辑作品。主打曲取自 1979 年的《真夜中のドア／Stay With Me》。与 Rainych 重新演唱同一首歌相比，这次重访从既有录音出发，走向舞池。',
  ['韩国', 'Pony Canyon', 'PCSP.03455', 'Night Tempo', 'Stay With Me', 'Showa Groove']
);

const tanamur = event(
  'tanamur-city', '《Tanamur City》雅加达选集', 'Tanamur City: Indonesian AOR, City Pop, and Boogie – 1979 to 1991', 2021,
  'https://culturesofsoul.bandcamp.com/album/tanamur-city-indonesian-aor-city-pop-and-boogie-1979-to-1991',
  '印尼 DJ Munir Septiandry 为美国厂牌 Cultures of Soul 编选雅加达 1979 至 1991 年的录音，包括 Rafika Duri、Lydia Kandou 与 Chaseiro。发行说明把日本 City Pop 与西方流行、放克、迪斯科并列为当地音乐人接触的声音，曲目呈现的是印尼自己的舞曲场景。',
  ['印度尼西亚', '印尼', '美国', 'Jakarta', '雅加达', 'Munir Septiandry', 'Midnight Runners', 'Cultures of Soul'], overseas
);

const outOfTime = event(
  'weeknd-out-of-time', 'The Weeknd 采样《Midnight Pretenders》', 'The Weeknd – Out of Time', 2022,
  'https://www.universal-music.co.jp/the-weeknd/news/2022-04-06/',
  '加拿大歌手 The Weeknd 在 2022 年专辑《Dawn FM》的《Out of Time》中采样亚兰知子的《Midnight Pretenders》。原录音出自 1983 年的《浮游空间》。两个相隔近四十年的版本可以逐曲对听。',
  ['加拿大', 'ザ・ウィークエンド', 'Dawn FM', 'Midnight Pretenders', '亜蘭知子', '采样']
);

const pacificThree = event(
  'pacific-breeze-3', '《Pacific Breeze》第三辑', 'Pacific Breeze Volume 3: Japanese City Pop, AOR & Boogie 1975–1987', 2023,
  lita + 'pacific-breeze-volume-3-japanese-city-pop-aor-boogie-1975-1987',
  '第三辑由 Yosuke Kitazawa 与 Mark “Frosty” McNeill 编选，Light in the Attic 发行。16 首录音中有松下诚、Parachute、Pizzicato Five 和 1986 Omega Tribe，勾勒出器乐、合成器流行与乐队歌曲各自的路径。',
  ['美国', 'Light in the Attic', 'dublab', 'LITA 202', 'Yosuke Kitazawa', '太平洋微风']
);

const tokyoBliss = event(
  'wewantsounds-tokyo-bliss', '《Tokyo Bliss》King Records 选集', 'Tokyo Bliss: Japanese Funk, Boogie & City Pop from King Records 1974–88', 2025,
  wewantsounds + 'tokyo-bliss-japanese-funk-boogie-city-pop-from-king-records-1974-88',
  'DJ Notoya 从日本 King Records 的档案中选出 10 首作品并撰写说明，King Records 在东京重新处理母带，Wewantsounds 于 2025 年 2 月 14 日发行。曲目从 BUZZ 的《ガラス窓》（1974）延伸到今井优子的《Hotel Twilight》（1988）。',
  ['法国', '欧洲', 'Wewantsounds', 'King Records', 'DJ Notoya', 'キングレコード']
);

const tokyoFunkDiva = event(
  'wewantsounds-tokyo-funk-diva', '《Tokyo Funk Diva》当山瞳选集', 'Tokyo Funk Diva', 2025,
  wewantsounds + 'tokyo-funk-diva',
  'Nick Luscombe 为 Wewantsounds 编选当山瞳 1981 至 1988 年间的 10 首录音。艺人本人与日本古伦美亚参与合作，后者重新处理母带。这套 2025 年 11 月发行的个人回顾选集包括《Wanna Kiss》《Sexy Robot》和《Exotic Yokogao》。',
  ['法国', '欧洲', 'Wewantsounds', 'Penny Tohyama', 'Nick Luscombe', '日本コロムビア', '当山ひとみ']
);

export const receptionNodes: AtlasNode[] = [
  {
    id: 'munir-septiandry', kind: 'artist', zh: 'Munir Septiandry', ja: 'Munir', en: 'Munir Septiandry',
    year: 2016, branch: overseas, x: -49, y: -35, confidence: 'consensus',
    aliases: ['Munir', 'Midnight Runners', '印尼', '印度尼西亚'],
    source: 'https://dopenessgalore.bandcamp.com/album/ritmo-echo',
    musicology_note: '这位印尼制作人以 2016 年个人作品《Ritmo Echo》入谱。唱片里的鼓机、Boogie 贝斯与吉他呈现舞池取向，构成此处听感坐标的依据。他也为 Cultures of Soul 编选雅加达历史录音。'
  },
  {
    id: 'dj-notoya', kind: 'artist', zh: 'DJ Notoya', ja: 'DJ NOTOYA', en: 'DJ Notoya',
    year: 2018, branch: rediscovery, x: -36, y: -39, confidence: 'consensus',
    aliases: ['Tokyo Condition', 'Tokyo 1980s', '日本', '和モノ'],
    source: 'https://www.jvcmusic.co.jp/-/Profile/A026278.html',
    musicology_note: '日本唱片店 Tokyo Condition 主理人。2018 年，Victor 发行他从厂牌档案编选的《Tokyo 1980s》混音与选集。坐标取这组 Boogie、Funk 与 Modern Soul 选曲的舞池取向；原曲的演唱、演奏署名各属其人。'
  },
  tokyoNights, pacificOne, saravah, pacificTwo, rainych, nightTempo, tanamur, outOfTime, pacificThree, tokyoBliss, tokyoFunkDiva
];

function relation(from: string, to: AtlasNode, role: Role, note: string, source = to.source): Edge {
  return { from, to: to.id, role, year: to.year, weight: 0.94, confidence: 'verified', musicology_note: note, source };
}

function included(from: string, to: AtlasNode, track: string): Edge {
  return relation(from, to, 'inclusion', '该选集收录' + track + '。');
}

export const receptionEdges: Edge[] = [
  included('hitomi-tohyama', tokyoNights, '当山瞳的《Exotic Yokogao》与《Wanna Kiss》'),
  included('junko-ohashi', tokyoNights, '大桥纯子的《Dancin’》与《Sensual Night》'),
  included('cologne', tokyoNights, '秋元薰《Cologne》中的《Dress Down》'),
  included('tomoko-soryo', pacificOne, '惣领智子的《I Say Who》作为第一首'),
  included('sunshower', pacificOne, '大贯妙子《Sunshower》中的《くすりをたくさん》'),
  included('yoshida-minako', pacificOne, '吉田美奈子的《Midnight Driver》'),
  included('hosono', pacificOne, '细野晴臣的《Sports Men》及其与石川鹰彦、松任谷正隆共同署名的《Bride of Mykonos》'),
  included('hiroshi-sato', pacificOne, '佐藤博的《Say Goodbye》及与井上鉴、松任谷正隆共同署名的《Sun Bathing》'),
  included('takahashi', pacificOne, '高桥幸宏的《Drip Dry Eyes》'),
  included('takanaka', pacificOne, '高中正义的《Bamboo Vendor》'),
  included('suzuki', pacificOne, '铃木茂的《Lady Pink Panther》'),
  included('yasuko-agawa', pacificOne, '阿川泰子的《L.A. Night》'),
  included('hitomi-tohyama', pacificOne, '当山瞳的《Exotic Yokogao》'),
  relation('takahashi', saravah, 'revival', '1978 年以高桥幸宏名义发行的九首作品，在 2019 年以 Wewantsounds 再版重返目录。'),
  included('bread-and-butter', pacificTwo, 'Bread & Butter 的《Pink Shadow》'),
  included('ohtaki', pacificTwo, '大泷咏一的《指切り》（Yubikiri）'),
  included('hayashi', pacificTwo, '林哲司的《左胸の星座》（Hidari Mune No Seiza）'),
  included('heaven-beach', pacificTwo, '杏里《Heaven Beach》中的《Last Summer Whisper》'),
  included('fuyukukan', pacificTwo, '亚兰知子《浮游空间》中的《I’m in Love》'),
  included('piper', pacificTwo, 'Piper 的《Hot Sand》'),
  included('junko-ohashi', pacificTwo, '大桥纯子与美乃家中央乐团共同署名的《Rainy Saturday Coffee Break》'),
  included('minoya-central-station', pacificTwo, '美乃家中央乐团与大桥纯子共同署名的《Rainy Saturday Coffee Break》'),
  relation('miki', rainych, 'adaptation', '发行方列出 1979 年松原美纪的原唱，以及 2020 年 Rainych 重新演唱的版本。'),
  relation('miki', nightTempo, 'revival', 'Night Tempo 为松原美纪的《真夜中のドア／Stay With Me》制作官方再编辑版本。', 'https://news.ponycanyon.co.jp/2021/01/46931'),
  relation('night-tempo', nightTempo, 'revival', 'Pony Canyon 将这次昭和录音再编辑发行署名给 Night Tempo 与松原美纪。'),
  relation('g-city', tanamur, 'style', 'City Pop 是厂牌在选集标题中采用的风格名；内页另列爵士、放克与迪斯科等来源。'),
  relation('munir-septiandry', tanamur, 'curation', '发行说明列出 Midnight Runners 的 Munir Septiandry 担任编选者。'),
  relation('fuyukukan', outOfTime, 'revival', '《浮游空间》中的《Midnight Pretenders》原录音被采样进《Out of Time》。', 'https://mikiki.tokyo.jp/articles/-/31318'),
  included('makoto-matsushita', pacificThree, '松下诚的《Business Man Pt. 1》'),
  included('pizzicato-five', pacificThree, 'Pizzicato Five 的《Boy Meets Girl》'),
  included('omega-1986', pacificThree, '1986 Omega Tribe 的《Cosmic Love》'),
  relation('g-boogie', tokyoBliss, 'style', '该选集以 Boogie 为编选主题之一，并与 Funk、City Pop 并列。'),
  relation('dj-notoya', tokyoBliss, 'curation', 'Wewantsounds 将选曲和内页文字署名给 DJ Notoya，日本 King Records 完成新母带。'),
  included('hitomi-tohyama', tokyoFunkDiva, '当山瞳的《Wanna Kiss》《Sexy Robot》《Exotic Yokogao》等十首录音')
];
