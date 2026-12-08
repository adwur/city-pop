export interface Guide {
    title: string;
    selected: string;
    ids: readonly string[];
}

export const guides: Readonly<Record<string, Guide>> = {
    quadrant: {
        title: '海岸与都市',
        selected: 'for-you',
        ids: ['for-you', 'long-vacation', 'cobalt-hour', 'pocket-park', 'variety', 'reflections']
    },
    graph: {
        title: '林哲司的录音合作',
        selected: 'hayashi',
        ids: ['hayashi', 'miki', 'pocket-park', 'omega-tribe', 'aqua-city', 'anri', 'timely']
    },
    timeline: {
        title: '唱片年表（1971–2024）',
        selected: 'kazemachi-roman',
        ids: ['kazemachi-roman','for-you','variety','camera-talk','long-season','city-dive','shinbangumi']
    },
    matrix: {
        title: '首发成绩与当代回流',
        selected: 'reflections',
        ids: ['reflections','hosono-house','fantasma','sunshower','pocket-park','for-you']
    }
};
