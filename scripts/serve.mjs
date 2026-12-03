import { constants } from 'node:fs';
import { lstat, open } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const onlineDir = fileURLToPath(new URL('../dist/online/', import.meta.url));
const assetRoute = /^\/assets\/([a-zA-Z0-9][a-zA-Z0-9_-]*\.[a-f0-9]{12}\.(html|css|js|jpe?g|webp|woff2))$/;
const contentTypes = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  woff2: 'font/woff2',
};
const suffixes = { br: '.br', gzip: '.gz', identity: '' };

function route(url) {
  const path = url.split('?', 1)[0];
  if (path === '/' || path === '/index.html') {
    return { file: join(onlineDir, 'index.html'), ext: 'html', cache: 'no-cache' };
  }
  const match = assetRoute.exec(path);
  if (match) {
    return { file: join(onlineDir, 'assets', match[1]), ext: match[2], cache: 'public, max-age=31536000, immutable' };
  }
}

function acceptedEncodings(header, compressible) {
  if (!header?.trim()) return ['identity'];
  const weights = new Map();
  for (const item of header.toLowerCase().split(',')) {
    const [coding, parameter] = item.trim().split(';').map(value => value.trim());
    const value = parameter?.match(/^q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?|\.\d{1,3})$/);
    const weight = parameter === undefined ? 1 : value ? Number(value[1]) : 0;
    weights.set(coding, Math.max(weight, weights.get(coding) ?? 0));
  }
  const wildcard = weights.get('*');
  const choices = compressible ? ['br', 'gzip', 'identity'] : ['identity'];
  const score = coding => coding === 'identity'
    // Unlisted identity is an acceptable fallback unless the wildcard explicitly excludes it.
    ? weights.get(coding) ?? (wildcard === 0 ? 0 : -1)
    : weights.get(coding) ?? wildcard ?? 0;
  return choices.filter(coding => score(coding) !== 0).sort((a, b) => score(b) - score(a));
}

function unavailable(error) {
  return ['ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code);
}

function matchesEtag(header, tag) {
  return header?.split(',').some(item => {
    const candidate = item.trim();
    return candidate === '*' || candidate.replace(/^W\//, '') === tag.replace(/^W\//, '');
  });
}

async function serve(request, response) {
  const target = route(request.url ?? '');
  if (!target) return response.writeHead(404).end();
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return response.writeHead(405, { Allow: 'GET, HEAD' }).end();
  }

  // A sidecar alone is not a published route. Regular files only, including after a rebuild.
  const info = await lstat(target.file);
  if (!info.isFile()) return response.writeHead(404).end();
  const compressible = ['html', 'css', 'js'].includes(target.ext);
  for (const coding of acceptedEncodings(request.headers['accept-encoding'], compressible)) {
    let handle;
    try {
      handle = await open(target.file + suffixes[coding], constants.O_RDONLY | constants.O_NOFOLLOW);
    } catch (error) {
      if (unavailable(error) && coding !== 'identity') continue;
      throw error;
    }
    try {
      const stat = await handle.stat({ bigint: true });
      if (!stat.isFile()) continue;
      const etag = 'W/"' + stat.size.toString(16) + '-' + stat.mtimeNs.toString(16) + '-' + coding + '"';
      const headers = { 'Content-Type': contentTypes[target.ext], 'Cache-Control': target.cache, ETag: etag, Vary: 'Accept-Encoding' };
      if (coding !== 'identity') headers['Content-Encoding'] = coding;
      if (matchesEtag(request.headers['if-none-match'], etag)) return response.writeHead(304, headers).end();
      headers['Content-Length'] = stat.size.toString();
      response.writeHead(200, headers);
      if (request.method === 'HEAD') return response.end();
      await pipeline(handle.createReadStream(), response);
      return;
    } finally {
      await handle.close();
    }
  }
  response.writeHead(406, { Vary: 'Accept-Encoding' }).end();
}

function option(name, fallback) {
  const index = process.argv.indexOf(name);
  return index < 0 ? fallback : process.argv[index + 1];
}

const port = Number(option('--port', process.env.PORT || 3000));
const server = createServer((request, response) => {
  serve(request, response).catch(error => {
    if (response.headersSent || response.destroyed) return response.destroy();
    response.writeHead(unavailable(error) ? 404 : 500).end();
  });
});
server.listen(port, option('--host', '0.0.0.0'), () => console.log('http://localhost:' + server.address().port));
