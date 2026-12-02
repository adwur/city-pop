export const themes = {
    paper: {
        bg: '#F4F1E9', surface: '#FAF8F2', panel: '#EAE6DB', ink: '#211F1C', muted: '#56524C',
        accent: '#9A3828', blue: '#305B62', gold: '#77531F', plum: '#76506D', line: '#C9C2B5'
    },
    slate: {
        bg: '#1D1C19', surface: '#24221F', panel: '#302D29', ink: '#F5F1E8', muted: '#CBC6B9',
        accent: '#FFAB93', blue: '#A5CDD1', gold: '#EAC386', plum: '#DEBCD1', line: '#575249'
    }
};
export type Palette = typeof themes.paper;
