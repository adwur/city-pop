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
        title: '当年卖得好，今天也热门吗？',
        tabQuestion: '为何再次走红？',
        reading: '越往右，日本发行期的商业影响越大；越往上，当代回流关注越高。点 Reflections 和 Sunshower，对照它们的榜单、问卷或再版资料。',
        selected: 'reflections',
        ids: ['reflections','sunshower','variety','pocket-park','for-you','each-time']
    }
};

export const fullReading: Record<string,string> = {
    quadrant: '上方偏日间，下方偏夜间。左右位置表示音乐根源更接近欧美流行还是日本歌谣。点一个标记查看判断依据。',
    graph: '箭头从来源指向作品或艺人。点一个标记，再用图表工具切换直接合作和更远的关联。',
    timeline: '从左向右读年代，同一横行属于同一分支。点一个标记查看该艺人或唱片的入谱理由。',
    matrix: '向右读发行期商绩，向上读当代传播。没有可核查资料的唱片放在「资料不足」一栏。'
};
