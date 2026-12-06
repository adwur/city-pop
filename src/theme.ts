export const themes = {
    // DAY (日间派): Pacific Offset Paper — Hiroshi Nagai cobalt + Showa obi vermilion on warm archival stock (WCAG min > 5.0:1)
    paper: {
        bg: '#F4F1EA',
        surface: '#FAF8F3',
        panel: '#EBE6DC',
        ink: '#13161C',
        muted: '#575550',
        accent: '#1547A0',
        blue: '#0D5E6E',
        gold: '#9E381E',
        plum: '#68397D',
        line: '#D4CCC0',
    },
    // NIGHT (夜间派): Tokyo Jazz Kissa Lacquer — neutral obsidian + analog tungsten amber & harbor cyan (WCAG min > 5.0:1)
    slate: {
        bg: '#0C0D10',
        surface: '#14161B',
        panel: '#1C1F26',
        ink: '#F0ECE2',
        muted: '#9CA0AC',
        accent: '#E49C3D',
        blue: '#66C2DF',
        gold: '#E98B5A',
        plum: '#CCA1F2',
        line: '#2B2F3A',
    },
};
export type Palette = typeof themes.paper;
