const tintCache = new Map<string, Promise<string>>();

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = 0;
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    return [h / 6, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
    const hue2rgb = (p: number, q: number, t: number) => {
        let u = t;
        if (u < 0) u += 1;
        if (u > 1) u -= 1;
        if (u < 1 / 6) return p + (q - p) * 6 * u;
        if (u < 1 / 2) return q;
        if (u < 2 / 3) return p + (q - p) * (2 / 3 - u) * 6;
        return p;
    };
    let r: number;
    let g: number;
    let b: number;
    if (s <= 0.001) {
        r = g = b = l;
    } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }
    const hex = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0');
    return '#' + hex(r) + hex(g) + hex(b);
}

function sampleDominantTint(img: HTMLImageElement): string {
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return '';
    ctx.drawImage(img, 0, 0, size, size);
    const pixels = ctx.getImageData(0, 0, size, size).data;

    const BINS = 24;
    const binWeight = new Float64Array(BINS);
    const binR = new Float64Array(BINS);
    const binG = new Float64Array(BINS);
    const binB = new Float64Array(BINS);

    let neutralWeight = 0;
    let neutralR = 0;
    let neutralG = 0;
    let neutralB = 0;

    for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
            const idx = (y * size + x) * 4;
            const a = pixels[idx + 3];
            if (a < 128) continue;
            const r = pixels[idx];
            const g = pixels[idx + 1];
            const b = pixels[idx + 2];
            const [h, s, l] = rgbToHsl(r, g, b);

            const lumaBalance = Math.max(0.05, 1 - Math.abs(l - 0.5) * 1.65);
            neutralWeight += lumaBalance;
            neutralR += r * lumaBalance;
            neutralG += g * lumaBalance;
            neutralB += b * lumaBalance;

            if (s < 0.1 || l < 0.08 || l > 0.92) continue;
            const weight = (0.3 + s * 2.4) * lumaBalance;
            const bin = Math.min(BINS - 1, Math.floor(h * BINS));
            binWeight[bin] += weight;
            binR[bin] += r * weight;
            binG[bin] += g * weight;
            binB[bin] += b * weight;
        }
    }

    let bestBin = -1;
    let bestWeight = 0;
    for (let i = 0; i < BINS; i++) {
        if (binWeight[i] > bestWeight) {
            bestWeight = binWeight[i];
            bestBin = i;
        }
    }

    let r: number;
    let g: number;
    let b: number;
    if (bestBin >= 0 && bestWeight > 0.5) {
        r = binR[bestBin] / bestWeight;
        g = binG[bestBin] / bestWeight;
        b = binB[bestBin] / bestWeight;
    } else if (neutralWeight > 0) {
        r = neutralR / neutralWeight;
        g = neutralG / neutralWeight;
        b = neutralB / neutralWeight;
    } else {
        return '';
    }

    const [h, s, l] = rgbToHsl(r, g, b);
    const mutedS = s < 0.08 ? s : Math.max(0.16, Math.min(0.44, s * 0.72));
    const balancedL = Math.max(0.36, Math.min(0.56, l));
    return hslToHex(h, mutedS, balancedL);
}

/**
 * Extracts a tastefully muted dominant hex color from a local cover image
 * using an offscreen 32×32 canvas with per-src memoization.
 */
export function extractCoverTint(imgSrc: string): Promise<string> {
    if (!imgSrc) return Promise.resolve('');
    const cached = tintCache.get(imgSrc);
    if (cached) return cached;

    const promise = (async () => {
        try {
            const img = new Image();
            img.decoding = 'async';
            img.src = imgSrc;
            await img.decode();
            if (!img.naturalWidth || !img.naturalHeight) return '';
            return sampleDominantTint(img);
        } catch {
            return '';
        }
    })();

    tintCache.set(imgSrc, promise);
    return promise;
}
