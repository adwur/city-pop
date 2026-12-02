import type { AtlasNode, Confidence, Edge, Role } from './model';

const folk = '民谣与新音乐';
const coast = '海岸与度假';
const groove = '都会与律动';
const pop = '歌谣与主流';
const indie = '涩谷与独立';

const bread = 'https://bread-n-butter.jp/discography/';
const amii = 'https://www.amii-ozaki.com/amii-ozaki-50th-amii-versary-1';
const amiiLabel = 'https://www.universal-music.co.jp/p/upcy-90055/';
const grey = 'https://onukitaeko.jp/project/grey-skies/';
const mignonne = 'https://onukitaeko.jp/project/mignonne/';
const romantique = 'https://onukitaeko.jp/project/romantique/';
const cliche = 'https://onukitaeko.jp/project/cliche/';
const niagara = 'https://www.kiokunokiroku.jp/artist/000178/archive/002319';
const originalLove = 'https://originallove.com/discography/565';
const ryusenkei = 'https://www.ryusenkei.com/biography';
const illusions = 'https://www.sonymusic.co.jp/artist/RYUSENKEI/info/564310';
const lampDream = 'https://www.lampweb.jp/disco/dream.html';
const yogee = 'https://yogeenewwaves.tokyo/profile';
const waves = 'https://yogeenewwaves.tokyo/waves/';

type ArtistRow = readonly [
  id: string, zh: string, ja: string, en: string, year: number, branch: string,
  x: number, y: number, confidence: Confidence, note: string, source: string,
];

const artistRows: ArtistRow[] = [
  ['amii-ozaki', '尾崎亚美', '尾崎亜美', 'Amii Ozaki', 1976, folk, 26, 8, 'consensus',
    '1976 年以单曲《冥想》进入唱片目录。同年首张专辑《SHADY》也收录此曲，可由单曲进入她七十年代的唱作专辑。', amiiLabel],
  ['lamp', 'Lamp', 'Lamp', 'Lamp', 2000, indie, -21, 0, 'debatable',
    '染谷大阳、永井祐介和榊原香保里于 2000 年组团，两位成员担当演唱。从《恋人へ》到《ゆめ》，可听他们怎样把日语独立流行写成多声部作品。', 'https://www.lampweb.jp/profile/'],
  ['yogee-new-waves', 'Yogee New Waves', 'Yogee New Waves', 'Yogee New Waves', 2013, indie, -32, 29, 'consensus',
    '乐队于 2013 年开始活动。2014 年先发表《CLIMAX NIGHT e.p.》，同年 9 月发行首张专辑《PARAISO》。', yogee],
  ['sincere-ryusenkei', 'Sincere', 'シンシア', 'Sincere', 2024, groove, -30, -17, 'consensus',
    '唱作人 Sincere 于 2024 年以正式主唱身份加入 RYUSENKEI，和泷口共同推出《ILLUSIONS》。这里的年份记录加入组合的时间。', illusions],
];

// 专辑年份以初版为准。confidence 描述谱系放置。主艺人关系与可定位到曲目的人员署名分别给证据。
type AlbumRow = readonly [
  id: string, artistId: string, zh: string, ja: string, en: string, year: number,
  branch: string, x: number, y: number, confidence: Confidence, note: string, source: string,
];

const albums: AlbumRow[] = [
  ['bread-barbecue', 'bread-and-butter', 'Barbecue', 'バーベキュー', 'Barbecue', 1974, folk, 5, 34, 'debatable',
    'Bread & Butter 的七十年代前期录音，收有《ピンク・シャドウ》和《地下鉄》。作为前史，可和五年后的《Late Late Summer》对听同一组人声。', bread],
  ['onuki-grey-skies', 'onuki', 'Grey Skies', 'グレイ・スカイズ', 'Grey Skies', 1976, folk, -7, -5, 'consensus',
    '大贯妙子的首张个人专辑。《One’s Love》由她作词作曲，与细野晴臣共同编曲，铃木茂的吉他和佐藤博的键盘同曲出现。', grey],
  ['ozaki-shady', 'amii-ozaki', 'SHADY', 'SHADY', 'Shady', 1976, folk, 29, 3, 'consensus',
    '尾崎亚美的首张专辑。从《冥想》到《私は何色》，可听她怎样在自己的唱片上用第一人称写歌。艺人曲目档案保存了这些录音的原始年份。', amii],
  ['ozaki-mind-drops', 'amii-ozaki', 'Mind Drops', 'MIND DROPS', 'Mind Drops', 1977, folk, 20, 12, 'consensus',
    '《太陽のひとりごと》和《うわさの男》收在这张专辑。与上一年的《SHADY》一起听，可以跟踪同一位唱作人连续两年的作品。', amii],
  ['niagara-calendar-78', 'ohtaki', 'Niagara Calendar ’78', 'ナイアガラ・カレンダー', 'Niagara Calendar ’78', 1977, pop, 4, 48, 'debatable',
    '标题中的 78 指下一年的日历，原版发行于 1977 年 12 月 25 日。曲序跟着年节走，《Blue Valentine’s Day》的弦乐编配由山下达郎负责，是理解尼亚加拉工作室分工的一张旁支作品。', niagara],
  ['onuki-mignonne', 'onuki', 'Mignonne', 'ミニヨン', 'Mignonne', 1978, groove, -43, -52, 'consensus',
    '《4:00 A.M.》由大贯妙子作词作曲、坂本龙一编曲，细野晴臣弹贝斯。全碟还收有濑尾一三编曲的作品，听两位编曲人的不同处理比用一个标签概括全碟更具体。', mignonne],
  ['ozaki-prismy', 'amii-ozaki', 'PRISMY', 'PRISMY', 'Prismy', 1978, groove, 8, 19, 'consensus',
    '收录《あなたはショッキング・シャイン》和《テンプテーション》。艺人档案与环球唱片均记为 1978 年 11 月，原版发行日的记载有出入。', amii],
  ['bread-late-late-summer', 'bread-and-butter', 'Late Late Summer', 'Late Late Summer', 'Late Late Summer', 1979, coast, -34, 80, 'consensus',
    '以《あの頃のまま》开场。《渚に行こう》和《サマー・ブルー》把海滨与夏日写入歌名，是听这组兄弟和声与湘南海岸形象的入口。', bread],
  ['bread-monday-morning', 'bread-and-butter', 'Monday Morning', 'MONDAY MORNING', 'Monday Morning', 1980, coast, -30, 54, 'consensus',
    '收有同名曲和《クルージング・オン》。把这一张和前作《Late Late Summer》并排听，可以从沙滩意象转向巡游的节奏。', bread],
  ['onuki-romantique', 'onuki', 'Romantique', 'ロマンティーク', 'Romantique', 1980, pop, 9, -21, 'debatable',
    '《雨の夜明け》由坂本龙一编曲，使用 Rhodes 电钢琴和 Prophet 合成器。《ふたり》则由加藤和彦编曲，这张唱片可以循两套编曲班底来听。', romantique],
  ['onuki-cliche', 'onuki', 'Cliché', 'クリシェ', 'Cliché', 1982, groove, -21, -29, 'debatable',
    '《色彩都市》由坂本龙一编曲并演奏键盘与鼓。专辑前四首由坂本编曲，后六首转交 Jean Musy，曲序让两种声音可以直接对听。', cliche],
  ['yuming-love-wars', 'arai-yumi', 'Love Wars', 'LOVE WARS', 'Love Wars', 1989, pop, 31, -6, 'debatable',
    '松任谷由实以婚后姓名发表的专辑，收有《WANDERERS》，以《ANNIVERSARY》作结。从七十年代新音乐延伸到八十年代末主流唱片，这是跨时期的对照。', 'https://yuming.co.jp/discography/album/original21/'],
  ['original-love-love-love', 'original-love', 'LOVE! LOVE! & LOVE!', 'LOVE! LOVE! & LOVE!', 'Love! Love! & Love!', 1991, indie, -41, -22, 'debatable',
    '原版分为两部分、两张唱片。《BODY FRESHER》和《BLUE TALK》的词曲均署田岛贵男。这里用它观察后来被称为涩谷系的乐手在九十年代初的写作。', originalLove],
  ['kirinji-paper-drivers', 'kirinji', 'Paper Driver’s Music', 'ペイパードライヴァーズミュージック', 'Paper Driver’s Music', 1998, indie, -6, -5, 'debatable',
    '堀込兄弟的首张专辑以《双子座グラフィティ》开场。官网把初版与后来加入的器乐版分开，可从原版曲序进入九十年代末的双人唱作。', 'https://www.kirinji-official.com/musics/10324'],
  ['kirinji-4745', 'kirinji', '47′45″', '47’45”', '47’45”', 1999, indie, -18, -12, 'debatable',
    '《牡牛座ラプソディ》收在 1999 年的第二张专辑。后来版本另附器乐版，两版可对听歌声与伴奏各自承担的旋律。', 'https://www.kirinji-official.com/musics/10325'],
  ['kirinji-three', 'kirinji', '3', '3', '3', 2000, indie, -19, -40, 'debatable',
    '《エイリアンズ》和《アルカディア》都收入这张第三作。可从前者的夜间叙事，比较九十年代末这支组合与早期都市题材歌曲的写法。', 'https://www.kirinji-official.com/musics/10326'],
  ['ryusenkei-city-music', 'ryusenkei', 'City Music', 'シティ・ミュージック', 'City Music', 2003, groove, -35, -18, 'consensus',
    '流线形以泷口、押塚岳大和林有三三人阵容发行的迷你专辑，客席歌手为佐野智美。官网把这一时期和 2006 年开始的泷口个人企划分开记载。', ryusenkei],
  ['lamp-for-lovers', 'lamp', '致恋人', '恋人へ', 'For Lovers', 2004, indie, -22, -12, 'debatable',
    'Lamp 的第二张专辑，收有《最終列車は25時》和《雨のメッセージ》。从末班车和雨声的叙事，可听到较早都市题材怎样出现在新世纪的小型乐队作品里。', 'https://botanicalhouse.bandcamp.com/album/for-lovers-2004'],
  ['lamp-dream', 'lamp', '梦', 'ゆめ', 'Yume', 2014, indie, -25, -8, 'debatable',
    '《A都市の秋》和《さち子》收在这张专辑。乐队官网的作品说明同时谈到 City Pop、巴西音乐和声部写作，这几种听法都能在唱片里找到参照。', lampDream],
  ['yogee-paraiso', 'yogee-new-waves', 'PARAISO', 'PARAISO', 'Paraiso', 2014, indie, -24, 43, 'consensus',
    'Yogee New Waves 的首张专辑。同名唱片也见于细野晴臣的目录，此处主艺人与首发年为 Yogee New Waves、2014。', yogee],
  ['yogee-waves', 'yogee-new-waves', 'Waves', 'WAVES', 'Waves', 2017, indie, -36, 41, 'consensus',
    '《C.A.M.P.》在首张专辑采用自弹自唱版本，这里改为乐队编曲。发行说明也明确提到七八十年代 City Pop 和九十年代涩谷系两条参照。', waves],
  ['ryusenkei-illusions', 'ryusenkei', 'Illusions', 'イリュージョン', 'Illusions', 2024, groove, -33, -22, 'consensus',
    '正式主唱 Sincere 加入后，组合改用拉丁字母 RYUSENKEI 署名，在 Alfa Music 发行新专辑。可从先行曲《スーパー・ジェネレイション》听这套阵容。', illusions],
];

// 目录索引也接受艺人异名及已在发行资料中核对的曲名。
const searchNames: Record<string, string[]> = {
  'amii-ozaki': ['Ami Ozaki', '尾崎亞美'],
  lamp: ['ランプ'],
  'yogee-new-waves': ['ヨギー・ニュー・ウェーブス'],
  'bread-barbecue': ['ピンク・シャドウ', 'Pink Shadow'],
  'onuki-grey-skies': ['One’s Love', "One's Love", '愛は幻'],
  'ozaki-shady': ['冥想', '私は何色'],
  'ozaki-mind-drops': ['太陽のひとりごと', 'うわさの男'],
  'niagara-calendar-78': ['Niagara Calendar', 'Blue Valentine’s Day', "Blue Valentine's Day"],
  'onuki-mignonne': ['4:00 A.M.', '4:00 AM', '海と少年'],
  'ozaki-prismy': ['あなたはショッキング・シャイン', 'テンプテーション'],
  'bread-late-late-summer': ['あの頃のまま', 'サマー・ブルー', 'Summer Blue'],
  'bread-monday-morning': ['クルージング・オン'],
  'onuki-romantique': ['雨の夜明け', 'ふたり'],
  'onuki-cliche': ['Cliche', '色彩都市'],
  'yuming-love-wars': ['WANDERERS', 'ANNIVERSARY'],
  'original-love-love-love': ['BODY FRESHER', 'BLUE TALK'],
  'kirinji-paper-drivers': ["Paper Driver's Music", '双子座グラフィティ'],
  'kirinji-4745': ['牡牛座ラプソディ', '4745'],
  'kirinji-three': ['エイリアンズ', 'Aliens', 'アルカディア'],
  'lamp-for-lovers': ['最終列車は25時', '雨のメッセージ', 'Rainy Tapestry'],
  'lamp-dream': ['Dream', 'A都市の秋', 'さち子', 'Sachiko'],
  'yogee-paraiso': ['C.A.M.P.'],
  'yogee-waves': ['C.A.M.P.', 'Ride on Wave', 'Fantasic Show'],
  'ryusenkei-illusions': ['スーパー・ジェネレイション', 'Super Generation'],
};

const people: AtlasNode[] = artistRows.map(([id, zh, ja, en, year, branch, x, y, confidence, note, source]) => ({
  id, kind: 'artist', zh, ja, en, aliases: searchNames[id] ?? [], year, branch, x, y, confidence, musicology_note: note, source,
}));

const releases: AtlasNode[] = albums.map(([id, , zh, ja, en, year, branch, x, y, confidence, note, source]) => ({
  id, kind: 'album', zh, ja, en, aliases: searchNames[id] ?? [], year, branch, x, y, confidence, musicology_note: note, source,
  commercial: 'unknown', revival: 'unknown', market_note: '现有发行资料可核对版本与署名，缺少可比的首发市场与后世传播数据。',
}));

export const eraNodes: AtlasNode[] = [...people, ...releases];

type Relation = readonly [
  from: string, to: string, role: Role, year: number, weight: number, confidence: Confidence, note: string, source: string,
];

const relations: Relation[] = [
  ['onuki', 'onuki-grey-skies', 'arrangement', 1976, .97, 'verified', '《One’s Love》的编曲栏同时列有大贯妙子和细野晴臣。', grey],
  ['hosono', 'onuki-grey-skies', 'arrangement', 1976, .97, 'verified', '在《One’s Love》与大贯妙子共同署名编曲。', grey],
  ['suzuki', 'onuki-grey-skies', 'guitar', 1976, .96, 'verified', '《One’s Love》的原声与电吉他都署名铃木茂。', grey],
  ['tatsuro', 'onuki-grey-skies', 'arrangement', 1976, .97, 'verified', '《愛は幻》的节奏编配署名山下达郎，人声编配则由大贯妙子负责。', grey],
  ['tatsuro', 'niagara-calendar-78', 'arrangement', 1977, .96, 'verified', '《Blue Valentine’s Day》的弦乐编配由山下达郎负责，总编曲署名大泷咏一。', niagara],
  ['sakamoto', 'onuki-mignonne', 'arrangement', 1978, .98, 'verified', '《4:00 A.M.》的编曲与键盘演奏均署名坂本龙一。', mignonne],
  ['hosono', 'onuki-mignonne', 'bass', 1978, .98, 'verified', '《4:00 A.M.》的贝斯手是细野晴臣。', mignonne],
  ['onuki', 'onuki-mignonne', 'composition', 1978, .98, 'verified', '《4:00 A.M.》的词、曲均由大贯妙子创作。', mignonne],
  ['sakamoto', 'onuki-romantique', 'arrangement', 1980, .98, 'verified', '《雨の夜明け》的编曲署名坂本龙一，演奏栏也列有他的电钢琴和合成器。', romantique],
  ['sakamoto', 'onuki-cliche', 'arrangement', 1982, .98, 'verified', '坂本龙一为《色彩都市》编曲。Jean Musy 的署名见于专辑的后半段。', cliche],
  ['sakamoto', 'onuki-cliche', 'drums', 1982, .97, 'verified', '《色彩都市》演奏表列坂本龙一担任键盘和鼓。', cliche],
  ['tajima', 'original-love-love-love', 'composition', 1991, .98, 'verified', '《BODY FRESHER》《BLUE TALK》的词曲栏均列田岛贵男。', originalLove],
  ['g-new', 'amii-ozaki', 'style', 1976, .65, 'debatable', '把《SHADY》放在创作歌手的七十年代新音乐脉络中对听。依据是本人及厂牌留存的早期个人作品目录，归类属于编辑判断。', amiiLabel],
  ['g-city', 'lamp-dream', 'style', 2014, .68, 'debatable', '官网配发的专辑评介同时谈到都市流行、巴西音乐和多声部流行。这里保留其中的都市流行参照。', lampDream],
  ['g-city', 'yogee-waves', 'influence', 2017, .82, 'consensus', '专辑发行说明将七八十年代的日本 City Pop 列为乐队消化的音乐传统。', waves],
  ['g-shibuya', 'yogee-waves', 'influence', 2017, .77, 'consensus', '同一份发行说明也点名九十年代涩谷系，和 City Pop 是两条历史参照。', waves],
  ['sincere-ryusenkei', 'ryusenkei', 'member', 2024, .99, 'verified', '索尼公告说明 Sincere 于 2024 年成为 RYUSENKEI 正式主唱，此前团体各张作品另邀歌手合作。', illusions],
];

export const eraEdges: Edge[] = [
  ...albums.map(([to, from, title, , , year, , , , , , source]): Edge => ({
    from, to, role: 'artist', year, weight: 1, confidence: 'verified',
    musicology_note: '原版《' + title + '》的主艺人署名和发行年见所引唱片档案。', source,
  })),
  ...relations.map(([from, to, role, year, weight, confidence, note, source]): Edge => ({
    from, to, role, year, weight, confidence, musicology_note: note, source,
  })),
];
