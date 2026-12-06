import {missingMarketNote} from './model';
import type {AtlasNode, Confidence, Edge, Role} from './model';
import {albumTitleFromFields} from '../titles';

// The dates refer to original Japanese albums. English renderings and Chinese
// glosses supplement official titles. Coordinates describe the cited material.
const archive = {
  yoshida: 'https://www.kiokunokiroku.jp/artist/000162',
  twilight: 'https://prtimes.jp/main/html/rd/p/000000560.000020808.html',
  monochrome: 'https://www.110107.com/s/oto/discography/MHCL-413?ima=1417',
  alfa: 'https://www.110107.com/s/oto/page/MINAKOYOSHIDA2018?ima=5515',
  ohashi: 'https://www.universal-music.co.jp/ohashi-junko/biography/',
  crystal: 'https://www.universal-music.co.jp/ohashi-junko/products/upcy-9789/',
  shalom: 'https://www.kiokunokiroku.jp/artist/000536',
  yagami: 'https://www.sonymusic.co.jp/artist/JunkoYagami/profile/',
  fullMoon: 'https://www.kiokunokiroku.jp/artist/000132',
  epo: 'https://www.kiokunokiroku.jp/artist/000014',
  kokubu: 'https://www.110107.com/s/oto/page/kokubu_yurie?ima=0425',
  akimoto: 'https://www.jvcmusic.co.jp/-/Profile/A000886.html',
  transit: 'https://www.universal-music.co.jp/yasuha/products/upjy-9534/',
  rajie: 'https://www.110107.com/s/OTONANO/page/rajie',
  tohyama: 'https://columbia.jp/artist-info/tohyamahitomi/prof.html',
  next: 'https://tower.jp/item/4786529',
  robot: 'https://record-day.jp/item/hmja119/',
  soryo: 'https://stepsllc1218.com/tomokosoryo/STPR040.html',
  cityLights: 'https://www.110107.com/s/oto/discography/MHCL-30824?ima=2635',
  aboutTime: 'https://www.vividsound.co.jp/item.php?lid=4571346190794',
  shambara: 'https://citypop.onvinyl.jp/item/prot7125/'
};
const U = '都会与律动', P = '歌谣与主流', C = '海岸与度假', J = '融合与器乐';

type PersonRow = [
  id: string, zh: string, ja: string, en: string, year: number, branch: string,
  x: number, y: number, aliases: string[], note: string, source: string
];

const artists: PersonRow[] = [
  ['yasuha','泰叶','泰葉','Yasuha',1981,P,12,-35,['泰葉','海老名泰葉','Yasuha Ebina'],
    '首作的旋律全部出自本人。《Fly-day Chinatown》的利落切分与歌谣副歌结合，而《Remember Summertime》又把节奏放缓。',archive.transit],
  ['rajie','拉姬','ラジ','Rajie',1977,U,-47,-19,['ラジー','Raji','Rajie'],
    '她发表过《Heart to Heart》《Love Heart》，轻声唱过波萨风的作品，也和南佳孝对唱。后来作品里的放克、迪斯科律动更有夜间气息。',archive.rajie],
  ['hitomi-tohyama','当山瞳','当山ひとみ','Hitomi Tohyama',1981,U,-68,-55,['Penny','ペニー','Hitomi Toyama','當山瞳'],
    '首作以她的昵称 Penny 入题。《Next Door》和《Sexy Robot》以短促的节奏衬托舒展的人声，兼有美国舞曲、灵魂乐和日本流行的色彩。',archive.tohyama],
  ['tomoko-soryo','惣领智子','惣領智子','Tomoko Soryo',1976,U,-24,-38,['惣領智子','総領智子','Tomoko Sōryō','ソウリョウ トモコ'],
    '1976 年开启个人唱片活动。早期作品里亲切的木吉他声，到了第二张专辑换成电声、铜管和弦乐。',archive.soryo],
  ['minoya-central-station','美乃家中央车站','美乃家セントラル・ステイション','Minoya Central Station',1977,U,-60,-35,['Minoya Central Station','美乃家セントラルステーション','Minoya Central Station Band'],
    '乐团与大桥纯子共同署名《Rainbow》。舞台合奏把灵魂唱腔托在紧凑的节奏上；《沙浪梦》的旅行意象则把气氛推向白天。',archive.ohashi],
  ['shambara','香巴拉','シャンバラ','Shambara',1989,J,-60,-25,['SHAMBARA','シャンバラ','Shambala'],
    '秋元薰与国分友里惠的双主唱同原 Casiopea 乐手搭档。唱段间的器乐回应延伸了融合乐的合作网络，整张唱片仍以歌曲为中心。',archive.shambara]
];

type AlbumRow = [
  id: string, artist: string, year: number, zh: string, ja: string, en: string,
  branch: string, x: number, y: number, source: string, aliases: string[],
  note: string, confidence?: Confidence, market?: string
];

const albums: AlbumRow[] = [
  ['flapper','yoshida-minako',1976,'摩登女孩','FLAPPER','Flapper',U,-34,21,archive.yoshida,['フラッパー','夢で逢えたら','Yume de Aetara'],
    '《夢で逢えたら》用轻快叠唱包住梦里重逢的愿望，吉田自己的歌又把力道移回节奏。整盘在日语旋律与灵魂唱法之间摇摆。'],
  ['twilight-zone','yoshida-minako',1977,'暮色地带','TWILIGHT ZONE','Twilight Zone',U,-64,-57,archive.twilight,['トワイライト・ゾーン','恋は流星','Koi wa Ryuusei','Uptown'],
    '《恋は流星》的专辑长版给节奏组和人声留下展开空间；灵魂乐、爵士与福音式叠唱共同塑造黄昏街头的流动感。'],
  ['monochrome','yoshida-minako',1980,'单色','モノクローム','Monochrome',U,-59,-64,archive.monochrome,['MONOCHROME','モノクローム'],
    '第一次自己担任制作人，吉田将自己的歌声录成多层合唱。伴奏与嗓音之间保留空间，夜间感更多来自近距离聆听的质地。'],
  ['monsters-in-town','yoshida-minako',1981,'城里的怪物','MONSTERS IN TOWN','Monsters in Town',U,-77,-71,archive.alfa,['モンスター・イン・タウン','Town','Black Eye Lady','Monster Stomp'],
    '《Monster Stomp》把强拍与铜管推到台前，《Lovin’ You》把声部收回慢板；这里的都会感来自舞池律动与内向段落的并置。'],
  ['lightn-up','yoshida-minako',1982,'亮起来','LIGHT’N UP',"Light'n Up",U,-78,-38,archive.alfa,["LIGHT'N UP",'ライトゥン・アップ','頬に夜の灯','Morning Prayer'],
    '主打曲以铜管与切分制造推力，《頬に夜の灯》让节奏和声放慢。两首都带有美式灵魂乐的色彩，明暗气氛各异。'],
  ['crystal-city','junko-ohashi',1977,'水晶都市','CRYSTAL CITY','Crystal City',U,-53,-43,archive.crystal,['クリスタル・シティー','夜のハイウェイ','Funky Little Queenie'],
    '《Funky Little Queenie》强调乐队的切分推力，《夜のハイウェイ》转入夜车场景；大桥饱满的唱法与合奏一样占据前景。'],
  ['shalom','junko-ohashi',1978,'沙浪梦','沙浪夢 SHALOM','Shalom',C,-53,54,archive.shalom,['沙浪夢','Soul Train まっしぐら','サンバ・デ・カランコ','Spanish Wind'],
    '从《Soul Train まっしぐら》行进到桑巴、季节风与远航的想象，在旅途的开放空间里听见美乃家乐队的灵魂律动。'],
  ['yagami-full-moon','junko-yagami',1983,'满月','FULL MOON','Full Moon',P,-17,-49,archive.fullMoon,['フル・ムーン','黄昏のBAY CITY','Tasogare no Bay City'],
    '《黄昏のBAY CITY》让抬高的副歌穿过街灯和港湾意象；舞曲式推进和歌谣式叙述共存，黄昏比深夜酒廊更贴近此处的听感。'],
  ['yagami-communication','junko-yagami',1985,'电波交流','COMMUNICATION','Communication',U,-57,-66,archive.yagami,['コミュニケーション','Communication','1985'],
    '标题曲将八神的宽音域放在合成器与反复舞步之上，较早期抒情作品更靠近夜间舞曲。另行发行的 extended club mix 是单曲版本。'],
  ['epo-down-town','epo',1980,'闹市','DOWN TOWN','Down Town',U,-37,47,archive.epo,['ダウンタウン','Down Town','水平線追いかけて','約束は雨の中'],
    '开场翻唱 Sugar Babe 的《Down Town》，活泼切分与日语合唱延伸周末出门的想象。随后数首本人创作把镜头转向咖啡与日常约会。'],
  ['epo-goodies','epo',1980,'好东西','GOODIES','Goodies',U,-45,56,archive.epo,['グッディーズ','Park Ave. 1981','雨のケンネル通り','ドライブ・ソング'],
    '《Park Ave.1981》《ドライブ・ソング》的街角与车窗意象串起明亮的节奏，山下达郎与 Harold Wheeler 的编曲在不同曲目各自展开。'],
  ['vitamin-epo','epo',1983,'维他命 E·P·O','VITAMIN E・P・O','Vitamin E・P・O',P,-14,66,archive.epo,['VITAMIN EPO','う・ふ・ふ・ふ','土曜の夜はパラダイス','U Fu Fu Fu'],
    '《う・ふ・ふ・ふ》的春日发声和轻快拍点把场景拉向明亮街道，同盘还有周末夜的舞曲。坐标着重主打旋律的歌谣亲和力。'],
  ['relief-72-hours','yuri-kokubu',1983,'七十二小时的喘息','Relief 72 hours','Relief 72 Hours',U,-61,-50,archive.kokubu,['リリーフ72アワーズ','とばしてTaxi Man','Just a Joke','スノッブな夜へ'],
    '快跑的出租车、夜生活和柔和情歌铺在以乐手合奏为主的律动上。林哲司的流畅旋律与国分有力的句尾让这张首作兼具歌谣可唱性。'],
  ['kokubu-steps','yuri-kokubu',1987,'步伐','STEPS','Steps',U,-65,-58,archive.kokubu,['ステップス','I Wanna Be with You','In Your Eyes'],
    '与首作的现场乐手编制相较，本作采用合成器和程序化节奏。《I Wanna Be with You》的中速律动与慢板《In Your Eyes》展现两种夜听密度。'],
  ['cologne','kaoru-akimoto',1986,'古龙水','Cologne','Cologne',U,-60,-70,archive.akimoto,['コロン','Dress Down','ドレス・ダウン'],
    '《Dress Down》的反复音型和人声停顿营造夜间舞池的姿态。秋元为整盘填词，节奏化的歌唱与文字叙述同样重要。', 'consensus',
    'Victor 记载《Dress Down》在美、墨、英等地的 Spotify 收听增长，统计对象是单曲。专辑首发销量及跨平台受众量级均未核定。'],
  ['yasuha-transit','yasuha',1981,'中转','TRANSIT','Transit',P,-22,-34,archive.transit,['トランジット','Fly-day Chinatown','Flyday Chinatown','フライディ・チャイナタウン','Friday Chinatown'],
    '同名艺人的作曲把《Fly-day Chinatown》的利落副歌、《Bye-Bye Lover》的舞池拍点和慢板分置在一张唱片内。夜间位置以首支单曲为重心。','consensus',
    '环球的复刻说明记录洛杉矶听众合唱首支单曲《Fly-day Chinatown》；这类线下报道不能换算当年专辑销量或今天的全球播放量。'],
  ['rajie-heart-to-heart','rajie',1977,'心贴心','ハート・トゥ・ハート','Heart to Heart',U,-49,22,archive.rajie,['HEART to HEART','The Tokyo Taste','気分を出してもう一度'],
    '《The Tokyo Taste》的男女声对唱带出都会生活，《気分を出してもう一度》借用波萨律动。整体像午后相约，节奏分量比夜店感更轻。'],
  ['rajie-love-heart','rajie',1978,'爱之心','ラヴ・ハート','Love Heart',U,-60,-45,archive.rajie,['LOVE HEART','Cool Down','Just in the Rain','クール・ダウン'],
    '细野晴臣与后藤次利分担盘中贝斯，《Cool Down》的钢琴与柔软对唱穿过更靠近迪斯科的律动，适合与前作的波萨质地对读。'],
  ['rajie-quatre','rajie',1979,'四','キャトル','Quatre',U,-51,-14,archive.rajie,['QUATRE','キャトル','Rajie Quatre'],
    '高桥幸宏的鼓与坂本龙一的声音制作把艺人的轻声唱段放入细密的节奏和音色层。位置略偏暮色，重点是声部密度而非唱词地点。'],
  ['tohyama-next-door','hitomi-tohyama',1983,'隔壁','NEXT DOOR','Next Door',U,-68,-45,archive.next,['ネクスト・ドア','Love Competition','Our Lovely Days'],
    '以《Love Competition》的推进节拍和人声短句观察东京录音室如何吸收美国流行语汇。整盘有慢歌，坐标更偏向中速的都会律动。'],
  ['sexy-robot','hitomi-tohyama',1983,'性感机器人','SEXY ROBOT','Sexy Robot',U,-83,-71,archive.robot,['セクシィ・ロボット','Tuxedo Connection','Wanna Kiss','Lets Talk in Bed'],
    '标题曲和《Tuxedo Connection》的短促拍点、电子音色与有弹性的唱句让纽约舞曲感特别突出。机械律动仍给人声留出呼吸。'],
  ['soryo-city-lights','tomoko-soryo',1977,'月下城灯','City Lights by the Moonlight','City Lights by the Moonlight',U,-40,-73,archive.cityLights,['シティ・ライツ・バイ・ザ・ムーンライト','City Lights by the Moonlight','信号機','ウイスキー・ララバイ'],
    '信号灯、夜色与威士忌构成这张唱片的近景。惣领的克制音色在铜管、弦乐与电声之间穿行，把日语情绪放进都会编配。'],
  ['soryo-its-about-time','tomoko-soryo',1981,'时候到了','IT’S ABOUT TIME',"It's About Time",U,-51,-50,archive.aboutTime,["IT'S ABOUT TIME",'Penthouse Cocktail','惣領智子'],
    '这是惣领结束 Tinna 阶段后的个人录音。《Penthouse Cocktail》用留有空隙的人声勾勒室内场景。复刻盘附录的同年单曲独立于原版九曲。'],
  ['soryo-momentary','tomoko-soryo',1989,'片刻','モーメンタリー','Momentary',P,16,-12,archive.soryo,['MOMENTARY','モーメンタリー','翼'],
    '惣领重新以个人作者身份主导旋律，日本语歌词也多出自本人。与早期夜景名作并排，重心已从声响布景移向歌者自己的叙事。'],
  ['shambara-debut','shambara',1989,'香巴拉同名作','SHAMBARA','Shambara',J,-61,-28,archive.shambara,['シャンバラ','Solid Dance',"Can't Stop My Love",'恋の瞬間'],
    '国分友里惠、秋元薰的双主唱与融合乐出身的节奏组共存于《恋の瞬間》《Solid Dance》。把它归入融合泳道是观察人员流动的选择，歌曲仍有舞曲副歌。','debatable']
];

const people: AtlasNode[] = artists.map(([id,zh,ja,en,year,branch,x,y,aliases,note,source]) =>
  ({id,kind:'artist',zh,ja,en,year,branch,x,y,aliases,confidence:'consensus',musicology_note:note,source}));
const discs: AtlasNode[] = albums.map(([id,,year,zh,ja,en,branch,x,y,source,aliases,note,confidence='consensus',market=missingMarketNote]) =>
  ({id,kind:'album',zh,ja,en,year,branch,x,y,aliases,confidence,musicology_note:note,source,
    commercial:'unknown',revival:'unknown',market_note:market}));
export const womenNodes: AtlasNode[] = [...people, ...discs];

const primaries: Edge[] = albums.map(([id,artist,year,,ja,en,,,,source]) =>
  ({from:artist,to:id,role:'artist',year,weight:1,confidence:'verified',source,
    musicology_note:'原版专辑《'+albumTitleFromFields(ja,en)+'》的主艺人署名。'}));

type LinkRow = [from:string,to:string,role:Role,year:number,weight:number,note:string,source:string];
const links: LinkRow[] = [
  ['yoshida-minako','flapper','composition',1976,.91,'开篇《愛は彼方》的词曲由吉田美奈子完成。',archive.yoshida],
  ['ohtaki','flapper','composition',1976,.94,'大泷咏一为收录曲《夢で逢えたら》作曲并填词。',archive.yoshida],
  ['hosono','flapper','composition',1976,.88,'细野晴臣写《ラムはお好き?》的旋律，作词署名吉田美奈子。',archive.yoshida],
  ['tatsuro','flapper','composition',1976,.92,'山下达郎为《ラスト・ステップ》《永遠に》作曲。',archive.yoshida],
  ['yoshida-minako','flapper','lyrics',1976,.91,'《ラムはお好き?》《朝は君に》等曲的填词者为吉田美奈子。',archive.yoshida],
  ['tatsuro','twilight-zone','production',1977,.96,'Sony 的原版说明列明山下达郎与吉田美奈子共同制作。',archive.twilight],
  ['yoshida-minako','twilight-zone','production',1977,.96,'吉田参与整张唱片共同制作，另有全盘原创歌曲署名。',archive.twilight],
  ['yoshida-minako','twilight-zone','composition',1977,.98,'逐曲目录将序曲、《恋は流星》《UPTOWN》等九曲旋律署名吉田美奈子。',archive.yoshida],
  ['yoshida-minako','monochrome','production',1980,.98,'Sony 将此碟记为她的第一张自主制作专辑。',archive.monochrome],
  ['yoshida-minako','lightn-up','production',1982,.98,'再版说明明确列出吉田美奈子为原作制作人。',archive.alfa],
  ['minoya-central-station','crystal-city','artist',1977,1,'大桥纯子与美乃家共同署名，在《Rainbow》后再次以乐队形式录制。',archive.ohashi],
  ['minoya-central-station','shalom','artist',1978,1,'1978 年原版处于《Rainbow》至《Hot Life》的共同署名时期。',archive.ohashi],
  ['tatsuro','epo-down-town','composition',1980,.95,'A 面开场《DOWN TOWN》由山下达郎作曲，与 B 面串烧里的 Tony Hatch 同名作品分别署名。',archive.epo],
  ['ginji','epo-down-town','lyrics',1980,.95,'伊藤银次为首曲 Sugar Babe 版本《DOWN TOWN》填词。',archive.epo],
  ['hayashi','epo-down-town','arrangement',1980,.92,'首曲《DOWN TOWN》的编曲为林哲司和清水信之。',archive.epo],
  ['epo','epo-down-town','arrangement',1980,.89,'《珈琲タイム》的词、曲、编曲均归 EPO。',archive.epo],
  ['tatsuro','epo-goodies','arrangement',1980,.92,'《Goodies》标题曲署名 EPO 词曲，山下达郎编曲。',archive.epo],
  ['epo','vitamin-epo','composition',1983,.96,'《う・ふ・ふ・ふ》《土曜日の夜はパラダイス》均署名 EPO 作词作曲。',archive.epo],
  ['hayashi','relief-72-hours','production',1983,.98,'国分首张个人专辑由林哲司制作。',archive.kokubu],
  ['kaoru-akimoto','cologne','lyrics',1986,.98,'Victor 的艺人档案列明整张首作的歌词由秋元薰撰写。',archive.akimoto],
  ['yasuha','yasuha-transit','composition',1981,.98,'环球记录泰叶负责原盘全十曲的作曲。',archive.transit],
  ['takahashi','rajie-heart-to-heart','production',1977,.95,'Rajie 首张个人唱片的制作由高桥幸宏与后藤次利担任。',archive.rajie],
  ['takahashi','rajie-love-heart','production',1978,.93,'高桥幸宏继续参与第二张个人唱片的制作、演奏与歌曲创作。',archive.rajie],
  ['hosono','rajie-love-heart','bass',1978,.92,'Sony 记述细野晴臣与后藤次利分担贝斯，未给全部曲目逐曲归属。',archive.rajie],
  ['takahashi','rajie-quatre','production',1979,.95,'高桥幸宏担任第三作制作，并录制鼓组。',archive.rajie],
  ['takahashi','rajie-quatre','drums',1979,.94,'第三作再版明确列出高桥幸宏的鼓演奏。',archive.rajie],
  ['sakamoto','rajie-quatre','production',1979,.95,'坂本龙一的署名为声音制作，与高桥幸宏的制作角色并列。',archive.rajie],
  ['tomoko-soryo','soryo-momentary','composition',1989,.95,'STEPS 的回顾记惣领智子为本盘九首曲目作曲。',archive.soryo],
  ['tomoko-soryo','soryo-momentary','lyrics',1989,.93,'惣领智子为这张唱片的日语歌曲作词。',archive.soryo],
  ['kaoru-akimoto','shambara','member',1989,.98,'秋元薰与国分友里惠作为该团双主唱录制首作。',archive.shambara],
  ['yuri-kokubu','shambara','member',1989,.98,'国分友里惠与秋元薰为 1989 年发行团体首作的两位歌手。',archive.shambara],
  ['sakurai','shambara','member',1989,.98,'樱井哲夫与神保彰组团，将 Casiopea 的乐手协作延伸到双主唱歌曲。',archive.shambara]
];
export const womenEdges: Edge[] = [
  ...primaries,
  ...links.map(([from,to,role,year,weight,note,source]):Edge =>
    ({from,to,role,year,weight,confidence:'verified',musicology_note:note,source}))
];
