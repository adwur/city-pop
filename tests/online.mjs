import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';

function albumArt(html) {
  const match = html.match(/<script\b[^>]*\bid=["']albumArt["'][^>]*>([\s\S]*?)<\/script>/i);
  assert.ok(match, '构建必须包含唱片封面索引');
  return JSON.parse(match[1]);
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

  const sets = [...html.matchAll(/\bsrcset=["']([^"']+)["']/gi)].map(match =>
    match[1].split(',').map(item => item.trim().split(/\s+/)[0]).filter(url => /\.webp(?:\?|$)/i.test(url)));
  const photos = sets.filter(variants => new Set(variants).size > 1);
  assert.ok(photos.length >= 2, '海岸和夜景照片均应有响应式 WebP 图像');
  for (const variants of photos) {
    for (const path of new Set([variants[0], variants.at(-1)])) {
      const url = new URL(path, base);
      assert.equal(url.origin, base.origin);
      const photo = await fetch(url);
      assert.equal(photo.status, 200);
      assert.match(photo.headers.get('content-type') ?? '', /image\/webp/);
      const bytes = Buffer.from(await photo.arrayBuffer());
      assert.ok(bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
        path + ' 应返回 WebP 图像');
    }
  }
  assert.equal((await fetch(new URL('/package.json', base))).status, 404, '预览只提供发布文件');
  console.log(JSON.stringify({ onlineHtmlBytes: onlineBytes, offlineHtmlBytes: offlineBytes, onlineJacketsChecked: selected.length }));
} finally {
  server.kill();
  await exited;
}
