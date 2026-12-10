import assert from 'node:assert/strict';
import {readFile, writeFile, access} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const file = new URL('atlas-data.json', import.meta.url);
const args = process.argv.slice(2);
const refresh = args.includes('--refresh');
const repo = args.find(value => value !== '--refresh');
const project = repo ? resolve(repo) : undefined;
assert.ok(!refresh || project, '重新导出需要指定项目根目录');

function pointerSegment(key) {
  return key.replaceAll('~', '~0').replaceAll('/', '~1');
}
function undefinedPaths(value, path = '') {
  if (value === undefined) return [path];
  if (value === null || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, item]) => undefinedPaths(item, path + '/' + pointerSegment(key)));
}
function restoreUndefined(data) {
  for (const path of data.serialization.undefinedPaths) {
    const keys = path.slice(1).split('/').map(key => key.replaceAll('~1','/').replaceAll('~0','~'));
    const parent = keys.slice(0,-1).reduce((obj,key) => obj[key], data);
    const key = keys.at(-1);
    assert.ok(parent && !Object.hasOwn(parent,key), '无效的缺省字段路径 ' + path);
    Object.defineProperty(parent,key,{value:undefined, enumerable:true, configurable:true, writable:true});
  }
  return data;
}
async function sourceData(root) {
  const load = relative => import(pathToFileURL(resolve(root, relative)).href);
  await load('scripts/register.mjs');
  const [{nodes, edges}, {editions}, {evidence}, {listenLinks}, {guides}, vocab, {directory}] = await Promise.all([
    'src/data/catalog.ts','src/data/listening-index.ts','src/data/market-evidence.ts',
    'src/data/listen-links.ts','src/guide.ts','src/data/model.ts','src/directory.ts'
  ].map(load));
  const sources = JSON.parse(await readFile(resolve(root,'ui/album-art/sources.json'),'utf8'));
  const albumArt = Object.fromEntries(Object.entries(sources).map(([id,source]) =>
    [id, {image: 'ui/album-art/' + id + '.jpg', source}]));
  // Keep the original credits intact. Export only the links the application actually offers.
  const lists = [...directory(nodes,'').markup.matchAll(/<ol>([\s\S]*?)<\/ol>/g)];
  assert.equal(lists.length, editions.length);
  const editionLinks = Object.fromEntries(editions.map((edition, index) => {
    const events = nodes.filter(node => node.kind === 'event' && node.source === edition.source);
    assert.equal(events.length,1,'选集对应的事件 ' + edition.catalog);
    const performerIds = [...lists[index][1].matchAll(/<li value="(\d+)">([\s\S]*?)<\/li>/g)].map(([_,number,markup],i) => {
      assert.equal(Number(number),i + 1);
      return [...markup.matchAll(/data-node="([^"]+)"/g)].map(match => match[1]);
    });
    assert.equal(performerIds.length,edition.tracks.length);
    return [edition.catalog, {eventId:events[0].id, performerIds}];
  }));
  const contents = {nodes,edges,editions,editionLinks,audienceEvidence:evidence,listenLinks,albumArt,guides,vocabulary:{...vocab}};
  return {...contents,serialization:{version:1,undefinedPaths:undefinedPaths(contents)}};
}

const current = project ? await sourceData(project) : undefined;
if (refresh) await writeFile(file, JSON.stringify(current,null,2) + '\n','utf8');
const raw = await readFile(file);
const text = new TextDecoder('utf-8',{fatal:true}).decode(raw);
assert.doesNotMatch(text,/data:(?:image|audio|video|font)\/[^,]*;base64/i);
const snapshot = restoreUndefined(JSON.parse(text));
if (current) assert.deepStrictEqual(snapshot,current,'JSON 回读后与应用运行时数据不同');

const {nodes,edges,editions,editionLinks,audienceEvidence,listenLinks={},albumArt,guides,vocabulary} = snapshot;
const byId = new Map(nodes.map(n=>[n.id,n]));
assert.equal(byId.size,nodes.length);
const touched = new Set();
const urls = new Set();
function source(url) {
  assert.ok(['http:','https:'].includes(new URL(url).protocol),url);
  urls.add(url);
}
for(const n of nodes) {
  assert.ok(vocabulary.branches.includes(n.branch));
  assert.ok(n.x>=-100 && n.x<=100 && n.y>=-100 && n.y<=100);
  source(n.source);
  for(const url of [n.market_source,n.commercial_source,n.platform_audience?.source]) if(url) source(url);
}
const edgeKeys = new Set();
for(const e of edges) {
  assert.ok(byId.has(e.from) && byId.has(e.to) && e.from!==e.to);
  assert.ok(e.role in vocabulary.roles && e.weight>0 && e.weight<=1);
  const key=JSON.stringify([e.from,e.to,e.role,e.year]);
  assert.ok(!edgeKeys.has(key),'重复关系 ' + key);
  edgeKeys.add(key);
  touched.add(e.from); touched.add(e.to); source(e.source);
}
assert.equal(touched.size,nodes.length);
const albums = nodes.filter(n=>n.kind==='album');
assert.deepEqual(Object.keys(albumArt).sort(),albums.map(n=>n.id).sort());
for(const [id,cover] of Object.entries(albumArt)) {
  assert.equal(cover.image,'ui/album-art/'+id+'.jpg');
  source(cover.source);
  if(project) await access(resolve(project,cover.image));
}
assert.equal(new Set(editions.map(e=>e.catalog)).size,editions.length);
assert.equal(Object.keys(editionLinks).length,editions.length);
for(const ed of editions) {
  source(ed.source);
  if(ed.trackSource) source(ed.trackSource);
  const {eventId,performerIds} = editionLinks[ed.catalog];
  const event = byId.get(eventId);
  assert.equal(event.kind,'event');
  assert.equal(event.source,ed.source);
  assert.equal(performerIds.length,ed.tracks.length);
  for(const [i,pair] of ed.tracks.entries()) {
    assert.equal(pair.length,2);
    assert.ok(pair.every(v=>typeof v==='string' && v.trim()));
    for(const id of performerIds[i]) assert.equal(byId.get(id)?.kind,'artist');
  }
}
for(const guide of Object.values(guides)) {
  assert.ok(guide.ids.includes(guide.selected));
  assert.ok(guide.ids.every(id=>byId.has(id)));
}
assert.deepEqual(audienceEvidence.map(e=>e.id).sort(),albums.filter(n=>n.platform_audience).map(n=>n.id).sort());
for(const e of audienceEvidence) assert.deepEqual(e.platform_audience, byId.get(e.id).platform_audience);
const directPatterns = {
  youtubeMusic: /^https:\/\/music\.youtube\.com\/(?:playlist\?list=OLAK5uy_[A-Za-z0-9_-]+|browse\/MPREb_[A-Za-z0-9_-]+)$/,
  spotify: /^https:\/\/open\.spotify\.com\/album\/[A-Za-z0-9]{22}$/,
  apple: /^https:\/\/music\.apple\.com\/[a-z]{2}\/album\/(?:[^/?#]+\/)?\d+$/,
  discogs: /^https:\/\/www\.discogs\.com\/(?:master|release)\/\d+$/,
};
let listenLinkCount = 0;
for(const [id, entry] of Object.entries(listenLinks)) {
  assert.equal(byId.get(id)?.kind, 'album', '渠道链接指向非专辑节点 ' + id);
  for(const [k, re] of Object.entries(directPatterns)) {
    const u = entry[k];
    if(!u) continue;
    assert.match(u, re, `${id}.${k} 须为精确直达页: ${u}`);
    assert.doesNotMatch(u, /\/search\b|[?&](?:q|term)=/i, `${id}.${k} 禁止搜索链: ${u}`);
    source(u);
    listenLinkCount++;
  }
}
const kinds = Object.fromEntries(['artist','album','genre','event'].map(k=>[k,nodes.filter(n=>n.kind===k).length]));
console.log(JSON.stringify({nodes:nodes.length,kinds,edges:edges.length,editions:editions.length,
  trackEntries:editions.reduce((sum,ed)=>sum+ed.tracks.length,0),tracksWithArtistLinks:Object.values(editionLinks).flatMap(e=>e.performerIds).filter(ids=>ids.length).length,
  audienceObservations:audienceEvidence.length,listenLinkAlbums:Object.keys(listenLinks).length,listenLinkCount,covers:Object.keys(albumArt).length,guides:Object.keys(guides).length,
  distinctSourceURLs:urls.size,explicitUndefined:snapshot.serialization.undefinedPaths.length,sourceDeepEqual:current ? true : null,
  coverFilesChecked:project?Object.keys(albumArt).length:0},null,2));
