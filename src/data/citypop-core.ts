import { missingMarketNote } from './model';
import type { AtlasNode, Confidence, Edge, Role } from './model';
import { albumTitleFromFields } from '../titles';

const folk = '民谣与新音乐';
const coast = '海岸与度假';
const groove = '都会与律动';
const fusion = '融合与器乐';
const kayo = '歌谣与主流';
const indie = '涩谷与独立';
const net = '网络再发现';

// Verified catalog & encyclopedia sources
const src = {
  manhattan: 'https://music.apple.com/jp/album/manhattan-in-the-rain/1536702356',
  gentle: 'https://music.apple.com/jp/album/gentle-travelin/1536702611',
  cruisin: 'https://music.apple.com/jp/album/midnight-cruisin/1445981452',
  mugshot: 'https://music.apple.com/jp/album/mugshot/41280009',
  moon14: 'https://music.apple.com/jp/album/the-14th-moon-jyuyon-banme-no-tsuki/1436012327',
  ryu80: 'https://music.apple.com/jp/album/streamline-80-ryusenkei80/1436012629',
  surfSnow: 'https://music.apple.com/jp/album/surf-snow/1436009678',
  pearl: 'https://music.apple.com/jp/album/pearl-pierce/1436012454',
  circus: 'https://musicbrainz.org/release-group/14f0ae76-256a-4c19-adae-245958d47f27',
  goAhead: 'https://musicbrainz.org/release-group/d8973c75-450b-4f47-8300-deec90f4bc6e',
  bigWave: 'https://musicbrainz.org/release-group/646b0788-df08-4935-887c-edf5cb976840',
  pocketMusic: 'https://musicbrainz.org/release-group/0ebb8c9d-ae7f-49da-8f8f-98e758bbec1d',
  bikini: 'https://music.apple.com/jp/album/bi-ki-ni/283306315',
  coool: 'https://music.apple.com/jp/album/coool/283307146',
  weekendFly: 'https://musicbrainz.org/release-group/1d82015d-d51e-4461-9bbf-b2c9bf3ffba4',
  cityShore: 'https://musicbrainz.org/release-group/ab35e241-e317-4bf8-b9c7-de5f9f4abb26',
  pineapple: 'https://music.apple.com/jp/album/pineapple/1536761438',
  candy: 'https://music.apple.com/jp/album/candy/1536761948',
  utopia: 'https://music.apple.com/jp/album/%E3%83%A6%E3%83%BC%E3%83%88%E3%83%94%E3%82%A2/1536761818',
  crimson: 'https://music.apple.com/jp/album/crimson-1-including-karaoke-tracks-2023-lacquer-master/1682898853',
  missM: 'https://music.apple.com/jp/album/miss-m/1535983384',
  iLoveYouSo: 'https://music.apple.com/jp/album/i-love-you-so/716251162',
  martini: 'https://music.apple.com/jp/album/martini-hour/724968560',
  holdMe: 'https://music.apple.com/jp/album/hold-me-tight/716674244',
  moderato: 'https://music.apple.com/jp/album/moderato/720346864',
  overlap: 'https://music.apple.com/jp/album/overlap/1537219257',
  stargazer: 'https://music.apple.com/jp/album/stargazer/1537219115',
  nt2: 'https://music.apple.com/jp/album/niagara-triangle-vol-2-40th-anniversary-edition/1611103275',
  coconuts: 'https://music.apple.com/jp/album/coconuts-high-4/1594125136',
  tokyoSpecial: 'https://musicbrainz.org/release-group/d5117d1d-169c-4661-b3d1-6eda86dd5bc5',
  pacific: 'https://music.apple.com/jp/album/pacific/1538790131',
  whoAreYou: 'https://music.apple.com/jp/album/who-are-you-2009-remastered/1859519177',
  cupid: 'https://musicbrainz.org/release-group/3c35e24a-221e-4c74-93c5-43849e6b0885',
  magical: 'https://music.apple.com/jp/album/magical-ohashi-junko-no-sekai-iii/1779831238',
  mrMetro: 'https://music.apple.com/jp/album/mr-%E3%83%A1%E3%83%88%E3%83%AD%E3%83%9D%E3%83%AA%E3%82%B9/75749463',
  aventure: 'https://music.apple.com/jp/album/aventure-mastered-by-bernie-grundman/1597425655',
  letsDoIt: 'https://music.apple.com/jp/album/%E6%84%9B%E3%81%AF%E6%80%9D%E3%81%86%E3%81%BE%E3%81%BE/1536908521',
  chefs: 'https://music.apple.com/us/album/chefs-special/1536716433',
  thruTraffic: 'https://music.apple.com/jp/album/thru-traffic/1518743119',
  navigator: 'https://music.apple.com/jp/album/navigator/1549821477',
  itsFriday: 'https://music.apple.com/jp/album/its-friday/1527205898',
  catchNite: 'https://music.apple.com/jp/album/catch-the-nite/606677114',
  shakeParadise: 'https://musicbrainz.org/release-group/c5232ad2-8e4b-4917-a813-8f59e6e74697',
  univStreet: 'https://music.apple.com/jp/album/university-street/1535982933',
  loveSongs: 'https://music.apple.com/jp/album/love-songs/1535983134',
  riversIsland: 'https://music.apple.com/jp/album/rivers-island/678044480',
  firstFinale: 'https://music.apple.com/jp/album/first-finale/678093493',
  realtime: 'https://musicbrainz.org/release-group/e07402ee-1c39-434b-9fff-47243dcfa3a7',
  waveAnri: 'https://music.apple.com/jp/album/wave/838841064',
  summerFare: 'https://music.apple.com/jp/album/summer-farewells/838131696',
  mintNakahara: 'https://music.apple.com/jp/album/mint/720343500',
  signifie: 'https://music.apple.com/jp/album/signifie-mastered-by-bernie-grundman/1597425520',
  deadlyDrive: 'https://music.apple.com/jp/album/deadly-drive-40th-anniversary-edition/1237718922',
  babyBlue: 'https://music.apple.com/jp/album/baby-blue/1536976145',
  somedaySano: 'https://music.apple.com/jp/album/someday/1536974104',
  personally: 'https://music.apple.com/jp/album/personally/1444138608',
  motherPearl: 'https://music.apple.com/jp/album/mother-of-pearl/1536192413',
  missG: 'https://music.apple.com/jp/album/miss-g/720343559',
  obscureRide: 'https://music.apple.com/jp/album/obscure-ride/994807575',
  theShow: 'https://musicbrainz.org/release-group/443508b1-d504-4a41-827f-3c184a96c26c',
  sons73: 'https://music.apple.com/jp/album/sons-of-1973/1804827966',
  flyingBeagle: 'https://music.apple.com/jp/album/flying-beagle/1770715818',
  tropicalDandy: 'https://music.apple.com/us/album/tropical-dandy/1830593481',
  taianYoko: 'https://music.apple.com/jp/album/%E6%B3%B0%E5%AE%89%E6%B4%8B%E8%A1%8C/1404190104',
  funkyThang: 'https://music.apple.com/jp/album/such-a-funky-thang/1534587825',
  quietLife: 'https://music.apple.com/jp/album/quiet-life-30th-anniversary-edition-2022-remaster/1640441764',
  // Studio legends & viral events
  hayashiT: 'https://ja.wikipedia.org/wiki/%E6%9E%97%E7%AB%8B%E5%A4%AB',
  ponta: 'https://ja.wikipedia.org/wiki/%E6%9D%91%E4%B8%8A%E7%A7%80%E4%B8%80',
  matsubaraM: 'https://ja.wikipedia.org/wiki/%E6%9D%BE%E5%8E%9F%E6%AD%A3%E6%A8%B9',
  konT: 'https://ja.wikipedia.org/wiki/%E4%BB%8A%E5%89%9B',
  funayama: 'https://ja.wikipedia.org/wiki/%E8%88%B9%E5%B1%B1%E5%9F%BA%E7%B4%80',
  omuraM: 'https://ja.wikipedia.org/wiki/%E5%A4%A7%E6%9D%91%E9%9B%85%E6%9C%97',
  plasticWiki: 'https://en.wikipedia.org/wiki/Plastic_Love',
  stayWiki: 'https://en.wikipedia.org/wiki/Mayonaka_no_Door',
};

type ArtistRow = readonly [
  id: string, zh: string, ja: string, en: string, aliases: string[],
  year: number, branch: string, x: number, y: number, confidence: Confidence, note: string, source: string, hub?: boolean,
];

const artists: ArtistRow[] = [
  ['kingo-hamada', '滨田金吾', '濱田金吾', 'Kingo Hamada', ['浜田金吾', 'Hamada Kingo', '街のドルフィン'], 1980, groove, -42, -52, 'consensus',
    '原 Craft 贝斯手，1980 年以个人名义切入都会流行与 AOR 写作。他的旋律舒展、电钢琴与吉他织体克制，代表了八十年代东京夜色男声的典型语感。', src.cruisin],
  ['seiko-matsuda', '松田圣子', '松田聖子', 'Seiko Matsuda', ['Matsuda Seiko', '赤いスイートピー', '青い珊瑚礁'], 1980, kayo, 22, 48, 'consensus',
    '八十年代日本主流偶像工业的核心歌手，却在松本隆企划下把大泷咏一、松任谷由实、细野晴臣、大村雅朗等 City Pop 顶级幕后班底完整引入主流榜单专辑。', src.pineapple],
  ['akina-nakamori', '中森明菜', '中森明菜', 'Akina Nakamori', ['Nakamori Akina', 'OH NO, OH YES!'], 1982, kayo, 18, -56, 'consensus',
    '以低沉克制的声线游走于歌谣曲与都会流行之间，1986 年《CRIMSON》由竹内玛莉亚与小林明子集中供曲，成为八十年代主流女声向午夜都会转译的标杆。', src.crimson],
  ['tatsuhiko-yamamoto', '山本达彦', '山本達彦', 'Tatsuhiko Yamamoto', ['Yamamoto Tatsuhiko', 'LAST GOOD-BYE'], 1978, groove, -24, -64, 'consensus',
    '擅长以钢琴和爵士和声写就午夜酒吧与都市恋情，在《I LOVE YOU SO》与《Martini Hour》中形成了与寺尾聪、稻垣润一互文的高级都会男声美学。', src.iLoveYouSo],
  ['yasuhiro-abe', '安部恭弘', '安部恭弘', 'Yasuhiro Abe', ['Abe Yasuhiro', 'CAFE FLAMINGO'], 1982, groove, -32, -38, 'consensus',
    '兼具清爽假声和精致和声编排的都市唱作人，早年亦为竹内玛莉亚等歌手写歌，个人作品在细腻 AOR 编配与日本流行旋律之间拿捏精准。', src.holdMe],
  ['masamichi-sugi', '杉真理', '杉真理', 'Masamichi Sugi', ['Sugi Masamichi', 'Mari Sugi', 'バカンスはいつも雨'], 1977, coast, -28, 42, 'consensus',
    '深受披头士与海滩男孩影响的多声部流行作者，与大泷咏一、佐野元春共同组成《Niagara Triangle Vol. 2》，也为须藤薰等歌手提供大量经典作品。', src.overlap],
  ['izumi-kobayashi', '小林泉美', '小林泉美', 'Izumi Kobayashi', ['Kobayashi Izumi', 'Mimi', 'Flying Mimi Band', 'Coffee Rumba'], 1978, coast, -58, 72, 'consensus',
    '键盘手与唱作人，把拉丁节奏、热带打击乐与清爽合成器带入八十年代初日本流行乐，多首录音后来被《Pacific Breeze》等海外选集重新发掘。', src.coconuts],
  ['kimiko-kasai', '笠井纪美子', '笠井紀美子', 'Kimiko Kasai', ['Kasai Kimiko', 'バイブレイション', 'Vibration'], 1970, fusion, -68, -28, 'consensus',
    '爵士女声出身，七十年代末与山下达郎、矢野显子、铃木茂以及 Herbie Hancock 合作，在灵魂乐、融合爵士与都会放克交界留下《Tokyo Special》等代表作。', src.tokyoSpecial],
  ['kaoru-sudo', '须藤薰', '須藤薫', 'Kaoru Sudo', ['Sudo Kaoru', 'あなただけ I LOVE YOU'], 1980, coast, 6, 36, 'consensus',
    '由松任谷正隆制作、杉真理长期供曲的八十年代女声，把六十年代美式女子团体和声与透明的日本流行曲风自然接轨。', src.chefs],
  ['tohoku-shinkansen', '东北新干线', '東北新幹線', 'Tohoku Shinkansen', ['Narumin & Etsu', '鳴海寛', '山川恵津子', 'Summer Touches You'], 1982, groove, -48, 22, 'consensus',
    '由吉他手鸣海宽与编曲人山川惠津子组成的双人企划，1982 年仅发表一张《THRU TRAFFIC》便休止，却凭借细腻清冽的编配成为当代乐迷追捧的秘宝。', src.thruTraffic],
  ['jadoes', 'JADOES', 'ジャドーズ', 'JADOES', ['ジャドーズ', 'Friday Night'], 1986, groove, -66, -44, 'consensus',
    '由角松敏生发掘并担任制作人的都市放克乐队，节奏紧凑、贝斯与合成铜管富有弹性，是八十年代中后期东京舞池系 City Pop 的中坚组合。', src.itsFriday],
  ['miho-nakayama', '中山美穗', '中山美穂', 'Miho Nakayama', ['Nakayama Miho', 'You’re My Only Shinin’ Star'], 1985, kayo, -26, -34, 'consensus',
    '八十年代后期一线偶像歌手，1988 年《CATCH THE NITE》由角松敏生全盘操刀词曲编配与制作，完整呈现了主流偶像与都市 Boogie 的深度合流。', src.catchNite],
  ['toshinobu-kubota', '久保田利伸', '久保田利伸', 'Toshinobu Kubota', ['Kubota Toshinobu', '流星のサドル', 'Missing'], 1986, groove, -78, -42, 'consensus',
    '以纯熟的黑人音乐律动和放克唱腔在 1986 年出道，把八十年代末的日本都会流行进一步推向 R&B 与新杰克摇摆方向。', src.shakeParadise],
  ['masayuki-suzuki', '铃木雅之', '鈴木雅之', 'Masayuki Suzuki', ['Suzuki Masayuki', 'ガラス越しに消えた夏'], 1986, kayo, -18, -46, 'consensus',
    '从 Rats & Star 单飞后于 1986 年推出首张个人专辑《mother of pearl》，邀请大泽誉志幸、山下达郎、佐藤博、布袋寅泰参与制作，开启成熟的都会灵魂男声路线。', src.motherPearl],
  ['naoko-gushima', '具岛直子', '具島直子', 'Naoko Gushima', ['Gushima Naoko', 'Candy'], 1996, indie, -44, -36, 'consensus',
    '九十年代中后期独立于主流电子潮流的都会灵魂女声，《miss.G》以通透电钢琴与松弛节拍在二十一世纪的 City Pop 回听潮中重新获得高度评价。', src.missG],
  ['cero', 'cero', 'セロ', 'cero', ['高城晶平', 'Summer Soul'], 2011, indie, -52, -18, 'consensus',
    '东京独立乐队，在 2015 年《Obscure Ride》中将 Neo-Soul、爵士切分与日语都市叙事重新熔炼，成为 2010 年代新都市流行浪潮的重要坐标。', src.obscureRide],
  ['lucky-tapes', 'LUCKY TAPES', 'ラッキーテープス', 'LUCKY TAPES', ['高橋海', 'Touch!'], 2014, indie, -56, 26, 'consensus',
    '由高桥海领衔的东京乐队，以轻快的灵魂乐铜管、吉他切分与清爽和声连接了 2010 年代独立场景与八十年代 City Pop 传统。', src.theShow],
  ['satellite-lovers', 'Satellite Lovers', 'サテライト・ラヴァーズ', 'Satellite Lovers', ['池内美加', 'Mica Ikeuchi', 'Sons of 1973'], 1994, indie, -48, 16, 'consensus',
    '由涩谷原生唱作人池内美加领衔的「最后涩谷系」三人组，将 70 年代原声灵魂乐与 90 年代 Hip-Hop/Acid Jazz 律动结合；2024 年因《Sons of 1973》算法翻红风靡全球。', src.sons73],
  ['himiko-kikuchi', '菊池ひみこ', '菊池ひみこ', 'Himiko Kikuchi', ['Kikuchi Himiko', 'Flying Beagle'], 1980, fusion, -74, 34, 'consensus',
    '爵士钢琴与键盘演奏家，以高速灵动的键盘切分与热辣铜管融合爵士闻名，1987 年《FLYING BEAGLE》成为海外听众最热衷的日本 Fusion 周边神专。', src.flyingBeagle],
  // 6 Core Tokyo Studio Legends (hubs)
  ['tatsuo-hayashi', '林立夫', '林立夫', 'Tatsuo Hayashi', ['Hayashi Tatsuo', 'ティン・パン・アレー'], 1973, groove, -46, 12, 'consensus',
    'Tin Pan Alley 核心鼓手，从荒井由实、细野晴臣、大泷咏一到松原美纪、大贯妙子，他松弛而富有弹性的鼓点塑造了七八十年代日本都市流行的底层律动。', src.hayashiT, true],
  ['shuichi-murakami', '村上“Ponta”秀一', '村上“ポンタ”秀一', 'Shuichi "Ponta" Murakami', ['村上秀一', 'Ponta Murakami', 'ポンタ'], 1973, fusion, -68, -14, 'consensus',
    '参与数千张唱片的日本传奇鼓手，横跨红色鸟、渡边贞夫、吉田美奈子、山下达郎与角松敏生的录音现场，为都会流行注入深厚的爵士放克张力。', src.ponta, true],
  ['masaki-matsubara', '松原正树', '松原正樹', 'Masaki Matsubara', ['Matsubara Masaki', 'PARACHUTE'], 1977, fusion, -58, -10, 'consensus',
    '融合乐队 PARACHUTE 核心吉他手，常年坐镇松原美纪、寺尾聪、杏里与松田圣子的录音室，以干净凌厉的切分扫弦和抒情独奏定义八十年代都会吉他声。', src.matsubaraM, true],
  ['tsuyoshi-kon', '今刚', '今剛', 'Tsuyoshi Kon', ['Kon Tsuyoshi', 'PARACHUTE'], 1978, fusion, -54, -22, 'consensus',
    '与松原正树并肩活跃于 PARACHUTE 和井上鉴班底的顶级录音室吉他手，在寺尾聪《Reflections》及大量八十年代 AOR 唱片中贡献极具空间感的电吉他织体。', src.konT, true],
  ['motoki-funayama', '船山基纪', '船山基紀', 'Motoki Funayama', ['Funayama Motoki'], 1976, kayo, 12, -26, 'consensus',
    '七八十年代最具代表性的日本流行编曲家之一，擅长以宏阔弦乐、精准铜管与紧凑 AOR 节奏组把主流歌谣曲升级为华丽的都市音响。', src.funayama, true],
  ['masaaki-omura', '大村雅朗', '大村雅朗', 'Masaaki Omura', ['Omura Masaaki'], 1978, kayo, 4, 16, 'consensus',
    '八十年代流行编曲大师，为松田圣子、八神纯子、大泽誉志幸、渡边美里打造了无数兼具透明合成器层次与精致流行结构的经典编配。', src.omuraM, true],
];

type AlbumRow = readonly [
  artists: string | string[],
  id: string, zh: string, ja: string, en: string, aliases: string[],
  year: number, branch: string, x: number, y: number, confidence: Confidence, note: string, source: string,
];

const albums: AlbumRow[] = [
  // Kingo Hamada (4)
  ['kingo-hamada', 'manhattan-in-the-rain', 'Manhattan in the Rain', 'Manhattan in the Rain', 'Manhattan in the Rain', ['マンハッタン・イン・ザ・レイン', 'Hotel California'], 1980, groove, -40, -56, 'consensus',
    '滨田金吾 1980 年首张个人专辑。以雨夜都会为主题，柔和的电钢琴、弦乐与中板节奏组让流畅旋律自然落入夜间 AOR 氛围。', src.manhattan],
  ['kingo-hamada', 'gentle-travelin', "Gentle Travelin'", "GENTLE TRAVELIN'", "Gentle Travelin'", ['ジェントル・トラベリン', 'Sentimental'], 1981, coast, -44, 34, 'consensus',
    '1981 年第二作转向开阔明朗的旅途与微风感，清爽的吉他伴奏与轻盈和声呈现出日间都会的另一面。', src.gentle],
  ['kingo-hamada', 'midnight-cruisin', "Midnight Cruisin'", "Midnight Cruisin'", "Midnight Cruisin'", ['ミッドナイト・クルージン', '街のドルフィン', 'Dolphin in Town'], 1982, groove, -46, -68, 'consensus',
    '1982 年最具代表性的夜色名盘。开场《街のドルフィン》与标题曲《Midnight Cruisin’》以绵密贝斯线、萨克斯与霓虹质感成为 City Pop 夜间巡航的典范。', src.cruisin],
  ['kingo-hamada', 'mugshot', 'MUGSHOT', 'MUGSHOT', 'MUGSHOT', ['マグショット', 'Gatsby Woman'], 1983, groove, -48, -52, 'consensus',
    '1983 年专辑进一步强化合成器与干脆鼓点，在硬朗节拍里保持着滨田金吾标志性的优雅都市旋律。', src.mugshot],

  // Yumi Arai / Matsutoya (4) — bridging her 1975→1989 City Pop golden era
  ['arai-yumi', '14th-moon', '14番目の月', '14番目の月', 'The 14th Moon', ['十四番目の月', '中央フリーウェイ', 'Chuo Freeway', 'さみしさのゆくえ'], 1976, groove, 18, -14, 'consensus',
    '荒井由实名义的最后一张专辑。其中《中央フリーウェイ》以高速路夜景、松任谷正隆的精致键盘与林立夫的弹性鼓点成为早期 City Pop 的里程碑。', src.moon14],
  ['arai-yumi', 'ryusenkei-80', "流線形'80", "流線形'80", "Ryusenkei '80", ['Streamline 80', '埠頭を渡る風', 'キャサリン'], 1978, groove, -6, 18, 'consensus',
    '婚后以松任谷由实名义推出的关键转折作。《埠頭を渡る風》把海湾风声、流畅弦乐与鲜明舞动节奏融为一体，预演了八十年代的度假都会听感。', src.ryu80],
  ['arai-yumi', 'surf-and-snow', 'SURF & SNOW', 'SURF & SNOW', 'SURF & SNOW', ['サーフ・アンド・スノー', '恋人がサンタクロース', 'サーフ天国、スキー天国'], 1980, coast, -12, 64, 'consensus',
    '以海滨冲浪与冬日雪场并置的概念专辑，收录《恋人がサンタクロース》等名曲，正式确立八十年代日本都市度假文化的音乐范本。', src.surfSnow],
  ['arai-yumi', 'pearl-pierce', 'PEARL PIERCE', 'PEARL PIERCE', 'PEARL PIERCE', ['パール・ピアス', 'ようこそ輝く時間へ', '真珠のピアス'], 1982, groove, -16, -24, 'consensus',
    '1982 年专辑将细腻的女性都市情感与八十年代高水准录音室声场结合，《真珠のピアス》与《DANG DANG》展现了成熟冷冽的都会质感。', src.pearl],

  // Tatsuro Yamashita (4)
  ['tatsuro', 'circus-town', 'Circus Town', 'CIRCUS TOWN', 'Circus Town', ['サーカス・タウン', 'Windy Lady', 'Last Step'], 1976, groove, -74, -18, 'consensus',
    '山下达郎 1976 年首张个人专辑，分赴纽约与洛杉矶录制，与当地灵魂乐/爵士乐手合作完成《Windy Lady》等曲，确立了高密度节奏组的美学。', src.circus],
  ['tatsuro', 'go-ahead', 'Go Ahead!', 'GO AHEAD!', 'Go Ahead!', ['ゴー・アヘッド', 'Bomber', 'Paper Doll', 'Let’s Dance Baby'], 1978, groove, -78, -28, 'consensus',
    '1978 年第四张专辑，《Bomber》在大阪迪斯科舞厅意外走红，密集的贝斯切分与层叠人声成为日后放克系 City Pop 的关键模板。', src.goAhead],
  ['tatsuro', 'big-wave', 'Big Wave', 'BIG WAVE', 'Big Wave', ['ビッグ・ウェイブ', 'The Theme from Big Wave', 'Magic Ways'], 1984, coast, -82, 88, 'consensus',
    '1984 年冲浪纪录片原声与海滩男孩致敬企划，A 面原创曲与 B 面多声部翻唱把夏日海岸与美式冲浪和声推向极致纯度。', src.bigWave],
  ['tatsuro', 'pocket-music', 'Pocket Music', 'POCKET MUSIC', 'Pocket Music', ['ポケット・ミュージック', '土曜日の恋人', '風の回廊'], 1986, groove, -56, -24, 'consensus',
    '1986 年全面转向数字录音与精密合成器编程的作品，在《土曜日の恋人》和《風の回廊》中把流行旋律打磨出清澈冷静的后期都会质感。', src.pocketMusic],

  // Anri (4)
  ['anri', 'bi-ki-ni', 'Bi・Ki・Ni', 'Bi・Ki・Ni', 'Bi・Ki・Ni', ['ビキニ', 'Good Bye Boogie Dance', 'Lady Sunshine'], 1983, coast, -68, 74, 'consensus',
    '1983 年夏日发行，角松敏生操刀 A 面全部五首快节奏舞曲与海岸曲目，以《Good Bye Boogie Dance》和《Last Summer Whisper》一举奠定杏里的夏季都市形象。', src.bikini],
  ['anri', 'coool', 'COOOL', 'COOOL', 'COOOL', ['クール', 'Bring Me to the Dancenight', 'Surprise of Summer'], 1984, groove, -72, 42, 'consensus',
    '继《Timely!!》之后角松敏生再度全盘制作并在洛杉矶混音的作品，铜管、贝斯与舞池节拍更加饱满华丽。', src.coool],
  ['anri', 'wave-anri', 'WAVE', 'WAVE', 'WAVE', ['ウェーブ', '16 Beat', 'Groove A-Go-Go'], 1985, coast, -66, 54, 'consensus',
    '1985 年专辑邀请多位洛杉矶融合与灵魂乐手参与，以《16 Beat》等曲目把海滨节奏延伸至更精致的八十年代中期舞曲框架。', src.waveAnri],
  ['anri', 'summer-farewells', 'SUMMER FAREWELLS', 'SUMMER FAREWELLS', 'Summer Farewells', ['サマー・フェアウェルズ', 'Surf & Tears'], 1987, coast, -58, 48, 'consensus',
    '1987 年夏季专辑在晚夏告别的情绪里融入更克制的合成器与电吉他层次，呈现杏里后期成熟优雅的海岸都市声景。', src.summerFare],

  // Toshiki Kadomatsu (2)
  ['kadomatsu', 'weekend-fly-to-the-sun', 'Weekend Fly to the Sun', 'WEEKEND FLY TO THE SUN', 'Weekend Fly to the Sun', ['ウィークエンド・フライ・トゥ・ザ・サン', 'Office Lady', 'Rush Hour'], 1982, coast, -76, 62, 'consensus',
    '角松敏生 1982 年第二作远赴洛杉矶录制，与当地顶级录音室乐手合作，在《Office Lady》与《Space Scraper》里释放出耀眼的西海岸阳光放克。', src.weekendFly],
  ['kadomatsu', 'on-the-city-shore', 'On the City Shore', 'ON THE CITY SHORE', 'On the City Shore', ['オン・ザ・シティ・ショア', 'Off Shore', 'Take You to the Sky High'], 1983, coast, -74, 46, 'consensus',
    '1983 年首张由角松敏生完全自主制作的作品，把海滨假日、夜间兜风与舞池放克紧密缝合，是迈向《After 5 Clash》的关键一步。', src.cityShore],

  // Seiko Matsuda (3)
  ['seiko-matsuda', 'pineapple', 'Pineapple', 'Pineapple', 'Pineapple', ['パイナップル', '赤いスイートピー', '渚のバルコニー', 'レモネードの夏'], 1982, coast, 16, 68, 'consensus',
    '松本隆全碟填词，汇集吴田轻穗（松任谷由实）、大泷咏一、细野晴臣、财津和夫与松任谷正隆/大村雅朗编曲，是 City Pop 顶级班底进入主流流行史的巅峰交汇。', src.pineapple],
  ['seiko-matsuda', 'candy', 'Candy', 'Candy', 'Candy', ['キャンディ', '黄色いカーディガン', 'ブルージュの鐘', '野ばらのエチュード'], 1982, kayo, 18, 22, 'consensus',
    '1982 年秋推出，细野晴臣、大泷咏一、杉真理、南佳孝、财津和夫联袂作曲并由大村雅朗精雕编曲，展现出极高水准的八十年代东京录音室流行工艺。', src.candy],
  ['seiko-matsuda', 'utopia', 'Utopia', 'ユートピア', 'Utopia', ['天国のキッス', 'セイシェルの夕陽', 'マイアミ午前5時', '秘密の花園'], 1983, coast, 14, 58, 'consensus',
    '收录细野晴臣作曲的《天国のキッス》与大村雅朗编曲的《セイシェルの夕陽》《マイアミ午前5時》，以度假岛屿与异国海风构建精致的八十年代主流听觉。', src.utopia],

  // Akina Nakamori (1)
  ['akina-nakamori', 'crimson', 'CRIMSON', 'CRIMSON', 'Crimson', ['クリムゾン', 'OH NO, OH YES!', '駅', '約束', 'ミック・ジャガーに微笑みを'], 1986, groove, 12, -74, 'consensus',
    '1986 年冬推出，全碟由竹内玛莉亚与小林明子两翼供曲，《OH NO, OH YES!》与原版《駅》在深邃克制的编配中勾勒出最浓郁的东京午夜女声氛围。', src.crimson],

  // Mariya Takeuchi (3)
  ['takeuchi', 'university-street', 'University Street', 'UNIVERSITY STREET', 'University Street', ['ユニヴァーシティ・ストリート', 'ドリーム・オブ・ユー', 'ブルー・ホライズン'], 1979, coast, -36, 38, 'consensus',
    '1979 年第二作汇聚山下达郎、细野晴臣、杉真理、林哲司等作者，把校园青春与七十年代末东京都会轻盈的西海岸风情自然融汇。', src.univStreet],
  ['takeuchi', 'love-songs-takeuchi', 'Love Songs', 'LOVE SONGS', 'Love Songs', ['ラヴ・ソングス', '不思議なピーチパイ', 'September'], 1980, kayo, -22, 24, 'consensus',
    '1980 年首登 Oricon 冠军的作品，收录松本隆与林哲司打造的《September》及加藤和彦作曲的《不思議なピーチパイ》，流行度与都会编配兼备。', src.loveSongs],
  ['takeuchi', 'miss-m', 'Miss M', 'Miss M', 'Miss M', ['ミス・エム', 'Sweetest Music', 'Morning Glory', 'Every Night'], 1980, groove, -62, -16, 'consensus',
    '1980 年冬发行，A 面远赴洛杉矶邀请 TOTO 核心成员与 David Foster 操刀，B 面由山下达郎、林哲司、安部恭弘在东京录制，构成跨太平洋的 AOR 对照样本。', src.missM],

  // Tatsuhiko Yamamoto (2)
  ['tatsuhiko-yamamoto', 'i-love-you-so', 'I LOVE YOU SO', 'I LOVE YOU SO', 'I Love You So', ['アイ・ラヴ・ユー・ソー', 'LAST GOOD-BYE', '午後の休息'], 1982, groove, -28, -62, 'consensus',
    '1982 年加入东芝 EMI 后的关键代表作，以优雅钢琴、松弛电吉他与克制人声刻画东京深夜的都市情调，《LAST GOOD-BYE》尤为经典。', src.iLoveYouSo],
  ['tatsuhiko-yamamoto', 'martini-hour', 'Martini Hour', 'Martini Hour', 'Martini Hour', ['マティーニ・アワー', 'My Marine Marilyn', 'ある日この夏'], 1983, groove, -30, -56, 'consensus',
    '1983 年专辑在鸡尾酒时光与夏夜微风的意象里平衡了精致 AOR 编配与动听的日语副歌，是八十年代都会男声的重要拼图。', src.martini],

  // Yasuhiro Abe (2)
  ['yasuhiro-abe', 'hold-me-tight', 'Hold Me Tight', 'Hold Me Tight', 'Hold Me Tight', ['ホールド・ミー・タイト', 'CAFE FLAMINGO', 'We Got It!'], 1983, groove, -36, -34, 'consensus',
    '安部恭弘 1983 年出道专辑，井上鉴与清水信之参与编曲，《CAFE FLAMINGO》等曲以清透声线与摩登律动立起八十年代雅致男声典范。', src.holdMe],
  ['yasuhiro-abe', 'moderato', 'Moderato', 'Moderato', 'Moderato', ['モデラート', 'Rainy Day Girl', 'ジュリエット'], 1984, groove, -34, -44, 'consensus',
    '1984 年第二作更显松弛从容，柔顺的电钢琴、管乐点缀与细腻和声铺陈出雨夜都市的优雅中板律动。', src.moderato],

  // Masamichi Sugi & Niagara Triangle Vol. 2 (3)
  ['masamichi-sugi', 'overlap', 'OVERLAP', 'OVERLAP', 'Overlap', ['オーバーラップ', 'バカンスはいつも雨', 'Hold On'], 1982, coast, -26, 44, 'consensus',
    '杉真理 1982 年代表作，收录《バカンスはいつも雨》等曲，以丰富的多声部和声与清爽吉他勾勒出带点英式流行机智的都市夏日。', src.overlap],
  ['masamichi-sugi', 'star-gazers', 'STARGAZER', 'STARGAZER', 'Stargazer', ['スターゲイザー', 'サマー・タイム・ブルース'], 1983, groove, -30, -16, 'consensus',
    '1983 年专辑转向更饱满的八十年代录音室声场，在明亮副歌与夜色合成器之间保持轻盈的都会流线感。', src.stargazer],
  [['niagara-triangle', 'ohtaki', 'motoharu-sano', 'masamichi-sugi'], 'niagara-triangle-vol2', 'Niagara Triangle Vol. 2', 'NIAGARA TRIANGLE Vol.2', 'Niagara Triangle Vol. 2', ['ナイアガラ・トライアングル Vol.2', 'A面で恋をして', '彼女はデリケート'], 1982, coast, -34, 52, 'consensus',
    '1982 年由大泷咏一、佐野元春与杉真理三人联手的传奇企划。开篇合唱曲《A面で恋をして》以华丽音墙与夏日活力成为八十年代流行史的标志。', src.nt2],

  // Izumi Kobayashi (1)
  ['izumi-kobayashi', 'coconuts-high', 'Coconuts High', 'Coconuts High', 'Coconuts High', ['ココナッツ・ハイ', 'Crazy Love', 'Coconuts High'], 1981, coast, -62, 78, 'consensus',
    '小林泉美 1981 年首张个人大碟，把热带打击乐、雷鬼切分与俏皮合成器融入阳光海岸，充满跳脱而摩登的八十年代度假气息。', src.coconuts],

  // Kimiko Kasai (1)
  ['kimiko-kasai', 'tokyo-special', 'Tokyo Special', 'TOKYO SPECIAL', 'Tokyo Special', ['トーキョー・スペシャル', 'バイブレイション', 'Love Celebration'], 1977, fusion, -68, -26, 'consensus',
    '1977 年跨界灵魂爵士名盘，山下达郎作曲《バイブレイション》、矢野显子与铃木茂等助阵，在深夜东京的醇厚律动与爵士即兴间游刃有余。', src.tokyoSpecial],

  // Hosono / Suzuki / Yamashita — Pacific (1)
  [['hosono', 'suzuki', 'tatsuro'], 'pacific', 'PACIFIC', 'PACIFIC', 'Pacific', ['パシフィック', 'Cosmic Surfin', 'Kiska', 'Nostalgia of Island'], 1978, coast, -74, 94, 'consensus',
    'CBS/Sony Sound Image 系列核心器乐名盘，细野晴臣、铃木茂与山下达郎三人共同书写南太平洋与夏威夷热带度假声景，深刻影响了后世海岸 City Pop 想象。', src.pacific],

  // Miki Matsubara (2)
  ['miki', 'who-are-you', 'Who Are You?', 'Who Are You?', 'Who Are You?', ['フー・アー・ユー', 'Neat な午後3時', 'Jazzy Night'], 1980, groove, -52, -32, 'consensus',
    '松原美纪 1980 年第二作延续《Pocket Park》的都会神采，在《Jazzy Night》等曲里进一步展示她在爵士放克与明快女声之间的收放自如。', src.whoAreYou],
  ['miki', 'cupid', 'Cupid', '―CUPID―', 'Cupid', ['キューピッド', 'ニートな午後3時', 'Cupid'], 1981, groove, -46, -24, 'consensus',
    '1981 年第三作收录三浦德子填词、小田裕一郎作曲、大村雅朗编曲的《ニートな午後3時》，将明朗都会节奏与细密铜管编配推向新高度。', src.cupid],

  // Junko Ohashi (1)
  ['junko-ohashi', 'magical', 'MAGICAL', 'MAGICAL', 'Magical', ['マジカル', 'Telephone Number', 'I Love You So', '大橋純子の世界III'], 1984, groove, -64, -52, 'consensus',
    '1984 年精选辑汇集《Telephone Number》与《I Love You So》等灵魂放克代表作，饱满的声乐爆发力与厚实舞池贝斯令其在全球再发现潮中地位极高。', src.magical],

  // Junko Yagami (1)
  ['junko-yagami', 'mr-metropolis', 'Mr.メトロポリス', 'Mr.メトロポリス', 'Mr. Metropolis', ['ミスター・メトロポリス', 'パープルタウン', 'ポーラー・スター'], 1980, groove, -24, -42, 'consensus',
    '八神纯子 1980 年专辑，在大村雅朗等编曲加持下把《ポーラー・スター》等明快唱段与华丽的都市律动结合，开启她向都会流行演进的序幕。', src.mrMetro],

  // Taeko Onuki (2)
  ['onuki', 'aventure', 'AVENTURE', 'AVENTURE', 'Aventure', ['アヴァンチュール', '恋人達の明日', 'サマー・コネクション'], 1981, groove, -22, -26, 'consensus',
    '大贯妙子欧洲三部曲第二作，坂本龙一、加藤和彦与大村宪司联手编配，在轻盈的法式流行与都会浪漫之间取得细腻平衡。', src.aventure],
  ['onuki', 'signifie', 'SIGNIFIE', 'SIGNIFIE', 'Signifie', ['シニフィエ', '夏に恋する女たち', 'テディ・ベア'], 1983, groove, -26, -34, 'consensus',
    '1983 年专辑由坂本龙一担纲核心编曲，《夏に恋する女たち》以冷冽透明的合成器与克制人声定格出八十年代东京夏夜的诗意氛围。', src.signifie],

  // Minako Yoshida (1)
  ['yoshida-minako', 'lets-do-it', '爱は思うまま', '愛は思うまま', "Let's Do It", ['愛は思うまま', '時よ', '海', '恋の手ほどき'], 1978, groove, -76, -36, 'consensus',
    '1978 年远赴洛杉矶由灵魂乐编曲大师 Gene Page 联合制作，山下达郎参与作曲，吉田美奈子醇厚有力的灵魂女声在美日顶尖节奏组衬托下熠熠生辉。', src.letsDoIt],

  // Kaoru Sudo (1)
  ['kaoru-sudo', 'chefs-special', "Chef's Special", "CHEF'S SPECIAL", "Chef's Special", ['シェフズ・スペシャル', 'あなただけ I LOVE YOU', '恋のビーチドライバー'], 1980, coast, 4, 42, 'consensus',
    '须藤薰 1980 年出道作，松任谷正隆全碟编曲制作、杉真理贡献多首主打曲，甜美透明的复古和声与轻盈节奏散发纯正的八十年代初海岸流行感。', src.chefs],

  // Tohoku Shinkansen (1)
  ['tohoku-shinkansen', 'thru-traffic', 'THRU TRAFFIC', 'THRU TRAFFIC', 'Thru Traffic', ['スルー・トラフィック', 'Summer Touches You', '心のままに'], 1982, groove, -48, 22, 'consensus',
    '鸣海宽与山川惠津子 1982 年唯一专辑。《Summer Touches You》与《心のままに》以晶莹吉他、松弛电钢琴和细腻男女和声在黑胶收藏界享有传奇地位。', src.thruTraffic],

  // Kiyotaka Sugiyama & Omega Tribe / 1986 Omega Tribe / Solo (4)
  ['omega-tribe', 'rivers-island', "River's Island", "RIVER'S ISLAND", "River's Island", ['リヴァーズ・アイランド', '君のハートはマリンブルー', 'Asphalt Lady'], 1984, coast, -36, 46, 'consensus',
    '1984 年第二作延续林哲司作曲与编曲体系，在《君のハートはマリンブルー》的清爽海风与《Asphalt Lady》的都市夜色之间自如切换。', src.riversIsland],
  ['omega-tribe', 'first-finale', 'FIRST FINALE', 'FIRST FINALE', 'First Finale', ['ファースト・フィナーレ', 'ガラスのPALM TREE'], 1985, coast, -34, 38, 'consensus',
    '杉山清贵 & Omega Tribe 1985 年告别专辑，集林哲司制作美学之大成，《ガラスのPALM TREE》在明亮海岸旋律中带出一丝晚夏回望的余韵。', src.firstFinale],
  ['omega-1986', 'navigator', 'Navigator', 'Navigator', 'Navigator', ['ナビゲーター', '君は1000%', 'Cosmic Love'], 1986, groove, -42, 24, 'consensus',
    'Carlos Toshiki 接棒主唱后的 1986 年首作，《君は1000%》以清亮合成铜管、紧凑低音与透明唱腔成为八十年代中期都会流行的全民金曲。', src.navigator],
  ['sugiyama', 'realtime-to-paradise', 'realtime to paradise', 'realtime to paradise', 'realtime to paradise', ['リアルタイム・トゥ・パラダイス', '最後のHoly Night', '水の中のAnswer'], 1987, coast, -38, 52, 'consensus',
    '杉山清贵单飞后 1987 年巅峰专辑，收录《最後のHoly Night》与《水の中のAnswer》，以精致合成器与辽阔声线拓宽了海岸都会流行的版图。', src.realtime],

  // JADOES (1)
  ['jadoes', 'its-friday', "It's Friday", "IT'S FRIDAY", "It's Friday", ['イッツ・フライデー', 'Friday Night'], 1986, groove, -68, -46, 'consensus',
    '角松敏生制作的 1986 年出道专辑，紧凑的合成贝斯、电吉他切分与周末夜生活主题直指八十年代后期东京舞池系 Boogie 律动。', src.itsFriday],

  // Miho Nakayama (1)
  ['miho-nakayama', 'catch-the-nite', 'CATCH THE NITE', 'CATCH THE NITE', 'Catch the Nite', ['キャッチ・ザ・ナイト', 'You’re My Only Shinin’ Star', 'Get Your Love Tonight'], 1988, groove, -32, -48, 'consensus',
    '1988 年由角松敏生全盘包办制作、词曲与编配的经典作，《You’re My Only Shinin’ Star》与强劲舞曲曲目令主流偶像专辑达到罕见的 City Pop 完整度。', src.catchNite],

  // Toshinobu Kubota (1)
  ['toshinobu-kubota', 'shake-it-paradise', 'Shake It Paradise', 'SHAKE IT PARADISE', 'Shake It Paradise', ['シェイク・イット・パラダイス', '流星のサドル', 'Missing'], 1986, groove, -76, -42, 'consensus',
    '久保田利伸 1986 年首张个人专辑，以《流星のサドル》的凌厉放克切分与《Missing》的都市慢板抒情宣告日本都会流行步入 R&B 新阶段。', src.shakeParadise],

  // Meiko Nakahara (1)
  ['meiko-nakahara', 'mint-nakahara', 'Mint', 'ミ・ン・ト', 'Mint', ['ミント', '月夜に気をつけて!', 'ジャグラー'], 1983, groove, -44, -22, 'consensus',
    '中原芽衣子 1983 年第三张专辑，在拉丁打击乐、俐落合成器与都市俏皮旋律间自由穿梭，衔接起《Friday Magic》与《LOTOS》的黄金创作期。', src.mintNakahara],

  // Ginji Ito (2)
  ['ginji', 'deadly-drive', 'Deadly Drive', 'DEADLY DRIVE', 'Deadly Drive', ['デッドリー・ドライブ', '風になれるなら', 'こぬか雨'], 1977, groove, -48, 12, 'consensus',
    '伊藤银次 1977 年个人首作，邀集坂本龙一、大贯妙子、高桥幸宏等录音室好友，其中《こぬか雨》以细腻切分节奏和清爽吉他成为七十年代都会流行名曲。', src.deadlyDrive],
  ['ginji', 'baby-blue-ginji', 'BABY BLUE', 'BABY BLUE', 'Baby Blue', ['ベイビー・ブルー', '雨のステラ', 'Baby Blue'], 1982, coast, -34, 34, 'consensus',
    '1982 年专辑转向明快透亮的八十年代吉他流行与都市微风感，《雨のステラ》等曲尽显伊藤银次细腻而爽朗的旋律笔触。', src.babyBlue],

  // Motoharu Sano (1)
  ['motoharu-sano', 'someday-sano', 'SOMEDAY', 'SOMEDAY', 'Someday', ['サムデイ', 'ダウンタウン・ボーイ', 'ナイト・ライフ'], 1982, groove, -24, -18, 'consensus',
    '佐野元春 1982 年代表作，大村雅朗参与弦乐与管乐编配，以饱满的城市叙事与明朗节奏架起八十年代都会摇滚与流行之间的桥梁。', src.somedaySano],

  // Junichi Inagaki (1)
  ['junichi-inagaki', 'personally-inagaki', 'Personally', 'Personally', 'Personally', ['パーソナリー', 'オーシャン・ブルー', '夏のクラクション'], 1984, kayo, 14, -36, 'consensus',
    '稻垣润一 1984 年第四作，收录松任谷由实作曲的《オーシャン・ブルー》与筒美京平作曲的《夏のクラクション》，将海滨回望与夜间都会 AOR 融于一炉。', src.personally],

  // Masayuki Suzuki (1)
  ['masayuki-suzuki', 'mother-of-pearl', 'mother of pearl', 'mother of pearl', 'mother of pearl', ['マザー・オブ・パール', 'ガラス越しに消えた夏', 'Guilty'], 1986, groove, -22, -48, 'consensus',
    '1986 年单飞首作，山下达郎、佐藤博、大泽誉志幸联袂供曲或编曲，《ガラス越しに消えた夏》与《Guilty》成为成熟都会灵魂男声的范本。', src.motherPearl],

  // 1990s–2010s Neo-City Pop Lineage (3)
  ['naoko-gushima', 'miss-g', 'miss.G', 'miss.G', 'miss.G', ['ミス・ジー', 'Candy', 'Love Song'], 1996, indie, -46, -38, 'consensus',
    '具岛直子 1996 年首张专辑，收录极简而性感的都会灵魂名曲《Candy》，在九十年代电子浪潮之外延续了温润通透的 City Pop 血脉。', src.missG],
  ['cero', 'obscure-ride', 'Obscure Ride', 'Obscure Ride', 'Obscure Ride', ['オブスキュア・ライド', 'Summer Soul', 'Orphans'], 2015, indie, -54, -22, 'consensus',
    '2015 年现代东京都市音乐代表作，《Summer Soul》与《Orphans》以黑人音乐复合节拍与精致编配重新激活日语都市流行的当代生命力。', src.obscureRide],
  ['lucky-tapes', 'the-show-lucky', 'The SHOW', 'The SHOW', 'The SHOW', ['ザ・ショウ', 'Touch!', 'Gun'], 2015, indie, -58, 28, 'consensus',
    '2015 年首张全长专辑以紧凑铜管、轻快贝斯与摩登和声勾勒出 2010 年代东京青年眼中的清爽都会律动。', src.theShow],
  // Gemini conversation spotlight classics (6)
  ['satellite-lovers', 'sons-of-1973', 'Sons of 1973', 'Sons of 1973', 'Sons of 1973', ['サンズ・オブ・1973', '外はいい天気', 'Best Friend'], 1996, indie, -48, 18, 'consensus',
    '1996 年发行的涩谷系原声灵魂乐名盘，收有 Happy End《外はいい天気》翻唱与村田阳一铜管编排；2024 年夏在 YouTube 算法推送下引爆海外黑胶复刻热潮。', src.sons73],
  ['himiko-kikuchi', 'flying-beagle', 'FLYING BEAGLE', 'FLYING BEAGLE', 'Flying Beagle', ['フライング・ビーグル', 'Look Your Back!', 'Sand Storm'], 1987, fusion, -78, 36, 'consensus',
    '菊池ひみこ 1987 年爵士融合名盘，灵动的合成器与放克钢琴切分交织出极高能量的器乐编排，在当代海外 City Pop 周边听众群中口碑极高。', src.flyingBeagle],
  ['hosono', 'tropical-dandy', 'TROPICAL DANDY', 'TROPICAL DANDY', 'Tropical Dandy', ['トロピカル・ダンディー', '北京ダック', 'ハリケーン・ドロシー'], 1975, coast, -52, 68, 'consensus',
    '细野晴臣「热带三部曲」首作，以异域情调、拉丁摇摆与松弛的 Tin Pan Alley 节奏开启了日本流行乐面向南洋与海岛的度假想象。', src.tropicalDandy],
  ['hosono', 'taian-yoko', '泰安洋行', '泰安洋行', 'Bon Voyage co.', ['タイアン・ヨウコウ', '蝶々さん', '香港ブルース', 'Roochoo Gumbo'], 1976, coast, -50, 74, 'consensus',
    '「热带三部曲」第二作，将冲绳音阶、新奥尔良风味、波萨诺瓦与幽默的港口异域风情融成极具辨识度的海港拼贴美学。', src.taianYoko],
  ['toshinobu-kubota', 'such-a-funky-thang', 'Such a Funky Thang!', 'Such A Funky Thang!', 'Such a Funky Thang!', ['Dance If You Want It', 'Indigo Waltz'], 1988, groove, -80, -48, 'consensus',
    '1988 年直逼百万销量的八十年代末都会放克里程碑，以强劲的新杰克摇摆与灵魂假声把日本黑人律动流行推入全民主流市场。', src.funkyThang],
  ['takeuchi', 'quiet-life', 'Quiet Life', 'Quiet Life', 'Quiet Life', ['クワイエット・ライフ', '家へ帰ろう', 'シングル・アゲイン', '告白'], 1992, kayo, -26, -14, 'consensus',
    '山下达郎全盘监制的 1992 年百万经典，《家へ帰ろう》与《シングル・アゲイン》延续八十年代都会工艺并自然衔接九十年代成人流行审美。', src.quietLife],
];

const events: AtlasNode[] = [
  {
    id: 'plastic-love-youtube-2017', kind: 'event',
    zh: '《Plastic Love》YouTube 算法爆红', ja: '「プラスティック・ラブ」YouTube 再評価', en: 'Plastic Love YouTube Viral Wave',
    aliases: ['Plastic Love', 'Plastic Lover', 'YouTube algorithm'],
    year: 2017, branch: net, x: 0, y: 0, confidence: 'verified',
    musicology_note: '2017 年 7 月，粉丝上传的竹内玛莉亚《Plastic Love》加长混音版在 YouTube 推荐算法中持续发酵，累计播放量突破数千万次，成为全球听众集中发现八十年代日本 City Pop 的标志性入口。',
    source: src.plasticWiki,
  },
  {
    id: 'stay-with-me-spotify-2020', kind: 'event',
    zh: '《真夜中のドア》登顶 Spotify 全球热传榜', ja: '「真夜中のドア」Spotify グローバルバイラル1位', en: 'Stay With Me Spotify Global Viral #1',
    aliases: ['Stay With Me', 'Mayonaka no Door', 'Spotify Viral 50'],
    year: 2020, branch: net, x: 0, y: 0, confidence: 'verified',
    musicology_note: '2020 年底，松原美纪 1979 年出道曲《真夜中のドア〜Stay With Me》经翻唱与短视频传播后连续十余日登顶 Spotify Global Viral 50，带动原厂牌 Pony Canyon 重新推进全球数字发行与黑胶再版。',
    source: src.stayWiki,
  },
  {
    id: 'sons-of-1973-youtube-2024', kind: 'event',
    zh: '《Sons of 1973》YouTube 算法翻红与复刻潮', ja: '『Sons of 1973』YouTube 再評価と復刻', en: 'Sons of 1973 Viral Rediscovery',
    aliases: ['Satellite Lovers', 'Sons of 1973', '最後の渋谷系'],
    year: 2024, branch: net, x: 0, y: 0, confidence: 'verified',
    musicology_note: '2024 年夏，沉寂近三十年的 1996 年涩谷系名盘《Sons of 1973》因 YouTube 推荐算法在北美等海外乐迷圈走红，促使索尼音乐于 2025 年全面上架全球流媒体并推出 CD 与黑胶复刻。',
    source: src.sons73,
  },
];

export const citypopCoreNodes: AtlasNode[] = [
  ...artists.map(([id, zh, ja, en, aliases, year, branch, x, y, confidence, musicology_note, source, hub]): AtlasNode =>
    hub ? { id, kind: 'artist', zh, ja, en, aliases, year, branch, x, y, confidence, musicology_note, source, hub }
        : { id, kind: 'artist', zh, ja, en, aliases, year, branch, x, y, confidence, musicology_note, source }
  ),
  ...albums.map(([, id, zh, ja, en, aliases, year, branch, x, y, confidence, musicology_note, source]): AtlasNode => ({
    id, kind: 'album', zh, ja, en, aliases, year, branch, x, y, confidence, musicology_note, source,
    commercial: 'unknown', revival: 'unknown', market_note: missingMarketNote,
  })),
  ...events,
];

type Link = readonly [from: string, to: string, role: Role, year: number, weight: number, confidence: Confidence, note: string, source: string];

const credits: Link[] = [
  // Tokyo studio legends wired into classic & new albums
  ['tatsuo-hayashi', 'tin-pan-alley', 'member', 1973, .98, 'verified', '林立夫与细野晴臣、铃木茂、松任谷正隆共同构成 Tin Pan Alley 核心演奏阵容。', src.hayashiT],
  ['tatsuo-hayashi', '14th-moon', 'drums', 1976, .95, 'verified', '担任《14番目の月》（含《中央フリーウェイ》）主力鼓手，塑造轻盈松弛的都会节拍。', src.hayashiT],
  ['tatsuo-hayashi', 'pocket-park', 'drums', 1980, .92, 'verified', '参与松原美纪《Pocket Park》录音室节奏组。', src.hayashiT],
  ['tatsuo-hayashi', 'long-vacation', 'drums', 1981, .92, 'verified', '参与大泷咏一《A Long Vacation》鼓组录音，奠定音墙底层的扎实律动。', src.hayashiT],
  ['shuichi-murakami', 'lets-do-it', 'drums', 1978, .92, 'verified', '村上“Ponta”秀一活跃于吉田美奈子与山下达郎七十年代末的灵魂乐录音。', src.ponta],
  ['shuichi-murakami', 'spacy', 'drums', 1977, .94, 'verified', '参与山下达郎《Spacy》录音室鼓组演奏，赋予专辑鲜明的放克律动。', src.ponta],
  ['shuichi-murakami', 'after-5-clash', 'drums', 1984, .92, 'verified', '在角松敏生《After 5 Clash》中奉献充满弹性的都市舞池鼓点。', src.ponta],
  ['masaki-matsubara', 'pocket-park', 'guitar', 1980, .94, 'verified', '担任松原美纪《真夜中のドア》等曲录音室吉他演奏，标志性干净切分塑造八十年代开端音色。', src.matsubaraM],
  ['masaki-matsubara', 'reflections', 'guitar', 1981, .92, 'verified', '参与寺尾聪《Reflections》电吉他录音。', src.matsubaraM],
  ['masaki-matsubara', 'pineapple', 'guitar', 1982, .9, 'verified', '参与松田圣子《Pineapple》录音室吉他伴奏。', src.matsubaraM],
  ['tsuyoshi-kon', 'reflections', 'guitar', 1981, .95, 'verified', '在寺尾聪《Reflections》与井上鉴的编配中贡献极具辨识度的电吉他独奏与织体。', src.konT],
  ['tsuyoshi-kon', 'shylights', 'guitar', 1983, .9, 'verified', '参与稻垣润一《Shylights》录音室吉他演奏。', src.konT],
  ['tsuyoshi-kon', 'hold-me-tight', 'guitar', 1983, .9, 'verified', '在安部恭弘出道作《Hold Me Tight》中与井上鉴班底共同搭建清透吉他声场。', src.konT],
  ['motoki-funayama', 'shylights', 'arrangement', 1983, .96, 'verified', '编曲《ドラマティック・レイン》，以精准的 AOR 律动衬托稻垣润一的流行副歌。', src.funayama],
  ['motoki-funayama', 'personally-inagaki', 'arrangement', 1984, .92, 'verified', '参与稻垣润一《Personally》编曲制作，强化都市舒缓氛围。', src.funayama],
  ['masaaki-omura', 'pineapple', 'arrangement', 1982, .96, 'verified', '编曲《赤いスイートピー》等名曲，将精致录音室声场带入主流流行榜首。', src.omuraM],
  ['masaaki-omura', 'candy', 'arrangement', 1982, .95, 'verified', '担任松田圣子《Candy》核心编曲人，为细野晴臣、杉真理等作者的曲目统一透明听感。', src.omuraM],
  ['masaaki-omura', 'utopia', 'arrangement', 1983, .96, 'verified', '编曲《セイシェルの夕陽》《マイアミ午前5時》等度假都会佳作。', src.omuraM],
  ['masaaki-omura', 'cupid', 'arrangement', 1981, .94, 'verified', '编曲松原美纪代表单曲《ニートな午後3時》。', src.omuraM],
  ['masaaki-omura', 'mr-metropolis', 'arrangement', 1980, .92, 'verified', '为八神纯子《Mr.メトロポリス》多首主打曲编配铜管与都市节奏组。', src.omuraM],
  ['masaaki-omura', 'someday-sano', 'arrangement', 1982, .92, 'verified', '参与佐野元春《SOMEDAY》弦乐与管乐编配。', src.omuraM],

  // Key cross-artist writing, production & arrangement links across the 60 new albums
  ['matsutoya', '14th-moon', 'arrangement', 1976, .96, 'verified', '松任谷正隆担任《14番目の月》全碟编曲。', src.moon14],
  ['matsutoya', 'ryusenkei-80', 'arrangement', 1978, .96, 'verified', '松任谷正隆担任《流線形’80》编曲与制作，强化都市节奏感。', src.ryu80],
  ['matsutoya', 'surf-and-snow', 'arrangement', 1980, .96, 'verified', '松任谷正隆操刀《SURF & SNOW》编曲，勾勒度假季节声景。', src.surfSnow],
  ['matsutoya', 'pearl-pierce', 'arrangement', 1982, .96, 'verified', '松任谷正隆编曲制作《PEARL PIERCE》。', src.pearl],
  ['matsutoya', 'chefs-special', 'production', 1980, .95, 'verified', '松任谷正隆担任须藤薰出道作《Chef’s Special》编曲与声音制作。', src.chefs],
  ['masamichi-sugi', 'chefs-special', 'composition', 1980, .95, 'verified', '杉真理为须藤薰《Chef’s Special》创作多首主打旋律。', src.chefs],
  ['kadomatsu', 'bi-ki-ni', 'production', 1983, .98, 'verified', '角松敏生全盘负责《Bi・Ki・Ni》A 面词曲编配与制作。', src.bikini],
  ['kadomatsu', 'coool', 'production', 1984, .98, 'verified', '角松敏生担任杏里《COOOL》制作人并远赴洛杉矶混音。', src.coool],
  ['kadomatsu', 'its-friday', 'production', 1986, .96, 'verified', '角松敏生发掘并制作 JADOES 首张专辑《It’s Friday》。', src.itsFriday],
  ['kadomatsu', 'catch-the-nite', 'production', 1988, .98, 'verified', '角松敏生全盘制作中山美穗《CATCH THE NITE》并创作多首主打。', src.catchNite],
  ['matsumoto', 'pineapple', 'lyrics', 1982, .98, 'verified', '松本隆负责《Pineapple》全碟作词并统筹专辑视觉与叙事概念。', src.pineapple],
  ['arai-yumi', 'pineapple', 'composition', 1982, .96, 'verified', '松任谷由实以吴田轻穗名义为《Pineapple》创作《赤いスイートピー》《渚のバルコニー》。', src.pineapple],
  ['ohtaki', 'pineapple', 'composition', 1982, .94, 'verified', '大泷咏一参与《Pineapple》作曲，把 Niagara 音墙带入主流唱片。', src.pineapple],
  ['hosono', 'candy', 'composition', 1982, .94, 'verified', '细野晴臣为松田圣子《Candy》提供《ブルージュの鐘》等曲目。', src.candy],
  ['hosono', 'utopia', 'composition', 1983, .96, 'verified', '细野晴臣为《Utopia》创作主打曲《天国のキッス》。', src.utopia],
  ['matsumoto', 'candy', 'lyrics', 1982, .96, 'verified', '松本隆担任《Candy》主力作词。', src.candy],
  ['takeuchi', 'crimson', 'composition', 1986, .98, 'verified', '竹内玛莉亚为中森明菜《CRIMSON》创作《OH NO, OH YES!》《駅》等五首核心曲目。', src.crimson],
  ['tatsuro', 'miss-m', 'arrangement', 1980, .94, 'verified', '山下达郎参与竹内玛莉亚《Miss M》B 面东京录音编配与和声。', src.missM],
  ['hayashi', 'love-songs-takeuchi', 'composition', 1980, .96, 'verified', '林哲司为竹内玛莉亚《LOVE SONGS》创作代表单曲《September》。', src.loveSongs],
  ['hayashi', 'rivers-island', 'composition', 1984, .98, 'verified', '林哲司操刀杉山清贵 & Omega Tribe《River’s Island》主力作曲与编曲。', src.riversIsland],
  ['hayashi', 'first-finale', 'composition', 1985, .98, 'verified', '林哲司担任《FIRST FINALE》核心作曲与编曲，收官组合黄金时期。', src.firstFinale],
  ['akira-inoue', 'hold-me-tight', 'arrangement', 1983, .94, 'verified', '井上鉴担任安部恭弘《Hold Me Tight》重要编曲工作。', src.holdMe],
  ['tatsuro', 'tokyo-special', 'composition', 1977, .96, 'verified', '山下达郎为笠井纪美子《Tokyo Special》创作灵魂放克名曲《バイブレイション》。', src.tokyoSpecial],
  ['suzuki', 'tokyo-special', 'guitar', 1977, .92, 'verified', '铃木茂参与《Tokyo Special》吉他录音。', src.tokyoSpecial],
  ['sakamoto', 'aventure', 'arrangement', 1981, .95, 'verified', '坂本龙一参与大贯妙子《AVENTURE》核心编曲。', src.aventure],
  ['sakamoto', 'signifie', 'arrangement', 1983, .96, 'verified', '坂本龙一担纲大贯妙子《SIGNIFIE》（含《夏に恋する女たち》）主力编曲。', src.signifie],
  ['sakamoto', 'deadly-drive', 'arrangement', 1977, .92, 'verified', '坂本龙一参与伊藤银次首作《Deadly Drive》键盘与编配。', src.deadlyDrive],
  ['tatsuro', 'lets-do-it', 'composition', 1978, .94, 'verified', '山下达郎为吉田美奈子《愛は思うまま》提供作曲支持。', src.letsDoIt],
  ['tatsuro', 'mother-of-pearl', 'composition', 1986, .94, 'verified', '山下达郎为铃木雅之单飞首作《mother of pearl》创作《Guilty》。', src.motherPearl],
  ['hiroshi-sato', 'mother-of-pearl', 'arrangement', 1986, .92, 'verified', '佐藤博参与铃木雅之《mother of pearl》键盘编配。', src.motherPearl],
  ['arai-yumi', 'personally-inagaki', 'composition', 1984, .94, 'verified', '松任谷由实为稻垣润一《Personally》创作《オーシャン・ブルー》。', src.personally],
  ['masamichi-sugi', 'niagara-triangle', 'member', 1982, .95, 'verified', '杉真理加入 1982 年第二期 Niagara Triangle 企划。', src.nt2],
  ['motoharu-sano', 'niagara-triangle', 'member', 1982, .95, 'verified', '佐野元春加入 1982 年第二期 Niagara Triangle 企划。', src.nt2],

  // Style & revival links
  ['g-city', 'midnight-cruisin', 'style', 1982, .94, 'consensus', '《Midnight Cruisin’》常被视为八十年代夜间巡航系 City Pop 的代表唱片。', src.cruisin],
  ['g-city', 'thru-traffic', 'style', 1982, .92, 'consensus', '东北新干线《THRU TRAFFIC》在当代黑胶再发现中成为清冽都会系 City Pop 典范。', src.thruTraffic],
  ['g-city', 'pacific', 'style', 1978, .92, 'consensus', '《PACIFIC》以热带岛屿器乐塑造了海岸系 City Pop 的核心视觉与声音想象。', src.pacific],
  ['g-city', 'miss-g', 'style', 1996, .88, 'consensus', '《miss.G》在九十年代延续了柔和电钢琴与都会灵魂乐的 City Pop 脉络。', src.missG],
  ['g-city', 'obscure-ride', 'style', 2015, .88, 'consensus', 'cero《Obscure Ride》被视为 2010 年代日本新都市流行复兴的代表作之一。', src.obscureRide],
  ['g-city', 'the-show-lucky', 'style', 2015, .86, 'consensus', 'LUCKY TAPES《The SHOW》以铜管与律动承接八十年代都会流行趣味。', src.theShow],
  ['variety', 'plastic-love-youtube-2017', 'revival', 2017, .98, 'verified', '《Variety》收录曲《Plastic Love》的非官方加长版在 2017 年经 YouTube 推荐算法走红全球。', src.plasticWiki],
  ['takeuchi', 'plastic-love-youtube-2017', 'revival', 2017, .96, 'verified', 'YouTube 算法爆红让竹内玛莉亚成为海外听众认识日本 City Pop 的首要代表人物。', src.plasticWiki],
  ['pocket-park', 'stay-with-me-spotify-2020', 'revival', 2020, .98, 'verified', '《Pocket Park》主打曲《真夜中のドア〜Stay With Me》于 2020 年底登顶 Spotify 全球热传榜。', src.stayWiki],
  ['miki', 'stay-with-me-spotify-2020', 'revival', 2020, .96, 'verified', '松原美纪凭借 2020 年底全球病毒式传播重新进入新一代海外听众视野。', src.stayWiki],
  ['rainych-stay-with-me', 'stay-with-me-spotify-2020', 'revival', 2020, .9, 'verified', '2020 年 10 月 Rainych 翻唱与随后短视频趋势共同推高了原曲在全球流媒体的热传榜排名。', src.stayWiki],
  ['happy-end', 'sons-of-1973', 'influence', 1996, .92, 'verified', '《Sons of 1973》收录 Happy End 名曲《外はいい天気》翻唱，直接呼应 1973 年日本都市流行前史。', src.sons73],
  ['g-shibuya', 'sons-of-1973', 'style', 1996, .94, 'consensus', '以原声灵魂乐与 Free Soul 律动展现九十年代涩谷系的另一条核心支脉。', src.sons73],
  ['sons-of-1973', 'sons-of-1973-youtube-2024', 'revival', 2024, .98, 'verified', '2024 年夏由 YouTube 算法推送引爆海外数百万播放，被称为“涩谷系版《Plastic Love》”。', src.sons73],
  ['g-fusion', 'flying-beagle', 'style', 1987, .94, 'consensus', '《FLYING BEAGLE》以灵动爵士钢琴与放克律动成为日本八十年代 Fusion 器乐代表。', src.flyingBeagle],
  ['g-bossa', 'tropical-dandy', 'style', 1975, .9, 'consensus', '以拉丁、异域情调与海岛摇摆打开细野晴臣「热带三部曲」的度假视野。', src.tropicalDandy],
  ['g-bossa', 'taian-yoko', 'style', 1976, .9, 'consensus', '融合冲绳旋律、新奥尔良风味与热带节奏的港口拼贴经典。', src.taianYoko],
  ['tatsuro', 'quiet-life', 'production', 1992, .96, 'verified', '山下达郎担任竹内玛莉亚《Quiet Life》全碟编曲与监制。', src.quietLife],
  ['g-funk', 'such-a-funky-thang', 'style', 1988, .92, 'consensus', '代表八十年代末日本都会放克与 R&B 迈入主流百万级的转折。', src.funkyThang],
];

export const citypopCoreEdges: Edge[] = [
  ...albums.flatMap(([artistOrList, id, , ja, en, , year, , , , , , source]): Edge[] => {
    const list = Array.isArray(artistOrList) ? artistOrList : [artistOrList];
    const title = albumTitleFromFields(ja, en);
    return list.map(from => ({
      from, to: id, role: 'artist' as const, year, weight: 1, confidence: 'verified' as const,
      musicology_note: '原版主艺人署名，关联作品《' + title + '》。', source,
    }));
  }),
  ...credits.map(([from, to, role, year, weight, confidence, musicology_note, source]): Edge => ({
    from, to, role, year, weight, confidence, musicology_note, source,
  })),
];
