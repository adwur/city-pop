import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';

function jsonScript(html, id, label) {
  const match = html.match(new RegExp(`<script\\b[^>]*\\bid=["']${id}["'][^>]*>([\\s\\S]*?)<\\/script>`, 'i'));
  assert.ok(match, '构建必须包含' + label);
  return JSON.parse(match[1]);
}

function albumArt(html) {
  return jsonScript(html, 'albumArt', '唱片封面索引');
}

function editorialArt(html) {
  return jsonScript(html, 'editorialArt', '专题配图索引');
}

async function serverAddress(child) {
  const output = createInterface({ input: child.stdout });
  for await (const line of output) {
    const printed = line.match(/https?:\/\/[^\s]+/);
    if (printed) {
      const { port } = new URL(printed[0]);
      assert.ok(Number(port) > 0, '服务应该报告分配到的端口');
      return new URL('http://127.0.0.1:' + port);
    }
  }
  throw new Error('预览服务提前退出，没有报告监听地址');
}

const server = spawn(process.execPath, ['scripts/serve.mjs', '--host', '127.0.0.1', '--port', '0'], {
  stdio: ['ignore', 'pipe', 'inherit']
});
const exited = once(server, 'exit');
try {
  const base = await serverAddress(server);
  const offline = await readFile('dist/index.html', 'utf8');
  const expectedOnline = await readFile('dist/online/index.html', 'utf8');
  const response = await fetch(base, { headers: { 'Accept-Encoding': 'identity' } });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /text\/html/);
  assert.doesNotMatch(response.headers.get('cache-control') ?? '', /immutable/i, '入口必须能更新');
  const html = await response.text();
  assert.ok(html === expectedOnline, '根路径应该返回在线构建');
  const onlineBytes = Buffer.byteLength(html);
  const offlineBytes = Buffer.byteLength(offline);
  assert.ok(onlineBytes < offlineBytes / 3, '在线文档应显著小于完整离线文件');
  for (const encoding of ['gzip', 'br']) {
    const compressed = await fetch(base, { headers: { 'Accept-Encoding': encoding } });
    assert.equal(compressed.status, 200);
    assert.equal(compressed.headers.get('content-encoding'), encoding);
    assert.match(compressed.headers.get('vary') ?? '', /accept-encoding/i);
    assert.ok(await compressed.text() === html, encoding + ' 解压后应为同一文档');
  }

  const script = html.match(/<script\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
  const css = html.match(/<link\b(?=[^>]*\brel=["']stylesheet["'])[^>]*\bhref=["']([^"']+)["']/i)?.[1];
  for (const [path, mime] of [[script, /javascript/], [css, /text\/css/]]) {
    assert.ok(path, '在线构建需要可独立缓存的脚本和样式');
    const asset = await fetch(new URL(path, base), { method: 'HEAD' });
    assert.equal(asset.status, 200);
    assert.match(asset.headers.get('content-type') ?? '', mime);
    assert.match(asset.headers.get('cache-control') ?? '', /\bimmutable\b/i);
  }
  const cssUrl = new URL(css, base);
  const cssText = await (await fetch(cssUrl)).text();
  const fontRefs = [...cssText.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map(match => match[1]);
  assert.ok(fontRefs.length >= 4, '在线样式应引用标题字体资源');
  for (const ref of fontRefs) {
    const font = await fetch(new URL(ref, cssUrl), { method: 'HEAD' });
    assert.equal(font.status, 200);
    assert.match(font.headers.get('content-type') ?? '', /font\/woff2/);
    assert.match(font.headers.get('cache-control') ?? '', /\bimmutable\b/i);
  }

  const localArt = albumArt(offline);
  const onlineArt = albumArt(html);
  assert.deepEqual(Object.keys(onlineArt).sort(), Object.keys(localArt).sort(), '在线和离线封面目录须完整一致');
  for (const [id, record] of Object.entries(onlineArt)) {
    const asset = new URL(record.image, base);
    assert.equal(asset.origin, base.origin, id + ' 应使用本站封面');
    assert.ok(asset.pathname.startsWith('/assets/') && asset.pathname.includes(id), id + ' 应指向对应封面资源');
  }
  const selected = ['for-you', 'reflections', 'vitamin-epo'];
  for (const id of selected) {
    assert.match(localArt[id].image, /^data:image\/jpeg;base64,/, '离线文件应自带 ' + id);
    const original = Buffer.from(localArt[id].image.split(',')[1], 'base64');
    const jacket = await fetch(new URL(onlineArt[id].image, base));
    assert.equal(jacket.status, 200);
    assert.match(jacket.headers.get('content-type') ?? '', /image\/jpeg/);
    assert.match(jacket.headers.get('cache-control') ?? '', /\bimmutable\b/i);
    const bytes = Buffer.from(await jacket.arrayBuffer());
    assert.ok(bytes[0] === 0xff && bytes[1] === 0xd8, id + ' 应为 JPEG 图像');
    assert.ok(bytes.equals(original), id + ' 在线与离线封面不一致');
  }

  const spotlightIds = Object.keys(onlineArt).filter(id => onlineArt[id].spotlight).sort();
  assert.equal(spotlightIds.length, 4, '在线构建应包含 4 张焦点唱片大图');
  for (const id of spotlightIds) {
    assert.match(localArt[id].spotlight, /^data:image\/jpeg;base64,/, '离线文件应自带焦点大图 ' + id);
    const original = Buffer.from(localArt[id].spotlight.split(',')[1], 'base64');
    const asset = new URL(onlineArt[id].spotlight, base);
    assert.equal(asset.origin, base.origin, id + ' 焦点大图应使用本站资源');
    assert.ok(asset.pathname.startsWith('/assets/focus-'), id + ' 焦点大图应位于 /assets/focus-*');
    const focus = await fetch(asset);
    assert.equal(focus.status, 200);
    assert.match(focus.headers.get('content-type') ?? '', /image\/jpeg/);
    assert.match(focus.headers.get('cache-control') ?? '', /\bimmutable\b/i);
    const bytes = Buffer.from(await focus.arrayBuffer());
    assert.ok(bytes[0] === 0xff && bytes[1] === 0xd8, id + ' 焦点大图应为 JPEG 图像');
    assert.ok(bytes.equals(original), id + ' 在线与离线焦点大图不一致');
  }

  const localEditorial = editorialArt(offline);
  const onlineEditorial = editorialArt(html);
  assert.deepEqual(Object.keys(onlineEditorial).sort(), Object.keys(localEditorial).sort(), '在线和离线专题配图目录须完整一致');
  for (const [id, dataUrl] of Object.entries(localEditorial)) {
    assert.match(dataUrl, /^data:image\/jpeg;base64,/, '离线文件应自带专题配图 ' + id);
    const original = Buffer.from(dataUrl.split(',')[1], 'base64');
    const asset = new URL(onlineEditorial[id], base);
    assert.equal(asset.origin, base.origin, id + ' 专题配图应使用本站资源');
    assert.ok(asset.pathname.startsWith('/assets/art-'), id + ' 专题配图应位于 /assets/art-*');
    const resp = await fetch(asset);
    assert.equal(resp.status, 200);
    assert.match(resp.headers.get('content-type') ?? '', /image\/jpeg/);
    assert.match(resp.headers.get('cache-control') ?? '', /\bimmutable\b/i);
    const bytes = Buffer.from(await resp.arrayBuffer());
    assert.ok(bytes[0] === 0xff && bytes[1] === 0xd8, id + ' 专题配图应为 JPEG 图像');
    assert.ok(bytes.equals(original), id + ' 在线与离线专题配图不一致');
  }

  assert.equal((await fetch(new URL('/package.json', base))).status, 404, '预览只提供发布文件');
  console.log(JSON.stringify({
    onlineHtmlBytes: onlineBytes,
    offlineHtmlBytes: offlineBytes,
    onlineJacketsChecked: selected.length,
    onlineSpotlightsChecked: spotlightIds.length,
    onlineEditorialChecked: Object.keys(onlineEditorial).length,
  }));
} finally {
  server.kill();
  await exited;
}
