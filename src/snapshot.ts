import type { Palette } from './theme';
export function svgSnapshot(svg: SVGSVGElement, p: Palette) {
    const wasHovering = svg.classList.contains('is-hovering');
    const connected = wasHovering ? Array.from(svg.querySelectorAll('.is-connected')) : [];
    if (wasHovering) {
        svg.classList.remove('is-hovering');
        connected.forEach(node => node.classList.remove('is-connected'));
    }
    try {
        const copy = svg.cloneNode(true) as SVGSVGElement;
        copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        copy.setAttribute('width', '1000');
        copy.setAttribute('height', '532');
        copy.querySelectorAll('[tabindex]').forEach(n => n.removeAttribute('tabindex'));
        const original = [svg, ...svg.querySelectorAll('*')], clones = [copy, ...copy.querySelectorAll('*')];
        const props = ['fill', 'fill-opacity', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-dasharray', 'opacity', 'font-family', 'font-size', 'font-weight', 'paint-order', 'text-anchor'];
        original.forEach((n, i) => { const computed = getComputedStyle(n), clone = clones[i] as SVGElement; for (const key of props)
            clone.style.setProperty(key, computed.getPropertyValue(key)); });
        const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bg.setAttribute('width', '1000');
        bg.setAttribute('height', '532');
        bg.setAttribute('fill', p.surface);
        copy.prepend(bg);
        return new XMLSerializer().serializeToString(copy).replace(/var\(--(\w+)\)/g, (_, key) => p[key as keyof Palette] ?? p.ink);
    } finally {
        if (wasHovering) {
            svg.classList.add('is-hovering');
            connected.forEach(node => node.classList.add('is-connected'));
        }
    }
}
export async function pngSnapshot(source: string) {
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }));
    try {
        const img = new Image();
        img.src = url;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = 2000;
        canvas.height = 1064;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            throw Error('浏览器无法使用画布');
        ctx.drawImage(img, 0, 0, 2000, 1064);
        return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(Error('PNG 编码失败')), 'image/png'));
    }
    finally {
        URL.revokeObjectURL(url);
    }
}
