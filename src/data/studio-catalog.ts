import {missingMarketNote} from './model';
import type {AtlasNode, Confidence, Edge, Role} from './model';
import {albumTitleFromFields} from '../titles';

const archive = {
  sato: 'https://www.kiokunokiroku.jp/artist/000057',
  awakening: 'https://www.110107.com/s/oto/discography/MHJ7-3',
  satoInterview: 'https://www.synthhistory.com/post/hiroshi-sato-interview-conducted-by-p-thugg-of-chromeo',
  ohmura: 'https://www.kiokunokiroku.jp/artist/000492',
  spring: 'https://www.kiokunokiroku.jp/artist/000492/archive/008369',
  suzuki: 'https://www.kiokunokiroku.jp/artist/000179',
  lagoon: 'https://www.kiokunokiroku.jp/artist/000179/archive/002414',
  matsuoka: 'https://ant-inc.com/naoyamatsuoka/discography/',
  fujimaruBio: 'https://www.yoshinofujimaru-project.com/fujimaru-yoshino',
  fujimal: 'https://wmg.jp/wmjda/discography/26904',
  abs: 'https://en.abs-5.com/discography',
  shogun: 'https://www.kiokunokiroku.jp/artist/000064/archive/002795',
  murata1: 'https://wmg.jp/murata-kazuhito/discography/3757',
  murata2: 'https://wmg.jp/murata-kazuhito/discography/3758',
  minamiBio: 'https://minamiyoshitaka.com/biography/index.html',
  minami3: 'https://www.minamiyoshitaka.com/discography/cd03/',
  minami5: 'https://www.minamiyoshitaka.com/discography/cd05/index.html',
  inagaki: 'https://www.kiokunokiroku.jp/artist/000202',
  piper: 'https://www.piper-1980.com/discography',
  piperNotes: 'https://stepsllc1218.com/piper/STPR038.html',
  jolly: 'https://www.universal-music.co.jp/takanaka-masayoshi/products/upcy-9052/',
  seaside: 'https://www.110107.com/s/oto/page/cbs',
  arrangerAward: 'https://www.jacompa.or.jp/record/23.php',
  casiopea: 'https://www.casiopea.co.jp/cd/makeupcity.html',
  square: 'https://www.tsquare.jp/feature/history',
  watanabeBio: 'https://www.sadao.com/biography/',
  california: 'https://www.sadao.com/en/discography/036-california-shower-sadao-watanabe-2/'
};
const coast = '海岸与度假', city = '都会与律动', fusion = '融合与器乐', pop = '歌谣与主流';

type ArtistRow = [
  id:string, zh:string, ja:string, en:string, aliases:string[], year:number, branch:string,
  x:number, y:number, note:string, source:string
];
const artistRows: ArtistRow[] = [
  ['hiroshi-sato','佐藤博','佐藤博','Hiroshi Sato',['Satō Hiroshi','佐藤 博'],1976,city,-65,-25,
    '1976 年，佐藤发表个人首作《Super Market》。到《Awakening》，佐藤把电钢琴、合成器与可编程鼓组合起来，键盘手也能独自搭建歌曲的节奏。',archive.sato],
  ['kenji-omura','大村宪司','大村憲司','Kenji Ohmura',['Kenji Omura','Ōmura Kenji','大村憲司'],1977,fusion,-71,17,
    '早年在赤い鳥弹吉他，随后兼做录音室演奏和编曲，1977 年起活跃于佐藤博《TIME》等录音室名盘，1978 年发表个人唱片《Kenji Shock》，也曾为南佳孝编曲。',archive.ohmura],
  ['naoya-matsuoka','松冈直也','松岡直也','Naoya Matsuoka',['Matsuoka Naoya','松岡直也'],1977,fusion,-74,58,
    '松冈在 1977 年发表《Joyful Feet》。他的作品既有拉丁合奏，也有海边配乐，钢琴与键盘旋律常由康加鼓和天巴鼓托住。',archive.matsuoka],
  ['naoya-matsuoka-wesing','松冈直也与 Wesing','松岡直也＆ウィシング','Naoya Matsuoka & Wesing',['Wesing','Wishing','松岡直也＆ウィシング'],1979,fusion,-77,60,
    '松冈直也领衔 Wesing，于 1979 年发表《The Wind Whispers》。1982 年的精选《九月の風》仍以乐队署名，收录的旋律均由松冈创作。',archive.matsuoka],
  ['fujimaru-yoshino','芳野藤丸','芳野藤丸','Fujimaru Yoshino',['Yoshino Fujimal','Yoshino Fujimaru'],1975,city,-63,-12,
    '1975 年以藤丸乐队出道，随后带领 SHŌGUN，再与松下诚等人组成 AB’s。吉他的节奏切分穿过电视配乐、个人 AOR 唱片与双吉他乐队。',archive.fujimaruBio],
  ['shogun','SHŌGUN','SHŌGUN','SHŌGUN',['Shogun','ショーグン','将军乐队'],1979,city,-66,-14,
    '芳野藤丸回忆，乐队为 1979 年电视剧《俺たちは天使だ！》制作音乐时改用 SHOGUN 的团名，同年交出同名首作。',archive.fujimaruBio],
  ['abs','AB’s','AB’s','AB’s',["AB'S",'エイビーズ','A.B.S.'],1982,city,-72,-30,
    '芳野藤丸的年表把组团记在 1982 年。首张唱片由五人合作，芳野和松下诚同弹吉他、同唱歌，写曲任务也分散在团员之间。',archive.fujimaruBio],
  ['kazuhito-murata','村田和人','村田和人','Kazuhito Murata',['Murata Kazuhito','村田和人'],1982,coast,-45,69,
    '1982 年从 Moon Records 的《また明日》起步。《終らない夏》和第二作的《一本の音楽》都能听到他的高音与层叠和声。',archive.murata1],
  ['yoshitaka-minami','南佳孝','南佳孝','Yoshitaka Minami',['Minami Yoshitaka','南 佳孝'],1973,city,-35,-35,
    '1973 年以《摩天楼のヒロイン》出道。沙哑的人声与自己写的旋律是主线，同一批都市题材作品则可请坂本龙一、大村宪司等人分别编曲。',archive.minamiBio],
  ['junichi-inagaki','稻垣润一','稲垣潤一','Junichi Inagaki',["Jun'ichi Inagaki",'稻垣潤一','稲垣潤一'],1982,pop,18,-34,
    '从驻场打鼓、演唱转入唱片业，1982 年推出《雨のリグレット》。次年的《Shylights》收录他演唱的《ドラマティック・レイン》和《風のアフロディーテ》，两首分别由船山基纪和井上鉴编曲。',archive.inagaki],
  ['akira-inoue','井上鉴','井上鑑','Akira Inoue',['井上鑑','Inoue Akira','井上鉴'],1980,city,-51,-24,
    '1980 年出任山口美央子《夢飛行》音乐总监与全碟编曲，1981 年为《ルビーの指環》编曲，随后为稻垣润一写编曲，还在《Seaside Lovers》三人合作企划中拿出自己的器乐作品。',archive.arrangerAward],
  ['keisuke-yamamoto','山本圭右','山本圭右','Keisuke Yamamoto',['山本耕右','Yamamoto Keisuke'],1981,coast,-56,75,
    '从乐队前身 SKUNK 到 PIPER，山本担任吉他手并写曲。他在再版文字中讲述三人阵容如何用节奏机、合唱与夏日题材建立唱片的声音。',archive.piperNotes],
  ['the-square','THE SQUARE','ザ・スクェア','THE SQUARE',['T-SQUARE','Tスクエア','ザ・スクエア'],1978,fusion,-79,29,
    '乐队于 1978 年发行首张唱片。1987 年《Truth》仍以 THE SQUARE 署名，安藤正容的电吉他与伊東たけし的萨克斯风、电吹管共同领奏。乐队后来改名为 T-SQUARE。',archive.square],
  ['sadao-watanabe','渡边贞夫','渡辺貞夫','Sadao Watanabe',['ナベサダ','渡邊貞夫','渡边贞夫','Watanabe Sadao'],1961,fusion,-89,31,
    '以 1961 年第一张领衔专辑为起点。《California Shower》代表他的洛杉矶合作时期，也给海岸流行旁边提供一个萨克斯风领奏的爵士参照。',archive.watanabeBio]
];
const artists: AtlasNode[] = artistRows.map(([id,zh,ja,en,aliases,year,branch,x,y,musicology_note,source]) => ({
  id,kind:'artist',zh,ja,en,aliases,year,branch,x,y,confidence:'consensus',musicology_note,source
}));

type AlbumRow = [
  id:string, credited:string[], zh:string, ja:string, en:string, year:number, branch:string,
  x:number, y:number, confidence:Confidence, aliases:string[], note:string, source:string
];
const albumRows: AlbumRow[] = [
  ['awakening',['hiroshi-sato'],'Awakening','アウェイクニング','Awakening',1982,city,-76,-34,'consensus',['觉醒','目覚め','Awakening Special Edition'],
    '1982 年原作。《Say Goodbye》让带有呼吸感的电钢琴和声贴着鼓机行进。佐藤在访谈里解释了 Linn LM-1、Prophet-5 与人声编码器的分工，山下达郎在此曲弹吉他。',archive.awakening],
  ['orient',['hiroshi-sato'],'Orient','オリエント','Orient',1979,fusion,-68,18,'debatable',['东方','Orient Hiroshi Sato'],
    '1979 年 Kitty 原版。从《カリンバナイト》的器乐开场到井上阳水作词的《月の子の名はレオ》，键盘写作和唱段交替。这种交替让唱片兼有融合乐和都会流行的听感。',archive.sato],
  ['kenji-shock',['kenji-omura'],'Kenji Shock','KENJI SHOCK','Kenji Shock',1978,fusion,-80,24,'debatable',['ケンジ・ショック','Kenji Shock!'],
    '1978 年 Alfa 原版。吉他手自己的唱片由《Left-Handed Woman》《Boston Flight》等曲展开，把常在别人的歌曲里做伴奏的电吉他推到前方。',archive.ohmura],
  ['spring-is-nearly-here',['kenji-omura'],'春意渐浓','春がいっぱい','Spring Is Nearly Here',1981,fusion,-60,24,'debatable',['春がいっぱい','Haru ga Ippai'],
    '1981 年 Alfa 原版。把《Far East Man》、标题曲与《Seiko Is Always On Time》放在同一张唱片上，适合听大村怎样在流行曲框架里让吉他领奏。',archive.spring],
  ['band-wagon',['suzuki'],'Band Wagon','BAND WAGON','Band Wagon',1975,coast,-61,30,'consensus',['バンド・ワゴン','Bandwagon'],
    '铃木茂赴美国录制的个人首作。《砂の女》《八月の匂い》把松本隆的日语词放在铃木写的旋律与编曲里，形成日本民谣摇滚通往西海岸录音室的一站。',archive.suzuki],
  ['lagoon',['suzuki'],'Lagoon','LAGOON','Lagoon',1976,coast,-58,56,'consensus',['ラグーン','潟湖'],
    '日本音乐制作者联盟目录将原版记为 1976 年 12 月 5 日。《Tokyo・ハーバー・ライン》由松本隆填词，《Hawaiian》和《Almería》则以器乐写旅行场景。',archive.lagoon],
  ['september-wind',['naoya-matsuoka-wesing'],'九月的风','九月の風～通り過ぎた夏～','The September Wind',1982,fusion,-77,59,'consensus',['九月の風','The September Wind (You’re Romantic)','Kugatsu no Kaze'],
    '1982 年原发精选，2003 年再版。标题曲与《Mistica Latina》《A Memory of Majorca》并置，松冈的旋律贯穿 Wesing 的海岸和拉丁两种题材。',archive.matsuoka],
  ['farewell-to-the-seashore',['naoya-matsuoka'],'午后的水平线','午後の水平線','A Farewell to the Seashore',1983,fusion,-77,73,'consensus',['午後の水平線','Gogo no Suiheisen'],
    '1983 年发行，2002 年再版。《Sunspot Dance》和《Evening Calm》一动一静。演奏名单列有康加鼓、天巴鼓、钢琴与多台合成器，足以看出海滨题材背后的合奏规模。',archive.matsuoka],
  ['yoshino-fujimal',['fujimaru-yoshino'],'Yoshino Fujimal','YOSHINO FUJIMAL','Yoshino Fujimal',1982,city,-60,-36,'consensus',['芳野藤丸','フジマル','Yoshino Fujimaru'],
    '华纳标明原发日为 1982 年 7 月 21 日，另列 2022 年数字版。《Midnight Plus 1》与《Who Are You?》从夜间场景和人声旋律切入芳野的个人 AOR。',archive.fujimal],
  ['abs-debut',['abs'],'AB’s 同名首作','AB’s','AB’s',1983,city,-72,-28,'consensus',["AB'S",'A.B.S.','Deja Vu'],
    '1983 年原发。芳野藤丸与松下诚都署名吉他和演唱。《Girl》由芳野作曲，《Deja Vu》则由贝斯手渡边直树作曲，一张唱片里能听到多位团员的写作。',archive.abs],
  ['mata-ashita',['kazuhito-murata'],'明天见','また明日','Mata Ashita',1982,coast,-42,60,'consensus',['See You Tomorrow','また明日'],
    '1982 年首作。《電話しても》由山下达郎编曲，《終らない夏》由铃木茂编曲；同一个歌手和夏日题材在两人的编配下呈现不同轮廓。',archive.murata1],
  ['hitokakera-no-natsu',['kazuhito-murata'],'一片夏天','ひとかけらの夏','Hitokakera no Natsu',1983,coast,-49,77,'consensus',['A Piece of Summer','ひとかけらの夏','一本の音楽'],
    '1983 年第二作。《一本の音楽》以清亮的人声和重叠和声描画夏日，制作与编曲的山下达郎在《ニコニコ・ワイン》还和作词的竹内玛莉亚合作。',archive.murata2],
  ['south-of-the-border',['yoshitaka-minami'],'South of the Border','SOUTH OF THE BORDER','South of the Border',1978,coast,-43,34,'consensus',['国境之南','プールサイド'],
    '1978 年原发。南佳孝写下全部十一首曲，坂本龙一负责编曲。《プールサイド》从池边切入，《夜間飛行》转向夜航，专辑的海岸想象也容纳城市的夜色。',archive.minami3],
  ['montage',['yoshitaka-minami'],'Montage','MONTAGE','Montage',1980,city,-39,-31,'consensus',['モンタージュ','蒙太奇','憧れのラジオ・ガール'],
    '1980 年原作。《憧れのラジオ・ガール》由坂本龙一编曲，《月に向かって》《回転扉》换成大村宪司。逐曲署名显示同一位作者歌手如何调动不同编曲者。',archive.minami5],
  ['246-3am',['junichi-inagaki'],'246:3AM','246:3AM','246:3AM',1982,pop,8,-43,'consensus',['246：3AM','246 3AM','雨のリグレット'],
    '1982 年 7 月东芝 EMI 原版。《ジンで朝まで》和标题曲都由井上鉴编曲，夜间公路与酒吧构成听觉场景；歌手的唱腔把几位作曲人的作品连成一辑。',archive.inagaki],
  ['shylights',['junichi-inagaki'],'Shylights','SHYLIGHTS','Shylights',1983,pop,18,-42,'consensus',['シャイライツ','ドラマティック・レイン'],
    '《ドラマティック・レイン》由船山基纪编曲，同碟的《風のアフロディーテ》由井上鉴编曲。歌谣式副歌底下是 AOR 伴奏。',archive.inagaki],
  ['piper-summer-breeze',['piper'],'Summer Breeze','SUMMER BREEZE','Summer Breeze',1983,coast,-67,82,'consensus',['サマー・ブリーズ','Summer Breeze PIPER'],
    'PIPER 1983 年唱片。山本圭右写下同名曲；他的再版回忆说，三人编制以节奏机扩大了录音室的可能。合唱、律动吉他与夏日标题成为这一阶段的线索。',archive.piper],
  ['sunshine-kiz',['piper'],'Sunshine Kiz','SUNSHINE KIZ','Sunshine Kiz',1984,coast,-60,83,'consensus',['SUNSHINE KIDS','サンシャイン・キッズ','Sunshine Kids'],
    '群组目录列 1984 年 5 月 25 日 Yupiteru 原版与 2018 年再版。官网目录用 KIDS，唱片再版曲目用 KIZ。同名曲由山本圭右作曲，词由三人合写。',archive.piper],
  ['jolly-jive',['takanaka'],'Jolly Jive','JOLLY JIVE','Jolly Jive',1979,fusion,-75,81,'consensus',['ジョリー・ジャイヴ','Blue Lagoon','ブルー・ラグーン'],
    '高中正义 1979 年的吉他唱片。《Blue Lagoon》成为先锋音响广告曲，明亮的电吉他主题让海岸意象进入家庭音响和广告的日常听觉。',archive.jolly],
  ['seaside-lovers',['akira-inoue','matsutoya','hiroshi-sato'],'海边恋人：海滨小屋的回忆','SEASIDE LOVERS – MEMORIES IN BEACH HOUSE','Seaside Lovers – Memories in Beach House',1983,coast,-58,64,'consensus',['シーサイド・ラバーズ','Seaside Lovers','Memories in Beach House'],
    '1983 年 CBS/Sony 海滨音乐企划，索尼目录另列 2013 年母带。三位音乐人各写三曲，从松任谷正隆的《Lover’s Paradise》到井上鉴的《Melting Blue》和佐藤博的《Sun Bathing》，各自描画海边。',archive.seaside],
  ['make-up-city',['casiopea'],'Make Up City','MAKE UP CITY','Make Up City',1980,fusion,-83,24,'debatable',['メイク・アップ・シティ','Makeup City'],
    '1980 年 11 月原发。《Gypsy Wind》由吉他手野吕一生作曲，《Pastel Sea》出自贝斯手樱井哲夫。团员轮流写曲，是理解日本器乐融合乐与都会流行相邻之处的入口。',archive.casiopea],
  ['shogun-debut',['shogun'],'SHŌGUN 同名首作','SHŌGUN','SHŌGUN',1979,city,-67,8,'consensus',['SHOGUN','ショーグン','俺たちは天使だ!'],
    '1979 年原发。芳野藤丸的乐队从电视剧《俺たちは天使だ！》配乐转向同名首张唱片，让电视音乐与录音室乐手主导的流行歌在同一时期相遇。',archive.shogun],
  ['truth',['the-square'],'Truth','TRUTH','Truth',1987,fusion,-81,37,'debatable',['トゥルース','Truth T-SQUARE'],
    '1987 年以 THE SQUARE 名义发表。伊東たけし的萨克斯风、电吹管和安藤正容的电吉他共同领奏这张融合乐唱片。',archive.square],
  ['california-shower',['sadao-watanabe'],'California Shower','カリフォルニア・シャワー','California Shower',1978,fusion,-86,56,'debatable',['California Shower Sadao Watanabe','加州阵雨'],
    '1978 年 3 月在洛杉矶录音，5 月原发。渡边贞夫的萨克斯风与长笛居前，Dave Grusin、Lee Ritenour、Chuck Rainey 和 Harvey Mason 分别负责键盘、吉他、贝斯和鼓。',archive.california]
];
const albums: AtlasNode[] = albumRows.map(([id,,zh,ja,en,year,branch,x,y,confidence,aliases,musicology_note,source]) => ({
  id,kind:'album',zh,ja,en,aliases,year,branch,x,y,confidence,musicology_note,source,
  commercial:'unknown',revival:'unknown',
  market_note:missingMarketNote
}));
export const studioNodes: AtlasNode[] = [...artists,...albums];

const mainCredits = albumRows.flatMap(([id,credited,,ja,en,year,,,,,,,source]) => {
  const title = albumTitleFromFields(ja, en);
  return credited.map((from): Edge => ({
    from,to:id,role:'artist',year,weight:1,confidence:'verified',source,
    musicology_note: credited.length > 1 ? '索尼合作企划《'+title+'》的三位署名艺人之一，曲目页分别列出三人的作品。' : '《'+title+'》主艺人'
  }));
});

type CreditRow = [from:string, to:string, role:Role, year:number, note:string, source:string];
const credits: CreditRow[] = [
  ['hiroshi-sato','awakening','composition',1982,'《Blue and Moody Music》曲作者为佐藤博。',archive.sato],
  ['hiroshi-sato','awakening','arrangement',1982,'目录把《Blue and Moody Music》《Say Goodbye》等曲的编曲列给佐藤本人。',archive.sato],
  ['tatsuro','awakening','guitar',1982,'佐藤本人接受 P-Thugg 访谈时确认，山下达郎为《Say Goodbye》弹吉他。',archive.satoInterview],
  ['hiroshi-sato','orient','composition',1979,'《カリンバナイト》《月の子の名はレオ》都由佐藤博作曲。',archive.sato],
  ['hiroshi-sato','orient','arrangement',1979,'《カリンバナイト》的编曲也署名佐藤博。',archive.sato],
  ['inoue','orient','lyrics',1979,'《月の子の名はレオ》的作词栏为井上阳水，作曲栏为佐藤博。',archive.sato],
  ['suzuki','band-wagon','composition',1975,'《砂の女》《八月の匂い》的作曲均署名铃木茂。',archive.suzuki],
  ['suzuki','band-wagon','arrangement',1975,'铃木茂亦为《砂の女》《八月の匂い》编曲。',archive.suzuki],
  ['matsumoto','band-wagon','lyrics',1975,'松本隆为《砂の女》《八月の匂い》填词。',archive.suzuki],
  ['suzuki','lagoon','composition',1976,'铃木茂为器乐曲《Hawaiian》与歌曲《Tokyo・ハーバー・ライン》作曲。',archive.lagoon],
  ['suzuki','lagoon','arrangement',1976,'专页逐曲把《Hawaiian》《Almería》等的编曲列给铃木茂。',archive.lagoon],
  ['matsumoto','lagoon','lyrics',1976,'松本隆在《Lady Pink Panther》《Tokyo・ハーバー・ライン》署名作词。',archive.lagoon],
  ['naoya-matsuoka','naoya-matsuoka-wesing','member',1979,'经纪公司目录以松冈直也领衔 Wesing 的署名收录 1979 年《The Wind Whispers》。',archive.matsuoka],
  ['naoya-matsuoka','september-wind','composition',1982,'《九月の風》的目录标明全曲由松冈直也作曲。',archive.matsuoka],
  ['naoya-matsuoka','september-wind','arrangement',1982,'经纪公司把精选所收曲目的编曲也列给松冈直也。',archive.matsuoka],
  ['naoya-matsuoka','farewell-to-the-seashore','composition',1983,'《午後の水平線》全曲由松冈直也作曲，包括《Maple Wind》。',archive.matsuoka],
  ['naoya-matsuoka','farewell-to-the-seashore','arrangement',1983,'官网全曲编曲署名为松冈直也，页内另列各乐器演奏者。',archive.matsuoka],
  ['fujimaru-yoshino','shogun','member',1979,'芳野的官网年表记其参与电视原声、组队改名 SHOGUN 与发行首作的经过。',archive.fujimaruBio],
  ['fujimaru-yoshino','shogun-debut','composition',1979,'唱片档案注明《Sunrise Highway》《Castle Walls》由芳野藤丸作曲，《Nina》则与 Casey Rankin 合写。',archive.shogun],
  ['fujimaru-yoshino','abs','member',1982,'芳野本人年表载 1982 年组织 AB’s，翌年发行首张唱片。',archive.fujimaruBio],
  ['makoto-matsushita','abs','member',1983,'AB’s 首张唱片列松下诚为五位团员之一，担任吉他与演唱。',archive.abs],
  ['fujimaru-yoshino','abs-debut','guitar',1983,'首张唱片人员表列芳野藤丸为吉他手兼歌手。',archive.abs],
  ['makoto-matsushita','abs-debut','guitar',1983,'松下诚在首作与芳野藤丸并列吉他、演唱署名。',archive.abs],
  ['fujimaru-yoshino','abs-debut','composition',1983,'AB’s 官方曲表在《Girl》的音乐作者栏列 Yoshino Fujimaru。',archive.abs],
  ['makoto-matsushita','abs-debut','composition',1983,'AB’s 首作的《Just You》音乐作者栏列 Makoto Matsushita。',archive.abs],
  ['tatsuro','mata-ashita','arrangement',1982,'华纳唱片介绍将村田的出道单曲《電話しても》编曲列给山下达郎。',archive.murata1],
  ['suzuki','mata-ashita','arrangement',1982,'华纳注明铃木茂为《終らない夏》编曲。',archive.murata1],
  ['takeuchi','mata-ashita','lyrics',1982,'华纳在首作介绍中注明，竹内玛莉亚为唱片里的威士忌题材歌曲填词。',archive.murata1],
  ['tatsuro','hitokakera-no-natsu','production',1983,'华纳再版说明列山下达郎担任本作制作。',archive.murata2],
  ['tatsuro','hitokakera-no-natsu','arrangement',1983,'华纳注明山下达郎为这张唱片全曲编曲。',archive.murata2],
  ['tatsuro','hitokakera-no-natsu','composition',1983,'《ニコニコ・ワイン》曲作者为山下达郎。',archive.murata2],
  ['takeuchi','hitokakera-no-natsu','lyrics',1983,'华纳曲目说明列竹内玛莉亚为《ニコニコ・ワイン》词作者。',archive.murata2],
  ['yoshitaka-minami','south-of-the-border','composition',1978,'南佳孝官网在十一首曲目的作曲栏均列南佳孝。',archive.minami3],
  ['sakamoto','south-of-the-border','arrangement',1978,'坂本龙一为十一首歌曲编曲，包括从泳池写到夜航的两首。',archive.minami3],
  ['matsumoto','south-of-the-border','lyrics',1978,'《朝焼けにダンス》由松本隆与三浦德子共同填词。',archive.minami3],
  ['arai-yumi','south-of-the-border','lyrics',1978,'《日付変更線》作词栏为松任谷由实。',archive.minami3],
  ['yoshitaka-minami','montage','composition',1980,'《憧れのラジオ・ガール》和《回転扉》的曲作者均为南佳孝。',archive.minami5],
  ['sakamoto','montage','arrangement',1980,'《憧れのラジオ・ガール》和《デジタル・ツイスト》的编曲栏均为坂本龙一。',archive.minami5],
  ['kenji-omura','montage','arrangement',1980,'南佳孝官网给《月に向かって》《回転扉》注明大村宪司编曲。',archive.minami5],
  ['matsumoto','montage','lyrics',1980,'《憧れのラジオ・ガール》的词作者为松本隆。',archive.minami5],
  ['akira-inoue','246-3am','arrangement',1982,'标题曲、《雨のリグレット》《ジンで朝まで》的编曲都列为井上鉴。',archive.inagaki],
  ['akira-inoue','shylights','arrangement',1983,'井上鉴为《風のアフロディーテ》与标题曲编曲。',archive.inagaki],
  ['akira-inoue','shylights','composition',1983,'《Long After Mid-Night》作曲栏为井上鉴。',archive.inagaki],
  ['akira-inoue','shylights','lyrics',1983,'收尾曲《Long After Mid-Night》亦由井上鉴填词。',archive.inagaki],
  ['akira-inoue','reflections','arrangement',1981,'第 23 届日本唱片大奖编曲奖页把寺尾聪《ルビーの指環》的编曲列给井上鉴。',archive.arrangerAward],
  ['keisuke-yamamoto','piper','member',1981,'山本圭右在厂牌解说中回忆自己从前身 SKUNK 到 PIPER 的吉他手经历。',archive.piperNotes],
  ['keisuke-yamamoto','piper-summer-breeze','composition',1983,'再版内页将《Summer Breeze》作曲署给山本圭右。',archive.piperNotes],
  ['keisuke-yamamoto','piper-summer-breeze','lyrics',1983,'《Summer Breeze》的词也由山本圭右完成。',archive.piperNotes],
  ['keisuke-yamamoto','sunshine-kiz','composition',1984,'《Sunshine Kiz》作曲栏为 Keisuke Yamamoto。',archive.piperNotes],
  ['keisuke-yamamoto','sunshine-kiz','lyrics',1984,'再版曲目页在《Sunshine Kiz》的词作者栏并列 G. Hikida、山本圭右与 Wataru Ito。',archive.piperNotes],
  ['akira-inoue','seaside-lovers','composition',1983,'索尼将《Melting Blue》《Sunset Afternoon》《Wind Wave & Wineglass》分别列入井上鉴的三首创作。',archive.seaside],
  ['akira-inoue','seaside-lovers','arrangement',1983,'索尼企划说明特意区分井上的作曲、编曲与实际演奏，井上在本作的三曲负责创编。',archive.seaside],
  ['matsutoya','seaside-lovers','composition',1983,'松任谷正隆在合作盘中写《Lover’s Paradise》《Coconut Island》《Blue Memories》。',archive.seaside],
  ['hiroshi-sato','seaside-lovers','composition',1983,'佐藤博在合作盘中写《Sun Bathing》《X’s and O’s》《Evening Shadows》。',archive.seaside],
  ['noro','make-up-city','composition',1980,'Casiopea 官方曲目表列《Gypsy Wind》等曲由野吕一生作曲。',archive.casiopea],
  ['sakurai','make-up-city','composition',1980,'Casiopea 官网注明《Pastel Sea》由贝斯手樱井哲夫作曲。',archive.casiopea]
];
// These links describe audible relationships. Personnel and author credits above
// use the role specified by the original release or participant.
const styleRows: [genre:string, album:string, year:number, note:string, source:string][] = [
  ['g-fusion','california-shower',1978,'洛杉矶的电声节奏组围绕萨克斯风和长笛展开，可由融合爵士的编制读这张唱片。',archive.california],
  ['g-fusion','truth',1987,'萨克斯风、电吹管和电吉他轮流突出主体旋律，提供日本器乐融合乐的听音参照。',archive.square],
  ['g-fusion','farewell-to-the-seashore',1983,'专辑人员表并列拉丁打击乐、电声键盘与弦乐，在融合乐路径上可听海滨意象如何产生。',archive.matsuoka],
  ['g-fusion','kenji-shock',1978,'《Left-Handed Woman》和《Boston Flight》把电吉他置于曲子前景。这两首的吉他写法带有器乐融合乐的色彩。',archive.ohmura],
  ['g-synth','awakening',1982,'佐藤访谈拆解《Say Goodbye》的鼓机、电钢琴与合成器，提供与合成器流行比较的具体录音线索。',archive.satoInterview],
  ['g-aor','piper-summer-breeze',1983,'厂牌记录三人以鼓机、吉他、贝斯和键盘制作度假流行，可和西海岸 AOR 的柔和人声与精细节拍并听。',archive.piperNotes]
];
export const studioEdges: Edge[] = [
  ...mainCredits,
  ...credits.map(([from,to,role,year,musicology_note,source]): Edge => ({
    from,to,role,year,weight:.98,confidence:'verified',musicology_note,source
  })),
  ...styleRows.map(([from,to,year,musicology_note,source]): Edge => ({
    from,to,role:'style',year,weight:.8,confidence:'consensus',musicology_note,source
  }))
];
