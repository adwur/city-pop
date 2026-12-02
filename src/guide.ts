export interface Guide {
    title: string;
    reading: string;
    tabQuestion: string;
    selected: string;
    ids: readonly string[];
}

export const guides: Readonly<Record<string, Guide>> = {
    quadrant: {
        title: '哪张唱片更有海岸感？',
        tabQuestion: '听起来像什么？',
        reading: '越往上，越有日间海岸感；越往下，越接近都市夜色。先点 For You，再点 Reflections，看看两张唱片为什么相距这么远。',
        selected: 'for-you',
        ids: ['for-you', 'long-vacation', 'cobalt-hour', 'pocket-park', 'variety', 'reflections']
    },
    graph: {
        title: '林哲司如何串起三张唱片？',
        tabQuestion: '谁和谁合作？',
        reading: '从林哲司出发，沿箭头找到唱片。点一张唱片，在档案里查他写了哪首歌、担任什么角色。',
        selected: 'hayashi',
        ids: ['hayashi', 'miki', 'pocket-park', 'omega-tribe', 'aqua-city', 'anri', 'timely']
    },
    timeline: {
        title: '从新音乐到网络复兴，唱片走过了哪几代？',
        tabQuestion: '哪一代先登场？',
        reading: '从左向右读发行年代，每一行是一条音乐分支。试着从《风街浪漫》找到 2024 年的《新节目》。',
        selected: 'kazemachi-roman',
        ids: ['kazemachi-roman','for-you','variety','camera-talk','long-season','city-dive','shinbangumi']
    },
    matrix: {
        title: '当年卖得怎样，后来又怎样被听见？',
        tabQuestion: '后来如何被听见？',
        reading: '点 Reflections 看日本销量，再点 Hosono House 看整张唱片如何被重新演绎。向右读日本商绩，每一行表示后来传播的一种证据。',
        selected: 'reflections',
        ids: ['reflections','hosono-house','fantasma','sunshower','pocket-park','for-you']
    }
};

export const fullReading: Record<string,string> = {
    quadrant: '上方偏日间，下方偏夜间。左右位置表示音乐根源更接近欧美流行还是日本歌谣。位置是编者的听感判断。点标记可读具体依据。',
    graph: '箭头从来源指向作品或艺人。点一个标记，再用图表工具切换直接合作和更远的关联。',
    timeline: '从左向右读年代，同一横行属于同一分支。点一个标记查看该艺人或唱片的入谱理由。',
    matrix: '向右读日本发行期商绩，纵向看专辑再发现留下了哪种记录。两项都缺资料的唱片可在图下按名称点选。'
};
