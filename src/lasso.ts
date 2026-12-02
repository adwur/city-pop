export interface XY {
    x: number;
    y: number;
}
export function inside(p: XY, poly: XY[]) { if (poly.length < 3)
    return false; let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x)
        hit = !hit;
} return hit; }
export function bindLasso(svg: SVGSVGElement, done: (ids: string[]) => void) {
    svg.style.touchAction = 'none';
    let pts: XY[] = [], pointer = -1;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    line.setAttribute('class', 'lasso');
    svg.append(line);
    function coord(e: PointerEvent) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); return { x: p.x, y: p.y }; }
    svg.onpointerdown = e => { if (e.button !== 0)
        return; pointer = e.pointerId; pts = [coord(e)]; svg.setPointerCapture(pointer); e.preventDefault(); };
    svg.onpointermove = e => { if (e.pointerId === pointer) {
        pts.push(coord(e));
        line.setAttribute('points', pts.map(p => p.x + ',' + p.y).join(' '));
    } };
    svg.onpointerup = e => { if (pointer !== e.pointerId)
        return; pointer = -1; pts.push(coord(e)); const ids = Array.from(svg.querySelectorAll<SVGGElement>('.mark')).filter(m => { const xy = new DOMPoint().matrixTransform(m.getScreenCTM()!).matrixTransform(svg.getScreenCTM()!.inverse()); return inside(xy, pts); }).map(m => m.dataset.node!); done(ids); };
    svg.onpointercancel = () => { pointer = -1; pts = []; line.removeAttribute('points'); };
}
