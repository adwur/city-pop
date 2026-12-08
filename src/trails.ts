import type { AtlasNode, Edge } from './data/model';
import { editions } from './data/listening-index';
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

export interface EditorialFigureItem {
    artId: string;
    title: string;
    caption: string;
    shape?: 'landscape' | 'square' | 'wide';
}

export type StoryBlock =
    | { type: 'heading'; text: string }
    | { type: 'para'; index: number }
    | { type: 'quote' }
    | { type: 'plate'; ids: readonly string[] }
    | { type: 'figure'; items: ReadonlyArray<EditorialFigureItem> }
    | { type: 'edition'; catalog: string; note: string };

export interface ListeningTrail {
    id: string;
    index: string;
    era: string;
    title: string;
    subtitle: string;
    summary: string;
    leadCovers?: readonly [string, string];
    essay: ReadonlyArray<string>;
    pullQuote: string;
    stops: ReadonlyArray<TrailStop>;
    flow: ReadonlyArray<StoryBlock>;
}

export const listeningTrails: ReadonlyArray<ListeningTrail> = [
    {
        id: 'coast-to-midnight',
        index: '01',
        era: '1975—1984 · 东京／湘南',
        title: '两种底色：洋乐律动与都会歌谣',
        subtitle: '1975 至 1984 年的双重血统、车载声学与“昼夜”意象的由来',
        summary: '七八十年代的东京唱片行里并没有“City Pop”或“日间派／夜间派”分类架。真正撑起这十年声音版图的，是以欧美律动为母语的唱作人乐手圈，与深谙副歌记忆点的职业歌谣体制两股合流。',
        leadCovers: ['for-you', 'after-5-clash'],
        pullQuote: '“日间”与“夜间”是后世乐评提炼出的情景坐标；回到当年的录音棚，真正决定一张唱片质地的，是它偏向美式律动织体，还是日式歌谣旋律。',
        essay: [
            '1975 年春天，Sugar Babe 的首张专辑《Songs》在福生 45 Studio 与 CBS/Sony 六本木录音室完工时，日本乐坛还没有把这类作品统称为“City Pop”——当时更常用的说法是 New Music（新音乐）、AOR 或都会歌谣。从一开始，这批都会流行唱片就不是铁板一块，而是由两条血统汇流而成：一条源自 Happy End、Tin Pan Alley 与 Sugar Babe 的“洋乐直系”，由唱作人与乐手亲自掌控编曲，钻研美式灵魂乐、放克切分与西海岸软摇滚；另一条则植根于日本成熟的职业词曲作家体制，借最时髦的欧美合成器、击弦贝斯与爵士铜管，为流畅哀婉的日语歌谣旋律披上摩登外衣。',
            '这批作品之所以听来高频晶莹、低频紧致且中低频毫不浑浊，除了审美追求，也与当年的硬件革命密切相关。1979 年 7 月索尼推出初代便携卡带机 Walkman TPS-L2，听歌第一次成为电车与街头的私人空间；与此同时，私家车与先锋（Pioneer）、阿尔派（Alpine）等高端车载音响普及，汽车在高速路飞驰时的胎噪与风噪集中在浑浊中低频，录音师遂刻意收紧低音区、凸显清脆的十六分音符切分吉他与电钢琴。1981 年创刊的《FM STATION》常请铃木英人绘制封面，还随刊附赠可裁剪的彩色磁带贴纸，让年轻人贴在守着电台录下的空白磁带上，把声音与画面留在同一段记忆里。',
            '两股血统的交汇，在 1977 至 1983 年间交出了一批流传最广的唱片。大贯妙子《Sunshower》邀来纽约乐团 Stuff 鼓手与坂本龙一，搭出冷静克制的都会节奏；1980 年松原美纪的《Pocket Park》则由林哲司操刀，以美式灵魂乐配器托起极富日式歌谣张力的副歌。紧接着，山下达郎 1982 年的《For You》用一把棕色 Telecaster 切分吉他拉开干爽通透的声场，而杏里 1983 年的《Timely!!》干脆请角松敏生制作、林哲司写歌，把美式 Boogie 律动与催泪失恋歌谣焊进同一张冠军专辑。',
            '至于后来中文乐迷常说的“日间派”与“夜间派”，其实并非当年的官方流派划分，而是 2000 年代日本乐评回溯“度假海滩（リゾート）vs 都市楼群（ビル群）”二元意象、并经 2019 至 2020 年中文潮流媒体凝练出的本土叫法。创作上的情景转向确实有迹可循：1984 年角松敏生在第四张专辑《After 5 Clash》中主动告别早年海滩题材，将舞台切回“下班五点后”的六本木街头与俱乐部舞池。但同一位音乐人往往横跨两端——把“度假海滨”与“都市夜色”视作时代生活的一体两面，而非非此即彼的阵营，更能听懂这十年的全貌。',
        ],
        stops: [
            {
                id: 'songs',
                note: 'Niagara 厂牌开山编号（NAL-0001），洋乐律动直系在日语流行中的重要起点',
                commentary: '在硬摇滚与苦情民谣占主流的 1975 年春天，山下达郎与大贯妙子领衔的 Sugar Babe 显得格格不入。这张专辑辗转四间录音室录成，把美式软摇滚、灵魂乐切分节拍和清亮的多声部和声带进日常街巷题材。',
                keyTracks: [
                    { title: 'DOWN TOWN', note: '伊藤银次作词、山下达郎作曲，1980 年经 EPO 翻唱后广为人知' },
                    { title: 'SHOW', note: '短促铜管乐句与双主唱呼应贯穿全曲' },
                ],
            },
            {
                id: 'sunshower',
                note: '纽约鼓手 Chris Parker 与坂本龙一、细野晴臣同棚录下的七十年代末都会慢板',
                commentary: '制作人国吉静治把纽约乐团 Stuff 鼓手 Chris Parker 请到东京，与负责编曲及键盘的坂本龙一组成班底，大贯妙子平直冷静的咬字穿行在紧致鼓点与爵士和弦之间。',
                keyTracks: [
                    { title: '都会', note: '细野晴臣的贝斯线与电钢琴撑起凌晨街头的冷清气氛' },
                    { title: 'Summer Connection', note: '后藤次利弹奏贝斯，明亮铜管带出轻快爽朗的一面' },
                ],
            },
            {
                id: 'pocket-park',
                note: '林哲司作曲编曲，洋乐灵魂配器与日式歌谣副歌交汇的教科书范本',
                commentary: '松原美纪刚满二十岁便展现出成熟的爵士底子，林哲司召来松原正树、林立夫、后藤次利与萨克斯手 Jake H. Concepcion，用利落的西式节奏稳稳托住下坠感极强的歌谣副歌。',
                keyTracks: [
                    { title: '真夜中のドア〜Stay With Me', note: '三浦德子作词、林哲司作曲编曲，以 F 大调 IIm7 和弦轻巧起音' },
                    { title: '愛はエネルギー', note: '铜管推进与放克切分节奏鲜明' },
                ],
            },
            {
                id: 'for-you',
                note: 'CBS/Sony 六本木录音室出品，棕色 Telecaster 切分吉他与铃木英人封套',
                commentary: '开场曲《Sparkle》那串干脆利落的十六分音符切分前奏，出自山下达郎的棕色 Fender Telecaster；青山纯与伊藤广规紧咬的低频推进，奠定了干净通透的都会录音范式。',
                keyTracks: [
                    { title: 'Sparkle', note: '吉田美奈子作词、山下达郎作曲，切分吉他与铜管合奏一气呵成' },
                    { title: "Love Talkin' (Honey It's You)", note: '弹性贝斯与山下达郎亲自叠录的多轨和声相得益彰' },
                ],
            },
            {
                id: 'timely',
                note: '角松敏生制作、林哲司供曲，将美式 Boogie 律动与失恋歌谣收进冠军唱片',
                commentary: '角松敏生一面亲自写下《Windy Summer》等海滨快歌，一面请林哲司与康珍化写出催泪失恋曲《悲しみがとまらない》，精准踩在洋乐编曲与歌谣旋律的交叉口上。',
                keyTracks: [
                    { title: '悲しみがとまらない', note: '康珍化词、林哲司曲，美式迪斯科弦乐包裹地道日式歌谣旋律' },
                    { title: 'Windy Summer', note: '角松敏生包办词曲编，吉他切分与铜管呼应出明快气息' },
                ],
            },
            {
                id: 'after-5-clash',
                note: '1984 年的情景转向标杆，把舞台从假日海滩切回东京“下班五点后”的夜色',
                commentary: '角松敏生收起出道作《Sea Breeze》里的阳光海浪，请青木智仁弹出颗粒分明的击弦贝斯，叠加紧实鼓组与萨克斯，把六本木霓虹与俱乐部舞池确立为新的核心母题。',
                keyTracks: [
                    { title: 'Step into the Light ~ After 5 Crash', note: '击弦贝斯与铜管齐奏直接拉开夜生活序幕' },
                    { title: 'Airport Lady', note: '利落吉他切分与深夜机场高速意象紧密咬合' },
                ],
            },
        ],
        flow: [
            { type: 'heading', text: '没有“City Pop”分类架的年代' },
            { type: 'para', index: 0 },
            { type: 'plate', ids: ['songs'] },
            { type: 'heading', text: '为移动空间调校的声学工程' },
            { type: 'para', index: 1 },
            {
                type: 'figure',
                items: [
                    {
                        artId: 'walkman-tps-l2',
                        title: 'Sony Walkman TPS-L2（1979）',
                        caption: '1979 年 7 月面世的初代蓝银机身便携卡带机，首次让立体声流行乐脱离客厅音箱，成为通勤电车与城市步行的私人声景。',
                        shape: 'landscape',
                    },
                ],
            },
            { type: 'quote' },
            { type: 'heading', text: '西海岸律动与歌谣副歌的交汇' },
            { type: 'para', index: 2 },
            { type: 'plate', ids: ['sunshower', 'pocket-park'] },
            { type: 'plate', ids: ['for-you', 'timely'] },
            { type: 'heading', text: '从海滩到“下班五点后”：昼夜标签的后来追认' },
            { type: 'para', index: 3 },
            { type: 'plate', ids: ['after-5-clash'] },
        ],
    },
    {
        id: '1981-symmetry',
        index: '02',
        era: '1981—1987，及 2010 年代后',
        title: '1981 榜单双峰与销量倒挂',
        subtitle: '当年的国民唱片《Reflections》与《Request》，为何与四十年后的海外名单错位？',
        summary: '1981 年 Oricon 年榜冠亚军恰好一暗一明；而把时间拉长四十年，当年破百万的国民歌谣与无人问津的冷门黑胶，却在流媒体与二手唱片店里调换了位置。',
        leadCovers: ['reflections', 'long-vacation'],
        pullQuote: '八十年代日本客厅买单的是电视曝光与好唱的歌谣副歌；四十年后跨过语言门槛的，往往是只凭一段贝斯线或合成器前奏就能抓住耳朵的深夜录音。',
        essay: [
            '翻开 1981 年日本 Oricon 年度专辑排行榜，排在最前面的两张唱片构成了极富戏剧性的双峰。年度冠军是 4 月发行的寺尾聪《Reflections》：黑底封套、西装墨镜、电钢琴与低音贝斯诉说着冷雨夜的旧情，全年 LP 与卡带合算销量突破 160 万张，单曲《ルビーの指環》在直播打歌节目《The Best Ten》创下 12 周连冠纪录。紧随其后的年度亚军，则是早两周问世的大泷咏一《A Long Vacation》：永井博笔下白晃晃的正午泳池与棕榈树，几乎不上电视宣传，却凭电台口碑在榜停留 83 周，又在 1982 年 10 月随索尼首台商用 CD 机 CDP-101 成为日本首批商业 CD（编号 35DH 1），跨世代长卖逾三百万张。',
            '《Reflections》能创下整个八十年代日本专辑的销量天花板，靠的是“顶流电视曝光 × 顶配 AOR 骨架 × 极低门槛歌谣”的全年龄通杀：内行听得出井上鉴与 PARACHUTE 乐手班底的大七和弦与干爽切分，普通上班族下班去酒吧或卡拉 OK，也能用友好的低音域唱出沧桑感。同样地，竹内玛莉亚在 1987 年推出汇集热门供曲自翻唱的《Request》，在榜长卖约 178 周、累计售出 107 万余张，商业声势远超 1984 年 LP 销量三十余万的《Variety》。在本土大众市场里，真正带动百万级销量的，往往是朗朗上口的日语歌词与电视荧屏上的熟悉面孔。',
            '然而到了 2010 年代中后期，经由 YouTube 推荐栏、海外黑胶买手与网络社群重新筛出的“City Pop 代表名单”，却和当年的日本销售榜单出现了明显的倒挂。在学者 Sommet 与 Katō 2021 年针对海外听众的调查里，当年红遍全日本的寺尾聪并未进入前列；竹内玛莉亚在海外知名度最高的作品，也不是百万畅销盘《Request》，而是当年 12 英寸单曲仅排到 Oricon 第 86 位的《Variety》收录曲《Plastic Love》。',
            '反差最剧烈的，要数当年在商业上悄无声息的两张夜间精品。间宫贵子 1982 年唯一的个人专辑《Love Trip》发片时宣传寥寥，歌手不久便淡出乐坛，四十年后原版黑胶却在二手唱片店涨至高价、一再加印彩胶；国分友里惠 1983 年由林哲司操刀的首作《Relief 72 Hours》当年同样未进主流畅销榜前列，如今却凭干脆弹跳的放克切分与通透和声成为全球再版与黑胶淘碟者的必收名盘。商业史与重听史从来不是同一张榜单：当年仰赖电视曝光与歌谣叙事的畅销盘留在了一代日本人的记忆里，而那些仅凭律动与录音室质地就能跨越语言障碍的作品，则在互联网时代迎来了另一批听众。',
        ],
        stops: [
            {
                id: 'reflections',
                note: '1981 年 Oricon 年度冠军，本土销量逾 160 万张，海外重听热度却相对温和',
                commentary: '寺尾聪凭《西部警察》的硬汉形象与《The Best Ten》十二周霸屏赢得全年龄听众，井上鉴与 PARACHUTE 乐手群打造出冷冽的西海岸 AOR 伴奏，却因气质偏黑色电影慢板而在后来的海外舞池复兴里显得低调。',
                keyTracks: [
                    { title: 'ルビーの指環', note: '《The Best Ten》十二周连冠，获日本唱片大赏大赏、作词、作曲、编曲四奖' },
                    { title: 'シャドー・シティ', note: '干净电吉他与稳定中速贝斯铺开城市夜影' },
                ],
            },
            {
                id: 'long-vacation',
                note: '1981 年 Oricon 年度亚军，几乎不上电视，靠电台口碑与 CD 时代跨代长卖',
                commentary: '大泷咏一在宣传期几乎不在电视露面，全凭调频广播点播与永井博泳池封套在榜稳居 83 周，并成为 1982 年 CBS/Sony 首批本土商业 CD（35DH 1）。',
                keyTracks: [
                    { title: '君は天然色', note: '多把原声吉他齐奏搭起宽阔音墙，至今仍是春季广播常客' },
                    { title: 'カナリア諸島にて', note: '轻柔弦乐与慵懒摇摆节奏交织的海岛慢歌' },
                ],
            },
            {
                id: 'request',
                note: '竹内玛莉亚首张破百万销量专辑，在榜近三年半，奠定本土主流代表印象',
                commentary: '汇集此前写给中森明菜、药师丸博子、河合奈保子与中山美穗的多首热门供曲自翻唱，由山下达郎重新编曲监制，首周登顶后长卖约 178 周。',
                keyTracks: [
                    { title: '駅', note: '原为中森明菜《CRIMSON》曲目，山下达郎以弦乐长线条改写出沉稳自唱版' },
                    { title: '元気を出して', note: '清亮原声吉他与山下达郎和声衬托温暖劝慰口吻' },
                ],
            },
            {
                id: 'variety',
                note: '1984 年复出作，当年《Plastic Love》单曲仅排第 86 位，三十年后却成海外头号入口',
                commentary: '竹内玛莉亚首次独立包办全碟词曲、山下达郎编曲制作。1985 年单独发行的《Plastic Love》12 英寸单曲当年反响平平，却在三十多年后成为全球认识 City Pop 的第一首歌。',
                keyTracks: [
                    { title: 'Plastic Love', note: '专辑 A 面第二曲，2021 年黑胶再版时重返 Oricon 周榜第 5 位' },
                    { title: 'もう一度', note: '轻快明亮的流行摇滚编排，呈现专辑除舞曲外的日常面向' },
                ],
            },
            {
                id: 'love-trip',
                note: '1982 年初版悄无声息，四十年后原版黑胶在二手市场涨至高价并多次复刻',
                commentary: '尽管录音棚聚齐泽井原儿、井上鉴、难波弘之、椎名和夫与鸣濑喜博等名手，发片时却几乎没有激起水花；直到 2010 年代后期才凭松弛酒廊气质完成逆袭。',
                keyTracks: [
                    { title: 'Love Trip', note: '泽井原儿率管乐组开场，顺滑贝斯与电钢琴铺出夜色气氛' },
                    { title: '真夜中のジョーク', note: '鼓点克制、人声冷淡贴耳的深夜慢板曲' },
                ],
            },
            {
                id: 'relief-72-hours',
                note: '林哲司制作、国分友里惠 1983 年首作，当年商业低调、四十年后成海外必收黑胶名盘',
                commentary: '发片时并未在主流电视打歌榜大卖，却凭借《Just a Joke》等曲干净弹跳的击弦贝斯、厚实和声与高水准录音室制作，在二十一世纪黑胶再发现潮里反复再版售罄。',
                keyTracks: [
                    { title: 'Just a Joke', note: '林哲司谱曲编配，急促清脆的放克切分与铜管齐奏一气呵成' },
                    { title: 'スノッブな夜へ', note: '节奏克制的夜间都会慢板，展现国分友里惠沉稳中音质感' },
                ],
            },
        ],
        flow: [
            { type: 'heading', text: '一暗一明的年度冠亚军' },
            { type: 'para', index: 0 },
            { type: 'plate', ids: ['reflections', 'long-vacation'] },
            {
                type: 'figure',
                items: [
                    {
                        artId: 'sony-cdp-101',
                        title: 'Sony CDP-101（1982）',
                        caption: '1982 年 10 月 1 日与《A Long Vacation》（编号 35DH 1）等首批 50 张商用 CD 同步在日本上市的全球第一台量产 CD 播放机，开启了老唱片跨代长销的数字媒介周期。',
                        shape: 'landscape',
                    },
                ],
            },
            { type: 'heading', text: '电视客厅与国民歌谣红利' },
            { type: 'para', index: 1 },
            { type: 'plate', ids: ['request', 'variety'] },
            { type: 'quote' },
            { type: 'heading', text: '四十年后的海外榜单倒挂' },
            { type: 'para', index: 2 },
            { type: 'para', index: 3 },
            { type: 'plate', ids: ['love-trip', 'relief-72-hours'] },
        ],
    },
    {
        id: 'tokyo-studio-engine',
        index: '03',
        era: '1973—1983 · 银座／六本木／芝浦',
        title: '东京录音室与西海岸 AOR 工艺',
        subtitle: '从洛杉矶 FM 电台术语到银座 Onkio Haus、芝浦 Alfa Studio A 的幕后班底',
        summary: 'AOR 原本只是七十年代美国 FM 电台的“专辑导向摇滚”播控格式，传到日本后被转译为“成人导向摇滚”，并在 Tin Pan Alley、PARACHUTE 与职业编曲家手中淬炼成整套东京录音室手艺。',
        leadCovers: ['awakening', 'seaside-lovers'],
        pullQuote: '同一批录音室乐手下午替偶像歌手录完弦乐与木吉他，晚上就留在六本木或芝浦的棚里，调试刚运抵东京的鼓机与模拟合成器。',
        essay: [
            '如果说七八十年代日本都会流行有一个最大公约数，那就是被日本乐坛重新定义的西海岸 AOR。在美国原意里，AOR 指的是 1970 年代商业调频广播的 Album-Oriented Rock（专辑导向摇滚）；传到日本后，乐评与唱片公司将字母 A 转译为 Adult-Oriented Rock（成人导向摇滚），专门指代 Boz Scaggs 1976 年《Silk Degrees》、Steely Dan 与 Toto 那种褪去粗粝摇滚、以 Fender Rhodes 电钢琴、大七／小九爵士和弦与洛杉矶录音室精度见长的精致都会流行。早在 1973 年，Happy End 解散后衍生的 Caramel Mama 与 Tin Pan Alley 乐手圈，便率先把这套“录音室班底制度”带进了东京棚内。',
            '七十年代末到八十年代初，充裕的唱片预算在东京核心地段催生了银座 Onkio Haus、CBS/Sony 六本木与信浓町、芝浦 Alfa Studio A 等高规格录音棚。穿梭在这些录音室之间的，是松原正树、今刚、井上鉴、林立夫组成的融合乐团 PARACHUTE，以及青山纯、伊藤广规、佐藤博、难波弘之等顶配好手——正是这群 Fusion 级演奏家在背后托底，才让日本流行唱片的伴奏拥有远超普通流行乐的和声光泽。',
            '把这群乐手聚拢成鲜明唱片面貌的，是处于制作核心的职业编曲家。林哲司偏爱浮游感十足的 IIm7 起音与副歌半音下行贝斯线，替松原美纪、竹内玛莉亚、杏里与杉山清贵 & Omega Tribe 写出一听便知的摩登流行曲；大村雅朗擅长用清透的合成器分层与工整管弦乐托起八神纯子、佐野元春与松田圣子的畅销作品；松任谷正隆则在持续打理松任谷由实专辑的同时，把同一套键盘与弦乐班底带进了主流偶像唱片的核心制作。',
            '1982 年前后，东京录音棚迎来了一次关键的器材换代。旅居洛杉矶三年的键盘手佐藤博回到芝浦 Alfa Studio A，说服厂牌购入 Linn LM-1 数字鼓机、Prophet-5 与 Roland Jupiter-8 模拟合成器，在《Awakening》里凭一己之力完成鼓机编程与多层键盘叠录；1983 年春，他又与井上鉴、松任谷正隆三位幕后键盘手聚在信浓町录音室，录下纯器乐企划《Seaside Lovers》。没有主唱歌词遮挡之后，留下的正是东京录音室班底最本色的声音手艺。',
        ],
        stops: [
            {
                id: 'caramel-mama-tpa',
                note: '细野晴臣、铃木茂、林立夫、松任谷正隆以 Tin Pan Alley 名义发表的 1975 年乐队首作',
                commentary: '从 Caramel Mama 到 Tin Pan Alley，四位乐手一面替荒井由实、大贯妙子与吉田美奈子录伴奏，一面在 1975 年交出乐队名义专辑，将美式根源摇滚与松弛键盘织体带进东京录音棚。',
                keyTracks: [
                    { title: 'Choo Choo ガタゴト', note: '细野晴臣与林立夫紧咬节奏，铃木茂吉他领奏的松弛摇摆名曲' },
                    { title: 'ソバカスのある少女', note: '松本隆作词、铃木茂作曲并与南佳孝对唱的轻快早期代表曲' },
                ],
            },
            {
                id: 'back-mirror-hayashi',
                note: '林哲司 1977 年个人 AOR 专辑，展现他进入八十年代黄金制作期前的和声雏形',
                commentary: '在凭松原美纪《真夜中のドア》与 Omega Tribe 走红之前，林哲司早已在个人作品中熟练运用小七和弦起音与顺滑半音下行贝斯线，将西海岸软摇滚与日语歌谣自然接轨。',
                keyTracks: [
                    { title: 'Back Mirror', note: '轻快电钢琴与美式软摇滚和声铺出七十年代末东京都会轮廓' },
                ],
            },
            {
                id: 'pineapple',
                note: '松本隆全碟填词，吴田轻穗等新音乐作者与大村雅朗、松任谷正隆打造的偶像概念专辑',
                commentary: '1982 年松田圣子第五张专辑记录了新音乐幕后圈深入主流偶像工业的程度：吴田轻穗（松任谷由实）谱曲，松任谷正隆与大村雅朗分担编曲，把清爽键盘与精细管弦带进销量榜首。',
                keyTracks: [
                    { title: '赤いスイートピー', note: '松本隆词、吴田轻穗曲、松任谷正隆编曲，钢琴与弦乐层次细腻克制' },
                    { title: 'SUNSET BEACH', note: '大村雅朗编曲，清亮键盘与海岛打击乐收拢夏日气氛' },
                ],
            },
            {
                id: 'awakening',
                note: '芝浦 Alfa Studio A 录制，Linn LM-1 数字鼓机与多层合成器构筑的 1982 年代表作',
                commentary: '佐藤博在棚里独自完成 Linn LM-1 鼓点编程、Prophet-5 与 Jupiter-8 叠奏及声码器录音，配上 Wendy Matthews 的清澈演唱与山下达郎客座电吉他，毫无早期电子唱片的生硬冰冷。',
                keyTracks: [
                    { title: 'Say Goodbye', note: '鼓机轻快摇摆感与山下达郎的吉他切分轻巧咬合' },
                    { title: 'Blue and Moody Music', note: '慢速电钢琴和弦与声码器伴唱交叠' },
                ],
            },
            {
                id: 'seaside-lovers',
                note: '井上鉴、松任谷正隆、佐藤博三位幕后键盘手每人各写三曲的纯器乐企划',
                commentary: '作为 CBS/Sony“Sound Image”系列一环，这张 1983 年纯器乐唱片罕见地将三位藏在歌手身后的键盘名家推到台前，各自以合成器、电钢琴与鼓组混响给出不同解法。',
                keyTracks: [
                    { title: "Lover's Paradise", note: '松任谷正隆作曲编曲，明亮键盘拉开海滨假日序幕' },
                    { title: 'Melting Blue / Sun Bathing', note: '分别出自井上鉴与佐藤博之手；后者入选《Pacific Breeze》第一辑' },
                ],
            },
        ],
        flow: [
            { type: 'heading', text: '从美国 FM 术语到东京录音室制度' },
            { type: 'para', index: 0 },
            {
                type: 'figure',
                items: [
                    {
                        artId: 'silk-degrees',
                        title: 'Boz Scaggs《Silk Degrees》（1976）',
                        caption: '起用 Jeff Porcaro、David Paich（后组建 Toto）等洛杉矶王牌乐手，被日本乐评奉为西海岸精致 AOR 的起点。',
                        shape: 'square',
                    },
                    {
                        artId: 'fender-rhodes',
                        title: 'Fender Rhodes 电钢琴',
                        caption: '以金属音叉发声的温暖钟琴音色，与大七／小九和弦共同构筑了七八十年代东京 AOR 唱片的标志中频质感。',
                        shape: 'landscape',
                    },
                ],
            },
            { type: 'plate', ids: ['caramel-mama-tpa'] },
            { type: 'heading', text: '银座与芝浦的王牌乐手底座' },
            { type: 'para', index: 1 },
            { type: 'quote' },
            { type: 'heading', text: '职业编曲家与主流偶像合流' },
            { type: 'para', index: 2 },
            { type: 'plate', ids: ['back-mirror-hayashi', 'pineapple'] },
            { type: 'heading', text: '模拟合成器、数字鼓机与幕后班底登台' },
            { type: 'para', index: 3 },
            {
                type: 'figure',
                items: [
                    {
                        artId: 'roland-jupiter-8',
                        title: 'Roland Jupiter-8（1981）',
                        caption: '日本本土研制的八复音旗舰模拟合成器，与 Prophet-5、Linn LM-1 一起在芝浦 Alfa Studio A 录出了《Awakening》等经典音色。',
                        shape: 'wide',
                    },
                ],
            },
            { type: 'plate', ids: ['awakening', 'seaside-lovers'] },
        ],
    },
    {
        id: 'fusion-and-tropics',
        index: '04',
        era: '1975—1987 · 东京／南洋／巴西',
        title: '器乐底座与海岛逃逸',
        subtitle: '细野晴臣“热带三部曲”、高中正义与 Casiopea、T-Square 的融合爵士工艺',
        summary: '如果把人声与歌词暂时抽离，七八十年代日本都会流行的骨架便显露无遗：一边是细野晴臣开启的南洋、拉丁与海岛逃逸想象，另一边则是以高中正义、Casiopea 为代表的融合爵士演奏工艺。',
        leadCovers: ['seychelles', 'mint-jams'],
        pullQuote: '融合爵士既是日本唱片店里独立畅销的大类，也是整个都会流行工业的隐形发动机——没有这批高超器乐手的托底，流行歌的伴奏便没有那层晶莹光泽。',
        essay: [
            '在七十年代中期，当日本都市的通勤节奏与现代生活压力初显轮廓，一部分洋乐派音乐人率先把目光投向了太平洋与南半球。1975 至 1978 年间，细野晴臣接连推出《Tropical Dandy》《泰安洋行》与《Paraiso》三张“热带三部曲”，将 Martin Denny 式的异域情调（Exotica）、新奥尔良摇摆、波萨诺瓦与冲绳民谣融进同一张唱片；1978 年夏天，他又与铃木茂、山下达郎联手录下南太平洋主题纯器乐企划《PACIFIC》，用滑棒吉他、海浪声与松弛拉丁打击乐，提前为整个八十年代的“海岛度假想象”铺好了底色。',
            '把这股南洋海风真正推进大众主流视野的，是原 Sadistic Mika Band 吉他手高中正义。1976 年他推出首张个人专辑《Seychelles》，将轻盈的桑巴律动、夏威夷风味与清亮电吉他独奏织成没有歌词的夏日风景；1978 年《Brasilian Skies》进一步赴巴西融入拉丁节奏，1979 年《Jolly Jive》中的器乐名曲《Blue Lagoon》更凭抓耳的旋律线条成为几代日本乐迷心中夏日吉他的代名词。',
            '如果说高中正义代表了融合爵士（Jazz Fusion）最明媚松弛的度假面向，那么 1979 年出道的 Casiopea 与同期的 T-Square，则把日本器乐乐队推向了疾速、精密、充满都会科技感的另一端。1982 年 2 月，Casiopea 在东京中央会馆（Chuo Kaikan Hall）两晚现场录下《Mint Jams》，野吕一生、向谷实、樱井哲夫与神保彰严丝合缝的合奏精度，几近抹平了现场与录音室的界限；1987 年 T-Square 的《TRUTH》因被富士电视台选作 F1 一级方程式转播主题曲而家喻户晓，这股讲究弹跳低频与清亮合成器旋律的都市 Fusion，甚至直接影响了此后任天堂与世嘉游戏配乐的听觉基因。',
            '同样在 1987 年，键盘手菊池ひみこ（Himiko Kikuchi）在 CBS/Sony 推出的《Flying Beagle》把灵动爵士钢琴与紧绷放克律动合于一炉，数十年后凭那只腾空跃起的比格犬封面与极富跳跃感的器乐编排，在海外网络听众与黑胶藏家中收获极高口碑。回头看，这批融合爵士大师不仅是独立器乐明星，也与 PARACHUTE 等班底一起构成了竹内玛莉亚、山下达郎、松原美纪等流行唱片的演奏底座。',
        ],
        stops: [
            {
                id: 'tropical-dandy',
                note: '细野晴臣 1975 年“热带三部曲”首作，以异域情调、拉丁与摇摆乐开启海岛逃逸想象',
                commentary: '告别早年民谣自白，细野晴臣在《Tropical Dandy》里自由拼贴南洋、马林巴与新奥尔良风情，奠定了日本流行乐用“异域度假滤镜”对抗都市日常的美学脉络。',
                keyTracks: [
                    { title: 'Hurricane Dorothy', note: '松弛的异域打击乐与戏谑唱腔交织的早期名曲' },
                    { title: '北京ダック', note: '幽默的东方与拉丁节拍混搭，展现细野独特的跨文化视角' },
                ],
            },
            {
                id: 'taian-yoko',
                note: '1976 年“热带三部曲”第二作，杂糅横滨中华街、夏威夷滑棒吉他与冲绳民谣元素',
                commentary: '相比前作更加浓烈的港湾异域氛围，铃木茂、林立夫、佐藤博等 Tin Pan Alley 班底全程助阵，成为七十年代日本跨流派编曲的奇观。',
                keyTracks: [
                    { title: '蝶々-San', note: '马林巴与滑棒吉他铺出微醺的南洋港口画面' },
                ],
            },
            {
                id: 'pacific',
                note: '细野晴臣、铃木茂、山下达郎 1978 年联手打造的南太平洋度假器乐企划',
                commentary: 'CBS/Sony“Sound Image”系列最具代表性的作品之一，三位主创各自交出充满阳光、棕榈与微风质感的器乐曲，直接预告了八十年代海岸度假唱片的声场审美。',
                keyTracks: [
                    { title: 'Cosmic Surfin', note: '细野晴臣作曲，电音合成器与冲浪节奏碰撞出轻快海浪感' },
                    { title: 'Nostalgia of Island', note: '山下达郎以清脆吉他切分勾勒夏日岛屿记忆' },
                ],
            },
            {
                id: 'seychelles',
                note: '高中正义 1976 年首张个人专辑，将桑巴切分与阳光电吉他融为一炉',
                commentary: '高超的吉他演奏技术却毫不炫技压迫，全碟洋溢着干爽轻快的海岛假期气息，常被乐迷视作“没有歌词的夏日都会流行”。',
                keyTracks: [
                    { title: 'OH! TENGO SUERTE', note: '清亮电吉他主旋律配拉丁打击乐，开篇即拉开海滨度假序幕' },
                    { title: 'トーキョー レギー', note: '轻巧雷鬼反拍与吉他独奏交错的东京海风小品' },
                ],
            },
            {
                id: 'jolly-jive',
                note: '高中正义 1979 年名盘，收录传唱度最高的夏日器乐金曲《Blue Lagoon》',
                commentary: '把流行歌般的明快旋律线写进融合爵士吉他独奏，《Blue Lagoon》随后登上广告与广播榜单，成为日本吉他器乐史上的标志曲目。',
                keyTracks: [
                    { title: 'BLUE LAGOON', note: '标志性清亮吉他拨弦与舒展弦乐，夏日器乐代表作' },
                ],
            },
            {
                id: 'mint-jams',
                note: 'Casiopea 1982 年东京中央会馆现场专辑，展现八十年代日本都市 Fusion 的演奏巅峰',
                commentary: '1982 年 2 月连录两夜，四位乐手在观众席前交出如录音室般精准、同时充满现场火力的合奏，《Asayake》与《Domino Line》成为无数乐手与游戏配乐人的启蒙范本。',
                keyTracks: [
                    { title: 'Asayake', note: '疾速清亮的电吉他与键盘交织，描绘清晨东京都会节奏' },
                ],
            },
            {
                id: 'truth',
                note: 'T-Square 1987 年代表作，同名曲成为富士电视台 F1 大奖赛经典主题曲',
                commentary: '伊东毅标志性的电子吹管（EWI）音色配上高速流畅的节奏组，浓缩了泡沫经济顶峰时期日本都会的速度感与科技乐观主义。',
                keyTracks: [
                    { title: 'TRUTH', note: '高亢疾走的电子吹管主旋律，跨世代传唱的器乐名曲' },
                ],
            },
            {
                id: 'flying-beagle',
                note: '菊池ひみこ 1987 年 CBS/Sony 专辑，轻快爵士钢琴与放克律动在近年海外爆红',
                commentary: '以细腻灵动的键盘即兴穿梭于紧凑放克贝斯与铜管之间，近年来经由网络听众口耳相传，成为 City Pop 周边融合爵士里最受追捧的翻红经典之一。',
                keyTracks: [
                    { title: 'Look Your Back!', note: '俏皮跳跃的键盘主题与利落铜管齐奏一气呵成' },
                ],
            },
        ],
        flow: [
            { type: 'heading', text: '细野晴臣的“热带三部曲”与南洋想象' },
            { type: 'para', index: 0 },
            { type: 'plate', ids: ['tropical-dandy', 'taian-yoko'] },
            { type: 'plate', ids: ['pacific'] },
            { type: 'heading', text: '高中正义：把海风与桑巴弹进电吉他' },
            { type: 'para', index: 1 },
            { type: 'plate', ids: ['seychelles', 'jolly-jive'] },
            { type: 'quote' },
            { type: 'heading', text: '高能都市 Fusion 与隐形演奏底座' },
            { type: 'para', index: 2 },
            { type: 'para', index: 3 },
            { type: 'plate', ids: ['mint-jams', 'truth', 'flying-beagle'] },
        ],
    },
    {
        id: 'neon-boogie-nights',
        index: '05',
        era: '1976—1986 · 六本木／青山',
        title: '灵魂乐、布吉舞曲与合成器新浪潮',
        subtitle: '1976 至 1986 年东京夜色里的黑人律动、AOR 慢板与电子声场',
        summary: '移开棕榈树与正午泳池的明信片印象，回到 1976 至 1986 年间的另一条主线：从七十年代真实乐队的灵魂放克、西海岸暮色，到六本木舞池的击弦贝斯与冷冽合成器。',
        leadCovers: ['fuyukukan', 'cologne'],
        pullQuote: '日本乐手滤掉了欧美现场的粗粝汗水味，却保留了极度规整的切分与晶莹高频——这种克制而精准的舞池律动，构成了八十年代东京夜曲独有的反差。',
        essay: [
            '谈起日本 City Pop，人们常先想起正午蓝天与海滨公路；但如果把 1976 至 1986 年间的东京唱片按声音脉络摊开，源自黑人灵魂乐、西海岸 AOR、Post-Disco 与新浪潮合成器的室内与夜间录音占据了同样厚重的篇幅。1976 年吉田美奈子在芝浦 Studio A 录出《Flapper》，将福音声线与真实乐队的紧绷放克放进都市夜曲；五年后，吉他手松下诚耗时五个月在 Nichion Studio 打磨出《First Light》，用柔滑的 Les Paul、Fender Rhodes 与柔音号搭出媲美 Steely Dan 精度的沉静暮色。',
            '进入 1982 年前后，六本木迪斯科舞厅、青山与西麻布的深夜酒吧，以及凌晨依旧车流不断的首都高速，成了词曲作者最顺手的取景地。滨田金吾在 Alfa Moon 录制的《Midnight Cruisin\'》与山本达彦转投东芝 EMI 后推出的《I LOVE YOU SO》，记录了偏温和微醺的一端：萨克斯与钢琴在湿润混响里缓缓铺开，贝斯线像车窗外掠过的路灯一样平稳向前。',
            '紧接着，Yamaha DX7 等 FM 数字合成器与可编程鼓机的普及，将黑人舞曲推向棱角更分明的 Boogie 与新浪潮阶段。1983 年，亚兰知子在《浮遊空間》里与西村昌敏尝试冷峻的程序化节拍与延迟合成器；1985 年，角松敏生在《GOLD DIGGER》中更将部分混音交由纽约舞曲名匠操刀，把击弦贝斯与俱乐部低频推到极致。',
            '到了 1986 年，这种偏冷、偏内敛的写法同时在舞曲唱片与主流偶像概念盘里结出果实。春天的秋元薰首作《Cologne》在武部聡志与鸟山雄司紧致的电子律动上，用《Dress Down》贴近麦克风的停顿换气唱活深夜舞池；同年圣诞前夕，中森明菜的《CRIMSON》干脆不收先行打榜单曲，请竹内玛莉亚与小林明子各写五首都市女性夜半心事，洗去了电视舞台上的戏剧棱角。',
        ],
        stops: [
            {
                id: 'flapper',
                note: '村井邦彦监制、芝浦 Studio A 录制，汇集 Tin Pan Alley 与山下达郎班底的灵魂乐代表作',
                commentary: '吉田美奈子在 1976 年便亮出扎实灵魂乐唱功，细野晴臣、铃木茂、林立夫、村上“Ponta”秀一与佐藤博同棚助阵，在紧绷放克节拍与柔美慢歌之间收放自如。',
                keyTracks: [
                    { title: '愛は彼方', note: '吉田美奈子词曲、山下达郎编配和声，层叠人声与渐强律动拉开序幕' },
                    { title: '夢で逢えたら', note: '大泷咏一词曲，厚实合唱烘托梦境重逢题材' },
                ],
            },
            {
                id: 'first-light',
                note: '松下诚历时五个月在 Nichion Studio 打磨的个人首作，西海岸 AOR 标杆',
                commentary: '常年替他人弹伴奏的吉他手松下诚亲自包办主唱、多层和声与吉他，配合 Fender Rhodes、Prophet-5 与柔音号，和弦细密、混音温润克制。',
                keyTracks: [
                    { title: 'First Light', note: '干净电吉他和弦与层叠假声和音一下子带出黄昏气氛' },
                    { title: 'Love Was Really Gone', note: '顺滑贝斯线推进夜间慢板' },
                ],
            },
            {
                id: 'midnight-cruisin',
                note: '滨田金吾转入 Alfa Moon 后的夜色代表作，仓田信雄编曲，松下诚与佐藤博参演',
                commentary: '舒展不急躁的中速贝斯、柔和萨克斯与微哑男声配合得恰到好处，成为最常被提及的东京湾岸深夜兜风唱片之一。',
                keyTracks: [
                    { title: '街のドルフィン', note: '轻巧跳跃的电钢琴开场曲，多年后因海外采样再度走红' },
                    { title: "Midnight Cruisin'", note: '萨克斯与干净吉他衬托深夜兜风主题' },
                ],
            },
            {
                id: 'i-love-you-so',
                note: '山本达彦 1982 年东芝 EMI 代表作，以钢琴与柔和电吉他勾勒深夜酒廊情调',
                commentary: '以钢琴主奏与精致爵士和声见长，克制的男声唱腔与干净的电声伴奏交织出八十年代东京成人抒情夜曲的另一重面貌。',
                keyTracks: [
                    { title: 'LAST GOOD-BYE', note: '钢琴切入与克制中速节奏撑起深夜都市离别情绪' },
                ],
            },
            {
                id: 'fuyukukan',
                note: '西村昌敏编曲，冷调数字合成器与新浪潮电子舞曲的代表作',
                commentary: '大量采用程序化电子节拍、带延迟混响的合成器垫底与北岛健二的锋利吉他，将东京夜晚拍成冷色调的霓虹剪影，2022 年《Midnight Pretenders》获 The Weeknd 直接采样。',
                keyTracks: [
                    { title: 'Midnight Pretenders', note: '合成器长音与亚兰轻柔唱腔形成鲜明冷暖反差' },
                    { title: "I'm in Love", note: '快节奏电子放克，集中展现西村昌敏冷硬编配路数' },
                ],
            },
            {
                id: 'gold-digger',
                note: '角松敏生 1985 年舞池力作，由纽约舞曲混音师参与打磨的硬朗电子布吉声场',
                commentary: '继《After 5 Clash》之后进一步对接纽约俱乐部舞曲标准，击弦贝斯、数字合成器与饱满铜管构成八十年代中期东京夜店声压的顶点。',
                keyTracks: [
                    { title: 'TOKYO TOWER', note: '凌厉的合成器低音与都会夜色意象紧密咬合' },
                ],
            },
            {
                id: 'cologne',
                note: '秋元薰包办全碟作词，武部聡志与鸟山雄司编曲，八十年代后期电子布吉佳作',
                commentary: '在洗练的鼓机与合成贝斯之上，秋元贴近话筒的轻声停顿让整张舞曲唱片多了一层冷艳的私密感。',
                keyTracks: [
                    { title: 'Dress Down', note: '2017 年入选美国选集《Tokyo Nights》后在海外广为流传' },
                    { title: 'わがままなハイヒール', note: '轻快合成器节拍勾出独立都市女性口吻' },
                ],
            },
            {
                id: 'crimson',
                note: '未收先行单曲的偶像概念大碟，竹内玛莉亚与小林明子各写五曲',
                commentary: '中森明菜刻意压低嗓音，用近似耳语的气声穿过深沉内敛的夜间键盘与电吉他伴奏，留下主流偶像唱片里极罕见的冷调独白。',
                keyTracks: [
                    { title: 'OH NO, OH YES!', note: '竹内玛莉亚词曲、椎名和夫编曲，轻声唱出深夜街角心事' },
                    { title: '駅', note: '清冷孤寂的气声原唱版，可与次年竹内自翻唱版对听' },
                ],
            },
        ],
        flow: [
            { type: 'heading', text: '从七十年代灵魂乐到西海岸暮色' },
            { type: 'para', index: 0 },
            { type: 'plate', ids: ['flapper', 'first-light'] },
            { type: 'heading', text: '湾岸夜色与室内酒廊' },
            { type: 'para', index: 1 },
            { type: 'plate', ids: ['midnight-cruisin', 'i-love-you-so'] },
            { type: 'quote' },
            { type: 'heading', text: 'FM 数字合成器与六本木舞池' },
            { type: 'para', index: 2 },
            {
                type: 'figure',
                items: [
                    {
                        artId: 'yamaha-dx7',
                        title: 'Yamaha DX7（1983）',
                        caption: '1983 年问世的 FM 数字合成器，以晶莹冰冷的高光泽电钢琴与合成贝斯音色，重塑了八十年代中后期东京夜间唱片的声场质地。',
                        shape: 'wide',
                    },
                ],
            },
            { type: 'plate', ids: ['fuyukukan', 'gold-digger'] },
            { type: 'heading', text: '1986 年的冷调收敛' },
            { type: 'para', index: 3 },
            { type: 'plate', ids: ['cologne', 'crimson'] },
        ],
    },
    {
        id: 'visual-and-bubble',
        index: '06',
        era: '1976—1988 · 东京／洛杉矶',
        title: '封套美学与泡沫工业',
        subtitle: '永井博插画、Maxell 广告歌、室内环境音乐，以及重金赴洛杉矶录制的跨洋工艺',
        summary: '在今天的复古滤镜下，八十年代日本都会唱片显得轻盈而浪漫；但回到现场，它既是永井博与铃木英人构建的视觉消费符号，也是大企业商业广告、室内声景设计与泡沫资本跨洋录音共同供养的工业产物。',
        leadCovers: ['ride-on-time', 'daydream-coast'],
        pullQuote: '四十年后欧美听众惊叹的“日式复古律动”，其中相当一部分底色其实是当年美国一流录音室乐手在加州拿日元高薪录出来的，再经日本人的旋律与混音审美重新封装。',
        essay: [
            '许多听众记住八十年代日本都会流行，往往是从一张 12 英寸黑胶封套开始的。1973 至 1975 年间，插画家永井博游历美国本土与关岛，深受英国波普画家 David Hockney 笔法与南国风光触动，在 1978 年前后绘出画集《A Long Vacation》——没有人物、锐利阴影、湛蓝泳池与棕榈树。继 1981 年替大泷咏一绘制同名专辑后，1982 年的《Niagara Song Book》更将这种静谧蓝调推向极致；三十多年后，海外选集《Pacific Breeze》系列也再度邀他作画，串联起两代人的视觉记忆。同期，铃木英人则在 1981 至 1988 年长期包办《FM STATION》封面与彩色卡带贴纸，而在插画之外，杉山清贵 & Omega Tribe《Aqua City》的滨海高楼摄影与杏里《Bi・Ki・Ni》的盛夏消费符号，也共同撑起了那个年代明朗、洁净的装帧美学。',
            '回到唱片工业的账本，支撑这套精致听觉与视觉体系的，是当年大企业商业广告（CM）与消费生活方式的深度绑定。汽车、航空公司（ANA、JAL）、化妆品（资生堂）、音响与空白磁带厂商密集向音乐人定制广告歌：1980 年山下达郎凭 Maxell 空白卡带电视广告曲《Ride on Time》一举打入主流销量前列，让精雕细琢的西海岸 AOR 与多声部和声正式进入大众客厅；同时期还有另一条与 City Pop 同生共长的“沉默双生姐妹”——环境音乐（Kankyō Ongaku）。如果说 City Pop 负责装饰高速公路、海滩与舞池等外部移动空间，那么吉村弘 1986 年《GREEN》等作品则受住宅地产商、美术馆与无印良品委托，用同款数字合成器为现代公寓与室内静态空间编织出极简留白的声景。',
            '随着八十年代日元走强、唱片预算愈发丰厚，不少日本厂牌干脆直接把歌手送往纽约与洛杉矶，重金雇佣美国顶配 AOR 与灵魂乐原版乐手操刀录音。早在 1976 年，山下达郎首张个人专辑《Circus Town》便横跨纽约与洛杉矶两地录制；1978 年竹内玛莉亚出道作《Beginning》半数曲目在洛杉矶起用当地名手完成；1982 年角松敏生远赴洛杉矶，在《Weekend Fly to the Sun》里与鼓手 John Robinson、贝斯手 Abraham Laboriel 合作；1984 年实力偶像河合奈保子推出《Daydream Coast》，更在洛杉矶汇聚多位西海岸一线录音室大师，展现出日本流行工业跨洋吸纳欧美工艺的惊人手笔。',
        ],
        stops: [
            {
                id: 'aqua-city',
                note: '杉山清贵 & Omega Tribe 1983 年出道作，以滨海摩天楼夜景摄影定格都市度假视觉',
                commentary: '在永井博与铃木英人的手绘海滩之外，以高饱和度滨海楼群与水面倒影摄影建立起另一种摩登度假美学，林哲司全盘谱曲编配。',
                keyTracks: [
                    { title: 'SUMMER SUSPICION', note: '林哲司谱写、康珍化填词的出道成名曲，奠定组合夏日海湾听感' },
                ],
            },
            {
                id: 'bi-ki-ni',
                note: '杏里 1983 年初夏专辑，A 面由角松敏生操刀制作，盛夏消费意象鲜明',
                commentary: '在《Timely!!》登顶之前率先完成与角松敏生的合作磨合，清爽的海滨快歌与干练封套摄影浓缩了八十年代初日本中产夏日出游的文化想象。',
                keyTracks: [
                    { title: 'GOOD BYE BOOGIE DANCE', note: '角松敏生词曲编配的爽朗舞曲，提前预告《Timely!!》的成熟手笔' },
                ],
            },
            {
                id: 'ride-on-time',
                note: '借 1980 年 Maxell 空白卡带电视广告一举破圈，山下达郎走向主流畅销的转折作',
                commentary: '同名主打单曲作为 Maxell 磁带电视广告曲在全天候轮播中迅速走红，让精雕细琢的西海岸 AOR 与多声部和声正式进入大众榜单前列。',
                keyTracks: [
                    { title: 'RIDE ON TIME', note: 'Maxell 磁带电视广告曲，畅销逾五十万张，开启山下达郎商业黄金期' },
                ],
            },
            {
                id: 'circus-town',
                note: '山下达郎 1976 年个人首作，A 面录于纽约、B 面录于洛杉矶的早期跨洋实验',
                commentary: '在 Sugar Babe 解散后独赴美国，由 Charlie Calello 负责纽约面编曲、Gene Page 负责洛杉矶面编曲，直面美国一线录音室乐手完成个人首张专辑。',
                keyTracks: [
                    { title: 'WINDY LADY', note: '纽约录音班底录下的干爽灵魂流行名曲' },
                ],
            },
            {
                id: 'beginning-takeuchi',
                note: '竹内玛莉亚 1978 年出道作，半数曲目赴洛杉矶起用西海岸顶级乐手录制',
                commentary: '从第一张专辑起便将东京唱作班底（加藤和彦、细野晴臣、山下达郎）与洛杉矶录音室音色放在同一张黑胶里对照。',
                keyTracks: [
                    { title: '戻っておいで・私の時間', note: '由安井かずみ作词、加藤和彦作曲的清亮出道单曲' },
                ],
            },
            {
                id: 'daydream-coast',
                note: '河合奈保子 1984 年远赴洛杉矶录制的西海岸 AOR 概念专辑',
                commentary: '八十年代日本偶像唱片预算与野心的缩影：邀请洛杉矶一线录音室乐手全盘助阵，把偶像声线自然嵌进地道的西海岸软摇滚与成人抒情织体。',
                keyTracks: [
                    { title: 'IF YOU WANT ME', note: '在洛杉矶录制的流畅西海岸 AOR 曲目，编曲细腻考究' },
                ],
            },
            {
                id: 'weekend-fly-to-the-sun',
                note: '角松敏生 1982 年第二张专辑，赴洛杉矶与 John Robinson、Abraham Laboriel 等名手合录',
                commentary: '直接与欧美黑人舞曲和西海岸录音室一线节奏组正面切磋，练就了后来支撑《Timely!!》与《After 5 Clash》的强劲放克制作功力。',
                keyTracks: [
                    { title: 'Office Lady', note: '洛杉矶乐手群弹出极富弹性的西海岸放克律动' },
                ],
            },
        ],
        flow: [
            { type: 'heading', text: '永井博的蓝调画卷与都会摄影装帧' },
            { type: 'para', index: 0 },
            {
                type: 'figure',
                items: [
                    {
                        artId: 'niagara-song-book',
                        title: '永井博绘《Niagara Song Book》（1982）',
                        caption: '延续《A Long Vacation》的湛蓝泳池、棕榈树与盛放三角梅，用极具建筑秩序的平涂色彩建构了日本流行乐的太平洋度假图景。',
                        shape: 'square',
                    },
                    {
                        artId: 'yoshimura-green',
                        title: '吉村弘《GREEN》（1986 · 环境音乐）',
                        caption: '泡沫期与 City Pop 并行的“沉默双生姐妹”：以极简绿叶留白呈现公寓室内宁静绿意，同代音乐人用同款数字合成器写出的室内声景。',
                        shape: 'square',
                    },
                ],
            },
            { type: 'plate', ids: ['aqua-city', 'bi-ki-ni'] },
            { type: 'heading', text: '商业广告歌、空白磁带与泡沫时代的感官设计' },
            { type: 'para', index: 1 },
            {
                type: 'figure',
                items: [
                    {
                        artId: 'maxell-ud2',
                        title: '1980 年代日本市售 Maxell UDII 空白磁带',
                        caption: '当空白卡带与车载音响成为年轻人日常标配，Maxell、TDK 等大企业定制的电视广告歌（如《Ride on Time》）直接托起了顶级录音室制作预算。',
                        shape: 'landscape',
                    },
                ],
            },
            { type: 'plate', ids: ['ride-on-time'] },
            { type: 'quote' },
            { type: 'heading', text: '跨洋赴美录音：加州乐手与日式封装' },
            { type: 'para', index: 2 },
            { type: 'plate', ids: ['circus-town', 'beginning-takeuchi', 'daydream-coast'] },
            { type: 'plate', ids: ['weekend-fly-to-the-sun'] },
        ],
    },
    {
        id: 'vinyl-to-algorithm',
        index: '07',
        era: '1984—2024 · 东京／香港／北美',
        title: '从黑胶到算法回流',
        subtitle: '香港粤语翻唱、90 年代 8cm CD 分野，到 YouTube 算法与《Sons of 1973》再发现',
        summary: '1991 年泡沫退潮与 8cm CD 单曲浪潮改写了日本主流流行乐的公式，八十年代都会唱片的律动转入涩谷系与独立暗线；而在海内外，一场横跨三十余年的翻唱、再版与算法回流却从未停歇。',
        leadCovers: ['miss-g', 'sons-of-1973'],
        pullQuote: '当主流乐坛在九十年代转向高密度旋律与直白宣泄，八十年代留下的横向律动与空间留白，却沿着涩谷唱片店与互联网算法一路流向了四十年后。',
        essay: [
            '八十年代东京唱片公司在压制这批黑胶时，大多没想过海外市场。但跨地域的流传其实早在卡带年代便已开始：1987 年底，梅艳芳在香港大碟《烈焰红唇》里将《Plastic Love》翻唱为粤语版《寻爱》，整个八九十年代港台乐坛也密集改编了大批都会歌谣与 AOR 名曲。而在日本本土，1991 年泡沫破裂后，细长条形的 8cm 迷你 CD 单曲（短册 CD）、日剧 15 秒商业捆绑与卡拉 OK 包厢的兴起，迅速将主流 J-POP 推向更快节奏、更满编曲与副歌直白宣泄的方向——小田和正 1991 年大卖逾两百五十万张的 8cm 单曲《Oh! Yeah! / ラブ・ストーリーは突然に》正是两个时代交接处的过渡化石，前奏仍流淌着纯正西海岸切分吉他，形态与传播机制却正式推开了九十年代百万单曲纪元。',
            '即便主流聚光灯转向摇滚与高速舞曲，八十年代都会唱片的松弛律动并未断绝。1992 年竹内玛莉亚在《Quiet Life》里继续以百万销量守住成熟都会流行；1996 年具岛直子在首作《miss.G》中远离小室家族的高密度电子声墙，保留温润通透的电钢琴与灵魂唱腔；而在东京涩谷的独立唱片店圈层里，由桥本彻 Free Soul 脉络孕育的涩谷系三人组 Satellite Lovers，也在 1996 年夏天交出了融合原声民谣、爵士铜管与九十年代慵懒节拍的绝版迷你专辑《Sons of 1973》，甚至直接翻唱了 Happy End 1973 年的名曲《外はいい天気》。',
            '真正的全球回流始于 2010 年代初的蒸汽波采样社群，并在 2017 至 2020 年迎来爆发：2017 年非官方加长版《Plastic Love》经 YouTube 推荐算法收获逾两千万次播放；2019 年西雅图厂牌 Light in the Attic 推出永井博绘封面的正规授权双黑胶《Pacific Breeze》（LITA 163），系统引介 1976—1986 年间的长尾录音；2020 年底《真夜中のドア〜Stay With Me》经跨国翻唱与短视频传播连续 18 天登顶 Spotify 全球热传榜，促使各大老牌厂牌全面开放全球流媒体并接连复刻彩胶。',
            '这股跨越四十年的回响，同时接通了日本本土的新旧世代。早在 2006 年，クニモンド瀧口领衔的流線形（Ryusenkei）便以《TOKYO SNIPER》重新唤起八十年代东京都会律动的创作趣味；2015 年东京独立乐队 cero 的《Obscure Ride》则把黑人律动与现代爵士带进新世代独立听众耳中。到了 2024 年夏天，YouTube 算法再度把 1996 年绝版近三十年的 Satellite Lovers《Sons of 1973》推向北美首页，促成索尼音乐在 2025 至 2026 年全面上架全球流媒体并屡次加印黑胶——这些老录音的流传至今仍在添上新页。',
        ],
        stops: [
            {
                id: 'quiet-life',
                note: '竹内玛莉亚 1992 年破百万畅销专辑，在九十年代初延续沉稳洗练的成人都会流行',
                commentary: '在 8cm 单曲与摇滚乐队席卷排行榜的九十年代初，《Quiet Life》依然凭山下达郎精致的制作与竹内温暖从容的唱作卖破百万，成为八十年代都会美学平稳过渡到九十年代的代表作。',
                keyTracks: [
                    { title: '家へ帰ろう (マイ・スイート・ホーム)', note: '温润木吉他与弦乐铺陈日常归家心境' },
                ],
            },
            {
                id: 'miss-g',
                note: '具岛直子 1996 年首作，在九十年代电子浪潮之外保留柔和电钢琴与都会灵魂质感',
                commentary: '主打曲《Candy》以近乎耳语的克制人声与通透电钢琴闻名，在二十一世纪的 City Pop 回听潮里被海内外听众重新发掘并一再复刻黑胶。',
                keyTracks: [
                    { title: 'Candy', note: '松弛电钢琴与微醺低频勾勒九十年代东京私密都会夜色' },
                ],
            },
            {
                id: 'sons-of-1973',
                note: '涩谷系三人组 Satellite Lovers 1996 年绝版迷你 CD，2024 年经算法翻红并促成黑胶复刻',
                commentary: '融合原声民谣、村田阳一爵士管乐编排与九十年代慵懒 Hip-Hop 节拍，并直接翻唱 Happy End 1973 年旧作《外はいい天気》，在 2024 年海外爆红后促成索尼音乐全面复刻。',
                keyTracks: [
                    { title: '外はいい天気', note: '轻柔原声吉他与松弛节拍翻唱 Happy End 1973 年旧作' },
                    { title: 'Best Friend', note: '村田阳一管乐编配，洋溢九十年代涩谷 Free Soul 律动' },
                ],
            },
            {
                id: 'tokyo-sniper',
                note: '流線形（Ryusenkei）2006 年名盘，早于网络复兴十余年在东京独立圈重燃都会律动',
                commentary: '在“City Pop”尚未成为全球热词的 2006 年，クニモンド瀧口用近乎考古级的热情与现代精良录音重现八十年代东京律动，成为后来新一代都会乐队的重要路标。',
                keyTracks: [
                    { title: 'タイムマシーン・ラヴ', note: '清爽切分吉他与轻快副歌，致敬并更新了八十年代都会美学' },
                ],
            },
            {
                id: 'obscure-ride',
                note: 'cero 2015 年代表作，将黑人音乐律动、新灵魂乐与东京独立流行自然融合',
                commentary: '跳脱简单怀旧，把 2010 年代欧美 Neo-Soul 与日本七八十年代都市流行对空间感、切分节奏的迷恋融为一体，开启当代东京都会独立乐的新一轮表达。',
                keyTracks: [
                    { title: 'Summer Soul', note: '精密错拍鼓点与清凉铜管织出当代东京夏夜氛围' },
                ],
            },
        ],
        flow: [
            { type: 'heading', text: '香港翻唱与九十年代 8cm CD 的分野' },
            { type: 'para', index: 0 },
            {
                type: 'figure',
                items: [
                    {
                        artId: '8cm-cd-single',
                        title: '日本 8cm 迷你单曲 CD（短册 CD）',
                        caption: '九十年代日本“百万单曲时代”的标志载体，配合日剧 15 秒商业捆绑与卡拉 OK，将主流 J-POP 推向更快节奏与副歌直白爆发。',
                        shape: 'landscape',
                    },
                    {
                        artId: 'oda-oh-yeah',
                        title: '小田和正《Oh! Yeah! / ラブ・ストーリーは突然に》（1991）',
                        caption: '前奏保留纯正八十年代西海岸切分吉他，却借日剧《东京爱情故事》与 8cm CD 卖破 250 万张，是两个时代交接处的标志单曲。',
                        shape: 'square',
                    },
                ],
            },
            { type: 'heading', text: '九十年代暗线：都会灵魂与涩谷系' },
            { type: 'para', index: 1 },
            { type: 'plate', ids: ['quiet-life', 'miss-g'] },
            { type: 'quote' },
            { type: 'heading', text: '算法推送与实体再版选集' },
            { type: 'para', index: 2 },
            { type: 'edition', catalog: 'LITA 163', note: '2019 年西雅图厂牌 Light in the Attic 推出的双黑胶合辑，由永井博绘制封面，避开榜单熟曲，将十六首 1976—1986 年间的长尾录音正式带进欧美唱片店。' },
            { type: 'heading', text: '本土回响与 2024 年的迟来奇迹' },
            { type: 'para', index: 3 },
            { type: 'plate', ids: ['sons-of-1973', 'tokyo-sniper', 'obscure-ride'] },
        ],
    },
];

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
    return { caption: displayTitle(node) };
}

function trailPreviewPair(
    trail: ListeningTrail,
    db: Map<string, AtlasNode>,
    albumArt: Map<string, AlbumCover>,
    edges: Edge[]
): Array<{ image: string; alt: string }> {
    const pickIds = trail.leadCovers ? [...trail.leadCovers] : resolveTrailStops(trail, db).map(s => s.id);
    const out: Array<{ image: string; alt: string }> = [];
    const seen = new Set<string>();
    for (const id of pickIds) {
        const node = db.get(id);
        if (!node) continue;
        const resolved = resolveStopCover(node, edges, db, albumArt);
        if (resolved.cover && !seen.has(resolved.cover.image)) {
            seen.add(resolved.cover.image);
            out.push({ image: resolved.cover.image, alt: '《' + resolved.caption + '》专辑封面' });
            if (out.length >= 2) break;
        }
    }
    return out;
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
    const leadPair = trailPreviewPair(lead, db, albumArt, edges);

    const leadMarkup =
        '<article class="storyLead magLead">' +
            '<div class="magLeadCovers" aria-hidden="true">' +
                (leadPair[0] ? '<figure class="magLeadPrimary"><img width="320" height="320" src="' + html(leadPair[0].image) + '" alt="' + html(leadPair[0].alt) + '" loading="eager" decoding="async"></figure>' : '') +
                (leadPair[1] ? '<figure class="magLeadSecondary"><img width="240" height="240" src="' + html(leadPair[1].image) + '" alt="' + html(leadPair[1].alt) + '" loading="eager" decoding="async"></figure>' : '') +
            '</div>' +
            '<div class="storyLeadBody">' +
                '<p class="storyMeta"><span class="storyIndex">' + lead.index + '</span><span>' + html(lead.era) + '</span></p>' +
                '<h2><button type="button" class="storyTitleTrigger" data-open-story="' + html(lead.id) + '">' + html(lead.title) + '</button></h2>' +
                '<p class="storySubtitle">' + html(lead.subtitle) + '</p>' +
                '<p class="storyLeadSummary">' + html(lead.summary) + '</p>' +
                '<span class="storyReadHint" aria-hidden="true">阅读专题 →</span>' +
            '</div>' +
        '</article>';

    const listMarkup = '<div class="magIndexList">' + rest.map(trail => {
        const pair = trailPreviewPair(trail, db, albumArt, edges);
        return '<article class="storyCard magIndexRow">' +
            '<span class="magIndexNum" aria-hidden="true">' + trail.index + '</span>' +
            '<div class="magIndexBody">' +
                '<p class="magIndexEra">' + html(trail.era) + '</p>' +
                '<h3><button type="button" class="storyCardTrigger" data-open-story="' + html(trail.id) + '">' + html(trail.title) + '</button></h3>' +
                '<p class="magIndexSub">' + html(trail.subtitle) + '</p>' +
                '<p class="magIndexDeck">' + html(trail.summary) + '</p>' +
            '</div>' +
            '<div class="magIndexCovers" aria-hidden="true">' +
                pair.map(c =>
                    '<figure class="magIndexSleeve"><img width="112" height="112" src="' + html(c.image) + '" alt="' + html(c.alt) + '" loading="lazy" decoding="async"></figure>'
                ).join('') +
            '</div>' +
        '</article>';
    }).join('') + '</div>';

    return '<div class="storiesHome">' + leadMarkup + listMarkup + '</div>';
}

export function renderStoryReader(
    trailId: string,
    activeStopId: string,
    db: Map<string, AtlasNode>,
    albumArt: Map<string, AlbumCover>,
    edges: Edge[],
    editionArt?: Map<string, string>,
    editorialArt?: Map<string, string>
) {
    void activeStopId;
    const trail = listeningTrails.find(t => t.id === trailId) ?? listeningTrails[0];
    const stopMap = new Map(trail.stops.map(s => [s.id, s]));

    const renderInlineAlbum = (id: string, mode: 'single' | 'diptych' | 'triptych') => {
        const node = db.get(id);
        if (!node) return '';
        const stop = stopMap.get(id);
        const title = displayTitle(node);
        const titleLang = node.kind === 'album' ? (isJapaneseTitledAlbum(node) ? 'ja' : 'en') : 'zh';
        const artist = mainArtistFor(node, edges, db);
        const art = resolveStopCover(node, edges, db, albumArt);
        const noteText = mode === 'single'
            ? (stop?.commentary || stop?.note || node.musicology_note)
            : (stop?.note || stop?.commentary || node.musicology_note);
        const tracks = stop?.keyTracks ?? [];

        const tracksHtml = tracks.length
            ? '<p class="magAlbumTracks">' +
                  tracks.slice(0, mode === 'single' ? 2 : 1).map(tr =>
                      '<span><strong>《' + html(tr.title) + '》</strong>' + (mode === 'single' ? ' ' + html(tr.note) : '') + '</span>'
                  ).join('') +
              '</p>'
            : '';

        return '<article class="magAlbumCard magAlbumCard--' + mode + ' storyStopEntry">' +
            '<button type="button" class="magAlbumCoverBtn" data-story-inspect="' + html(node.id) + '" aria-label="查看《' + html(title) + '》唱片档案">' +
                '<figure class="storySpotlightArtwork">' +
                    (art.cover ? '<img class="storySpotlightCover" width="280" height="280" src="' + html(art.cover.image) + '" alt="《' + html(art.caption) + '》专辑封面" loading="lazy" decoding="async">' : '') +
                '</figure>' +
            '</button>' +
            '<div class="magAlbumBody">' +
                '<p class="magAlbumMeta">' + (artist ? html(artist) + ' · ' : '') + node.year + '</p>' +
                '<h4 lang="' + titleLang + '"><button type="button" class="storyStopTitleBtn" data-story-inspect="' + html(node.id) + '">' + html(title) + '</button></h4>' +
                '<p class="magAlbumNote">' + html(noteText) + '</p>' +
                tracksHtml +
            '</div>' +
        '</article>';
    };

    const blocksMarkup = trail.flow.map((block, bIdx) => {
        if (block.type === 'heading') {
            return '<h2 class="magSubhead">' + html(block.text) + '</h2>';
        }
        if (block.type === 'para') {
            const p = trail.essay[block.index];
            if (!p) return '';
            const isLead = block.index === 0;
            return '<p class="magPara' + (isLead ? ' is-lead' : '') + '">' + html(p) + '</p>';
        }
        if (block.type === 'quote') {
            return '<blockquote class="magPullQuote">「' + html(trail.pullQuote) + '」</blockquote>';
        }
        if (block.type === 'figure') {
            const items = block.items.filter(it => editorialArt?.has(it.artId));
            if (!items.length) return '';
            const cls = items.length === 1 ? 'magFigureGroup magFigureGroup--single' : 'magFigureGroup magFigureGroup--pair';
            return '<div class="' + cls + '">' + items.map(it => {
                const src = editorialArt!.get(it.artId)!;
                const shape = it.shape ?? 'landscape';
                return '<figure class="magArtifact magArtifact--' + shape + '">' +
                    '<div class="magArtifactMedia">' +
                        '<img class="magArtifactImg" data-editorial-art="' + html(it.artId) + '" src="' + html(src) + '" alt="' + html(it.title) + '" loading="lazy" decoding="async">' +
                    '</div>' +
                    '<figcaption class="magArtifactCap">' +
                        '<strong>' + html(it.title) + '</strong>' +
                        '<span>' + html(it.caption) + '</span>' +
                    '</figcaption>' +
                '</figure>';
            }).join('') + '</div>';
        }
        if (block.type === 'edition') {
            const ed = editions.find(e => e.catalog === block.catalog);
            if (!ed) return '';
            const cover = editionArt?.get(ed.catalog);
            return '<figure class="magSpread magEditionPlate">' +
                (cover ? '<img class="magEditionCover" width="160" height="160" src="' + html(cover) + '" alt="《' + html(ed.name) + '》合辑封面" loading="lazy" decoding="async">' : '') +
                '<div class="magEditionBody">' +
                    '<p class="magAlbumMeta">选集 · ' + html(ed.label) + ' · ' + ed.year + '</p>' +
                    '<h4>' + html(ed.name) + '</h4>' +
                    '<p class="magAlbumNote">' + html(block.note) + '</p>' +
                    '<button type="button" class="storyActionLink" data-open-edition="' + html(ed.catalog) + '">查看选集曲目 →</button>' +
                '</div>' +
            '</figure>';
        }
        if (block.type === 'plate') {
            const valid = block.ids.filter(id => db.has(id));
            if (!valid.length) return '';
            const mode = valid.length === 1 ? 'single' : valid.length === 2 ? 'diptych' : 'triptych';
            return '<div class="magSpread magPlate magPlate--' + mode + '" data-plate-idx="' + bIdx + '">' +
                valid.map(id => renderInlineAlbum(id, mode)).join('') +
            '</div>';
        }
        return '';
    }).join('');

    const otherStories = listeningTrails.filter(t => t.id !== trail.id).map(other =>
        '<button type="button" class="storySwitchLink" data-open-story="' + html(other.id) + '"><span>' + other.index + '</span>' + html(other.title) + '</button>'
    ).join('');

    return '<article class="storyReader magArticle">' +
        '<header class="magHead">' +
            '<div class="storyReaderBar">' +
                '<button type="button" class="storyBackBtn" data-story-back>← 返回专题目录</button>' +
                '<span class="storyReaderMeta">' + trail.index + ' · ' + html(trail.era) + '</span>' +
            '</div>' +
            '<h1>' + html(trail.title) + '</h1>' +
            '<p class="magDeck">' + html(trail.subtitle) + '</p>' +
            '<p class="magStandfirst">' + html(trail.summary) + '</p>' +
        '</header>' +
        '<div class="magFlow">' + blocksMarkup + '</div>' +
        '<nav class="storyMore magFooterNav" aria-label="其他专题"><span>继续阅读</span><div>' + otherStories + '</div></nav>' +
    '</article>';
}
