import type {AtlasNode, Edge, RevivalBasis, Role} from './model';
import {albumTitleFromFields} from '../titles';

const sources = {
  vap: 'https://www.vap.co.jp/momoko_subscription/',
  momokoInterview: 'https://spotifynewsroom.jp/2023-10-20/masterpiece-2/',
  oceanReissue: 'https://shop.analogbar.ch/en/products/momoko-kikuchi-ocean-side',
  adventureCredits: 'https://musicbrainz.org/release/0ea38fc4-91b1-4b4b-af85-905c8fea55a8',
  adventureReissue: 'https://static1.squarespace.com/static/5b56482b1aef1dc1c22c251a/t/5e73d5f6474aba7e49230296/1584649743932/Book%2B7_web.pdf#page=22',
  ramu: 'https://record-day.jp/item/hrlp374/',
  meiko: 'https://artist.cdjournal.com/a/nakahara-meiko/122066',
  fridayMagic: 'https://www.universal-music.co.jp/p/upjy-9226/',
  fantasyCredits: 'https://www.uta-net.com/song/342077/',
  lotos: 'https://www.universal-music.co.jp/p/upcy-40030/',
  kiwiCredits: 'https://www.uta-net.com/song/1546/',
  mari: 'https://www.jvcmusic.co.jp/-/Profile/A000283.html',
  rose: 'https://www.jvcmusic.co.jp/-/Discography/A000283/VIZL-1648.html',
  roseCredits: 'https://www.kinokuniya.co.jp/f/dsg-10-4988002792696',
  blanche: 'https://www.jvcmusic.co.jp/-/Discography/A000283/VIZL-1649.html'
};
const pop = '歌谣与主流', urban = '都会与律动', coast = '海岸与度假';

const artists: AtlasNode[] = [
  {id:'momoko-kikuchi', zh:'菊池桃子', ja:'菊池桃子', en:'Momoko Kikuchi', aliases:['Kikuchi Momoko','きくちももこ'],
    kind:'artist', year:1984, branch:pop, x:-12, y:12, confidence:'consensus', source:sources.momokoInterview,
    musicology_note:'1984 年以《青春のいじわる》出道。林哲司写给她的旋律既有海滨的开阔，也有《Mystical Composer》里醒目的贝斯线。她轻声咬字，在快慢节拍中都留出空隙。'},
  {id:'ra-mu', zh:'拉穆', ja:'ラ・ムー', en:'RA MU', aliases:['RAMU','ラ・ムー','Ra Mu','ラ ムー'],
    kind:'artist', year:1988, branch:urban, x:-58, y:-53, confidence:'consensus', source:sources.ramu,
    musicology_note:'菊池桃子担任主唱，键盘手松浦义和带来融合乐队 PRISM 的演奏经历。两位伴唱与乐队的放克拍点扩展了她独唱时的人声层次。'},
  {id:'meiko-nakahara', zh:'中原芽衣子', ja:'中原めいこ', en:'Meiko Nakahara', aliases:['小原明子','Nakahara Meiko','なかはらめいこ'],
    kind:'artist', year:1982, branch:urban, x:-39, y:18, confidence:'consensus', source:sources.meiko,
    musicology_note:'1982 年以《今夜だけDANCE DANCE DANCE》出道。她为舞曲写旋律，又在《LOTOS》中把拉丁节拍和夏日意象带入电视广告歌曲。'},
  {id:'mari-iijima', zh:'饭岛真理', ja:'飯島真理', en:'Mari Iijima', aliases:['飯島真理','Iijima Mari','いいじままり'],
    kind:'artist', year:1983, branch:pop, x:7, y:10, confidence:'consensus', source:sources.mari,
    musicology_note:'1982 年为动画《超时空要塞》中的林明美配音，1983 年以自己写歌的唱片歌手身份推出《ロゼ》。小幅起落的唱腔在坂本龙一和吉田美奈子的两种编制中呈现不同色泽。'}
];

type Disc = {
  id:string; artist:string; year:number; zh:string; ja:string; en:string; aliases:string[];
  branch:string; x:number; y:number; source:string; note:string; marketNote:string;
  revivalBasis?:RevivalBasis; marketSource?:string;
};
const albums: Disc[] = [
  {id:'ocean-side', artist:'momoko-kikuchi', year:1984, zh:'海边', ja:'OCEAN SIDE', en:'Ocean Side',
    aliases:['オーシャン・サイド','Blind Curve','ブラインド・カーヴ','Summer Eyes'], branch:coast, x:-33, y:48,
    source:sources.vap, note:'首张专辑用同名曲展开海滨场景，第三首《Blind Curve》把轻柔人声贴在轮转的节拍上。明亮的外景和带阴影的律动出现在同一面黑胶。',
    revivalBasis:'reissue', marketSource:sources.oceanReissue, marketNote:'2025 年日内瓦厂牌 WRWTFWW 正式再版整张专辑黑胶。首发期销量及海外再版销量待核。'},
  {id:'kikuchi-adventure', artist:'momoko-kikuchi', year:1986, zh:'冒险', ja:'ADVENTURE', en:'Adventure',
    aliases:['アドベンチャー','Mystical Composer','Night Cruising','Overture'], branch:urban, x:-48, y:-28,
    source:sources.momokoInterview, note:'第三张专辑从序曲驶入《Night Cruising》。《Mystical Composer》里反复出现的贝斯线比唱腔更锋利，带着这张海蓝色封套唱片转进夜路。',
    revivalBasis:'reissue', marketSource:sources.adventureReissue, marketNote:'2020 年 Ship to Shore 与 Light in the Attic 的北美发行目录列出整张专辑的 CD 与黑胶再版。首发销量和再版销量待核。'},
  {id:'ra-mu-thanks-giving', artist:'ra-mu', year:1988, zh:'感恩', ja:'Thanks Giving', en:'Thanks Giving',
    aliases:['THANKS GIVING','Rainy Night Lady','少年は天使を殺す','Tokyo野蛮人','TOKYO野蛮人'], branch:urban, x:-70, y:-64,
    source:sources.ramu, note:'RA MU 唯一的专辑。《少年は天使を殺す》用清晰的电子拍点托住主唱，《Tokyo野蛮人》转向午夜布吉。两位伴唱的应答让歌声变成乐队音响的一部分。',
    marketSource:sources.ramu, marketNote:'HMV 的 2025 年日本黑胶再版说明提及海内外重新评价。初版商绩和海外整张专辑的传播规模仍待核。'},
  {id:'nakahara-friday-magic', artist:'meiko-nakahara', year:1982, zh:'两点前的灰姑娘', ja:'2時までのシンデレラ -FRIDAY MAGIC-', en:'Friday Magic',
    aliases:['２時までのシンデレラ','Friday Magic','FANTASY','ジゴロ','Go away'], branch:urban, x:-48, y:-35,
    source:sources.fridayMagic, note:'A 面由《FANTASY》开场，B 面从《FRIDAY MAGIC》起步。旋律在舞池节奏上拉出长线，临近两点的最后一曲把周五深夜收回到一人的时间。',
    marketSource:sources.fridayMagic, marketNote:'环球再版说明明确提及《FANTASY》《FRIDAY MAGIC》在海外受欢迎。整张专辑的海外规模及日本首发商绩仍待核。'},
  {id:'nakahara-lotos', artist:'meiko-nakahara', year:1984, zh:'莲之果实', ja:'LOTOS -ロートスの果実-', en:'Lotos',
    aliases:['ロートスの果実','Lotos no Kajitsu','魔法のカーペット','君たちキウイ・パパイア・マンゴーだね。'], branch:coast, x:-40, y:61,
    source:sources.lotos, note:'《魔法のカーペット》开场，《君たちキウイ・パパイア・マンゴーだね。》在唱片后半用切分和水果意象点亮夏天。慢歌《メランコリー TEA TIME》给人声留出另一种速度。',
    marketSource:sources.lotos, marketNote:'环球记录《君たちキウイ・パパイア・マンゴーだね。》获化妆品广告采用并成为热门单曲。首发专辑销量与后世海外规模待核。'},
  {id:'iijima-rose', artist:'mari-iijima', year:1983, zh:'玫瑰色', ja:'ロゼ', en:'Rosé',
    aliases:['Rose','ROSÉ','Blueberry Jam','ガラスのこびん','ひまわり'], branch:pop, x:-6, y:48,
    source:sources.rose, note:'坂本龙一制作的首张专辑以《Blueberry Jam》开篇。饭岛写出的短小旋律在键盘与节奏组间轻巧跳转，《ひまわり》又让人声慢下来。',
    marketSource:sources.rose, marketNote:'Victor 可核对日本初版和 2019 年豪华版。首发期商绩、海外整张唱片传播规模待核。'},
  {id:'iijima-blanche', artist:'mari-iijima', year:1984, zh:'白色', ja:'blanche', en:'blanche',
    aliases:['ブランシュ','Marcy Deerfield','シグナル','Signal','天使の絵の具','Tenshi no Enogu'], branch:pop, x:-23, y:-20,
    source:sources.blanche, note:'第二张专辑换由吉田美奈子制作。开场《Marcy Deerfield》之后是《シグナル》，轻声唱句经过更深的和声阴影。《天使の絵の具》位在原专辑第五首。',
    marketSource:sources.blanche, marketNote:'Victor 列明原专辑与再版附加的演唱会录音。原专辑在日本首发期的商绩、当代海外专辑受众规模待核。'}
];

export const idolNodes: AtlasNode[] = [...artists, ...albums.map((disc):AtlasNode => ({
  id:disc.id, kind:'album', zh:disc.zh, ja:disc.ja, en:disc.en, year:disc.year, aliases:disc.aliases,
  branch:disc.branch, x:disc.x, y:disc.y, source:disc.source, confidence:'consensus', musicology_note:disc.note,
  commercial:'unknown', revival:'unknown', revival_basis:disc.revivalBasis, market_note:disc.marketNote, market_source:disc.marketSource
}))];

type Credit = [from:string, to:string, role:Role, year:number, note:string, source:string];
const credits: Credit[] = [
  ['momoko-kikuchi','ra-mu','member',1988,'VAP 将 RA MU 列为一支摇滚乐队，菊池桃子在其中担任主唱。',sources.vap],
  ['hayashi','ocean-side','composition',1984,'正式再版资料署名林哲司作曲，包括 A 面第三曲《Blind Curve》。',sources.oceanReissue],
  ['hayashi','ocean-side','arrangement',1984,'正式再版资料署名林哲司编曲，《Blind Curve》在原版 A 面第三轨。',sources.oceanReissue],
  ['hayashi','kikuchi-adventure','composition',1986,'原录音档案把第九曲《Mystical Composer》的作曲署名给林哲司。',sources.adventureCredits],
  ['hayashi','kikuchi-adventure','arrangement',1986,'《Mystical Composer》的编曲与作曲署名均为林哲司。',sources.adventureCredits],
  ['meiko-nakahara','nakahara-friday-magic','lyrics',1982,'开场曲《FANTASY》由中原芽衣子填词。',sources.fantasyCredits],
  ['meiko-nakahara','nakahara-friday-magic','composition',1982,'中原芽衣子为开场曲《FANTASY》谱曲。',sources.fantasyCredits],
  ['meiko-nakahara','nakahara-lotos','composition',1984,'《君たちキウイ・パパイア・マンゴーだね。》由中原芽衣子谱曲。',sources.kiwiCredits],
  ['meiko-nakahara','nakahara-lotos','lyrics',1984,'《君たちキウイ・パパイア・マンゴーだね。》的歌词由中原芽衣子与森雪之丞合写。',sources.kiwiCredits],
  ['sakamoto','iijima-rose','production',1983,'Victor 记录坂本龙一担任饭岛真理首张专辑的制作人。',sources.rose],
  ['sakamoto','iijima-rose','arrangement',1983,'首曲《Blueberry Jam》署名坂本龙一编曲。',sources.roseCredits],
  ['mari-iijima','iijima-rose','composition',1983,'《Blueberry Jam》《まりン》在逐曲发行资料中均署名饭岛真理作曲。',sources.roseCredits],
  ['mari-iijima','iijima-rose','lyrics',1983,'《Blueberry Jam》《まりン》在逐曲发行资料中均署名饭岛真理作词。',sources.roseCredits],
  ['yoshida-minako','iijima-blanche','production',1984,'Victor 将饭岛真理第二张专辑的制作署名给吉田美奈子。',sources.blanche]
];

export const idolEdges: Edge[] = [
  ...albums.map((disc):Edge => ({from:disc.artist, to:disc.id, role:'artist', year:disc.year, weight:1,
    confidence:'verified', source:disc.source, musicology_note:`《${albumTitleFromFields(disc.ja, disc.en)}》的主艺人署名，年份采用日本初版。`})),
  ...credits.map(([from,to,role,year,note,source]):Edge => ({from,to,role,year,weight:.97,
    confidence:'verified', musicology_note:note, source})),
  {from:'g-city',to:'meiko-nakahara',role:'style',year:1984,weight:.81,confidence:'consensus',source:sources.lotos,
    musicology_note:'环球将《LOTOS》置于八十年代城市流行的唱作脉络。这里以拉丁节拍与日语歌谣旋律的交汇为风格参照。'}
];
