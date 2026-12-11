import { nodes, edges } from './data/catalog';
import type { AlbumCover, AtlasNode } from './data/model';
import { createIndex, query } from './engine';
import { themes } from './theme';
import { displayTitle } from './titles';
import { listeningTrails, resolveTrailStops } from './trails';
import { extractCoverTint } from './ui/ambient';
import { renderAlbumsPage } from './ui/albums';
import { renderDrawerContent } from './ui/drawer';
import { renderEditionDeskPanel, renderEditorialPage, renderEditionsMarkup } from './ui/editorial';
import {
    archiveDrawerLabels,
    buildArchiveIndex,
    esc,
    kindLabels,
    primaryArtistText,
    representativeCover,
} from './ui/helpers';
import type { EraId, SortId } from './ui/helpers';
import { renderHeroSection, renderHomePage, spotlightIds } from './ui/home';
import { decodeRoute, encodeRoute } from './ui/router';
import type { EditorialTab, PageId, RouteState } from './ui/router';

type ViewTransitionLike = { finished: Promise<void> };

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as T;
const maybeEl = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;

const albumArt = new Map<string, AlbumCover>(Object.entries(JSON.parse(el('albumArt').textContent!)));
const editionArt = new Map<string, string>(
    Object.entries(JSON.parse(maybeEl('editionArt')?.textContent || '{}'))
);
const editorialArt = new Map<string, string>(
    Object.entries(JSON.parse(maybeEl('editorialArt')?.textContent || '{}'))
);
const archive = buildArchiveIndex(nodes, edges, albumArt);
const searchIndex = createIndex(nodes);

let state: RouteState = decodeRoute(location.hash);
let spotlightId: string = spotlightIds[0];
let currentAlbumIds: string[] = [];
let trackQuery = '';
let activeEditionCatalog = 'LITA 163';
let showAllCredits = false;
const drawerHistory: string[] = [];

// Top-layer dialogs & transitions
const inspectorDialog = el<HTMLDialogElement>('inspectorDialog');
const colophonDialog = el<HTMLDialogElement>('colophonDialog');
let inspectorReturnFocus: HTMLElement | null = null;
let colophonReturnFocus: HTMLElement | null = null;
let suppressInspectorFocusReturn = false;
let suppressColophonFocusReturn = false;

// Home hero spotlight smooth persistent clock (never stalls across clicks, theme toggles, or file:// open)
const HERO_DURATION_MS = 6500;
let heroElapsed = 0;
let heroLastTick = 0;
let tintSeq = 0;
let vtSeq = 0;
let inspectorTransitioningClose = false;
let liftedSleeveEl: HTMLElement | null = null;
let returnSleeveOrigin: HTMLElement | null = null;
let allowReturnFlight = false;

// Search combobox state
let searchActive = false;
let searchOptionIndex = -1;

// Rendered page cache key so opening/closing the drawer doesn't destroy page scroll or DOM unnecessarily
let lastPageKey = '';

function announce(msg: string) {
    const live = el('liveAnnouncer');
    live.textContent = '';
    requestAnimationFrame(() => { live.textContent = msg; });
}

function restoreFocusSafe(target: HTMLElement | null) {
    if (target && target.isConnected && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
    }
}

function setLiftedSleeve(frame: HTMLElement | null) {
    if (liftedSleeveEl && liftedSleeveEl !== frame) {
        liftedSleeveEl.classList.remove('is-sleeve-lifted');
    }
    liftedSleeveEl = frame && frame.isConnected ? frame : null;
    if (liftedSleeveEl) {
        liftedSleeveEl.classList.add('is-sleeve-lifted');
    }
}

function clearTransitionNames() {
    document.documentElement.classList.remove('vt-drawer', 'vt-drawer-open', 'vt-drawer-close');
    inspectorDialog.style.viewTransitionName = '';
    document.querySelectorAll<HTMLElement>('[style*="active-sleeve"], [style*="inspector-sheet"]').forEach(node => {
        node.style.viewTransitionName = '';
    });
}

function isFlightEligibleSleeve(frame: HTMLElement | null): frame is HTMLElement {
    if (!frame || !frame.isConnected) return false;
    // Keep the oversized Home Hero showcase grounded on the left instead of shrinking it into the drawer
    if (frame.closest('.homeHero')) return false;
    const r = frame.getBoundingClientRect();
    if (r.width < 100 || r.height < 100 || r.width > 340 || r.height > 340) return false;
    if (Math.abs(r.width - r.height) > 6) return false;
    // Only fly sleeves that are completely unclipped below the sticky masthead and above the bottom fold,
    // so a partially scrolled cover never pops out on top of the black navigation bar.
    const mastBottom = document.querySelector('.siteMast')?.getBoundingClientRect().bottom ?? 0;
    return r.top >= mastBottom + 4 && r.bottom <= window.innerHeight - 4;
}

function startTransition(run: () => void, sourceSleeve?: HTMLElement | null, isDrawerOpen = false) {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => ViewTransitionLike };
    const isMobileSheet = window.innerWidth <= 680;
    const source = !isMobileSheet && isFlightEligibleSleeve(sourceSleeve ?? null) ? sourceSleeve! : null;
    if (
        (isDrawerOpen && isMobileSheet) ||
        typeof doc.startViewTransition !== 'function' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
        run();
        if (isDrawerOpen && !isMobileSheet) setLiftedSleeve(source);
        return;
    }
    const token = ++vtSeq;
    inspectorTransitioningClose = false;
    clearTransitionNames();
    const wasOpen = inspectorDialog.open;
    if (isDrawerOpen && !wasOpen) {
        document.documentElement.classList.add('vt-drawer', 'vt-drawer-open');
    }
    if (source) source.style.viewTransitionName = 'active-sleeve';
    try {
        const vt = doc.startViewTransition(() => {
            if (token !== vtSeq) return;
            if (source) {
                source.style.viewTransitionName = '';
                setLiftedSleeve(source);
            }
            run();
            if (!wasOpen && inspectorDialog.open) {
                inspectorDialog.style.viewTransitionName = 'inspector-sheet';
            }
            if (source && inspectorDialog.open) {
                const targetCover = inspectorDialog.querySelector<HTMLElement>('.drawerCoverFrame');
                if (targetCover) targetCover.style.viewTransitionName = 'active-sleeve';
            }
        });
        vt.finished.finally(() => {
            if (token !== vtSeq) return;
            clearTransitionNames();
        });
    } catch {
        if (token === vtSeq) clearTransitionNames();
        run();
    }
}

function findVisibleReturnSleeve(recordId: string, preferred?: HTMLElement | null): HTMLElement | null {
    if (!recordId || !allowReturnFlight) return null;
    if (preferred && isFlightEligibleSleeve(preferred)) return preferred;
    const escaped = CSS.escape(recordId);
    const candidates = Array.from(
        el('appMain').querySelectorAll<HTMLElement>(
            '[data-open-record="' + escaped + '"] .albumArtFrame, [data-story-inspect="' + escaped + '"] .storySpotlightArtwork'
        )
    );
    for (const frame of candidates) {
        if (isFlightEligibleSleeve(frame)) return frame;
    }
    return null;
}

function closeDialogSilently(dialog: HTMLDialogElement) {
    if (!dialog.open) return;
    if (dialog === inspectorDialog) suppressInspectorFocusReturn = true;
    else if (dialog === colophonDialog) suppressColophonFocusReturn = true;
    dialog.close();
}

function syncPressedCards() {
    const active = inspectorDialog.open ? state.selected : '';
    el('appMain').querySelectorAll<HTMLElement>('[data-open-record][aria-pressed]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.openRecord === active));
    });
}

function finalizeCloseDrawer(restoreFocus: boolean) {
    if (!restoreFocus) suppressInspectorFocusReturn = true;
    state = { ...state, selected: '' };
    drawerHistory.length = 0;
    showAllCredits = false;
    returnSleeveOrigin = null;
    allowReturnFlight = false;
    setLiftedSleeve(null);
    if (inspectorDialog.open) {
        inspectorDialog.close();
    } else {
        el('detail').replaceChildren();
        inspectorDialog.style.removeProperty('--sleeve-tint');
        syncPressedCards();
    }
    history.replaceState(null, '', encodeRoute(state));
}

function closeDrawer(restoreFocus = true, animate = false) {
    if (!animate || window.innerWidth <= 680 || !inspectorDialog.open || inspectorTransitioningClose) {
        finalizeCloseDrawer(restoreFocus);
        return;
    }
    const doc = document as Document & { startViewTransition?: (cb: () => void) => ViewTransitionLike };
    if (typeof doc.startViewTransition !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        finalizeCloseDrawer(restoreFocus);
        return;
    }
    const token = ++vtSeq;
    clearTransitionNames();
    const closingId = state.selected;
    const drawerCover = inspectorDialog.querySelector<HTMLElement>('.drawerCoverFrame');
    const destSleeve = drawerCover ? findVisibleReturnSleeve(closingId, returnSleeveOrigin) : null;
    inspectorTransitioningClose = true;
    document.documentElement.classList.add('vt-drawer', 'vt-drawer-close');
    if (destSleeve) setLiftedSleeve(destSleeve);
    inspectorDialog.style.viewTransitionName = 'inspector-sheet';
    if (drawerCover && destSleeve) drawerCover.style.viewTransitionName = 'active-sleeve';

    try {
        const vt = doc.startViewTransition(() => {
            if (token !== vtSeq) {
                finalizeCloseDrawer(restoreFocus);
                return;
            }
            inspectorDialog.style.viewTransitionName = '';
            if (drawerCover) drawerCover.style.viewTransitionName = '';
            finalizeCloseDrawer(restoreFocus);
            if (destSleeve && destSleeve.isConnected) {
                destSleeve.style.viewTransitionName = 'active-sleeve';
            }
        });
        vt.finished.finally(() => {
            if (token !== vtSeq) return;
            inspectorTransitioningClose = false;
            clearTransitionNames();
        });
    } catch {
        if (token === vtSeq) {
            inspectorTransitioningClose = false;
            clearTransitionNames();
        }
        finalizeCloseDrawer(restoreFocus);
    }
}

function bindBackdropFallback(dialog: HTMLDialogElement) {
    let downOutside = false;
    dialog.addEventListener('pointerdown', e => {
        if (e.target !== dialog) {
            downOutside = false;
            return;
        }
        const rect = dialog.getBoundingClientRect();
        downOutside = e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
    });
    dialog.addEventListener('click', e => {
        if (e.target === dialog && downOutside && dialog.open) {
            downOutside = false;
            if (dialog === inspectorDialog) closeDrawer(true, true);
            else dialog.close();
        }
    });
}

if (!('closedBy' in HTMLDialogElement.prototype)) {
    bindBackdropFallback(inspectorDialog);
    bindBackdropFallback(colophonDialog);
}

inspectorDialog.addEventListener('cancel', e => {
    if (e.cancelable && inspectorDialog.open && !inspectorTransitioningClose) {
        e.preventDefault();
        closeDrawer(true, true);
    }
});

inspectorDialog.addEventListener('close', () => {
    el('detail').replaceChildren();
    inspectorDialog.style.removeProperty('--sleeve-tint');
    returnSleeveOrigin = null;
    allowReturnFlight = false;
    setLiftedSleeve(null);
    if (state.selected) {
        state = { ...state, selected: '' };
        history.replaceState(null, '', encodeRoute(state));
    }
    syncPressedCards();
    const shouldRestore = !suppressInspectorFocusReturn;
    suppressInspectorFocusReturn = false;
    const prev = inspectorReturnFocus;
    inspectorReturnFocus = null;
    if (shouldRestore) restoreFocusSafe(prev);
    syncHeroCarousel();
});

colophonDialog.addEventListener('close', () => {
    const shouldRestore = !suppressColophonFocusReturn;
    suppressColophonFocusReturn = false;
    const prev = colophonReturnFocus;
    colophonReturnFocus = null;
    if (shouldRestore) restoreFocusSafe(prev);
    syncHeroCarousel();
});

function applyAmbientTint(cover: AlbumCover | undefined) {
    const seq = ++tintSeq;
    if (!cover?.image) {
        inspectorDialog.style.removeProperty('--sleeve-tint');
        return;
    }
    extractCoverTint(cover.image).then(tint => {
        if (seq !== tintSeq) return;
        if (tint) inspectorDialog.style.setProperty('--sleeve-tint', tint);
        else inspectorDialog.style.removeProperty('--sleeve-tint');
    });
}

function activeStepList(): string[] {
    if (state.page === 'editorial' && state.editorialTab === 'stories' && state.story) {
        const trail = listeningTrails.find(t => t.id === state.story);
        if (trail) return resolveTrailStops(trail, archive.db).map(st => st.id);
    }
    if (state.page === 'albums' && currentAlbumIds.length) return currentAlbumIds;
    return [];
}

function renderDrawer() {
    const node = state.selected ? archive.db.get(state.selected) : undefined;
    if (!node) {
        if (inspectorDialog.open) closeDialogSilently(inspectorDialog);
        el('detail').replaceChildren();
        inspectorDialog.style.removeProperty('--sleeve-tint');
        syncPressedCards();
        return;
    }

    const stepList = activeStepList();
    const stepIdx = stepList.indexOf(node.id);
    const backId = drawerHistory.at(-1);
    const backNode = backId && backId !== node.id ? archive.db.get(backId) : undefined;

    const host = el('detail');
    host.innerHTML = renderDrawerContent(archive, edges, {
        node,
        backNode,
        stepPosition: stepIdx >= 0 ? { index: stepIdx, total: stepList.length } : undefined,
        showAllCredits,
    });

    inspectorDialog.setAttribute('aria-labelledby', 'drawerRecordTitle');
    inspectorDialog.removeAttribute('aria-label');
    host.setAttribute('aria-label', archiveDrawerLabels[node.kind]);

    applyAmbientTint(representativeCover(archive, node));

    if (!inspectorDialog.open) {
        closeDialogSilently(colophonDialog);
        inspectorReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        inspectorDialog.showModal();
    }
    syncPressedCards();
    syncHeroCarousel();

    // Wire drawer buttons
    const closeEl = maybeEl('closeDrawer');
    if (closeEl) closeEl.onclick = () => closeDrawer(true, true);

    const backEl = maybeEl('recordBack');
    if (backEl) {
        backEl.onclick = () => {
            const prevId = drawerHistory.pop();
            if (!prevId || !archive.db.has(prevId)) return;
            showAllCredits = false;
            state = { ...state, selected: prevId };
            setLiftedSleeve(findVisibleReturnSleeve(prevId));
            renderDrawer();
            history.replaceState(null, '', encodeRoute(state));
            maybeEl('detail')?.querySelector<HTMLElement>('.drawerScrollBody')?.scrollTo({ top: 0 });
        };
    }

    const prevEl = maybeEl('drawerPrev');
    if (prevEl) prevEl.onclick = () => stepDrawer(-1);
    const nextEl = maybeEl('drawerNext');
    if (nextEl) nextEl.onclick = () => stepDrawer(1);

    const expandEl = maybeEl('expandAllCredits');
    if (expandEl) {
        expandEl.onclick = () => {
            showAllCredits = true;
            renderDrawer();
        };
    }
}

function stepDrawer(delta: number) {
    const list = activeStepList();
    if (list.length < 2) return;
    const cur = list.indexOf(state.selected);
    const nextIdx = cur < 0 ? 0 : (cur + delta + list.length) % list.length;
    drawerHistory.length = 0;
    showAllCredits = false;
    returnSleeveOrigin = null;
    state = { ...state, selected: list[nextIdx] };
    setLiftedSleeve(findVisibleReturnSleeve(state.selected));
    renderDrawer();
    history.replaceState(null, '', encodeRoute(state));
    maybeEl('detail')?.querySelector<HTMLElement>('.drawerScrollBody')?.scrollTo({ top: 0 });
}

function openRecord(id: string, sourceSleeve?: HTMLElement | null, fromHero = false) {
    if (!archive.db.has(id)) return;
    const wasOpen = inspectorDialog.open;
    const isMobileSheet = window.innerWidth <= 680;
    const eligibleSource = !wasOpen && !fromHero && !isMobileSheet && isFlightEligibleSleeve(sourceSleeve ?? null) ? sourceSleeve! : null;
    if (wasOpen && state.selected && state.selected !== id) {
        drawerHistory.push(state.selected);
        if (drawerHistory.length > 20) drawerHistory.shift();
        returnSleeveOrigin = null;
        allowReturnFlight = false;
    } else if (!wasOpen) {
        drawerHistory.length = 0;
        returnSleeveOrigin = eligibleSource;
        allowReturnFlight = Boolean(eligibleSource);
    }
    showAllCredits = false;

    const apply = () => {
        state = { ...state, selected: id };
        if (wasOpen) setLiftedSleeve(findVisibleReturnSleeve(id));
        renderDrawer();
        history.replaceState(null, '', encodeRoute(state));
        maybeEl('detail')?.querySelector<HTMLElement>('.drawerScrollBody')?.scrollTo({ top: 0 });
    };

    if (!wasOpen) {
        startTransition(apply, eligibleSource, true);
    } else {
        apply();
    }
}

function openColophonModal(returnFocusEl?: HTMLElement | null) {
    closeDialogSilently(inspectorDialog);
    if (!colophonDialog.open) {
        colophonReturnFocus = returnFocusEl ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
        colophonDialog.showModal();
    }
    el('closeColophon').focus({ preventScroll: true });
    syncHeroCarousel();
}

function applyTheme() {
    const palette = state.theme === 'slate' ? themes.slate : themes.paper;
    for (const [k, v] of Object.entries(palette)) {
        document.documentElement.style.setProperty('--' + k, v);
    }
    document.documentElement.dataset.theme = state.theme;
    const isNight = state.theme === 'slate';
    const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = isNight ? '#0B0F18' : '#F1F2F0';
    const btn = el('themeToggle');
    btn.textContent = isNight ? '日间' : '夜间';
    btn.setAttribute('aria-pressed', String(isNight));
    btn.setAttribute('aria-label', isNight ? '切换至日间模式' : '切换至夜间模式');
}

function isHeroPaused(heroEl: HTMLElement): boolean {
    if (state.page !== 'home') return true;
    if (inspectorDialog.open || colophonDialog.open) return true;
    if (document.visibilityState !== 'visible') return true;
    if (matchMedia('(hover: hover)').matches && heroEl.querySelector('.homeHeroCoverBtn:hover')) return true;
    return false;
}

function paintHeroBars(heroEl: HTMLElement, instant = false) {
    const ratio = Math.max(0, Math.min(1, heroElapsed / HERO_DURATION_MS));
    heroEl.querySelectorAll<HTMLElement>('.heroPickBtn').forEach(btn => {
        const bar = btn.querySelector<HTMLElement>('.heroPickBar');
        if (!bar) return;
        const active = btn.getAttribute('aria-pressed') === 'true';
        if (instant || !active) {
            bar.style.transition = 'none';
            bar.style.transform = active ? 'scaleX(' + ratio.toFixed(4) + ')' : 'scaleX(0)';
            if (active) {
                void bar.offsetWidth;
                bar.style.transition = '';
            }
        } else {
            bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
        }
    });
}

function tickHero() {
    const now = performance.now();
    const dt = heroLastTick ? Math.min(200, Math.max(0, now - heroLastTick)) : 0;
    heroLastTick = now;

    if (state.page !== 'home') return;
    const heroEl = el('appMain').querySelector<HTMLElement>('.homeHero');
    if (!heroEl) return;

    if (!isHeroPaused(heroEl)) {
        heroElapsed += dt;
        if (heroElapsed >= HERO_DURATION_MS) {
            const curIdx = spotlightIds.indexOf(spotlightId as (typeof spotlightIds)[number]);
            const nextId = spotlightIds[(curIdx + 1) % spotlightIds.length];
            setHeroSpotlight(nextId, false);
            return;
        }
        paintHeroBars(heroEl, false);
    }
}

function syncHeroCarousel(reset = false) {
    if (reset) heroElapsed = 0;
    heroLastTick = performance.now();
    if (state.page !== 'home') return;
    const heroEl = el('appMain').querySelector<HTMLElement>('.homeHero');
    if (heroEl) paintHeroBars(heroEl, reset);
}

function setHeroSpotlight(nextId: string, restoreFocus: boolean) {
    spotlightId = nextId;
    heroElapsed = 0;
    heroLastTick = performance.now();
    const heroEl = el('appMain').querySelector<HTMLElement>('.homeHero');
    if (heroEl) {
        const tmp = document.createElement('div');
        tmp.innerHTML = renderHeroSection(archive, spotlightId, true);
        const nextHero = tmp.firstElementChild as HTMLElement | null;
        if (nextHero) {
            // Update media & copy in place while keeping the 4 picker buttons intact (zero flicker / zero hover drop)
            const curMedia = heroEl.querySelector('.homeHeroMedia');
            const newMedia = nextHero.querySelector('.homeHeroMedia');
            if (curMedia && newMedia) curMedia.innerHTML = newMedia.innerHTML;

            const curMeta = heroEl.querySelector('.homeHeroMeta');
            const newMeta = nextHero.querySelector('.homeHeroMeta');
            if (curMeta && newMeta) curMeta.innerHTML = newMeta.innerHTML;

            const curH1 = heroEl.querySelector('h1');
            const newH1 = nextHero.querySelector('h1');
            if (curH1 && newH1) {
                curH1.lang = newH1.lang;
                curH1.textContent = newH1.textContent;
            }

            const curArtist = heroEl.querySelector('.homeHeroArtist');
            const newArtist = nextHero.querySelector('.homeHeroArtist');
            if (curArtist && newArtist) curArtist.textContent = newArtist.textContent;

            const curDesc = heroEl.querySelector('.homeHeroDesc');
            const newDesc = nextHero.querySelector('.homeHeroDesc');
            if (curDesc && newDesc) curDesc.textContent = newDesc.textContent;

            const curOpen = heroEl.querySelector<HTMLElement>('.homeHeroActions [data-open-record]');
            const newOpen = nextHero.querySelector<HTMLElement>('.homeHeroActions [data-open-record]');
            if (curOpen && newOpen) curOpen.dataset.openRecord = newOpen.dataset.openRecord;

            heroEl.querySelectorAll<HTMLElement>('[data-spotlight]').forEach(btn => {
                btn.setAttribute('aria-pressed', String(btn.dataset.spotlight === spotlightId));
            });

            heroEl.classList.remove('is-entering');
            void heroEl.offsetWidth;
            heroEl.classList.add('is-entering');
        }
        lastPageKey = 'home|' + spotlightId + '||';
        paintHeroBars(heroEl, true);
        if (restoreFocus) {
            heroEl.querySelector<HTMLElement>('[data-spotlight="' + CSS.escape(spotlightId) + '"]')?.focus({ preventScroll: true });
        }
    } else {
        renderPage(true);
    }
}

window.setInterval(tickHero, 50);
document.addEventListener('visibilitychange', () => {
    heroLastTick = performance.now();
});

function syncNav() {
    el('primaryNav').querySelectorAll<HTMLButtonElement>('[data-page]').forEach(btn => {
        const active = btn.dataset.page === state.page;
        if (active) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
        btn.setAttribute('aria-pressed', String(active));
    });
}

function renderPage(force = false) {
    applyTheme();
    syncNav();

    const pageKey = [
        state.page,
        state.page === 'home' ? spotlightId : '',
        state.page === 'albums' ? [state.era, state.sort].join(':') : '',
        state.page === 'editorial' ? [state.editorialTab, state.story].join(':') : '',
    ].join('|');

    if (force || pageKey !== lastPageKey) {
        lastPageKey = pageKey;
        const main = el('appMain');
        if (state.page === 'home') {
            heroElapsed = 0;
            main.innerHTML = renderHomePage(archive, spotlightId, state.selected);
        } else if (state.page === 'albums') {
            const res = renderAlbumsPage(archive, state);
            currentAlbumIds = res.ids;
            main.innerHTML = res.html;
            const sortSel = maybeEl<HTMLSelectElement>('albumSortSelect');
            if (sortSel) {
                sortSel.onchange = () => navigate({ sort: sortSel.value as SortId }, false);
            }
        } else if (state.page === 'editorial') {
            main.innerHTML = renderEditorialPage(archive, nodes, edges, state, trackQuery, editionArt, editorialArt, activeEditionCatalog);
            bindEditorialInputs();
        }
    }

    if (state.selected && archive.db.has(state.selected)) {
        renderDrawer();
    } else if (inspectorDialog.open) {
        closeDialogSilently(inspectorDialog);
    } else {
        syncPressedCards();
    }
    syncHeroCarousel();
}

function refreshEditionsView() {
    const statusEl = maybeEl('trackStatus');
    const resetEl = maybeEl<HTMLButtonElement>('trackReset');
    const listEl = maybeEl('editionList');
    if (!listEl) return;
    const res = renderEditionsMarkup(nodes, trackQuery, editionArt, activeEditionCatalog);
    listEl.innerHTML = res.html;
    if (statusEl) statusEl.textContent = res.status;
    if (resetEl) resetEl.hidden = !trackQuery.trim();
}

function bindEditorialInputs() {
    const searchEl = maybeEl<HTMLInputElement>('trackSearch');
    const resetEl = maybeEl<HTMLButtonElement>('trackReset');
    const listEl = maybeEl('editionList');
    if (!searchEl || !listEl) return;

    const refresh = () => {
        trackQuery = searchEl.value;
        refreshEditionsView();
    };
    searchEl.oninput = refresh;
    if (resetEl) {
        resetEl.onclick = () => {
            searchEl.value = '';
            refresh();
            searchEl.focus({ preventScroll: true });
        };
    }
    if (trackQuery.trim()) refresh();
}

function navigate(patch: Partial<RouteState>, scrollTop = true, withTransition = false) {
    const prevPage = state.page;
    const prevStory = state.story;
    state = { ...state, ...patch };
    history.replaceState(null, '', encodeRoute(state));
    const paint = () => {
        renderPage();
        if (scrollTop && (state.page !== prevPage || state.story !== prevStory)) {
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
    };
    if (withTransition) startTransition(paint);
    else paint();
}

// Global Thumbnail Search Combobox
function closeSearch() {
    searchActive = false;
    searchOptionIndex = -1;
    el('searchMatches').hidden = true;
    const input = el<HTMLInputElement>('search');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
}

function setActiveSearchOption(idx: number) {
    const opts = Array.from(el('searchMatches').querySelectorAll<HTMLButtonElement>('[role="option"]'));
    if (!opts.length) return;
    searchOptionIndex = (idx + opts.length) % opts.length;
    opts.forEach((opt, i) => {
        const active = i === searchOptionIndex;
        opt.classList.toggle('is-active', active);
        opt.setAttribute('aria-selected', String(active));
    });
    el('search').setAttribute('aria-activedescendant', opts[searchOptionIndex].id);
    opts[searchOptionIndex].scrollIntoView({ block: 'nearest' });
}

function renderSearchMatches(rawTerm: string) {
    const term = rawTerm.trim();
    const box = el('searchMatches');
    if (!term) {
        closeSearch();
        return;
    }
    const hits = query(searchIndex, { year: 2025, kind: '', branch: '', certainty: '', query: term });
    const top = hits.slice(0, 8);
    if (!top.length) {
        box.innerHTML = '<p class="searchEmpty">没有匹配的唱片、音乐人或曲风</p>';
        box.hidden = false;
        searchActive = true;
        searchOptionIndex = -1;
        el('search').setAttribute('aria-expanded', 'true');
        el('search').removeAttribute('aria-activedescendant');
        return;
    }

    box.innerHTML = top.map((node, i) => {
        const title = displayTitle(node);
        const cov = representativeCover(archive, node);
        const artist = node.kind === 'album' ? primaryArtistText(archive, node.id) : node.en;
        const sub = (artist && artist.toLowerCase() !== title.toLowerCase() ? artist + ' · ' : '') + node.year;
        return '<button type="button" role="option" id="search-opt-' + i + '" data-search-hit="' + esc(node.id) +
            '" aria-selected="' + (i === 0) + '"' + (i === 0 ? ' class="is-active"' : '') + '>' +
            '<span class="searchThumb">' +
                (cov ? '<img src="' + esc(cov.image) + '" alt="" width="36" height="36" decoding="async">' : '<span>' + esc(kindLabels[node.kind].slice(0, 1)) + '</span>') +
            '</span>' +
            '<span class="searchInfo"><strong>' + esc(title) + '</strong><small>' + esc(sub) + '</small></span>' +
            '<span class="searchKindTag">' + kindLabels[node.kind] + '</span>' +
        '</button>';
    }).join('');
    box.hidden = false;
    searchActive = true;
    searchOptionIndex = 0;
    el('search').setAttribute('aria-expanded', 'true');
    el('search').setAttribute('aria-activedescendant', 'search-opt-0');
}

const searchInput = el<HTMLInputElement>('search');
const siteMast = document.querySelector<HTMLElement>('.siteMast');
const mobileSearchToggle = maybeEl<HTMLButtonElement>('mobileSearchToggle');

function setMobileSearchOpen(open: boolean) {
    if (!siteMast || !mobileSearchToggle) return;
    siteMast.classList.toggle('is-search-open', open);
    mobileSearchToggle.setAttribute('aria-expanded', String(open));
    mobileSearchToggle.setAttribute('aria-label', open ? '收起搜索' : '展开搜索');
    if (!open) closeSearch();
}

if (mobileSearchToggle) {
    mobileSearchToggle.onclick = () => {
        const next = !siteMast?.classList.contains('is-search-open');
        setMobileSearchOpen(next);
        if (next) {
            searchInput.focus();
            if (searchInput.value.trim()) renderSearchMatches(searchInput.value);
        }
    };
}

searchInput.oninput = () => renderSearchMatches(searchInput.value);
searchInput.addEventListener('keydown', e => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape') {
        if (searchActive) {
            e.preventDefault();
            closeSearch();
        } else if (searchInput.value) {
            searchInput.value = '';
        } else if (siteMast?.classList.contains('is-search-open')) {
            setMobileSearchOpen(false);
            mobileSearchToggle?.focus({ preventScroll: true });
        }
        return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!searchActive && searchInput.value.trim()) renderSearchMatches(searchInput.value);
        if (searchActive) {
            e.preventDefault();
            setActiveSearchOption(searchOptionIndex < 0 ? 0 : searchOptionIndex + (e.key === 'ArrowDown' ? 1 : -1));
        }
        return;
    }
    if (e.key === 'Enter' && searchActive) {
        const opts = Array.from(el('searchMatches').querySelectorAll<HTMLButtonElement>('[role="option"]'));
        const chosen = opts[searchOptionIndex >= 0 ? searchOptionIndex : 0];
        if (chosen) {
            e.preventDefault();
            chosen.click();
        }
    }
});
el('searchMatches').addEventListener('mousedown', e => e.preventDefault());
document.addEventListener('pointerdown', e => {
    const t = e.target as Element;
    if (searchActive && !t.closest('.searchBox')) closeSearch();
    if (siteMast?.classList.contains('is-search-open') && !t.closest('.searchBox') && !t.closest('#mobileSearchToggle')) {
        setMobileSearchOpen(false);
    }
});

// Static header & dialog triggers — switch theme via native GPU CSS transitions (zero View Transition snapshot stutter)
el('themeToggle').onclick = () => {
    state = { ...state, theme: state.theme === 'slate' ? 'paper' : 'slate' };
    history.replaceState(null, '', encodeRoute(state));
    applyTheme();
};
el('openColophon').onclick = () => openColophonModal(el('openColophon'));
el('closeColophon').onclick = () => colophonDialog.close();

// Populate footer & colophon stats
function populateStaticStats() {
    const commercialCount = archive.albums.filter(a => a.commercial !== 'unknown').length;
    const revivalCount = archive.albums.filter(a => a.revival_basis && a.revival_basis !== 'unknown').length;
    el('researchCoverage').textContent = '本档案收录 ' + archive.albums.length +
        ' 张专辑（含 1970 年代前史及 1990 年代至今的延伸录音，初版介质涵盖黑胶、CD 与数字发行）、' +
        archive.artists.length + ' 位音乐人或组合、' + archive.genres.length + ' 种风格参照与 ' + archive.events.length +
        ' 项传播事件。其中 ' + commercialCount + ' 张专辑附有日本初版榜单或销量记录，' + revivalCount +
        ' 张附有整张专辑的再版、收藏或重评记录。';
}
populateStaticStats();

// Delegated interactions across the whole app
document.addEventListener('click', e => {
    const target = e.target as Element;

    const searchHit = target.closest<HTMLElement>('[data-search-hit]');
    if (searchHit?.dataset.searchHit) {
        const id = searchHit.dataset.searchHit;
        closeSearch();
        setMobileSearchOpen(false);
        searchInput.value = '';
        openRecord(id);
        return;
    }

    const navBtn = target.closest<HTMLElement>('#primaryNav [data-page], [data-go-page]');
    if (navBtn) {
        const nextPage = (navBtn.dataset.page || navBtn.dataset.goPage) as PageId;
        if (inspectorDialog.open) closeDrawer(false, false);
        navigate({ page: nextPage, story: nextPage === 'editorial' ? '' : state.story }, true, true);
        return;
    }

    const spotlightBtn = target.closest<HTMLElement>('[data-spotlight]');
    if (spotlightBtn?.dataset.spotlight) {
        // Only preserve focus ring on keyboard activation (detail === 0), not mouse click
        setHeroSpotlight(spotlightBtn.dataset.spotlight, e.detail === 0);
        return;
    }

    if (target.closest('[data-go-editions]')) {
        navigate({ page: 'editorial', editorialTab: 'editions', story: '' }, true, true);
        return;
    }

    const openEd = target.closest<HTMLElement>('[data-open-edition]');
    if (openEd?.dataset.openEdition) {
        trackQuery = '';
        activeEditionCatalog = openEd.dataset.openEdition;
        closeDrawer(false, false);
        navigate({ page: 'editorial', editorialTab: 'editions', story: '' }, true, true);
        return;
    }

    const selectEd = target.closest<HTMLElement>('[data-select-edition]');
    if (selectEd?.dataset.selectEdition) {
        const cat = selectEd.dataset.selectEdition;
        activeEditionCatalog = cat;
        const desk = maybeEl('editionDeskPanel');
        if (desk) {
            // Update only the sticky tracklist desk & pressed state -> literal 0px scroll jump
            document.querySelectorAll<HTMLButtonElement>('[data-select-edition]').forEach(btn => {
                btn.setAttribute('aria-pressed', String(btn.dataset.selectEdition === cat));
            });
            desk.innerHTML = renderEditionDeskPanel(nodes, editionArt, cat);
            desk.scrollTop = 0;
            const mobileLabel = maybeEl('editionMobileCurrent');
            const heading = desk.querySelector('h3')?.textContent?.trim();
            if (mobileLabel && heading) mobileLabel.textContent = heading;
            if (window.innerWidth <= 980) {
                desk.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        } else {
            refreshEditionsView();
        }
        return;
    }

    if (target.closest('[data-jump-desk]')) {
        maybeEl('editionDeskPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
    }

    if (target.closest('[data-editions-top]')) {
        maybeEl('editionsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
    }

    const setEra = target.closest<HTMLElement>('[data-set-era]');
    if (setEra && setEra.dataset.setEra !== undefined) {
        navigate({ era: setEra.dataset.setEra as EraId }, false);
        return;
    }

    const edTab = target.closest<HTMLElement>('[data-editorial-tab]');
    if (edTab?.dataset.editorialTab) {
        navigate({ editorialTab: edTab.dataset.editorialTab as EditorialTab, story: '' }, false);
        return;
    }

    const openStory = target.closest<HTMLElement>('[data-open-story]');
    if (openStory?.dataset.openStory) {
        navigate({ page: 'editorial', editorialTab: 'stories', story: openStory.dataset.openStory }, true, true);
        return;
    }

    if (target.closest('[data-story-back]')) {
        navigate({ page: 'editorial', editorialTab: 'stories', story: '' }, true, true);
        return;
    }

    // Any record / cover / edition artist / story stop trigger -> open in drawer with View Transition
    const recTrigger = target.closest<HTMLElement>('[data-open-record], [data-story-inspect], #editionList button[data-node]');
    if (recTrigger) {
        const id = recTrigger.dataset.openRecord || recTrigger.dataset.storyInspect || recTrigger.dataset.node;
        if (id && archive.db.has(id)) {
            const fromHero = Boolean(recTrigger.closest('.homeHero'));
            const sleeveFrame = fromHero
                ? null
                : recTrigger.querySelector<HTMLElement>('.albumArtFrame, .storySpotlightArtwork') ??
                  recTrigger.closest('.storyStopEntry')?.querySelector<HTMLElement>('.storySpotlightArtwork') ??
                  null;
            openRecord(id, sleeveFrame, fromHero);
        }
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test((e.target as Element).tagName)) return;
    if (inspectorDialog.open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        stepDrawer(e.key === 'ArrowRight' ? 1 : -1);
        return;
    }
    if (e.key === 't') {
        el('themeToggle').click();
        return;
    }
    if (e.key === '/') {
        e.preventDefault();
        if (inspectorDialog.open) closeDrawer(false, false);
        if (colophonDialog.open) colophonDialog.close();
        if (window.innerWidth <= 640) setMobileSearchOpen(true);
        searchInput.focus();
    }
});

window.addEventListener('hashchange', () => {
    state = decodeRoute(location.hash);
    renderPage(true);
});

renderPage(true);
