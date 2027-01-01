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
  realtime: 'https://store.vap.co.jp/syousai.asp?item=VPCC-86400',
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
    '八十年代日本主流偶像工业的代表歌手，在松本隆统筹下将松任谷由实、大泷咏一、细野晴臣、大村雅朗等新音乐与都会流行创作者持续引入主流榜单专辑。', src.pineapple],
  ['akina-nakamori', '中森明菜', '中森明菜', 'Akina Nakamori', ['Nakamori Akina', 'OH NO, OH YES!'], 1982, kayo, 18, -56, 'consensus',
    '以低沉克制的声线游走于歌谣曲与都会流行之间，1986 年专辑《CRIMSON》由竹内玛莉亚与小林明子包办词曲，展现出主流女歌手少有的深夜都市独白气质。', src.crimson],
  ['tatsuhiko-yamamoto', '山本达彦', '山本達彦', 'Tatsuhiko Yamamoto', ['Yamamoto Tatsuhiko', 'LAST GOOD-BYE'], 1978, groove, -24, -64, 'consensus',
    '以钢琴主奏与爵士和声见长，《I LOVE YOU SO》与《Martini Hour》多写深夜酒吧与都市恋情，与同期的寺尾聪、稻垣润一共同代表八十年代偏重成人抒情的都会男声路线。', src.iLoveYouSo],
  ['yasuhiro-abe', '安部恭弘', '安部恭弘', 'Yasuhiro Abe', ['Abe Yasuhiro', 'CAFE FLAMINGO'], 1980, groove, -32, -38, 'consensus',
    '兼具清爽假声和精致和声编排的都市唱作人，早年已为山根麻衣、大桥纯子与竹内玛莉亚等歌手写歌，个人作品在细腻 AOR 编配与日本流行旋律之间拿捏精准。', src.holdMe],
  ['masamichi-sugi', '杉真理', '杉真理', 'Masamichi Sugi', ['Sugi Masamichi', 'Mari Sugi', 'バカンスはいつも雨'], 1977, coast, -28, 42, 'consensus',
    '深受披头士与海滩男孩影响的多声部流行作者，与大泷咏一、佐野元春共同组成《Niagara Triangle Vol. 2》，也为须藤薰等歌手提供大量经典作品。', src.overlap],
  ['izumi-kobayashi', '小林泉美', '小林泉美', 'Izumi Kobayashi', ['Kobayashi Izumi', 'Mimi', 'Flying Mimi Band', 'Coffee Rumba'], 1978, coast, -58, 72, 'consensus',
    '键盘手与唱作人，把拉丁节奏、热带打击乐与清爽合成器带入八十年代初日本流行乐，多首录音后来被《Pacific Breeze》等海外选集重新发掘。', src.coconuts],
  ['kimiko-kasai', '笠井纪美子', '笠井紀美子', 'Kimiko Kasai', ['Kasai Kimiko', 'バイブレイション', 'Vibration'], 1970, fusion, -68, -28, 'consensus',
    '爵士女声出身，七十年代末与山下达郎、矢野显子、铃木茂以及 Herbie Hancock 合作，在灵魂乐、融合爵士与都会放克交界留下《Tokyo Special》等代表作。', src.tokyoSpecial],
  ['kaoru-sudo', '须藤薰', '須藤薫', 'Kaoru Sudo', ['Sudo Kaoru', 'あなただけ I LOVE YOU'], 1980, coast, 6, 36, 'consensus',
    '由松任谷正隆制作、杉真理长期供曲的八十年代女声，把六十年代美式女子团体和声与透明的日本流行曲风自然接轨。', src.chefs],
  ['tohoku-shinkansen', '东北新干线', '東北新幹線', 'Tohoku Shinkansen', ['Narumin & Etsu', '鳴海寛', '山川恵津子', 'Summer Touches You'], 1982, groove, -48, 22, 'consensus',
    '由吉他手鸣海宽与编曲人山川惠津子组成的双人企划，1982 年仅发表一张《THRU TRAFFIC》便告休止，近年因干净清透的和声与器乐编配在黑胶再版潮中备受推崇。', src.thruTraffic],
  ['jadoes', 'JADOES', 'ジャドーズ', 'JADOES', ['ジャドーズ', 'Friday Night'], 1986, groove, -66, -44, 'consensus',
    '由角松敏生发掘并担任制作人的都市放克乐队，节奏紧凑、贝斯与合成铜管富有弹性，活跃于八十年代中后期的东京舞曲场景。', src.itsFriday],
  ['miho-nakayama', '中山美穗', '中山美穂', 'Miho Nakayama', ['Nakayama Miho', 'You’re My Only Shinin’ Star'], 1985, kayo, -26, -34, 'consensus',
    '八十年代后期一线偶像歌手，1988 年专辑《CATCH THE NITE》由角松敏生包办词曲编配与制作，把当红偶像唱腔嵌入紧凑的都市 Boogie 舞曲框架。', src.catchNite],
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
    '由涩谷唱作人池内美加领衔的九十年代三人组，将七十年代原声灵魂乐与 Hip-Hop、酸爵士节拍自然结合；2024 年因旧作《Sons of 1973》在视频平台意外走红而重回公众视野。', src.sons73],
  ['himiko-kikuchi', '菊池ひみこ', '菊池ひみこ', 'Himiko Kikuchi', ['Kikuchi Himiko', 'Flying Beagle'], 1980, fusion, -74, 34, 'consensus',
    '爵士钢琴与键盘演奏家，以灵动的键盘切分与饱满铜管编配见长，1987 年专辑《FLYING BEAGLE》近年在海外融合爵士与 City Pop 听众间屡获重听与黑胶复刻。', src.flyingBeagle],
  // 6 Core Tokyo Studio Legends (hubs)
  ['tatsuo-hayashi', '林立夫', '林立夫', 'Tatsuo Hayashi', ['Hayashi Tatsuo', 'ティン・パン・アレー'], 1973, groove, -46, 12, 'consensus',
    'Tin Pan Alley 鼓手，从荒井由实、细野晴臣、大泷咏一到松原美纪、大贯妙子，他克制而富有弹性的鼓点贯穿了七八十年代大量东京录音室名作。', src.hayashiT, true],
  ['shuichi-murakami', '村上“Ponta”秀一', '村上“ポンタ”秀一', 'Shuichi "Ponta" Murakami', ['村上秀一', 'Ponta Murakami', 'ポンタ'], 1973, fusion, -68, -14, 'consensus',
    '参与数千张唱片录制的日本鼓手，横跨赤鸟乐队、渡边贞夫、吉田美奈子、山下达郎与角松敏生的录音室现场，为流行伴奏注入鲜明的爵士放克张力。', src.ponta, true],
  ['masaki-matsubara', '松原正树', '松原正樹', 'Masaki Matsubara', ['Matsubara Masaki', 'PARACHUTE'], 1977, fusion, -58, -10, 'consensus',
    '融合乐队 PARACHUTE 吉他手，长期参与松原美纪、寺尾聪、杏里与松田圣子的专辑录制，以干净利落的切分扫弦和柔润独奏见长。', src.matsubaraM, true],
  ['tsuyoshi-kon', '今刚', '今剛', 'Tsuyoshi Kon', ['Kon Tsuyoshi', 'PARACHUTE'], 1978, fusion, -54, -22, 'consensus',
    '与松原正树并肩活跃于 PARACHUTE 及井上鉴班底的录音室吉他手，在寺尾聪《Reflections》及众多八十年代 AOR 唱片中留下了延展度极佳的电吉他音色。', src.konT, true],
  ['motoki-funayama', '船山基纪', '船山基紀', 'Motoki Funayama', ['Funayama Motoki'], 1976, kayo, 12, -26, 'consensus',
    '七八十年代高产的日本流行编曲家，擅长用宽阔弦乐、利落铜管与紧凑 AOR 节奏组衬托主流歌谣旋律。', src.funayama, true],
  ['masaaki-omura', '大村雅朗', '大村雅朗', 'Masaaki Omura', ['Omura Masaaki'], 1978, kayo, 4, 16, 'consensus',
    '八十年代重要流行编曲家，为松田圣子、八神纯子、大泽誉志幸、渡边美里写下大量层次通透的合成器与管弦流行编配。', src.omuraM, true],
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
    '1982 年发行的夜间代表作。开场曲《街のドルフィン》与同名曲《Midnight Cruisin’》凭顺滑的贝斯线、萨克斯与柔和男声，勾勒出深夜驾车穿行东京湾岸的画面。', src.cruisin],
  ['kingo-hamada', 'mugshot', 'MUGSHOT', 'MUGSHOT', 'MUGSHOT', ['マグショット', 'Gatsby Woman'], 1983, groove, -48, -52, 'consensus',
    '1983 年专辑加重了合成器与干脆鼓点的比重，在更利落的节拍里延续滨田金吾舒展的都市旋律。', src.mugshot],

  // Yumi Arai / Matsutoya (4) — bridging her 1975→1989 City Pop golden era
  ['arai-yumi', '14th-moon', '14番目の月', '14番目の月', 'The 14th Moon', ['十四番目の月', '中央フリーウェイ', 'Chuo Freeway', 'さみしさのゆくえ'], 1976, groove, 18, -14, 'consensus',
    '荒井由实婚前最后一张专辑。收录曲《中央フリーウェイ》伴着松任谷正隆的电钢琴与林立夫的鼓点写下傍晚驶过调布机场与啤酒厂的景色，成为七十年代中期都市唱作的代表曲。', src.moon14],
  ['arai-yumi', 'ryusenkei-80', "流線形'80", "流線形'80", "Ryusenkei '80", ['Streamline 80', '埠頭を渡る風', 'キャサリン'], 1978, groove, -6, 18, 'consensus',
    '改名松任谷由实后的重要转型作。《埠頭を渡る風》把海湾夜风、管弦编配与带弹性的舞曲节拍融在一起，预告了八十年代初的都市度假曲风。', src.ryu80],
  ['arai-yumi', 'surf-and-snow', 'SURF & SNOW', 'SURF & SNOW', 'SURF & SNOW', ['サーフ・アンド・スノー', '恋人がサンタクロース', 'サーフ天国、スキー天国'], 1980, coast, -12, 64, 'consensus',
    '将夏日冲浪与冬季滑雪场并置的主题专辑，收录《恋人がサンタクロース》等曲，贴合八十年代初日本年轻世代的季节性度假风尚。', src.surfSnow],
  ['arai-yumi', 'pearl-pierce', 'PEARL PIERCE', 'PEARL PIERCE', 'PEARL PIERCE', ['パール・ピアス', 'ようこそ輝く時間へ', '真珠のピアス'], 1982, groove, -16, -24, 'consensus',
    '1982 年专辑聚焦都市独居与职场女性的细腻心绪，《真珠のピアス》与《DANG DANG》在洗练的录音室伴奏中透出微凉的成年人质感。', src.pearl],

  // Tatsuro Yamashita (4)
  ['tatsuro', 'circus-town', 'Circus Town', 'CIRCUS TOWN', 'Circus Town', ['サーカス・タウン', 'Windy Lady', 'Last Step'], 1976, groove, -74, -18, 'consensus',
    '山下达郎 1976 年首张个人专辑，A 面赴纽约由 Charlie Calello 编排、B 面赴洛杉矶录制，与美方乐手合作完成《Windy Lady》等曲。', src.circus],
  ['tatsuro', 'go-ahead', 'Go Ahead!', 'GO AHEAD!', 'Go Ahead!', ['ゴー・アヘッド', 'Bomber', 'Paper Doll', 'Let’s Dance Baby'], 1978, groove, -78, -28, 'consensus',
    '1978 年第三张个人录音室专辑，B 面收录曲《Bomber》率先在大阪迪斯科舞厅走红，紧凑的放克切分与多轨和声由此成为山下的拿手路数。', src.goAhead],
  ['tatsuro', 'big-wave', 'Big Wave', 'BIG WAVE', 'Big Wave', ['ビッグ・ウェイブ', 'The Theme from Big Wave', 'Magic Ways'], 1984, coast, -82, 88, 'consensus',
    '1984 年同名冲浪纪录片原声暨致敬企划，A 面为英语原创曲、B 面翻唱海滩男孩作品，整盘专注于明亮的夏日海岸与多声部叠唱。', src.bigWave],
  ['tatsuro', 'pocket-music', 'Pocket Music', 'POCKET MUSIC', 'Pocket Music', ['ポケット・ミュージック', '土曜日の恋人', '風の回廊'], 1986, groove, -56, -24, 'consensus',
    '1986 年转向数字多轨录音与合成器编程的专辑，在《土曜日の恋人》与《風の回廊》中呈现出比八十年代初更冷净克制的室内音色。', src.pocketMusic],

  // Anri (4)
  ['anri', 'bi-ki-ni', 'Bi・Ki・Ni', 'Bi・Ki・Ni', 'Bi・Ki・Ni', ['ビキニ', 'Good Bye Boogie Dance', 'Lady Sunshine'], 1983, coast, -68, 74, 'consensus',
    '1983 年初夏发行，A 面五首快歌悉由角松敏生包办词曲编配，《Good Bye Boogie Dance》奠定了杏里此后数年的夏日舞曲路线。', src.bikini],
  ['anri', 'coool', 'COOOL', 'COOOL', 'COOOL', ['クール', 'Bring Me to the Dancenight', 'Surprise of Summer'], 1984, groove, -72, 42, 'consensus',
    '继《Timely!!》大卖后由角松敏生继续统筹制作并赴洛杉矶混音，合成贝斯、铜管与舞池节拍更为厚重饱满。', src.coool],
  ['anri', 'wave-anri', 'WAVE', 'WAVE', 'WAVE', ['ウェーブ', '16 Beat', 'Groove A-Go-Go'], 1985, coast, -66, 54, 'consensus',
    '1985 年专辑邀来多位洛杉矶融合与灵魂乐手助阵，《16 Beat》等曲将海滨旋律放入更讲究电声层次的八十年代中期舞曲编制。', src.waveAnri],
  ['anri', 'summer-farewells', 'SUMMER FAREWELLS', 'SUMMER FAREWELLS', 'Summer Farewells', ['サマー・フェアウェルズ', 'Surf & Tears'], 1987, coast, -58, 48, 'consensus',
    '1987 年初夏专辑在入秋前的告别情绪里融入克制的合成器与电吉他，展现杏里八十年代后期的抒情海岸曲风。', src.summerFare],

  // Toshiki Kadomatsu (2)
  ['kadomatsu', 'weekend-fly-to-the-sun', 'Weekend Fly to the Sun', 'WEEKEND FLY TO THE SUN', 'Weekend Fly to the Sun', ['ウィークエンド・フライ・トゥ・ザ・サン', 'Office Lady', 'Rush Hour'], 1982, coast, -76, 62, 'consensus',
    '角松敏生 1982 年第二张专辑，远赴洛杉矶与 John Robinson、Abraham Laboriel 等当地录音室名手合作，在《Office Lady》等曲中弹出明快的西海岸放克。', src.weekendFly],
  ['kadomatsu', 'on-the-city-shore', 'On the City Shore', 'ON THE CITY SHORE', 'On the City Shore', ['オン・ザ・シティ・ショア', 'Off Shore', 'Take You to the Sky High'], 1983, coast, -74, 46, 'consensus',
    '1983 年首张由角松敏生独立担任制作人的专辑，将海滨假日与都市夜游并置，是过渡至次年《After 5 Clash》的承接之作。', src.cityShore],

  // Seiko Matsuda (3)
  ['seiko-matsuda', 'pineapple', 'Pineapple', 'Pineapple', 'Pineapple', ['パイナップル', '赤いスイートピー', '渚のバルコニー', 'レモネードの夏'], 1982, coast, 16, 68, 'consensus',
    '松本隆包办全碟十首歌词，由吴田轻穗（松任谷由实）、来生孝夫、原田真二、财津和夫谱曲，大村雅朗与松任谷正隆分担核心编曲，将新音乐班底的手艺完整带入主流偶像专辑。', src.pineapple],
  ['seiko-matsuda', 'candy', 'Candy', 'Candy', 'Candy', ['キャンディ', '黄色いカーディガン', 'ブルージュの鐘', '野ばらのエチュード'], 1982, kayo, 18, 22, 'consensus',
    '1982 年秋推出，松本隆全碟作词，细野晴臣、大泷咏一、南佳孝、财津和夫与大村雅朗担任作曲，将新音乐圈的创作阵容延伸至秋冬抒情曲目。', src.candy],
  ['seiko-matsuda', 'utopia', 'Utopia', 'ユートピア', 'Utopia', ['天国のキッス', 'セイシェルの夕陽', 'マイアミ午前5時', '秘密の花園'], 1983, coast, 14, 58, 'consensus',
    '收录细野晴臣作曲编曲的《天国のキッス》、杉真理作曲的《ピーチ・シャーベット》及大村雅朗编曲的《セイシェルの夕陽》《マイアミ午前5時》，以南国海岛意象贯穿全碟。', src.utopia],

  // Akina Nakamori (1)
  ['akina-nakamori', 'crimson', 'CRIMSON', 'CRIMSON', 'Crimson', ['クリムゾン', 'OH NO, OH YES!', '駅', '約束', 'ミック・ジャガーに微笑みを'], 1986, groove, 12, -74, 'consensus',
    '1986 年冬推出，全碟由竹内玛莉亚与小林明子两翼供曲，《OH NO, OH YES!》与原版《駅》在深邃克制的编配中勾勒出最浓郁的东京午夜女声氛围。', src.crimson],

  // Mariya Takeuchi (3)
  ['takeuchi', 'university-street', 'University Street', 'UNIVERSITY STREET', 'University Street', ['ユニヴァーシティ・ストリート', 'ドリーム・オブ・ユー', 'ブルー・ホライズン'], 1979, coast, -36, 38, 'consensus',
    '1979 年第二作汇聚山下达郎、细野晴臣、杉真理、林哲司等作者，把校园青春与七十年代末东京都会轻盈的西海岸风情自然融汇。', src.univStreet],
  ['takeuchi', 'love-songs-takeuchi', 'Love Songs', 'LOVE SONGS', 'Love Songs', ['ラヴ・ソングス', '不思議なピーチパイ', 'September'], 1980, kayo, -22, 24, 'consensus',
    '1980 年首登 Oricon 冠军的作品，收录松本隆与林哲司打造的《September》及加藤和彦作曲的《不思議なピーチパイ》，流行度与都会编配兼备。', src.loveSongs],
  ['takeuchi', 'miss-m', 'Miss M', 'Miss M', 'Miss M', ['ミス・エム', 'Sweetest Music', 'Morning Glory', 'Every Night'], 1980, groove, -62, -16, 'consensus',
    '1980 年末发行，A 面赴洛杉矶邀集 Jay Graydon、David Foster 及 TOTO 乐手录制，B 面由山下达郎、林哲司、安部恭弘在东京完成，形成一碟两地的 AOR 对照。', src.missM],

  // Tatsuhiko Yamamoto (2)
  ['tatsuhiko-yamamoto', 'i-love-you-so', 'I LOVE YOU SO', 'I LOVE YOU SO', 'I Love You So', ['アイ・ラヴ・ユー・ソー', 'LAST GOOD-BYE', '午後の休息'], 1982, groove, -28, -62, 'consensus',
    '1982 年转投东芝 EMI 后的代表专辑，以钢琴、柔和电吉他与克制唱腔描绘深夜都会情调，收录《LAST GOOD-BYE》等曲。', src.iLoveYouSo],
  ['tatsuhiko-yamamoto', 'martini-hour', 'Martini Hour', 'Martini Hour', 'Martini Hour', ['マティーニ・アワー', 'My Marine Marilyn', 'ある日この夏'], 1983, groove, -30, -56, 'consensus',
    '1983 年专辑在鸡尾酒时光与夏夜微风的意象里兼顾西海岸式 AOR 伴奏与流畅的日语副歌。', src.martini],

  // Yasuhiro Abe (2)
  ['yasuhiro-abe', 'hold-me-tight', 'Hold Me Tight', 'Hold Me Tight', 'Hold Me Tight', ['ホールド・ミー・タイト', 'CAFE FLAMINGO', 'We Got It!'], 1983, groove, -36, -34, 'consensus',
    '安部恭弘 1983 年首张个人专辑，井上鉴与清水信之分担编曲，《CAFE FLAMINGO》等曲展现出清亮假声与轻盈的都会节拍。', src.holdMe],
  ['yasuhiro-abe', 'moderato', 'Moderato', 'Moderato', 'Moderato', ['モデラート', 'Rainy Day Girl', 'ジュリエット'], 1984, groove, -34, -44, 'consensus',
    '1984 年第二作步调更显从容，柔顺的电钢琴、管乐点缀与多层和声铺出雨夜都市的中板律动。', src.moderato],

  // Masamichi Sugi & Niagara Triangle Vol. 2 (3)
  ['masamichi-sugi', 'overlap', 'OVERLAP', 'OVERLAP', 'Overlap', ['オーバーラップ', 'バカンスはいつも雨', 'Hold On'], 1982, coast, -26, 44, 'consensus',
    '杉真理 1982 年专辑，收录《バカンスはいつも雨》等曲，以层叠和声与清爽吉他写出带几分英式流行幽默的都市夏日。', src.overlap],
  ['masamichi-sugi', 'star-gazers', 'STARGAZER', 'STARGAZER', 'Stargazer', ['スターゲイザー', 'サマー・タイム・ブルース'], 1983, groove, -30, -16, 'consensus',
    '1983 年专辑加大了键盘与电声伴奏的比重，在明亮副歌与夜色合成器之间保持轻快步调。', src.stargazer],
  [['niagara-triangle', 'ohtaki', 'motoharu-sano', 'masamichi-sugi'], 'niagara-triangle-vol2', 'Niagara Triangle Vol. 2', 'NIAGARA TRIANGLE Vol.2', 'Niagara Triangle Vol. 2', ['ナイアガラ・トライアングル Vol.2', 'A面で恋をして', '彼女はデリケート'], 1982, coast, -34, 52, 'consensus',
    '1982 年由大泷咏一联合佐野元春、杉真理推出的三人合辑。同名主打《A面で恋をして》以厚重音墙与明快合唱在当年引发广泛回响。', src.nt2],

  // Izumi Kobayashi (1)
  ['izumi-kobayashi', 'coconuts-high', 'Coconuts High', 'Coconuts High', 'Coconuts High', ['ココナッツ・ハイ', 'Crazy Love', 'Coconuts High'], 1981, coast, -62, 78, 'consensus',
    '小林泉美 1981 年首张个人大碟，把热带打击乐、雷鬼切分与俏皮合成器融入阳光海岸，充满跳脱而摩登的八十年代度假气息。', src.coconuts],

  // Kimiko Kasai (1)
  ['kimiko-kasai', 'tokyo-special', 'Tokyo Special', 'TOKYO SPECIAL', 'Tokyo Special', ['トーキョー・スペシャル', 'バイブレイション', 'Love Celebration'], 1977, fusion, -68, -26, 'consensus',
    '1977 年跨界灵魂爵士名盘，山下达郎作曲《バイブレイション》、矢野显子与铃木茂等助阵，在深夜东京的醇厚律动与爵士即兴间游刃有余。', src.tokyoSpecial],

  // Hosono / Suzuki / Yamashita — Pacific (1)
  [['hosono', 'suzuki', 'tatsuro'], 'pacific', 'PACIFIC', 'PACIFIC', 'Pacific', ['パシフィック', 'Cosmic Surfin', 'Kiska', 'Nostalgia of Island'], 1978, coast, -74, 94, 'consensus',
    'CBS/Sony Sound Image 系列器乐企划盘，细野晴臣、铃木茂与山下达郎各写数曲，以电子音色、滑音吉他与海浪意象描摹南太平洋岛屿风光。', src.pacific],

  // Miki Matsubara (2)
  ['miki', 'who-are-you', 'Who Are You?', 'Who Are You?', 'Who Are You?', ['フー・アー・ユー', 'Neat な午後3時', 'Jazzy Night'], 1980, groove, -52, -32, 'consensus',
    '松原美纪 1980 年秋推出的第二张专辑，延续《Pocket Park》的都会路线，在《Jazzy Night》等曲里游走于爵士放克与轻快流行之间。', src.whoAreYou],
  ['miki', 'cupid', 'Cupid', '―CUPID―', 'Cupid', ['キューピッド', 'ニートな午後3時', 'Cupid'], 1981, groove, -46, -24, 'consensus',
    '1981 年第三张专辑，收录三浦德子作词、小田裕一郎作曲、大村雅朗编曲的广告热单《ニートな午後3時》，铜管与节奏组干净利落。', src.cupid],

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
    '鸣海宽与山川惠津子 1982 年唯一专辑。《Summer Touches You》与《心のままに》凭清亮吉他、电钢琴和轻柔男女声二重唱，成为近年海外黑胶乐迷偏爱的长尾作品。', src.thruTraffic],

  // Kiyotaka Sugiyama & Omega Tribe / 1986 Omega Tribe / Solo (4)
  ['omega-tribe', 'rivers-island', "River's Island", "RIVER'S ISLAND", "River's Island", ['リヴァーズ・アイランド', '君のハートはマリンブルー', 'Asphalt Lady'], 1984, coast, -36, 46, 'consensus',
    '1984 年第二张专辑，延续林哲司作曲编曲框架，在《君のハートはマリンブルー》的海风感与《Asphalt Lady》的都市夜路之间切换。', src.riversIsland],
  ['omega-tribe', 'first-finale', 'FIRST FINALE', 'FIRST FINALE', 'First Finale', ['ファースト・フィナーレ', 'ガラスのPALM TREE'], 1985, coast, -34, 38, 'consensus',
    '杉山清贵 & Omega Tribe 1985 年解散告别作，总结了藤田浩一与林哲司联手打造的夏日流行配方，《ガラスのPALM TREE》带出季末余韵。', src.firstFinale],
  ['omega-1986', 'navigator', 'Navigator', 'Navigator', 'Navigator', ['ナビゲーター', '君は1000%', 'Cosmic Love'], 1986, groove, -42, 24, 'consensus',
    '日裔巴西主唱 Carlos Toshiki 接棒后的 1986 年首作，《君は1000%》以清脆合成铜管、紧凑低音与透明唱腔成为八十年代中期的代表热门曲。', src.navigator],
  ['sugiyama', 'realtime-to-paradise', 'realtime to paradise', 'realtime to paradise', 'realtime to paradise', ['リアルタイム・トゥ・パラダイス', 'The Dream', '最後のHoly Night', '水の中のAnswer'], 1987, coast, -38, 52, 'consensus',
    '杉山清贵 1987 年 3 月 21 日发行的第二张个人专辑，同名开场曲与《THE DREAM》展现他的西海岸 AOR 取向。《最後のHoly Night》是首发 CD／磁带加曲，《水の中のAnswer》则见于 2022 年重制版。', src.realtime],

  // JADOES (1)
  ['jadoes', 'its-friday', "It's Friday", "IT'S FRIDAY", "It's Friday", ['イッツ・フライデー', 'Friday Night'], 1986, groove, -68, -46, 'consensus',
    '角松敏生制作的 1986 年出道专辑，紧凑的合成贝斯、电吉他切分与周末夜生活题材紧扣八十年代后期东京舞池风潮。', src.itsFriday],

  // Miho Nakayama (1)
  ['miho-nakayama', 'catch-the-nite', 'CATCH THE NITE', 'CATCH THE NITE', 'Catch the Nite', ['キャッチ・ザ・ナイト', 'You’re My Only Shinin’ Star', 'Get Your Love Tonight'], 1988, groove, -32, -48, 'consensus',
    '1988 年由角松敏生统筹制作、词曲与编配的冠军专辑，收录《You’re My Only Shinin’ Star》及多首强劲合成器放克舞曲。', src.catchNite],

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
    '1986 年单飞首张个人专辑，大泽誉志幸、山下达郎、佐藤博分别供曲或编曲，《ガラス越しに消えた夏》与《Guilty》确立了他沉稳醇厚的成人灵魂乐路线。', src.motherPearl],

  // 1990s–2010s Neo-City Pop Lineage (3)
  ['naoko-gushima', 'miss-g', 'miss.G', 'miss.G', 'miss.G', ['ミス・ジー', 'Candy', 'Love Song'], 1996, indie, -46, -38, 'consensus',
    '具岛直子 1996 年首张专辑，收录都会灵魂慢曲《Candy》，在九十年代小室家族舞曲浪潮之外保留了温润通透的电钢琴与人声质感。', src.missG],
  ['cero', 'obscure-ride', 'Obscure Ride', 'Obscure Ride', 'Obscure Ride', ['オブスキュア・ライド', 'Summer Soul', 'Orphans'], 2015, indie, -54, -22, 'consensus',
    '2015 年东京独立乐队代表作，《Summer Soul》与《Orphans》借新灵魂乐错拍律动与管乐编配，写出属于当代东京街头的潮湿夜色。', src.obscureRide],
  ['lucky-tapes', 'the-show-lucky', 'The SHOW', 'The SHOW', 'The SHOW', ['ザ・ショウ', 'Touch!', 'Gun'], 2015, indie, -58, 28, 'consensus',
    '2015 年首张全长专辑，以紧凑铜管、轻快贝斯与复古和声呼应八十年代都会流行趣味。', src.theShow],
  // Gemini conversation spotlight classics (6)
  ['satellite-lovers', 'sons-of-1973', 'Sons of 1973', 'Sons of 1973', 'Sons of 1973', ['サンズ・オブ・1973', '外はいい天気', 'Best Friend'], 1996, indie, -48, 18, 'consensus',
    '1996 年发行的涩谷系原声灵魂乐迷你专辑，收有 Happy End《外はいい天気》翻唱与村田阳一铜管编排；2024 年夏因视频平台推荐走红，促成黑胶与流媒体复刻。', src.sons73],
  ['himiko-kikuchi', 'flying-beagle', 'FLYING BEAGLE', 'FLYING BEAGLE', 'Flying Beagle', ['フライング・ビーグル', 'Look Your Back!', 'Sand Storm'], 1987, fusion, -78, 36, 'consensus',
    '菊池ひみこ 1987 年融合爵士专辑，灵动的合成器、放克钢琴切分与厚实铜管交织推进，近年在海外器乐与 City Pop 听众间颇受青睐。', src.flyingBeagle],
  ['hosono', 'tropical-dandy', 'TROPICAL DANDY', 'TROPICAL DANDY', 'Tropical Dandy', ['トロピカル・ダンディー', '北京ダック', 'ハリケーン・ドロシー'], 1975, coast, -52, 68, 'consensus',
    '细野晴臣「热带三部曲」首作，以异国港口想象、拉丁摇摆与松弛的 Tin Pan Alley 伴奏打开了七十年代中期的海岛题材。', src.tropicalDandy],
  ['hosono', 'taian-yoko', '泰安洋行', '泰安洋行', 'Bon Voyage co.', ['タイアン・ヨウコウ', '蝶々さん', '香港ブルース', 'Roochoo Gumbo'], 1976, coast, -50, 74, 'consensus',
    '「热带三部曲」第二作，把冲绳音阶、新奥尔良节奏、波萨诺瓦与诙谐的港口风情揉进松散自在的室内合奏。', src.taianYoko],
  ['toshinobu-kubota', 'such-a-funky-thang', 'Such a Funky Thang!', 'Such A Funky Thang!', 'Such a Funky Thang!', ['Dance If You Want It', 'Indigo Waltz'], 1988, groove, -80, -48, 'consensus',
    '1988 年销量突破百万的八十年代末都会放克畅销作，以新杰克摇摆鼓点与灵魂唱腔将日式黑人律动流行推入大众市场。', src.funkyThang],
  ['takeuchi', 'quiet-life', 'Quiet Life', 'Quiet Life', 'Quiet Life', ['クワイエット・ライフ', '家へ帰ろう', 'シングル・アゲイン', '告白'], 1992, kayo, -26, -14, 'consensus',
    '山下达郎编曲制作的 1992 年百万畅销专辑，《家へ帰ろう》与《シングル・アゲイン》将八十年代录音室手艺自然延伸至九十年代成人抒情歌谣。', src.quietLife],
];

const events: AtlasNode[] = [
  {
    id: 'plastic-love-youtube-2017', kind: 'event',
    zh: '《Plastic Love》YouTube 推荐走红', ja: '「プラスティック・ラブ」YouTube 再評価', en: 'Plastic Love YouTube Viral Wave',
    aliases: ['Plastic Love', 'Plastic Lover', 'YouTube algorithm'],
    year: 2017, branch: net, x: 0, y: 0, confidence: 'verified',
    musicology_note: '2017 年 7 月，乐迷上传的竹内玛莉亚《Plastic Love》非官方加长版在 YouTube 推荐栏持续扩散，累计播放逾两千万次，成为大批海外听众接触八十年代日本都会流行的起点。',
    source: src.plasticWiki,
  },
  {
    id: 'stay-with-me-spotify-2020', kind: 'event',
    zh: '《真夜中のドア》登顶 Spotify 全球热传榜', ja: '「真夜中のドア」Spotify グローバルバイラル1位', en: 'Stay With Me Spotify Global Viral #1',
    aliases: ['Stay With Me', 'Mayonaka no Door', 'Spotify Viral 50'],
    year: 2020, branch: net, x: 0, y: 0, confidence: 'verified',
    musicology_note: '2020 年底，松原美纪 1979 年出道曲《真夜中のドア〜Stay With Me》经跨国翻唱与短视频传播后连续 18 天居 Spotify Global Viral 50 榜首，促使原厂牌推进流媒体上架与黑胶复刻。',
    source: src.stayWiki,
  },
  {
    id: 'sons-of-1973-youtube-2024', kind: 'event',
    zh: '《Sons of 1973》网络翻红与黑胶复刻', ja: '『Sons of 1973』YouTube 再評価と復刻', en: 'Sons of 1973 Viral Rediscovery',
    aliases: ['Satellite Lovers', 'Sons of 1973', '最後の渋谷系'],
    year: 2024, branch: net, x: 0, y: 0, confidence: 'verified',
    musicology_note: '2024 年夏，沉寂近三十年的 1996 年涩谷系迷你专辑《Sons of 1973》因 YouTube 推荐在北美等地收获数百万播放，促成索尼音乐随后上架全球流媒体并发行黑胶与 CD 复刻。',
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
  ['shuichi-murakami', 'on-the-city-shore', 'drums', 1983, .92, 'verified', '参与角松敏生《On the City Shore》鼓组录音，与青木智仁共同撑起紧凑的放克律动。', src.cityShore],
  ['masaki-matsubara', 'pocket-park', 'guitar', 1980, .94, 'verified', '担任松原美纪《真夜中のドア》等曲电吉他演奏，干净利落的切分扫弦贯穿全曲。', src.matsubaraM],
  ['masaki-matsubara', 'reflections', 'guitar', 1981, .92, 'verified', '参与寺尾聪《Reflections》电吉他录音。', src.matsubaraM],
  ['masaki-matsubara', 'pineapple', 'guitar', 1982, .9, 'verified', '参与松田圣子《Pineapple》录音室吉他伴奏。', src.matsubaraM],
  ['tsuyoshi-kon', 'reflections', 'guitar', 1981, .95, 'verified', '在寺尾聪《Reflections》中配合井上鉴的编配，弹奏富有延展感的电吉他独奏与伴奏。', src.konT],
  ['tsuyoshi-kon', 'shylights', 'guitar', 1983, .9, 'verified', '参与稻垣润一《Shylights》录音室吉他演奏。', src.konT],
  ['tsuyoshi-kon', 'hold-me-tight', 'guitar', 1983, .9, 'verified', '在安部恭弘出道作《Hold Me Tight》中与井上鉴班底共同录制清透的吉他伴奏。', src.konT],
  ['motoki-funayama', 'shylights', 'arrangement', 1983, .96, 'verified', '编曲《ドラマティック・レイン》，以紧凑的 AOR 节奏组衬托稻垣润一的副歌旋律。', src.funayama],
  ['motoki-funayama', 'personally-inagaki', 'arrangement', 1984, .92, 'verified', '参与稻垣润一《Personally》多曲编曲。', src.funayama],
  ['masaaki-omura', 'pineapple', 'arrangement', 1982, .96, 'verified', '负责《パイナップル・アイランド》《水色の朝》《SUNSET BEACH》等半数曲目编曲。', src.omuraM],
  ['matsutoya', 'pineapple', 'arrangement', 1982, .95, 'verified', '松任谷正隆为先行单曲《赤いスイートピー》与《渚のバルコニー》编曲。', src.pineapple],
  ['masaaki-omura', 'candy', 'arrangement', 1982, .95, 'verified', '担任松田圣子《Candy》主力编曲，以通透的键盘与弦乐串联多位作曲人的作品。', src.omuraM],
  ['masaaki-omura', 'utopia', 'arrangement', 1983, .96, 'verified', '编曲《セイシェルの夕陽》《マイアミ午前5時》等海岛题材曲目。', src.omuraM],
  ['masaaki-omura', 'cupid', 'arrangement', 1981, .94, 'verified', '编曲松原美纪热门单曲《ニートな午後3時》。', src.omuraM],
  ['masaaki-omura', 'mr-metropolis', 'arrangement', 1980, .92, 'verified', '为八神纯子《Mr.メトロポリス》多首曲目编配铜管与节奏组。', src.omuraM],
  ['masaaki-omura', 'someday-sano', 'arrangement', 1982, .92, 'verified', '参与佐野元春《SOMEDAY》弦乐与管乐编配。', src.omuraM],

  // Key cross-artist writing, production & arrangement links across the 60 new albums
  ['matsutoya', '14th-moon', 'arrangement', 1976, .96, 'verified', '松任谷正隆担任《14番目の月》全碟编曲。', src.moon14],
  ['matsutoya', 'ryusenkei-80', 'arrangement', 1978, .96, 'verified', '松任谷正隆担任《流線形’80》编曲与制作。', src.ryu80],
  ['matsutoya', 'surf-and-snow', 'arrangement', 1980, .96, 'verified', '松任谷正隆负责《SURF & SNOW》全碟编曲。', src.surfSnow],
  ['matsutoya', 'pearl-pierce', 'arrangement', 1982, .96, 'verified', '松任谷正隆负责《PEARL PIERCE》编曲与制作。', src.pearl],
  ['matsutoya', 'chefs-special', 'production', 1980, .95, 'verified', '松任谷正隆担任须藤薰出道作《Chef’s Special》编曲与制作。', src.chefs],
  ['masamichi-sugi', 'chefs-special', 'composition', 1980, .95, 'verified', '杉真理为须藤薰《Chef’s Special》创作多首主打旋律。', src.chefs],
  ['kadomatsu', 'bi-ki-ni', 'production', 1983, .98, 'verified', '角松敏生包办《Bi・Ki・Ni》A 面五曲词曲编配与制作。', src.bikini],
  ['kadomatsu', 'coool', 'production', 1984, .98, 'verified', '角松敏生担任杏里《COOOL》制作人并赴洛杉矶混音。', src.coool],
  ['kadomatsu', 'its-friday', 'production', 1986, .96, 'verified', '角松敏生发掘并制作 JADOES 首张专辑《It’s Friday》。', src.itsFriday],
  ['kadomatsu', 'catch-the-nite', 'production', 1988, .98, 'verified', '角松敏生统筹制作中山美穗《CATCH THE NITE》并包办多首词曲编配。', src.catchNite],
  ['matsumoto', 'pineapple', 'lyrics', 1982, .98, 'verified', '松本隆包办《Pineapple》全碟十首歌词。', src.pineapple],
  ['arai-yumi', 'pineapple', 'composition', 1982, .96, 'verified', '松任谷由实以吴田轻穗笔名为《Pineapple》创作《赤いスイートピー》《渚のバルコニー》《レモネードの夏》。', src.pineapple],
  ['ohtaki', 'candy', 'composition', 1982, .94, 'verified', '大泷咏一为松田圣子《Candy》创作《四月のラブレター》与《Rock’n’roll Good-bye》。', src.candy],
  ['hosono', 'candy', 'composition', 1982, .94, 'verified', '细野晴臣为松田圣子《Candy》创作《黄色いカーディガン》与《ブルージュの鐘》。', src.candy],
  ['hosono', 'utopia', 'composition', 1983, .96, 'verified', '细野晴臣为《Utopia》创作单曲《天国のキッス》。', src.utopia],
  ['matsumoto', 'candy', 'lyrics', 1982, .96, 'verified', '松本隆包办《Candy》全碟作词。', src.candy],
  ['takeuchi', 'crimson', 'composition', 1986, .98, 'verified', '竹内玛莉亚为中森明菜《CRIMSON》提供《OH NO, OH YES!》《駅》等五首词曲。', src.crimson],
  ['tatsuro', 'miss-m', 'arrangement', 1980, .94, 'verified', '山下达郎参与竹内玛莉亚《Miss M》B 面东京录音编配与和声。', src.missM],
  ['hayashi', 'love-songs-takeuchi', 'composition', 1980, .96, 'verified', '林哲司为竹内玛莉亚《LOVE SONGS》创作单曲《September》。', src.loveSongs],
  ['hayashi', 'rivers-island', 'composition', 1984, .98, 'verified', '林哲司担任杉山清贵 & Omega Tribe《River’s Island》主力作曲与编曲。', src.riversIsland],
  ['hayashi', 'first-finale', 'composition', 1985, .98, 'verified', '林哲司担任《FIRST FINALE》核心作曲与编曲。', src.firstFinale],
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
  ['g-city', 'midnight-cruisin', 'style', 1982, .94, 'consensus', '《Midnight Cruisin’》常被归为八十年代东京夜间兜风取向的都会流行代表作。', src.cruisin],
  ['g-city', 'thru-traffic', 'style', 1982, .92, 'consensus', '东北新干线《THRU TRAFFIC》凭借清透和声与吉他编配，成为近年黑胶再版潮中的热门长尾专辑。', src.thruTraffic],
  ['g-city', 'pacific', 'style', 1978, .92, 'consensus', '《PACIFIC》以南洋岛屿器乐企划奠定了后来海岸派唱片的度假想象。', src.pacific],
  ['g-city', 'miss-g', 'style', 1996, .88, 'consensus', '《miss.G》在九十年代中后期延续了柔和电钢琴与都会灵魂乐的唱作路数。', src.missG],
  ['g-city', 'obscure-ride', 'style', 2015, .88, 'consensus', 'cero《Obscure Ride》常被视为 2010 年代东京独立乐队重访都会律动的代表专辑。', src.obscureRide],
  ['g-city', 'the-show-lucky', 'style', 2015, .86, 'consensus', 'LUCKY TAPES《The SHOW》以铜管与轻快律动呼应八十年代都会流行趣味。', src.theShow],
  ['variety', 'plastic-love-youtube-2017', 'revival', 2017, .98, 'verified', '《Variety》收录曲《Plastic Love》的非官方加长版于 2017 年在 YouTube 推荐栏意外走红。', src.plasticWiki],
  ['takeuchi', 'plastic-love-youtube-2017', 'revival', 2017, .96, 'verified', '2017 年起的视频平台传播让竹内玛莉亚成为大批海外听众最早认识的日本都会流行歌手。', src.plasticWiki],
  ['pocket-park', 'stay-with-me-spotify-2020', 'revival', 2020, .98, 'verified', '《Pocket Park》收录的出道单曲《真夜中のドア〜Stay With Me》于 2020 年底登顶 Spotify 全球热传榜。', src.stayWiki],
  ['miki', 'stay-with-me-spotify-2020', 'revival', 2020, .96, 'verified', '松原美纪在去世十余年后因 2020 年底的跨国流媒体传播重新进入新一代听众视野。', src.stayWiki],
  ['rainych-stay-with-me', 'stay-with-me-spotify-2020', 'revival', 2020, .9, 'verified', '2020 年 10 月 Rainych 翻唱与随后短视频热潮共同推高了原曲在全球流媒体榜单的排名。', src.stayWiki],
  ['happy-end', 'sons-of-1973', 'influence', 1996, .92, 'verified', '《Sons of 1973》翻唱了 Happy End 1973 年曲目《外はいい天気》，直接回溯日本都市流行前史。', src.sons73],
  ['g-shibuya', 'sons-of-1973', 'style', 1996, .94, 'consensus', '以原声灵魂乐与 Free Soul 律动呈现九十年代涩谷系的另一条支脉。', src.sons73],
  ['sons-of-1973', 'sons-of-1973-youtube-2024', 'revival', 2024, .98, 'verified', '2024 年夏经 YouTube 推荐在海外收获数百万播放，带动原版 CD 溢价与官方黑胶复刻。', src.sons73],
  ['g-fusion', 'flying-beagle', 'style', 1987, .94, 'consensus', '《FLYING BEAGLE》以灵动爵士钢琴与放克铜管展现八十年代末日式融合器乐的明快一面。', src.flyingBeagle],
  ['g-bossa', 'tropical-dandy', 'style', 1975, .9, 'consensus', '借拉丁摇摆与南洋港口情调开启细野晴臣「热带三部曲」的海岛视野。', src.tropicalDandy],
  ['g-bossa', 'taian-yoko', 'style', 1976, .9, 'consensus', '将冲绳旋律、新奥尔良节奏与波萨诺瓦拼贴在同一张港口主题唱片中。', src.taianYoko],
  ['tatsuro', 'quiet-life', 'production', 1992, .96, 'verified', '山下达郎担任竹内玛莉亚《Quiet Life》编曲与制作。', src.quietLife],
  ['g-funk', 'such-a-funky-thang', 'style', 1988, .92, 'consensus', '标志八十年代末日式都会放克与 R&B 正式迈入百万销量的主流市场。', src.funkyThang],
];

export const citypopCoreEdges: Edge[] = [
  ...albums.flatMap(([artistOrList, id, , ja, en, , year, , , , , , source]): Edge[] => {
    const list = Array.isArray(artistOrList) ? artistOrList : [artistOrList];
    const title = albumTitleFromFields(ja, en);
    return list.map(from => ({
      from, to: id, role: 'artist' as const, year, weight: 1, confidence: 'verified' as const,
      musicology_note: '《' + title + '》主艺人', source,
    }));
  }),
  ...credits.map(([from, to, role, year, weight, confidence, musicology_note, source]): Edge => ({
    from, to, role, year, weight, confidence, musicology_note, source,
  })),
];
