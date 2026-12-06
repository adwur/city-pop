import { directory, trackCount } from './directory';
import { editions } from './data/listening-index';
import { marketGroups } from './market';
import { activateCardTab, card } from './detail';
import type { AlbumCover, DetailTab } from './detail';
import { guides } from './guide';
import { svgSnapshot, pngSnapshot } from './snapshot';
import { bindCamera, home, zoom, directional } from './camera';
import type { CameraController } from './camera';
import { bindLasso } from './lasso';
import { hubEdges, creditRoles, shortest } from './network';
import { nodes, edges } from './data/catalog';
import { download } from './patch';
import { branches, roles } from './data/model';
import type { AtlasNode } from './data/model';
import { query, createIndex } from './engine';
import { chart, html } from './chart';
import { decode, encode, views, pin } from './state';
import type { State, Surface } from './state';
import { themes } from './theme';
import { displayTitle } from './titles';
import { crateFilters, subgenreFilters, crateSorts, filterAlbums, renderCrateGrid, renderCrateTable } from './crate';
import type { CrateFilter, SubgenreFilter, CrateSort } from './crate';
import { listeningTrails, resolveTrailStops, renderStoriesHome, renderStoryReader } from './trails';
import { extractCoverTint } from './ui/ambient';

const db = new Map(nodes.map(n => [n.id, n]));
const index = createIndex(nodes);
let s: State = decode(location.hash);

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as T;
const maybeEl = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;
const albumArt = new Map<string, AlbumCover>(Object.entries(JSON.parse(el('albumArt').textContent!)));

const chartNotes: Record<string, string> = {
    quadrant: '听感坐标由编者判断。标记挪开时，细线连回原坐标。',
    matrix: '首发成绩取日本专辑榜位或有统计时段的销量。再发现按证据类型分行，同格内的位置只为排版。',
    timeline: '唱片用原版发行年，事件用发生年，艺人与流派用入谱年。',
    graph: ''
};
const confidence = { verified: '有据可查', consensus: '常见判断', debatable: '归类有争议' };
const shortKind: Record<AtlasNode['kind'], string> = { artist: '艺人', album: '专辑', genre: '流派', event: '事件' };

interface NavEntry {
    id: string;
    surface: Surface;
    view: State['view'];
    scope: State['scope'];
    story: string;
    tab: DetailTab;
}

const navHistory: NavEntry[] = [];
let detailTab: DetailTab = defaultTabFor(db.get(s.selected), s.surface, s.view);
const compareTabs = new Map<string, DetailTab>();

// Crate local state
let crateMood: CrateFilter = 'all';
let crateSubgenre: SubgenreFilter = '';
let crateBranch = '';
let crateSort: CrateSort = 'canonical';
let crateLayout: 'grid' | 'index' = 'grid';
let currentCrateIds: string[] = [];
let lastCrateKey = '';

// Stories local state
let activeStoryStopId = '';
let lastStoryKey = '';

// Top-layer dialog & inspection state
const inspectorDialog = el<HTMLDialogElement>('inspectorDialog');
const compareDialog = el<HTMLDialogElement>('compareDialog');
const colophonDialog = el<HTMLDialogElement>('colophonDialog');
let inspectorOpen = location.hash.includes('selected=') && s.surface !== 'chart' && s.surface !== 'stories';
let inspectorReturnFocus: HTMLElement | null = null;
let compareReturnFocus: HTMLElement | null = null;
let colophonReturnFocus: HTMLElement | null = null;
let suppressInspectorFocusReturn = false;
let suppressCompareFocusReturn = false;
let suppressColophonFocusReturn = false;

let tintSeq = 0;

// Search & Chart interactive state
let searchActive = false;
let searchIndex = -1;
let visibleIds = new Set<string>();
let camera = home();
let cameraView = s.view;
let cameraCtrl: CameraController | undefined;
let pathDirected = false;
let lassoOn = false;
let lassoIds: string[] = [];
let playTimer: ReturnType<typeof setInterval> | undefined;
let lastYear = s.year;
let hoveredId = '';

type ViewTransitionLike = { finished: Promise<void> };

function isCompactChartViewport() {
    return matchMedia('(max-width: 680px)').matches;
}

function usesDockedInspector() {
    return s.surface === 'chart' && !isCompactChartViewport();
}

function defaultTabFor(node: AtlasNode | undefined, surface: Surface, view: State['view']): DetailTab {
    return surface === 'chart' && view === 'matrix' && node?.kind === 'album' ? 'market' : 'overview';
}

function mainArtistOf(node: AtlasNode): AtlasNode | undefined {
    if (node.kind !== 'album') return undefined;
    const artistId = edges.find(e => e.role === 'artist' && e.to === node.id)?.from;
    return artistId ? db.get(artistId) : undefined;
}

function announce(message: string) {
    const live = el('liveAnnouncer');
    live.textContent = '';
    requestAnimationFrame(() => { live.textContent = message; });
}

function hidePopoverSafe(id: string) {
    const pop = maybeEl(id) as (HTMLElement & { hidePopover?: () => void }) | null;
    if (!pop) return;
    try {
        if (pop.matches(':popover-open')) pop.hidePopover?.();
    } catch {
        // Ignore engines without popover pseudo-class
    }
}

function runWithViewTransition(run: () => void, sharedSleeveEl?: HTMLElement | null) {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => ViewTransitionLike };
    if (typeof doc.startViewTransition !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        run();
        return;
    }
    const source = sharedSleeveEl && sharedSleeveEl.isConnected ? sharedSleeveEl : null;
    if (source) source.style.viewTransitionName = 'active-sleeve';
    try {
        const vt = doc.startViewTransition(() => {
            if (source) source.style.viewTransitionName = '';
            run();
            if (source && inspectorDialog.open) {
                const targetCover = inspectorDialog.querySelector<HTMLElement>('img.record-cover');
                if (targetCover) targetCover.style.viewTransitionName = 'active-sleeve';
            }
        });
        vt.finished.finally(() => {
            if (source) source.style.viewTransitionName = '';
            document.querySelectorAll<HTMLElement>('[style*="active-sleeve"]').forEach(node => {
                node.style.viewTransitionName = '';
            });
        });
    } catch {
        if (source) source.style.viewTransitionName = '';
        run();
    }
}

function restoreFocusSafe(target: HTMLElement | null) {
    if (target && target.isConnected && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
    }
}

function closeDialogSilently(dialog: HTMLDialogElement) {
    if (!dialog.open) return;
    if (dialog === inspectorDialog) {
        suppressInspectorFocusReturn = true;
        inspectorOpen = false;
    } else if (dialog === compareDialog) {
        suppressCompareFocusReturn = true;
    } else if (dialog === colophonDialog) {
        suppressColophonFocusReturn = true;
    }
    dialog.close();
}

function openInspectorDialog(returnFocusEl?: HTMLElement | null) {
    closeDialogSilently(compareDialog);
    closeDialogSilently(colophonDialog);
    if (!inspectorDialog.open) {
        inspectorReturnFocus = returnFocusEl ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
        inspectorDialog.showModal();
    }
}

function openCompareDialog(returnFocusEl?: HTMLElement | null) {
    closeDialogSilently(inspectorDialog);
    closeDialogSilently(colophonDialog);
    if (!compareDialog.open) {
        compareReturnFocus = returnFocusEl ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
        compareDialog.showModal();
    }
}

function openColophonDialog(returnFocusEl?: HTMLElement | null) {
    closeDialogSilently(inspectorDialog);
    closeDialogSilently(compareDialog);
    if (!colophonDialog.open) {
        colophonReturnFocus = returnFocusEl ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
        colophonDialog.showModal();
    }
    el('closeColophon').focus({ preventScroll: true });
}

function closeInspector(restoreFocus = true) {
    inspectorOpen = false;
    if (!restoreFocus) suppressInspectorFocusReturn = true;
    if (inspectorDialog.open) {
        inspectorDialog.close();
    } else {
        el('detail').replaceChildren();
        inspectorDialog.style.removeProperty('--sleeve-tint');
        syncCratePressedState();
    }
}

function bindBackdropFallback(dialog: HTMLDialogElement) {
    let downOnBackdrop = false;
    dialog.addEventListener('pointerdown', e => {
        if (e.target !== dialog) {
            downOnBackdrop = false;
            return;
        }
        const rect = dialog.getBoundingClientRect();
        downOnBackdrop = e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
    });
    dialog.addEventListener('click', e => {
        if (e.target === dialog && downOnBackdrop && dialog.open) {
            downOnBackdrop = false;
            dialog.close();
        }
    });
}

bindBackdropFallback(inspectorDialog);
bindBackdropFallback(compareDialog);
bindBackdropFallback(colophonDialog);

inspectorDialog.addEventListener('close', () => {
    inspectorOpen = false;
    el('detail').replaceChildren();
    inspectorDialog.style.removeProperty('--sleeve-tint');
    syncCratePressedState();
    const shouldRestore = !suppressInspectorFocusReturn;
    suppressInspectorFocusReturn = false;
    const prevFocus = inspectorReturnFocus;
    inspectorReturnFocus = null;
    if (shouldRestore) {
        if (s.surface === 'crate' && s.selected) {
            const cardBtn = el('crateViewport').querySelector<HTMLElement>('button[data-crate-node="' + CSS.escape(s.selected) + '"]');
            if (cardBtn) {
                cardBtn.focus({ preventScroll: true });
                return;
            }
        }
        restoreFocusSafe(prevFocus);
    }
});

compareDialog.addEventListener('close', () => {
    const shouldRestore = !suppressCompareFocusReturn;
    suppressCompareFocusReturn = false;
    const prevFocus = compareReturnFocus;
    compareReturnFocus = null;
    if (shouldRestore) restoreFocusSafe(prevFocus);
});

colophonDialog.addEventListener('close', () => {
    const shouldRestore = !suppressColophonFocusReturn;
    suppressColophonFocusReturn = false;
    const prevFocus = colophonReturnFocus;
    colophonReturnFocus = null;
    if (shouldRestore) restoreFocusSafe(prevFocus);
});

function applyAmbientTint(host: HTMLElement, cover: AlbumCover | undefined) {
    const seq = ++tintSeq;
    if (!cover?.image) {
        host.style.removeProperty('--sleeve-tint');
        return;
    }
    extractCoverTint(cover.image).then(tint => {
        if (seq !== tintSeq) return;
        if (tint) host.style.setProperty('--sleeve-tint', tint);
        else host.style.removeProperty('--sleeve-tint');
    });
}

function choiceButton(n: AtlasNode, showYear = false) {
    const name = displayTitle(n);
    return '<button type="button" data-node="' + html(n.id) + '" aria-pressed="' + (n.id === s.selected) + '">' +
        html(name) + (showYear ? '<time>' + n.year + '</time>' : '') + '</button>';
}

function displayChoices(list: AtlasNode[]) {
    if (s.view !== 'quadrant') return list.map(n => choiceButton(n)).join('');
    return [
        { name: '偏日间海岸', items: list.filter(n => n.y >= 0) },
        { name: '偏夜间都市', items: list.filter(n => n.y < 0) }
    ]
        .map(group => '<div class="choiceGroup"><small>' + group.name + '</small><div>' + group.items.map(n => choiceButton(n, true)).join('') + '</div></div>')
        .join('');
}

function pushNavHistory(nextId: string) {
    if (!usesDockedInspector() && !inspectorOpen) return;
    if (s.selected && s.selected !== nextId && db.has(s.selected)) {
        navHistory.push({
            id: s.selected,
            surface: s.surface,
            view: s.view,
            scope: s.scope,
            story: s.story,
            tab: detailTab
        });
        if (navHistory.length > 20) navHistory.shift();
    }
}

function update(part: Partial<State>) {
    s = { ...s, ...part };
    render();
    history.replaceState(null, '', encode(s));
}

function focusWorkspaceTop() {
    if (s.surface === 'stories' && s.story) {
        const readerTitle = el('storiesViewport').querySelector<HTMLElement>('.storyReaderHead h3');
        if (readerTitle) {
            if (!readerTitle.hasAttribute('tabindex')) readerTitle.setAttribute('tabindex', '-1');
            readerTitle.focus({ preventScroll: true });
        }
        el('storiesStage').scrollIntoView({ block: 'start', behavior: 'instant' });
        return;
    }
    const headingId = s.surface === 'crate'
        ? 'crateHeading'
        : s.surface === 'stories'
            ? 'storiesHeading'
            : s.surface === 'editions'
                ? 'editionsHeading'
                : 'viewTitle';
    const heading = maybeEl(headingId);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function stopPlay() {
    if (playTimer !== undefined) {
        clearInterval(playTimer);
        playTimer = undefined;
    }
}

function openGuide(view: State['view'], selected = guides[view].selected, recordNav = false) {
    stopPlay();
    if (recordNav) pushNavHistory(selected);
    camera = home();
    lassoOn = false;
    lassoIds = [];
    closeSearch();
    closeInspector(false);
    detailTab = defaultTabFor(db.get(selected), 'chart', view);
    update({
        surface: 'chart',
        story: '',
        view,
        scope: 'guide',
        kind: '',
        branch: '',
        year: 2025,
        certainty: '',
        query: '',
        hub: '',
        depth: 1,
        selected
    });
}

function selectNode(
    id: string,
    fromMap = false,
    recordNav = true,
    keepSurface = false,
    sharedSleeveEl?: HTMLElement | null
) {
    if (!db.has(id)) return;
    if (recordNav) pushNavHistory(id);
    const node = db.get(id)!;
    const kind = node.kind;

    const applySelection = () => {
        if (keepSurface && s.surface !== 'chart') {
            inspectorOpen = true;
            detailTab = defaultTabFor(node, s.surface, s.view);
            if (s.surface === 'stories' && s.story) {
                const stops = activeStoryStops();
                if (stops.some(st => st.id === id)) activeStoryStopId = id;
            }
            update({ selected: id });
            if (fromMap) el('detail').focus({ preventScroll: true });
            return;
        }

        const targetSurface: Surface = s.surface === 'chart'
            ? 'chart'
            : kind === 'album' && s.surface === 'crate'
                ? 'crate'
                : 'chart';
        const view: State['view'] = kind === 'event' && (s.view === 'quadrant' || s.view === 'matrix')
            ? 'timeline'
            : s.view === 'matrix' && kind !== 'album'
                ? 'quadrant'
                : s.view;

        if (targetSurface !== 'chart' || (targetSurface === 'chart' && isCompactChartViewport() && fromMap)) {
            inspectorOpen = true;
        }
        detailTab = defaultTabFor(node, targetSurface, view);

        if (targetSurface === 'chart' && (!visibleIds.has(id) || s.surface !== 'chart' || s.view !== view || s.query)) {
            const useGuide = s.surface !== 'chart' && s.scope === 'guide' && guides[view]?.ids.includes(id);
            update({
                surface: 'chart',
                story: '',
                selected: id,
                scope: useGuide ? 'guide' : 'all',
                view,
                kind: '',
                branch: '',
                year: 2025,
                certainty: '',
                query: '',
                hub: ''
            });
        } else {
            update({ surface: targetSurface, selected: id });
        }

        if (fromMap) {
            if (inspectorOpen && inspectorDialog.open) {
                el('detail').focus({ preventScroll: true });
            } else if (usesDockedInspector()) {
                el('chartDetail').focus({ preventScroll: true });
            }
        }
    };

    if (sharedSleeveEl) {
        runWithViewTransition(applySelection, sharedSleeveEl);
    } else {
        applySelection();
    }
}

function locateNodeInAtlas(nodeId = s.selected) {
    const node = db.get(nodeId);
    if (!node) return;
    closeInspector(false);
    const view: State['view'] = node.kind === 'event' ? 'timeline' : 'quadrant';
    const inGuide = guides[view]?.ids.includes(node.id);
    detailTab = defaultTabFor(node, 'chart', view);
    update({
        surface: 'chart',
        story: '',
        selected: node.id,
        view,
        scope: inGuide ? 'guide' : 'all',
        kind: '',
        branch: '',
        year: 2025,
        certainty: '',
        query: '',
        hub: ''
    });
    focusWorkspaceTop();
}

function goBackRecord() {
    while (navHistory.length && !db.has(navHistory.at(-1)!.id)) navHistory.pop();
    const prev = navHistory.pop();
    if (!prev) return;
    if (prev.surface !== 'chart' || isCompactChartViewport()) inspectorOpen = true;
    detailTab = prev.tab;
    const inGuideList = prev.scope === 'guide' && guides[prev.view]?.ids.includes(prev.id);
    const scope: State['scope'] = inGuideList ? 'guide' : 'all';
    update({
        surface: prev.surface,
        story: prev.story,
        selected: prev.id,
        view: prev.view,
        scope,
        kind: '',
        branch: '',
        year: 2025,
        certainty: '',
        query: '',
        hub: ''
    });
    const host = usesDockedInspector() ? el('chartDetail') : el('detail');
    const backBtn = host.querySelector<HTMLElement>('#recordBack');
    (backBtn ?? host).focus({ preventScroll: true });
}

function updateZoomReadout() {
    const homeBtn = el('zoomBar').querySelector<HTMLButtonElement>('[data-zoom="home"]');
    if (!homeBtn) return;
    const atHome = Math.abs(camera.scale - 1) < 0.01 && Math.abs(camera.x) < 1 && Math.abs(camera.y) < 1;
    homeBtn.textContent = atHome ? '复位' : Math.round(camera.scale * 100) + '%';
    homeBtn.setAttribute('aria-label', atHome ? '复位视野' : '复位视野，当前 ' + Math.round(camera.scale * 100) + '%');
}

function clearHover() {
    hoveredId = '';
    el('chartTooltip').hidden = true;
    const svg = document.querySelector<SVGSVGElement>('#plot');
    if (svg?.classList.contains('is-hovering')) {
        svg.classList.remove('is-hovering');
        svg.querySelectorAll('.is-connected').forEach(node => node.classList.remove('is-connected'));
    }
}

function showHover(mark: SVGGElement) {
    const id = mark.dataset.node;
    if (!id || id === hoveredId) return;
    const node = db.get(id);
    if (!node) return;
    hoveredId = id;
    const tip = el('chartTooltip');
    const title = displayTitle(node);
    const artist = mainArtistOf(node);
    const artistText = artist ? ' · ' + displayTitle(artist) : '';
    const cover = node.kind === 'album' ? albumArt.get(node.id) : undefined;
    const thumbHtml = cover
        ? '<img class="tooltipThumb" src="' + html(cover.image) + '" alt="" width="44" height="44" decoding="async">'
        : '';
    tip.classList.toggle('has-thumb', !!cover);
    tip.innerHTML = thumbHtml +
        '<div class="tooltipBody"><strong>' + html(title) + '</strong><small>' +
        node.year + ' · ' + shortKind[node.kind] + html(artistText) + '</small></div>';
    tip.hidden = false;

    const frame = el('canvas').parentElement!.getBoundingClientRect();
    const box = mark.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    const centerX = box.left - frame.left + box.width / 2;
    const left = Math.max(8, Math.min(frame.width - tipRect.width - 8, centerX - tipRect.width / 2));
    const aboveTop = box.top - frame.top - tipRect.height - 10;
    const top = aboveTop >= 6 ? aboveTop : Math.min(frame.height - tipRect.height - 6, box.bottom - frame.top + 10);
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(Math.max(4, top)) + 'px';

    const svg = document.querySelector<SVGSVGElement>('#plot');
    if (svg && (s.view === 'graph' || s.view === 'timeline')) {
        svg.querySelectorAll('.is-connected').forEach(item => item.classList.remove('is-connected'));
        const connectedEdges = Array.from(svg.querySelectorAll<SVGPathElement>('.edge.relation')).filter(
            edge => edge.dataset.from === id || edge.dataset.to === id
        );
        if (connectedEdges.length) {
            const linkedIds = new Set<string>([id]);
            connectedEdges.forEach(edge => {
                edge.classList.add('is-connected');
                if (edge.dataset.from) linkedIds.add(edge.dataset.from);
                if (edge.dataset.to) linkedIds.add(edge.dataset.to);
            });
            svg.classList.add('is-hovering');
            svg.querySelectorAll<SVGElement>('.mark[data-node], .nodeLabel[data-node]').forEach(item => {
                if (item.dataset.node && linkedIds.has(item.dataset.node)) item.classList.add('is-connected');
            });
        } else {
            svg.classList.remove('is-hovering');
        }
    }
}

function closeSearch() {
    searchActive = false;
    searchIndex = -1;
    const box = el('searchMatches');
    box.hidden = true;
    const input = el<HTMLInputElement>('search');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
}

function setActiveSearchOption(nextIndex: number) {
    const options = Array.from(el('searchMatches').querySelectorAll<HTMLButtonElement>('[role="option"]'));
    if (!options.length) {
        searchIndex = -1;
        el('search').removeAttribute('aria-activedescendant');
        return;
    }
    searchIndex = (nextIndex + options.length) % options.length;
    options.forEach((opt, i) => {
        const active = i === searchIndex;
        opt.classList.toggle('is-active', active);
        opt.setAttribute('aria-selected', String(active));
    });
    const current = options[searchIndex];
    el('search').setAttribute('aria-activedescendant', current.id);
    current.scrollIntoView({ block: 'nearest' });
}

function clampSearchPopover(box: HTMLElement) {
    box.style.transform = '';
    const rect = box.getBoundingClientRect();
    const pad = 8;
    if (rect.left < pad) {
        box.style.transform = 'translateX(' + Math.round(pad - rect.left) + 'px)';
    } else if (rect.right > window.innerWidth - pad) {
        box.style.transform = 'translateX(' + Math.round(window.innerWidth - pad - rect.right) + 'px)';
    }
}

function renderSearchMatches(rawTerm: string) {
    const term = rawTerm.trim();
    const box = el('searchMatches');
    if (!term) {
        closeSearch();
        return;
    }
    const hits = query(index, { year: 2025, kind: '', branch: '', certainty: '', query: term });
    const top = hits.slice(0, 8);
    if (!top.length) {
        box.innerHTML = '<p class="searchEmpty">没有搜索结果</p>';
        box.hidden = false;
        clampSearchPopover(box);
        searchActive = true;
        searchIndex = -1;
        el('search').setAttribute('aria-expanded', 'true');
        el('search').removeAttribute('aria-activedescendant');
        return;
    }
    const items = top.map((n, i) => {
        const title = displayTitle(n);
        let meta = String(n.year);
        if (n.kind === 'album') {
            const artist = mainArtistOf(n);
            meta = (artist ? displayTitle(artist) + ' · ' : '') + n.year;
        } else if (n.en && n.en.normalize('NFKC').toLowerCase() !== title.normalize('NFKC').toLowerCase()) {
            meta = n.en + ' · ' + n.year;
        }
        return '<button type="button" role="option" id="search-opt-' + i + '" data-hit="' + html(n.id) +
            '" aria-selected="' + (i === 0) + '"' + (i === 0 ? ' class="is-active"' : '') + '>' +
            '<span class="searchMain"><strong>' + html(title) + '</strong><span class="searchKind">' +
            shortKind[n.kind] + '</span></span><small>' + html(meta) + '</small></button>';
    });
    if (hits.length > 1) {
        items.push('<button type="button" role="option" id="search-opt-filter" class="searchFilterAll" data-filter-query="' + html(term) +
            '" aria-selected="false">在声音图谱中筛选全部 ' + hits.length + ' 项</button>');
    }
    box.innerHTML = items.join('');
    box.hidden = false;
    clampSearchPopover(box);
    searchActive = true;
    searchIndex = 0;
    el('search').setAttribute('aria-expanded', 'true');
    el('search').setAttribute('aria-activedescendant', 'search-opt-0');
}

function activeStoryStops() {
    if (s.surface !== 'stories' || !s.story) return [];
    const trail = listeningTrails.find(t => t.id === s.story);
    return trail ? resolveTrailStops(trail, db) : [];
}

function stepInspector(delta: number) {
    const storyStops = activeStoryStops();
    const storyIdx = storyStops.findIndex(st => st.id === s.selected);
    if (storyStops.length > 1 && storyIdx >= 0) {
        const nextIdx = (storyIdx + delta + storyStops.length) % storyStops.length;
        activeStoryStopId = storyStops[nextIdx].id;
        selectNode(storyStops[nextIdx].id, false, false, true);
        return;
    }
    if (s.surface !== 'crate' || currentCrateIds.length < 2) return;
    const cur = currentCrateIds.indexOf(s.selected);
    const nextIdx = cur < 0 ? 0 : (cur + delta + currentCrateIds.length) % currentCrateIds.length;
    selectNode(currentCrateIds[nextIdx], false, false, true);
}

function syncHeroShowcase() {
    const isNight = s.theme === 'slate';
    const heroId = isNight ? 'reflections' : 'for-you';
    const lp = db.get(heroId);
    const cover = albumArt.get(heroId);
    const artist = lp ? mainArtistOf(lp) : undefined;
    const featuredBtn = el<HTMLButtonElement>('heroFeaturedLp');
    featuredBtn.dataset.feature = heroId;
    if (lp) {
        const title = displayTitle(lp);
        featuredBtn.setAttribute('aria-label', '查看推荐唱片 ' + title + ' 的档案');
        el('heroLpTitle').textContent = title;
        el('heroLpMeta').textContent = (artist ? displayTitle(artist) + ' · ' : '') + lp.year + ' · ' + lp.branch + ' ↗';
        const img = el<HTMLImageElement>('heroLpCover');
        if (cover?.image && img.getAttribute('src') !== cover.image) {
            img.src = cover.image;
        }
        img.alt = '《' + title + '》专辑封面';
    }
    document.querySelectorAll<HTMLButtonElement>('[data-hero-switch]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.heroSwitch === s.theme));
    });
    document.querySelectorAll<HTMLElement>('[data-hero-plate]').forEach(plate => {
        const active = plate.dataset.heroPlate === s.theme;
        plate.classList.toggle('is-active', active);
    });
}

function syncCratePressedState() {
    const activeCrateId = inspectorOpen && inspectorDialog.open ? s.selected : '';
    el('crateViewport').querySelectorAll<HTMLButtonElement>('button[data-crate-node]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.crateNode === activeCrateId));
    });
    el('crateViewport').querySelectorAll<HTMLTableRowElement>('tr.crateTableRow[data-crate-node]').forEach(row => {
        row.classList.toggle('is-selected', row.dataset.crateNode === activeCrateId);
    });
}

function syncCrateView(forceRebuild = false) {
    el('crateMoods').innerHTML = crateFilters.map(item =>
        '<button type="button" data-crate-mood="' + item.id + '" aria-pressed="' + (crateMood === item.id) + '">' + item.label + '</button>'
    ).join('');
    el('crateSubgenres').innerHTML = subgenreFilters.map(item =>
        '<button type="button" data-crate-subgenre="' + item.id + '" aria-pressed="' + (crateSubgenre === item.id) + '">' + item.label + '</button>'
    ).join('');
    el<HTMLSelectElement>('crateBranch').value = crateBranch;
    el<HTMLSelectElement>('crateSort').value = crateSort;
    el('crateViewGrid').setAttribute('aria-pressed', String(crateLayout === 'grid'));
    el('crateViewIndex').setAttribute('aria-pressed', String(crateLayout === 'index'));

    const activeFilterCount = (crateSubgenre ? 1 : 0) + (crateBranch ? 1 : 0);
    const badge = el('crateFilterBadge');
    badge.textContent = activeFilterCount ? String(activeFilterCount) : '';
    badge.hidden = !activeFilterCount;
    el('crateFilterBtn').classList.toggle('has-active', activeFilterCount > 0);

    const activeBar = el('crateActiveFilters');
    if (activeFilterCount) {
        const chips: string[] = [];
        if (crateSubgenre) {
            const label = subgenreFilters.find(f => f.id === crateSubgenre)?.label ?? crateSubgenre;
            chips.push('<button type="button" class="activeFilterChip" data-clear-crate-subgenre>' + html(label) + ' ×</button>');
        }
        if (crateBranch) {
            chips.push('<button type="button" class="activeFilterChip" data-clear-crate-branch>' + html(crateBranch) + ' ×</button>');
        }
        chips.push('<button type="button" class="activeFilterReset" data-reset-crate>重置筛选</button>');
        activeBar.innerHTML = chips.join('');
        activeBar.hidden = false;
    } else {
        activeBar.replaceChildren();
        activeBar.hidden = true;
    }

    const albums = filterAlbums(nodes, { mood: crateMood, subgenre: crateSubgenre, branch: crateBranch, sort: crateSort }, edges);
    currentCrateIds = albums.map(a => a.id);
    el('crateCount').textContent = albums.length + ' 张唱片';

    const activeCrateId = inspectorOpen ? s.selected : '';
    const key = [crateLayout, crateMood, crateSubgenre, crateBranch, crateSort, albums.length, albums[0]?.id ?? '', albums.at(-1)?.id ?? ''].join('|');
    const viewport = el('crateViewport');
    viewport.dataset.layout = crateLayout;
    if (forceRebuild || key !== lastCrateKey) {
        lastCrateKey = key;
        viewport.innerHTML = crateLayout === 'index'
            ? renderCrateTable(albums, edges, db, activeCrateId)
            : renderCrateGrid(albums, edges, db, albumArt, activeCrateId);
    } else {
        syncCratePressedState();
    }
}

function syncStoriesView(forceRebuild = false) {
    const viewport = el('storiesViewport');
    const stageHeader = el('storiesStage').querySelector<HTMLElement>(':scope > .stageHeader');
    if (s.story) {
        const trail = listeningTrails.find(t => t.id === s.story);
        if (!trail) {
            s.story = '';
        } else {
            if (stageHeader) stageHeader.hidden = true;
            const stops = resolveTrailStops(trail, db);
            if (!activeStoryStopId || !stops.some(st => st.id === activeStoryStopId)) {
                activeStoryStopId = stops.some(st => st.id === s.selected) ? s.selected : (stops[0]?.id ?? '');
            }
            const key = 'reader|' + trail.id + '|' + activeStoryStopId;
            if (forceRebuild || key !== lastStoryKey) {
                lastStoryKey = key;
                viewport.innerHTML = renderStoryReader(trail.id, activeStoryStopId, db, albumArt, edges);
            }
            return;
        }
    }
    if (stageHeader) stageHeader.hidden = false;
    el('storiesHeading').textContent = '专题策划';
    const key = 'home|' + nodes.length;
    if (forceRebuild || key !== lastStoryKey) {
        lastStoryKey = key;
        viewport.innerHTML = renderStoriesHome(db, albumArt, edges);
    }
}

function renderPrimaryNav() {
    el('primaryNav').querySelectorAll<HTMLButtonElement>('[data-dest]').forEach(btn => {
        const active = btn.dataset.dest === s.surface;
        btn.setAttribute('aria-pressed', String(active));
        if (active) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
    });
}

function renderAtlasLensNav() {
    el('atlasLensNav').querySelectorAll<HTMLButtonElement>('[data-view]').forEach(btn => {
        const active = s.surface === 'chart' && btn.dataset.view === s.view;
        btn.setAttribute('aria-pressed', String(active));
    });
}

function renderInspectorInto(host: HTMLElement, chosen: AtlasNode, pinned: string[], isModal: boolean) {
    while (navHistory.length && !db.has(navHistory.at(-1)!.id)) navHistory.pop();
    const prevEntry = navHistory.at(-1);
    const hasBack = !!prevEntry && prevEntry.id !== chosen.id && db.has(prevEntry.id);
    const storyStops = activeStoryStops();
    const storyIdx = storyStops.findIndex(st => st.id === chosen.id);
    const crateIdx = s.surface === 'crate' ? currentCrateIds.indexOf(chosen.id) : -1;

    let topMarkup = '';
    if (isModal) {
        const leftContent = hasBack
            ? '<button type="button" id="recordBack">← 返回 ' + html(displayTitle(db.get(prevEntry!.id)!)) + '</button>'
            : storyIdx >= 0
                ? '<span class="drawerCounter">专题 ' + (storyIdx + 1) + ' / ' + storyStops.length + '</span>'
                : '<span class="drawerCounter">' + (crateIdx >= 0 ? (crateIdx + 1) + ' / ' + currentCrateIds.length : '黑胶档案') + '</span>';
        const canStep = (storyIdx >= 0 && storyStops.length > 1) || (s.surface === 'crate' && currentCrateIds.length > 1);
        const stepButtons = canStep
            ? '<button type="button" id="drawerPrev" aria-label="' + (storyIdx >= 0 ? '上一站' : '上一张唱片') + '" title="上一项 (←)">‹</button>' +
              '<button type="button" id="drawerNext" aria-label="' + (storyIdx >= 0 ? '下一站' : '下一张唱片') + '" title="下一项 (→)">›</button>'
            : '';
        topMarkup = '<div class="drawerTopBar"><div class="drawerTopLeft">' + leftContent +
            '</div><div class="drawerTopRight">' + stepButtons +
            '<button type="button" id="closeDrawer" aria-label="关闭档案抽屉">关闭 ×</button></div></div>';
    } else if (hasBack) {
        topMarkup = '<div class="record-back"><button type="button" id="recordBack">← 返回 ' + html(displayTitle(db.get(prevEntry!.id)!)) + '</button></div>';
    }

    const isPinned = pinned.includes(chosen.id);
    const pinLabel = isPinned ? '✓ 已加入对照' : pinned.length === 2 ? '加入对照（替换首项）' : '加入对照';
    const pinHint = pinned.length === 1 ? '<span class="pin-hint">再选一份即可并排对比</span>' : '';
    const locateBtn = isModal && s.surface !== 'chart'
        ? '<button type="button" id="locateInAtlas">在声音图谱中定位 ↗</button>'
        : '';

    const cover = albumArt.get(chosen.id);
    host.innerHTML = topMarkup +
        card(chosen, edges, db, false, cover, detailTab, 'detail') +
        '<div class="record-pin-line"><button type="button" id="pinCurrent" aria-pressed="' + isPinned + '">' + pinLabel + '</button>' +
        locateBtn +
        (pinned.length ? '<button type="button" id="jumpCompare">查看对照（' + pinned.length + ' / 2）</button>' : '') +
        pinHint + '</div>' +
        (!isModal ? '<button type="button" id="backToMap" class="backToMap">回到图谱上方</button>' : '');

    applyAmbientTint(isModal ? inspectorDialog : host, cover);

    const pinBtn = host.querySelector<HTMLButtonElement>('#pinCurrent')!;
    pinBtn.onclick = () => {
        const next = pin(s.pins, chosen.id);
        update({ pins: next });
        if (next.length === 2 && !isPinned) {
            announce('已加入对照，共 2 份档案');
            openCompareDialog(el('compareJumpBtn'));
        } else {
            announce(isPinned ? '已移出对照' : '已加入对照，再选一份即可并排对比');
            pinBtn.focus({ preventScroll: true });
        }
    };
    const jumpCompareBtn = host.querySelector<HTMLButtonElement>('#jumpCompare');
    if (jumpCompareBtn) jumpCompareBtn.onclick = () => openCompareDialog(jumpCompareBtn);
    const locateEl = host.querySelector<HTMLButtonElement>('#locateInAtlas');
    if (locateEl) locateEl.onclick = () => locateNodeInAtlas(chosen.id);
    const closeEl = host.querySelector<HTMLButtonElement>('#closeDrawer');
    if (closeEl) closeEl.onclick = () => closeInspector(true);
    const prevEl = host.querySelector<HTMLButtonElement>('#drawerPrev');
    if (prevEl) prevEl.onclick = () => stepInspector(-1);
    const nextEl = host.querySelector<HTMLButtonElement>('#drawerNext');
    if (nextEl) nextEl.onclick = () => stepInspector(1);
    const backMapEl = host.querySelector<HTMLButtonElement>('#backToMap');
    if (backMapEl) backMapEl.onclick = focusWorkspaceTop;
}

function renderDetail(chosen: AtlasNode | undefined, pinned: string[]) {
    const dockedHost = el('chartDetail');
    const modalHost = el('detail');

    if (usesDockedInspector()) {
        if (inspectorDialog.open) closeDialogSilently(inspectorDialog);
        modalHost.replaceChildren();
        inspectorDialog.style.removeProperty('--sleeve-tint');
        if (!chosen) {
            dockedHost.replaceChildren();
            dockedHost.style.removeProperty('--sleeve-tint');
            return;
        }
        renderInspectorInto(dockedHost, chosen, pinned, false);
        return;
    }

    dockedHost.replaceChildren();
    dockedHost.style.removeProperty('--sleeve-tint');

    if (!inspectorOpen || !chosen) {
        if (inspectorDialog.open) closeDialogSilently(inspectorDialog);
        modalHost.replaceChildren();
        inspectorDialog.style.removeProperty('--sleeve-tint');
        return;
    }

    renderInspectorInto(modalHost, chosen, pinned, true);
    if (!inspectorDialog.open) {
        openInspectorDialog();
    }
}

function renderComparison(pinned: string[]) {
    for (const id of [...compareTabs.keys()]) {
        if (!pinned.includes(id)) compareTabs.delete(id);
    }
    const compareBtn = el('compareJumpBtn');
    compareBtn.hidden = !pinned.length;
    compareBtn.classList.toggle('has-items', pinned.length > 0);
    el('compareBadge').textContent = pinned.length + '/2';

    const desk = el('comparisonDesk');
    desk.dataset.pins = pinned.join('/');
    if (!pinned.length) {
        desk.innerHTML = '<p class="compareEmpty">尚未加入任何对照档案。在任意唱片或音乐人档案中点击「加入对照」即可并排比较。</p>';
        return;
    }

    const pair = pinned.map((id, i) => {
        const node = db.get(id)!;
        return '<article>' +
            card(node, edges, db, true, albumArt.get(id), compareTabs.get(id) ?? 'overview', 'cmp-' + i) +
            '<button type="button" class="compare-remove" data-unpin="' + html(id) + '">移除 ' + html(displayTitle(node)) + '</button></article>';
    }).join('');
    const pairNames = pinned.map(id => displayTitle(db.get(id)!)).join(' ／ ');

    let pathMarkup = '';
    if (pinned.length === 2) {
        const route = shortest(pinned[0], pinned[1], edges, pathDirected);
        pathMarkup = '<details class="pathPanel" open>' +
            '<summary>两份档案的谱系关联</summary>' +
            '<button type="button" id="pathMode" aria-pressed="' + pathDirected + '">' + (pathDirected ? '仅顺箭头' : '可逆向查找') + '</button>' +
            (route
                ? '<ol class="pathList">' + route.map(e =>
                    '<li>' + html(displayTitle(db.get(e.from)!)) + ' → ' + html(displayTitle(db.get(e.to)!)) +
                    '<br><small>' + roles[e.role] + ' · ' + e.year + ' · ' + confidence[e.confidence] + '</small></li>'
                ).join('') + '</ol>'
                : '<p class="pathEmpty">未找到这两份档案之间的直接关联路径。</p>') +
            '</details>';
    }

    desk.innerHTML = '<div class="compareSummary"><strong>' + html(pairNames) + '</strong><span>' + pinned.length + ' / 2</span></div>' +
        '<div class="compareGrid">' + pair + '</div>' + pathMarkup;

    const pathModeBtn = maybeEl('pathMode');
    if (pathModeBtn) {
        pathModeBtn.onclick = () => {
            pathDirected = !pathDirected;
            renderComparison(s.pins.filter(id => db.has(id)));
            maybeEl('pathMode')?.focus({ preventScroll: true });
        };
    }
}

function render() {
    clearHover();
    const palette = s.theme === 'slate' ? themes.slate : themes.paper;
    for (const [k, v] of Object.entries(palette)) {
        document.documentElement.style.setProperty('--' + k, v);
    }
    document.documentElement.dataset.theme = s.theme;
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = palette.bg;

    const searchInput = el<HTMLInputElement>('search');
    if (document.activeElement !== searchInput) searchInput.value = s.query;
    const isNight = s.theme === 'slate';
    el('theme').setAttribute('aria-label', isNight ? '切换日间海岸模式' : '切换东京夜色模式');
    el('modeDay').setAttribute('aria-pressed', String(!isNight));
    el('modeNight').setAttribute('aria-pressed', String(isNight));

    syncHeroShowcase();
    renderPrimaryNav();
    renderAtlasLensNav();

    el('explorer').dataset.activeSurface = s.surface;
    el('crateStage').hidden = s.surface !== 'crate';
    el('storiesStage').hidden = s.surface !== 'stories';
    el('chartStage').hidden = s.surface !== 'chart';
    el('editionsStage').hidden = s.surface !== 'editions';

    el('extra').replaceChildren();

    if (s.surface === 'chart') {
        const oldCenter = document.querySelector<SVGCircleElement>('#centroid');
        const oldXY = oldCenter ? [oldCenter.cx.baseVal.value, oldCenter.cy.baseVal.value] : undefined;
        el<HTMLSelectElement>('kind').value = s.kind;
        el<HTMLSelectElement>('branch').value = s.branch;
        el<HTMLInputElement>('year').value = String(s.year);
        el('yearOut').textContent = String(s.year);

        const effectiveEdges = s.hub ? hubEdges(edges, s.hub) : edges;
        if (s.hub) {
            const works = new Set(effectiveEdges.filter(e => db.get(e.to)?.kind === 'album').map(e => e.to));
            effectiveEdges.push(...edges.filter(e => e.role === 'artist' && works.has(e.to)));
        }
        const eligible = s.hub ? new Set([s.hub, ...effectiveEdges.flatMap(e => [e.from, e.to])]) : undefined;
        const guide = guides[s.view];
        const inGuide = s.scope === 'guide';
        const candidates = query(index, s).filter(n => !eligible || eligible.has(n.id));
        const matches = candidates.filter(n => (s.view !== 'matrix' || n.kind === 'album') && (s.view !== 'quadrant' || n.kind !== 'event'));
        const filtered = inGuide ? guide.ids.flatMap(id => matches.filter(n => n.id === id)) : matches;
        visibleIds = new Set(filtered.map(n => n.id));
        if (!visibleIds.has(s.selected)) {
            s.selected = filtered[0]?.id ?? '';
            detailTab = defaultTabFor(db.get(s.selected), 'chart', s.view);
        }

        el('scopeGuide').setAttribute('aria-pressed', String(inGuide));
        el('scopeAll').setAttribute('aria-pressed', String(!inGuide));
        el('scopeAll').innerHTML = '全部档案 <span class="scopeCount">(' + nodes.length + ')</span>';
        el('scopeAll').setAttribute('aria-label', '全部档案，共 ' + nodes.length + ' 份');
        el('explorer').classList.toggle('guided', inGuide);
        el('explorer').dataset.chart = s.view;
        el('viewTitle').textContent = inGuide ? guide.title : views[s.view];
        el('count').textContent = filtered.length + (filtered.length > 0 && filtered.every(n => n.kind === 'album') ? ' 张唱片' : ' 份档案');

        const filterCount = [s.kind, s.branch, s.query, s.certainty, s.hub, s.year < 2025].filter(Boolean).length;
        const filterTotal = el('filterTotal');
        filterTotal.textContent = filterCount ? String(filterCount) : '';
        filterTotal.hidden = !filterCount;
        el('atlasFilterBtn').classList.toggle('has-active', filterCount > 0);

        const kinds = new Set(filtered.map(n => n.kind));
        const symbols: Record<AtlasNode['kind'], [string, string, string]> = {
            artist: ['dot', '艺人 / 幕后', 'background:var(--accent)'],
            album: ['diamond', '专辑', 'background:var(--gold)'],
            genre: ['square', '流派', 'background:var(--blue);border-radius:1px'],
            event: ['eventTriangle', '传播事件', 'background:transparent']
        };
        el('legend').innerHTML = kinds.size < 2
            ? ''
            : Object.entries(symbols)
                .filter(([kind]) => kinds.has(kind as AtlasNode['kind']))
                .map(([, [shape, label, style]]) => '<span><i class="' + shape + '" style="' + style + '"></i>' + label + '</span>')
                .join('');
        el('choiceBox').hidden = !inGuide;
        el('guideChoices').innerHTML = inGuide ? displayChoices(filtered) : '';

        const unplotted = s.view === 'matrix' ? marketGroups(filtered).unplotted : [];
        const missing = el<HTMLDetailsElement>('missingMarket');
        missing.hidden = !unplotted.length;
        if (unplotted.length) {
            const allUnknown = unplotted.every(n => n.commercial === 'unknown' && (!n.revival_basis || n.revival_basis === 'unknown'));
            missing.querySelector('summary')!.textContent = (allUnknown ? '两项资料均缺的唱片' : '图外唱片') + ' · ' + unplotted.length + ' 张';
            missing.querySelector('.chips')!.innerHTML = unplotted.map(n => choiceButton(n)).join('');
            el('count').textContent = (filtered.length - unplotted.length) + ' 张在图中 · ' + unplotted.length + ' 张在目录';
        }

        el('caption').textContent = chartNotes[s.view] + (s.view === 'quadrant' && !inGuide ? ' 中心线标出历年累计收录的艺人与专辑的平均位置。' : '');
        el('canvas').innerHTML = filtered.length
            ? chart(filtered, effectiveEdges, s, db).svg
            : '<div class="empty">没有符合条件的档案。 <button type="button" data-clear-filters>清除筛选</button></div>';

        el('chartTools').innerHTML = s.view === 'graph'
            ? ['所有关联', '一层关联', '两层关联'].map((name, d) => '<button type="button" data-depth="' + d + '" aria-pressed="' + (s.depth === d) + '">' + name + '</button>').join('')
            : '';

        const hubs = nodes
            .filter(n => n.kind === 'artist' && edges.some(e => e.from === n.id && creditRoles.has(e.role)))
            .sort((a, b) => displayTitle(a).localeCompare(displayTitle(b), 'zh'));
        el('filterExtra').innerHTML = '<label>按幕后人物 <select id="hub"><option value="">全部关联</option>' +
            hubs.map(n => '<option value="' + html(n.id) + '" ' + (n.id === s.hub ? 'selected' : '') + '>' + html(displayTitle(n)) + '</option>').join('') +
            '</select></label>';
        el('hub').onchange = e => {
            const hub = (e.target as HTMLSelectElement).value;
            detailTab = defaultTabFor(db.get(hub || s.selected), 'chart', hub ? 'graph' : s.view);
            update({ surface: 'chart', hub, scope: 'all', selected: hub || s.selected, view: hub ? 'graph' : s.view });
        };

        if (s.view === 'quadrant' && oldXY && lastYear !== s.year && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const mark = document.querySelector<SVGCircleElement>('#centroid');
            if (mark) {
                const dx = oldXY[0] - mark.cx.baseVal.value;
                const dy = oldXY[1] - mark.cy.baseVal.value;
                mark.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(0,0)' }], { duration: 240, easing: 'ease-out' });
            }
        }
        lastYear = s.year;

        el('filterExtra').insertAdjacentHTML('beforeend',
            '<button type="button" id="play" aria-pressed="' + (playTimer !== undefined) + '">' +
            (playTimer === undefined ? '▷ 播放年代' : '❚❚ 暂停播放') + '</button>');
        el('play').onclick = () => {
            if (playTimer !== undefined) {
                stopPlay();
                render();
                return;
            }
            if (s.year >= 2025) update({ surface: 'chart', scope: 'all', year: 1970 });
            playTimer = setInterval(() => {
                if (s.year >= 2025) {
                    stopPlay();
                    render();
                } else {
                    update({ surface: 'chart', scope: 'all', year: s.year + 1 });
                }
            }, 420);
            render();
        };

        if (s.view === 'quadrant') {
            el('chartTools').insertAdjacentHTML('beforeend',
                '<button type="button" id="lassoBtn" aria-pressed="' + lassoOn + '">圈选对比</button>');
            el('lassoBtn').onclick = () => {
                lassoOn = !lassoOn;
                lassoIds = [];
                if (lassoOn) hidePopoverSafe('atlasToolsPopover');
                render();
            };
            const svg = document.querySelector<SVGSVGElement>('#plot');
            if (lassoOn && svg) {
                bindLasso(svg, ids => { lassoIds = ids; lassoOn = false; render(); });
            }
            if (lassoIds.length) {
                el('extra').insertAdjacentHTML('afterbegin',
                    '<section class="sheet"><h4>加入对照 · 已圈选 ' + lassoIds.length + ' 项</h4><div class="chips">' +
                    lassoIds.filter(id => db.has(id)).map(id =>
                        '<button type="button" data-pin="' + html(id) + '" aria-pressed="' + s.pins.includes(id) + '">' +
                        html(displayTitle(db.get(id)!)) + '</button>'
                    ).join('') + '</div></section>');
            }
        }

        if (cameraView !== s.view) {
            camera = home();
            cameraView = s.view;
        }

        const activeSvg = document.querySelector<SVGSVGElement>('#plot');
        el('zoomBar').hidden = !activeSvg;
        if (activeSvg) {
            const marks = Array.from(activeSvg.querySelectorAll<SVGGElement>('.mark'));
            marks.forEach((m, i) => m.setAttribute('tabindex', m.dataset.node === s.selected || (!marks.some(v => v.dataset.node === s.selected) && i === 0) ? '0' : '-1'));
            cameraCtrl = bindCamera(activeSvg, camera, lassoOn && s.view === 'quadrant', c => { camera = c; updateZoomReadout(); }, clearHover);
            updateZoomReadout();
            activeSvg.addEventListener('keydown', e => {
                const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
                const id = (e.target as SVGElement).dataset.node;
                if (!id || !d[e.key]) return;
                e.preventDefault();
                const pos = marks.map(m => { const v = m.transform.baseVal.getItem(0).matrix; return { id: m.dataset.node!, x: v.e, y: v.f }; });
                const next = directional(pos, id, ...d[e.key]);
                marks.forEach(m => m.setAttribute('tabindex', m.dataset.node === next ? '0' : '-1'));
                marks.find(m => m.dataset.node === next)?.focus();
            });
            el('chartTools').insertAdjacentHTML('beforeend',
                '<button type="button" id="exportSvg" title="保存矢量快照">SVG</button>' +
                '<button type="button" id="exportPng" title="保存高清图像">PNG</button>' +
                '<span id="exportStatus" role="status"></span>');
            const snap = () => { clearHover(); return svgSnapshot(activeSvg, palette); };
            const name = 'lineage-' + s.view + '-' + s.year;
            el('exportSvg').onclick = () => download(new Blob([snap()], { type: 'image/svg+xml' }), name + '.svg');
            el('exportPng').onclick = async () => {
                try {
                    const blob = await pngSnapshot(snap());
                    download(blob, name + '.png');
                    el('exportStatus').textContent = 'PNG 已生成';
                } catch (err) {
                    el('exportStatus').textContent = String(err);
                }
            };
        } else {
            cameraCtrl = undefined;
        }

        if (!inGuide && filtered.length) {
            el('extra').insertAdjacentHTML('beforeend',
                '<details class="sheet mobileIndex"><summary>档案索引 · ' + filtered.length + '</summary><div class="chips">' +
                filtered.map(n => '<button type="button" data-node="' + html(n.id) + '">' + html(displayTitle(n)) + ' · ' + n.year + '</button>').join('') +
                '</div></details>');
        }

        el('filterExtra').insertAdjacentHTML('beforeend',
            '<label>资料标注 <select id="certainty"><option value="">全部标注</option>' +
            Object.entries(confidence).map(([k, v]) => '<option value="' + k + '" ' + (s.certainty === k ? 'selected' : '') + '>' + v + '</option>').join('') +
            '</select></label>');
        el('certainty').onchange = e => update({ surface: 'chart', scope: 'all', certainty: (e.target as HTMLSelectElement).value });
    } else {
        stopPlay();
        cameraCtrl = undefined;
        visibleIds = new Set(nodes.map(n => n.id));
        if (!db.has(s.selected)) s.selected = 'for-you';
        if (s.surface === 'crate') syncCrateView();
        else if (s.surface === 'stories') syncStoriesView();
    }

    const chosen = db.get(s.selected);
    const pinned = s.pins.filter(id => db.has(id));
    renderDetail(chosen, pinned);
    renderComparison(pinned);
}

// Dialog close buttons & Masthead triggers
el('closeCompare').onclick = () => compareDialog.close();
el('closeColophon').onclick = () => colophonDialog.close();
el('compareJumpBtn').onclick = () => openCompareDialog(el('compareJumpBtn'));
el('openColophon').onclick = () => openColophonDialog(el('openColophon'));

el('modeDay').onclick = () => runWithViewTransition(() => update({ theme: 'paper' }));
el('modeNight').onclick = () => runWithViewTransition(() => update({ theme: 'slate' }));
el('theme').onclick = () => update({ theme: s.theme === 'slate' ? 'paper' : 'slate' });

// Hero showcase controls
el('browseAllCrate').onclick = () => {
    crateMood = 'all';
    crateSubgenre = '';
    crateBranch = '';
    closeInspector(false);
    if (s.surface !== 'crate') update({ surface: 'crate', story: '' });
    else syncCrateView(true);
    focusWorkspaceTop();
};

el('openStoriesHero').onclick = () => {
    closeInspector(false);
    runWithViewTransition(() => update({ surface: 'stories', story: '' }));
    focusWorkspaceTop();
};

el('heroFeaturedLp').onclick = () => {
    const btn = el<HTMLButtonElement>('heroFeaturedLp');
    const featureId = btn.dataset.feature ?? (s.theme === 'slate' ? 'reflections' : 'for-you');
    const coverImg = el('heroLpCover');
    selectNode(featureId, true, true, true, coverImg);
};

document.querySelectorAll<HTMLButtonElement>('[data-hero-switch]').forEach(btn => {
    btn.onclick = () => {
        const nextTheme = btn.dataset.heroSwitch === 'slate' ? 'slate' : 'paper';
        if (s.theme !== nextTheme) runWithViewTransition(() => update({ theme: nextTheme }));
    };
});

// Populate crate & chart selects
const branchOptions = '<option value="">全部分支</option>' + branches.map(b => '<option>' + b + '</option>').join('');
el('branch').innerHTML = branchOptions;
el('crateBranch').innerHTML = branchOptions;
el('crateSort').innerHTML = crateSorts.map(item => '<option value="' + item.id + '">' + item.label + '</option>').join('');

el('crateBranch').onchange = e => {
    crateBranch = (e.target as HTMLSelectElement).value;
    syncCrateView(true);
};
el('crateSort').onchange = e => {
    crateSort = (e.target as HTMLSelectElement).value as CrateSort;
    syncCrateView(true);
};
el('crateFilterReset').onclick = () => {
    crateSubgenre = '';
    crateBranch = '';
    syncCrateView(true);
    hidePopoverSafe('crateFilterPopover');
};

// Delegated hover & focus tooltip + edge highlight on #canvas
const canvasEl = el('canvas');
canvasEl.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const mark = (e.target as Element).closest<SVGGElement>('.mark[data-node]');
    if (mark) showHover(mark);
});
canvasEl.addEventListener('pointerout', e => {
    if (e.pointerType === 'touch') return;
    const mark = (e.target as Element).closest<SVGGElement>('.mark[data-node]');
    const next = (e.relatedTarget as Element | null)?.closest?.<SVGGElement>('.mark[data-node]');
    if (mark && next !== mark) clearHover();
});
canvasEl.addEventListener('pointerleave', clearHover);
canvasEl.addEventListener('focusin', e => {
    const mark = (e.target as Element).closest<SVGGElement>('.mark[data-node]');
    if (mark) showHover(mark);
});
canvasEl.addEventListener('focusout', e => {
    const next = (e.relatedTarget as Element | null)?.closest?.<SVGGElement>('.mark[data-node]');
    if (!next) clearHover();
});

// Sync hidden="until-found" tabpanels on browser Find-in-Page
function handleBeforeMatch(e: Event) {
    const panel = (e.target as Element).closest<HTMLElement>('[role="tabpanel"][data-panel]');
    const cardRoot = panel?.closest('.record-file');
    if (!panel || !cardRoot) return;
    const next = activateCardTab(cardRoot, panel.dataset.panel as DetailTab, false);
    if (cardRoot.closest('#detail') || cardRoot.closest('#chartDetail')) detailTab = next;
    else {
        const recordId = cardRoot.getAttribute('data-record-card');
        if (recordId) compareTabs.set(recordId, next);
    }
}
el('detail').addEventListener('beforematch', handleBeforeMatch, true);
el('chartDetail').addEventListener('beforematch', handleBeforeMatch, true);
el('comparisonDesk').addEventListener('beforematch', handleBeforeMatch, true);

// Inline tab keyboard navigation
document.addEventListener('keydown', e => {
    const tab = (e.target as Element).closest<HTMLButtonElement>('[role="tablist"] > [role="tab"]');
    if (!tab) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    const list = tab.parentElement!;
    const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]'));
    const idx = tabs.indexOf(tab);
    if (idx < 0) return;
    e.preventDefault();
    const target = e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs[tabs.length - 1] :
        tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
    const cardRoot = tab.closest('.record-file');
    if (!cardRoot || !target.dataset.tab) return;
    const active = activateCardTab(cardRoot, target.dataset.tab as DetailTab, true);
    if (cardRoot.closest('#detail') || cardRoot.closest('#chartDetail')) detailTab = active;
    else if (target.dataset.record) compareTabs.set(target.dataset.record, active);
});

// Editions grouped cleanly (Overseas Reissue Anthologies vs Japanese Curated Series)
function showTracks() {
    const term = el<HTMLInputElement>('trackSearch').value.trim();
    const result = directory(nodes, term);
    const host = el('editionList');
    if (!result.markup) {
        host.innerHTML = '<p class="editionEmpty">没有匹配的曲目或艺人。</p>';
        el('trackStatus').textContent = term ? '没有匹配的曲目' : '';
        return;
    }

    const tpl = document.createElement('template');
    tpl.innerHTML = result.markup;
    const details = Array.from(tpl.content.querySelectorAll<HTMLDetailsElement>('details.edition'));
    const overseas: HTMLDetailsElement[] = [];
    const domestic: HTMLDetailsElement[] = [];
    for (const item of details) {
        const name = item.querySelector('summary b')?.textContent ?? '';
        if (name.startsWith('CITY MUSIC TOKYO')) domestic.push(item);
        else overseas.push(item);
    }

    const groups: Array<{ title: string; subtitle: string; items: HTMLDetailsElement[] }> = [
        { title: '海外再版选集', subtitle: 'Light in the Attic · Cultures of Soul · Wewantsounds', items: overseas },
        { title: '日本本土策划 · CITY MUSIC TOKYO', subtitle: 'Victor · Universal · Nippon Columbia', items: domestic }
    ];

    host.replaceChildren();
    let groupIdx = 0;
    for (const group of groups) {
        if (!group.items.length) continue;
        const section = document.createElement('section');
        section.className = 'editionGroup';
        if (groupIdx > 0) section.style.marginBlockStart = '32px';
        groupIdx++;
        const header = document.createElement('header');
        header.className = 'editionGroupHead';
        header.style.cssText = 'display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 16px;padding-block:14px 10px;border-block-end:2px solid var(--ink);';
        header.innerHTML = '<h3 class="storySeqHeading" style="margin:0;color:var(--ink);">' + html(group.title) + ' · ' + group.items.length + ' 辑</h3><small class="muted" style="font:400 0.74rem/1.3 var(--mono);">' + html(group.subtitle) + '</small>';
        const list = document.createElement('div');
        list.className = 'editionGroupList';
        group.items.forEach(item => list.append(item));
        section.append(header, list);
        host.append(section);
    }
    el('trackStatus').textContent = term ? (result.matches ? '找到 ' + result.matches + ' 首' : '没有匹配的曲目') : '';
}
el('trackSearch').oninput = showTracks;

function openDirectory(term: string) {
    closeInspector(false);
    el<HTMLInputElement>('trackSearch').value = term;
    showTracks();
    update({ surface: 'editions', story: '' });
    focusWorkspaceTop();
    el('trackSearch').focus({ preventScroll: true });
}

function updateStats() {
    const albums = nodes.filter(n => n.kind === 'album');
    const counts = (kind: AtlasNode['kind']) => nodes.filter(n => n.kind === kind).length;
    el('heroLead').textContent = '以 1976—1988 年日本 City Pop 黄金期为核心，收录 ' + albums.length + ' 张黑胶原盘、' + counts('artist') +
        ' 位音乐人与 ' + edges.length + ' 条谱系关联，在实体唱片库、专题策划与四重声音图谱之间穿行。';
    el('browseAllCrate').innerHTML = '浏览 ' + albums.length + ' 张黑胶 <span aria-hidden="true">↓</span>';
    el('researchCoverage').textContent = '收录 ' + albums.length + ' 张专辑、' + counts('artist') + ' 位艺人或团体、' + counts('genre') +
        ' 种流派与 ' + counts('event') + ' 项传播事件。其中 ' + albums.filter(n => n.commercial !== 'unknown').length +
        ' 张专辑有日本首发成绩资料，' + albums.filter(n => n.revival_basis && n.revival_basis !== 'unknown').length + ' 张有整张专辑的再发现记录。';
    el('editionTotal').textContent = editions.length + ' 张选集 · ' + trackCount + ' 首';
    showTracks();
    el('stats').textContent = nodes.length + ' 份档案 · ' + edges.length + ' 条关联';
}
updateStats();

el('clear').onclick = () => {
    closeSearch();
    el<HTMLInputElement>('search').value = '';
    update({ surface: 'chart', scope: 'all', kind: '', branch: '', query: '', year: 2025, hub: '', certainty: '' });
};
el('scopeGuide').onclick = () => openGuide(s.view);
el('scopeAll').onclick = () => {
    stopPlay();
    lassoOn = false;
    lassoIds = [];
    camera = home();
    update({ surface: 'chart', scope: 'all' });
};

// Global search combobox
el<HTMLInputElement>('search').oninput = e => {
    const val = (e.target as HTMLInputElement).value;
    if (!val.trim()) {
        closeSearch();
        if (s.query) update({ query: '' });
        return;
    }
    renderSearchMatches(val);
};
el<HTMLInputElement>('search').addEventListener('keydown', e => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape') {
        if (searchActive) {
            e.preventDefault();
            closeSearch();
        } else {
            const input = el<HTMLInputElement>('search');
            if (input.value) {
                input.value = '';
                if (s.query) update({ query: '' });
            }
        }
        return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const input = el<HTMLInputElement>('search');
        if (!searchActive && input.value.trim()) renderSearchMatches(input.value);
        if (searchActive) {
            e.preventDefault();
            setActiveSearchOption(searchIndex < 0 ? 0 : searchIndex + (e.key === 'ArrowDown' ? 1 : -1));
        }
        return;
    }
    if (e.key === 'Enter' && searchActive) {
        const options = Array.from(el('searchMatches').querySelectorAll<HTMLButtonElement>('[role="option"]'));
        const chosen = options[searchIndex >= 0 ? searchIndex : 0];
        if (chosen) {
            e.preventDefault();
            chosen.click();
        }
    }
});
el('searchMatches').addEventListener('mousedown', e => e.preventDefault());
document.addEventListener('pointerdown', e => {
    if (searchActive && !(e.target as Element).closest('.searchWrap')) closeSearch();
});
document.addEventListener('focusin', e => {
    if (searchActive && !(e.target as Element).closest('.searchWrap')) closeSearch();
});

el('kind').onchange = e => {
    const kind = (e.target as HTMLSelectElement).value;
    update({
        surface: 'chart',
        scope: 'all',
        kind,
        view: kind === 'event' && (s.view === 'quadrant' || s.view === 'matrix') ? 'timeline' : s.view
    });
};
el('branch').onchange = e => update({ surface: 'chart', scope: 'all', branch: (e.target as HTMLSelectElement).value });
el('year').oninput = e => update({ surface: 'chart', scope: 'all', year: Number((e.target as HTMLInputElement).value) });

// Delegated interactions across all 4 destinations & dialogs
document.addEventListener('click', e => {
    const target = e.target as Element;

    if (target.closest('[data-clear-filters]')) {
        el('clear').click();
        focusWorkspaceTop();
        return;
    }
    if (target.closest('#recordBack')) {
        goBackRecord();
        return;
    }

    // Primary 4-destination navigation
    const destBtn = target.closest<HTMLButtonElement>('#primaryNav [data-dest]');
    if (destBtn?.dataset.dest) {
        const dest = destBtn.dataset.dest as Surface;
        closeInspector(false);
        hidePopoverSafe('crateFilterPopover');
        hidePopoverSafe('atlasFilterPopover');
        hidePopoverSafe('atlasToolsPopover');
        if (dest === 'stories') {
            runWithViewTransition(() => update({ surface: 'stories', story: '' }));
        } else if (dest === 'chart') {
            update({ surface: 'chart', story: '' });
        } else {
            runWithViewTransition(() => update({ surface: dest, story: '' }));
        }
        destBtn.focus({ preventScroll: true });
        return;
    }

    // Stories home & reader actions
    const openStoryBtn = target.closest<HTMLElement>('[data-open-story]');
    if (openStoryBtn?.dataset.openStory) {
        const trailId = openStoryBtn.dataset.openStory;
        const trail = listeningTrails.find(t => t.id === trailId);
        const firstStop = trail ? resolveTrailStops(trail, db)[0] : undefined;
        activeStoryStopId = firstStop?.id ?? '';
        runWithViewTransition(() => update({
            surface: 'stories',
            story: trailId,
            selected: firstStop?.id ?? s.selected
        }));
        focusWorkspaceTop();
        return;
    }
    if (target.closest('[data-story-back]')) {
        activeStoryStopId = '';
        runWithViewTransition(() => update({ surface: 'stories', story: '' }));
        focusWorkspaceTop();
        return;
    }
    const storyStopBtn = target.closest<HTMLElement>('[data-story-stop]');
    if (storyStopBtn?.dataset.storyStop) {
        activeStoryStopId = storyStopBtn.dataset.storyStop;
        update({ surface: 'stories', selected: activeStoryStopId });
        return;
    }
    const storyStepBtn = target.closest<HTMLElement>('[data-story-step]');
    if (storyStepBtn?.dataset.storyStep) {
        const stops = activeStoryStops();
        if (stops.length) {
            const cur = stops.findIndex(st => st.id === activeStoryStopId);
            const delta = storyStepBtn.dataset.storyStep === 'next' ? 1 : -1;
            const nextIdx = cur < 0 ? 0 : Math.max(0, Math.min(stops.length - 1, cur + delta));
            activeStoryStopId = stops[nextIdx].id;
            update({ surface: 'stories', selected: activeStoryStopId });
        }
        return;
    }
    const storyInspectBtn = target.closest<HTMLElement>('[data-story-inspect]');
    if (storyInspectBtn?.dataset.storyInspect) {
        const coverImg = target.closest('.storySpotlight')?.querySelector<HTMLElement>('img');
        selectNode(storyInspectBtn.dataset.storyInspect, true, true, true, coverImg);
        return;
    }
    const storyAtlasBtn = target.closest<HTMLElement>('[data-story-atlas]');
    if (storyAtlasBtn?.dataset.storyAtlas) {
        locateNodeInAtlas(storyAtlasBtn.dataset.storyAtlas);
        return;
    }

    // Crate filter rail & layout toggle
    const crateMoodBtn = target.closest<HTMLButtonElement>('[data-crate-mood]');
    if (crateMoodBtn?.dataset.crateMood) {
        crateMood = crateMoodBtn.dataset.crateMood as CrateFilter;
        syncCrateView(true);
        return;
    }
    const crateSubBtn = target.closest<HTMLButtonElement>('[data-crate-subgenre]');
    if (crateSubBtn && crateSubBtn.dataset.crateSubgenre !== undefined) {
        const next = crateSubBtn.dataset.crateSubgenre as SubgenreFilter;
        crateSubgenre = crateSubgenre === next && next !== '' ? '' : next;
        syncCrateView(true);
        return;
    }
    if (target.closest('[data-clear-crate-subgenre]')) {
        crateSubgenre = '';
        syncCrateView(true);
        return;
    }
    if (target.closest('[data-clear-crate-branch]')) {
        crateBranch = '';
        syncCrateView(true);
        return;
    }
    if (target.closest('[data-reset-crate]')) {
        crateMood = 'all';
        crateSubgenre = '';
        crateBranch = '';
        syncCrateView(true);
        return;
    }
    const layoutBtn = target.closest<HTMLButtonElement>('[data-crate-layout]');
    if (layoutBtn?.dataset.crateLayout) {
        const nextLayout = layoutBtn.dataset.crateLayout === 'index' ? 'index' : 'grid';
        if (crateLayout !== nextLayout) {
            crateLayout = nextLayout;
            syncCrateView(true);
        }
        return;
    }
    const crateCard = target.closest<HTMLElement>('[data-crate-node]');
    if (crateCard?.dataset.crateNode) {
        const sleeveImg = crateCard.querySelector<HTMLElement>('img');
        selectNode(crateCard.dataset.crateNode, true, true, true, sleeveImg);
        return;
    }

    // Record card inline tabs
    const tabBtn = target.closest<HTMLButtonElement>('[role="tab"][data-tab]');
    if (tabBtn) {
        const cardRoot = tabBtn.closest('.record-file');
        if (cardRoot) {
            const active = activateCardTab(cardRoot, tabBtn.dataset.tab as DetailTab, false);
            if (cardRoot.closest('#detail') || cardRoot.closest('#chartDetail')) detailTab = active;
            else if (tabBtn.dataset.record) compareTabs.set(tabBtn.dataset.record, active);
        }
        return;
    }

    const edition = target.closest<HTMLElement>('[data-edition]');
    if (edition?.dataset.edition) {
        openDirectory(edition.dataset.edition);
        return;
    }

    // Search combobox hits
    const filterQuery = target.closest<HTMLElement>('[data-filter-query]');
    if (filterQuery?.dataset.filterQuery) {
        const q = filterQuery.dataset.filterQuery;
        closeSearch();
        closeInspector(false);
        el<HTMLInputElement>('search').value = q;
        update({
            surface: 'chart',
            story: '',
            scope: 'all',
            view: s.view === 'matrix' ? 'quadrant' : s.view,
            query: q,
            kind: '',
            branch: '',
            hub: '',
            certainty: '',
            year: 2025
        });
        return;
    }
    const hit = target.closest<HTMLElement>('[data-hit]');
    if (hit?.dataset.hit) {
        const hitId = hit.dataset.hit;
        closeSearch();
        el<HTMLInputElement>('search').value = '';
        selectNode(hitId, true, true, false);
        if (s.surface === 'chart' && usesDockedInspector()) focusWorkspaceTop();
        return;
    }

    // Atlas zoom controls
    const zb = target.closest<HTMLElement>('[data-zoom]');
    if (zb && cameraCtrl) {
        const next = zb.dataset.zoom === 'home' ? home() : zoom(cameraCtrl.get(), zb.dataset.zoom === 'in' ? 1.25 : 0.8);
        cameraCtrl.set(next);
        return;
    }

    // Compare pin / unpin
    const picked = target.closest<HTMLElement>('[data-pin]');
    if (picked?.dataset.pin) {
        update({ pins: pin(s.pins, picked.dataset.pin) });
        return;
    }
    const unpin = target.closest<HTMLElement>('[data-unpin]');
    if (unpin?.dataset.unpin) {
        const nextPins = s.pins.filter(id => id !== unpin.dataset.unpin);
        update({ pins: nextPins });
        if (!nextPins.length && compareDialog.open) {
            compareDialog.close();
        } else {
            const anchor = el('comparisonDesk').querySelector<HTMLElement>('[data-unpin]') ?? maybeEl('closeCompare');
            anchor?.focus({ preventScroll: true });
        }
        return;
    }

    const depth = target.closest<HTMLElement>('[data-depth]');
    if (depth?.dataset.depth !== undefined) {
        update({ surface: 'chart', depth: Number(depth.dataset.depth) });
        return;
    }

    // Generic [data-node] & [data-view] triggers
    const t = target.closest<HTMLElement>('[data-node],[data-view]');
    if (t?.dataset.node) {
        const fromList = !!t.closest('#guideChoices');
        const fromComparison = !!t.closest('#comparisonDesk');
        const fromDetail = !!t.closest('#detail,#chartDetail');
        const fromEditions = !!t.closest('#editionsStage');
        if (fromComparison && compareDialog.open) closeDialogSilently(compareDialog);
        const keep = fromDetail || fromEditions || (fromComparison && s.surface !== 'chart');
        const fromMap = !!t.closest('#canvas,#guideChoices,.mobileIndex,#missingMarket,#editionsStage');
        selectNode(t.dataset.node, fromMap, true, keep);
        if (fromComparison) {
            const host = usesDockedInspector() ? el('chartDetail') : el('detail');
            host.focus({ preventScroll: true });
        } else if (fromDetail) {
            const host = usesDockedInspector() ? el('chartDetail') : el('detail');
            host.focus({ preventScroll: true });
        }
        if (fromList && e.detail === 0 && usesDockedInspector()) {
            el('guideChoices').querySelector<HTMLButtonElement>('[data-node="' + CSS.escape(t.dataset.node) + '"]')?.focus({ preventScroll: true });
        }
        return;
    }
    if (t?.dataset.view) {
        const view = t.dataset.view as State['view'];
        const curNode = db.get(s.selected);
        const compatible = !!curNode && (view !== 'matrix' || curNode.kind === 'album') && (view !== 'quadrant' || curNode.kind !== 'event');
        if (s.surface !== 'chart' && compatible) {
            const inGuide = guides[view].ids.includes(curNode!.id);
            if (inGuide) openGuide(view, curNode!.id);
            else {
                closeInspector(false);
                detailTab = defaultTabFor(curNode, 'chart', view);
                update({ surface: 'chart', story: '', view, scope: 'all', selected: curNode!.id, kind: '', branch: '', year: 2025, certainty: '', query: '', hub: '' });
            }
        } else if (s.scope === 'guide') {
            openGuide(view, compatible && guides[view].ids.includes(curNode!.id) ? curNode!.id : guides[view].selected);
        } else {
            const nextSelected = view === 'matrix' && curNode?.kind !== 'album' ? 'reflections' : s.selected;
            detailTab = defaultTabFor(db.get(nextSelected), 'chart', view);
            update({ surface: 'chart', story: '', view, selected: nextSelected });
        }
        el('atlasLensNav').querySelector<HTMLButtonElement>('[data-view="' + view + '"]')?.focus({ preventScroll: true });
    }
});

// Global keyboard shortcuts
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        if (hoveredId) clearHover();
    }
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test((e.target as Element).tagName)) {
        return;
    }
    if (inspectorDialog.open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
        !(e.target as Element).closest('[role="tablist"]')) {
        e.preventDefault();
        stepInspector(e.key === 'ArrowRight' ? 1 : -1);
        return;
    }
    if (e.key === 't') {
        el('theme').click();
        return;
    }
    if (e.key === '/') {
        e.preventDefault();
        if (inspectorDialog.open) closeInspector(false);
        if (compareDialog.open) compareDialog.close();
        if (colophonDialog.open) colophonDialog.close();
        el('search').focus();
        return;
    }
    if (['Enter', ' '].includes(e.key)) {
        const svgNode = (e.target as Element).closest<SVGGElement>('#plot .mark');
        const id = svgNode?.dataset.node;
        if (id) {
            e.preventDefault();
            selectNode(id, isCompactChartViewport());
            document.querySelector<SVGGElement>('.mark[data-node="' + CSS.escape(id) + '"]')?.focus();
        }
    }
});

matchMedia('(max-width: 580px)').addEventListener('change', () => {
    if (s.surface === 'chart') render();
});
matchMedia('(max-width: 680px)').addEventListener('change', () => {
    if (s.surface === 'chart') {
        if (!isCompactChartViewport() && inspectorDialog.open) {
            closeDialogSilently(inspectorDialog);
        }
        render();
    }
});

window.addEventListener('hashchange', () => {
    navHistory.length = 0;
    s = decode(location.hash);
    inspectorOpen = location.hash.includes('selected=') && s.surface !== 'chart' && s.surface !== 'stories';
    detailTab = defaultTabFor(db.get(s.selected), s.surface, s.view);
    render();
});

render();
