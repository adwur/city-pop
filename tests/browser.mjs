// End-to-end headless Chromium test for the rebuilt City Pop 唱片档案:
// Home (Spotlight + Shelves + Daylight/Midnight Diptych), All Albums (Wall + Filters + Table),
// Visual Chronicle, Genre & Artist Library, Editorial (Essays + Compilations),
// Thumbnail Search, Symmetric Cover-Flight Drawer, Compare Dialog, and 5-Breakpoint Overflow.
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
      'Microsoft\\Edge\\Application\\msedge.exe',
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
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ]) {
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return 'chromium';
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'citypop-chrome-'));
const cp = spawn(findBrowser(), [
  '--headless', '--window-size=1440,920', '--no-sandbox',
  '--disable-dev-shm-usage', '--disable-background-networking',
  '--disable-extensions', '--no-first-run', '--remote-debugging-port=0',
  '--user-data-dir=' + profile,
], { stdio: 'ignore' });

async function connectCdp() {
  const dap = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 80; i++) {
    if (fs.existsSync(dap)) {
      const [port, wsPath] = fs.readFileSync(dap, 'utf8').trim().split(/\r?\n/);
      if (port && wsPath) {
        const ws = new WebSocket(`ws://127.0.0.1:${port}${wsPath}`);
        await new Promise((resolve, reject) => {
          ws.addEventListener('open', resolve, { once: true });
          ws.addEventListener('error', () => reject(Error('CDP WebSocket 连接失败')), { once: true });
        });
        return ws;
      }
    }
    await new Promise(r => setTimeout(r, 100));
  }
  throw Error('Chromium DevToolsActivePort 未就绪');
}

const ws = await connectCdp();
let serial = 0, session;
const pending = new Map();
ws.addEventListener('message', ev => {
  const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString('utf8'));
  const fn = pending.get(msg.id);
  if (fn) { pending.delete(msg.id); msg.error ? fn.reject(Error(JSON.stringify(msg.error))) : fn.resolve(msg.result); }
});
ws.addEventListener('close', () => { for (const fn of pending.values()) fn.reject(Error('Chromium 提前退出')); });

function send(method, params = {}, sid) {
  const id = ++serial;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, sessionId: sid }));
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
  const pos = await js(`(async () => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const target = document.querySelector(${JSON.stringify(selector)});
    if (!target || !target.checkVisibility()) throw Error('控件不可见 ' + ${JSON.stringify(selector)});
    target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const box = target.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const hit = document.elementFromPoint(x, y);
    if (!target.contains(hit)) throw Error('控件被遮挡 ' + ${JSON.stringify(selector)} + ' -> ' + (hit ? hit.tagName + '#' + hit.id : 'null'));
    return { x, y };
  })()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...pos, button: 'left', buttons: 1, clickCount: 1 }, session);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...pos, button: 'left', buttons: 0, clickCount: 1 }, session);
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

const bannedAiPhrases = [
  'FM TOKYO', 'CITY POP ARCHIVE', '33⅓ RPM', 'FEATURED PRESSING',
  'COVER FEATURE', 'LISTENING SEQUENCE', 'KEY TRACKS', '奥付', '关联权重', '年入谱', '阅读杂志专题', '分钟阅读',
];

async function checkZeroForcedTitles(selector, label) {
  const text = await js(`document.querySelector(${JSON.stringify(selector)})?.textContent ?? ''`);
  for (const { expected, forbidden } of forbiddenForcedTitles) {
    assert.ok(!text.includes(forbidden), `不应在 ${label} 泄露英文专辑生硬中译「${forbidden}」（应为 ${expected}）`);
  }
}

async function checkSquareImages(selector, label) {
  const res = await js(`(async () => {
    const all = [...document.querySelectorAll(${JSON.stringify(selector)} + ' img')];
    const visible = all.filter(i => {
      const r = i.getBoundingClientRect();
      return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight * 2;
    });
    await Promise.all(visible.map(i => i.complete ? Promise.resolve() : new Promise(res => {
      i.addEventListener('load', res, { once: true });
      i.addEventListener('error', res, { once: true });
      setTimeout(res, 600);
    })));
    const broken = visible.filter(i => i.naturalWidth === 0).map(i => i.alt);
    const covers = all.filter(i => !i.classList.contains('magArtifactImg'));
    const bad = covers.map(i => {
      const r = i.getBoundingClientRect();
      return { alt: i.alt, w: Math.round(r.width), h: Math.round(r.height), diff: Math.abs(r.width - r.height) };
    }).filter(x => x.w > 0 && x.diff > 1.5);
    return { total: covers.length, broken, bad };
  })()`);
  assert.ok(res.broken.length === 0, `${label} 所有配图须成功加载 ` + JSON.stringify(res.broken));
  assert.ok(res.total > 0 && res.bad.length === 0, `${label} 全部封面须保持 1:1 正方形 ` + JSON.stringify(res.bad));
}

async function checkArtworkCatalog() {
  const result = await js(`(async () => {
    const albums = load('data/catalog').nodes.filter(n => n.kind === 'album').map(n => n.id).sort();
    const manifest = JSON.parse(document.getElementById('albumArt').textContent);
    const failures = [], digests = {};
    for (let start = 0; start < albums.length; start += 10) {
      await Promise.all(albums.slice(start, start + 10).map(async id => {
        const art = manifest[id];
        if (!art?.image.startsWith('data:image/jpeg;base64,') || !/^https?:/.test(art.source)) {
          failures.push(id); return;
        }
        const img = new Image(); img.src = art.image;
        try {
          await img.decode();
          if (!img.naturalWidth || !img.naturalHeight) failures.push(id);
          const bytes = await (await fetch(art.image)).arrayBuffer();
          const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
          digests[id] = Array.from(digest, b => b.toString(16).padStart(2, '0')).join('');
        } catch { failures.push(id); }
      }));
    }
    return { albums, keys: Object.keys(manifest).sort(), failures, digests,
      sources: Object.fromEntries(Object.entries(manifest).map(([id, art]) => [id, art.source])) };
  })()`);
  assert.deepEqual(result.keys, result.albums, '离线封面目录须覆盖全部 ' + result.albums.length + ' 张专辑');
  assert.deepEqual(result.failures, [], '全部正式专辑封面须离线可解码');
  assert.deepEqual(result.sources, JSON.parse(fs.readFileSync('ui/album-art/sources.json', 'utf8')));
  for (const id of result.albums) {
    const bytes = fs.readFileSync('ui/album-art/' + id + '.jpg');
    assert.equal(result.digests[id], createHash('sha256').update(bytes).digest('hex'), '封面 SHA-256 不匹配 ' + id);
  }
}

const timeout = setTimeout(() => cp.kill('SIGKILL'), 90000);
try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId: session } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Page.navigate', { url: fixtureUrl }, session);
  await waitFor("typeof load==='function' && !!document.querySelector('.homeHero h1')", '首页精选应成功挂载');

  // 1. Verify artwork catalog integrity
  await checkArtworkCatalog();

  // 2. Home page verification (Masthead + Spotlight + Shelves + Daylight/Midnight Diptych)
  const homeInfo = await js(`(() => ({
    brand: document.querySelector('.brandMark strong')?.textContent?.trim(),
    navCount: document.querySelectorAll('#primaryNav [data-page]').length,
    heroTitle: document.querySelector('.homeHero h1')?.textContent?.trim(),
    hasLineageBands: document.querySelectorAll('.moodBand').length === 2,
    bodyText: document.body.innerText,
    bodyFont: getComputedStyle(document.body).fontFamily,
  }))()`);
  assert.equal(homeInfo.brand, 'City Pop 唱片档案');
  assert.equal(homeInfo.navCount, 4, '顶栏应包含四个独立频道');
  assert.equal(homeInfo.heroTitle, 'For You');
  assert.ok(homeInfo.hasLineageBands, '首页应包含西海岸 AOR 与都会歌谣两组对照展带');
  assert.ok(!/SimSun/i.test(homeInfo.bodyFont), '正文不应回退至 SimSun');
  for (const bad of bannedAiPhrases) {
    assert.ok(!homeInfo.bodyText.includes(bad), '首页不应含 AI 模板词：' + bad);
  }
  await checkZeroForcedTitles('#appMain', '首页精选');
  await checkSquareImages('#appMain', '首页精选');

  const spotlight = await js(`(async () => {
    const result = [];
    for (const btn of document.querySelectorAll('[data-spotlight]')) {
      btn.click();
      const img = document.querySelector('.homeHeroImg');
      await img.decode();
      result.push([img.naturalWidth, img.naturalHeight, document.querySelector('.homeHeroActions button').dataset.openRecord]);
    }
    return result;
  })()`);
  assert.deepEqual(spotlight.map(([,,id]) => id), ['for-you','long-vacation','after-5-clash','variety']);
  assert.ok(spotlight.every(([w,h]) => w === h && w >= 880), '四张焦点封面应提供高清图版');
  await clickVisible('#feature .pickBody [data-open-record=hayashi]');
  await waitFor("document.querySelector('#drawerRecordTitle')?.textContent.includes('林哲司')", '音乐人特写应直达音乐人档案');
  await clickVisible('#closeDrawer');

  // Spotlight switcher & clean Hero drawer open/close (no oversized cover shrink-flight)
  await clickVisible('[data-spotlight=after-5-clash]');
  await waitFor("document.querySelector('.homeHero h1')?.textContent.trim()==='After 5 Clash'", '点击焦点切换卡应展示 After 5 Clash');
  const heroOpenPseudos = await js(`(async () => {
    document.querySelector('.homeHeroCoverBtn').click();
    for (let i = 0; i < 20; i++) {
      await new Promise(requestAnimationFrame);
      const pseudos = document.getAnimations({ subtree: true })
        .map(a => a.effect?.pseudoElement || '')
        .filter(p => p.startsWith('::view-transition'));
      if (pseudos.length) return pseudos;
    }
    return [];
  })()`);
  assert.ok(
    heroOpenPseudos.includes('::view-transition-new(inspector-sheet)') && !heroOpenPseudos.includes('::view-transition-group(active-sleeve)'),
    '精选焦点大专辑展开应保持左图稳固、右侧实色抽屉滑入 ' + JSON.stringify(heroOpenPseudos)
  );
  await waitTransitions();
  await waitFor("document.getElementById('inspectorDialog').open && document.getElementById('drawerRecordTitle')?.textContent.trim()==='After 5 Clash'", '点击精选大封面应打开 After 5 Clash 抽屉');
  const heroClosePseudos = await js(`(async () => {
    document.getElementById('closeDrawer').click();
    for (let i = 0; i < 20; i++) {
      await new Promise(requestAnimationFrame);
      const pseudos = document.getAnimations({ subtree: true })
        .map(a => a.effect?.pseudoElement || '')
        .filter(p => p.startsWith('::view-transition'));
      if (pseudos.length) return pseudos;
    }
    return [];
  })()`);
  assert.ok(
    heroClosePseudos.includes('::view-transition-old(inspector-sheet)') && !heroClosePseudos.includes('::view-transition-group(active-sleeve)'),
    '精选焦点大专辑收回不应出现缩放飞回重影 ' + JSON.stringify(heroClosePseudos)
  );
  await waitTransitions();
  await waitFor("!document.getElementById('inspectorDialog').open", '精选焦点抽屉应平滑关闭');

  // Regression check: when a shelf card is partially scrolled under the sticky black masthead,
  // clicking & closing it must NOT promote active-sleeve over the navigation bar.
  const clippedOpenPseudos = await js(`(async () => {
    const card = document.querySelector('.shelfGrid--6 [data-open-record=timely]');
    const frame = card.querySelector('.albumArtFrame');
    const mastBottom = document.querySelector('.siteMast').getBoundingClientRect().bottom;
    const targetY = window.scrollY + frame.getBoundingClientRect().top - (mastBottom - 16);
    window.scrollTo({ top: targetY, behavior: 'instant' });
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    card.click();
    for (let i = 0; i < 20; i++) {
      await new Promise(requestAnimationFrame);
      const pseudos = document.getAnimations({ subtree: true })
        .map(a => a.effect?.pseudoElement || '')
        .filter(p => p.startsWith('::view-transition'));
      if (pseudos.length) return pseudos;
    }
    return [];
  })()`);
  assert.ok(
    clippedOpenPseudos.includes('::view-transition-new(inspector-sheet)') && !clippedOpenPseudos.includes('::view-transition-group(active-sleeve)'),
    '被顶部黑栏裁切的封面点击时不应飞越遮挡导航栏 ' + JSON.stringify(clippedOpenPseudos)
  );
  await waitTransitions();
  const clippedClosePseudos = await js(`(async () => {
    document.getElementById('closeDrawer').click();
    for (let i = 0; i < 20; i++) {
      await new Promise(requestAnimationFrame);
      const pseudos = document.getAnimations({ subtree: true })
        .map(a => a.effect?.pseudoElement || '')
        .filter(p => p.startsWith('::view-transition'));
      if (pseudos.length) return pseudos;
    }
    return [];
  })()`);
  assert.ok(
    clippedClosePseudos.includes('::view-transition-old(inspector-sheet)') && !clippedClosePseudos.includes('::view-transition-group(active-sleeve)'),
    '被顶部黑栏裁切的封面收回时不应飞越遮挡导航栏 ' + JSON.stringify(clippedClosePseudos)
  );
  await waitTransitions();
  await js('window.scrollTo({ top: 0, behavior: "instant" })');

  // 3. All Albums page (202-LP wall + era/mood/subgenre filters + Criterion table + symmetric cover-flight drawer)
  await clickVisible('#primaryNav [data-page=albums]');
  const totalAlbums = await js("load('data/catalog').nodes.filter(n => n.kind === 'album').length");
  await waitFor(`document.querySelectorAll('.albumWall .albumCard').length === ${totalAlbums}`, '全部唱片页应展示全部 202 张专辑');
  await checkZeroForcedTitles('#appMain', '全部唱片封套墙');
  await checkSquareImages('.albumWall', '全部唱片封套墙');

  // Open For You -> check drawer contents -> verify symmetric close View Transition
  await clickVisible('.albumWall .albumCard[data-open-record=for-you]');
  await waitFor("document.getElementById('inspectorDialog').open && document.getElementById('drawerRecordTitle')?.textContent.trim()==='For You'", '点击专辑封面应打开 For You 档案抽屉');
  await waitFor("!!document.getElementById('inspectorDialog').style.getPropertyValue('--sleeve-tint').trim()", '抽屉应注入封面环境色调');
  const drawerCheck = await js(`(() => ({
    listenHrefs: [...document.querySelectorAll('#detail .drawerListen a')].map(a => a.href),
    hasTip: !!document.querySelector('#detail .drawerTip'),
    relatedCount: document.querySelectorAll('#detail .miniCoverCard').length,
    text: document.getElementById('detail').innerText,
  }))()`);
  assert.deepEqual(drawerCheck.listenHrefs, ['https://www.discogs.com/master/351396'], 'For You 应显示实体发行页');
  assert.ok(drawerCheck.hasTip && drawerCheck.relatedCount >= 4, '未上架流媒体的专辑应保留状态提示与延伸聆听封面推荐');
  assert.ok(await js(`document.querySelector('.creditSummary [data-open-record=aoyama]')?.textContent.includes('青山纯') &&
      document.querySelector('.miniCoverCard[data-open-record=variety] small')?.textContent.includes('鼓手与贝斯手')`),
    'For You 的署名应解释其与 Variety 的节奏组联系');
  await clickVisible('#jumpCredits');
  await waitFor("document.activeElement?.id==='creditHeading' && document.getElementById('creditHeading').getBoundingClientRect().top<170", '署名摘要应定位到逐条证据');
  for (const bad of bannedAiPhrases) {
    assert.ok(!drawerCheck.text.includes(bad), '抽屉不应含后台术语或 AI 套话：' + bad);
  }

  // Step next / ArrowLeft inside drawer
  await clickVisible('#drawerNext');
  await waitFor("/A Long Vacation/i.test(document.getElementById('drawerRecordTitle').textContent)", '下一张按钮应步进至 A Long Vacation');
  const nextDrawerHrefs = await js(`[...document.querySelectorAll('#detail .drawerListen a')].map(a => a.href)`);
  assert.ok(nextDrawerHrefs.length >= 2, '已上架专辑应展示多个精确直达渠道: ' + JSON.stringify(nextDrawerHrefs));
  assert.ok(nextDrawerHrefs.every(u => !/\/search\b|[?&](?:q|term)=/i.test(u)), '渠道按钮严禁出现搜索链: ' + JSON.stringify(nextDrawerHrefs));
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 }, session);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 }, session);
  await waitFor("/For You/i.test(document.getElementById('drawerRecordTitle').textContent)", '左方向键应回到 For You');

  // Verify symmetric exit View Transition on close button
  const exitPseudos = await js(`(async () => {
    document.getElementById('closeDrawer').click();
    for (let i = 0; i < 20; i++) {
      await new Promise(requestAnimationFrame);
      const pseudos = document.getAnimations({ subtree: true })
        .map(a => a.effect?.pseudoElement || '')
        .filter(p => p.startsWith('::view-transition'));
      if (pseudos.length) return pseudos;
    }
    return [];
  })()`);
  assert.ok(
    exitPseudos.includes('::view-transition-group(active-sleeve)') && exitPseudos.includes('::view-transition-old(inspector-sheet)'),
    '退出抽屉应触发封面飞回与抽屉滑出对称动画 ' + JSON.stringify(exitPseudos)
  );
  await waitTransitions();
  await waitFor("!document.getElementById('inspectorDialog').open", '抽屉应正常关闭');

  // Filters (pure era tabs + consistent cover wall)
  assert.equal(await js('document.title'), 'City Pop 唱片档案', '网页标题应简洁干练');
  assert.equal(await js("document.querySelectorAll('[data-set-layout], [data-toggle-style]').length"), 0, '唱片目录应保持纯粹封面墙与客观年代筛选');
  await clickVisible('[data-set-era=early80s]');
  const early80sCount = await js("document.querySelectorAll('.albumWall .albumCard').length");
  assert.ok(early80sCount >= 60 && early80sCount < totalAlbums, '80 年代前半筛选应生效');
  await clickVisible('[data-density=compact]');
  await js(`(() => {
    const sort = document.querySelector('#albumSortSelect');
    sort.value = 'year-desc';
    sort.dispatchEvent(new Event('change'));
  })()`);
  assert.deepEqual(await js(`[...document.querySelectorAll('.albumWall.is-compact .yearRule')].map(h => h.firstChild.data)`),
    ['1984','1983','1982','1981','1980'], '唱片架切换排序后应保留早八十年代筛选并分年展示');
  assert.equal(await js("document.querySelectorAll('.albumWall .albumCard').length"), early80sCount);
  assert.equal(await js("document.querySelector('.albumWall .albumSub time').checkVisibility()"), false, '分年陈列时卡片不应重复年份');
  await js('window.scrollTo(0, 1750)');
  await waitFor("!document.querySelector('#catalogPosition').hidden && document.querySelector('#catalogPosition').textContent.includes('198')", '深滚动应显示当前年份和进度');
  await js('document.querySelector("#catalogPosition").click()');
  await waitFor('window.scrollY === 0', '应返回目录顶部');
  await clickVisible('[data-density=gallery]');
  await js(`(() => {
    const sort = document.querySelector('#albumSortSelect');
    sort.value = 'canonical';
    sort.dispatchEvent(new Event('change'));
  })()`);
  await clickVisible('[data-set-era=post90s]');
  const post90sCount = await js("document.querySelectorAll('.albumWall .albumCard').length");
  assert.ok(post90sCount >= 10 && post90sCount < totalAlbums, '90 年代以后筛选应生效');
  await clickVisible('[data-set-era=""]');
  await waitFor(`document.querySelectorAll('.albumWall .albumCard').length === ${totalAlbums}`, '切回全部应恢复全部唱片');

  // Open artist drawer from album drawer -> verify artist discography cover grid + no Compare UI + Esc
  await clickVisible('.albumWall .albumCard[data-open-record=for-you]');
  await waitFor("document.getElementById('inspectorDialog').open", '重新打开 For You 抽屉');
  assert.equal(await js("document.querySelectorAll('#pinCurrent, #compareDialog, #compareJumpBtn').length"), 0, '双碟对照功能应已彻底移除');
  await clickVisible('#detail .drawerByline [data-open-record=tatsuro]');
  await waitFor("document.getElementById('drawerRecordTitle').textContent.includes('山下达郎') && document.querySelectorAll('#detail .miniCoverCard').length >= 4", '音乐人抽屉应呈现收录专辑封套墙');

  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }, session);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }, session);
  await waitFor("!document.getElementById('inspectorDialog').open", 'Esc 应平滑关闭抽屉');

  // 6. Global Thumbnail Search (Chinese alias -> original title, Romaji -> click)
  await typeSearch('#search', '献给你');
  await waitFor("!!document.querySelector('#searchMatches [data-search-hit=for-you]')?.checkVisibility()", '中文别名检索应匹配 For You');
  assert.equal(await js("document.querySelector('#searchMatches [data-search-hit=for-you] strong').textContent.trim()"), 'For You');
  await checkZeroForcedTitles('#searchMatches', '搜索结果');

  await typeSearch('#search', 'Hayashi');
  await waitFor("!!document.querySelector('#searchMatches [data-search-hit=hayashi]')?.checkVisibility()", '罗马音应检索到林哲司');
  await clickVisible('#searchMatches [data-search-hit=hayashi]');
  await waitFor("document.getElementById('inspectorDialog').open && document.getElementById('drawerRecordTitle').textContent.includes('林哲司')", '点击搜索结果应打开林哲司档案');
  await clickVisible('#closeDrawer');
  await waitFor("!document.getElementById('inspectorDialog').open", '关闭林哲司档案抽屉');

  // 7. Editorial (7 Zero-Duplicate Magazine Essays with Visual Artifacts + Zero-Jump Compilation Desk)
  await clickVisible('#primaryNav [data-page=editorial]');
  await waitFor("!!document.querySelector('.magLead') && document.querySelectorAll('.magIndexRow').length === 6 && !document.querySelector('#editionList')", '专题文章视图应专注呈现 1 篇头题与 6 条杂志目录项');
  await checkSquareImages('.storiesHome', '专题目录');
  await clickVisible('[data-open-story=coast-to-midnight]');
  await waitFor("document.querySelectorAll('.magFlow .magAlbumCard').length === 6 && document.querySelectorAll('.magFlow .magArtifactImg').length === 1", '专题 01 应穿插展示 6 张精选专辑及 Walkman 历史配图');
  await checkSquareImages('.storyReader', '专题 01 内页');
  await clickVisible('[data-open-story=fusion-and-tropics]');
  await waitFor("document.querySelectorAll('.magFlow .magAlbumCard').length === 8", '专题 04 融合爵士与热带三部曲应穿插展示 8 张专辑');
  await checkSquareImages('.storyReader', '专题 04 内页');
  await clickVisible('[data-open-story=visual-and-bubble]');
  await waitFor("document.querySelectorAll('.magFlow .magAlbumCard').length === 7 && document.querySelectorAll('.magFlow .magArtifactImg').length === 3", '专题 06 封套美学与泡沫工业应穿插展示 7 张专辑与 3 幅补充图像');
  await checkSquareImages('.storyReader', '专题 06 内页');
  await clickVisible('[data-story-back]');
  await clickVisible('#primaryNav [data-page=editions]');
  await waitFor("document.querySelectorAll('#editionList .editionSleeveBtn').length === 10 && !!document.querySelector('#editionDeskPanel')", '经典合辑视图应呈现全部 10 张封面与右侧固定曲目台');
  await waitFor("document.querySelectorAll('#editionList img.editionCoverImg').length === 10", '全部 10 辑经典合辑均应配有封面');
  await checkSquareImages('#editionList', '经典合辑');
  // Zero-jump regression test: clicking a compilation in the lower CITY MUSIC TOKYO group must not shift its vertical position
  const jumpDelta = await js(`(() => {
    const btn = document.querySelector('[data-select-edition="VICL-65779"]');
    btn.scrollIntoView({ block: 'center', behavior: 'instant' });
    const beforeTop = btn.getBoundingClientRect().top;
    btn.click();
    const afterTop = document.querySelector('[data-select-edition="VICL-65779"]').getBoundingClientRect().top;
    return {
      delta: Math.abs(afterTop - beforeTop),
      title: document.querySelector('#editionDeskPanel h3')?.textContent?.trim(),
    };
  })()`);
  assert.ok(jumpDelta.delta < 1 && jumpDelta.title === 'CITY MUSIC TOKYO signal', '点击下方合辑不得发生页面跳跃 ' + JSON.stringify(jumpDelta));
  await typeSearch('#trackSearch', 'Blind Curve');
  await waitFor("document.querySelectorAll('#editionList li').length === 1 && document.querySelector('#editionList li strong').textContent === 'Blind Curve'", '合辑曲目搜索应精确定位 Blind Curve');
  await clickVisible('#editionList li button[data-node]');
  await waitFor("document.getElementById('inspectorDialog').open && document.getElementById('drawerRecordTitle').textContent.includes('菊池桃子')", '点击合辑音乐人应打开菊池桃子档案');
  await clickVisible('#closeDrawer');
  // Same-page compilation jump regression: from search -> event drawer -> open another compilation while already on #page=editions with active search
  await typeSearch('#search', 'Tokyo Bliss');
  await waitFor("!!document.querySelector('[data-search-hit=\"wewantsounds-tokyo-bliss\"]')", '全局搜索应找到 Tokyo Bliss 合辑事件');
  await clickVisible('[data-search-hit="wewantsounds-tokyo-bliss"]');
  await waitFor("!!document.querySelector('[data-open-edition=\"WWSCD98 / WWSLP98\"]')", '事件抽屉应提供直达完整选集曲目入口');
  await clickVisible('[data-open-edition="WWSCD98 / WWSLP98"]');
  await waitFor("document.querySelector('#trackSearch')?.value === '' && document.querySelector('#editionDeskPanel h3')?.textContent?.trim() === 'Tokyo Bliss' && document.querySelector('[data-select-edition=\"WWSCD98 / WWSLP98\"]')?.getAttribute('aria-pressed') === 'true'", '在合辑页内跨跳另一合辑应清空筛选并切到目标曲目台');

  // 8. Theme toggle + Colophon modal
  await clickVisible('#themeToggle');
  await waitFor("document.documentElement.dataset.theme === 'slate'", '应切换至夜间模式');
  await clickVisible('#themeToggle');
  await waitFor("document.documentElement.dataset.theme === 'paper'", '应切回日间画廊模式');
  await clickVisible('#openColophon');
  await waitFor("document.getElementById('colophonDialog').open && document.getElementById('researchCoverage').textContent.includes('收录')", '页脚应打开收录体例说明');
  assert.ok(await js(`[...document.querySelectorAll('#colophonDialog a[href^="http"]')].every(a => a.target === '_blank' && a.rel.includes('noopener'))`), '收录说明中的所有外链均应在新标签页安全打开');
  await clickVisible('#closeColophon');

  // Compact picker, fixed carousel height and tablet layout across breakpoints.
  await clickVisible('#primaryNav [data-page=home]');
  const breakpoints = [1440, 1121, 1024, 941, 940, 820, 701, 390, 320];
  for (const width of breakpoints) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: width >= 900 ? 900 : 844, deviceScaleFactor: 1, mobile: false }, session);
    const ov = await js(`(() => {
      const cw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
      const tops = new Set([...document.querySelectorAll('.heroPickBtn')].map(btn => btn.offsetTop));
      const heights = new Set([...document.querySelectorAll('.heroPickBtn')].map(btn => {
        btn.click();
        return document.querySelector('.homeHero').offsetHeight;
      }));
      const nav = document.querySelector('#primaryNav');
      const navFits = nav.scrollWidth <= nav.clientWidth + 1 && [...nav.children].every(btn => btn.scrollWidth <= btn.clientWidth + 1);
      return { ok: sw <= cw + 1 && navFits && tops.size === 1 && heights.size === 1, cw, sw, navFits, rows: tops.size, heights: [...heights] };
    })()`);
    assert.ok(ov.ok, '首页不应横向溢出、轮播换行或切换时跳动 ' + width + ' ' + JSON.stringify(ov));
  }

  console.log(JSON.stringify({ browser_ok: true, albumsChecked: totalAlbums, breakpointsChecked: breakpoints.length }));
} finally {
  clearTimeout(timeout);
  try { await send('Browser.close'); } catch {}
  try { ws.close(); } catch {}
  cp.kill();
  fixture.close();
}
