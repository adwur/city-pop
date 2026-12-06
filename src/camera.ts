export interface Camera {
    scale: number;
    x: number;
    y: number;
}
export interface CameraController {
    set(next: Camera): void;
    get(): Camera;
}
export const home = (): Camera => ({ scale: 1, x: 0, y: 0 });
export function zoom(c: Camera, f: number, x = 500, y = 266) { const scale = Math.max(.65, Math.min(4, c.scale * f)), ratio = scale / c.scale; return { scale, x: x - (x - c.x) * ratio, y: y - (y - c.y) * ratio }; }
export function directional(items: {
    id: string;
    x: number;
    y: number;
}[], id: string, dx: number, dy: number) {
    const start = items.find(v => v.id === id);
    if (!start)
        return items[0]?.id;
    let best = '', cost = Infinity;
    for (const p of items) {
        const x = p.x - start.x, y = p.y - start.y, forward = x * dx + y * dy;
        if (forward <= 0)
            continue;
        const c = forward + Math.abs(x * dy - y * dx) * 3;
        if (c < cost) {
            best = p.id;
            cost = c;
        }
    }
    return best || id;
}
export function bindCamera(
    svg: SVGSVGElement,
    camera: Camera,
    lasso: boolean,
    notify: (c: Camera) => void,
    onDragStart?: () => void
): CameraController {
    const scene = svg.querySelector<SVGGElement>('#scene')!;
    let c = camera, raf = 0;
    const apply = (v: Camera) => { c = v; scene.setAttribute('transform', 'translate(' + v.x + ' ' + v.y + ') scale(' + v.scale + ')'); notify(v); };
    apply(c);
    const controller: CameraController = {
        set(next: Camera) {
            cancelAnimationFrame(raf);
            apply(next);
        },
        get: () => c
    };
    if (lasso)
        return controller;
    const point = (e: MouseEvent) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    let prev: DOMPoint | undefined, first: DOMPoint | undefined, drag = false, vx = 0, vy = 0;
    svg.onpointerdown = e => { if (e.button !== 0)
        return; cancelAnimationFrame(raf); prev = first = point(e); drag = false; vx = vy = 0; };
    svg.onpointermove = e => { if (!prev || !first)
        return; const p = point(e); if (!drag && Math.hypot(p.x - first.x, p.y - first.y) < 5)
        return; if (!drag) {
        svg.setPointerCapture(e.pointerId);
        onDragStart?.();
    } drag = true; vx = p.x - prev.x; vy = p.y - prev.y; prev = p; apply({ ...c, x: c.x + vx, y: c.y + vy }); };
    svg.onpointerup = () => { prev = undefined; if (!drag || matchMedia('(prefers-reduced-motion: reduce)').matches)
        return; function decay() { if (!svg.isConnected)
        return; vx *= .77; vy *= .77; if (Math.hypot(vx, vy) < .25)
        return; apply({ ...c, x: c.x + vx, y: c.y + vy }); raf = requestAnimationFrame(decay); } decay(); };
    svg.onpointercancel = () => { prev = undefined; drag = false; cancelAnimationFrame(raf); };
    svg.addEventListener('click', e => { if (drag) {
        e.stopPropagation();
        drag = false;
    } }, true);
    svg.onwheel = e => { if (!e.ctrlKey && !e.metaKey)
        return; e.preventDefault(); const p = point(e); apply(zoom(c, e.deltaY < 0 ? 1.12 : 1 / 1.12, p.x, p.y)); };
    return controller;
}
