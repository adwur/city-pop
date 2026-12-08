export const themes = {
    // DAY: Crisp Japanese Gallery Cotton-Stone × Neutral Sumi Ink × Pacific Cobalt
    paper: {
        bg: '#F1F2F0',
        surface: '#FAFAFA',
        panel: '#E6E8E5',
        ink: '#16181C',
        muted: '#50555E',
        accent: '#184A8C',
        blue: '#125965',
        gold: '#A33E20',
        plum: '#683870',
        line: '#D8DBD7',
    },
    // NIGHT: Tokyo Bayshore Midnight Indigo × Warm Jazz Kissa Tungsten Gold & Ivory
    slate: {
        bg: '#111622',
        surface: '#181F2E',
        panel: '#21293B',
        ink: '#F1ECE1',
        muted: '#A3ACBE',
        accent: '#E9BD66',
        blue: '#7AC7E0',
        gold: '#EE916A',
        plum: '#CEAAF2',
        line: '#2E384D',
    },
};
export type Palette = typeof themes.paper;
