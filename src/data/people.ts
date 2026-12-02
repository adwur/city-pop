import type { AtlasNode, Confidence, Edge, Role } from './model';

const folk = '民谣与新音乐';
const coast = '海岸与度假';
const groove = '都会与律动';
const fusion = '融合与器乐';
const pop = '歌谣与主流';
const indie = '涩谷与独立';
const rediscovery = '网络再发现';
const consensus = 'consensus';
const debatable = 'debatable';
const jp = (title: string) => 'https://ja.wikipedia.org/wiki/' + encodeURIComponent(title);
const en = (title: string) => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replaceAll(' ', '_'));
const pacific = 'https://lightintheattic.net/products/pacific-breeze-japanese-city-pop-aor-boogie-1976-1986';

// 入谱年取首次相关团体、唱片或可辨认工作阶段；不把入谱年当作出生年、出道日或风格定名日。
// 数轴是一项编辑性听感判断。署名可核查不等于其数轴值是测量结果。
type Entry = readonly [id:string, zh:string, ja:string, en:string, year:number, branch:string, x:number, y:number, confidence:Confidence, note:string, aliases?:string, source?:string, hub?:boolean];

function entry(kind: AtlasNode['kind'], row: Entry): AtlasNode {
  const [id, zh, ja, latin, year, branch, x, y, confidence, note, aliases, source, hub] = row;
  const names = (aliases ?? '').split('|').filter(Boolean);
  return {id, kind, zh, ja, en:latin, aliases:names, year, branch, x, y, confidence,
    musicology_note:note, source:source ?? jp(ja), ...(hub ? {hub:true} : {})};
}

const artistRows: Entry[] = [
  ['happy-end','Happy End','はっぴいえんど','Happy End',1969,folk,20,20,consensus,'《风街浪漫》的街巷日语与美式民谣摇滚电声并置。靠近本土一侧指歌词与叙事，乐队本身早于 City Pop 标签。','幸福结局|Happii Endo'],
  ['caramel-mama','Caramel Mama','キャラメル・ママ','Caramel Mama',1973,folk,-17,12,consensus,'《飞机云》的录音室伴奏让节奏组留出歌声和键盘的空间；属于歌手之间的伴奏网络。','焦糖妈妈|Kyarameru Mama',jp('ティン・パン・アレー')],
  ['tin-pan-alley','Tin Pan Alley','ティン・パン・アレー','Tin Pan Alley',1975,groove,-41,5,consensus,'从 Caramel Mama 延伸出来的录音室群体，把乡村吉他、灵魂节奏和歌谣伴奏放进同一工作方法。','叮砰巷|Tin Pan Array',undefined,true],
  ['hosono','细野晴臣','細野晴臣','Haruomi Hosono',1969,coast,-37,48,debatable,'本图侧重《泰安洋行》《Paraiso》的热带想象；早期民谣、YMO 的电子乐与晚期环境音乐会给出截然不同的坐标。','细野|Harry Hosono|Hosono Haruomi',pacific,true],
  ['ohtaki','大泷咏一','大瀧詠一','Eiichi Ohtaki',1969,coast,-53,66,consensus,'尼亚加拉时期的多层和声与轰鸣混响援引美式制作传统，《A Long Vacation》把它们放在假日场景里。','大滝詠一|大瀧詠一|Eiichi Otaki|Ohtaki Eiichi','https://www.sonymusic.co.jp/artist/EiichiOhtaki/',true],
  ['matsumoto','松本隆','松本隆','Takashi Matsumoto',1969,folk,66,-18,consensus,'从 Happy End 的鼓手走向作词工作。「风街」和都市记忆属于日语叙事轴，作品的日夜差异多由合作方决定。','Matsumoto Takashi',undefined,true],
  ['suzuki','铃木茂','鈴木茂','Shigeru Suzuki',1969,groove,-47,27,consensus,'《Band Wagon》的电吉他和放克节奏把洛杉矶录音经验带进日本乐队语汇；轻快并非全盘海岸题材。','Suzuki Shigeru',undefined,true],
  ['arai-yumi','荒井由实','松任谷由実','Yumi Arai',1972,folk,45,6,consensus,'《飞机云》《中央高速公路》把私密的日语观察与钢琴、和声编配相连，城市公路意象也不全是夜景。','荒井由実|松任谷由实|Yumi Matsutoya|Yuming','https://yuming.co.jp/'],
  ['matsutoya','松任谷正隆','松任谷正隆','Masataka Matsutoya',1973,folk,24,8,consensus,'从 Caramel Mama 的键盘到荒井由实的编曲，管弦色彩、键盘层次服务于歌曲结构；坐标指这一合作段落。','Matsutoya Masataka',undefined,true],
  ['inoue','井上阳水','井上陽水','Yosui Inoue',1969,folk,67,-19,consensus,'《冰的世界》的创作歌手叙事有阴影与疏离感；民谣是起点，后期都市流行与电子编曲更靠近中央。','井上陽水|Yōsui Inoue|Inoue Yosui'],
  ['sugar-babe','Sugar Babe','シュガー・ベイブ','Sugar Babe',1973,groove,-39,26,consensus,'《Songs》的人声叠唱和切分节奏把美式流行写作引入日语歌；仍能听见小乐队的轻盈质地。','Sugar Baby|砂糖宝贝|Shugā Beibu','https://www.tatsuro.co.jp/biography/'],
  ['tatsuro','山下达郎','山下達郎','Tatsuro Yamashita',1973,coast,-64,57,consensus,'以《Ride on Time》和《For You》的切分吉他、多轨和声及海滨曲目为锚。《Spacy》的夜间段落会拉低纵轴。','Yamashita Tatsuro|达郎','https://www.tatsuro.co.jp/biography/',true],
  ['onuki','大贯妙子','大貫妙子','Taeko Onuki',1973,groove,-27,-33,consensus,'《Sunshower》的律动与《都会》的都市疏离并行。之后的室内乐与欧陆流行阶段不宜用同一标签概括。','大貫妙子|Taeko Ohnuki|Taeko Ōnuki|Onuki Taeko','https://onukitaeko.jp/'],
  ['takeuchi','竹内玛莉亚','竹内まりや','Mariya Takeuchi',1978,groove,-28,-49,consensus,'以《Variety》的成人流行歌曲写作及《Plastic Love》的夜间律动为锚；早期轻快流行和后期抒情曲变动明显。','竹内玛利亚|竹内麻理惠|Takeuchi Mariya','https://www.mariyat.co.jp/'],
  ['kadomatsu','角松敏生','角松敏生','Toshiki Kadomatsu',1981,groove,-65,-13,consensus,'《After 5 Clash》的贝斯切分贴近夜生活，早期《Sea Breeze》和后来的器乐唱片则偏海岸；保留这种张力。','Kadomatsu Toshiki','https://www.toshiki-kadomatsu.jp/',true],
  ['anri','杏里','杏里','Anri',1978,coast,-44,46,consensus,'《Timely!!》的舞曲节拍和海滨旋律并列，日间定位取自海岸唱片的整体语境，开场曲仍有夜间戏剧感。','川岛荣子|Eiko Kawashima|かわしまえいこ','https://anri-music.com/'],
  ['miki','松原美纪','松原みき','Miki Matsubara',1979,groove,-38,-71,consensus,'《真夜中のドア》把夜半对话置于克制的灵魂乐律动。后来的爵士表演和动画歌曲拓宽了她的轮廓。','松原美樹|Matsubara Miki|Stay With Me|真夜中のドア','https://news.ponycanyon.co.jp/2021/01/46931'],
  ['terao','寺尾聪','寺尾聰','Akira Terao',1966,pop,23,-67,consensus,'《Reflections》的低声唱法与慢速放克伴奏呈现成人夜景，日语歌谣的旋律陈述仍居中心。','寺尾聡|寺尾聪|Terao Akira|ルビーの指環',jp('寺尾聰')],
  ['sugiyama','杉山清贵','杉山清貴','Kiyotaka Sugiyama',1983,coast,-36,79,consensus,'以 Omega Tribe 时期和单飞早期的清亮长音、夏季海滨歌词为锚；抒情歌曲并不总是明朗。','杉山清貴|Sugiyama Kiyotaka'],
  ['omega-tribe','杉山清贵 & Omega Tribe','杉山清貴&オメガトライブ','Kiyotaka Sugiyama & Omega Tribe',1983,coast,-38,84,consensus,'《Aqua City》的平滑和声与海岸意象构成鲜明的夏日商业流行，歌谣副歌又使它区别于纯器乐融合。','杉山清貴＆オメガトライブ|Omega Tribe|欧米伽部落','https://www.vap.co.jp/sugiyamaomega_40th_anniversary/about/'],
  ['hayashi','林哲司','林哲司','Tetsuji Hayashi',1973,pop,3,-6,consensus,'同一位作曲者写过夜间的《真夜中のドア》和海岸气息的《Summer Suspicion》。中间坐标用于表现署名的跨度。','Hayashi Tetsuji',undefined,true],
  ['takanaka','高中正义','高中正義','Masayoshi Takanaka',1971,fusion,-72,89,consensus,'《Brasilian Skies》与《Blue Lagoon》以电吉他音色连接融合乐和度假想象；坐标不包含所有实验性长篇作品。','Takanaka Masayoshi','https://takanaka.com/'],
  ['casiopea','Casiopea','カシオペア','Casiopea',1976,fusion,-83,37,consensus,'《Mint Jams》的高速合奏、切分贝斯和干净电吉他交错。明亮音色指向日间，唱片主要归入器乐融合爵士。','仙后座乐队|Cassiopeia|カシオペア',jp('カシオペア_(バンド)')],
  ['noro','野吕一生','野呂一生','Issei Noro',1976,fusion,-80,38,consensus,'以 Casiopea 的吉他曲为锚，迅速的乐句和对位式合奏偏融合乐，明亮感来自音色而非歌词。','Noro Issei',undefined,true],
  ['sakurai','樱井哲夫','櫻井哲夫','Tetsuo Sakurai',1976,fusion,-84,24,consensus,'Casiopea 时期电贝斯把高速过门和重拍接起来；舞曲性的判断指合奏中的节奏作用。','桜井哲夫|Sakurai Tetsuo',undefined,true],
  ['aoyama','青山纯','青山純','Jun Aoyama',1979,groove,-51,17,consensus,'以山下达郎录音中的鼓为定位依据，强劲拍点兼顾律动和抒情，鼓手自身没有固定的昼夜题材。','Aoyama Jun',undefined,true],
  ['ito-koki','伊藤广规','伊藤広規','Koki Ito',1979,groove,-55,13,consensus,'与青山纯搭档的电贝斯为城市流行提供弹性低频；横纵轴说明代表录音的伴奏特征。','伊藤廣規|Kōki Itō|Ito Koki',undefined,true],
  ['yoshida-minako','吉田美奈子','吉田美奈子','Minako Yoshida',1973,groove,-49,-51,consensus,'《Monochrome》到《Light’n Up》的紧密节奏与灵魂乐唱法置于夜色一侧；早期《扉の冬》更接近民谣。','Yoshida Minako',undefined,true],
  ['epo','EPO','EPO','Epo',1980,groove,-37,36,consensus,'翻唱 Sugar Babe 的《DOWN TOWN》，明晰的律动与广播流行语感相接，轻盈的都市白昼居多。','エポ|佐藤榮子|EPO',jp('EPO')],
  ['yasuko-agawa','阿川泰子','阿川泰子','Yasuko Agawa',1978,fusion,-86,-44,consensus,'《Skindo-Le-Le》所代表的爵士放克、巴西律动和爵士歌手身份交织；夜间定位侧重演唱语境。','Agawa Yasuko'],
  ['junko-ohashi','大桥纯子','大橋純子','Junko Ohashi',1974,groove,-48,-45,consensus,'美乃家セントラル・ステイション时期的灵魂唱腔与律动突出，《たそがれマイ・ラブ》的黄昏感和慢歌并存。','大橋純子|Junko Ōhashi|Ohashi Junko'],
  ['junko-yagami','八神纯子','八神純子','Junko Yagami',1974,pop,19,-21,consensus,'《みずいろの雨》的长线条旋律带有歌谣剧场性，《Communication》则明显往合成器放克移动。','八神純子|Yagami Junko'],
  ['tomoko-aran','亚兰知子','亜蘭知子','Tomoko Aran',1981,groove,-43,-82,consensus,'《浮游空间》的合成器声场与《Midnight Pretenders》的夜色相合；唱片中也有明亮、尖锐的电子流行。','亚兰智子|亞蘭知子|Aran Tomoko|Midnight Pretenders',jp('亜蘭知子'),true],
  ['kaoru-akimoto','秋元薰','秋元薫','Kaoru Akimoto',1985,groove,-43,-70,consensus,'《Cologne》的《Dress Down》靠弯曲低音、节拍与贴近麦克风的唱法制造亲密的夜店空间。','秋元薫|秋元熏|Akimoto Kaoru|Dress Down',jp('秋元薫')],
  ['yuri-kokubu','国分友里惠','国分友里恵','Yurie Kokubu',1983,groove,-45,-44,consensus,'《Relief 72 Hours》的灵魂乐唱法和律动构成午夜感。《Just a Joke》的速度又给听感带来明亮反差。','国分友里恵|Yuri Kokubu|Kokubu Yurie'],
  ['makoto-matsushita','松下诚','松下誠','Makoto Matsushita',1981,groove,-70,-54,consensus,'《First Light》的细密和弦、电钢琴和贴耳歌声贴近西海岸 AOR；《September Rain》转换成偏冷的室内景深。','松下誠|Matsushita Makoto',jp('松下誠'),true],
  ['ymo','黄色魔术交响乐团','イエロー・マジック・オーケストラ','Yellow Magic Orchestra',1978,fusion,-45,-10,debatable,'与 City Pop 共享细野、坂本、高桥等录音室人员，音序器和电子异国情调另成一脉，故以邻接节点呈现。','YMO|黄色魔术管弦乐团|Yellow Magic Orchestra','https://www.sonymusic.co.jp/artist/YMO/'],
  ['sakamoto','坂本龙一','坂本龍一','Ryuichi Sakamoto',1975,fusion,-56,-25,consensus,'《Sunshower》中的键盘编排和 YMO 的合成器音色连接了不同工作场景。此位置取自流行录音室贡献。','坂本龍一|Sakamoto Ryuichi','https://www.sitesakamoto.com/',true],
  ['takahashi','高桥幸宏','高橋幸宏','Yukihiro Takahashi',1972,fusion,-49,-20,consensus,'《Saravah!》的法国流行、灵魂乐与严谨鼓组并置；夜景归属侧重克制的演唱，与电子乐时期区分。','高橋幸宏|Takahashi Yukihiro',undefined,true],
  ['piper','Piper','PIPER','Piper',1981,coast,-60,87,consensus,'《Summer Breeze》和《Sunshine Kiz》的和声、明快律动及封面沿着度假支线展开；代表乐队的夏日阶段。','パイパー|山本圭右',jp('PIPER')],
  ['keiko-kimura','木村惠子','木村恵子','Keiko Kimura',1988,pop,23,-35,consensus,'《Style》以轻细歌声和都市室内场景为中心，八十年代末的平滑伴奏延续成年流行的习惯。','木村恵子|Kimura Keiko',jp('木村恵子')],
  ['bread-and-butter','Bread & Butter','ブレッド&バター','Bread & Butter',1969,coast,-38,74,consensus,'岩泽兄弟的和声与湘南海岸意象相联，《あの頃のまま》又把轻柔日常写成都市回忆。','Bread and Butter|岩泽兄弟',jp('ブレッド&バター')],
  ['southern-all-stars','南方群星','サザンオールスターズ','Southern All Stars',1978,pop,21,42,debatable,'湘南海岸意象和美式节奏与歌谣喜剧性并存。常归于大众摇滚或 J-Pop，作为共享夏季想象的对照。','南天群星|南方之星|桑田佳祐','https://southernallstars.jp/'],
  ['omega-1986','1986 Omega Tribe','1986オメガトライブ','1986 Omega Tribe',1986,coast,-42,78,consensus,'以 Carlos Toshiki 的声线与《君は1000%》为锚，延伸了同一制作企划的海岸商业流行路线。','カルロス・トシキ|Carlos Toshiki & Omega Tribe',jp('1986オメガトライブ')],
  ['flippers-guitar','Flipper’s Guitar','フリッパーズ・ギター',"Flipper's Guitar",1989,indie,-57,35,consensus,'六十年代流行、独立吉他和拼贴式引用构成音乐书架般的听感；与 City Pop 的联系在跨国选材。','Flippers Guitar|小泽健二|小山田圭吾'],
  ['pizzicato-five','Pizzicato Five','ピチカート・ファイヴ','Pizzicato Five',1985,indie,-58,18,consensus,'小西康阳时期把六十年代电影配乐、采样和舞池律动连在一起。都市感强，昼夜位置随曲目变化。','Pizzicato 5|P5|小西康阳'],
  ['cornelius','小山田圭吾 / Cornelius','小山田圭吾','Cornelius',1989,indie,-60,6,debatable,'1989 年以 Flipper’s Guitar 成员身份入谱，1993 年启用个人名义。以《Fantasma》的剪贴与吉他实验标定坐标。','小山田圭吾|Keigo Oyamada|コーネリアス','https://www.cornelius-sound.com/jp/biography/index.html'],
  ['tajima','田岛贵男','田島貴男','Takao Tajima',1987,indie,-41,-29,consensus,'带着灵魂乐唱腔往返于 Original Love 和 Pizzicato Five。两段任职将独立乐队、涩谷流行及爵士放克连起来。','田島貴男|Tajima Takao','https://originallove.com/biography',true],
  ['original-love','Original Love','ORIGINAL LOVE','Original Love',1987,indie,-36,-34,consensus,'田岛贵男的灵魂唱腔与节奏吉他指向酸爵士和都会流行，《接吻》呈现温和夜色。','田島貴男|Tajima Takao','https://originallove.com/biography'],
  ['fishmans','Fishmans','フィッシュマンズ','Fishmans',1987,indie,-47,-70,debatable,'从雷鬼、Dub 的延时和低频发展到《Long Season》的长篇迷幻空间。此处是城市独立音乐的平行分支。','Fishmans|Fisshumanzu','https://www.fishmans.jp/biography/'],
  ['sato','佐藤伸治','佐藤伸治','Shinji Sato',1987,indie,-41,-63,consensus,'Fishmans 漂浮的嗓音和反复吟唱与低频留白相连；听感更接近 Dub 与梦幻流行的夜间分支。','佐藤伸治|Sato Shinji',jp('佐藤伸治')],
  ['kirinji','麒麟儿','キリンジ','Kirinji',1996,indie,-16,-23,debatable,'堀込兄弟时期以复杂和弦和日语寓言连接成人流行与九十年代后独立创作；和早期 City Pop 的关系属于再阐释。','麒麟児|堀込泰行|堀込高樹','https://www.kirinji-official.com/'],
  ['towa-tei','鄭東和','テイ・トウワ','Towa Tei',1990,indie,-66,-12,consensus,'从 Deee-Lite 到《Future Listening!》，采样、浩室节拍与波萨诺瓦选材表现俱乐部与室内听赏的交界。','郑东和|Towa Tei|鄭東和','https://www.towatei.com/'],
  ['hitomitoi','一十三十一','一十三十一','Hitomitoi',2002,rediscovery,-37,-57,consensus,'《City Dive》把成人流行、深夜舞曲和新录制的合成器编排联系起来，是以创作重访都市语汇的案例。','Hitomi Toi|一十三十一','https://www.jvcmusic.co.jp/-/Profile/A026842.html'],
  ['cunimondo','库尼蒙多泷口','クニモンド瀧口','Cunimondo Takiguchi',2003,rediscovery,-38,-31,consensus,'流线形的主创与《City Dive》的制作人，把古典都市流行的配器听感与当代 DJ 制作相连。','クニモンド瀧口|库尼蒙多泷口','https://tokion.jp/2021/04/15/cunimondo-takiguchi-breaks-down-the-era-of-city-music-part2/',true],
  ['ryusenkei','流线形','流線形','Ryusenkei',2003,rediscovery,-41,-35,consensus,'《City Music》和《Tokyo Sniper》在新录音里恢复弦乐、和声与律动；复兴途径是写新歌及制作。','RYUSENKEI|流線形|クニモンド瀧口','https://www.jvcmusic.co.jp/-/Profile/A026842.html',true],
  ['suchmos','Suchmos','Suchmos','Suchmos',2013,rediscovery,-47,-23,debatable,'《STAY TUNE》的酸爵士节奏与夜间车程意象与都会流行相邻。乐队的摇滚、嘻哈和灵魂乐背景另有来处。','サチモス|Stay Tune','https://www.suchmos.com/'],
  ['never-young-beach','Never Young Beach','never young beach','Never Young Beach',2014,rediscovery,-3,54,debatable,'《YASHINOKI HOUSE》的人声松弛感、吉他和日常日语叙事接近民谣摇滚；新都市流行是外界的宽泛归组。','ネバヤン|安部勇磨','https://neveryoungbeach.jp/'],
  ['night-tempo','Night Tempo','Night Tempo','Night Tempo',2016,rediscovery,-50,-70,debatable,'把昭和唱片的片段和 Future Funk 循环置于当代舞池；混音与选曲是复兴机制，其制作语境距原发行时代很远。','ナイト・テンポ|夜韵|昭和グルーヴ','https://nighttempo.com/'],
  ['ginger-root','Ginger Root','ジンジャー・ルート','Ginger Root',2017,rediscovery,-64,34,debatable,'《City Slicker》的合成器与复古广播视觉在美国独立制作中重写日式都会流行，是跨国回流后的新作品。','姜根|Cameron Lew','https://www.gingerrootmusic.com/'],
  ['niagara-triangle','尼亚加拉三角','ナイアガラ・トライアングル','Niagara Triangle',1976,coast,-43,43,consensus,'第一辑把伊藤银次、大泷咏一和山下达郎并列在同一项目，三人的旋律与节奏处理仍可区分。','Niagara Triangle Vol. 1|ナイアガラ',jp('NIAGARA TRIANGLE Vol.1')],
  ['ginji','伊藤银次','伊藤銀次','Ginji Ito',1972,groove,-36,29,consensus,'从ごまのはえ到尼亚加拉三角，切分吉他和轻快合唱体现日本摇滚向城市流行的过渡。','Ginji Itō|Ito Ginji',undefined,true],
  ['beach-boys','海滩男孩','ザ・ビーチ・ボーイズ','The Beach Boys',1961,coast,-96,93,consensus,'冲浪题材与多声部和音是本图的日间端点；《Pet Sounds》等作品的内省气质并未被这一个点完整代表。','Beach Boys|ビーチ・ボーイズ','https://thebeachboys.com/'],
  ['steely-dan','斯蒂利·丹','スティーリー・ダン','Steely Dan',1972,groove,-92,-52,consensus,'《Aja》的爵士和弦、精密录音与疏离叙事，是比较日本 AOR 时的美国参照物。','Steely Dan|钢铁丹','https://www.steelydan.com/'],
  ['boz-scaggs','博兹·斯卡格斯','ボズ・スキャッグス','Boz Scaggs',1965,groove,-92,-34,consensus,'《Silk Degrees》的蓝眼灵魂乐、成人流行和从容律动，为本图西海岸 AOR 一端提供听感坐标。','Boz Skaggs|鲍兹·史凯格兹','https://www.bozscaggs.com/'],

];
export const people: AtlasNode[] = artistRows.map(row => entry('artist', row));

const genreRows: Entry[] = [
  ['g-surf','冲浪摇滚','サーフ・ロック','Surf Rock',1960,coast,-97,97,consensus,'强混响电吉他、器乐疾奏和加州海滨文化构成早期 Surf；后来的海滩流行还借用多声部合唱。','Surf Music|サーフミュージック|冲浪音乐',en('Surf music')],
  ['g-aor','西海岸 AOR','ウエストコーストAOR','West Coast AOR',1970,groove,-88,-17,consensus,'这里采用日本唱片业对 Adult Oriented Rock 的用法，强调成熟听众、柔和和声与录音室制作。场景可横跨昼夜。','Adult Oriented Rock|西海岸摇滚|ヨット・ロック|Yacht Rock',jp('AOR')],
  ['g-funk','放克','ファンク','Funk',1965,groove,-95,-21,consensus,'贝斯、节奏吉他与鼓围绕第一拍构成错位循环。夜间定位侧重本库的舞池样本，放克本身没有场景边界。','Funky|放克律动',en('Funk')],
  ['g-boogie','布吉舞曲','ブギー','Boogie',1979,groove,-88,-66,consensus,'此处专指后迪斯科时代偏电子化的切分贝斯与节拍。与早期 boogie-woogie 钢琴风格同名异义。','Post-disco Boogie|布吉|ブギー・ファンク',en('Boogie (genre)')],
  ['g-fusion','融合爵士','フュージョン','Jazz Fusion',1967,fusion,-92,14,consensus,'强调爵士即兴与电贝斯、键盘、摇滚节拍的交汇；日本器乐团体在唱片市场上与 City Pop 邻接。','Fusion Jazz|Jazz Rock|爵士融合',en('Jazz fusion')],
  ['g-soul','灵魂乐与节奏布鲁斯','ソウル／R&B','Soul / R&B',1955,groove,-96,-30,consensus,'福音演唱传统、回应式和声和节拍组织进入日本录音室；纵轴仅表示本库所选慢拍与舞曲录音。','Soul|R&B|Rhythm and Blues|灵歌|ソウルミュージック',en('Soul music')],
  ['g-folkrock','民谣摇滚','フォーク・ロック','Folk Rock',1965,folk,-58,28,consensus,'以创作歌手的词曲和电声乐队合奏为交汇点，日本作者进一步发展日语音节与摇滚节奏的关系。','Folk-rock|Folk Rock|民谣摇滚',en('Folk rock')],
  ['g-jfolk','日本民谣运动','日本のフォーク','Japanese Folk Revival',1965,folk,85,16,consensus,'这里指六七十年代唱片、校园与街头的创作民谣；歌词立场和个人叙事权重较高。','日式民谣|日语民谣|和製フォーク|Japanese Folk',jp('日本のフォークソング')],
  ['g-new','新音乐','ニューミュージック','New Music',1970,folk,64,5,consensus,'七十年代日本唱片业用于概括创作歌手及其录音室化的一组标签。它与民谣、摇滚、歌谣曲都有交集。','New Music|日本新音乐|Nyū Myūjikku',jp('ニューミュージック')],
  ['g-kayo','歌谣曲','歌謡曲','Kayōkyoku',1930,pop,92,0,consensus,'横轴突出日语词曲与唱片、广播的工业分工；同属歌谣曲的歌手可采用爵士、拉丁或迪斯科编制。','Kayokyoku|Kayōkyoku|日本歌谣曲|歌謡曲',en('Kayōkyoku')],
  ['g-city','都市流行','シティ・ポップ','City Pop',1975,groove,-20,-5,debatable,'跨越唱作人、AOR、舞曲及歌谣工业的历史性伞形标签；现代网络选曲与七八十年代日本营销并不完全重合。','城市流行|城市流行乐|Citypop|シティポップ',pacific],
  ['g-disco','迪斯科','ディスコ','Disco',1972,groove,-93,-70,consensus,'连续四拍与律动贝斯服务于舞池；日本的声乐迪斯科录音常保留鲜明歌谣式主歌和副歌。','Disco Soul|迪斯可',en('Disco')],
  ['g-synth','合成器流行','シンセポップ','Synth-pop',1975,fusion,-73,-35,consensus,'合成器和音序器参与旋律、低音与节拍。夜间质感来自本库的代表音色，并非技术本身所决定。','Synth Pop|Synthpop|テクノポップ|Techno-pop',en('Synth-pop')],
  ['g-bossa','波萨诺瓦','ボサノヴァ','Bossa Nova',1958,coast,-94,72,consensus,'巴西吉他切分与低声演唱进入日本爵士、度假唱片和后来的采样作品；将其单独列出以保留巴西来源。','Bossa|巴萨诺瓦|ボサノバ',en('Bossa nova')],
  ['g-dub','Dub 音乐','ダブ','Dub',1968,indie,-92,-74,consensus,'牙买加混音传统通过延时、混响和低频留白创造空间；在 Fishmans 等独立乐队中提供另一条城市音景。','Dub Reggae|达布|雷鬼混音',en('Dub music')],
  ['g-shibuya','涩谷系','渋谷系','Shibuya-kei',1989,indie,-53,18,consensus,'九十年代的唱片收藏、跨国流行引用与样本拼贴组成松散场景，和八十年代都会流行共享部分听众与参照物。','涉谷系|澀谷系|Shibuyakei|Shibuya Kei',en('Shibuya-kei')],
  ['g-jpop','日本主流流行','J-POP','J-pop',1988,pop,44,-1,consensus,'八十年代末以后日语大众流行的产业名称，内部跨度极大；此处用作商业歌手与媒体路径的比较层。','JPop|Japanese Pop|日本流行音乐|Jポップ',en('J-pop')],
  ['g-acid','酸爵士','アシッド・ジャズ','Acid Jazz',1987,indie,-78,-37,consensus,'爵士、放克、灵魂与俱乐部文化相遇，解释田岛贵男、Suchmos 等跨世代的律动关联。','Acid Jazz|酸性爵士',en('Acid jazz')],
  ['g-sophisti','精致流行','ソフィスティ・ポップ','Sophisti-pop',1983,groove,-74,-63,debatable,'英国音乐语境中的成人流行分类，爵士化与精致制作可作夜间对照。将此词倒用到日本唱片属于类比。','Sophisti Pop|Sophistipop|精致都会流行',en('Sophisti-pop')],
  ['g-vapor','蒸汽波','ヴェイパーウェイヴ','Vaporwave',2010,rediscovery,-48,-57,consensus,'网络艺术与声音制作重组商场音乐、广告和旧流行媒介。只在具体采样或传播案例中与 City Pop 连线。','Vaporwave|气泡波|Vapourwave',en('Vaporwave')],
  ['g-future','未来放克','フューチャー・ファンク','Future Funk',2012,rediscovery,-64,-64,consensus,'以迅速循环、四拍和压缩感处理日欧美旧唱片，是数字舞曲再制作语境中的回流机制。','Future Funk|フューチャーファンク',en('Future funk')],
];
export const genres: AtlasNode[] = genreRows.map(row => entry('genre', row));

// “style” 从参照风格指向个案，是归类或比较；它不宣称双方见过面、出现过采样或有可证实的师承。
// 年份记录代表录音/活动年。关系权重表示关联对本研究的解释力度，而非概率。
type Style = readonly [root:string, subject:string, year:number, weight:number, note:string, contested?:boolean];
const styles: Style[] = [
  ['g-folkrock','happy-end',1971,.91,'《风街浪漫》的电吉他、乡村色彩与日语音节构成民谣摇滚范本。'],
  ['g-jfolk','inoue',1972,.89,'《断絶》以日语唱作和民谣演出为起点。'],
  ['g-new','arai-yumi',1973,.92,'《飞机云》的个人叙事与录音室编制代表 New Music 扩展的制作空间。'],
  ['g-new','inoue',1973,.88,'《冰的世界》的作者中心写作连接民谣市场和七十年代新音乐听众。'],
  ['g-folkrock','caramel-mama',1973,.62,'早期为歌手伴奏时，电声乐器保留了乡村及民谣摇滚的乐队感。'],
  ['g-funk','tin-pan-alley',1975,.78,'《Caramel Mama》里的《Choppers Boogie》把贝斯和吉他切分置于中心。'],
  ['g-bossa','hosono',1978,.38,'《Paraiso》的泛热带想象可与巴西流行比较，但混合了多种海洋音乐语汇。',true],
  ['g-surf','ohtaki',1981,.66,'《A Long Vacation》以海滨想象和密叠人声呼应美国夏日流行，非整张器乐冲浪摇滚。',true],
  ['g-jfolk','matsumoto',1971,.56,'《风街浪漫》的日语城市记忆与当时作者性歌词并行，连接指叙事而非编曲。'],
  ['g-funk','suzuki',1975,.87,'洛杉矶录制的《Band Wagon》以电吉他、键盘和切分律动推开主歌。'],
  ['g-new','matsutoya',1973,.78,'《飞机云》的键盘和编配展示新音乐从个人写作到录音室的转译。'],
  ['g-soul','sugar-babe',1975,.76,'《DOWN TOWN》的律动和合唱体现灵魂乐转译到日语乐队语境的做法。'],
  ['g-aor','tatsuro',1982,.86,'《For You》以精密分轨、和声和成人流行写作构成西海岸 AOR 的比较样本。'],
  ['g-soul','tatsuro',1980,.88,'《Ride on Time》的拍点、唱腔与多声部处理使灵魂乐根源清晰可闻。'],
  ['g-city','onuki',1977,.84,'《都会》以疏离叙事和昼夜转换进入都市歌曲选集的核心曲目。'],
  ['g-boogie','takeuchi',1984,.77,'《Plastic Love》的切分贝斯与反复舞曲节奏是从后迪斯科角度重听的依据。'],
  ['g-aor','kadomatsu',1981,.80,'《Sea Breeze》的平滑分部与海岸场景延伸成人流行听感。'],
  ['g-boogie','kadomatsu',1984,.92,'《After 5 Clash》的电贝斯、合成器与规则节拍将晚间舞池推到前景。'],
  ['g-disco','anri',1983,.78,'《I Can’t Stop The Loneliness》等曲的推进律动与层次鲜明的副歌连结舞曲市场。'],
  ['g-soul','miki',1979,.84,'《真夜中のドア》的减法节奏、贝斯和有弹性的声线延续成人灵魂乐语汇。'],
  ['g-kayo','terao',1981,.88,'《ルビーの指環》的日语旋律和男声叙述延续歌谣单曲传统。'],
  ['g-aor','terao',1981,.73,'《Reflections》的干净吉他、切分低音与抒情声线为西海岸 AOR 听法提供支点。'],
  ['g-aor','sugiyama',1986,.77,'单飞专辑《beyond…》以海岸意象与清亮、流畅的成人流行旋律相连。'],
  ['g-city','omega-tribe',1983,.87,'《Aqua City》把都市唱片制作的分工和夏日度假安排进同一企划。'],
  ['g-kayo','hayashi',1979,.80,'《真夜中のドア》把易辨的歌谣旋律置入现代节奏组。'],
  ['g-fusion','takanaka',1976,.95,'《Seychelles》的电吉他主旋律与节奏组明确属于日式融合器乐谱系。'],
  ['g-fusion','casiopea',1979,.98,'首张唱片以独奏、切分与复杂合奏回应跨国爵士融合的编制。'],
  ['g-fusion','noro',1979,.92,'同名专辑中的电吉他书写把旋律陈述和高速乐句并列。'],
  ['g-fusion','sakurai',1982,.95,'《Mint Jams》的贝斯跑动与鼓点卡合，是器乐团体的声响标识。'],
  ['g-funk','aoyama',1982,.69,'《For You》的节奏组强调乐句之间的弹性拍点；连线仅解释代表录音。'],
  ['g-funk','ito-koki',1982,.82,'《Sparkle》的贝斯从切分吉他的空隙进入，呈现录音室放克的节奏组织。'],
  ['g-soul','yoshida-minako',1982,.93,'《Light’n Up》的合唱、切分与灵魂乐咬字共同塑造音色。'],
  ['g-city','epo',1980,.84,'以 Sugar Babe 的《DOWN TOWN》登场，让旧乐队曲目进入新十年的广播流行。'],
  ['g-fusion','yasuko-agawa',1982,.83,'《Gravy》把爵士声乐和电声律动并列，是跨入融合乐目录的例子。'],
  ['g-soul','junko-ohashi',1977,.92,'美乃家セントラル・ステイション的乐队推进为大桥的灵魂唱腔提供支撑。'],
  ['g-kayo','junko-yagami',1978,.80,'《みずいろの雨》的高音副歌延续歌谣单曲剧场感。'],
  ['g-synth','junko-yagami',1985,.78,'《Communication》采用合成器与电声放克编配，和早期单曲形成对照。'],
  ['g-synth','tomoko-aran',1983,.86,'《浮游空间》的合成器纹理和鼓组让夜间叙事出现未来感。'],
  ['g-boogie','kaoru-akimoto',1986,.91,'《Dress Down》的低频循环与后迪斯科式律动适合作为 Boogie 样本。'],
  ['g-sophisti','kaoru-akimoto',1986,.37,'声乐克制和精细编排与英国 Sophisti-pop 有美学共性，作为跨地域比较。',true],
  ['g-soul','yuri-kokubu',1983,.78,'《Relief 72 Hours》把灵魂唱腔放进打磨细致的日本成人流行制作。'],
  ['g-aor','makoto-matsushita',1981,.94,'《First Light》的键盘、和弦色彩及近距离人声是本图西海岸 AOR 的代表。'],
  ['g-synth','ymo',1978,.96,'首张唱片大量使用合成器与音序器重写旧流行和异国情调器乐。'],
  ['g-synth','sakamoto',1978,.89,'《千のナイフ》的电子键盘和实验性音序构成早期个人录音的核心。'],
  ['g-synth','takahashi',1981,.83,'《Neuromantic》以合成器与歌手身份连结乐队外的电子流行写作。'],
  ['g-aor','piper',1983,.86,'《Summer Breeze》的和声和夏日主题属于日本录音室的轻快 AOR 路线。'],
  ['g-city','keiko-kimura',1988,.64,'以《Style》的都市日常与轻巧录音风格观察八十年代末的延续。'],
  ['g-folkrock','bread-and-butter',1974,.79,'《Barbecue》的二人和声与面向海岸的轻柔民谣乐队音色相连。'],
  ['g-kayo','southern-all-stars',1978,.59,'《勝手にシンドバッド》的日语流行副歌与摇滚喜剧感共存，非歌谣曲单一起源。',true],
  ['g-city','omega-1986',1986,.79,'《Navigator》的人工制作海滨感延续 Omega 企划面向大众的都市流行。'],
  ['g-shibuya','flippers-guitar',1990,.96,'《Camera Talk》的英伦独立流行与怀旧引用后来成为涩谷系的代表听法。'],
  ['g-shibuya','pizzicato-five',1993,.94,'《Bossa Nova 2001》以时髦拼贴、舞曲与六十年代流行符号构建都市场景。'],
  ['g-shibuya','cornelius',1997,.85,'《Fantasma》将前组合的典故与收藏美学推向采样实验。'],
  ['g-acid','original-love',1991,.82,'《LOVE! LOVE! & LOVE!》的节奏吉他、灵魂唱腔与爵士放克相接。'],
  ['g-dub','fishmans',1995,.93,'《空中キャンプ》前后的演出与录音把低音、延时和空间留白放到中心。'],
  ['g-dub','sato',1996,.82,'《Long Season》的反复歌声与混响形成水平展开的长篇声音空间。'],
  ['g-jpop','kirinji',1998,.72,'《Paper Driver’s Music》把复杂和声与九十年代主流发行体系相结合。'],
  ['g-bossa','towa-tei',1994,.76,'《Future Listening!》里的俱乐部制作和巴西节奏呈现采样时期的跨国取材。'],
  ['g-city','hitomitoi',2012,.89,'《City Dive》明确重新组织成人流行、舞曲与录音室声响。'],
  ['g-city','ryusenkei',2006,.88,'《Tokyo Sniper》用当代录音再现歌曲、律动与管弦编配的都市语汇。'],
  ['g-acid','suchmos',2016,.81,'《STAY TUNE》的键盘、弹性低音与长句唱腔接近酸爵士。'],
  ['g-folkrock','never-young-beach',2015,.79,'《YASHINOKI HOUSE》的电吉他和日常观察更靠近民谣摇滚的轻松一端。'],
  ['g-future','night-tempo',2016,.96,'早期 Future Funk 再编辑通过循环旧录音重新组织舞池拍点。'],
  ['g-city','ginger-root',2021,.69,'《City Slicker》从美国独立制作语境重新想象城市流行的音色与影像。',true],
  ['g-city','niagara-triangle',1976,.63,'合作专辑集结多种日语流行写法，属于回顾性纳入谱系的早期样本。',true],
  ['g-folkrock','ginji',1976,.68,'第一辑尼亚加拉三角既保留小乐队的旋律感，也加入灵魂节奏。'],
  ['g-surf','beach-boys',1962,.98,'《Surfin’ Safari》将美国海滨生活与多声部流行和声联系起来。'],
  ['g-aor','steely-dan',1977,.88,'《Aja》的录音室协作与复杂爵士和弦为日式 AOR 提供美国对照。'],
  ['g-aor','boz-scaggs',1976,.93,'《Silk Degrees》的节奏组、精致编配和蓝眼灵魂乐演唱是西海岸样本。'],
  ['g-jpop','southern-all-stars',1990,.80,'乐队延续到九十年代市场，提供夏季歌谣摇滚走向商业 J-Pop 的参照。'],
  ['g-disco','g-boogie',1979,.84,'后迪斯科保留舞曲循环与低频中心，转向更明显的合成器配置。'],
  ['g-vapor','g-future',2013,.80,'Future Funk 于网络采样文化中从 Vaporwave 相邻社群发展出更快速的舞曲剪辑。'],
  ['g-city','g-future',2014,.64,'网络再编辑者常取用八十年代日语流行录音；这条线说明曲库来源，非全部 Future Funk 曲目。'],
];
const byId = new Map([...people, ...genres].map(n => [n.id, n]));

type Credit = readonly [from:string, to:string, role:Role, year:number, weight:number, note:string, source?:string, confidence?:Confidence];
const credits: Credit[] = [
  ['hosono','happy-end','member',1969,.99,'创团贝斯手、歌手与创作者，参与 Happy End 的录音。'],
  ['ohtaki','happy-end','member',1969,.99,'创团成员，在团内负责编唱及吉他。'],
  ['matsumoto','happy-end','member',1969,.99,'创团鼓手与作词者；成员边记录共事，歌词另列。'],
  ['suzuki','happy-end','member',1969,.99,'创团电吉他手，乐队解散后继续参与细野等人的录音。'],
  ['matsumoto','happy-end','lyrics',1971,.97,'第二张专辑《風街ろまん》的主要词作者，贡献贯穿作品的「风街」意象。'],
  ['hosono','caramel-mama','member',1973,.99,'Happy End 解散后参加 Caramel Mama 的录音室班底。'],
  ['suzuki','caramel-mama','member',1973,.99,'把早期乐队吉他带入 Caramel Mama 的伴奏工作。'],
  ['matsutoya','caramel-mama','member',1973,.99,'作为键盘手与细野、铃木、林立夫一起组成早期班底。'],
  ['hosono','tin-pan-alley','member',1975,.99,'同源录音室组合改称 Tin Pan Alley 后继续担任核心成员。'],
  ['suzuki','tin-pan-alley','member',1975,.99,'由早期 Caramel Mama 班底延续到 Tin Pan Alley 的吉他手。'],
  ['matsutoya','tin-pan-alley','member',1975,.99,'参与改名后录音室群体的键盘与编配工作。'],
  ['caramel-mama','arai-yumi','arrangement',1973,.97,'《ひこうき雲》的乐队编配由 Caramel Mama 承担，是唱作人和专业伴奏的直接交点。',jp('ひこうき雲_(荒井由実のアルバム)')],
  ['matsutoya','arai-yumi','arrangement',1976,.99,'《中央フリーウェイ》由松任谷正隆编曲。',jp('中央フリーウェイ')],
  ['onuki','sugar-babe','member',1973,.99,'大贯妙子在 Sugar Babe 担任演唱、键盘与创作。','https://onukitaeko.jp/'],
  ['tatsuro','sugar-babe','member',1973,.99,'山下达郎参与创建 Sugar Babe 并担任演唱、吉他和创作。','https://www.tatsuro.co.jp/biography/'],
  ['ohtaki','sugar-babe','production',1975,.99,'《Songs》由大泷咏一负责制作，归入 Niagara 目录。',jp('SONGS_(シュガー・ベイブのアルバム)')],
  ['ohtaki','niagara-triangle','member',1976,.99,'第一辑三人企划成员之一；第二辑的共同署名班底不同。'],
  ['tatsuro','niagara-triangle','member',1976,.99,'在第一辑贡献唱作录音。'],
  ['ginji','niagara-triangle','member',1976,.99,'在第一辑贡献歌曲与录音，与山下和大泷同列主艺人。'],
  ['ginji','sugar-babe','lyrics',1975,.98,'《DOWN TOWN》的作词署名为伊藤银次。',jp('DOWN TOWN_(シュガー・ベイブの曲)')],
  ['tatsuro','epo','composition',1980,.98,'EPO 的出道录音《DOWN TOWN》保留山下达郎的作曲署名。',jp('DOWN TOWN_(シュガー・ベイブの曲)')],
  ['yoshida-minako','tatsuro','lyrics',1982,.99,'《SPARKLE》由吉田美奈子填词，山下达郎作曲。','https://musicbrainz.org/release/6de2423a-d4b2-4382-9bde-4f21b09dbc79'],
  ['aoyama','tatsuro','drums',1982,.99,'《For You》的节奏组包括青山纯（鼓）；边的年份锚定该张唱片。','https://musicbrainz.org/release/6de2423a-d4b2-4382-9bde-4f21b09dbc79'],
  ['ito-koki','tatsuro','bass',1982,.99,'《For You》的主要电贝斯署名为伊藤广规，与青山纯形成节奏搭档。','https://musicbrainz.org/release/6de2423a-d4b2-4382-9bde-4f21b09dbc79'],
  ['tatsuro','takeuchi','arrangement',1984,.99,'竹内自作词曲的《Plastic Love》由山下达郎编曲。',jp('プラスティック・ラブ')],
  ['tatsuro','takeuchi','production',1984,.99,'山下达郎制作《Variety》，与该专辑的歌手、词曲作者竹内署名分开。',jp('VARIETY_(竹内まりやのアルバム)')],
  ['kadomatsu','anri','production',1983,.99,'《Timely!!》上角松敏生的制作让杏里与其乐手班底共同完成录音。',jp('Timely!!')],
  ['hayashi','miki','composition',1979,.99,'《真夜中のドア〜stay with me》由林哲司作曲，三浦德子作词。','https://www.ponycanyon.co.jp/music/PCCA000006091'],
  ['hayashi','miki','arrangement',1979,.99,'林哲司还负责该出道曲编曲；与作曲边分别编码。','https://www.ponycanyon.co.jp/music/PCCA000006091'],
  ['hayashi','omega-tribe','composition',1983,.99,'《SUMMER SUSPICION》的作曲署名将海岸企划与松原美纪的夜间单曲串联。','https://www.vap.co.jp/sugiyamaomega_40th_anniversary/about/'],
  ['sugiyama','omega-tribe','member',1983,.99,'杉山清贵为早期 Omega Tribe 的主唱，独立节点便于追踪单飞。'],
  ['arai-yumi','bread-and-butter','composition',1979,.96,'《あの頃のまま》由松任谷由实以吳田軽穂名义创作。',jp('あの頃のまま')],
  ['noro','casiopea','member',1976,.99,'野吕一生创立乐队并以吉他与作曲成为主要成员。'],
  ['sakurai','casiopea','member',1976,.99,'樱井哲夫参加初期乐队，担任贝斯。'],
  ['noro','casiopea','guitar',1979,.99,'首张《Casiopea》的主要电吉他演奏署名。',en('Casiopea (album)')],
  ['sakurai','casiopea','bass',1979,.99,'首张唱片的贝斯署名，与野吕的主旋律奏法互补。',en('Casiopea (album)')],
  ['hosono','ymo','member',1978,.99,'细野发起并加入三人电子乐团。'],
  ['sakamoto','ymo','member',1978,.99,'坂本龙一是三名核心成员之一，负责键盘与创作。'],
  ['takahashi','ymo','member',1978,.99,'高桥幸宏在三人班底中兼顾鼓、声音与歌曲创作。'],
  ['sakamoto','onuki','arrangement',1977,.99,'《Sunshower》主要编曲署名坂本龙一，包括《都会》。',jp('SUNSHOWER_(大貫妙子のアルバム)')],
  ['sato','fishmans','member',1987,.99,'佐藤伸治为创团成员、主唱和主要创作者。','https://www.fishmans.jp/biography/'],
  ['cornelius','flippers-guitar','member',1989,.99,'Cornelius 是小山田圭吾后来的个人名义；此边回指本人在早期乐团的成员身份。','https://www.cornelius-sound.com/jp/biography/index.html'],
  ['tajima','pizzicato-five','member',1988,.99,'以歌手身份加入 Pizzicato Five，和其 Original Love 工作并行。','https://originallove.com/biography'],
  ['cunimondo','hitomitoi','production',2012,.98,'《City Dive》由クニモンド瀧口制作，Dorian 和 Kashif 等参与声音编排。','https://tokion.jp/2021/04/15/cunimondo-takiguchi-breaks-down-the-era-of-city-music-part2/'],
  ['tajima','original-love','member',1987,.99,'田岛贵男为 Original Love 主唱及核心创作者。','https://originallove.com/biography'],
  ['cornelius','pizzicato-five','production',1993,.91,'小山田圭吾的官方年表将 Pizzicato Five 列为开始个人名义阶段的制作工作。','https://www.cornelius-sound.com/jp/biography/index.html'],
  ['beach-boys','tatsuro','influence',1984,.92,'《Big Wave》包含《Girls on the Beach》等 Beach Boys 曲目重唱，可把和声继承落实到具体曲目。','https://wmg.jp/tatsuro/discography/3078','consensus'],
  ['sugar-babe','epo','influence',1980,.97,'EPO 翻唱《DOWN TOWN》作为出道曲，构成可核查的跨期曲目传承。',jp('DOWN_TOWN_(シュガー・ベイブの曲)')],
  ['cunimondo','ryusenkei','member',2003,.99,'Victor 的资料将流线形列为泷口的音乐企划。','https://www.jvcmusic.co.jp/-/Profile/A026842.html'],
  ['omega-1986','night-tempo','revival',2019,.97,'昭和グルーヴ第三辑正式再编辑 1986 Omega Tribe 的唱片，形成有年份和发行载体的回流案例。','https://music.apple.com/us/album/1986-omega-tribe-night-tempo-presents-%E3%82%B6-%E6%98%AD%E5%92%8C%E3%82%B0%E3%83%AB%E3%83%BC%E3%83%B4/1483723479'],
  ['miki','night-tempo','revival',2021,.98,'Pony Canyon 发行 Night Tempo 对《真夜中のドア》的正式再编辑版，时间记录再发行事件。','https://www.ponycanyon.co.jp/music/PCSP000003455'],

];
function sourceFor(id: string): string {
  const node = byId.get(id);
  if (!node) throw new Error('Unknown evidence subject: ' + id);
  return node.source;
}
export const peopleEdges: Edge[] = [
  ...styles.map(([from,to,year,weight,musicology_note,contested]):Edge => ({
    from,to,role:'style',year,weight,musicology_note,
    confidence:contested ? debatable : consensus,source:sourceFor(to)
  })),
  ...credits.map(([from,to,role,year,weight,musicology_note,source,confidence]):Edge => ({
    from,to,role,year,weight,musicology_note,source:source ?? sourceFor(to),confidence:confidence ?? 'verified'
  }))
];
