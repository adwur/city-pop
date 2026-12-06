import type { AtlasNode, Edge } from './data/model';
import { html } from './chart';
import { displayTitle, isJapaneseTitledAlbum } from './titles';
import type { AlbumCover } from './detail';

export interface TrailKeyTrack {
    title: string;
    note: string;
}

export interface TrailStop {
    id: string;
    note: string;
    commentary: string;
    keyTracks: ReadonlyArray<TrailKeyTrack>;
}

export interface ListeningTrail {
    id: string;
    index: string;
    era: string;
    readingTime: string;
    title: string;
    subtitle: string;
    summary: string;
    essay: ReadonlyArray<string>;
    pullQuote: string;
    tags: ReadonlyArray<string>;
    stops: ReadonlyArray<TrailStop>;
}

export const listeningTrails: ReadonlyArray<ListeningTrail> = [
    {
        id: 'coast-to-midnight',
        index: '01',
        era: '1975–1984 · TOKYO / SHONAN',
        readingTime: '约 5 分钟阅读',
        title: '从海风到深夜高速',
        subtitle: '入门主线 · 8 张代表作 · 东京都市声景的黄金十年',
        summary: '从福生美军基地旁的 45 号录音室，到六本木不眠的混音台与首都高速的钠灯流光——用八张最具共识的唱片，沿着 1975 至 1984 的黄金十年，重读战后日本用高保真立体声重新想象都市日常的听觉史。',
        tags: ['高保真立体声', 'Walkman 与车载卡带', '日间海岸 × 深夜高速', '永井博与铃木英人'],
        pullQuote: '当 Walkman 接管了街道、车载卡带点亮了首都高速，东京的音乐人终于用自己的日语韵脚与顶尖录音室工艺，把白昼的海风和午夜的霓虹压进了同一面黑胶。',
        essay: [
            '1975 年春天，当 Sugar Babe 的首张专辑《Songs》在福生 45 Studio 与 CBS/Sony 六本木录音室间辗转杀青时，“City Pop”还远未成为唱片行里的分类标签。那时的东京正处在高度经济成长期尾声向消费社会跃迁的临界点：以 Happy End 解散后衍生的 Caramel Mama／Tin Pan Alley 圈子为核心，一批年轻乐手不再满足于校园民谣的木吉他独白，而是着迷于美式灵魂乐、西海岸摇滚与精密的录音室多轨工艺；与此同时，高架高速穿城而过，涩谷与六本木的百货、咖啡馆与进口唱片店取代了旧式商店街，一种既向往加州海滩阳光、又带着水泥森林疏离感的“都会感性”悄然成形。',
            '推动这股声音从录音室圈层扩散为一代人生活方式的，是一场硬件、媒介与视觉的合谋。1979 年 7 月 1 日，索尼推出首款便携式立体声卡带随身听 Walkman TPS-L2，音乐第一次彻底脱离客厅落地音响，成了戴着耳机穿梭在东京电车与街角时的私人配乐；先锋（Pioneer）、歌乐（Clarion）等车载立体声音响普及，将首都高速与湘南海岸线的夜间兜风变成了流动的声学空间。1981 年创刊的《FM STATION》杂志更是把 FM 东京等调频电台节目单与铃木英人的鲜艳彩绘印在一起，随刊附赠可裁剪的卡带索引贴纸——年轻人守在收音机前录下整盘磁带，贴上敞篷跑车与海边小屋，或端详永井博画里静止如梦的蓝色泳池，声音与图像就此完成永恒互文。',
            '沿着 1975 至 1984 这黄金十年聆听，一条清晰的光影弧线浮出水面。前半程从 Sugar Babe 的轻盈街区和声与大贯妙子《Sunshower》的冷峻试探出发，经由松原美纪《Pocket Park》打通都会女声与流行歌谣的通道，并在 1981—1983 年迎来“日间派”的视觉与听觉巅峰：大泷咏一《A Long Vacation》以轰鸣的“尼亚加拉音墙”重构六十年代美式夏日，山下达郎《For You》用一把棕色 Telecaster 的十六分音符切分扫弦把晴朗海岸推至极致，杏里《Timely!!》则借角松敏生之手将海风与失恋歌谣调和成无懈可击的度假流行。',
            '然而，阳光最耀眼的时刻，都市的另一面已悄然苏醒。早在 1981 年，寺尾聪《Reflections》便以低沉克制的声线与 PARACHUTE 乐手班底的精密 AOR 编配，替全日本写下首都高速夜车的冷峻蓝调；到了 1984 年，角松敏生交出《After 5 Clash》，干脆把镜头从周末海滩彻底拉回“下班五点后”的东京霓虹、机场高速与舞池低频。从白昼的湘南紫外线到深夜六本木的击弦贝斯，这十年留下的不只是八张经典黑胶，更是一整套关于现代都市人如何在速度、孤独与享乐之间自处的声音语法。',
        ],
        stops: [
            {
                id: 'songs',
                note: '1975 · 街区和声与切分律动的起点',
                commentary: '1975 年 4 月 25 日作为大泷咏一主理厂牌 Niagara Records 开山编号（NAL-0001）问世，辗转于福生 45 Studio、CBS/Sony 六本木、ELEC 与 Mouri 四间录音室完成。山下达郎与大贯妙子在当年盛行硬摇滚与苦情民谣的日本乐坛逆流而行，将美式软摇滚、灵魂乐切分节拍与清澈多声部和声嫁接到日语街区日常里；尽管初版销量惨淡，却埋下了此后十年东京都会流行的全部基因。',
                keyTracks: [
                    { title: 'DOWN TOWN', note: '伊藤银次作词、山下达郎作曲，日后经 EPO 翻唱成为 80 年代广播金曲' },
                    { title: 'SHOW', note: '精致节奏切分与双主唱和声示范' },
                ],
            },
            {
                id: 'sunshower',
                note: '1977 · 冷静都会感与《都会》的夜色雏形',
                commentary: '1977 年 7 月 25 日由 Panam 发行，5 至 6 月间录于东京 Sound City 与 Crown 录音室。制作人国吉静治破格邀来纽约爵士放克名团 Stuff 鼓手 Chris Parker 远渡重洋掌鼓，配合坂本龙一担纲全碟音乐统筹与 Fender Rhodes／Yamaha CS-80 键盘编配，加上细野晴臣与后藤次利分任贝斯，让大贯妙子冷静克制的唱腔在明媚假日与都市异化之间游走自如。',
                keyTracks: [
                    { title: '都会', note: '细野晴臣贝斯与 Chris Parker 紧致律动勾勒出东京夜色原型' },
                    { title: 'Summer Connection', note: '后藤次利贝斯与明亮铜管呈现专辑爽朗的日间一面' },
                ],
            },
            {
                id: 'pocket-park',
                note: '1980 · 《真夜中のドア》开启 80s 都会女声',
                commentary: '1980 年 1 月 21 日发行于 Canyon 旗下厂牌 See・Saw，全碟录于东京一口坂录音室，当年登上 Oricon 专辑榜第 13 位。在作曲编曲人林哲司的精准调度下，松原正树的利落电吉他、林立夫的弹性鼓点、后藤次利的贝斯与 Jake H. Concepcion 的萨克斯托住年仅二十岁的松原美纪，把美式都会灵魂乐打磨得既时髦又极具日语歌谣亲和力。',
                keyTracks: [
                    { title: '真夜中のドア〜Stay With Me', note: '以 F 大调 IIm7 浮游和弦开场，正式开启 80 年代都会女声大门' },
                    { title: '愛はエネルギー', note: '明朗铜管与放克切分尽显摩登活力' },
                ],
            },
            {
                id: 'long-vacation',
                note: '1981 · 音墙、海滩视觉与日间派经典化',
                commentary: '1981 年 3 月 21 日由 CBS/Sony 发行，录于六本木与信浓町录音室，封面出自插画家永井博标志性的湛蓝泳池与棕榈树。幕后藏着一段动人插曲：词人松本隆因妹妹骤逝陷入创作停摆，大泷咏一宁可延期逾半年坚持等待，才换来“回忆是单色，请为它染上色彩”的传世词句；这部以 Phil Spector 式层叠音墙重塑冲浪流行的杰作，更在 1982 年 10 月 1 日成为日本首批商业 CD（编号 35DH 1）。',
                keyTracks: [
                    { title: '君は天然色', note: '轰鸣音墙与多轨和声将失落升华为永不褪色的夏日瞬间' },
                    { title: 'さらばシベリア鉄道', note: '在热带封面之下埋入凛冽冬景的绝妙反差' },
                ],
            },
            {
                id: 'for-you',
                note: '1982 · 晴朗切分吉他与日间海岸的巅峰',
                commentary: '1982 年 1 月 21 日发行于 Air Records，在 CBS/Sony 六本木录音室精雕而成，夺得当年 Oricon 年度 LP 榜亚军。封面因永井博档期冲突转由铃木英人执笔，明丽通透的海岸街景从此成为日间派视觉代名词；山下达郎用一把花 5 万日元购得的 70 年代末棕色 Fender Telecaster 弹出干脆凌厉的十六分音符切分，与青山纯（鼓）、伊藤广规（贝斯）黄金节奏组共同将日间海岸推至巅峰。',
                keyTracks: [
                    { title: 'Sparkle', note: '吉田美奈子填词，专为棕色 Telecaster 而生的传奇切分前奏' },
                    { title: "Love Talkin' (Honey It's You)", note: '以弹性贝斯与层叠和声展现爽朗而不失厚度的都市律动' },
                ],
            },
            {
                id: 'timely',
                note: '1983 · 角松敏生操刀的清爽海风与失恋歌谣',
                commentary: '1983 年 12 月 5 日发行，是杏里交出全盘制作权给新锐音乐人角松敏生后的商业与艺术巅峰，一举成为她生涯首张 Oricon 专辑周榜冠军。角松不仅亲自写下多首清爽海风舞曲，更罕见礼聘前辈林哲司与康珍化打造失恋主打曲，再收进横扫五周单曲冠军的动画主题曲重录版，令整张唱片在度假质感与大众传播力之间达成完美平衡。',
                keyTracks: [
                    { title: "悲しみがとまらない (I Can't Stop the Loneliness)", note: '林哲司作曲、林哲司与角松敏生联编，失恋叙事撞上华丽迪斯科弦乐' },
                    { title: 'Windy Summer', note: '角松敏生词曲编，海风感十足的爽朗切分典范' },
                ],
            },
            {
                id: 'after-5-clash',
                note: '1984 · 下班五点后，角松敏生开启夜间派都市舞池',
                commentary: '1984 年 4 月 21 日发行于 Air Records，标志角松敏生正式告别早期《Sea Breeze》的阳光海岸，掉头扎进东京“下班五点后”的霓虹夜生活。青木智仁的强劲击弦贝斯、江口信夫与菊池丈夫的紧实鼓点、Jake H. Concepcion 的锋利萨克斯，以及国分友里惠与 EVE 丰沛的黑人风和声，把后迪斯科布吉舞曲锻造成极具冲击力的夜间宣言。',
                keyTracks: [
                    { title: 'If You...', note: '迟疑低回的都会情歌，尽显午夜张力' },
                    { title: 'Step into the Light ~ After 5 Crash', note: '凌厉贝斯与铜管齐奏将深夜高速与舞池无缝衔接' },
                ],
            },
            {
                id: 'reflections',
                note: '1981 · 首都高速夜车、电钢琴与克制的成年人夜色',
                commentary: '回到 1981 年 4 月 5 日，与《A Long Vacation》几乎同期发售的这张东芝 EMI 大碟，构成了黄金十年里最冷峻成熟的暗夜注脚。全碟由寺尾聪作曲、井上鉴编曲，动用松原正树、今刚、林立夫、齐藤ノブ等顶级融合乐团 PARACHUTE 核心阵容演奏；克制的电钢琴、干净的空间感电吉他与寺尾略带烟嗓的低沉吟唱，让首都高速深夜车厢里的成年人惆怅化作席卷全日本的百万级奇迹。',
                keyTracks: [
                    { title: 'ルビーの指環', note: '松本隆作词、井上鉴摘得日本唱片大奖编曲奖，Oricon 单曲十连冠' },
                    { title: '出航 SASURAI', note: '港湾离别情绪配以细腻西海岸 AOR 编配' },
                ],
            },
        ],
    },
    {
        id: '1981-symmetry',
        index: '02',
        era: '1981–1987 → 2020s · ORICON & GLOBAL',
        readingTime: '约 4 分钟阅读',
        title: '1981 昼夜对称与销量倒挂',
        subtitle: '商业史切面 · 6 张对照 · 本土榜单与全球回流的错位镜像',
        summary: '1981 年日本 Oricon 年度专辑榜冠亚军，恰好构成暗夜硬汉与烈日音墙的绝妙对称；但将视线拉长四十年，当年百万级国民盘与冷门小众黑胶却在全球流媒体与二手唱片市场里完成了戏剧性的身位倒挂。',
        tags: ['1981 昼夜双雄', '电视歌谣曝光', '35DH 1 首张 CD', '经典重排与销量倒挂'],
        pullQuote: '1981 年的日本在电视机前为《Reflections》疯狂，四十年后的世界却在算法与二手黑胶箱里，把当年冷门的午夜律动重新推上了神坛。',
        essay: [
            '翻开 1981 年日本 Oricon 年度专辑排行榜，最前排的两张唱片呈现出近乎文学对称的戏剧构图。榜首是 4 月 5 日发行的寺尾聪《Reflections》——黑底暗调的封套、身着西装的成熟硬汉、电钢琴与低音诉说着凌晨街角的旧情，全年 LP 与卡带合算销量突破 160 万张（唱片公司公称 LP 达 180 万），主打曲《ルビーの指環》在 Oricon 单曲榜十连冠、于国民节目《The Best Ten》创下十二周连冠纪录并横扫日本唱片大奖。紧随其后拿下年度亚军的，则是早两周问世的大泷咏一《A Long Vacation》——永井博笔下白炽耀眼的夏日泳池与棕榈树，发售初期并不迅猛，却凭电台口碑稳居榜单 83 周，更在 1982 年 10 月 1 日伴随索尼首台商用 CD 机 CDP-101 成为日本首批商业 CD（编号 35DH 1），跨世代累计出货突破 300 万张。',
            '这场“暗夜冠军 × 烈日亚军”的对峙，折射出八十年代日本唱片工业的一条隐秘分水岭：电视曝光度与唱作人美学之间的张力。寺尾聪身为当红影视演员频繁携墨镜登台打歌，使《Reflections》拥有跨越年龄层的国民普及度；与之相似，竹内玛莉亚在 1987 年凭借汇集热门供曲自翻唱的《Request》长卖约 178 周、突破 107 万张，成为个人首张百万专辑，风头远胜 1984 年产后复出作《Variety》（当年虽登顶周榜，但 LP 销量约 30 余万、合算约 48 万张）。在八十年代本土商业语境里，听众买单的往往是朗朗上口的日语歌谣叙事与电视荧屏上的熟悉面孔。',
            '然而，当时间推进到 2010 年代中后期，经由 YouTube 算法、海外黑胶发掘者与未来放克社群重新书写的全球“City Pop 经典名单”，却与当年 Oricon 榜单发生了耐人寻味的倒挂。在 Sommet 与 Katō 2021 年针对海外乐迷的问卷中，寺尾聪在“最喜爱艺人”一项竟未获票；竹内玛莉亚在全球听众心中最响亮的图腾，不是百万畅销的《Request》，而是当年 12 英寸单曲仅列 Oricon 第 86 位的《Variety》曲目《Plastic Love》。',
            '倒挂得最彻底的，莫过于当年商业上近乎隐形的两张夜间冷门盘。间宫贵子 1982 年唯一的个人大碟《Love Trip》在发片时鲜有宣传、沉寂数十年，如今初版黑胶却在 Discogs 与东京二手店被炒至天价，连连触发海内外彩胶复刻；亚兰知子 1983 年的冷冽合成器实验盘《浮遊空間》当年绝非主流榜单常客，却在近四十年后成为海外采样圣杯，甚至被加拿大巨星 The Weeknd 直接取样进《Dawn FM》。商业史与听觉史从不同步：当年属于客厅电视与大众歌谣的胜者，未必自动成为算法时代的跨语种通行证；反倒是单靠贝斯线、合成器音色与午夜律动便能跨越语言壁垒的录音室结晶，迎来了迟到的全球加冕。',
        ],
        stops: [
            {
                id: 'reflections',
                note: '1981 年冠 · 逾 160 万张，暗夜硬汉 × AOR 歌谣通杀全日本',
                commentary: '1981 年 Oricon 年度冠军与 80 年代最现象级的本土畅销专辑之一，全年销量逾 160 万张。寺尾聪以演员跨界歌手的极高电视能见度，加上井上鉴与 PARACHUTE 乐手群堪称顶配的暗夜 AOR 编曲，同时征服了传统歌谣听众与音响发烧友；但正因它高度依托日语低吟叙事与本土电视记忆，在当代海外 City Pop 问卷里的存在感远不如当年落后于它的同期作品。',
                keyTracks: [
                    { title: 'ルビーの指環', note: '《The Best Ten》12 周连冠、第 23 届日本唱片大奖得主' },
                    { title: 'シャドー・シティ', note: '冷峻电吉他与城市夜影的 AOR 范本' },
                ],
            },
            {
                id: 'long-vacation',
                note: '1981 年亚军 · 炽烈阳光与冲浪音墙，长卖四十年的日间图腾',
                commentary: '1981 年 Oricon 年榜屈居《Reflections》之后的亚军，却走出了完全不同的长尾曲线——几乎不靠电视打歌，仅凭广播点播、口碑发酵与永井博令人过目难忘的封套，一路在 LP 榜盘踞 83 周。1982 年成为日本首批商业 CD（35DH 1）后，它更借媒介更迭完成了从“夏日神专”到日本流行音乐史永恒图腾的经典化，累计出货最终越过 300 万大关。',
                keyTracks: [
                    { title: '君は天然色', note: '大泷美学与松本隆抒情词作的最高结合' },
                    { title: 'カナリア諸島にて', note: '轻盈热带弦乐与慵懒假日的日间名曲' },
                ],
            },
            {
                id: 'request',
                note: '1987 · 竹内玛莉亚首张百万盘，当年销量远超《Variety》',
                commentary: '1987 年 8 月 12 日发行的《Request》才是竹内玛莉亚在本土市场真正迈入“国民级”的里程碑——登顶 Oricon 周榜并凭借约 178 周的惊人长卖累计售出约 107.2 万张，成为她生涯首张百万专辑。专辑将她提供给中森明菜、药师丸博子等当红女歌手的热门曲目悉数自翻唱，由山下达郎重新精制，稳稳锚定了日本国内对“成熟治愈歌谣”的主流印象。',
                keyTracks: [
                    { title: '駅', note: '山下达郎亲自操刀弦乐与叙事编曲的国民级抒情代表' },
                    { title: '元気を出して', note: '原供药师丸博子，柔美原声吉他与山下和声成就跨世代名曲' },
                ],
            },
            {
                id: 'variety',
                note: '1984 · 当年 LP 仅售 30 余万，却借《Plastic Love》成全球图腾',
                commentary: '1984 年 4 月 25 日推出的产后复出作，是竹内首次包办全碟词曲、山下达郎全程制作编曲的实验场。当年虽空降 Oricon 周榜第一，但黑胶销量约 30 余万（LP 与卡带合算约 48 万、列当年第 11 位），1985 年抽出的《Plastic Love》12 英寸单曲更只排第 86 位；三十余年后却翻身成为全球 City Pop 头号图腾，2021 年单曲再版一举冲上 Oricon 第 5 位。',
                keyTracks: [
                    { title: 'Plastic Love', note: '从专辑第 2 轨、当年第 86 位单曲逆袭成全球算法时代圣歌' },
                    { title: 'もう一度', note: '清爽流行摇滚气质，展现全碟并非只有午夜舞曲的多元面向' },
                ],
            },
            {
                id: 'love-trip',
                note: '1982 · 当年商业冷门，四十年后二手黑胶炒至天价的深夜神专',
                commentary: '1982 年 11 月 25 日由 Kitty Records 发行的唯一一张个人专辑，是销量倒挂现象最极端的缩影。尽管幕后坐镇泽井原儿、井上鉴、难波弘之、椎名和夫、鸣濑喜博等东京一流乐手，初版发行时却几乎未激起商业水花，歌手本人随后悄然淡出歌坛；直到近四十年后，全球黑胶收藏家与网络听众重新掘出这份微醺优雅的都会夜色，令初版 LP 身价暴涨并屡次再版售罄。',
                keyTracks: [
                    { title: 'Love Trip', note: '华丽管乐与顺滑贝斯构筑的梦幻都会开篇' },
                    { title: '真夜中のジョーク', note: '克制鼓点与冷艳女声演绎的深夜佳作' },
                ],
            },
            {
                id: 'fuyukukan',
                note: '1983 · 冷冽合成器实验盘，四十年后成海外采样圣杯',
                commentary: '1983 年 5 月 28 日由 Warner-Pioneer 发行，当年在主打阳光偶像与清爽歌谣的日本榜单上属于小众异类——由长户大幸与西村昌敏联合操盘，以冷硬鼓点、实验合成器与摇滚吉他交织出前卫质感。然而正是这份脱离了传统歌谣套路的声响密度，让它在四十年后摆脱年代感限制，不仅跻身《Pacific Breeze 2》等海外精选，更借 The Weeknd 采样跃入欧美主流视野。',
                keyTracks: [
                    { title: 'Midnight Pretenders', note: '织田哲郎作曲、西村昌敏编曲，跨世纪采样神曲' },
                    { title: "I'm in Love", note: '急促电子节拍与冷冽合成器编排，获《Pacific Breeze 2》收录' },
                ],
            },
        ],
    },
    {
        id: 'tokyo-studio-engine',
        index: '03',
        era: '1973–1983 · GINZA / ROPPONGI / SHIBAURA',
        readingTime: '约 5 分钟阅读',
        title: '东京录音室幕后班底',
        subtitle: '乐手与编曲网 · 7 站 · 从 Tin Pan Alley 到 Alfa Studio A',
        summary: 'City Pop 令人一听难忘的洁净通透感，从不是某位明星歌手的孤立灵光，而是银座 Onkio Haus、六本木 CBS/Sony、芝浦 Alfa Studio A 里，同一批顶尖编曲人、键盘手与 Fusion 级乐手日夜轮转的工业结晶。',
        tags: ['Tin Pan Alley 血脉', '东京录音室生态', '编曲人中心制', 'Linn LM-1 与 Prophet-5'],
        pullQuote: '同一批乐手白天在国民偶像的畅销单曲里打磨水晶般的弦乐与切分，入夜便在芝浦与六本木的调音台前，用 Prophet-5 和 Linn 鼓机预演着未来十年的都市声场。',
        essay: [
            '如果把七八十年代的东京唱片工业拆开来看，最令人惊叹的并非聚光灯下的偶像与唱作人，而是藏在唱片内页小字里的“录音室行会（Studio Guild）”。这台精密引擎的原点，可以追溯到 1973 年 Happy End 解散后由细野晴臣、铃木茂、林立夫与松任谷正隆结成的 Caramel Mama（次年易名 Tin Pan Alley）。他们打破了此前日本乐坛“歌谣管弦伴奏团”与“地下摇滚乐队”井水不犯河水的旧格局，把西海岸摇滚、灵魂乐与新奥尔良切分带进主流录音棚，让荒井由实、大贯妙子与吉田美奈子的唱片首次拥有了既松弛又高度现代的电声呼吸感。',
            '进入七十年代末至八十年代初，随着经济腾飞与唱片预算充裕，东京核心区建起了一批技术规格比肩洛杉矶与伦敦的世界级录音设施：1974 年开业、以通透声学与先进调音台闻名的银座 Onkio Haus，拥有定制 Neumann 刻盘车床与顶配混音环境的 CBS/Sony 六本木／信浓町录音室，孕育出 YMO 与 Casiopea 尖端声响的芝浦 Alfa Studio A，以及常年高速运转的 Sound Inn 与一口坂录音室。穿梭于这些录音棚之间的，是以 PARACHUTE（松原正树、今刚、井上鉴、林立夫、齐藤ノブ等）以及青山纯、伊藤广规、佐藤博、难波弘之为代表的 Fusion 级乐手群——他们白天在国民偶像盘里弹出精准切分，深夜就在个人器乐企划里展开爵士放克实验。',
            '把这些散落的顶级乐手拧成“都会光泽”的关键角色，是高度专业化的编曲家与制作人。林哲司凭精密的和弦进行（如 IIm7 起音、二级属和弦与下行半音线）将松原美纪、杏里与 Omega Tribe 打造成兼具高级感与传唱度的流水线；大村雅朗则以水晶般通透的合成器分层与考究弦管，让八神纯子、松原美纪、佐野元春乃至松田圣子的主流作品升格为录音室艺术；松任谷正隆则在为松任谷由实持续锻造宏阔管弦与精致键盘织体的同时，把同一套班底带进了松田圣子《Pineapple》等国民大碟的制作核心。',
            '到了 1982 年，引擎本身迎来了技术跃迁。旅居洛杉矶三年的键盘手佐藤博回到芝浦 Alfa Studio A，说服厂牌重金购入 Linn LM-1 数字鼓机、Prophet-5、Jupiter-8 与声码器，在《Awakening》里几乎以一人之力示范了电子编程如何保有温润的人性律动；次年，他更与松任谷正隆、井上鉴三位王牌键盘手齐聚 CBS/Sony 信浓町录音室，交出纯器乐海滨企划《Seaside Lovers》。歌手退场之后，留在黑胶纹路里的正是这支东京录音室幕后班底最纯粹的签名。',
        ],
        stops: [
            {
                id: 'tin-pan-alley',
                note: '1973 · 细野晴臣、铃木茂、林立夫奠定日本录音室律动底座',
                commentary: '由细野晴臣（贝斯）、铃木茂（吉他）、林立夫（鼓）与松任谷正隆（键盘）组成的传奇录音室班底，1973 年围绕《Hosono House》与荒井由实《ひこうき雲》以 Caramel Mama 之名发轫，1974 年更名 Tin Pan Alley 并于 1975 年发表专辑《Caramel Mama》。他们首次在日本确立了美式“第一顺位录音室乐手”工作法，把乡村摇摆、放克切分与细腻歌谣伴奏熔为一炉。',
                keyTracks: [
                    { title: 'Choppers Boogie', note: '放克吉他与弹性贝斯交错的录音室律动标本' },
                    { title: 'ソバカスのある少女', note: '铃木茂词曲，轻盈优雅的早期都会流行雏形' },
                ],
            },
            {
                id: 'hayashi',
                note: '1979 · 林哲司把精致都会编曲打造成高辨识度流水线',
                commentary: '1973 年以个人专辑《Bruges》步入乐坛，1979 年借松原美纪《真夜中のドア》一举奠定东京都会作曲／编曲大师地位。林哲司深谙用 IIm7 浮游起音、二级属和弦与副歌下行半音线为日语歌谣注入洋乐摩登质感，从竹内玛莉亚《September》、杏里《悲しみがとまらない》、国分友里惠《Relief 72 Hours》到杉山清贵 & Omega Tribe 全套海岸金曲，无一不烙印着他的严密和声。',
                keyTracks: [
                    { title: '真夜中のドア〜Stay With Me', note: '松原美纪，1979，林哲司作曲编曲的都市和声教科书' },
                    { title: 'Summer Suspicion', note: '杉山清贵 & Omega Tribe，1983，海岸 AOR 与歌谣副歌的完美嫁接' },
                ],
            },
            {
                id: 'masaaki-omura',
                note: '1982 · 大村雅朗为松田圣子、松原美纪打造透明流行声场',
                commentary: '1951 年生于福冈、1997 年英年早逝的编曲奇才，1978 年凭八神纯子《みずいろの雨》锋芒毕露。大村雅朗擅长将清爽透明的合成器音色、宽阔弦乐铜管与紧致流行骨架结合，缔造辨识度极高的“大村之声”——无论是松原美纪《ニートな午後3時》、佐野元春《SOMEDAY》、渡边美里《My Revolution》，还是他与松田圣子长达十余年的黄金搭档，都令 80 年代主流流行焕发出高保真光泽。',
                keyTracks: [
                    { title: 'SWEET MEMORIES', note: '松田圣子，1983，大村雅朗一手包办作曲与爵士蓝调风编曲的跨时代经典' },
                    { title: 'ニートな午後3時', note: '松原美纪，1981，利落铜管与透明节奏构筑的午后都市名曲' },
                ],
            },
            {
                id: 'pineapple',
                note: '1982 · 松本隆×吴田轻穗×大村雅朗×松任谷正隆攻占主流巅峰',
                commentary: '1982 年 5 月 21 日由 CBS/Sony 推出的松田圣子第五张录音室专辑，是东京顶尖新音乐幕后班底全面攻占国民偶像唱片的标志性节点。松本隆执笔全碟十首歌词，松任谷由实化名“吴田轻穗”贡献《赤いスイートピー》《渚のバルコニー》与《レモネードの夏》，来生孝夫、原田真二与财津和夫分谱佳作；大村雅朗更包揽半数曲目编曲，携松任谷正隆等名家将偶像大碟推至概念盘高度。',
                keyTracks: [
                    { title: '赤いスイートピー', note: '松本隆词／吴田轻穗曲／松任谷正隆编，国民级透明抒情杰作' },
                    { title: 'パイナップル・アイランド / SUNSET BEACH', note: '大村雅朗编曲，将热带度假声景与精致流行结构无缝缝合' },
                ],
            },
            {
                id: 'hiroshi-sato',
                note: '1982 · 佐藤博把电钢琴、合成器与鼓机融成通透质感',
                commentary: '早年活跃于京都蓝调摇滚圈，1976 年推出首张个人专辑《Super Market》并深度融入细野晴臣、铃木茂与吉田美奈子的东京录音网络。1979 至 1982 年移居洛杉矶期间，佐藤博近距离吸收了西海岸融合爵士与可编程乐器浪潮，归国后成为将 Fender Rhodes 电钢琴、模拟合成器与鼓机融成通透“空气感”的先驱键盘大师，深刻改写了八十年代日本都会流行的音色质地。',
                keyTracks: [
                    { title: 'Say Goodbye', note: '1982，山下达郎跨刀电吉他，电钢琴与鼓机轻盈呼吸的典范' },
                    { title: 'オリエント / カリンバナイト', note: '1979，呈现其由爵士融合跨向都会电子美学的早期关键一步' },
                ],
            },
            {
                id: 'awakening',
                note: '1982 · 超前时代十年的数字鼓机与温暖合成器范本',
                commentary: '1982 年 6 月 21 日由 Alfa Records 发行、署名“Hiroshi Sato Featuring Wendy Matthews”，录于芝浦 Alfa Studio A。佐藤博说服厂牌重金购入尖端器材，几乎独力操作 Linn LM-1 数字鼓机、Prophet-5 与 Roland Jupiter-8 叠奏、SCI Pro-One 合成贝斯及 Roland VP-330 声码器，搭配 Wendy Matthews 澄澈嗓音与山下达郎客座吉他，交出科技感与温暖度均超前十年的经典。',
                keyTracks: [
                    { title: 'Say Goodbye', note: 'Linn LM-1 精密律动、电钢琴和声与山下达郎干脆吉他的巅峰合奏' },
                    { title: "Blue and Moody Music (Wendy's Version)", note: '融合声码器质感与轻盈午夜蓝调气息' },
                ],
            },
            {
                id: 'seaside-lovers',
                note: '1983 · 井上鉴、松任谷正隆、佐藤博三键盘手纯器乐海滨企划',
                commentary: '1983 年 5 月 21 日由 CBS/Sony 作为“Sound Image”概念系列推出的纯器乐名盘，同年 4 月录于 CBS/Sony 信浓町录音室。企划罕见地请出井上鉴、松任谷正隆与佐藤博三位东京幕后巨头键盘手，每人各写三曲、各自展现拿手的录音室音色魔法——在没有任何主唱歌词的纯粹器乐画面里，最直观地拆解出东京录音室如何织造波光粼粼的海滨记忆。',
                keyTracks: [
                    { title: 'Lovers Paradise', note: '松任谷正隆作曲，华丽明朗的海滨开篇' },
                    { title: 'Melting Blue / Sun Bathing', note: '井上鉴与佐藤博各自示范声场织体，后者入选《Pacific Breeze》第一辑' },
                ],
            },
        ],
    },
    {
        id: 'neon-boogie-nights',
        index: '04',
        era: '1976–1986 · ROPPONGI / AOYAMA',
        readingTime: '约 5 分钟阅读',
        title: '霓虹午夜与舞池律动',
        subtitle: '夜间派深潜 · 8 张 · 灵魂、AOR、布吉与冷感合成器',
        summary: '当棕榈树、蓝天与敞篷跑车退出画面，八十年代东京真正令人沉醉的另一半声响浮现了——那是六本木迪斯科舞池里紧绷的击弦贝斯、凌晨两点首都高速上的电钢琴，以及冷艳合成器勾勒出的成人独白。',
        tags: ['Post-Disco 与 Boogie', '六本木午夜舞池', '击弦贝斯与电钢琴', '冷感合成器美学'],
        pullQuote: '真正让八十年代东京永不过时的，不是明信片上的正午海滩，而是午夜两点后从电钢琴、击弦贝斯与合成器缝隙里渗出的克制孤独。',
        essay: [
            '在流行文化的浅层记忆里，City Pop 常常被简化成永井博画中永恒的正午蓝天与海滨度假，但只要翻开 1976 至 1986 年间的东京黑胶档案，便会发现另一条截然不同、甚至更具深度的暗夜脉络。这条脉络的源头，是七十年代中期日本乐手对美式黑人灵魂乐、R&B 与 Steely Dan 式西海岸 AOR 的痴迷消化：早在 1976 年，吉田美奈子便在芝浦 Studio A 以《Flapper》亮出惊人的福音灵魂乐爆发力；五年后，松下诚历时五个月在 Nichion Studio 精雕出《First Light》，用柔滑的 Les Paul 吉他、Fender Rhodes 与 OB-X 合成器，证明东京录音室已能做出媲美洛杉矶顶尖 AOR 宗师的室内暮色声场。',
            '1982 年前后，随着泡沫经济前夜的都市夜生活急剧膨胀，六本木的迪斯科舞厅、青山与西麻布的深夜酒吧、以及通宵车流不息的首都高速，为音乐人提供了全新的写作场景。滨田金吾在 Alfa Moon 录制的《Midnight Cruisin\'》与间宫贵子在 KRS Studio 留下的孤本大碟《Love Trip》，共同定格了东京午夜优雅微醺的一面——萨克斯在湿润混响中盘旋，管乐齐奏克制而华丽，贝斯线如夜间车灯般顺滑推进。',
            '与此同时，合成器硬件革命（Prophet-5、Jupiter-8、Yamaha DX7 与 Linn 鼓机）正将后迪斯科舞曲推向更锋利、更摩登的“Boogie”纪元。1983 年，亚兰知子在《浮遊空間》里携手西村昌敏与未来 FENCE OF DEFENSE 班底，以程序化舞曲节拍与延迟键盘制造出极具未来疏离感的冷峻夜景；1984 年，角松敏生用《After 5 Clash》高调宣告东京上班族五点之后的舞池解放，将青木智仁的击弦贝斯与高密度铜管推至音场正中。',
            '至 1986 年，这股夜间暗流既在独立都会舞曲端抵达极致的性感张力，也彻底渗透进主流歌谣的腹地。秋元薰在《Cologne》中借武部聡志的紧致编配与松本晃彦的弹跳低频，用一首《Dress Down》把贴耳低吟与俱乐部律动融至化境；同年底，顶级歌姬中森明菜干脆舍弃所有打榜单曲，推出全概念专辑《CRIMSON》，将竹内玛莉亚与小林明子笔下二十岁出头都市女性的寂寞独白，封存在椎名和夫与鹭巢诗郎深邃克制的编曲里。剥掉热带滤镜，这八张唱片呈现的才是八十年代东京最真实、也最令人上瘾的午夜脉搏。',
        ],
        stops: [
            {
                id: 'flapper',
                note: '1976 · 吉田美奈子的灵魂乐爆发力与城市夜晚',
                commentary: '1976 年 3 月 25 日由 RCA 发行、村井邦彦制作、录于东京芝浦 Studio A，是日本都会灵魂乐女声的奠基之作。细野晴臣、铃木茂、林立夫、村上“Ponta”秀一、矢野显子与负责和声管弦编排的山下达郎组成全明星阵容；大泷咏一的梦幻情歌与吉田本人极具张力的灵魂乐唱段交错推进，提前预演了此后十年东京夜色女声的声乐高度。',
                keyTracks: [
                    { title: '愛は彼方', note: '吉田美奈子词曲、山下达郎和声编排，灵魂乐爆发力尽显的开场杰作' },
                    { title: '夢で逢えたら', note: '大泷咏一词曲、山下达郎与 Bannai Tarao 编曲，层叠和声托起永恒梦境' },
                ],
            },
            {
                id: 'first-light',
                note: '1981 · 松下诚媲美西海岸宗师的精致 AOR 吉他与电钢琴',
                commentary: '1981 年 9 月 21 日发行于 Air Records，1980 年末至 1981 年 5 月间在东京 Nichion Studio 耗时五个月打磨而成。松下诚一人包办主唱、和声与 Les Paul／Stratocaster 吉他，携手信田かずお、山田秀俊（Fender Rhodes／Prophet-5）、富樫春生（OB-X）与柔音号名家数原晋，将西海岸 AOR 的丝滑和声、爵士和弦与贴耳独白雕琢出极致暮色深度。',
                keyTracks: [
                    { title: 'First Light', note: '开场即以精致吉他与和声建立媲美西海岸宗师的 AOR 空间感' },
                    { title: 'Love Was Really Gone / September Rain', note: '柔滑低音与冷色调暮夜氛围代表' },
                ],
            },
            {
                id: 'midnight-cruisin',
                note: '1982 · 滨田金吾《街のドルフィン》，东京夜间巡航名盘',
                commentary: '1982 年 10 月 21 日发行于 Alfa Moon，由滨田金吾亲自制作，仓田信雄操刀编曲与键盘，并请来松下诚（吉他）、佐藤博（键盘）与岛村英二（鼓）助阵。专辑仿佛为凌晨驶过东京湾畔高架路的汽车音响量身定做：绵密有弹性的贝斯线、温润萨克斯与滨田优雅略带微哑的男声，把深夜都市巡航的浪漫与克制平衡得恰到好处。',
                keyTracks: [
                    { title: '街のドルフィン', note: '数十年后因被美国制作人 Englewood 采样进《Crystal Dolphin》而红遍全球网络' },
                    { title: "Midnight Cruisin'", note: '点题之作，霓虹车窗外的丝滑夜间 AOR' },
                ],
            },
            {
                id: 'love-trip',
                note: '1982 · 间宫贵子唯一大碟，优雅微醺的都会夜晚',
                commentary: '1982 年 11 月 25 日由 Kitty Records 发行、录于东京 KRS Studio。从夜间派听觉谱系来看，它的迷人之处在于极高的乐手密度与举重若轻的酒廊气息：萨克斯手泽井原儿率 Bikkuri Horns 吹出华丽管乐，椎名和夫与松木恒秀双吉他细腻切分，鸣濑喜博、上原裕、井上鉴、难波弘之及东北新干线二人组和声共同托举起间宫贵子温润而略带疏离的微醺嗓音。',
                keyTracks: [
                    { title: 'Love Trip', note: '宽阔铜管与摇摆贝斯一秒开启午夜都市幻梦' },
                    { title: '真夜中のジョーク / Chinese Restaurant', note: '前者克制冷艳，后者以异域夜街想象增添诡谲浪漫色泽' },
                ],
            },
            {
                id: 'fuyukukan',
                note: '1983 · 亚兰知子《浮遊空間》的冷感合成器舞曲',
                commentary: '1983 年 5 月 28 日发行，长户大幸、西村昌敏与亚兰知子联合制作，西村昌敏独挑全碟编曲并邀来日后共组 FENCE OF DEFENSE 的吉他手北岛健二与鼓手山田亘入棚。在当时偏向暖调原声的都会流行中，它大胆以紧绷的程序化节拍、冷冽延迟键盘与锋利摇滚吉他劈出一条电子暗夜通道，冷酷、前卫却不失感性回响。',
                keyTracks: [
                    { title: 'Midnight Pretenders', note: '织田哲郎作曲，合成器波浪托起最经典的东京午夜慢板' },
                    { title: "Body to Body / I'm in Love", note: '锐利电吉他与紧促合成器舞步展现冷感后迪斯科张力' },
                ],
            },
            {
                id: 'after-5-clash',
                note: '1984 · 角松敏生确立下班五点后东京夜生活的经典宣言',
                commentary: '如果说夜间派需要一份最响亮的舞池宣言，1984 年 4 月 21 日问世的《After 5 Clash》当之无愧。角松敏生彻底剥去海滨滤镜，用青木智仁高频弹跳的击弦贝斯、江口信夫利落的军鼓、Jake H. Concepcion 锐利萨克斯与密集铜管齐奏，将八十年代东京下班后的俱乐部狂欢、午夜航站楼与都市男女的推拉试探，凝练成极具肌肉感的日式 Boogie 范本。',
                keyTracks: [
                    { title: 'Step into the Light ~ After 5 Crash', note: '无缝衔接的序曲与强拍布吉舞曲，瞬间点燃午夜舞池' },
                    { title: 'Airport Lady', note: '利落吉他切分与华丽和声交织的都市高速名曲' },
                ],
            },
            {
                id: 'cologne',
                note: '1986 · 秋元薰《Dress Down》的暗夜舞池律动巅峰',
                commentary: '1986 年 3 月 21 日由 Victor 旗下 Invitation 厂牌发行，整张专辑的歌词悉数出自秋元薰本人之手，武部聡志担纲共同制作与核心编曲，吉他兼键盘名家鸟山雄司亦跨刀献艺。在八十年代中后期步入更精炼的电子律动阶段后，秋元薰凭借贴近麦克风的呼吸停顿与冷艳咬字，配合松本晃彦谱写的弹性贝斯循环，缔造了暗夜舞池最勾人的性感低频。',
                keyTracks: [
                    { title: 'Dress Down', note: '秋元薰词／松本晃彦曲／武部聡志编，入选《Tokyo Nights》并席卷欧美 Spotify' },
                    { title: 'わがままなハイヒール', note: '合成器与利落节奏映衬出冷傲都会女性姿态' },
                ],
            },
            {
                id: 'crimson',
                note: '1986 · 竹内玛莉亚操刀，中森明菜的午夜都会巅峰',
                commentary: '1986 年 12 月 24 日发行的第十张录音室专辑，罕见地未收录任何先行单曲，以“二十岁出头都市女性的私小说”为统一概念，由竹内玛莉亚与小林明子各执五曲，分别交由椎名和夫与鹭巢诗郎编曲。明菜压低声线、以近乎耳语的气声穿过深邃内省的夜间编配，让这张主流歌姬概念盘成为八十年代东京午夜女声最浓郁深沉的一座高峰。',
                keyTracks: [
                    { title: 'OH NO, OH YES!', note: '竹内玛莉亚词曲、椎名和夫编曲，勾勒都会孤身女性深夜心事的极致名篇' },
                    { title: '駅', note: '原版气声演绎冷冽幽微，与竹内玛莉亚 1987 年自翻唱版形成绝妙双璧' },
                ],
            },
        ],
    },
    {
        id: 'vinyl-to-algorithm',
        index: '05',
        era: '1984–2024 · TOKYO / HONG KONG / GLOBAL',
        readingTime: '约 5 分钟阅读',
        title: '从黑胶到算法回流',
        subtitle: '跨世纪再发现 · 7 站 · 从香港翻唱、YouTube 算法到全球厂牌复刻',
        summary: '一首当年只卖到 Oricon 第 86 位的 12 英寸单曲，如何穿过 1987 年的香港歌坛、2017 年的 YouTube 推荐栏、2020 年的 TikTok 病毒挑战与 2024 年的涩谷系沉船重捞，改写了全球年轻人对日本流行音乐的认知地图？',
        tags: ['YouTube 推荐算法', '海外复古厂牌策展', '跨语境翻唱与采样', '长尾目录再发现'],
        pullQuote: '当一首 1985 年仅列第 86 位的黑胶单曲与一张 1996 年的绝版涩谷系 CD，相继被算法重新送回全球听众耳中，City Pop 早已不再是怀旧标本，而是永不停歇的跨世纪发现史。',
        essay: [
            '八十年代的东京唱片工业从未料到，这些原本只面向日本本土市场的模拟黑胶，会在近四十年后掀起一场横跨北美、欧洲、东南亚与拉丁美洲的全球回流浪潮。其实，跨地域的涟漪早在黑胶时代便已埋下伏笔：1987 年，就在《Variety》问世三年后，香港天后梅艳芳于华星大碟《烈焰红唇》中翻唱《Plastic Love》为粤语版《寻爱》（陈少琪填词、赵增熹编曲），率先在亚洲另一座不夜城完成了都会声景的跨语种转译。然而，让这批老录音真正突破东亚圈层、在互联网世代蔚然成潮的，则是 2010 年代蒸汽波（Vaporwave）与未来放克（Future Funk）社群对昭和旧唱片的疯狂挖掘与循环采样。',
            '历史性的爆点发生在 2017 年 7 月 5 日。名为“Plastic Lover”的 YouTube 账号上传了一支约 8 分钟的《Plastic Love》加长混音版，封面选用美国摄影师 Alan Levenson 为竹内玛莉亚 1980 年单曲《Sweetest Music》拍摄的黑白微笑肖像。在 YouTube 推荐算法的神秘推送下，这支非官方视频如同数字时代的都市传说，频繁闯入全球数千万陌生用户的首页侧栏，播放量突破 2400 万次；即便 2019 年一度因摄影版权争议短暂下架，和解恢复后这张传奇肖像反倒被华纳官方正式采纳为 2021 年 12 英寸单曲再版封面，一举将其送回 Oricon 周榜第 5 位。',
            '算法点起野火之后，专业独立厂牌与跨国社交平台迅速将浪潮推向纵深。2019 年 5 月 3 日，西雅图复古再版名厂 Light in the Attic 推出《Pacific Breeze: Japanese City Pop, AOR & Boogie 1976–1986》（LITA 163），由 Andy Cabic、Zach Cowie、dublab 创办人 Mark "Frosty" McNeill、Matt Sullivan 与日籍统筹 Yosuke Kitazawa 联合策展并邀永井博绘制封套；就像这批海外选集的整体趋势一样，超过七成曲目刻意绕开最通俗的头部金曲，把惣领智子、阿川泰子、大贯妙子与佐藤博等“长尾宝藏”系统性引入欧美唱片行。2020 年底，印尼歌手 Rainych 与日本乐队 evening cinema 原田夏树合作翻唱《真夜中のドア〜Stay With Me》，叠加 TikTok 温情挑战，将松原美纪 1979 年原版送至 Spotify 全球热传榜连续 18 天冠军，倒逼日本老牌厂牌全面拥抱全球流媒体与黑胶再版。',
            '到了 2022 至 2024 年，这场跨世纪再发现完成了从亚文化狂欢到主流文化与谱系深挖的双重跃升。2022 年初，加拿大巨星 The Weeknd 携手 Oneohtrix Point Never 等制作人，在《Dawn FM》的《Out of Time》里直接采样亚兰知子 1983 年的《Midnight Pretenders》，将 80 年代东京冷感合成器送进全球主流排行榜；而在 2024 年夏天，YouTube 算法再度发威，把沉寂近三十年的 1996 年涩谷系三人组 Satellite Lovers 绝版迷你专辑《Sons of 1973》推成北美乐迷口中的“涩谷系版《Plastic Love》”，直接促成索尼音乐火速推出黑胶复刻与全球流媒体上架。从模拟黑胶到光纤算法，东京的城市声音终于跨越国界与世纪，完成了最意想不到的二次生命。',
        ],
        stops: [
            {
                id: 'variety',
                note: '1984 · 最初并非主打单曲的《Plastic Love》',
                commentary: '一切算法奇迹的物理源头。1984 年 4 月 25 日发行时，《Plastic Love》只是《Variety》A 面第二曲而非先行主打；哪怕 1985 年 3 月 25 日被抽作 12 英寸俱乐部单曲发行，也仅在 Oricon 榜单止步第 86 位。然而山下达郎在银座 Onkio Haus 携伊藤广规（贝斯）与青山纯（鼓）打磨出的清澈律动与克制舞池感，为它埋下了三十三年后引爆全球的耐听基因。',
                keyTracks: [
                    { title: 'Plastic Love', note: '专辑版 4 分 51 秒与 1985 年 12 英寸 Extended Club Mix 共同奠定传奇' },
                    { title: 'Broken Heart', note: '同样体现山下达郎精雕细琢的都会编配功力' },
                ],
            },
            {
                id: 'xin-ai-1987',
                note: '1987 · 梅艳芳粤语翻唱《寻爱》，最早的华语转译现场',
                commentary: '早在 YouTube 诞生近二十年前，1987 年 12 月发行于梅艳芳《烈焰红唇》大碟的《寻爱》，便记录下《Plastic Love》最早且最耀眼的跨地域回声。由陈少琪填词、赵增熹编曲（梅艳芳 1991 年另于《亲密爱人》灌录国语版《找爱的人》），粤语版保留了原曲华丽冷艳的舞池骨架并注入八十年代香港摩登声色；2024 年香港制作人 Xiaolin 甚至回溯此版重录，串联起港日两地都会记忆。',
                keyTracks: [
                    { title: '寻爱', note: '梅艳芳，1987，粤语翻唱《Plastic Love》的经典现场' },
                    { title: '找爱的人', note: '梅艳芳，1991，国语版延伸转译' },
                ],
            },
            {
                id: 'plastic-love-youtube-2017',
                note: '2017 · YouTube 推荐算法引爆全球 City Pop 回流',
                commentary: '2017 年 7 月 5 日，频道“Plastic Lover”上传 8 分钟加长混音版《Plastic Love》，搭配摄影师 Alan Levenson 1980 年为《Sweetest Music》拍摄的竹内玛莉亚黑白肖像。凭借极具魔力的缩略图与 YouTube 推荐算法的裂变扩散，视频斩获逾 2400 万次点击，虽历经 2019 年版权风波与和解，却最终促成华纳于 2021 年推出官方 12 英寸再版（正以该照作封套）并飙升至 Oricon 单曲第 5 位。',
                keyTracks: [
                    { title: 'Plastic Love (Extended Club Mix)', note: '算法推送核心版本，2021 年黑胶再版阔别 36 年重返 Oricon 前五' },
                ],
            },
            {
                id: 'pacific-breeze-1',
                note: '2019 · Light in the Attic 选集系统梳理 1976–86 长尾录音',
                commentary: '2019 年 5 月 3 日由西雅图名厂 Light in the Attic 发行（LITA 163），Andy Cabic、Zach Cowie、Mark "Frosty" McNeill、Matt Sullivan 与 Yosuke Kitazawa 共同编选，永井博绘制封套、Dave Cooley 重制母带。它没有堆砌唾手可得的榜单金曲，而是系统梳理 1976–1986 年间 16 首跨越 City Pop、AOR 与 Boogie 的长尾佳作，正式将这场网络狂热沉淀为国际黑胶收藏与音乐史论述。',
                keyTracks: [
                    { title: 'くすりをたくさん / Midnight Driver', note: '大贯妙子与吉田美奈子呈现 70 年代末东京律动根基' },
                    { title: 'Say Goodbye / L.A. Night', note: '佐藤博与阿川泰子将键盘电子与爵士舞曲推向海外唱片店' },
                ],
            },
            {
                id: 'stay-with-me-spotify-2020',
                note: '2020 · 松原美纪《真夜中のドア》登顶 Spotify 全球热传榜',
                commentary: '2020 年 10 月，印尼 YouTuber Rainych 携手日本乐队 evening cinema 原田夏树重编翻唱松原美纪 1979 年出道曲，叠加 TikTok 上“给日本妈妈播放老歌”的温情挑战，瞬间引爆全球流媒体收听潮。原曲于年底连续 18 天蝉联 Spotify Global Viral 50 冠军，促使原厂牌 Pony Canyon 迅速响应数字时代，相继推出官方歌词影像、黑胶复刻与 Night Tempo 官方再编版。',
                keyTracks: [
                    { title: '真夜中のドア〜Stay With Me (1979)', note: '原版单曲四十年后全球数字爆发，连续 18 天登顶 Spotify 全球热传榜' },
                    { title: 'Mayonaka no Door / Stay With Me (Rainych)', note: '2020 跨国翻唱催化节点' },
                ],
            },
            {
                id: 'weeknd-out-of-time',
                note: '2022 · The Weeknd 采样《Midnight Pretenders》打入全球主流',
                commentary: '2022 年 1 月 7 日，加拿大流行巨星 The Weeknd 在专辑《Dawn FM》中携手实验电子音乐人 Oneohtrix Point Never（Daniel Lopatin）、Max Martin 与 Oscar Holter 打造单曲《Out of Time》，以亚兰知子 1983 年《浮遊空間》收录曲《Midnight Pretenders》为核心采样基底，并正式将亚兰知子与织田哲郎列入词曲署名，直接带动《浮遊空間》在全球多轮黑胶再版断货。',
                keyTracks: [
                    { title: 'Out of Time', note: 'The Weeknd，2022，将 1983 年东京冷感合成器化作全球主流 R&B 热单' },
                    { title: 'Midnight Pretenders', note: '亚兰知子，1983 原曲对照聆听' },
                ],
            },
            {
                id: 'sons-of-1973-youtube-2024',
                note: '2024 · Satellite Lovers《Sons of 1973》上演“涩谷系版算法翻红”',
                commentary: '2024 年夏天，一张沉寂近三十年的 1996 年绝版迷你专辑——涩谷系三人组 Satellite Lovers（池内美加、铃木洋之、中野丰）于 Oo Records 发行的《Sons of 1973》——因 YouTube 算法推送在北美乐迷圈收获数百万播放，被冠以“涩谷系版《Plastic Love》”。原版 CD 二手价暴涨，直接促成索尼音乐 Great Tracks 于 2024 年底起推出限量黑胶与 2025 年全球流媒体及 Blu-spec CD2 复刻。',
                keyTracks: [
                    { title: '外はいい天気', note: '温柔翻唱 Happy End 1973 年名曲，直连日本都市流行前史' },
                    { title: 'Best Friend', note: '村田阳一担纲编曲，展现 90 年代涩谷系 Free Soul 的轻盈铜管与原声律动' },
                ],
            },
        ],
    },
];

const shortKind: Record<AtlasNode['kind'], string> = {
    album: '专辑',
    artist: '音乐人 / 幕后',
    genre: '流派',
    event: '传播事件',
};

export function resolveTrailStops(trail: ListeningTrail, db: Map<string, AtlasNode>) {
    return trail.stops.filter(stop => db.has(stop.id));
}

function resolveStopCover(
    node: AtlasNode,
    edges: Edge[],
    db: Map<string, AtlasNode>,
    albumArt: Map<string, AlbumCover>
): { cover?: AlbumCover; caption: string } {
    if (node.kind === 'album') {
        return { cover: albumArt.get(node.id), caption: displayTitle(node) };
    }
    const direct = edges.find(e =>
        (e.from === node.id && db.get(e.to)?.kind === 'album' && albumArt.has(e.to)) ||
        (e.to === node.id && db.get(e.from)?.kind === 'album' && albumArt.has(e.from))
    );
    if (direct) {
        const albumId = direct.from === node.id ? direct.to : direct.from;
        const album = db.get(albumId)!;
        return { cover: albumArt.get(albumId), caption: displayTitle(album) };
    }
    for (const e of edges) {
        const linkedId = e.from === node.id ? e.to : e.to === node.id ? e.from : '';
        if (!linkedId) continue;
        const via = edges.find(r => r.role === 'artist' && r.from === linkedId && albumArt.has(r.to));
        if (via && db.has(via.to)) {
            return { cover: albumArt.get(via.to), caption: displayTitle(db.get(via.to)!) };
        }
    }
    return { caption: displayTitle(node) };
}

function trailCoverStrip(
    trail: ListeningTrail,
    db: Map<string, AtlasNode>,
    albumArt: Map<string, AlbumCover>,
    edges: Edge[],
    limit = 4
) {
    const seen = new Set<string>();
    const items: Array<{ image: string; alt: string }> = [];
    for (const stop of resolveTrailStops(trail, db)) {
        const node = db.get(stop.id)!;
        const resolved = resolveStopCover(node, edges, db, albumArt);
        if (resolved.cover && !seen.has(resolved.cover.image)) {
            seen.add(resolved.cover.image);
            items.push({ image: resolved.cover.image, alt: '《' + resolved.caption + '》专辑封面' });
            if (items.length >= limit) break;
        }
    }
    return items;
}

function mainArtistFor(node: AtlasNode, edges: Edge[], db: Map<string, AtlasNode>) {
    if (node.kind !== 'album') return '';
    const edge = edges.find(e => e.role === 'artist' && e.to === node.id);
    return edge ? (db.get(edge.from)?.zh ?? '') : '';
}

export function renderStoriesHome(
    db: Map<string, AtlasNode>,
    albumArt: Map<string, AlbumCover>,
    edges: Edge[]
) {
    const [lead, ...rest] = listeningTrails;
    const leadStops = resolveTrailStops(lead, db);
    const leadCovers = trailCoverStrip(lead, db, albumArt, edges, 4);
    const leadPreview = leadStops.slice(0, 4).map(st => displayTitle(db.get(st.id)!)).join(' · ');

    const leadMarkup =
        '<article class="storyLead">' +
            '<div class="storyLeadVisual" aria-hidden="true">' +
                '<div class="storyCollage">' +
                    leadCovers.map((c, i) =>
                        '<figure class="collagePlate plate-' + (i + 1) + '"><img src="' + html(c.image) + '" alt="' + html(c.alt) + '" loading="eager" decoding="async"></figure>'
                    ).join('') +
                '</div>' +
            '</div>' +
            '<div class="storyLeadBody">' +
                '<p class="storyKicker">COVER FEATURE · ISSUE ' + lead.index + ' · ' + html(lead.era) + '</p>' +
                '<h3>' + html(lead.title) + '</h3>' +
                '<p class="storySubtitle">' + html(lead.subtitle) + ' · ' + html(lead.readingTime) + '</p>' +
                '<p class="storyLeadSummary">' + html(lead.summary) + '</p>' +
                '<ul class="storyTags" aria-label="专题关键词">' +
                    lead.tags.map(tag => '<li>' + html(tag) + '</li>').join('') +
                '</ul>' +
                '<p class="storyPreviewList">' + html(leadPreview) + ' …</p>' +
                '<button type="button" class="storyOpenBtn" data-open-story="' + html(lead.id) + '">阅读专题全文与 ' + leadStops.length + ' 站导听 →</button>' +
            '</div>' +
        '</article>';

    const gridMarkup = '<div class="storyGrid">' + rest.map(trail => {
        const stops = resolveTrailStops(trail, db);
        const covers = trailCoverStrip(trail, db, albumArt, edges, 4);
        const strip = covers.map(c =>
            '<figure class="storyThumb"><img src="' + html(c.image) + '" alt="' + html(c.alt) + '" loading="lazy" decoding="async"></figure>'
        ).join('');
        return '<article class="storyCard">' +
            '<div class="storyStrip" style="--strip-cols:' + Math.max(1, covers.length) + '" aria-hidden="true">' + strip + '</div>' +
            '<div class="storyCardBody">' +
                '<p class="storyCardMeta"><span class="storyIndex">ISSUE ' + trail.index + '</span><span>' + html(trail.era) + '</span><span>' + stops.length + ' 站 · ' + html(trail.readingTime) + '</span></p>' +
                '<h3>' + html(trail.title) + '</h3>' +
                '<p class="storyCardDeck">' + html(trail.summary) + '</p>' +
                '<ul class="storyTags storyTags--compact" aria-label="专题关键词">' +
                    trail.tags.slice(0, 3).map(tag => '<li>' + html(tag) + '</li>').join('') +
                '</ul>' +
                '<button type="button" class="storyCardTrigger" data-open-story="' + html(trail.id) + '">阅读杂志专题 →</button>' +
            '</div>' +
        '</article>';
    }).join('') + '</div>';

    return '<div class="storiesHome">' + leadMarkup + gridMarkup + '</div>';
}

export function renderStoryReader(
    trailId: string,
    activeStopId: string,
    db: Map<string, AtlasNode>,
    albumArt: Map<string, AlbumCover>,
    edges: Edge[]
) {
    const trail = listeningTrails.find(t => t.id === trailId) ?? listeningTrails[0];
    const stops = resolveTrailStops(trail, db);
    const foundIdx = stops.findIndex(st => st.id === activeStopId);
    const activeIdx = foundIdx >= 0 ? foundIdx : 0;
    const activeStop = stops[activeIdx];
    const activeNode = db.get(activeStop.id)!;
    const activeTitle = displayTitle(activeNode);
    const activeLang = activeNode.kind === 'album' ? (isJapaneseTitledAlbum(activeNode) ? 'ja' : 'en') : 'zh';
    const activeArtist = mainArtistFor(activeNode, edges, db);
    const activeArt = resolveStopCover(activeNode, edges, db, albumArt);

    const media = activeArt.cover
        ? '<div class="storySpotlightMedia">' +
              '<figure class="storySpotlightArtwork">' +
                  '<img class="storySpotlightCover" src="' + html(activeArt.cover.image) + '" alt="《' + html(activeArt.caption) + '》专辑封面">' +
              '</figure>' +
          '</div>'
        : '<div class="storySpotlightMedia storySpotlightMedia--text"><span class="storyYearPlate">' + activeNode.year + '</span></div>';

    const keyTracksMarkup = activeStop.keyTracks.length
        ? '<div class="storyKeyTracks"><h5>代表曲目 · KEY TRACKS</h5><ul>' +
              activeStop.keyTracks.map(track =>
                  '<li><strong>《' + html(track.title) + '》</strong><span>' + html(track.note) + '</span></li>'
              ).join('') +
          '</ul></div>'
        : '';

    const sequence = stops.map((stop, idx) => {
        const node = db.get(stop.id)!;
        const title = displayTitle(node);
        const titleLang = node.kind === 'album' ? (isJapaneseTitledAlbum(node) ? 'ja' : 'en') : 'zh';
        const art = resolveStopCover(node, edges, db, albumArt);
        const current = idx === activeIdx;
        const thumb = art.cover
            ? '<img src="' + html(art.cover.image) + '" alt="" loading="lazy" decoding="async">'
            : '<span class="storySeqFallback" aria-hidden="true">' + String(idx + 1).padStart(2, '0') + '</span>';
        return '<button type="button" class="storyStopCard" data-story-stop="' + html(stop.id) + '" aria-current="' + (current ? 'step' : 'false') + '">' +
            '<span class="storySeqThumb">' + thumb + '</span>' +
            '<span class="storySeqText">' +
                '<span class="storySeqTop"><span class="stopNum">' + String(idx + 1).padStart(2, '0') + '</span><time>' + node.year + '</time></span>' +
                '<strong lang="' + titleLang + '">' + html(title) + '</strong>' +
                '<small>' + html(stop.note) + '</small>' +
            '</span>' +
        '</button>';
    }).join('');

    const otherStories = listeningTrails.filter(t => t.id !== trail.id).map(other =>
        '<button type="button" class="storySwitchLink" data-open-story="' + html(other.id) + '"><span>' + other.index + '</span>' + html(other.title) + '</button>'
    ).join('');

    const essayMarkup =
        '<section class="storyArticle" aria-label="专题导读长文">' +
            '<div class="storyEssay">' +
                trail.essay.map(p => '<p>' + html(p) + '</p>').join('') +
            '</div>' +
            '<aside class="storyAside">' +
                '<blockquote class="storyPullQuote">「' + html(trail.pullQuote) + '」</blockquote>' +
                '<dl class="storyDossier">' +
                    '<div><dt>年代与现场</dt><dd>' + html(trail.era) + '</dd></div>' +
                    '<div><dt>导听篇幅</dt><dd>' + stops.length + ' 张／站 · ' + html(trail.readingTime) + '</dd></div>' +
                    '<div><dt>核心坐标</dt><dd>' + html(trail.tags.join(' ／ ')) + '</dd></div>' +
                '</dl>' +
            '</aside>' +
        '</section>';

    return '<div class="storyReader">' +
        '<header class="storyReaderHead">' +
            '<div class="storyReaderBar">' +
                '<button type="button" class="storyBackBtn" data-story-back>← 返回全部专题策划</button>' +
                '<span class="storyReaderCount">FEATURE ISSUE ' + trail.index + ' · ' + html(trail.era) + ' · ' + html(trail.readingTime) + '</span>' +
            '</div>' +
            '<h3>' + html(trail.title) + '</h3>' +
            '<p class="storyReaderSubtitle">' + html(trail.subtitle) + '</p>' +
            '<p class="storyReaderSummary">' + html(trail.summary) + '</p>' +
            '<ul class="storyTags" aria-label="专题关键词">' +
                trail.tags.map(tag => '<li>' + html(tag) + '</li>').join('') +
            '</ul>' +
        '</header>' +
        essayMarkup +
        '<section class="storyListeningHeader">' +
            '<p class="storySeqHeading">LISTENING SEQUENCE · 专题导听唱片（' + (activeIdx + 1) + ' / ' + stops.length + '）</p>' +
        '</section>' +
        '<section class="storySpotlight" aria-label="当前导听站点">' +
            media +
            '<div class="storySpotlightBody">' +
                '<p class="storyStopKicker">STOP ' + String(activeIdx + 1).padStart(2, '0') + ' / ' + String(stops.length).padStart(2, '0') + ' · ' + shortKind[activeNode.kind] + ' · ' + activeNode.year + '</p>' +
                '<h4 lang="' + activeLang + '">' + html(activeTitle) + '</h4>' +
                (activeArtist ? '<p class="storyStopArtist">' + html(activeArtist) + '</p>' : '') +
                '<p class="storyStopNote">' + html(activeStop.note) + '</p>' +
                '<p class="storyStopCommentary">' + html(activeStop.commentary) + '</p>' +
                keyTracksMarkup +
                '<div class="storySpotlightActions">' +
                    '<button type="button" class="storyActionPrimary" data-story-inspect="' + html(activeNode.id) + '">展开完整黑胶档案</button>' +
                    '<button type="button" class="storyActionGhost" data-story-atlas="' + html(activeNode.id) + '">在声音图谱中定位 ↗</button>' +
                '</div>' +
                '<div class="storyStepBar">' +
                    '<button type="button" data-story-step="prev"' + (activeIdx <= 0 ? ' disabled' : '') + '>← 上一站</button>' +
                    '<button type="button" data-story-step="next"' + (activeIdx >= stops.length - 1 ? ' disabled' : '') + '>下一站 →</button>' +
                '</div>' +
            '</div>' +
        '</section>' +
        '<section class="storySequenceSection" aria-label="路线曲目与站点顺序">' +
            '<h4 class="storySeqHeading">全部站点索引 · ' + stops.length + ' 站</h4>' +
            '<div class="storySequence" role="list">' + sequence + '</div>' +
        '</section>' +
        '<nav class="storyMore" aria-label="其他专题策划"><span>更多专题</span><div>' + otherStories + '</div></nav>' +
    '</div>';
}

// Legacy helper retained cleanly using canonical displayTitle for transitional compatibility.
export function renderTrailBar(activeTrailId: string, selectedId: string, db: Map<string, AtlasNode>) {
    const pills = listeningTrails.map(trail =>
        '<button type="button" class="trailPill" data-trail="' + html(trail.id) + '" aria-pressed="' + (trail.id === activeTrailId) + '">' +
        '<span class="trailIdx" aria-hidden="true">' + trail.index + '</span>' +
        '<strong>' + html(trail.title) + '</strong></button>'
    ).join('');

    const active = listeningTrails.find(t => t.id === activeTrailId);
    if (!active) {
        return '<div class="trailHead"><span class="trailLabel">专题路线</span><div class="trailPills" role="group" aria-label="专题听歌路线">' + pills + '</div></div>';
    }

    const stops = resolveTrailStops(active, db);
    const curIdx = stops.findIndex(stop => stop.id === selectedId);
    const activeStop = curIdx >= 0 ? stops[curIdx] : stops[0];
    const prevStop = curIdx > 0 ? stops[curIdx - 1] : undefined;
    const nextStop = curIdx >= 0 && curIdx < stops.length - 1 ? stops[curIdx + 1] : (curIdx < 0 ? stops[1] : undefined);

    const stopButtons = stops.map((stop, idx) => {
        const node = db.get(stop.id)!;
        const current = stop.id === selectedId;
        return '<button type="button" class="trailStop" data-trail-stop="' + html(stop.id) + '" aria-current="' + (current ? 'step' : 'false') + '">' +
            '<span class="stopNum">' + (idx + 1) + '</span>' + html(displayTitle(node)) + '</button>';
    }).join('');

    return '<div class="trailHead"><span class="trailLabel">专题路线</span><div class="trailPills" role="group" aria-label="专题听歌路线">' + pills + '</div>' +
        '<button type="button" class="trailClose" data-trail-close aria-label="收起专题路线">收起 ×</button></div>' +
        '<div class="trailBody">' +
        '<p class="trailSummary"><strong>' + html(active.subtitle) + '</strong> · ' + html(active.summary) + '</p>' +
        '<div class="trailStops" role="list" aria-label="' + html(active.title) + '站点">' + stopButtons + '</div>' +
        '<div class="trailFoot">' +
        '<p class="trailStopNote">' + (activeStop ? html(activeStop.note) : '') + '</p>' +
        '<div class="trailNav">' +
        '<button type="button" data-trail-step="prev"' + (prevStop ? '' : ' disabled') + '>← 上一站</button>' +
        '<button type="button" data-trail-step="next"' + (nextStop ? '' : ' disabled') + '>下一站 →</button>' +
        '</div></div></div>';
}
