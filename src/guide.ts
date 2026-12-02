export interface Guide {
    title: string;
    reading: string;
    selected: string;
    ids: readonly string[];
}

export const guides: Readonly<Record<string, Guide>> = {
    quadrant: {
        title: '六张唱片里的海岸与城市',
        reading: '往上听海岸的日间气息，往下听城市的夜色。点《For You》或《Reflections》，看两张唱片为何相隔这么远。',
        selected: 'for-you',
        ids: ['for-you', 'long-vacation', 'cobalt-hour', 'pocket-park', 'variety', 'reflections']
    },
    graph: {
        title: '林哲司的录音合作',
        reading: '从林哲司沿箭头找到唱片。点唱片查看他参与了哪首歌，以及具体的作曲或编曲署名。',
        selected: 'hayashi',
        ids: ['hayashi', 'miki', 'pocket-park', 'omega-tribe', 'aqua-city', 'anri', 'timely']
    },
    timeline: {
        title: '从新音乐到网络复兴',
        reading: '从左到右读年代，每一行是一条音乐分支。沿时间找到《风街浪漫》和 2024 年的《新节目》。',
        selected: 'kazemachi-roman',
        ids: ['kazemachi-roman','for-you','variety','camera-talk','long-season','city-dive','shinbangumi']
    },
    matrix: {
        title: '唱片的首发与再发现',
        reading: '向右读日本首发期商绩，每一行是一种后世传播记录。点《Reflections》看销量，点《Hosono House》看跨国致敬录音。',
        selected: 'reflections',
        ids: ['reflections','hosono-house','fantasma','sunshower','pocket-park','for-you']
    }
};

export const fullReading: Record<string,string> = {
    quadrant: '横向比较欧美流行与日本歌谣的影响，纵向从都市夜色走向日间海岸。点标记查看编者判断位置的依据。',
    graph: '箭头指向参与的作品或关联的艺人。点一个标记，再用图表工具选择要看几层关系。',
    timeline: '从左到右读年代，同一横行属于同一音乐分支。点标记查发行年份、合作或传播事件。',
    matrix: '横向读日本发行期商绩，纵向读专辑再发现的证据。图下的唱片目录收录资料不足的作品。'
};
