export const themes = {
    paper: {
        bg: '#F7F7F2', surface: '#FDFDF8', panel: '#E8EDF0', ink: '#162335', muted: '#4D5965',
        accent: '#2047A6', blue: '#155D66', gold: '#785117', plum: '#6A4E77', line: '#BCC5CA'
    },
    slate: {
        bg: '#111B29', surface: '#172332', panel: '#223142', ink: '#F6F6ED', muted: '#BFCBD4',
        accent: '#AFCAFF', blue: '#A3D8D4', gold: '#F4C774', plum: '#E4C4EA', line: '#4E6070'
    }
};
export type Palette = typeof themes.paper;
