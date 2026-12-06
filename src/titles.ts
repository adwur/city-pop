import type { AtlasNode } from './data/model';

// Kanji or Hiragana in `ja` indicates a genuinely Japanese-titled LP (24/202).
// Pure Latin or Katakana-only loanword catalog readings (178/202) use their official `en` title.
const JAPANESE_TITLE_SCRIPT = /[\u3040-\u309F\u4E00-\u9FFF]/;

function titleKey(value: string): string {
    return value
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[\s・･.'’\-_/]/g, '');
}

export function isJapaneseTitleText(ja: string): boolean {
    return JAPANESE_TITLE_SCRIPT.test(ja);
}

export function albumTitleFromFields(ja: string, en: string): string {
    return isJapaneseTitleText(ja) ? ja : en;
}

export function isJapaneseTitledAlbum(n: AtlasNode): boolean {
    return n.kind === 'album' && isJapaneseTitleText(n.ja);
}

export function displayTitle(n: AtlasNode): string {
    if (n.kind !== 'album') return n.zh;
    return isJapaneseTitledAlbum(n) ? n.ja : n.en;
}

export interface SecondaryTitleEntry {
    text: string;
    lang: 'ja' | 'en' | 'zh';
}

export function secondaryTitleEntries(n: AtlasNode): SecondaryTitleEntry[] {
    // Western-titled albums (178/202): NEVER emit forced Chinese translations (`n.zh`) or katakana noise.
    if (n.kind === 'album' && !isJapaneseTitledAlbum(n)) return [];

    const primary = displayTitle(n);
    const seen = new Set<string>([titleKey(primary)]);
    const candidates: SecondaryTitleEntry[] =
        n.kind === 'album'
            ? [
                { text: n.en, lang: 'en' },
                ...(titleKey(n.zh) !== titleKey(n.ja) ? [{ text: n.zh, lang: 'zh' as const }] : []),
            ]
            : [
                { text: n.ja, lang: 'ja' },
                { text: n.en, lang: 'en' },
            ];

    const out: SecondaryTitleEntry[] = [];
    for (const item of candidates) {
        const text = item.text.trim();
        if (!text) continue;
        const key = titleKey(text);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ text, lang: item.lang });
    }
    return out;
}

export function secondaryTitles(n: AtlasNode): string[] {
    return secondaryTitleEntries(n).map(item => item.text);
}
