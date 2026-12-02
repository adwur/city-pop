import { svgSnapshot, pngSnapshot } from './snapshot';
import { bindCamera, home, zoom, directional } from './camera';
import { bindLasso } from './lasso';
import { hubEdges, creditRoles, shortest } from './network';
import { nodes as baseNodes, edges as baseEdges } from './data/catalog';
import { applyPatch, emptyPatch, download } from './patch';
let patch = emptyPatch(), patchMessage = '', nodes = baseNodes, edges = baseEdges;
try {
    const raw = localStorage.getItem('lineage-atlas-patch');
    if (raw) {
        const applied = applyPatch(nodes, edges, JSON.parse(raw));
        patch = applied.patch;
        nodes = applied.nodes;
        edges = applied.edges;
    }
}
catch {
    patchMessage = '本地存储不可用或补丁无效，已载入基础知识库。';
}
import { branches, roles, markets } from './data/model';
import type { AtlasNode } from './data/model';
import { query, createIndex } from './engine';
import { chart, html, kindNames } from './chart';
import { decode, encode, views, initial, pin } from './state';
import type { State } from './state';
import { themes } from './theme';
let db = new Map(nodes.map(n => [n.id, n]));
let index = createIndex(nodes);
let s = decode(location.hash);
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as T;
const icons: Record<string, string> = { quadrant: 'M3 12H21M12 3V21 M6 8h1m10 8h1m-11 2h1m8-12h1', matrix: 'M3 3v18h18 M8 15h2v2H8z M14 7h2v2h-2z', timeline: 'M3 6H21M3 12H21M3 18H21M7 4v4m7 2v4m3 2v4', graph: 'M5 16L11 5 19 13 5 16 M11 5l3 14 M4 15h2m4-11h2m6 8h2' };
const names: Record<string, string> = { quadrant: 'Quadrant Atlas', graph: 'Lineage Graph', timeline: 'Epoch Timeline', matrix: 'Canon vs. Commercial' };
const descriptions: Record<string, string> = { quadrant: '横轴从欧美音乐根源走向日本本土歌谣，纵轴从夜间都市走向日间海岸。引线连接原始坐标与避让后的节点。金色轨迹为逐年累计的艺人与专辑样本重心。', matrix: '横向为发行期日本商绩，纵向为复兴关注度代理。资料包括榜位、问卷、单曲传播与 Last.fm 累计听众，各卡片注明年份和口径。资料不足单列；同格排列仅为避让，细微位置没有额外含义。', timeline: '1970 年代奠基、1978–1986 鼎盛、1987 至 1990 年代分化、2010 年后回流。横轴为入谱年，七条泳道标出分支；线段表示入选的跨分支关联。', graph: '箭头从来源指向作品或风格。选择节点可查看关联署名与风格判断。' };
const confidence = { verified: '有据可查', consensus: '常见判断', debatable: '归类有争议' };
function gauge(title: string, v: number) { return '<div class="gauge">' + title + '<span>' + (v > 0 ? '+' : '') + v + '</span><i><b style="left:' + ((v + 100) / 2) + '%"></b></i></div>'; }
function card(n: AtlasNode) {
    const rel = edges.filter(e => e.from === n.id || e.to === n.id);
    const chips = (list: typeof rel) => list.map(e => { const id = e.from === n.id ? e.to : e.from; return '<button data-node="' + html(id) + '" title="' + html(e.musicology_note) + '">' + html(db.get(id)?.zh) + ' · ' + roles[e.role] + '</button>'; }).join('');
    const works = rel.filter(e => e.role === 'artist'), credits = rel.filter(e => ['lyrics', 'composition', 'arrangement', 'production', 'bass', 'guitar', 'drums', 'member'].includes(e.role));
    return '<p class="kicker">研究卡 · ' + kindNames[n.kind] + '</p><h3>' + html(n.zh) + '</h3><p class="en">' + html(n.en) + '</p><p class="meta">' + n.year + ' · ' + html(n.branch) + ' · ' + confidence[n.confidence] + '</p><h4 class="sectionTitle">双轴读数</h4>' + gauge('洋乐 ↔ 邦乐', n.x) + gauge('夜间 ↔ 日间', n.y) + '<h4 class="sectionTitle">听感与归类</h4><p>' + html(n.musicology_note) + '</p>' + (n.kind === 'album' ? '<h4 class="sectionTitle">发行与回流</h4><p class="meta">发行当年 ' + markets[n.commercial!] + ' · 当代回流 ' + markets[n.revival!] + '</p><p>' + html(n.market_note) + '</p>' + (n.commercial_source ? '<a class="source" href="' + html(n.commercial_source) + '" target="_blank" rel="noreferrer">商绩资料 ↗</a> ' : '') + (n.market_source ? '<a class="source" href="' + html(n.market_source) + '" target="_blank" rel="noreferrer">市场资料 ↗</a>' : '') : '') + '<a class="source" target="_blank" rel="noreferrer" href="' + html(n.source) + '">查阅资料 ↗</a>' + (works.length ? '<h4 class="sectionTitle">作品与主艺人</h4><div class="chips">' + chips(works) + '</div>' : '') + (credits.length ? '<h4 class="sectionTitle">幕后与团员</h4><div class="chips">' + chips(credits) + '</div>' : '');
}
function update(part: Partial<State>) { s = { ...s, ...part }; history.replaceState(null, '', encode(s)); render(); }
let camera = home(), cameraView = s.view;
let pathDirected = false;
let lassoOn = false, lassoIds: string[] = [];
let playTimer: ReturnType<typeof setInterval> | undefined, lastYear = s.year;
function stopPlay() { if (playTimer !== undefined) {
    clearInterval(playTimer);
    playTimer = undefined;
} }
function render() {
    const oldCenter = document.querySelector<SVGCircleElement>('#centroid');
    const oldXY = oldCenter ? [oldCenter.cx.baseVal.value, oldCenter.cy.baseVal.value] : undefined;
    const palette = s.theme === 'slate' ? themes.slate : themes.paper;
    for (const [k, v] of Object.entries(palette))
        document.documentElement.style.setProperty('--' + k, v);
    el<HTMLInputElement>('search').value = s.query;
    el<HTMLSelectElement>('kind').value = s.kind;
    el<HTMLSelectElement>('branch').value = s.branch;
    el<HTMLInputElement>('year').value = String(s.year);
    el('yearOut').textContent = String(s.year);
    el('theme').setAttribute('aria-label', s.theme === 'slate' ? '切换纸感日间主题' : '切换低蓝光暮色主题');
    el('views').innerHTML = Object.entries(views).map(([key, name]) => '<button data-view="' + key + '" aria-pressed="' + (s.view === key) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="' + icons[key] + '"/></svg>' + name + '</button>').join('');
    const effectiveEdges = s.hub ? hubEdges(edges, s.hub) : edges;
    if (s.hub) {
        const works = new Set(effectiveEdges.filter(e => db.get(e.to)?.kind === 'album').map(e => e.to));
        effectiveEdges.push(...edges.filter(e => e.role === 'artist' && works.has(e.to)));
    }
    const eligible = s.hub ? new Set([s.hub, ...effectiveEdges.flatMap(e => [e.from, e.to])]) : undefined;
    const filtered = query(index, s).filter(n => (!eligible || eligible.has(n.id)) && (s.view !== 'matrix' || n.kind === 'album'));
    el('viewEn').textContent = names[s.view];
    el('viewTitle').textContent = views[s.view];
    el('count').textContent = filtered.length + ' / ' + nodes.length + ' 节点';
    el('caption').textContent = descriptions[s.view];
    el('canvas').innerHTML = filtered.length ? chart(filtered, effectiveEdges, s, db).svg : '<div class="empty">没有符合条件的节点。可调整年份、分支或搜索词。</div>';
    const chosen = db.get(s.selected);
    el('detail').innerHTML = chosen ? card(chosen) : '<p>选择图中节点查看研究卡。</p>';
    el('chartTools').innerHTML = s.view === 'graph' ? [0, 1, 2].map(d => '<button data-depth="' + d + '" aria-pressed="' + (s.depth === d) + '">' + (d ? d + ' 跳邻域' : '完整网络') + '</button>').join('') : '';
    const hubs = nodes.filter(n => n.kind === 'artist' && edges.some(e => e.from === n.id && creditRoles.has(e.role))).sort((a, b) => a.zh.localeCompare(b.zh, 'zh'));
    el('filterExtra').innerHTML = '<label>幕后枢纽 <select id="hub"><option value="">全部关联</option>' + hubs.map(n => '<option value="' + html(n.id) + '" ' + (n.id === s.hub ? 'selected' : '') + '>' + html(n.zh) + '</option>').join('') + '</select></label>';
    el('hub').onchange = e => { const hub = (e.target as HTMLSelectElement).value; update({ hub, selected: hub || s.selected, view: hub ? 'graph' : s.view }); };
    el('extra').innerHTML = s.query && filtered.length ? '<section class="sheet"><h4>检索结果 · ' + filtered.length + '</h4><div class="chips">' + filtered.slice(0, 40).map(n => '<button data-node="' + html(n.id) + '">' + html(n.zh) + ' · ' + n.year + '</button>').join('') + '</div></section>' : '';
    if (s.view === 'quadrant' && oldXY && lastYear !== s.year && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const mark = document.querySelector<SVGCircleElement>('#centroid');
        if (mark) {
            const dx = oldXY[0] - mark.cx.baseVal.value, dy = oldXY[1] - mark.cy.baseVal.value;
            mark.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(0,0)' }], { duration: 240, easing: 'ease-out' });
        }
    }
    lastYear = s.year;
    el('filterExtra').insertAdjacentHTML('beforeend', '<button id="play" aria-pressed="' + (playTimer !== undefined) + '">' + (playTimer === undefined ? '▷ 播放年代' : '暂停播放') + '</button>');
    el('play').onclick = () => { if (playTimer !== undefined) {
        stopPlay();
        render();
        return;
    } if (s.year >= 2025)
        update({ year: 1970 }); playTimer = setInterval(() => { if (s.year >= 2025) {
        stopPlay();
        render();
    }
    else
        update({ year: s.year + 1 }); }, 420); render(); };
    const pinned = s.pins.filter(id => db.has(id));
    el('detail').classList.toggle('comparison', pinned.length === 2);
    document.querySelector('.workspace')!.classList.toggle('comparing', pinned.length === 2);
    if (pinned.length === 2)
        el('detail').innerHTML = '';
    if (chosen)
        el('detail').insertAdjacentHTML('afterbegin', '<div class="pinBar"><button id="pinCurrent">' + (pinned.includes(chosen.id) ? '取消固定' : '固定对比') + ' · ' + html(chosen.zh) + '</button><small>' + pinned.length + ' / 2</small></div>');
    if (pinned.length) {
        el('detail').insertAdjacentHTML('beforeend', '<h4 class="sectionTitle">已固定的对比</h4><div class="compareGrid">' + pinned.map(id => '<article><button data-unpin="' + html(id) + '" aria-label="移除 ' + html(db.get(id)!.zh) + '">移除</button>' + card(db.get(id)!) + '</article>').join('') + '</div>');
    }
    if (chosen)
        el('pinCurrent').onclick = () => update({ pins: pin(s.pins, chosen.id) });
    if (s.view === 'quadrant') {
        el('chartTools').insertAdjacentHTML('beforeend', '<button id="lassoBtn" aria-pressed="' + lassoOn + '">圈选对比</button>');
        el('lassoBtn').onclick = () => { lassoOn = !lassoOn; lassoIds = []; render(); };
        const svg = document.querySelector<SVGSVGElement>('#plot');
        if (lassoOn && svg)
            bindLasso(svg, ids => { lassoIds = ids; lassoOn = false; render(); });
        if (lassoIds.length)
            el('extra').insertAdjacentHTML('afterbegin', '<section class="sheet"><h4>圈选 ' + lassoIds.length + ' 项 · 选择节点固定对比</h4><div class="chips">' + lassoIds.filter(id => db.has(id)).map(id => '<button data-pin="' + html(id) + '" aria-pressed="' + s.pins.includes(id) + '">' + html(db.get(id)!.zh) + '</button>').join('') + '</div></section>');
    }
    if (pinned.length === 2) {
        const route = shortest(pinned[0], pinned[1], edges, pathDirected);
        el('detail').insertAdjacentHTML('beforeend', '<h4 class="sectionTitle">最短关联链</h4><button id="pathMode" aria-pressed="' + pathDirected + '">' + (pathDirected ? '严格顺向' : '允许反向遍历') + '</button><p class="muted">检索完整知识库，箭头保留史料中的关系方向。</p>' + (route ? '<ol class="pathList">' + route.map(e => '<li>' + html(db.get(e.from)!.zh) + ' → ' + html(db.get(e.to)!.zh) + '<br><small>' + roles[e.role] + ' · ' + e.year + ' · ' + confidence[e.confidence] + '</small></li>').join('') + '</ol>' : '<p>这两个节点之间没有符合方向条件的链路。</p>'));
        el('pathMode').onclick = () => { pathDirected = !pathDirected; render(); };
    }
    el('extra').insertAdjacentHTML('beforeend', '<details class="sheet" id="notebook"><summary>研究笔记与数据补丁</summary><p class="muted">记录当前节点，或以 JSON 导入新节点及带出处的关系。数据保存在此浏览器。</p><label>个人笔记 · ' + html(chosen?.zh ?? '未选择') + '<textarea id="note" maxlength="8000">' + html(patch.notes[s.selected] ?? '') + '</textarea></label><div class="tools"><button id="saveNote">保存笔记</button><button id="exportPatch">导出 JSON</button><label>导入 JSON <input id="importPatch" type="file" accept=".json,application/json"></label></div><p role="status" id="noteStatus">' + html(patchMessage) + '</p></details>');
    function persist(value: unknown) { const accepted = applyPatch(baseNodes, baseEdges, value); localStorage.setItem('lineage-atlas-patch', JSON.stringify(accepted.patch)); patch = accepted.patch; nodes = accepted.nodes; edges = accepted.edges; db = new Map(nodes.map(n => [n.id, n])); index = createIndex(nodes); updateStats(); }
    el('saveNote').onclick = () => { try {
        persist({ ...patch, notes: { ...patch.notes, [s.selected]: el<HTMLTextAreaElement>('note').value } });
        patchMessage = '笔记已保存';
    }
    catch (e) {
        patchMessage = String(e);
    } el('noteStatus').textContent = patchMessage; };
    el('exportPatch').onclick = () => download(new Blob([JSON.stringify(patch, null, 2)], { type: 'application/json' }), 'lineage-patch.json');
    el('importPatch').onchange = async (e) => { const file = (e.target as HTMLInputElement).files?.[0]; if (!file)
        return; try {
        if (file.size > 2000000)
            throw Error('文件过大');
        persist(JSON.parse(await file.text()));
        patchMessage = '补丁已验证并保存';
        render();
        el<HTMLDetailsElement>('notebook').open = true;
    }
    catch (err) {
        el('noteStatus').textContent = String(err);
    } };
    if (cameraView !== s.view) {
        camera = home();
        cameraView = s.view;
    }
    const activeSvg = document.querySelector<SVGSVGElement>('#plot');
    if (activeSvg) {
        const marks = Array.from(activeSvg.querySelectorAll<SVGGElement>('.mark'));
        marks.forEach((m, i) => m.setAttribute('tabindex', m.dataset.node === s.selected || (!marks.some(v => v.dataset.node === s.selected) && i === 0) ? '0' : '-1'));
        bindCamera(activeSvg, camera, lassoOn && s.view === 'quadrant', c => { camera = c; });
        activeSvg.addEventListener('keydown', e => {
            const d: Record<string, [
                number,
                number
            ]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
            const id = (e.target as SVGElement).dataset.node;
            if (!id || !d[e.key])
                return;
            e.preventDefault();
            const pos = marks.map(m => { const v = m.transform.baseVal.getItem(0).matrix; return { id: m.dataset.node!, x: v.e, y: v.f }; });
            const next = directional(pos, id, ...d[e.key]);
            marks.forEach(m => m.setAttribute('tabindex', m.dataset.node === next ? '0' : '-1'));
            marks.find(m => m.dataset.node === next)?.focus();
        });
        el('chartTools').insertAdjacentHTML('beforeend', '<button data-zoom="in" aria-label="放大图谱">＋</button><button data-zoom="out" aria-label="缩小图谱">−</button><button data-zoom="home">复位视野</button>');
    }
    if (activeSvg) {
        el('chartTools').insertAdjacentHTML('beforeend', '<button id="exportSvg" title="保存矢量快照">SVG</button><button id="exportPng" title="保存高清图像">PNG</button><span id="exportStatus" role="status"></span>');
        const snap = () => svgSnapshot(activeSvg, palette), name = 'lineage-' + s.view + '-' + s.year;
        el('exportSvg').onclick = () => download(new Blob([snap()], { type: 'image/svg+xml' }), name + '.svg');
        el('exportPng').onclick = async () => { try {
            const blob = await pngSnapshot(snap());
            download(blob, name + '.png');
            el('exportStatus').textContent = 'PNG 已生成';
        }
        catch (err) {
            el('exportStatus').textContent = String(err);
        } };
    }
    el('extra').insertAdjacentHTML('beforeend', '<details class="sheet mobileIndex"><summary>当前视图的节点索引 · ' + filtered.length + '</summary><div class="chips">' + filtered.map(n => '<button data-node="' + html(n.id) + '">' + html(n.zh) + ' · ' + n.year + '</button>').join('') + '</div></details>');
    if (chosen && !filtered.some(n => n.id === chosen.id))
        el('detail').insertAdjacentHTML('afterbegin', '<p class="muted">当前研究卡位于筛选范围之外。</p>');
    el('filterExtra').insertAdjacentHTML('beforeend', '<label>置信度 <select id="certainty"><option value="">全部证据</option>' + Object.entries(confidence).map(([k, v]) => '<option value="' + k + '" ' + (s.certainty === k ? 'selected' : '') + '>' + v + '</option>').join('') + '</select></label>');
    el('certainty').onchange = e => update({ certainty: (e.target as HTMLSelectElement).value });
    if (chosen) {
        const related = edges.filter(e => e.from === chosen.id || e.to === chosen.id);
        el('detail').insertAdjacentHTML('beforeend', '<details class="evidence"><summary>关系与出处 · ' + related.length + '</summary>' + related.map(e => '<article><b>' + html(db.get(e.from)!.zh) + ' → ' + html(db.get(e.to)!.zh) + '</b><p class="meta">' + e.year + ' · ' + roles[e.role] + ' · 权重 ' + e.weight + ' · ' + confidence[e.confidence] + '</p><p>' + html(e.musicology_note) + '</p><a class="source" href="' + html(e.source) + '" target="_blank" rel="noreferrer">关系出处 ↗</a></article>').join('') + '</details>');
    }
    // view controls
}
el('branch').innerHTML = '<option value="">全部分支</option>' + branches.map(b => '<option>' + b + '</option>').join('');
function updateStats() {
    el('stats').innerHTML = [['艺人与幕后', nodes.filter(n => n.kind === 'artist').length], ['里程碑唱片', nodes.filter(n => n.kind === 'album').length], ['谱系关联', edges.length]].map(([l, v]) => '<div><strong>' + v + '</strong><small>' + l + '</small></div>').join('');
}
updateStats();
el('theme').onclick = () => update({ theme: s.theme === 'slate' ? 'paper' : 'slate' });
el('clear').onclick = () => update({ kind: '', branch: '', query: '', year: 2025, hub: '', certainty: '' });
el('search').oninput = e => update({ query: (e.target as HTMLInputElement).value });
el('kind').onchange = e => update({ kind: (e.target as HTMLSelectElement).value });
el('branch').onchange = e => update({ branch: (e.target as HTMLSelectElement).value });
el('year').oninput = e => update({ year: Number((e.target as HTMLInputElement).value) });
document.addEventListener('click', e => {
    const zb = (e.target as Element).closest<HTMLElement>('[data-zoom]');
    if (zb) {
        camera = zb.dataset.zoom === 'home' ? home() : zoom(camera, zb.dataset.zoom === 'in' ? 1.25 : .8);
        render();
        el('chartTools').querySelector<HTMLButtonElement>('[data-zoom="' + zb.dataset.zoom + '"]')?.focus();
    }
    const picked = (e.target as Element).closest<HTMLElement>('[data-pin]');
    if (picked)
        update({ pins: pin(s.pins, picked.dataset.pin!) });
    const unpin = (e.target as Element).closest<HTMLElement>('[data-unpin]');
    if (unpin)
        update({ pins: s.pins.filter(id => id !== unpin.dataset.unpin) });
    const depth = (e.target as Element).closest<HTMLElement>('[data-depth]');
    if (depth)
        update({ depth: Number(depth.dataset.depth) });
    const t = (e.target as Element).closest<HTMLElement>('[data-node],[data-view]');
    if (t?.dataset.node)
        update({ selected: t.dataset.node });
    if (t?.dataset.view) {
        const view = t.dataset.view;
        update({ view, selected: view === 'matrix' && db.get(s.selected)?.kind !== 'album' ? 'reflections' : s.selected });
        document.querySelector<HTMLButtonElement>('[data-view="' + view + '"]')?.focus({ preventScroll: true });
    }
});
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test((e.target as Element).tagName))
    return; if (e.key === 't')
    el('theme').click(); if (e.key === '/') {
    e.preventDefault();
    el('search').focus();
} if (['Enter', ' '].includes(e.key)) {
    const id = (e.target as HTMLElement).dataset?.node;
    if (id) {
        e.preventDefault();
        update({ selected: id });
        document.querySelector<SVGGElement>('.mark[data-node="' + CSS.escape(id) + '"]')?.focus();
    }
} });
window.addEventListener('hashchange', () => { s = decode(location.hash); render(); });
render();
