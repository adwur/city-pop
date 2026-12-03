import {directory, trackCount} from './directory';
import {editions} from './data/listening-index';
import {marketGroups} from './market';
import {card, originalTitle, readerPage} from './detail';
import type {ReaderSection} from './detail';
import {guides, fullReading} from './guide';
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
import { branches, roles } from './data/model';
import type {AtlasNode} from './data/model';
import { query, createIndex } from './engine';
import { chart, html } from './chart';
import { decode, encode, views, pin } from './state';
import type { State } from './state';
import { themes } from './theme';
let db = new Map(nodes.map(n => [n.id, n]));
let index = createIndex(nodes);
let s = decode(location.hash);
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as T;
const descriptions: Record<string, string> = { quadrant: '横轴从欧美音乐根源走向日本本土歌谣，纵轴从夜间都市走向日间海岸。引线连接原始坐标与避让后的节点。金色轨迹为逐年累计的艺人与专辑样本重心。', matrix: '横向取专辑在日本的榜位或有明确时间窗口的销量，纵向按海外再版、收藏记录、评论与重听、整碟致敬等证据类型分行。行的高低没有热度含义。单曲榜、艺人问卷、平台累计听众可在档案中另查。同格内的位置仅用于排版。', timeline: '1970 年代奠基、1978–1986 鼎盛、1987 至 1990 年代分化、2010 年后回流。横轴为入谱年，各条泳道标出分支；线段表示入选的跨分支关联。', graph: '箭头从来源指向作品或风格。选择节点可查看关联署名与风格判断。' };
const confidence = { verified: '有据可查', consensus: '常见判断', debatable: '归类有争议' };
let searchActive = false;
let visibleIds = new Set<string>();
function choiceButton(n: AtlasNode, showYear=false) {
    const name=n.kind==='album'?n.en:n.zh;
    return '<button data-node="'+html(n.id)+'" aria-pressed="'+(n.id===s.selected)+'">'+html(name)+(showYear?'<time>'+n.year+'</time>':'')+'</button>';
}
function displayChoices(list: AtlasNode[]) {
    if(s.view!=='quadrant') return list.map(n=>choiceButton(n)).join('');
    return [{name:'偏日间海岸',items:list.filter(n=>n.y>=0)},{name:'偏夜间都市',items:list.filter(n=>n.y<0)}]
        .map(group=>'<div class="choiceGroup"><small>'+group.name+'</small><div>'+group.items.map(n=>choiceButton(n,true)).join('')+'</div></div>').join('');
}
function update(part: Partial<State>) {
    s = {...s, ...part};
    render();
    history.replaceState(null, '', encode(s));
}
function focusExplorer() {
    el('viewTitle').focus({preventScroll:true});
    el('views').scrollIntoView({block:'start',behavior:'instant'});
}
function openGuide(view:string, selected=guides[view].selected) {
    stopPlay();
    camera=home();
    lassoOn=false;
    lassoIds=[];
    searchActive=false;
    update({view,scope:'guide',kind:'',branch:'',year:2025,certainty:'',query:'',hub:'',depth:1,selected});
}
function selectNode(id:string, fromMap=false) {
    if(!db.has(id)) return;
    const kind = db.get(id)!.kind;
    const view = kind === 'event' && (s.view === 'quadrant' || s.view === 'matrix') ? 'timeline' : s.view === 'matrix' && kind !== 'album' ? 'quadrant' : s.view;
    if(!visibleIds.has(id) || s.view !== view) {
        update({selected:id,scope:'all',view,kind:'',branch:'',year:2025,certainty:'',query:'',hub:''});
    } else {
        update({selected:id});
    }
    if(fromMap&&matchMedia('(max-width: 780px)').matches) {
        el('detail').focus({preventScroll:true});
        el('detail').scrollIntoView({block:'start',behavior:'instant'});
    }
}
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
    document.documentElement.dataset.theme=s.theme;
    el<HTMLInputElement>('search').value = s.query;
    el<HTMLSelectElement>('kind').value = s.kind;
    el<HTMLSelectElement>('branch').value = s.branch;
    el<HTMLInputElement>('year').value = String(s.year);
    el('yearOut').textContent = String(s.year);
    el('theme').setAttribute('aria-label', s.theme === 'slate' ? '切换纸感日间主题' : '切换低蓝光暮色主题');
    el('views').innerHTML = Object.entries(views).map(([key,name]) =>
        '<button type="button" data-view="'+key+'" aria-pressed="'+(s.view===key)+'"><strong>'+name+'</strong></button>').join('');
    const effectiveEdges = s.hub ? hubEdges(edges, s.hub) : edges;
    if (s.hub) {
        const works = new Set(effectiveEdges.filter(e => db.get(e.to)?.kind === 'album').map(e => e.to));
        effectiveEdges.push(...edges.filter(e => e.role === 'artist' && works.has(e.to)));
    }
    const eligible = s.hub ? new Set([s.hub, ...effectiveEdges.flatMap(e => [e.from, e.to])]) : undefined;
    const guide=guides[s.view];
    const inGuide=s.scope==='guide';
    const candidates = query(index,s).filter(n=>!eligible || eligible.has(n.id));
    const matches = candidates.filter(n => (s.view !== 'matrix' || n.kind === 'album') && (s.view !== 'quadrant' || n.kind !== 'event'));
    const filtered=inGuide?guide.ids.flatMap(id=>matches.filter(n=>n.id===id)):matches;
    visibleIds=new Set(filtered.map(n=>n.id));
    if(!visibleIds.has(s.selected)) s.selected=filtered[0]?.id??'';
    el('scopeGuide').setAttribute('aria-pressed',String(inGuide));
    el('scopeAll').setAttribute('aria-pressed',String(!inGuide));
    el('scopeAll').setAttribute('aria-label','探索全部档案，共 '+nodes.length+' 个节点');
    el('explorer').classList.toggle('guided',inGuide);
    el('explorer').dataset.chart=s.view;
    el('viewTitle').textContent=inGuide?guide.title:views[s.view]+' · 全部资料';
    el('readHelp').textContent=inGuide?guide.reading:fullReading[s.view];
    el('count').textContent=inGuide?filtered.length+(filtered.every(n=>n.kind==='album')?' 张唱片':' 个节点'):filtered.length+' / '+nodes.length+' 个节点';
    const filters=[s.kind,s.branch,s.query,s.certainty,s.hub,s.year<2025].filter(Boolean).length;
    el('filterTotal').textContent=filters?String(filters):'';
    el('legend').innerHTML=inGuide&&s.view==='quadrant'?'':s.view==='matrix'?
        '<span><b class="diamond"></b>一张专辑</span>':
        '<span><b class="dot"></b>艺人 / 幕后</span><span><b class="diamond"></b>专辑</span><span><b class="square"></b>音乐流派</span>'+((s.view==='graph'||s.view==='timeline')&&!inGuide?'<span><b class="eventTriangle"></b>传播事件</span>':'');
    el('choiceBox').hidden=!inGuide;
    el('choiceTitle').textContent=filtered.every(n=>n.kind==='album')?'点选唱片':'点选图中人物或作品';
    el('guideChoices').innerHTML=inGuide?displayChoices(filtered):'';
    const hints=searchActive&&s.query.trim()?candidates.slice(0,7):[];
    const box=el('searchMatches');
    box.hidden=!searchActive||!s.query.trim();
    box.innerHTML=hints.length?hints.map(n=>'<button data-hit="'+html(n.id)+'"><strong>'+html(n.zh)+'</strong><small>'+html(n.en)+' · '+n.year+'</small></button>').join(''):
       '<p>当前条件没有匹配项，可换个名称试试。</p>';
    el('search').setAttribute('aria-expanded',String(!box.hidden));
    const unplotted = s.view === 'matrix' ? marketGroups(filtered).unplotted : [];
    const missing = el<HTMLDetailsElement>('missingMarket');
    missing.hidden = !unplotted.length;
    if (unplotted.length) {
        const allUnknown = unplotted.every(n => n.commercial === 'unknown' && (!n.revival_basis || n.revival_basis === 'unknown'));
        missing.querySelector('summary')!.textContent = (allUnknown ? '两项均缺专辑资料' : '图外唱片目录') + ' · ' + unplotted.length + ' 张';
        missing.querySelector('.chips')!.innerHTML = unplotted.map(n=>choiceButton(n)).join('');
        el('count').textContent = (filtered.length - unplotted.length) + ' 张在图中 · ' + unplotted.length + ' 张在目录';
    }
    el('caption').textContent = descriptions[s.view];
    el('canvas').innerHTML = filtered.length ? chart(filtered, effectiveEdges, s, db).svg : '<div class="empty">没有符合条件的节点。可调整年份、分支或搜索词。</div>';
    const chosen = db.get(s.selected);
    el('detail').innerHTML = chosen ? card(chosen,edges,db) : '<p>没有可显示的音乐档案。试着清除筛选，或换一个搜索词。</p>';
    el('chartTools').innerHTML = s.view === 'graph' ? [0, 1, 2].map(d => '<button data-depth="' + d + '" aria-pressed="' + (s.depth === d) + '">' + (d ? d + ' 跳邻域' : '完整网络') + '</button>').join('') : '';
    const hubs = nodes.filter(n => n.kind === 'artist' && edges.some(e => e.from === n.id && creditRoles.has(e.role))).sort((a, b) => a.zh.localeCompare(b.zh, 'zh'));
    el('filterExtra').innerHTML = '<label>按幕后人物 <select id="hub"><option value="">全部关联</option>' + hubs.map(n => '<option value="' + html(n.id) + '" ' + (n.id === s.hub ? 'selected' : '') + '>' + html(n.zh) + '</option>').join('') + '</select></label>';
    el('hub').onchange = e => { const hub = (e.target as HTMLSelectElement).value; update({ hub, scope:'all', selected: hub || s.selected, view: hub ? 'graph' : s.view }); };
    el('extra').replaceChildren();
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
        update({ scope:'all',year: 1970 }); playTimer = setInterval(() => { if (s.year >= 2025) {
        stopPlay();
        render();
    }
    else
        update({ scope:'all',year: s.year + 1 }); }, 420); render(); };
    const pinned = s.pins.filter(id => db.has(id));
    const desk=el('comparisonDesk');
    const lastPins=desk.dataset.pins;
    const savedOpen=desk.querySelector<HTMLDetailsElement>('.savedPair')?.open ?? false;
    const pathOpen=desk.querySelector<HTMLDetailsElement>('.pathPanel')?.open ?? false;
    const samePins=lastPins===pinned.join('/');
    desk.dataset.pins=pinned.join('/');
    desk.hidden=!pinned.length;
    if(pinned.length) {
        const pair=pinned.map(id=>'<article>'+card(db.get(id)!,edges,db,true)+
            '<button class="compare-remove" data-unpin="'+html(id)+'">移除 '+html(originalTitle(db.get(id)!))+'</button></article>').join('');
        const opened=samePins?savedOpen:pinned.length===2;
        desk.innerHTML='<details class="savedPair"'+(opened?' open':'')+'><summary>档案对照 <small>'+pinned.length+
            ' / 2</small></summary><div class="compareGrid">'+pair+'</div></details>';
    } else {
        desk.replaceChildren();
    }
    if (chosen) {
        el('detail').insertAdjacentHTML('beforeend','<div class="record-pin-line"><button id="pinCurrent">'+
            (pinned.includes(chosen.id)?'移出对照':'加入对照')+'</button>'+
            (pinned.length?'<button id="jumpCompare">查看对照（'+pinned.length+'）</button>':'')+'</div>');
        el('pinCurrent').onclick=()=>{
            const next=pin(s.pins,chosen.id);
            update({pins:next});
            if(next.length===2 && !pinned.includes(chosen.id)) focusComparison();
            else el('pinCurrent').focus({preventScroll:true});
        };
        if(pinned.length) el('jumpCompare').onclick=focusComparison;
    }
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
        desk.insertAdjacentHTML('beforeend', '<details class="pathPanel"'+(samePins&&pathOpen?' open':'')+'><summary>两份档案的关联路径</summary><button id="pathMode" aria-pressed="' + pathDirected + '">' + (pathDirected ? '严格顺向' : '允许反向遍历') + '</button><p class="muted">检索完整知识库，箭头保留史料中的关系方向。</p>' + (route ? '<ol class="pathList">' + route.map(e => '<li>' + html(db.get(e.from)!.zh) + ' → ' + html(db.get(e.to)!.zh) + '<br><small>' + roles[e.role] + ' · ' + e.year + ' · ' + confidence[e.confidence] + '</small></li>').join('') + '</ol>' : '<p>这两个节点之间没有符合方向条件的链路。</p>')+'</details>');
        el('pathMode').onclick = () => { pathDirected = !pathDirected; render(); el('pathMode').focus({preventScroll:true}); };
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
    el('filterExtra').insertAdjacentHTML('beforeend', '<label>资料确定程度 <select id="certainty"><option value="">全部证据</option>' + Object.entries(confidence).map(([k, v]) => '<option value="' + k + '" ' + (s.certainty === k ? 'selected' : '') + '>' + v + '</option>').join('') + '</select></label>');
    el('certainty').onchange = e => update({ scope:'all', certainty: (e.target as HTMLSelectElement).value });
    el('detail').insertAdjacentHTML('beforeend','<button id="backToMap" class="backToMap">回到图上</button>');
    el('backToMap').onclick=focusExplorer;
}
function focusComparison() {
    const pair=el('comparisonDesk').querySelector<HTMLDetailsElement>('.savedPair');
    if(!pair) return;
    pair.open=true;
    pair.querySelector('summary')?.focus({preventScroll:true});
    pair.scrollIntoView({block:'start'});
}

const reader=el<HTMLDialogElement>('recordReader');
let readerRecord:AtlasNode|undefined;
let readerTrigger:HTMLButtonElement|undefined;
let triggerRegion='detail';

function displayReaderSection(section:ReaderSection) {
    if(!readerRecord) return;
    const page=readerPage(readerRecord,edges,db,section);
    el('readerNav').innerHTML=page.nav;
    el('readerContent').innerHTML=page.content;
    reader.scrollTop=0;
    el('readerContent').scrollTop=0;
    reader.querySelector('.reader-layout')!.scrollTop=0;
    return page.section;
}

function openReader(trigger:HTMLButtonElement) {
    const record=db.get(trigger.dataset.record??'');
    if(!record) return;
    stopPlay();
    readerRecord=record;
    readerTrigger=trigger;
    triggerRegion=trigger.closest('#comparisonDesk')?'comparisonDesk':'detail';
    el('readerTitle').textContent=originalTitle(record);
    el('readerMeta').textContent=record.year+' · '+record.branch;
    displayReaderSection(trigger.dataset.reader as ReaderSection);
    reader.showModal();
    el('readerTitle').focus({preventScroll:true});
}

function closeReader(restore=true) {
    if(!reader.open) return;
    reader.close();
    if(restore && readerTrigger) {
        const section=readerTrigger.dataset.reader!, record=readerTrigger.dataset.record!;
        const matching=el(triggerRegion).querySelector<HTMLButtonElement>('[data-reader="'+CSS.escape(section)+'"][data-record="'+CSS.escape(record)+'"]');
        (readerTrigger.isConnected?readerTrigger:matching??el('detail')).focus({preventScroll:true});
    }
    readerRecord=undefined;
    readerTrigger=undefined;
}
el('readerClose').onclick=()=>closeReader();
reader.addEventListener('cancel',e=>{e.preventDefault();closeReader();});
reader.addEventListener('click',e=>{
    if(e.target!==reader) return;
    const bounds=reader.getBoundingClientRect();
    if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom) closeReader();
});

el('branch').innerHTML = '<option value="">全部分支</option>' + branches.map(b => '<option>' + b + '</option>').join('');
function showTracks() {
    const result = directory(nodes,el<HTMLInputElement>('trackSearch').value);
    el('editionList').innerHTML = result.markup;
    el('trackStatus').textContent = result.matches ? '显示 ' + result.matches + ' / ' + trackCount + ' 条曲目' : '没有匹配的曲目，请试试其他艺名或歌名。';
}
el('trackSearch').oninput=showTracks;
function openDirectory(term:string) {
    el<HTMLInputElement>('trackSearch').value=term;
    showTracks();
    el<HTMLDetailsElement>('researchDirectory').open=true;
    el('researchDirectory').scrollIntoView({block:'start'});
    el('trackSearch').focus({preventScroll:true});
}
el('directoryJump').onclick=()=>openDirectory('');
function updateStats() {
    const albums = nodes.filter(n=>n.kind==='album');
    const counts = (kind:AtlasNode['kind'])=>nodes.filter(n=>n.kind===kind).length;
    el('researchCoverage').textContent = '现有 '+albums.length+' 张专辑、'+counts('artist')+' 位艺人或团体、'+counts('genre')+
        ' 个流派参照、'+counts('event')+' 项传播事件。'+albums.filter(n=>n.commercial!=='unknown').length+
        ' 张专辑有日本发行期商绩依据，'+albums.filter(n=>n.revival_basis && n.revival_basis!=='unknown').length+' 张有可归类的整碟再发现记录。';
    el('editionTotal').textContent = editions.length+' 张选集 · '+trackCount+' 条曲目';
    showTracks();
    el('stats').textContent=nodes.filter(n=>n.kind==='album').length+' 张唱片 · '+nodes.length+' 个节点 · '+edges.length+' 条关系';
}
updateStats();
el('theme').onclick = () => update({ theme: s.theme === 'slate' ? 'paper' : 'slate' });
el('clear').onclick = () => update({ scope:'all', kind: '', branch: '', query: '', year: 2025, hub: '', certainty: '' });
document.querySelectorAll<HTMLButtonElement>('.cover [data-feature]').forEach(button=>{
    button.onclick=()=>{
        openGuide('quadrant',button.dataset.feature);
        el('detail').focus({preventScroll:true});
        const target=matchMedia('(max-width: 780px)').matches?el('detail'):el('explorer');
        target.scrollIntoView({block:'start',behavior:'instant'});
    };
});
el('startGuide').onclick=()=>{openGuide('quadrant');focusExplorer();};
el('scopeGuide').onclick=()=>openGuide(s.view);
el('scopeAll').onclick=()=>{stopPlay();lassoOn=false;lassoIds=[];camera=home();update({scope:'all'});};
el('search').oninput=e=>{searchActive=true;update({scope:'all',view:s.view==='matrix'?'quadrant':s.view,query:(e.target as HTMLInputElement).value,kind:'',branch:'',hub:'',certainty:'',year:2025});};
el('search').addEventListener('keydown',e=>{
    if(e.key==='Escape'){searchActive=false;el('searchMatches').hidden=true;el('search').setAttribute('aria-expanded','false');}
    if(e.key==='Enter'&&searchActive){const hit=el('searchMatches').querySelector<HTMLButtonElement>('[data-hit]');if(hit){e.preventDefault();hit.click();}}
    if(e.key==='ArrowDown'&&searchActive){const hit=el('searchMatches').querySelector<HTMLButtonElement>('[data-hit]');if(hit){e.preventDefault();hit.focus();}}
});
document.addEventListener('focusin',e=>{if(searchActive&&!(e.target as Element).closest('.searchWrap')){searchActive=false;el('searchMatches').hidden=true;el('search').setAttribute('aria-expanded','false');}});
el('kind').onchange = e => { const kind=(e.target as HTMLSelectElement).value; update({ scope:'all',kind,view:kind==='event'&&(s.view==='quadrant'||s.view==='matrix')?'timeline':s.view }); };
el('branch').onchange = e => update({ scope:'all',branch: (e.target as HTMLSelectElement).value });
el('year').oninput = e => update({ scope:'all',year: Number((e.target as HTMLInputElement).value) });
document.addEventListener('click', e => {
    const target=e.target as Element;
    const entry=target.closest<HTMLButtonElement>('[data-reader]');
    if(entry) {openReader(entry);return;}
    const chapter=target.closest<HTMLButtonElement>('#recordReader [data-section]');
    if(chapter) {
        const active=displayReaderSection(chapter.dataset.section as ReaderSection);
        el('readerNav').querySelector<HTMLButtonElement>('[data-section="'+active+'"]')?.focus({preventScroll:true});
        return;
    }
    const linked=target.closest<HTMLButtonElement>('#recordReader [data-node]');
    if(linked) {
        closeReader(false);
        selectNode(linked.dataset.node!);
        el('detail').focus({preventScroll:true});
        el('detail').scrollIntoView({block:'nearest'});
        return;
    }
    const edition=target.closest<HTMLElement>('[data-edition]');
    if(edition?.dataset.edition) {openDirectory(edition.dataset.edition);return;}
    const hit=(e.target as Element).closest<HTMLElement>('[data-hit]');
    if(hit?.dataset.hit){searchActive=false;selectNode(hit.dataset.hit,true);if(!matchMedia('(max-width: 780px)').matches)focusExplorer();return;}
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
    if (unpin) {
        update({ pins: s.pins.filter(id => id !== unpin.dataset.unpin) });
        const anchor=el('comparisonDesk').querySelector<HTMLElement>('summary')??document.getElementById('pinCurrent');
        anchor?.focus();
        return;
    }
    const depth = (e.target as Element).closest<HTMLElement>('[data-depth]');
    if (depth)
        update({ depth: Number(depth.dataset.depth) });
    const t = (e.target as Element).closest<HTMLElement>('[data-node],[data-view]');
    if (t?.dataset.node) {
        const fromList=!!t.closest('#guideChoices');
        const fromComparison=!!t.closest('#comparisonDesk');
        selectNode(t.dataset.node,!!t.closest('#canvas,#guideChoices,.mobileIndex,#missingMarket,#researchDirectory'));
        if(fromComparison || (t.closest('#researchDirectory') && !matchMedia('(max-width: 780px)').matches)) {
            el('detail').focus({preventScroll:true});
            el('detail').scrollIntoView({block:'start'});
        }
        if(fromList && e.detail===0 && !matchMedia('(max-width: 780px)').matches) {
            el('guideChoices').querySelector<HTMLButtonElement>('[data-node="'+CSS.escape(t.dataset.node)+'"]')?.focus({preventScroll:true});
        }
    }
    if (t?.dataset.view) {
        const view = t.dataset.view;
        if(s.scope==='guide') openGuide(view);
        else update({ view, selected: view === 'matrix' && db.get(s.selected)?.kind !== 'album' ? 'reflections' : s.selected });
        document.querySelector<HTMLButtonElement>('[data-view="' + view + '"]')?.focus({ preventScroll: true });
    }
});
document.addEventListener('keydown', e => { if (reader.open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test((e.target as Element).tagName))
    return; if (e.key === 't')
    el('theme').click(); if (e.key === '/') {
    e.preventDefault();
    el('search').focus();
} if (['Enter', ' '].includes(e.key)) {
    const svgNode=(e.target as Element).closest<SVGGElement>('#plot .mark');
    const id=svgNode?.dataset.node;
    if (id) {
        e.preventDefault();
        update({ selected: id });
        document.querySelector<SVGGElement>('.mark[data-node="' + CSS.escape(id) + '"]')?.focus();
    }
} });
matchMedia('(max-width: 580px)').addEventListener('change',()=>render());
window.addEventListener('hashchange', () => { closeReader(false); s = decode(location.hash); render(); });
render();
