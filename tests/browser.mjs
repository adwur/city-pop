// Test the shipped v2 HTML on a loopback-only ephemeral fixture server:
// Crate (Wall + Index + Popover), Stories, Sound Atlas (4 lenses + Cover Tooltip + Lasso),
// Editions, Top-Layer <dialog> Overlays, Zero Forced-Chinese Title Leaks, and all geometry/perf invariants.
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer } from 'node:http';
import assert from 'node:assert/strict';

const fixture = createServer((req, res) => {
  if (req.url !== '/') { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': 'text/html;charset=utf-8' });
  res.end(fs.readFileSync('dist/index.html'));
});
await new Promise(resolve => fixture.listen(0, '127.0.0.1', resolve));
const fixtureUrl = 'http://127.0.0.1:' + fixture.address().port + '/';

function findBrowser() {
  if (process.env.CHROMIUM) return process.env.CHROMIUM;
  if (process.platform === 'win32') {
    const roots = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
    const rels = [
      'Google\\Chrome\\Application\\chrome.exe',
      'Chromium\\Application\\chrome.exe',
      'Microsoft\\Edge\\Application\\msedge.exe'
    ];
    for (const root of roots) {
      for (const rel of rels) {
        const candidate = path.join(root, rel);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  } else if (process.platform === 'darwin') {
    for (const candidate of [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    ]) {
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return 'chromium';
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lineage-chrome-'));
const binary = findBrowser();
const cp = spawn(binary, ['--headless', '--window-size=1280,900', '--no-sandbox', '--disable-dev-shm-usage', '--disable-background-networking', '--disable-extensions', '--no-first-run', '--remote-debugging-pipe', '--user-data-dir=' + profile], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
let serial = 0, buffer = '', session;
const pending = new Map();
cp.stdio[4].on('data', data => {
  buffer += data.toString();
  let end;
  while ((end = buffer.indexOf('\0')) >= 0) {
    const msg = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    const fn = pending.get(msg.id);
    if (fn) { pending.delete(msg.id); msg.error ? fn.reject(Error(JSON.stringify(msg.error))) : fn.resolve(msg.result); }
  }
});
cp.on('error', err => { for (const fn of pending.values()) fn.reject(err); });
cp.on('exit', () => { for (const fn of pending.values()) fn.reject(Error('Chromium 提前退出')); });

function send(method, params = {}, sid) {
  const id = ++serial;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    cp.stdio[3].write(JSON.stringify({ id, method, params, sessionId: sid }) + '\0');
  });
}
async function js(expression) {
  const v = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, session);
  if (v.exceptionDetails) throw Error(v.exceptionDetails.exception?.description || JSON.stringify(v.exceptionDetails));
  return v.result.value;
}
async function waitFor(expression, message) {
  for (let i = 0; i < 160; i++) {
    if (await js(expression)) return;
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  assert.fail(message);
}
async function waitTransitions() {
  await js(`(async () => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    for (let i = 0; i < 40; i++) {
      const running = document.getAnimations({ subtree: true }).filter(a => a.playState === 'running' && a.effect?.pseudoElement?.startsWith('::view-transition'));
      if (!running.length) break;
      await new Promise(r => setTimeout(r, 20));
    }
  })()`);
}
async function clickVisible(selector) {
  await waitTransitions();
  const position = await js(`(async () => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const target = document.querySelector(${JSON.stringify(selector)});
    if (!target || !target.checkVisibility()) throw Error('控件不可见 ' + ${JSON.stringify(selector)});
    target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const box = target.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const hit = document.elementFromPoint(x,y);
    if (!target.contains(hit)) throw Error('控件被遮挡 ' + ${JSON.stringify(selector)} + ' -> ' + (hit ? hit.tagName + '#' + hit.id + '.' + hit.className : 'null') + ' @' + Math.round(x) + ',' + Math.round(y));
    return {x,y};
  })()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...position, button: 'left', buttons: 1, clickCount: 1 }, session);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...position, button: 'left', buttons: 0, clickCount: 1 }, session);
  await waitTransitions();
}
async function typeSearch(selector, term) {
  await clickVisible(selector);
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 }, session);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 }, session);
  await send('Input.insertText', { text: term }, session);
}

const forbiddenForcedTitles = [
  { id: 'for-you', expected: 'For You', forbidden: '献给你' },
  { id: 'variety', expected: 'Variety', forbidden: '多彩' },
  { id: 'after-5-clash', expected: 'After 5 Clash', forbidden: '下班后的碰撞' },
  { id: 'solid-state-survivor', expected: 'Solid State Survivor', forbidden: '固态幸存者' },
  { id: 'long-vacation', expected: 'A Long Vacation', forbidden: '漫长假期' },
  { id: 'timely', expected: 'Timely!!', forbidden: '正逢其时' },
  { id: 'pocket-park', expected: 'Pocket Park', forbidden: '口袋公园' },
  { id: 'reflections', expected: 'Reflections', forbidden: '映像' },
];

const moodPlates = [
  { plate: 'paper', id: 'for-you', label: '海岸日景', photo: 'daylight-coast.jpg', description: /海|岸|沙滩|波浪/, title: 'For You', artist: '山下达郎' },
  { plate: 'slate', id: 'reflections', label: '东京夜色', photo: 'tokyo-night.jpg', description: /夜|暮|灯光|车灯|灯轨|霓虹/, title: 'Reflections', artist: '寺尾聪' },
];

async function checkHeroAssets() {
  const embedded = await js(`(async()=>{
    const images=[...document.querySelectorAll('#heroStage img.heroPlate[data-hero-plate]')];
    await Promise.all(images.map(image=>image.decode()));
    return images.map(image=>({plate:image.dataset.heroPlate,alt:image.alt,
      src:image.currentSrc,decoded:image.complete && image.naturalWidth>0 && image.naturalHeight>0}));
  })()`);
  assert.equal(embedded.length, moodPlates.length, '开篇展示区应内嵌海岸与夜色两幅氛围实景底图');
  for (const { plate, label, photo, description } of moodPlates) {
    const scene = embedded.find(image => image.plate === plate);
    assert.ok(scene?.decoded && description.test(scene.alt), '实景底图应解码并含场景描述 ' + label);
    assert.ok(scene.src.startsWith('data:image/jpeg;base64,'), '实景照片应内嵌以便离线打开 ' + label);
    const bytes = Buffer.from(scene.src.slice(scene.src.indexOf(',') + 1), 'base64');
    assert.ok(bytes.equals(fs.readFileSync('ui/' + photo)), '氛围底图应使用对应摄影源文件 ' + label);
  }
  const lpReady = await js(`(async()=>{
    const img=document.getElementById('heroLpCover');
    await img.decode();
    const r=img.getBoundingClientRect();
    return {
      feature: document.getElementById('heroFeaturedLp').dataset.feature,
      title: document.getElementById('heroLpTitle').textContent.trim(),
      meta: document.getElementById('heroLpMeta').textContent.trim(),
      hasObi: !!document.getElementById('heroObi'),
      w: img.naturalWidth, h: img.naturalHeight,
      square: r.width > 100 && Math.abs(r.width - r.height) <= 1.5
    };
  })()`);
  assert.equal(lpReady.feature, 'for-you');
  assert.equal(lpReady.title, 'For You');
  assert.ok(lpReady.meta.includes('山下达郎') && !lpReady.hasObi && lpReady.square && lpReady.w > 0 && lpReady.h > 0, '日间推荐黑胶应展示干净完整 1:1 正方形 For You 封套且无多余侧标');
}

async function checkArtworkCatalog() {
  const result = await js(`(async()=>{
    const albums=load('data/catalog').nodes.filter(node=>node.kind==='album').map(node=>node.id).sort();
    const manifest=JSON.parse(document.getElementById('albumArt').textContent);
    const failures=[],digests={};
    for(let start=0;start<albums.length;start+=8) {
      await Promise.all(albums.slice(start,start+8).map(async id=>{
        const art=manifest[id];
        if(!art?.image.startsWith('data:image/jpeg;base64,') || !/^https?:/.test(art.source)) {
          failures.push(id);return;
        }
        const img=new Image();img.src=art.image;
        try {
          await img.decode();
          if(!img.naturalWidth || !img.naturalHeight) failures.push(id);
          const bytes=await (await fetch(art.image)).arrayBuffer();
          const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
          digests[id]=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
        }
        catch { failures.push(id); }
      }));
    }
    return {albums,keys:Object.keys(manifest).sort(),failures,digests,
      sources:Object.fromEntries(Object.entries(manifest).map(([id,art])=>[id,art.source]))};
  })()`);
  assert.deepEqual(result.keys, result.albums, '离线封面目录须覆盖每张正式唱片');
  assert.deepEqual(result.failures, [], '所有正式唱片须有可离线解码的 JPEG 与可核对的出处');
  assert.deepEqual(result.sources, JSON.parse(fs.readFileSync('ui/album-art/sources.json', 'utf8')), '打包后的封面与来源按唱片 ID 对应');
  for (const id of result.albums) {
    const bytes = fs.readFileSync('ui/album-art/' + id + '.jpg');
    assert.equal(result.digests[id], createHash('sha256').update(bytes).digest('hex'), '档案应内嵌它自己的 JPEG ' + id);
  }
}

async function checkRecordJacket(id, selector = '#detail') {
  const info = await js(`(async()=>{
    const file=document.querySelector(${JSON.stringify(selector)});
    const title=file?.querySelector('.record-header h3')?.textContent;
    const images=[...file.querySelectorAll('img.record-cover')];
    if(images.length!==1 || !images[0].checkVisibility()) return {ok:false,reason:'img-count-or-hidden',len:images.length,title};
    const image=images[0], id=${JSON.stringify(id)};
    const node=load('data/catalog').nodes.find(n=>n.id===id);
    const manifest=JSON.parse(document.getElementById('albumArt').textContent);
    await image.decode();
    const alt=image.alt.normalize('NFKC').toLowerCase();
    const ok = image.naturalWidth>0 && image.naturalHeight>0 && image.currentSrc===manifest[id].image &&
      [node.ja,node.en].some(name=>alt.includes(name.normalize('NFKC').toLowerCase()));
    return {ok,title,alt,w:image.naturalWidth,srcMatch:image.currentSrc===manifest[id].image};
  })()`);
  assert.ok(info.ok, '档案应显示对应专辑的可读封面 ' + id + ' ' + selector + ' ' + JSON.stringify(info));
}

async function checkZeroForcedTitlesInContainer(selector, contextLabel) {
  const text = await js(`document.querySelector(${JSON.stringify(selector)})?.textContent ?? ''`);
  for (const { expected, forbidden } of forbiddenForcedTitles) {
    assert.ok(!text.includes(forbidden), `不应在 ${contextLabel} 泄露英文专辑的生硬中译「${forbidden}」（应为 ${expected}）`);
  }
}

async function checkReaderBreakpoints(width) {
  await send('Emulation.setDeviceMetricsOverride', { width, height: width === 390 ? 844 : width === 903 ? 708 : 900, deviceScaleFactor: 1, mobile: false }, session);
  await js("location.hash='surface=crate&scope=guide&selected=for-you'");
  await waitFor("document.getElementById('inspectorDialog').open && document.querySelectorAll('#detail .record-tabs [role=tab]').length===4", '应以顶层对话框打开 For You 黑胶档案 ' + width);
  assert.ok(await js("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"), '打开黑胶检查表时不应横向溢出 ' + width);
  const tabMeta = await js(`(() => {
    const t=document.querySelector('#detail .record-tabs');
    const hiddenVis=getComputedStyle(document.querySelector('#detail [role=tabpanel][hidden]')).contentVisibility;
    const noteFont=getComputedStyle(document.querySelector('#detail .record-note')).fontFamily;
    return { tabsFit: t.scrollWidth<=t.clientWidth+2, hiddenVis, noSimSun: !/SimSun/i.test(noteFont) };
  })()`);
  assert.ok(tabMeta.tabsFit, '档案 4 个栏目应完整显示且不裁切 ' + width);
  assert.equal(tabMeta.hiddenVis, 'hidden', '非激活栏目应保留 hidden=until-found 的 content-visibility:hidden ' + width);
  assert.ok(tabMeta.noSimSun, '正文不应回退到系统 SimSun ' + width);
  await clickVisible('#closeDrawer');
  await waitFor("!document.getElementById('inspectorDialog').open", '关闭黑胶检查表对话框 ' + width);

  // Chart mode: desktop/tablet docked #chartDetail vs mobile #inspectorDialog
  await js("location.hash='scope=all&view=quadrant&selected=tatsuro'");
  const detailHost = width <= 680 ? '#detail' : '#chartDetail';
  if (width <= 680) {
    await waitFor("!document.getElementById('chartStage').hidden && !!document.querySelector('#plot .mark[data-node=tatsuro]')", '窄屏应载入全库图谱');
    await clickVisible('#plot .mark[data-node=tatsuro]');
    await waitFor("document.getElementById('inspectorDialog').open && document.querySelector('#detail [data-record=tatsuro]')", '窄屏点选图谱节点应以底部表单打开档案');
  } else {
    await waitFor("document.querySelector('#chartDetail [role=tab][data-tab=relations][data-record=tatsuro]')", '桌面/平板图谱应在 #chartDetail 载入山下达郎档案');
  }
  await clickVisible(detailHost + ' [role=tab][data-tab=relations]');
  await waitFor(`document.querySelectorAll(${JSON.stringify(detailHost)} + ' [data-panel=relations]:not([hidden]) .record-relations li').length>=25`, '应展开山下达郎完整署名列表 ' + width);
  assert.ok(await js("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"), '展开长署名后不应横向溢出 ' + width);

  await js(`document.querySelector(${JSON.stringify(detailHost)} + ' [role=tab][data-tab=relations]').focus()`);
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 }, session);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 }, session);
  assert.ok(await js(`document.querySelector(${JSON.stringify(detailHost)} + ' [role=tab][data-tab=sources]')?.getAttribute('aria-selected')==='true'`), '方向右键应切到资料出处栏 ' + width);

  // Pin 2 records -> open #compareDialog and verify side-by-side (desktop) / stacked (390px)
  await clickVisible(detailHost + ' [role=tab][data-tab=overview]');
  await clickVisible(detailHost + ' #pinCurrent');
  if (width <= 680) await clickVisible('#closeDrawer');
  await typeSearch('#search', '林哲司');
  await clickVisible('#searchMatches [data-hit=hayashi]');
  const hayashiHost = width <= 680 ? '#detail' : '#chartDetail';
  await waitFor(`!!document.querySelector(${JSON.stringify(hayashiHost)} + ' [data-record=hayashi]')`, '应切换至林哲司档案 ' + width);
  await clickVisible(hayashiHost + ' #pinCurrent');
  await waitFor("document.getElementById('compareDialog').open && document.querySelectorAll('#comparisonDesk .compareGrid > article').length===2", '加入第二项应打开档案对照对话框 ' + width);
  const cmpBox = await js(`(() => {
    const rect=el=>{const r=el.getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,bottom:r.bottom};};
    const a=rect(document.querySelector('#comparisonDesk .compareGrid > article:first-child'));
    const b=rect(document.querySelector('#comparisonDesk .compareGrid > article:nth-child(2)'));
    return { a, b, fitsWidth: document.documentElement.scrollWidth<=document.documentElement.clientWidth+1 };
  })()`);
  assert.ok(cmpBox.fitsWidth, '档案对照对话框不应导致页面横向溢出 ' + width);
  if (width <= 680) {
    assert.ok(cmpBox.b.top >= cmpBox.a.bottom - 2, '手机端档案对照应纵向单栏排布 ' + JSON.stringify(cmpBox));
  } else {
    assert.ok(cmpBox.b.left >= cmpBox.a.left + cmpBox.a.width - 2 && Math.abs(cmpBox.b.top - cmpBox.a.top) <= 2, '桌面端档案对照应双栏并排 ' + width + ' ' + JSON.stringify(cmpBox));
  }
  await clickVisible('#comparisonDesk [role=tab][data-record=hayashi][data-tab=relations]');
  await waitFor("document.querySelectorAll('#comparisonDesk [data-record-card=hayashi] [data-panel=relations]:not([hidden]) .record-relations li').length>=10", '对照卡内应可直接展开林哲司署名 ' + width);
  await clickVisible('#closeCompare');
  await waitFor("!document.getElementById('compareDialog').open", '关闭档案对照对话框 ' + width);
}

const timeout = setTimeout(() => cp.kill('SIGKILL'), 90000);
try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId: session } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Page.navigate', { url: fixtureUrl }, session);
  await waitFor("typeof load==='function' && document.querySelectorAll('#crateViewport .crateCard').length===load('data/catalog').nodes.filter(n=>n.kind==='album').length", '初次访问应默认进入完整通栏唱片库');

  const totalAlbums = await js("load('data/catalog').nodes.filter(n=>n.kind==='album').length");
  assert.ok(totalAlbums >= 200, '唱片库应至少收录 200 张专辑');
  assert.equal(await js("document.querySelectorAll('#primaryNav [data-dest]').length"), 4, '顶栏主导航应精确收束为 4 个入口');
  assert.ok(await js("!document.getElementById('notesJumpBtn') && !document.getElementById('notebookDialog') && !document.getElementById('note')"), '应彻底移除个人笔记入口与输入框');
  assert.ok(await js("!document.getElementById('inspectorDialog').open && getComputedStyle(document.getElementById('crateViewport')).overflowY==='visible'"), '首页唱片库应无模态遮挡且无嵌套滚动条');
  assert.ok(await js("(() => { const cards = document.querySelectorAll('#crateViewport .crateCard'); const j = cards[0]?.querySelector('.vinylJacket'); const c15 = cards[14]; return !!j && !!c15 && getComputedStyle(j, '::before').content === 'none' && getComputedStyle(c15).contentVisibility === 'visible'; })()"), '唱片库全部卡片应保留无裁切的封套悬停抬升且移除唱片探出伪元素');

  await checkHeroAssets();
  await checkArtworkCatalog();

  // Strict zero forced-Chinese title check on entire 202-LP wall
  await checkZeroForcedTitlesInContainer('#crateViewport', '唱片库封套墙');
  assert.ok(await js(`(() => {
    const cards=[...document.querySelectorAll('#crateViewport .crateCard')];
    const titles=new Map(cards.map(c=>[c.dataset.crateNode, c.querySelector('.crateTitle')?.textContent?.trim()]));
    return titles.get('for-you')==='For You' &&
      titles.get('variety')==='Variety' &&
      titles.get('after-5-clash')==='After 5 Clash' &&
      titles.get('solid-state-survivor')==='Solid State Survivor' &&
      titles.get('kazemachi-roman')==='風街ろまん' &&
      titles.get('fuyukukan')==='浮遊空間';
  })()`), '封套墙应保留英文原题与日文原题，绝不生硬汉译');

  // Responsive overflow check at all 5 breakpoints
  for (const width of [1440, 1024, 903, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: width >= 900 ? 900 : 844, deviceScaleFactor: 1, mobile: false }, session);
    const ov = await js(`(() => {
      const cw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
      if (sw <= cw + 1) return { ok: true };
      const offenders = [...document.querySelectorAll('*')].map(e => {
        const r = e.getBoundingClientRect();
        return { tag: e.tagName, id: e.id, cls: typeof e.className === 'string' ? e.className : '', l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) };
      }).filter(x => x.w > 0 && (x.r > cw + 1 || x.l < -1)).slice(0, 8);
      return { ok: false, cw, sw, offenders };
    })()`);
    assert.ok(ov.ok, '页面横向溢出 ' + width + ' ' + JSON.stringify(ov));
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, session);

  // Hero Day/Night switch + opening featured LP directly into #inspectorDialog
  await clickVisible('[data-hero-switch=slate]');
  await waitFor("document.documentElement.dataset.theme==='slate' && document.getElementById('heroFeaturedLp').dataset.feature==='reflections' && document.getElementById('heroLpTitle').textContent.trim()==='Reflections'", '切换至夜间模式应同步展示 Reflections 推荐黑胶');
  await clickVisible('#heroFeaturedLp');
  await waitFor("document.getElementById('inspectorDialog').open && document.querySelector('#detail .record-header h3')?.textContent.trim()==='Reflections'", '点击夜间推荐黑胶应打开 Reflections 检查表');
  await checkRecordJacket('reflections', '#detail');
  await clickVisible('#closeDrawer');
  await clickVisible('[data-hero-switch=paper]');
  await waitFor("document.documentElement.dataset.theme==='paper' && document.getElementById('heroFeaturedLp').dataset.feature==='for-you'", '切回日间模式应恢复 For You');

  // Open For You in top-layer #inspectorDialog: verify pure square cover (NO obi/vinyl-disc/spin), cover tint, 4 listen links, step next, ArrowLeft, Esc close
  await clickVisible('#crateViewport .crateCard[data-crate-node=for-you]');
  await waitFor("document.getElementById('inspectorDialog').open && document.querySelector('#detail .record-header h3')?.textContent.trim()==='For You'", '点击封套应弹出 For You 顶层黑胶检查表');
  await checkZeroForcedTitlesInContainer('#inspectorDialog', 'For You 黑胶检查表');
  assert.ok(await js(`(() => {
    const img = document.querySelector('#detail img.record-cover');
    const r = img?.getBoundingClientRect();
    return !document.querySelector('#detail .record-names') &&
      document.querySelectorAll('#detail .record-listen-links a').length===4 &&
      !!document.querySelector('#detail .record-listen-tip') &&
      !document.querySelector('#detail .obi-strip') &&
      !document.querySelector('#detail .vinyl-disc') &&
      !document.querySelector('#detail [data-vinyl-spin]') &&
      !!r && r.width >= 100 && Math.abs(r.width - r.height) <= 1.5;
  })()`), 'For You 档案应展示干净 1:1 专辑原封面、4 试听入口，且无多余侧标、黑胶动画与生硬中译副标');
  await waitFor("!!document.getElementById('inspectorDialog').style.getPropertyValue('--sleeve-tint').trim()", '黑胶检查表应通过封面提取并注入 --sleeve-tint 氛围色');
  await checkRecordJacket('for-you', '#detail');
  await clickVisible('#drawerNext');
  await waitFor("/A Long Vacation/i.test(document.querySelector('#detail .record-header h3').textContent)", '下一张按钮应步进至 A Long Vacation');
  await checkRecordJacket('long-vacation', '#detail');
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 }, session);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 }, session);
  await waitFor("/For You/i.test(document.querySelector('#detail .record-header h3').textContent)", '左方向键应回退至 For You');
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }, session);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }, session);
  await waitFor("!document.getElementById('inspectorDialog').open", '按 Esc 应关闭顶层黑胶检查表');

  // Crate progressive [popover] filters, mood tabs, and Criterion-style Index Table toggle
  await clickVisible('#crateMoods [data-crate-mood=golden]');
  const goldenCount = await js("document.querySelectorAll('#crateViewport .crateCard').length");
  assert.ok(goldenCount >= 120 && goldenCount < totalAlbums, '黄金核心筛选应聚焦 76–88 核心唱片');
  await clickVisible('#crateMoods [data-crate-mood=coast]');
  const coastCount = await js("document.querySelectorAll('#crateViewport .crateCard').length");
  assert.ok(coastCount >= 20 && coastCount < totalAlbums, '日间派筛选应过滤唱片库');
  await clickVisible('#crateMoods [data-crate-mood=all]');

  await clickVisible('#crateFilterBtn');
  await waitFor("document.getElementById('crateFilterPopover').matches(':popover-open')", '点击筛选按钮应展开顶层曲风筛选 Popover');
  await clickVisible('#crateSubgenres [data-crate-subgenre=synth]');
  const synthCount = await js("document.querySelectorAll('#crateViewport .crateCard').length");
  assert.ok(synthCount >= 10 && synthCount < totalAlbums && (await js("!!document.querySelector('#crateViewport [data-crate-node=fuyukukan]')")), '合成器新浪潮筛选应包含《浮遊空間》');
  assert.equal(await js("document.getElementById('crateFilterBadge').textContent.trim()"), '1', '已激活 1 项筛选时应更新徽标计数');
  await clickVisible('#crateSubgenres [data-crate-subgenre=fusion]');
  assert.ok(await js("!!document.querySelector('#crateViewport [data-crate-node=flying-beagle]')"), '融合爵士筛选应包含 FLYING BEAGLE');
  await clickVisible('#crateFilterReset');
  await waitFor(`document.querySelectorAll('#crateViewport .crateCard').length===${totalAlbums} && document.getElementById('crateActiveFilters').hidden`, '重置筛选应恢复完整唱片库并隐藏激活条');

  await clickVisible('#crateViewIndex');
  await waitFor(`document.querySelectorAll('#crateViewport table.crateTable tbody tr.crateTableRow').length===${totalAlbums}`, '目录索引视图应以表格呈现全部 202 张黑胶');
  await checkZeroForcedTitlesInContainer('#crateViewport', '目录索引表格');
  await clickVisible('#crateViewport button.crateTableBtn[data-crate-node=after-5-clash]');
  await waitFor("document.getElementById('inspectorDialog').open && document.querySelector('#detail .record-header h3')?.textContent.trim()==='After 5 Clash'", '目录索引点击行应打开 After 5 Clash 黑胶档案');
  await checkZeroForcedTitlesInContainer('#inspectorDialog', 'After 5 Clash 检查表');
  await clickVisible('#closeDrawer');
  await clickVisible('#crateViewGrid');
  await waitFor(`document.querySelectorAll('#crateViewport .crateCard').length===${totalAlbums}`, '应可平滑切回封套墙视图');

  // Stories (专题策划): 5 editorial features -> strict 1:1 square covers -> long-form magazine essay + guided reader -> inspect -> jump to Sound Atlas
  await clickVisible('#primaryNav [data-dest=stories]');
  await waitFor("!document.getElementById('storiesStage').hidden && !!document.querySelector('#storiesViewport .storyLead') && document.querySelectorAll('#storiesViewport .storyCard').length===4", '专题策划页应呈现 1 篇头条专题 + 4 篇网格专题');
  await checkZeroForcedTitlesInContainer('#storiesViewport', '专题策划首页');
  const storyHomeSquares = await js(`(async () => {
    const imgs = [...document.querySelectorAll('#storiesViewport img')];
    await Promise.all(imgs.map(i => i.decode().catch(() => {})));
    const bad = imgs.map(i => {
      const r = i.getBoundingClientRect();
      return { alt: i.alt, w: Math.round(r.width), h: Math.round(r.height), diff: Math.abs(r.width - r.height) };
    }).filter(x => x.w < 40 || x.diff > 1.5);
    return { total: imgs.length, bad };
  })()`);
  assert.ok(storyHomeSquares.total >= 16 && storyHomeSquares.bad.length === 0, '专题策划首页全部专辑封面必须严格保持 1:1 正方形 ' + JSON.stringify(storyHomeSquares));
  await clickVisible('#storiesViewport [data-open-story=coast-to-midnight]');
  await waitFor("!!document.querySelector('#storiesViewport .storyReader') && document.querySelector('#storiesStage > .stageHeader').hidden && /Songs/i.test(document.querySelector('.storySpotlightBody h4').textContent)", '打开「从海风到深夜高速」应隐藏列表横幅避免重复标题并加载首站 Songs');
  const readerCheck = await js(`(async () => {
    const imgs = [...document.querySelectorAll('#storiesViewport img')];
    await Promise.all(imgs.map(i => i.decode().catch(() => {})));
    const bad = imgs.map(i => {
      const r = i.getBoundingClientRect();
      return { alt: i.alt, w: Math.round(r.width), h: Math.round(r.height), diff: Math.abs(r.width - r.height) };
    }).filter(x => x.w < 40 || x.diff > 1.5);
    return {
      essayParas: document.querySelectorAll('#storiesViewport .storyEssay p').length,
      hasPullQuote: !!document.querySelector('#storiesViewport .storyPullQuote'),
      hasKeyTracks: document.querySelectorAll('#storiesViewport .storyKeyTracks li').length >= 1,
      hasObiOrDisc: !!document.querySelector('#storiesViewport .obi-strip, #storiesViewport .vinyl-disc'),
      bad
    };
  })()`);
  assert.ok(readerCheck.essayParas >= 3 && readerCheck.hasPullQuote && readerCheck.hasKeyTracks && !readerCheck.hasObiOrDisc && readerCheck.bad.length === 0, '专题内页应包含深度杂志导读、引文、代表曲目与严格 1:1 无侧标封面 ' + JSON.stringify(readerCheck));
  await clickVisible('#storiesViewport [data-story-step=next]');
  await waitFor("/Sunshower/i.test(document.querySelector('.storySpotlightBody h4').textContent)", '专题下一站应步进至 Sunshower');
  await clickVisible('#storiesViewport [data-story-inspect=sunshower]');
  await waitFor("document.getElementById('inspectorDialog').open && /Sunshower/i.test(document.querySelector('#detail .record-header h3').textContent)", '专题内展开完整黑胶档案应打开 Sunshower 检查表');
  await clickVisible('#closeDrawer');
  await clickVisible('#storiesViewport [data-story-atlas=sunshower]');
  await waitFor("!document.getElementById('chartStage').hidden && !!document.querySelector('#plot .mark[data-node=sunshower]')", '从专题跳入声音图谱应高亮定位 Sunshower');

  // Sound Atlas: 4 lenses, scope switching, cover-thumbnail hover tooltip, popover filters & tools, back history
  await clickVisible('#scopeGuide');
  assert.ok(await js("document.querySelector('#scopeGuide').getAttribute('aria-pressed')==='true' && document.querySelectorAll('#plot .mark').length===6 && document.querySelector('#chartDetail .record-header h3')?.textContent.trim()==='For You'"), '导览样本应展示 6 张经典唱片并默认选中 For You');
  assert.ok(await js("document.querySelector('#scopeAll').textContent.includes(String(load('data/catalog').nodes.length))"), '全部档案按钮应显示总档案数');

  // Hover album mark -> verify cover thumbnail inside #chartTooltip and zero forced Chinese title
  const tipInfo = await js(`(() => {
    const m=document.querySelector('#plot .mark[data-node=for-you]');
    m.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));
    const tip=document.getElementById('chartTooltip');
    const img=tip.querySelector('img.tooltipThumb');
    const res={ hidden: tip.hidden, text: tip.textContent, hasThumb: !!img && img.src.startsWith('data:image/jpeg;base64,') };
    document.getElementById('canvas').dispatchEvent(new PointerEvent('pointerleave',{bubbles:false,pointerType:'mouse'}));
    return res;
  })()`);
  assert.ok(!tipInfo.hidden && tipInfo.hasThumb && tipInfo.text.includes('For You') && !tipInfo.text.includes('献给你'), '悬停专辑节点应显示本地封面缩略图与原版题名，不含生硬中译 ' + JSON.stringify(tipInfo));

  await clickVisible('#plot .mark[data-node=variety]');
  await checkRecordJacket('variety', '#chartDetail');
  await checkZeroForcedTitlesInContainer('#chartDetail', '图谱右栏 Variety');
  await clickVisible('#chartDetail [role=tab][data-tab=sources]');
  assert.ok(await js(`(() => {
    const source=JSON.parse(document.getElementById('albumArt').textContent).variety.source;
    return [...document.querySelectorAll('#chartDetail [data-panel=sources]:not([hidden]) a')].some(link=>
      link.href===source && link.checkVisibility() && link.textContent.includes('封面'));
  })()`), '在资料出处中可找到所选专辑的封面来源');
  await clickVisible('#chartDetail .record-byline [data-node]');
  assert.ok(await js("document.querySelector('#chartDetail .record-meta').textContent.includes('音乐人') && !document.querySelector('#chartDetail img.record-cover')"), '切换至艺人不能保留专辑封面');
  assert.ok(await js("!!document.querySelector('#chartDetail #recordBack')?.checkVisibility() && /Variety/i.test(document.querySelector('#chartDetail #recordBack').textContent)"), '跳转艺人后应提供返回 Variety 按钮');
  await clickVisible('#chartDetail #recordBack');
  assert.ok(await js("document.querySelector('#chartDetail .record-header h3')?.textContent.trim()==='Variety'"), '点击返回应回到 Variety');

  // Sound Atlas popover filters & tools disclosure
  await clickVisible('#atlasFilterBtn');
  await waitFor("document.getElementById('atlasFilterPopover').matches(':popover-open') && document.getElementById('kind').checkVisibility()", '图谱筛选 Popover 应正常展开');
  await clickVisible('#atlasFilterBtn');
  await clickVisible('#atlasToolsBtn');
  await waitFor("document.getElementById('atlasToolsPopover').matches(':popover-open') && document.getElementById('exportSvg').checkVisibility()", '图谱工具 Popover 应显示导出按钮');
  await clickVisible('#atlasToolsBtn');

  const guidedViews = await js(`(()=>{
    const headings=[];
    for (const id of ['graph','timeline','matrix','quadrant']) {
      document.querySelector('#atlasLensNav [data-view="'+id+'"]').click();
      const count=document.querySelectorAll('.mark').length;
      if(count<2||count>=100)throw Error('导览样本规模异常 '+id);
      headings.push(document.querySelector('#viewTitle').textContent.trim());
    }
    return new Set(headings).size;
  })()`);
  assert.equal(guidedViews, 4, '四个声音图谱视角各有独立标题');

  // Search combobox: Chinese alias query still finds For You while displaying "For You" (NEVER 献给你!)
  await typeSearch('#search', '献给你');
  await waitFor("!!document.querySelector('#searchMatches [data-hit=for-you]')?.checkVisibility()", '输入中文别名仍应检索到 For You');
  await checkZeroForcedTitlesInContainer('#searchMatches', '中文别名搜索下拉');
  assert.ok(await js("document.querySelector('#searchMatches [data-hit=for-you] strong').textContent.trim()==='For You'"), '搜索候选必须显示原版题名 For You');

  // Search combobox romaji + ArrowDown + Enter
  await typeSearch('#search', 'Terao');
  await waitFor("document.querySelector('#searchMatches [data-hit]')?.checkVisibility()", '输入罗马音应即时展示下拉候选');
  assert.equal(await js("document.querySelectorAll('#plot .mark').length"), 6, '仅输入搜索词不应打断当前导览图谱');
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 }, session);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 }, session);
  assert.equal(await js("document.getElementById('search').getAttribute('aria-activedescendant')"), 'search-opt-1', '方向下键应移动到第二条候选');
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, session);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, session);
  await waitFor("new URLSearchParams(location.hash.slice(1)).get('scope')==='all' && new URLSearchParams(location.hash.slice(1)).get('selected')==='terao' && document.querySelectorAll('.mark').length>10", '回车选中全库艺人应切入全库并定位寺尾聪');
  await js("document.querySelector('#clear').click()");
  await clickVisible('#scopeGuide');
  await waitFor("document.querySelectorAll('.mark').length===6", '可返回导览样本');

  // Editions (精选合辑): 2 editorial groups, 10 volumes, pure native scroll, live track search, artist drawer
  await clickVisible('#primaryNav [data-dest=editions]');
  await waitFor("!document.getElementById('editionsStage').hidden && document.querySelectorAll('#editionList .editionGroup').length===2 && document.querySelectorAll('#editionList details.edition').length===10", '精选合辑应按海外再版与日本本土分组呈现全部 10 张合辑');
  assert.ok(await js("getComputedStyle(document.getElementById('editionList')).overflowY==='visible' && !document.getElementById('inspectorDialog').open"), '精选合辑应采用通栏原生整页滚动');
  const firstEdition = '#editionList details.edition';
  await clickVisible(firstEdition + ' > summary');
  assert.ok(await js("document.querySelector('#editionList details.edition').open && !document.querySelector('#editionList details.edition .edition-preview').checkVisibility() && document.querySelector('#editionList details.edition li:first-child strong').textContent==='I Say Who'"), '展开 Pacific Breeze 应显示原曲序第一曲 I Say Who');
  await clickVisible(firstEdition + ' > summary');
  await typeSearch('#trackSearch', 'Blind Curve');
  const match = await js(`(() => {
    const rows=[...document.querySelectorAll('#editionList li')];
    return rows.map(row=>({
      title:row.querySelector('strong').textContent,credit:row.querySelector('span').textContent,
      number:row.value,edition:row.closest('details').querySelector('summary b').textContent,
      visible:row.checkVisibility()
    }));
  })()`);
  assert.deepEqual(match, [{ title: 'Blind Curve', credit: 'Momoko Kikuchi', number: 7, edition: 'Pacific Breeze 2', visible: true }], '曲目检索须保留原曲序、艺人与合辑名');
  await clickVisible('#editionList li button[data-node]');
  await waitFor("!document.getElementById('editionsStage').hidden && document.getElementById('inspectorDialog').open && document.querySelector('#detail h3').textContent.includes('菊池桃子')", '点击合辑艺人应在保持合辑视图的同时弹出菊池桃子档案');
  await clickVisible('#closeDrawer');

  // Event search -> timeline view
  await typeSearch('#search', '晓霖');
  await waitFor("!!document.querySelector('#searchMatches button[data-hit=xin-ai-2024]')?.checkVisibility()", '搜索应找到晓霖翻唱事件');
  await clickVisible('#searchMatches button[data-hit=xin-ai-2024]');
  await waitFor("document.querySelector('#atlasLensNav [data-view=timeline]').getAttribute('aria-pressed')==='true' && !!document.querySelector('#plot .mark[data-node=xin-ai-2024]')", '点选传播事件须切入音乐年表');
  assert.ok(await js("document.querySelector('#chartDetail h3').textContent.includes('晓霖') && document.querySelector('#chartDetail .record-meta').textContent.includes('传播事件') && !document.querySelector('#chartDetail [data-tab=market]') && !document.querySelector('#chartDetail img.record-cover')"), '传播事件无封面且省去音乐双轴');

  // Matrix view + missingMarket
  await clickVisible('#atlasLensNav [data-view=matrix]');
  await clickVisible('#plot .mark[data-node=reflections]');
  assert.ok(await js(`(() => {
    const n=load('data/catalog').nodes.find(n=>n.id==='reflections');
    const content=document.querySelector('#chartDetail [data-panel=market]:not([hidden])');
    return !!n.market_note && content?.innerText.includes(n.market_note) &&
      [...content.querySelectorAll('a')].some(a=>a.href===n.commercial_source && a.checkVisibility());
  })()`), '首发与再发现视图选中 Reflections 应默认显示发行与传播栏及出处');
  await clickVisible('#missingMarket > summary');
  await clickVisible('#missingMarket button[data-node=september-wind]');
  assert.deepEqual(await js("[...document.querySelectorAll('#chartDetail [data-panel=market]:not([hidden]) .record-market dd')].map(item=>item.textContent)"), ['资料不足', '资料不足'], '缺测唱片应保留资料不足标记');
  await clickVisible('#missingMarket > summary');

  // Breakpoint reader + compare checks across 1440 / 1024 / 903 / 390
  for (const width of [1440, 1024, 903, 390]) await checkReaderBreakpoints(width);
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, session);

  // Legacy URL hash compatibility (#view=graph&selected=tatsuro)
  await js("location.hash='view=graph&selected=tatsuro'");
  await waitFor("!document.getElementById('chartStage').hidden && document.querySelectorAll('.mark').length>=100 && document.querySelector('#atlasLensNav [data-view=graph]').getAttribute('aria-pressed')==='true'", '旧版链接应直接恢复完整幕后关系图谱');
  assert.ok(await js("/Tatsuro/i.test(document.querySelector('#chartDetail').textContent)"), '旧链接应保留选中人物山下达郎');

  // 12-frame SVG collision, clipping & zero forced-Chinese SVG label check across all 4 chart views
  await clickVisible('#atlasLensNav [data-view=quadrant]');
  await clickVisible('#scopeAll');
  assert.ok(await js("document.querySelectorAll('.mark').length>=100"), '全库压测须展示至少 100 个节点');
  const outcome = await js(`(async()=>{
    const durations=[];let clipping=0,frames=0,labelCollisions=0,glyphLabelCollisions=0;
    const forbidden=${JSON.stringify(forbiddenForcedTitles.map(x => x.forbidden))};
    const leakedLabels=[];
    const views=[...document.querySelectorAll('#atlasLensNav [data-view]')].map(b=>b.dataset.view);
    for(let i=0;i<3;i++)for(const view of views){
      await new Promise(requestAnimationFrame);const t=performance.now();
      document.querySelector('#atlasLensNav [data-view='+view+']').click();
      const svg=document.querySelector('#plot');svg.getBoundingClientRect();
      const boxes=[],dots=Array.from(svg.querySelectorAll('.mark'),m=>m.transform.baseVal.getItem(0).matrix);
      const intersects=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
      for(const l of svg.querySelectorAll('.nodeLabel')){
        const txt=l.textContent||'';
        for(const bad of forbidden) if(txt.includes(bad)) leakedLabels.push(view+':'+txt);
        const b=l.getBBox();
        for(const other of boxes)if(intersects(b,other))labelCollisions++;
        boxes.push(b);
        for(const dot of dots)if(intersects(b,{x:dot.e-6.5,y:dot.f-6.5,width:13,height:13}))glyphLabelCollisions++;
        if(b.x<0||b.y<0||b.x+b.width>1000.5||b.y+b.height>532.5)clipping++;
      }
      durations.push(performance.now()-t);await new Promise(requestAnimationFrame);frames++;
    }
    return {clipping,frames,labelCollisions,glyphLabelCollisions,leakedLabels,browser_ms:Number(Math.max(...durations).toFixed(2))};
  })()`);
  assert.equal(outcome.clipping, 0);
  assert.equal(outcome.labelCollisions, 0);
  assert.equal(outcome.glyphLabelCollisions, 0);
  assert.deepEqual(outcome.leakedLabels, [], '全库 SVG 图表标签绝不能泄露生硬中译专辑名');

  // Offline 2000x1064 SVG/PNG snapshot
  assert.ok(await js(`(async()=>{const api=load('snapshot'),svg=document.querySelector('#plot'),p=load('theme').themes.paper,source=api.svgSnapshot(svg,p);
    const doc=new DOMParser().parseFromString(source,'image/svg+xml');if(doc.querySelector('parsererror')||source.includes('var(--'))return false;const bitmap=await createImageBitmap(await api.pngSnapshot(source));return bitmap.width===2000&&bitmap.height===1064;})()`), 'PNG/SVG 离线解码须输出 2000×1064');

  // Full interactions: search filter, hub, 2-item compare + shortest path, 't' theme shortcut, colophon dialog, certainty filter
  const acts = await js(`(async()=>{
    function input(id,v,event='change'){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event(event,{bubbles:true}));}
    const take=(test,desc)=>{if(!test)throw Error(desc);};
    document.querySelector('#atlasLensNav [data-view=quadrant]').click();
    input('search','Terao','input');
    take(document.querySelectorAll('#searchMatches [data-hit]').length>0,'罗马音下拉联想');
    document.querySelector('#searchMatches [data-filter-query]')?.click();
    take(document.querySelectorAll('.mark').length>0,'罗马音图谱筛选');
    document.querySelector('#clear').click();
    input('hub','hayashi');take(document.querySelectorAll('.mark').length>=2&&document.querySelector('.mark[data-node=miki]'),'林哲司合作网络');document.querySelector('#clear').click();
    document.querySelector('#atlasLensNav [data-view=matrix]').click();
    document.querySelector('.mark[data-node=reflections]').dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector('#pinCurrent').click();
    document.querySelector('.mark[data-node=variety]').dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector('#pinCurrent').click();
    take(document.getElementById('compareDialog').open && document.querySelectorAll('#comparisonDesk .compareGrid > article').length===2 && !!document.querySelector('#pathMode'),'固定两项打开对照与关联路径');
    document.getElementById('compareDialog').close();
    const originalTheme=document.documentElement.dataset.theme, originalBg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'t',bubbles:true}));
    take(document.documentElement.dataset.theme!==originalTheme && getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()!==originalBg,'t 主题快捷键');
    document.getElementById('openColophon').click();
    take(document.getElementById('colophonDialog').open && document.getElementById('researchCoverage').textContent.includes('收录'),'页脚按钮应打开史料口径说明对话框');
    document.getElementById('colophonDialog').close();
    input('certainty','debatable');take(location.hash.includes('certainty=debatable'),'筛选链接');document.querySelector('#clear').click();
    return true;
  })()`);
  assert.ok(acts);

  // Verify jackets & zero forced titles inside #compareDialog
  await clickVisible('#compareJumpBtn');
  await waitFor("document.getElementById('compareDialog').open", '顶栏对照按钮应打开档案对照对话框');
  await checkRecordJacket('reflections', '#comparisonDesk .compareGrid > article:first-child');
  await checkRecordJacket('variety', '#comparisonDesk .compareGrid > article:nth-child(2)');
  await checkZeroForcedTitlesInContainer('#compareDialog', '档案对照对话框与关联路径');
  await clickVisible('#closeCompare');

  // Playback, keyboard SVG navigation, zoom, hover highlight cleanup
  const navigation = await js(`(async()=>{
    document.querySelector('#atlasLensNav [data-view=quadrant]').click();
    document.querySelector('#play').click();await new Promise(r=>setTimeout(r,520));
    const advanced=Number(document.querySelector('#year').value)>1970;document.querySelector('#play').click();
    if(!advanced)throw Error('年份未播放');document.querySelector('#clear').click();
    const m=document.querySelector('.mark[tabindex="0"]');m.focus();m.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    if(!document.activeElement.classList.contains('mark'))throw Error('箭头选点');
    document.querySelector('[data-zoom=in]').click();
    if(!document.querySelector('#scene').getAttribute('transform').includes('1.25'))throw Error('缩放');
    document.querySelector('[data-zoom=home]').click();
    document.querySelector('#atlasLensNav [data-view=graph]').click();
    const gMark=document.querySelector('#plot .mark[data-node=tatsuro]')||document.querySelector('#plot .mark');
    gMark.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));
    if(document.querySelector('#chartTooltip').hidden || !document.querySelector('#plot').classList.contains('is-hovering'))throw Error('悬停提示或关联边高亮未生效');
    const snapClean=load('snapshot').svgSnapshot(document.querySelector('#plot'),load('theme').themes.paper);
    if(snapClean.includes('is-hovering'))throw Error('导出的快照不应带悬停暗化样式');
    document.querySelector('#canvas').dispatchEvent(new PointerEvent('pointerleave',{bubbles:false,pointerType:'mouse'}));
    if(!document.querySelector('#chartTooltip').hidden || document.querySelector('#plot').classList.contains('is-hovering'))throw Error('离开画布后悬停状态未清除');
    return true;
  })()`);
  assert.ok(navigation);

  // Page reload preserves pinned comparison in URL hash
  await send('Page.reload', {}, session);
  await waitFor("!!document.querySelector('#pinCurrent')", '重载后应恢复图谱与所选档案');
  assert.ok(await js("document.querySelectorAll('#comparisonDesk .compareGrid > article').length===2"), '重载须保留 2 项对比档案');

  // Real pointer drag lasso test (via #atlasToolsPopover -> #lassoBtn)
  await clickVisible('#atlasLensNav [data-view=quadrant]');
  await clickVisible('#atlasToolsBtn');
  await waitFor("document.getElementById('atlasToolsPopover').matches(':popover-open') && !!document.getElementById('lassoBtn')", '应打开工具菜单以启用圈选');
  await clickVisible('#lassoBtn');
  await waitFor("!document.getElementById('atlasToolsPopover').matches(':popover-open')", '点击圈选后应自动收起工具 Popover 不遮挡画布');
  await js("document.querySelector('#plot').scrollIntoView({block:'center',behavior:'instant'});");
  const box = await js(`(()=>{
    const svg=document.querySelector('#plot'), canvas=document.querySelector('#canvas');
    const bounds=svg.getBoundingClientRect(), frame=canvas.getBoundingClientRect();
    const mastBottom=document.querySelector('.mast').getBoundingClientRect().bottom;
    const left=Math.max(0,bounds.left,frame.left)+8;
    const top=Math.max(mastBottom+8,bounds.top,frame.top)+8;
    const right=Math.min(innerWidth,bounds.right,frame.left+canvas.clientWidth)-8;
    const bottom=Math.min(innerHeight,bounds.bottom,frame.top+canvas.clientHeight)-8;
    const corners=[[left,top],[right,top],[right,bottom],[left,bottom]];
    const hittable=corners.every(([x,y])=>svg.contains(document.elementFromPoint(x,y)));
    const expected=Array.from(svg.querySelectorAll('.mark')).filter(mark=>{
      const p=new DOMPoint().matrixTransform(mark.getScreenCTM());
      return p.x>left+2 && p.x<right-2 && p.y>top+2 && p.y<bottom-2;
    }).map(mark=>mark.dataset.node);
    return {left,top,right,bottom,hittable,expected};
  })()`);
  assert.ok(box.hittable && box.expected.length >= 2, '真实拖动必须在可见图面内圈住至少两个节点');
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.left, y: box.top, button: 'left', buttons: 1, clickCount: 1 }, session);
  for (const [x, y] of [[box.right, box.top], [box.right, box.bottom], [box.left, box.bottom], [box.left, box.top]]) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, buttons: 1 }, session);
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.left, y: box.top, button: 'left', buttons: 0, clickCount: 1 }, session);
  const selectedIds = await js("Array.from(document.querySelectorAll('[data-pin]'),b=>b.dataset.pin)");
  assert.ok(box.expected.every(id => selectedIds.includes(id)), '真实指针圈选应包含拖动区域内的全部节点');
  await checkZeroForcedTitlesInContainer('#extra', '圈选结果与索引条');

  const { leakedLabels, ...cleanOutcome } = outcome;
  console.log(JSON.stringify(cleanOutcome));
} finally {
  fixture.close();
  clearTimeout(timeout);
  cp.kill();
  await new Promise(r => cp.exitCode !== null || cp.signalCode !== null ? r() : cp.once('exit', r));
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 40 });
}
