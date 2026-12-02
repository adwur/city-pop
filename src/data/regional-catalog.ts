import type {AtlasNode,Edge} from './model';

const branch='海外创作与转译';
const cassa='https://sunset-rollercoaster.bandcamp.com/album/cassa-nova';
const anita='https://www.tatlerasia.com/lifestyle/entertainment/xiaolin-canto-pop-anita-mui-plastic-love';
const xiaolin='https://www.scmp.com/magazines/post-magazine/arts-music/article/3261575/dj-records-covers-anita-mui-song-other-cantopop-hits-remind-world-hong-kongs-musical-influence';
export const regionalNodes:AtlasNode[]=[
    {id:'sunset-rollercoaster', kind:'artist',zh:'落日飞车',ja:'落日飛車',en:'Sunset Rollercoaster',
        aliases:['台北','台湾','Taipei'],year:2011,branch,x:-57,y:12,confidence:'debatable',
        musicology_note:'以乐队自发的《Bossa Nova》（2011）入谱。台北独立音乐中的吉他、合成器与律动提供比较线索。归入 City Pop 的说法主要见于评论。',
        source:'https://sunset-rollercoaster.bandcamp.com/album/bossa-nova'},
    {id:'cassa-nova',kind:'album',zh:'Cassa Nova',ja:'CASSA NOVA',en:'Cassa Nova',aliases:['Cool of Lullaby','Angel Disco Love','落日飞车','台北'],
        year:2018,branch,x:-55,y:-27,confidence:'debatable',commercial:'unknown',revival:'unknown',
        market_note:'本档未核实日本专辑榜位或发行期销量，也缺少这张专辑在初版以后再度流行的可比资料。',
        musicology_note:'乐队在台北录音，曾国宏词曲，团体编曲，王昱辰制作并另有编曲及弦乐署名。《Cool of Lullaby》的轻声唱法和松弛节奏让它接近图的夜间一侧。',source:cassa},
    {id:'xin-ai-1987',kind:'event',zh:'梅艳芳演唱粤语版《寻爱》',ja:'梅艷芳《尋愛》',en:'Anita Mui records Xin Ai',aliases:['香港','Hong Kong','梅艷芳','Plastic Love','Seeking Love','烈焰红唇'],
        year:1987,branch,x:0,y:0,confidence:'verified',
        musicology_note:'竹内玛莉亚在 1984 年《Variety》收录的《Plastic Love》，于 1987 年有了梅艳芳的粤语演唱版本《寻爱》。这条线记录一首歌在香港的改编，早于社交平台上的再发现。',source:anita},
    {id:'xin-ai-2024',kind:'event',zh:'晓霖重录梅艳芳版《寻爱》',ja:'曉霖《尋愛》',en:'Xiaolin reinterprets Xin Ai',aliases:['Xiaolin','香港','Hong Kong','Moods for Love','風花雪月','Searching for Love'],
        year:2024,branch,x:0,y:0,confidence:'verified',
        musicology_note:'香港制作人 Xiaolin 在《风花雪月》唱片企划中重录《寻爱》，参照的是梅艳芳的粤语演唱版本。制作人在采访中把它放回香港流行音乐的记忆中。',source:xiaolin}
];
export const regionalEdges:Edge[]=[
    {from:'sunset-rollercoaster',to:'cassa-nova',role:'artist',year:2018,weight:1,confidence:'verified',musicology_note:'乐队以 Sunset Rollercoaster 名义发行这张专辑。',source:cassa},
    {from:'sunset-rollercoaster',to:'cassa-nova',role:'arrangement',year:2018,weight:.9,confidence:'verified',musicology_note:'唱片列乐队为各曲编曲，并另列王昱辰的附加编曲与弦乐谱。',source:cassa},
    {from:'g-city',to:'sunset-rollercoaster',role:'style',year:2025,weight:.45,confidence:'debatable',musicology_note:'美国录音学院的台湾乐团专题把日本 City Pop 列为评论参照，同时提到美国摇滚、灵魂乐与 R&B。图中保留这种跨风格的读法。',source:'https://www.grammy.com/news/taiwanese-bands-to-know-sodagreen-sunset-rollercoaster/'},
    {from:'variety',to:'xin-ai-1987',role:'adaptation',year:1987,weight:1,confidence:'verified',musicology_note:'所改编的是唱片内的《Plastic Love》，粤语版名为《寻爱》。',source:anita},
    {from:'xin-ai-1987',to:'xin-ai-2024',role:'adaptation',year:2024,weight:1,confidence:'verified',musicology_note:'Xiaolin 访谈把自己的录音追溯到梅艳芳的粤语版本。',source:xiaolin}
];
