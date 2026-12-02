import type { AtlasNode, Confidence, Edge, Role } from './model';

const folk = '民谣与新音乐';
const groove = '都会与律动';
const coast = '海岸与度假';
const indie = '涩谷与独立';
const mikaBio = 'https://www.universal-music.co.jp/sadistic-mika-band/biography/';
const katoBio = 'https://www.kiokunokiroku.jp/artist/000170';
const debut = 'https://www.kiokunokiroku.jp/artist/000173/archive/002122';
const blackShip = 'https://www.kiokunokiroku.jp/artist/000173/archive/002124';
const menu = 'https://www.kiokunokiroku.jp/artist/000173/archive/002125';
const funny = 'https://columbia.jp/artist-info/satonanako/discography/COCP-39996.html';
const kissing = 'https://columbia.jp/artist-info/satonanako/discography/COCP-39999.html';
const hemingway = 'https://columbia.jp/artist-info/katohkazuhiko/discography/COCP-39094.html';
const opera = 'https://www.kiokunokiroku.jp/artist/000170/archive/001867';
const loveTrip = 'https://citypop.onvinyl.jp/item/prot-7001/';
const loveTripImport = 'https://lightintheattic.net/products/love-trip-2024-reissue';
const romantique = 'https://onukitaeko.jp/project/romantique/';

type Entry = readonly [
  id: string, zh: string, ja: string, en: string, aliases: string[],
  year: number, branch: string, x: number, y: number, confidence: Confidence, note: string, source: string,
];

function toNode(kind: AtlasNode['kind'], row: Entry): AtlasNode {
  const [id, zh, ja, en, aliases, year, branch, x, y, confidence, musicology_note, source] = row;
  return { id, kind, zh, ja, en, aliases, year, branch, x, y, confidence, musicology_note, source };
}

const artists: Entry[] = [
  ['kazuhiko-kato', '加藤和彦', '加藤和彦', 'Kazuhiko Kato', ['トノバン', 'Tonoban'], 1969, folk, -18, 10, 'debatable',
    '离开 The Folk Crusaders 后，加藤在 1969 年推出个人单曲与专辑。此后他组建 Sadistic Mika Band，又在个人唱片和大贯妙子的录音中担任作曲或编曲。', katoBio],
  ['sadistic-mika-band', 'Sadistic Mika Band', 'サディスティック・ミカ・バンド', 'Sadistic Mika Band', ['SMB', 'ミカバンド'], 1971, indie, -44, 3, 'debatable',
    '加藤和彦、Mika 与角田广于 1971 年结成乐队，1972 年推出首张单曲。高中正义与高桥幸宏随后参与。这条日本摇滚前史与 City Pop 共享乐手，七十年代、1989 年及 2006 年的阵容各有不同。', mikaBio],
  ['mika-fukui', 'Mika（福井ミカ）', '福井ミカ', 'Mika Fukui', ['ミカ', '加藤ミカ', 'Mika Kato'], 1971, indie, -31, 8, 'debatable',
    '第一期 Sadistic Mika Band 的共同创团人、主唱及创作者。当时名为加藤ミカ，初期唱片词曲署名为ミカ；可对照首作《怪傑シルヴァー・チャイルド》和第三作《テキーラ・サンライズ》。', mikaBio],
  ['nanako-sato', '佐藤奈奈子', '佐藤奈々子', 'Nanako Sato', ['nanaco', '佐藤奈々子'], 1977, groove, -19, -16, 'consensus',
    '佐藤奈奈子在 1977 年发表首作《Funny Walkin’》，与佐野元春合写歌曲。她后来加入加藤和彦制作的 SPY，也向 Pizzicato Five 提供《Twiggy Twiggy》。', 'https://columbia.jp/artist-info/satonanako/prof.html'],
  ['motoharu-sano', '佐野元春', '佐野元春', 'Motoharu Sano', ['Sano Motoharu'], 1977, folk, -13, -12, 'debatable',
    '以 1977 年与佐藤奈奈子的《Funny Walkin’》合作入谱。哥伦比亚记录了两人在佐野个人出道之前已共同写歌，1979 年他又为《Kissing Fish》贡献曲作。', funny],
  ['takako-mamiya', '间宫贵子', '間宮貴子', 'Takako Mamiya', ['間宮', 'Mamiya Takako'], 1982, groove, -43, -44, 'consensus',
    '以 1982 年的个人专辑《Love Trip》入谱。曲序从同名开场曲走到《真夜中のジョーク》，后半还有《渚でダンス》，同一声音在都会与海滨两种场景间切换。', loveTrip],
];

type RecordRow = readonly [artist: string, entry: Entry];
const albums: RecordRow[] = [
  ['sadistic-mika-band', ['mika-band-debut', 'Sadistic Mika Band', 'サディスティック・ミカ・バンド', 'Sadistic Mika Band', ['怪傑シルヴァー・チャイルド', 'ダンス・ハ・スンダ'], 1973, indie, -47, 13, 'debatable',
    '日本原版于 1973 年 5 月 1 日发行。《怪傑シルヴァー・チャイルド》由 Mika 填词、高中正义作曲、全团编曲。由这条合作可以回看高中成为个人器乐艺人之前的乐队经验。', debut]],
  ['sadistic-mika-band', ['kurofune', '黑船', '黒船', 'Kurofune', ['Black Ship', 'タイムマシンにおねがい'], 1974, indie, -38, -12, 'debatable',
    '日本原版于 1974 年 11 月 5 日发行。加藤作曲的《タイムマシンにおねがい》之后是三段以嘉永六年六月二日至四日为题的音乐。依据人员往来收在摇滚前史。', blackShip]],
  ['sadistic-mika-band', ['mika-hot-menu', 'Hot! Menu', 'HOT! MENU', 'Hot! Menu', ['WA-KAH! CHICO', 'テキーラ・サンライズ', 'ミラージュ'], 1975, indie, -42, 24, 'debatable',
    '第一期乐队的第三张录音室专辑于 1975 年 11 月 1 日推出。《ミラージュ》由今井裕与高中正义共同作曲，末曲《テキーラ・サンライズ》由 Mika 填词作曲。', menu]],
  ['nanako-sato', ['funny-walkin', 'Funny Walkin’', 'ファニー・ウォーキン', "Funny Walkin'", ['Funny Walking', '赤いドレスでファニー・ウォーキン', '綱渡り', 'サブタレニアン二人ぼっち'], 1977, groove, -26, -12, 'consensus',
    '初版 LP 编号 LX-7016，发行于 1977 年 6 月 25 日。《綱渡り》可听佐藤奈奈子与佐野元春的早期合作，大野雄二为全碟编曲，让爵士和拉格泰姆的节奏进入日语唱作。', funny]],
  ['nanako-sato', ['kissing-fish', 'Kissing Fish', 'キッシング・フィッシュ', 'Kissing Fish', ['チャイナ・ドール', '空中ショー', '朝までいっしょに'], 1979, groove, -29, -22, 'consensus',
    '初版 LP 编号 LX-7066，发行于 1979 年 7 月 25 日。井上鉴担任编曲，标题曲和《チャイナ・ドール》均由佐藤奈奈子填词、加藤和彦作曲。', kissing]],
  ['kazuhiko-kato', ['papa-hemingway', 'Papa Hemingway', 'パパ・ヘミングウェイ', 'Papa Hemingway', ['アラウンド・ザ・ワールド', 'Around the World'], 1979, coast, -49, 46, 'debatable',
    '1979 年发表的个人作品，在巴哈马与迈阿密录音。厂牌用《アラウンド・ザ・ワールド》举例说明雷鬼与电子流行的交会；这条海岸录音线与日本 City Pop 可作对照。', hemingway]],
  ['kazuhiko-kato', ['utakata-no-opera', '泡沫的歌剧', 'うたかたのオペラ', 'Utakata no Opera', ['Utakata no Opera', 'ソフィーのプレリュード'], 1980, indie, -32, -30, 'debatable',
    '日本原版发行于 1980 年 9 月 25 日。标题曲由安井かずみ填词、加藤和彦作曲与编曲、坂本龙一编配弦乐及管乐，是沿着编曲人的具体分工来听的邻近作品。', opera]],
  ['takako-mamiya', ['love-trip', 'Love Trip', 'LOVE TRIP', 'Love Trip', ['ラブ・トリップ', '真夜中のジョーク', 'Midnight Joke', 'チャイニーズ・レストラン', 'What a Broken Heart Can Do'], 1982, groove, -45, -48, 'consensus',
    '间宫贵子于 1982 年发表的个人专辑。爵士萨克斯手泽井原儿担任声音制作，难波弘之、鸣濑喜博与井上鉴等参加录音。《真夜中のジョーク》与《渚でダンス》适合对听。', loveTrip]],
];

export const collectorNodes: AtlasNode[] = [
  ...artists.map(row => toNode('artist', row)),
  ...albums.map(([, row]): AtlasNode => {
    const album = toNode('album', row);
    const market = album.id === 'love-trip'
      ? { market_note: '美国 Light in the Attic 目录收录 2024 年晴蓝色日本再版 LP。可证海外发行渠道陈列该版本，缺少可比销量与受众规模数据。', market_source: loveTripImport }
      : { market_note: '现有厂牌和发行档案用于核对版本及人员，初版销量与再发现规模资料不足。' };
    return { ...album, commercial: 'unknown', revival: 'unknown', ...market };
  }),
];

type Link = readonly [from: string, to: string, role: Role, year: number, note: string, source: string];
const credits: Link[] = [
  ['kazuhiko-kato', 'sadistic-mika-band', 'member', 1971, '加藤和彦与当时的加藤ミカ、角田广共同组建乐队。', mikaBio],
  ['mika-fukui', 'sadistic-mika-band', 'member', 1971, 'Mika 是第一期团体的共同创始成员。', mikaBio],
  ['takanaka', 'sadistic-mika-band', 'member', 1972, '高中正义以吉他手身份加入，1972 年与组合推出首张单曲。', mikaBio],
  ['takahashi', 'sadistic-mika-band', 'member', 1972, '1972 年角田广离团、大口广司短期加入之后，高桥幸宏接任鼓手。', mikaBio],
  ['mika-fukui', 'mika-band-debut', 'lyrics', 1973, '《怪傑シルヴァー・チャイルド》逐曲资料列 Mika 填词。', debut],
  ['takanaka', 'mika-band-debut', 'composition', 1973, '《怪傑シルヴァー・チャイルド》逐曲资料列高中正义作曲。', debut],
  ['takahashi', 'mika-band-debut', 'composition', 1973, '《恋のミルキー・ウェイ》由松山猛填词、高桥幸宏作曲。', debut],
  ['kazuhiko-kato', 'kurofune', 'composition', 1974, '《タイムマシンにおねがい》的作曲人为加藤和彦，作词人为松山猛。', blackShip],
  ['mika-fukui', 'mika-hot-menu', 'composition', 1975, '末曲《テキーラ・サンライズ》的词曲均由 Mika 创作。', menu],
  ['takanaka', 'mika-hot-menu', 'composition', 1975, '《ミラージュ》列今井裕及高中正义共同作曲。', menu],
  ['motoharu-sano', 'funny-walkin', 'composition', 1977, '厂牌初版说明列佐野元春与佐藤奈奈子共同写曲，大野雄二编曲。', funny],
  ['nanako-sato', 'funny-walkin', 'lyrics', 1977, '厂牌列佐藤奈奈子填词，并说明了《綱渡り》歌词的写作背景。', funny],
  ['kazuhiko-kato', 'kissing-fish', 'composition', 1979, '专辑标题曲与《チャイナ・ドール》均由加藤和彦作曲。', kissing],
  ['nanako-sato', 'kissing-fish', 'lyrics', 1979, '标题曲与《チャイナ・ドール》的作词人是佐藤奈奈子。', kissing],
  ['motoharu-sano', 'kissing-fish', 'composition', 1979, '《朝までいっしょに》由佐野元春作曲，另与佐藤奈奈子共作《空中ショー》。', kissing],
  ['sakamoto', 'utakata-no-opera', 'arrangement', 1980, '标题曲的弦乐与管乐编配署名坂本龙一，主编曲署名加藤和彦。', opera],
  ['kazuhiko-kato', 'onuki-romantique', 'arrangement', 1980, '大贯妙子个人官网列《ふたり》由加藤和彦编曲并演奏古典吉他。', romantique],
];

export const collectorEdges: Edge[] = [
  ...albums.map(([from, row]): Edge => ({
    from, to: row[0], role: 'artist', year: row[5], weight: 1, confidence: 'verified',
    musicology_note: '《' + row[1] + '》的原版专辑署名与年份见所引唱片目录。', source: row[11],
  })),
  ...credits.map(([from, to, role, year, musicology_note, source]): Edge => ({
    from, to, role, year, weight: .98, confidence: 'verified', musicology_note, source,
  })),
  { from: 'g-city', to: 'love-trip', role: 'style', year: 1982, weight: .85, confidence: 'consensus',
    musicology_note: '日本唱片活动 CITY POP on VINYL 将《Love Trip》列入 City Pop 与 AOR 的交会处，此处以作品初版年定位这一回顾性分类。', source: loveTrip },
];
