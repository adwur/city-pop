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
const pacific = 'https://lightintheattic.net/products/pacific-breeze-japanese-city-pop-aor-boogie-1976-1986';
const tinPanHistory = 'https://www.kiokunokiroku.jp/artist/000158';
const tinPanRelease = 'https://www.crownrecord.co.jp/s/c01/artist/tinpanalley/discography?ct=panam';
const happyHistory = 'https://www.kiokunokiroku.jp/artist/000176';
const casiopeaHistory = 'https://www.kiokunokiroku.jp/artist/000223';
const omegaInterview = 'https://www.vap.co.jp/1986omegatribe/special/01/index.html';
const hayashiInterview = 'https://ntvm.co.jp/interview/005/';
const pizzicatoHistory = 'https://columbia.jp/artist-info/pizzicato/prof.html';
const shibuyaHistory = 'https://www.jstage.jst.go.jp/article/jaspmpms/24/0/24_17/_article/-char/ja/';
const jWave = 'https://news.j-wave.co.jp/2018/10/102-j-popj-wave.html';
const araiCredits = 'https://www.kiokunokiroku.jp/artist/000163';
const futureHistory = 'https://www.fujipacific.co.jp/artists/artists/night_tempo';
const dTrain = 'https://pitchfork.com/features/pitchfork-essentials/9696-early-80s-disco/';
const epoCredits = 'https://www.kiokunokiroku.jp/artist/000014';
const kokubuRelease = 'https://www.110107.com/s/oto/page/kokubu_yurie';
const kimuraHistory = 'https://columbia.jp/artist-info/kimurakeiko/prof.html';
const cunimondoHistory = 'https://www.ryusenkei.com/biography';

// 人物入谱年取有记录的相关活动、组团或发行事件；流派入谱年取早期参照录音、媒体事件或年代区间的起点。
// 流派并无统一诞生日。节点说明区分所据事件和谱系判断，风格边年份是听音对象或回溯归类的锚点。
// 数轴是一项编辑性听感判断。署名可核查不等于其数轴值是测量结果。
type Entry = readonly [id:string, zh:string, ja:string, en:string, year:number, branch:string, x:number, y:number, confidence:Confidence, note:string, aliases:string, source:string, hub?:boolean];

function entry(kind: AtlasNode['kind'], row: Entry): AtlasNode {
  const [id, zh, ja, latin, year, branch, x, y, confidence, note, aliases, source, hub] = row;
  const names = aliases.split('|').filter(Boolean);
  return {id, kind, zh, ja, en:latin, aliases:names, year, branch, x, y, confidence,
    musicology_note:note, source, ...(hub ? {hub:true} : {})};
}

const artistRows: Entry[] = [
  ['happy-end','Happy End','はっぴいえんど','Happy End',1969,folk,20,20,consensus,'1969 年四人以乐队前身相聚，1970 年推出同名首作。《风街浪漫》的街巷日语与美式民谣摇滚电声并置。靠近本土一侧指歌词与叙事，乐队本身早于 City Pop 标签。','幸福结局|Happii Endo|ヴァレンタイン・ブルー',happyHistory],
  ['caramel-mama','Caramel Mama','キャラメル・ママ','Caramel Mama',1973,folk,-17,12,consensus,'1973 年细野、铃木、松任谷正隆与鼓手林立夫围绕《Hosono House》录音组成班底。《飞机云》的伴奏让节奏组留出歌声和键盘的空间；属于歌手之间的伴奏网络。','焦糖妈妈|Kyarameru Mama',tinPanHistory],
  ['tin-pan-alley','Tin Pan Alley','ティン・パン・アレー','Tin Pan Alley',1975,groove,-41,5,consensus,'以 1975 年此名义首发《Caramel Mama》为锚；演奏圈从原四人班底扩展，把乡村吉他、灵魂节奏和歌谣伴奏放进同一工作方法。','Tin Pan Alley|ティン・パン・アレイ',tinPanRelease,true],
  ['hosono','细野晴臣','細野晴臣','Haruomi Hosono',1969,coast,-37,48,debatable,'《泰安洋行》和《Paraiso》写的是想象中的热带。海岸意象主要来自这两张唱片，细野早期的民谣、YMO 时期的电子乐和晚期的环境音乐各有不同的声音。','细野|Harry Hosono|Hosono Haruomi',pacific,true],
  ['ohtaki','大泷咏一','大瀧詠一','Eiichi Ohtaki',1969,coast,-53,66,consensus,'尼亚加拉时期的多层和声与轰鸣混响援引美式制作传统，《A Long Vacation》把它们放在假日场景里。','大滝詠一|大瀧詠一|Eiichi Otaki|Ohtaki Eiichi','https://www.sonymusic.co.jp/artist/EiichiOhtaki/',true],
  ['matsumoto','松本隆','松本隆','Takashi Matsumoto',1969,folk,66,-18,consensus,'从 Happy End 的鼓手走向作词工作。「风街」和都市记忆属于日语叙事轴，作品的日夜差异多由合作方决定。','Matsumoto Takashi',happyHistory,true],
  ['suzuki','铃木茂','鈴木茂','Shigeru Suzuki',1969,groove,-47,27,consensus,'《Band Wagon》的电吉他和放克节奏把旧金山和洛杉矶两地的录音经验带进日本乐队语汇；轻快律动并非局限于海岸题材。','Suzuki Shigeru','https://www.qobuz.com/jp-ja/magazine/story/2025/10/03/interviewshigeru-suzuki-23band-wagon/',true],
  ['arai-yumi','荒井由实','松任谷由実','Yumi Arai',1972,folk,45,6,consensus,'1972 年以《返事はいらない》出道。《飞机云》《中央高速公路》把私密的日语观察与钢琴、和声编配相连，城市公路意象也不全是夜景。','荒井由実|松任谷由实|Yumi Matsutoya|Yuming',araiCredits],
  ['matsutoya','松任谷正隆','松任谷正隆','Masataka Matsutoya',1973,folk,24,8,consensus,'从 Caramel Mama 的键盘到荒井由实的编曲，管弦色彩与键盘层次紧密贴合词曲结构，贯穿七十年代新音乐向都市流行的过渡。','Matsutoya Masataka',tinPanHistory,true],
  ['inoue','井上阳水','井上陽水','Yosui Inoue',1969,folk,67,-19,consensus,'1969 年以アンドレ・カンドレ名义出道，1972 年改以井上阳水名义发行《断絶》。《冰的世界》的创作歌手叙事有阴影与疏离感；民谣是起点，后期都市流行与电子编曲更靠近中央。','井上陽水|Yōsui Inoue|Inoue Yosui|アンドレ・カンドレ','https://www.forlife.co.jp/artist/fl00001/profile/'],
  ['sugar-babe','Sugar Babe','シュガー・ベイブ','Sugar Babe',1973,groove,-39,26,consensus,'《Songs》的人声叠唱和切分节奏把美式流行写作引入日语歌；仍能听见小乐队的轻盈质地。','砂糖宝贝|Shugā Beibu','https://www.tatsuro.co.jp/biography/'],
  ['tatsuro','山下达郎','山下達郎','Tatsuro Yamashita',1973,coast,-64,57,consensus,'以《Ride on Time》和《For You》的切分吉他、多轨和声及海滨曲目为代表；《Spacy》等早期录音则呈现出更深沉的室内夜色。','Yamashita Tatsuro|达郎','https://www.tatsuro.co.jp/biography/',true],
  ['onuki','大贯妙子','大貫妙子','Taeko Onuki',1973,groove,-27,-33,consensus,'1973 年参与组建 Sugar Babe。《Sunshower》的律动与《都会》的都市疏离并行。之后的室内乐与欧陆流行阶段不宜用同一标签概括。','大貫妙子|Taeko Ohnuki|Taeko Ōnuki|Onuki Taeko','https://onukitaeko.jp/profile/'],
  ['takeuchi','竹内玛莉亚','竹内まりや','Mariya Takeuchi',1978,groove,-28,-49,consensus,'以《Variety》的成人流行歌曲写作及《Plastic Love》的夜间律动为锚；早期轻快流行和后期抒情曲变动明显。','竹内玛利亚|竹内麻理惠|Takeuchi Mariya','https://www.mariyat.co.jp/biography/'],
  ['kadomatsu','角松敏生','角松敏生','Toshiki Kadomatsu',1981,groove,-65,-13,consensus,'《After 5 Clash》的贝斯切分贴近夜生活，早期《Sea Breeze》和后来的器乐唱片则偏海岸；保留这种张力。','Kadomatsu Toshiki','https://www.toshiki-kadomatsu.jp/',true],
  ['anri','杏里','杏里','Anri',1978,coast,-44,46,consensus,'《Timely!!》将舞曲节拍与海滨旋律并列，整体基调明朗开阔，开场曲亦保留夜晚的戏剧张力。','川岛荣子|Eiko Kawashima|かわしまえいこ','https://anri-music.com/'],
  ['miki','松原美纪','松原みき','Miki Matsubara',1979,groove,-38,-71,consensus,'《真夜中のドア》把夜半对话置于克制的灵魂乐律动。后来的爵士表演和动画歌曲拓宽了她的轮廓。','松原美紀|Matsubara Miki|Stay With Me|真夜中のドア','https://news.ponycanyon.co.jp/2021/01/46931'],
  ['terao','寺尾聪','寺尾聰','Akira Terao',1966,pop,23,-67,consensus,'1966 年以 The Savage 的贝斯手身份随团发行单曲，非个人首张唱片年。1981 年《Reflections》的低声唱法与慢速放克伴奏呈现成人夜景，日语歌谣的旋律陈述仍居中心。','寺尾聡|寺尾聪|Terao Akira|ルビーの指環','https://tower.jp/artist/info/235356'],
  ['sugiyama','杉山清贵','杉山清貴','Kiyotaka Sugiyama',1983,coast,-36,79,consensus,'以 Omega Tribe 时期和单飞早期的清亮长音、夏季海滨歌词为锚；抒情歌曲并不总是明朗。','杉山清貴|Sugiyama Kiyotaka','https://www.vap.co.jp/sugiyamaomega_40th_anniversary/about/'],
  ['omega-tribe','杉山清贵 & Omega Tribe','杉山清貴&オメガトライブ','Kiyotaka Sugiyama & Omega Tribe',1983,coast,-38,84,consensus,'《Aqua City》的平滑和声与海岸意象构成鲜明的夏日商业流行，歌谣副歌又使它区别于纯器乐融合。','杉山清貴＆オメガトライブ|Omega Tribe|欧米伽部落','https://www.vap.co.jp/sugiyamaomega_40th_anniversary/about/'],
  ['hayashi','林哲司','林哲司','Tetsuji Hayashi',1973,pop,3,-6,consensus,'林哲司在 1973 年发表个人专辑《Bruges》。松原美纪唱的《真夜中のドア》和杉山清贵与 Omega Tribe 唱的《Summer Suspicion》都由他作曲，一首带着夜色，一首有海岸气息。','Hayashi Tetsuji',hayashiInterview,true],
  ['takanaka','高中正义','高中正義','Masayoshi Takanaka',1971,fusion,-72,89,consensus,'1971 年以 Flied Egg 贝斯手身份入行，随后转向吉他。1976 年以《Seychelles》开始个人发行。《Brasilian Skies》与《Blue Lagoon》以明亮电吉他音色连接融合乐与海岛度假想象，目录中另有多部偏重器乐叙事的长篇概念作。','Takanaka Masayoshi','https://www.universal-music.co.jp/takanaka-masayoshi/biography/'],
  ['casiopea','Casiopea','カシオペア','Casiopea',1976,fusion,-83,37,consensus,'乐队 1976 年成形，1979 年推出首张唱片。《Mint Jams》的高速合奏、切分贝斯和干净电吉他交错。明亮音色指向日间，唱片主要归入器乐融合爵士。','仙后座乐队|Cassiopeia|カシオペア',casiopeaHistory],
  ['noro','野吕一生','野呂一生','Issei Noro',1976,fusion,-80,38,consensus,'以 Casiopea 的吉他曲为锚，迅速的乐句和对位式合奏偏融合乐，明亮感来自音色而非歌词。','Noro Issei',casiopeaHistory,true],
  ['sakurai','樱井哲夫','櫻井哲夫','Tetsuo Sakurai',1976,fusion,-84,24,consensus,'Casiopea 时期电贝斯把高速过门和重拍接起来；舞曲性的判断指合奏中的节奏作用。','桜井哲夫|Sakurai Tetsuo',casiopeaHistory,true],
  ['aoyama','青山纯','青山純','Jun Aoyama',1980,groove,-51,17,consensus,'1980 年参与山下达郎单曲《Ride on Time》的鼓录音，强劲拍点兼顾律动和抒情，鼓手自身没有固定的昼夜题材。','Aoyama Jun','https://otonanoweb.jp/s/magazine/diary/detail/8571',true],
  ['ito-koki','伊藤广规','伊藤広規','Koki Ito',1978,groove,-55,13,consensus,'1978 年起已活跃于《レオニズの彼方に》等东京录音室现场，1979 年结识山下达郎后与青山纯长期搭档，以富有弹性的电贝斯低频支撑起众多东京流行名作。','伊藤廣規|Kōki Itō|Ito Koki','https://ito-koki.com/profile',true],
  ['yoshida-minako','吉田美奈子','吉田美奈子','Minako Yoshida',1973,groove,-49,-51,consensus,'《Monochrome》到《Light’n Up》的紧密节奏与灵魂乐唱法带有浓郁夜色；1973 年首作《扉の冬》由 Caramel Mama 伴奏，更接近民谣。','Yoshida Minako','https://www.universal-music.co.jp/yoshida-minako/biography/',true],
  ['epo','EPO','EPO','Epo',1980,groove,-37,36,consensus,'翻唱 Sugar Babe 的《DOWN TOWN》，明晰的律动与广播流行语感相接，轻盈的都市白昼居多。','エポ|EPO',epoCredits],
  ['yasuko-agawa','阿川泰子','阿川泰子','Yasuko Agawa',1978,fusion,-86,-44,consensus,'唱片目录从 1978 年《Yasuko Love-Bird》起。《Skindo-Le-Le》所代表的爵士放克、巴西律动与爵士声乐交织，演绎气质贴近深夜酒廊。','Agawa Yasuko','https://www.agawa.jp/discography.html'],
  ['junko-ohashi','大桥纯子','大橋純子','Junko Ohashi',1974,groove,-48,-45,consensus,'1974 年个人出道，1977 年以「大橋純子＆美乃家セントラルステイション」名义发行《シンプル・ラブ》。这段时期的灵魂唱腔与律动突出，《たそがれマイ・ラブ》的黄昏感和慢歌并存。','大橋純子|Junko Ōhashi|Ohashi Junko','https://www.vap.co.jp/ohashi/profile.html'],
  ['junko-yagami','八神纯子','八神純子','Junko Yagami',1974,pop,19,-21,consensus,'1974 年在 Yamaha Popcon 凭《雨の日のひとりごと》获奖。《みずいろの雨》的长线条旋律带有歌谣剧场性，《Communication》则明显往合成器放克移动。','八神純子|Yagami Junko','https://www.popcon.jp/artists/archive017.html'],
  ['tomoko-aran','亚兰知子','亜蘭知子','Tomoko Aran',1981,groove,-43,-82,consensus,'1981 年以《神経衰弱》发表个人首张专辑，作词活动更早。《浮游空间》的合成器音色层次与《Midnight Pretenders》的夜色相合；唱片中也有明亮、利落的电子流行。','亚兰智子|亞蘭知子|Aran Tomoko|Midnight Pretenders','https://www.kiokunokiroku.jp/artist/000539',true],
  ['kaoru-akimoto','秋元薰','秋元薫','Kaoru Akimoto',1985,groove,-43,-70,consensus,'1985 年单曲《Paradox》先行，1986 年个人专辑《Cologne》由她填写全部歌词。《Dress Down》靠弯曲低音、节拍与贴近麦克风的唱法制造亲密的夜店空间。','秋元薫|秋元熏|Akimoto Kaoru|Dress Down','https://www.jvcmusic.co.jp/-/Profile/A000886.html'],
  ['yuri-kokubu','国分友里惠','国分友里恵','Yurie Kokubu',1983,groove,-45,-44,consensus,'1983 年由林哲司制作的首作《Relief 72 Hours》，灵魂乐唱法和律动构成午夜感。《Just a Joke》的速度又给听感带来明亮反差。','国分友里恵|Yuri Kokubu|Kokubu Yurie',kokubuRelease],
  ['makoto-matsushita','松下诚','松下誠','Makoto Matsushita',1980,groove,-70,-54,consensus,'1980 年担纲山根麻衣《たそがれ》制作与主力编曲；次年个人首作《First Light》的细密和弦、电钢琴和贴耳歌声贴近西海岸 AOR，《September Rain》转换成偏冷的室内景深。','松下誠|Matsushita Makoto','https://www.billboard-japan.com/goods/detail/689770',true],
  ['ymo','黄色魔术交响乐团','イエロー・マジック・オーケストラ','Yellow Magic Orchestra',1978,fusion,-45,-10,debatable,'与 City Pop 共享细野、坂本、高桥等录音室人员，音序器和电子异国情调另成一脉，故以邻接节点呈现。','YMO|黄色魔术管弦乐团|Yellow Magic Orchestra','https://www.sonymusic.co.jp/artist/YMO/'],
  ['sakamoto','坂本龙一','坂本龍一','Ryuichi Sakamoto',1975,fusion,-56,-25,consensus,'1975 年参与友部正人的录音，个人唱片活动始于 1978 年。《Sunshower》中的键盘编排与 YMO 的合成器音色横跨不同场景，也是七十年代末东京流行录音室的重要编曲力量。','坂本龍一|Sakamoto Ryuichi','https://www.kiokunokiroku.jp/artist/000053',true],
  ['takahashi','高桥幸宏','高橋幸宏','Yukihiro Takahashi',1972,fusion,-49,-20,consensus,'1972 年成为 Sadistic Mika Band 的鼓手。1978 年个人首作《Saravah!》的法国流行、灵魂乐与严谨鼓组并置，演唱克制内敛，与电子乐时期各具面貌。','高橋幸宏|Takahashi Yukihiro','https://www.universal-music.co.jp/takahashi-yukihiro/biography/',true],
  ['piper','Piper','PIPER','Piper',1981,coast,-60,87,consensus,'1979 年以 SKUNK 组团，1981 年启用 PIPER 团名并发行首张专辑。《Summer Breeze》和《Sunshine Kiz》的和声、明快律动及封面沿着度假支线展开；代表乐队的夏日阶段。','パイパー|SKUNK','https://artist.cdjournal.com/a/piper/166614'],
  ['keiko-kimura','木村惠子','木村恵子','Keiko Kimura',1988,pop,23,-35,consensus,'1988 年首作《Style》由铃木茂制作，以轻细歌声和都市室内场景为中心，八十年代末的平滑伴奏延续成年流行的习惯。','木村恵子|Kimura Keiko',kimuraHistory],
  ['bread-and-butter','Bread & Butter','ブレッド&バター','Bread & Butter',1969,coast,-38,74,consensus,'岩泽兄弟 1969 年出道，两人的和声与湘南海岸意象相联，《あの頃のまま》又把轻柔日常写成都市回忆。','Bread and Butter|岩泽兄弟','https://bread-n-butter.jp/biography/'],
  ['southern-all-stars','南方群星','サザンオールスターズ','Southern All Stars',1978,pop,21,42,debatable,'湘南海岸意象和美式节奏与歌谣喜剧性并存。常归于大众摇滚或 J-Pop，作为共享夏季想象的对照。','南天群星|南方之星|桑田佳祐','https://southernallstars.jp/'],
  ['omega-1986','1986 Omega Tribe','1986オメガトライブ','1986 Omega Tribe',1986,groove,-42,15,debatable,'1986 年由 Carlos Toshiki 主唱的后续企划出道。新川博回忆团队有意从前团的度假风转往都会夜景，《君は1000%》则在电子节拍中保留了清亮舒展的声线。','1986 Omega Tribe|1986 オメガトライブ',omegaInterview],
  ['flippers-guitar','Flipper’s Guitar','フリッパーズ・ギター',"Flipper's Guitar",1989,indie,-57,35,consensus,'1989 年发行首张专辑。六十年代流行、独立吉他和拼贴式引用构成音乐书架般的听感；与 City Pop 的联系在跨国选材。','Flippers Guitar|Flipper’s Guitar','https://www.cornelius-sound.com/jp/biography/index.html'],
  ['pizzicato-five','Pizzicato Five','ピチカート・ファイヴ','Pizzicato Five',1984,indie,-58,18,consensus,'1984 年组团，1985 年由细野晴臣制作首支单曲；跨国拼贴在九十年代成为其标识。小西康阳把六十年代电影配乐、采样和舞池律动连在一起。都市感强，昼夜位置随曲目变化。','Pizzicato 5|P5',pizzicatoHistory],
  ['cornelius','小山田圭吾 / Cornelius','小山田圭吾','Cornelius',1989,indie,-60,6,debatable,'小山田圭吾在 1989 年是 Flipper’s Guitar 的成员，1993 年开始以 Cornelius 的名义活动。《Fantasma》的声音剪贴和吉他实验呈现了他个人创作的一面。','小山田圭吾|Keigo Oyamada|コーネリアス','https://www.cornelius-sound.com/jp/biography/index.html'],
  ['tajima','田岛贵男','田島貴男','Takao Tajima',1987,indie,-41,-29,consensus,'田岛贵男的乐队于 1987 年改名为 Original Love。他也在 Pizzicato Five 演唱。灵魂乐唱腔贯穿他在两支乐队的经历，连接了独立乐队、涩谷流行与爵士放克。','田島貴男|Tajima Takao','https://originallove.com/biography',true],
  ['original-love','Original Love','ORIGINAL LOVE','Original Love',1987,indie,-36,-34,consensus,'前身 Red Curtain 于 1987 年启用 Original Love 团名。田岛贵男的灵魂唱腔与节奏吉他指向酸爵士和都会流行，《接吻》呈现温和夜色。','Original Love|オリジナル・ラヴ|Red Curtain','https://originallove.com/biography'],
  ['fishmans','Fishmans','フィッシュマンズ','Fishmans',1987,indie,-47,-70,debatable,'Fishmans 把雷鬼和 Dub 的延时、低频延展成《Long Season》的长篇迷幻空间。他们的作品属于与 City Pop 并行的城市独立音乐。','Fishmans|Fisshumanzu','https://www.fishmans.jp/biography/'],
  ['sato','佐藤伸治','佐藤伸治','Shinji Sato',1987,indie,-41,-63,consensus,'Fishmans 漂浮的嗓音和反复吟唱与低频留白相连；听感更接近 Dub 与梦幻流行的夜间分支。','佐藤伸治|Sato Shinji','https://www.fishmans.jp/biography/'],
  ['kirinji','麒麟儿','キリンジ','Kirinji',1996,indie,-16,-23,debatable,'堀込兄弟时期以复杂和弦和日语寓言连接成人流行与九十年代后独立创作；和早期 City Pop 的关系属于再阐释。','麒麟児|堀込泰行|堀込高樹','https://www.kirinji-official.com/biography/'],
  ['towa-tei','鄭東和','テイ・トウワ','Towa Tei',1986,indie,-66,-12,consensus,'1986 年以鄭東和署名在《DEMO TAPE 1》发表两首作品，1990 年随 Deee-Lite 出道。从纽约录音到《Future Listening!》，采样、浩室节拍与波萨诺瓦选材表现俱乐部与室内听赏的交界。','郑东和|Towa Tei|鄭東和','https://news.joysound.com/article/626216'],
  ['hitomitoi','一十三十一','一十三十一','Hitomitoi',2002,rediscovery,-37,-57,consensus,'《City Dive》把成人流行、深夜舞曲和新录制的合成器编排联系起来，是以创作重访都市语汇的案例。','Hitomi Toi|一十三十一','https://www.jvcmusic.co.jp/-/Profile/A026842.html'],
  ['cunimondo','库尼蒙多泷口','クニモンド瀧口','Cunimondo Takiguchi',2001,rediscovery,-38,-31,consensus,'流线形的主创与《City Dive》的制作人，把古典都市流行的配器听感与当代 DJ 制作相连。','クニモンド瀧口|库尼蒙多泷口','https://tokion.jp/2021/04/15/cunimondo-takiguchi-breaks-down-the-era-of-city-music-part2/',true],
  ['ryusenkei','流线形','流線形','Ryusenkei',2001,rediscovery,-41,-35,consensus,'2001 年组建流线形，2003 年发表《City Music》。它与《Tokyo Sniper》在新录音里恢复弦乐、和声与律动；复兴途径是写新歌及制作。','RYUSENKEI|流線形|クニモンド瀧口',cunimondoHistory,true],
  ['suchmos','Suchmos','Suchmos','Suchmos',2013,rediscovery,-47,-23,debatable,'《STAY TUNE》的酸爵士节奏与夜间车程意象与都会流行相邻。乐队的摇滚、嘻哈和灵魂乐背景另有来处。','サチモス|Stay Tune','https://www.suchmos.com/'],
  ['never-young-beach','Never Young Beach','never young beach','Never Young Beach',2014,rediscovery,-3,54,debatable,'《YASHINOKI HOUSE》的人声松弛感、吉他和日常日语叙事接近民谣摇滚；新都市流行是外界的宽泛归组。','ネバヤン|安部勇磨','https://neveryoungbeach.jp/'],
  ['night-tempo','Night Tempo','Night Tempo','Night Tempo',2016,rediscovery,-50,-70,debatable,'2016 年已在 Bandcamp 发表 Future Funk 作品。2019 年开始与唱片方合作发行「昭和グルーヴ」再编辑系列。把原有唱片节奏重组为当代舞池的循环，是另一代的录音实践。','ナイト・テンポ|夜韵|昭和グルーヴ',futureHistory],
  ['ginger-root','Ginger Root','ジンジャー・ルート','Ginger Root',2017,rediscovery,-64,34,debatable,'《City Slicker》的合成器与复古广播视觉在美国独立制作中重写日式都会流行，是跨国回流后的新作品。','姜根|Cameron Lew','https://www.gingerrootmusic.com/'],
  ['niagara-triangle','尼亚加拉三角','ナイアガラ・トライアングル','Niagara Triangle',1976,coast,-43,43,consensus,'第一辑把伊藤银次、大泷咏一和山下达郎并列在同一项目，三人的旋律与节奏处理仍可区分。','Niagara Triangle Vol. 1|ナイアガラ','https://www.kiokunokiroku.jp/artist/000160/archive/001825'],
  ['ginji','伊藤银次','伊藤銀次','Ginji Ito',1972,groove,-36,29,consensus,'1972 年随ごまのはえ发表单曲《留子ちゃんたら》出道。从这支乐队到尼亚加拉三角，切分吉他和轻快合唱体现日本摇滚向城市流行的过渡。','Ginji Itō|Ito Ginji','https://ginji-ito.com/?page_id=7',true],
  ['beach-boys','海滩男孩','ザ・ビーチ・ボーイズ','The Beach Boys',1961,coast,-96,93,consensus,'海滩男孩于 1961 年在加州 Hawthorne 组团，次年发行《Surfin’ Safari》。冲浪题材和多声部和音让人想到日间海岸，《Pet Sounds》等作品则流露出更内省的一面。','Beach Boys|ビーチ・ボーイズ','https://thebeachboys.com/pages/about'],
  ['steely-dan','斯蒂利·丹','スティーリー・ダン','Steely Dan',1972,groove,-92,-52,consensus,'《Aja》的爵士和弦、精密录音与疏离叙事，是比较日本 AOR 时的美国参照物。','Steely Dan|钢铁丹','https://www.steelydan.com/bio'],
  ['boz-scaggs','博兹·斯卡格斯','ボズ・スキャッグス','Boz Scaggs',1965,groove,-92,-34,consensus,'斯卡格斯在 1965 年于瑞典录制首张个人专辑。1976 年的《Silk Degrees》把蓝眼灵魂乐唱腔和成人流行写作融入从容的律动，是聆听西海岸 AOR 的一个例子。','Boz Skaggs|鲍兹·史凯格兹','https://grammymuseum.org/event/a-conversation-with-boz-scaggs/'],

];
export const people: AtlasNode[] = artistRows.map(row => entry('artist', row));

const genreRows: Entry[] = [
  ['g-surf','冲浪摇滚','サーフ・ロック','Surf Rock',1961,coast,-97,97,consensus,'以 Dick Dale 1961 年《Let’s Go Trippin’》为器乐参照。强混响电吉他、器乐疾奏和加州海滨文化构成早期 Surf；后来的海滩流行还借用多声部合唱。','Surf Music|サーフミュージック|冲浪音乐','https://www.fremeaux.com/img/cms/Livret%2020P%20Birth%20of%20Surf%20Rock%20Music%20FA5859.pdf#page=11'],
  ['g-aor','西海岸 AOR','ウエストコーストAOR','West Coast AOR',1976,groove,-88,-17,consensus,'以 1976 年 Boz Scaggs《Silk Degrees》为参照。采用日本唱片业对 Adult Oriented Rock 的用法，强调成熟听众、柔和和声与录音室制作。场景可横跨昼夜。','Adult Oriented Rock|西海岸摇滚','https://www.udo.jp/news/bozscaggs26_re-release'],
  ['g-funk','放克','ファンク','Funk',1965,groove,-95,-21,consensus,'1965 年取 James Brown《Papa’s Got a Brand New Bag》为早期参照，1967 年《Cold Sweat》进一步强化第一拍与乐器切分。进入八十年代东京录音室后，常与舞池曲目及电贝斯切分紧密结合。','Funky|放克律动','https://jamesbrown.com/pages/the-legacy'],
  ['g-boogie','布吉舞曲','ブギー','Boogie',1981,groove,-88,-66,consensus,'以 D Train 1981 年单曲《You’re the One for Me》为听音参照。此处专指后迪斯科时代偏电子化的切分贝斯与节拍。与早期 boogie-woogie 钢琴风格同名异义。','Post-disco Boogie|布吉|ブギー・ファンク',dTrain],
  ['g-fusion','融合爵士','フュージョン','Jazz Fusion',1969,fusion,-92,14,consensus,'以 Miles Davis 1969 年电声合奏《In a Silent Way》为参照。强调爵士即兴与电贝斯、键盘、摇滚节拍的交汇；日本器乐团体在唱片市场上与 City Pop 邻接。','Fusion Jazz|Jazz Rock|爵士融合','https://www.milesdavis.com/albums/in-a-silent-way/'],
  ['g-soul','灵魂乐与节奏布鲁斯','ソウル／R&B','Soul / R&B',1954,groove,-96,-30,consensus,'1954 年取 Ray Charles 在 Atlantic 把福音声线和 R&B 编制交织的早期录音为参照。福音演唱传统、回应式和声与节拍组织进入日本录音室后，深刻影响了都会男女歌手的慢板与舞曲演绎。','Soul|R&B|Rhythm and Blues|灵歌|ソウルミュージック','https://countrymusichalloffame.org/hall-of-fame/ray-charles'],
  ['g-folkrock','民谣摇滚','フォーク・ロック','Folk Rock',1965,folk,-58,28,consensus,'以 The Byrds 1965 年《Mr. Tambourine Man》为参照，将创作歌手的词曲与电声乐队合奏相接，日本作者进一步发展日语音节与摇滚节奏的关系。','Folk-rock|Folk Rock|民谣摇滚','https://catalog.rockhall.com/rrhof-ais/Details/fullCatalogue/200015093'],
  ['g-jfolk','日本民谣运动','日本のフォーク','Japanese Folk Revival',1965,folk,85,16,consensus,'1965 年关西 The Folk Crusaders 结团提供时间锚点。这里指六七十年代唱片、校园与街头的创作民谣；歌词立场和个人叙事权重较高。','日式民谣|日语民谣|和製フォーク|Japanese Folk','https://www.universal-music.co.jp/the-folk-crusaders/biography/'],
  ['g-new','新音乐','ニューミュージック','New Music',1970,folk,64,5,consensus,'七十年代是这批创作歌手的活跃时期，1970 年代表这个年代的开端。“新音乐”一名到七十年代中期才逐渐出现，日本唱片业用它概括创作歌手及其日益依靠录音室制作的作品。这些音乐与民谣、摇滚和歌谣曲都有交集。','New Music|日本新音乐|Nyū Myūjikku','https://www.ic.ac.kr/bbs/asiaculture/391/119384/download.do#page=120'],
  ['g-kayo','歌谣曲','歌謡曲','Kayōkyoku',1930,pop,92,0,consensus,'1930 年前后发展的广播与唱片工业，构成昭和初期歌谣曲的背景。歌谣曲的日本本土特点体现在日语词曲，以及唱片和广播制作的分工。歌手也会采用爵士、拉丁或迪斯科编制。','Kayokyoku|Kayōkyoku|日本歌谣曲|歌謡曲','https://kotobank.jp/word/%E6%AD%8C%E8%AC%A1%E6%9B%B2-47002'],
  ['g-city','都市流行','シティ・ポップ','City Pop',1975,groove,-20,-5,debatable,'1975 年取 Sugar Babe《Songs》为回溯参照。跨越唱作人、AOR、舞曲及歌谣工业的历史性伞形标签；现代网络选曲与七八十年代日本营销并不完全重合。','城市流行|城市流行乐|Citypop|シティポップ','https://ir.library.osaka-u.ac.jp/repo/ouka/all/98477/jhms_16_17_045.pdf#page=10'],
  ['g-disco','迪斯科','ディスコ','Disco',1975,groove,-93,-70,consensus,'以 Donna Summer 1975 年《Love to Love You Baby》为唱片参照。连续四拍与律动贝斯服务于舞池；日本的声乐迪斯科录音常保留鲜明歌谣式主歌和副歌。','Disco Soul|迪斯可','https://catalog.rockhall.com/rrhof-ais/Details/fullCatalogue/200013740'],
  ['g-synth','合成器流行','シンセポップ','Synth-pop',1974,fusion,-73,-35,consensus,'以 Kraftwerk 1974 年《Autobahn》的电子鼓为早期参照。Ralf Hütter 回忆，自己到 1976 年末至 1977 年初制作《Trans-Europe Express》时才采用第一台音序器。进入八十年代日本流行制作后，常用于勾勒冷调的都市夜色。','Synth Pop|Synthpop|テクノポップ|Techno-pop','https://www.theguardian.com/music/australia-culture-blog/2013/jun/12/kraftwerk-new-album-catalogue-sydney'],
  ['g-bossa','波萨诺瓦','ボサノヴァ','Bossa Nova',1958,coast,-94,72,consensus,'1958 年以 João Gilberto 的《Chega de Saudade》单曲为锚。巴西吉他切分与低声演唱进入日本爵士、度假唱片和后来的采样作品；将其单独列出以保留巴西来源。','Bossa|巴萨诺瓦|ボサノバ','https://www12.senado.leg.br/noticias/materias/2008/08/01/gravacao-de-chega-de-saudade-marca-o-nascimento-da-bossa-nova'],
  ['g-dub','Dub 音乐','ダブ','Dub',1968,indie,-92,-74,consensus,'约 1968 年，牙买加正展开后来被称为 Dub 的混音实验。Dub 的起源有多种叙述。延时、混响和低频的留白塑造出空间感，在 Fishmans 等独立乐队的城市音景中也能听到。','Dub Reggae|达布|雷鬼混音','https://research.lancaster-university.uk/en/publications/king-tubby-meets-the-upsetter-at-the-grass-roots-of-dub-some-thou/'],
  ['g-shibuya','涩谷系','渋谷系','Shibuya-kei',1993,indie,-53,18,consensus,'论文追溯到 1993–94 年围绕涩谷唱片店的媒体用语；1989 年出道的 Flipper’s Guitar 等作品后来才被回溯归入。跨国选曲和拼贴把这群音乐人接在一起。','涉谷系|澀谷系|Shibuyakei|Shibuya Kei',shibuyaHistory],
  ['g-jpop','日本主流流行','J-POP','J-pop',1988,pop,44,-1,consensus,'1988 年取 J-WAVE 开播为锚；电台为能接入洋乐节目单的本土录音寻找名称，九十年代 J-Pop 才逐渐成为范围更广的大众标签。','JPop|Japanese Pop|日本流行音乐|Jポップ',jWave],
  ['g-acid','酸爵士','アシッド・ジャズ','Acid Jazz',1987,indie,-78,-37,consensus,'1987 年以伦敦 Acid Jazz Records 的成立区间为锚。爵士、放克、灵魂与俱乐部文化相遇，解释田岛贵男、Suchmos 等跨世代的律动关联。','Acid Jazz|酸性爵士','https://ra.co/labels/8754'],
  ['g-sophisti','精致流行','ソフィスティ・ポップ','Sophisti-pop',1984,groove,-74,-63,debatable,'以 1984 年 Sade《Diamond Life》为听音参照。英国音乐语境中的成人流行分类，爵士化与精致制作可作夜间对照。将此词倒用到日本唱片属于类比。','Sophisti Pop|Sophistipop|精致都会流行','https://pitchfork.com/reviews/albums/sade-promise/'],
  ['g-vapor','蒸汽波','ヴェイパーウェイヴ','Vaporwave',2010,rediscovery,-48,-57,consensus,'以 2010 年发行的《Chuck Person’s Eccojams Vol. 1》为早期参照。网络艺术与声音制作重组商场音乐、广告和旧流行媒介。只在具体采样或传播案例中与 City Pop 连线。','Vaporwave|Vapourwave','https://libraetd.lib.virginia.edu/downloads/41687j836?filename=1_Greene_Tanner_2022_PHD.pdf#page=57'],
  ['g-future','未来放克','フューチャー・ファンク','Future Funk',2013,rediscovery,-64,-64,consensus,'Future Funk 的早期网络场景可追溯到 2012 至 2013 年，2013 年是这段时期的末年。MACROSS 82-99 回忆自己曾同时接触蒸汽波图像和法式电子舞曲。四拍、短循环和旧唱片采样塑造了这支舞曲风格。','Future Funk|フューチャーファンク','https://spincoaster.com/interview-macross-82-99'],
];
export const genres: AtlasNode[] = genreRows.map(row => entry('genre', row));

// “style” 从参照风格指向个案，是归类或比较；它不宣称双方见过面、出现过采样或有可证实的师承。
// 年份记录代表录音/活动年。关系权重表示关联对本研究的解释力度，而非概率。
type Style = readonly [root:string, subject:string, year:number, weight:number, note:string, contested?:boolean, source?:string];
const styles: Style[] = [
  ['g-folkrock','happy-end',1971,.91,'《风街浪漫》的电吉他、乡村色彩与日语音节奠定了日语民谣摇滚的早期形态。'],
  ['g-jfolk','inoue',1972,.89,'《断絶》以日语唱作和民谣演出为起点。'],
  ['g-new','arai-yumi',1973,.92,'《飞机云》的个人叙事与录音室编制代表 New Music 扩展的制作空间。'],
  ['g-new','inoue',1973,.88,'《冰的世界》的作者中心写作连接民谣市场和七十年代新音乐听众。'],
  ['g-folkrock','caramel-mama',1973,.62,'早期为歌手伴奏时，电声乐器保留了乡村及民谣摇滚的乐队感。'],
  ['g-funk','tin-pan-alley',1975,.78,'《Caramel Mama》里的《Choppers Boogie》把贝斯和吉他切分置于中心。'],
  ['g-surf','ohtaki',1981,.66,'《A Long Vacation》以海滨想象和密叠人声呼应美国夏日流行，非整张器乐冲浪摇滚。',true],
  ['g-jfolk','matsumoto',1971,.56,'《风街浪漫》的日语城市记忆与当时作者性歌词并行，连接指叙事而非编曲。'],
  ['g-funk','suzuki',1975,.87,'在旧金山和洛杉矶录制的《Band Wagon》以电吉他、键盘和切分律动推开主歌。'],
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
  ['g-funk','aoyama',1982,.69,'《For You》的节奏组强调乐句之间的弹性拍点。'],
  ['g-funk','ito-koki',1982,.82,'《Sparkle》的贝斯从切分吉他的空隙进入，呈现录音室放克的节奏组织。'],
  ['g-soul','yoshida-minako',1982,.93,'《Light’n Up》的合唱、切分与灵魂乐咬字共同塑造音色。'],
  ['g-city','epo',1980,.84,'以 Sugar Babe 的《DOWN TOWN》登场，让旧乐队曲目进入新十年的广播流行。'],
  ['g-fusion','yasuko-agawa',1984,.83,'《Gravy》把爵士声乐和电声律动并列，是跨入融合乐目录的例子。'],
  ['g-soul','junko-ohashi',1977,.92,'美乃家セントラル・ステイション的乐队推进为大桥的灵魂唱腔提供支撑。'],
  ['g-kayo','junko-yagami',1978,.80,'《みずいろの雨》的高音副歌延续歌谣单曲剧场感。'],
  ['g-synth','junko-yagami',1985,.78,'《Communication》采用合成器与电声放克编配，和早期单曲形成对照。'],
  ['g-synth','tomoko-aran',1983,.86,'《浮游空间》的合成器纹理和鼓组让夜间叙事出现未来感。'],
  ['g-boogie','kaoru-akimoto',1986,.91,'《Dress Down》的低频循环与后迪斯科式律动适合作为 Boogie 样本。'],
  ['g-sophisti','kaoru-akimoto',1986,.37,'声乐克制和精细编排与英国 Sophisti-pop 有美学共性，作为跨地域比较。',true],
  ['g-soul','yuri-kokubu',1983,.78,'《Relief 72 Hours》把灵魂唱腔放进打磨细致的日本成人流行制作。'],
  ['g-aor','makoto-matsushita',1981,.94,'《First Light》里贴近耳边的人声、键盘音色和和弦带有西海岸 AOR 的味道。'],
  ['g-synth','ymo',1978,.96,'首张唱片大量使用合成器与音序器重写旧流行和异国情调器乐。'],
  ['g-synth','sakamoto',1978,.89,'《千のナイフ》的电子键盘和实验性音序构成早期个人录音的核心。'],
  ['g-synth','takahashi',1981,.83,'《Neuromantic》以合成器与歌手身份连结乐队外的电子流行写作。'],
  ['g-aor','piper',1983,.86,'《Summer Breeze》的和声和夏日主题属于日本录音室的轻快 AOR 路线。'],
  ['g-city','keiko-kimura',1988,.64,'以《Style》的都市日常与轻巧录音风格观察八十年代末的延续。'],
  ['g-folkrock','bread-and-butter',1974,.79,'《Barbecue》的二人和声与面向海岸的轻柔民谣乐队音色相连。'],
  ['g-kayo','southern-all-stars',1978,.59,'《勝手にシンドバッド》的日语流行副歌与摇滚喜剧感共存，非歌谣曲单一起源。',true],
  ['g-city','omega-1986',1986,.79,'以 1986 年首张《Navigator》为锚。制作团队延续 Omega 名义，同时逐渐把度假题材转向都会意象。'],
  ['g-shibuya','flippers-guitar',1993,.80,'回溯归类。1990 年唱片《Camera Talk》的英伦独立流行引用后来进入涩谷系叙述；1993 是术语传播锚点，不是乐队活动年。',false,shibuyaHistory],
  ['g-shibuya','pizzicato-five',1993,.94,'《Bossa Nova 2001》以时髦拼贴、舞曲与六十年代流行符号构建都市场景。'],
  ['g-shibuya','cornelius',1997,.85,'《Fantasma》将前组合的典故与收藏美学推向采样实验。'],
  ['g-acid','original-love',1991,.82,'《LOVE! LOVE! & LOVE!》的节奏吉他、灵魂唱腔与爵士放克相接。'],
  ['g-dub','fishmans',1996,.93,'以 1996 年发行的《空中キャンプ》为锚，节奏组与 ZAK 的混音留出低频、延时和空间。',false,'https://www.fishmans.jp/discography/detail.php?genre=disc&id=9'],
  ['g-dub','sato',1996,.82,'《Long Season》的反复歌声与混响形成水平展开的长篇声音空间。'],
  ['g-jpop','kirinji',1998,.72,'《Paper Driver’s Music》把复杂和声与九十年代主流发行体系相结合。'],
  ['g-bossa','towa-tei',1994,.76,'Towa Tei 自述在《Future Listening!》重编 Marcos Valle 的《Batucada》，以编程节奏重做熟悉的巴西曲目。',false,'https://futuregroove.jp/iloud/interview/towa_tei_94-14/'],
  ['g-city','hitomitoi',2012,.89,'《City Dive》明确重新组织成人流行、舞曲与录音室声响。'],
  ['g-city','ryusenkei',2006,.88,'《Tokyo Sniper》用当代录音再现歌曲、律动与管弦编配的都市语汇。'],
  ['g-acid','suchmos',2016,.81,'《STAY TUNE》的键盘、弹性低音与长句唱腔接近酸爵士。'],
  ['g-folkrock','never-young-beach',2015,.79,'《YASHINOKI HOUSE》的电吉他和日常观察更靠近民谣摇滚的轻松一端。'],
  ['g-future','night-tempo',2016,.96,'早期 Future Funk 再编辑通过循环旧录音重新组织舞池拍点。',false,'https://nighttempo.bandcamp.com/album/night-tempo'],
  ['g-city','ginger-root',2021,.69,'《City Slicker》从美国独立制作语境重新想象城市流行的音色与影像。',true],
  ['g-city','niagara-triangle',1976,.63,'合作专辑集结多种日语流行写法，属于回顾性纳入谱系的早期样本。',true],
  ['g-folkrock','ginji',1976,.68,'第一辑尼亚加拉三角既保留小乐队的旋律感，也加入灵魂节奏。'],
  ['g-surf','beach-boys',1962,.98,'《Surfin’ Safari》将美国海滨生活与多声部流行和声联系起来。'],
  ['g-aor','steely-dan',1977,.88,'《Aja》的录音室协作与复杂爵士和弦为日式 AOR 提供美国对照。'],
  ['g-aor','boz-scaggs',1976,.93,'《Silk Degrees》的节奏组、精致编配和蓝眼灵魂乐演唱是西海岸样本。'],
  ['g-jpop','southern-all-stars',1990,.80,'J-WAVE 编辑与 DJ 回忆，《真夏の果実》于 1990 年频繁播放，是开台早期进入其洋乐歌单的本土流行个案。',false,jWave],
  ['g-disco','g-boogie',1981,.84,'以 D Train 的 1981 年录音比较两种舞池形式。后迪斯科保留舞曲循环与低频中心，转向更明显的合成器配置。',false,dTrain],
  ['g-vapor','g-future',2013,.80,'Future Funk 于网络采样文化中从 Vaporwave 相邻社群发展出更快速的舞曲剪辑。'],
  ['g-city','g-future',2016,.64,'入谱年取 Night Tempo 的早期 Future Funk 发布期。他重编《Plastic Love》的实践说明旧唱片可以成为舞曲素材；这是具体创作者的选曲方向。',false,futureHistory],
];
const byId = new Map([...people, ...genres].map(n => [n.id, n]));

type Credit = readonly [from:string, to:string, role:Role, year:number, weight:number, note:string, source?:string, confidence?:Confidence];
const credits: Credit[] = [
  ['hosono','happy-end','member',1969,.99,'创团贝斯手、歌手与创作者，参与 Happy End 的录音。'],
  ['ohtaki','happy-end','member',1969,.99,'创团成员，在团内负责编唱及吉他。'],
  ['matsumoto','happy-end','member',1969,.99,'创团鼓手与主要作词人。'],
  ['suzuki','happy-end','member',1969,.99,'创团电吉他手，乐队解散后继续参与细野等人的录音。'],
  ['matsumoto','happy-end','lyrics',1971,.97,'第二张专辑《風街ろまん》的主要词作者，贡献贯穿作品的「风街」意象。'],
  ['hosono','caramel-mama','member',1973,.99,'Happy End 解散后参加 Caramel Mama 的录音室班底。'],
  ['suzuki','caramel-mama','member',1973,.99,'把早期乐队吉他带入 Caramel Mama 的伴奏工作。'],
  ['matsutoya','caramel-mama','member',1973,.99,'作为键盘手与细野、铃木、林立夫一起组成早期班底。'],
  ['hosono','tin-pan-alley','member',1975,.99,'1975 年首张 Tin Pan Alley 名义专辑《Caramel Mama》发行，以这张唱片锚定其持续的核心成员身份。'],
  ['suzuki','tin-pan-alley','member',1975,.99,'1975 年首张 Tin Pan Alley 名义专辑发行，铃木茂从早期班底延续到这一阶段的吉他阵容。'],
  ['matsutoya','tin-pan-alley','member',1975,.99,'取 1975 年首张 Tin Pan Alley 名义专辑为时间锚，松任谷正隆参与这支录音室群体的键盘工作。'],
  ['caramel-mama','arai-yumi','arrangement',1973,.97,'《ひこうき雲》的逐曲编曲署名并列荒井由实和 Caramel Mama。乐队提供伴奏，也参与编曲。',araiCredits],
  ['matsutoya','arai-yumi','arrangement',1976,.99,'《中央フリーウェイ》由松任谷正隆编曲。',araiCredits],
  ['onuki','sugar-babe','member',1973,.99,'大贯妙子在 Sugar Babe 担任演唱、键盘与创作。','https://onukitaeko.jp/profile/'],
  ['tatsuro','sugar-babe','member',1973,.99,'山下达郎参与创建 Sugar Babe 并担任演唱、吉他和创作。','https://www.tatsuro.co.jp/biography/'],
  ['ohtaki','sugar-babe','production',1975,.99,'《Songs》1975 年原版录音的复刻资料将大泷咏一与山下达郎并列署名为制作人。','https://musicbrainz.org/release/fd974fbf-1cf0-4eab-99cc-e1f2e7a35440','consensus'],
  ['ohtaki','niagara-triangle','member',1976,.99,'第一辑三人企划成员之一；第二辑的共同署名班底不同。'],
  ['tatsuro','niagara-triangle','member',1976,.99,'在第一辑贡献唱作录音。'],
  ['ginji','niagara-triangle','member',1976,.99,'在第一辑贡献歌曲与录音，与山下和大泷同列主艺人。'],
  ['ginji','sugar-babe','lyrics',1975,.98,'《DOWN TOWN》的作词署名为伊藤银次。',epoCredits],
  ['tatsuro','epo','composition',1980,.98,'EPO 的出道录音《DOWN TOWN》保留山下达郎的作曲署名。',epoCredits],
  ['yoshida-minako','tatsuro','lyrics',1982,.99,'《SPARKLE》由吉田美奈子填词，山下达郎作曲。','https://musicbrainz.org/release/6de2423a-d4b2-4382-9bde-4f21b09dbc79'],
  ['aoyama','tatsuro','drums',1982,.99,'在《For You》中担任鼓手，与伊藤广规共同撑起全碟节奏基础。','https://musicbrainz.org/release/6de2423a-d4b2-4382-9bde-4f21b09dbc79'],
  ['ito-koki','tatsuro','bass',1982,.99,'《For You》的主要电贝斯署名为伊藤广规，与青山纯形成节奏搭档。','https://musicbrainz.org/release/6de2423a-d4b2-4382-9bde-4f21b09dbc79'],
  ['tatsuro','takeuchi','arrangement',1984,.99,'竹内自作词曲的《Plastic Love》由山下达郎编曲。','https://www.mariyat.co.jp/biography/'],
  ['tatsuro','takeuchi','production',1984,.99,'山下达郎制作《Variety》，与该专辑的歌手、词曲作者竹内署名分开。','https://wmg.jp/mariya/discography/3526'],
  ['kadomatsu','anri','production',1983,.99,'《Timely!!》上角松敏生的制作让杏里与其乐手班底共同完成录音。','https://www.audio-technica.co.jp/always-listening/articles/anri-produce/'],
  ['hayashi','miki','composition',1979,.99,'《真夜中のドア〜stay with me》由林哲司作曲，三浦德子作词。','https://www.ponycanyon.co.jp/music/PCCA000006091'],
  ['hayashi','miki','arrangement',1979,.99,'松原美纪的出道曲《真夜中のドア》由林哲司作曲、编曲。','https://www.ponycanyon.co.jp/music/PCCA000006091'],
  ['hayashi','omega-tribe','composition',1983,.99,'林哲司在访谈中回顾 1983 年杉山清贵版企划的出道曲《SUMMER SUSPICION》；该作曲署名只指这首歌。',hayashiInterview],
  ['sugiyama','omega-tribe','member',1983,.99,'杉山清贵为早期 Omega Tribe 的主唱，独立节点便于追踪单飞。'],
  ['arai-yumi','bread-and-butter','composition',1979,.96,'《あの頃のまま》由松任谷由实以呉田軽穂名义创作。','https://www.conex-eco.co.jp/serial/showa-record/152032/2/'],
  ['noro','casiopea','member',1976,.99,'野吕一生创立乐队并以吉他与作曲成为主要成员。'],
  ['sakurai','casiopea','member',1976,.99,'樱井哲夫参加初期乐队，担任贝斯。'],
  ['noro','casiopea','guitar',1979,.99,'首张《Casiopea》的主要电吉他演奏署名。','https://www.110107.com/s/oto/page/CASIOPEA2021'],
  ['sakurai','casiopea','bass',1979,.99,'首张唱片的贝斯署名，与野吕的主旋律奏法互补。','https://www.110107.com/s/oto/page/CASIOPEA2021'],
  ['hosono','ymo','member',1978,.99,'细野发起并加入三人电子乐团。'],
  ['sakamoto','ymo','member',1978,.99,'坂本龙一是三名核心成员之一，负责键盘与创作。'],
  ['takahashi','ymo','member',1978,.99,'高桥幸宏在三人班底中兼顾鼓、声音与歌曲创作。'],
  ['sakamoto','onuki','arrangement',1977,.99,'《Sunshower》主要编曲署名坂本龙一，包括《都会》。','https://onukitaeko.jp/project/sunshower/'],
  ['sato','fishmans','member',1987,.99,'佐藤伸治为创团成员、主唱和主要创作者。','https://www.fishmans.jp/biography/'],
  ['cornelius','flippers-guitar','member',1989,.99,'小山田圭吾曾是 Flipper’s Guitar 的成员，后来以 Cornelius 的名义发表个人作品。','https://www.cornelius-sound.com/jp/biography/index.html'],
  ['tajima','pizzicato-five','member',1988,.99,'Columbia 记录田岛于 1988–90 年在团；同期保留 Original Love 主唱身份。',pizzicatoHistory],
  ['cunimondo','hitomitoi','production',2012,.98,'《City Dive》由クニモンド瀧口制作，Dorian 和 Kashif 等参与声音编排。','https://tokion.jp/2021/04/15/cunimondo-takiguchi-breaks-down-the-era-of-city-music-part2/'],
  ['tajima','original-love','member',1987,.99,'田岛贵男为 Original Love 主唱及核心创作者。','https://originallove.com/biography'],
  ['cornelius','pizzicato-five','production',1993,.91,'据小西康阳的唱片解说，Pizzicato Five 在 1993 年发行的《Bossa Nova 2001》由小山田圭吾制作。','https://columbia.jp/pizzicatofive2019/special.html'],
  ['beach-boys','tatsuro','influence',1984,.92,'《Big Wave》包含《Girls on the Beach》等 Beach Boys 曲目重唱，以明确重唱的曲目记录跨代曲库传承；关系限于这张唱片。','https://wmg.jp/tatsuro/discography/3078','consensus'],
  ['sakamoto','towa-tei','influence',1986,.85,'鄭東和回忆，坂本龙一在广播中播放他的试听带，并邀请他设计 1986 年《DEMO TAPE 1》的封面。唱片收录了他的两首作品。','https://news.joysound.com/article/626216'],
  ['sugar-babe','epo','influence',1980,.97,'EPO 翻唱《DOWN TOWN》作为出道曲，构成可核查的跨期曲目传承。',epoCredits],
  ['cunimondo','ryusenkei','member',2001,.99,'乐队官网将泷口列为 2001 年创团者；2003 年另与押塚岳大、林有三共同发表首作。',cunimondoHistory],
  ['omega-1986','night-tempo','revival',2019,.97,'昭和グルーヴ第三辑正式再编辑 1986 Omega Tribe 的唱片，形成有年份和发行载体的回流案例。','https://music.apple.com/us/album/1986-omega-tribe-night-tempo-presents-%E3%82%B6-%E6%98%AD%E5%92%8C%E3%82%B0%E3%83%AB%E3%83%BC%E3%83%B4/1483723479'],
  ['hosono','pizzicato-five','production',1985,.98,'为该团 1985 年出道 12 英寸单曲《Audrey Hepburn Complex》制作；不能据此把九十年代专辑也归为细野制作。',pizzicatoHistory],
  ['hayashi','yuri-kokubu','production',1983,.98,'Sony 再版资料明确列出《Relief 72 Hours》全碟由林哲司制作。',kokubuRelease],
  ['hayashi','epo','arrangement',1980,.95,'EPO 首张 LP 的 A1《DOWN TOWN》由林哲司与清水信之共同编曲；同碟 B 面另有 Tony Hatch 的同名曲。',epoCredits],
  ['suzuki','keiko-kimura','production',1988,.98,'Columbia 将木村惠子的出道专辑《Style》署名铃木茂制作。',kimuraHistory],
  ['miki','night-tempo','revival',2021,.98,'Pony Canyon 发行 Night Tempo 对《真夜中のドア》的正式再编辑版，时间记录再发行事件。','https://www.ponycanyon.co.jp/music/PCSP000003455'],

];
function sourceFor(id: string): string {
  const node = byId.get(id);
  if (!node) throw new Error('Unknown evidence subject: ' + id);
  return node.source;
}
export const peopleEdges: Edge[] = [
  ...styles.map(([from,to,year,weight,musicology_note,contested,source]):Edge => ({
    from,to,role:'style',year,weight,musicology_note,
    confidence:contested ? debatable : consensus,source:source ?? sourceFor(to)
  })),
  ...credits.map(([from,to,role,year,weight,musicology_note,source,confidence]):Edge => ({
    from,to,role,year,weight,musicology_note,source:source ?? sourceFor(to),confidence:confidence ?? 'verified'
  }))
];
