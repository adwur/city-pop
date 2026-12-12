import test from 'node:test';
import assert from 'node:assert/strict';
import { nodes, edges } from '../src/data/catalog.ts';
import { listenLinks } from '../src/data/listen-links.ts';
import { branches, roles } from '../src/data/model.ts';
import { decodeRoute, defaultRoute, encodeRoute } from '../src/ui/router.ts';

const by = new Map(nodes.map(n => [n.id, n]));
const confidence = ['verified', 'consensus', 'debatable'];

test('样本规模与唯一键', () => {
  assert.equal(by.size, nodes.length);
  assert.ok(nodes.filter(n => n.kind === 'artist').length >= 100);
  assert.ok(nodes.filter(n => n.kind === 'album').length >= 280);
  assert.ok(nodes.filter(n => n.kind === 'genre').length >= 15);
  assert.ok(nodes.length >= 400);
  assert.ok(edges.length >= 700);
});

test('多语名称、范围、出处和判定', () => {
  for (const n of nodes) {
    assert.match(n.id, /^[a-z0-9-]+$/);
    for (const k of ['zh', 'ja', 'en', 'musicology_note']) assert.ok(n[k]?.trim(), n.id + ' ' + k);
    assert.ok(Array.isArray(n.aliases));
    assert.ok(confidence.includes(n.confidence));
    assert.ok(branches.includes(n.branch), n.id);
    assert.match(n.source, /^https?:\/\//);
    assert.ok(Number.isInteger(n.year) && n.year >= 1900 && n.year <= 2025, n.id);
    for (const k of ['x', 'y']) assert.ok(Number.isFinite(n[k]) && Math.abs(n[k]) <= 100, n.id);
  }
});

test('边指向已存在节点，署名及影响年代符合逻辑', () => {
  const touched = new Set();
  const unique = new Set();
  for (const e of edges) {
    const a = by.get(e.from);
    const b = by.get(e.to);
    assert.ok(a && b, e.from + '→' + e.to);
    assert.notEqual(a.id, b.id);
    const key = [e.from, e.to, e.role, e.year].join(':');
    assert.ok(!unique.has(key), key);
    unique.add(key);
    assert.ok(Number.isInteger(e.year) && e.year >= 1900 && e.year <= 2025);
    assert.ok(e.weight > 0 && e.weight <= 1 && e.role in roles);
    assert.ok(confidence.includes(e.confidence) && e.musicology_note.trim().length > 4);
    assert.match(e.source, /^https?:\/\//);
    if (e.role === 'influence' && b.kind === 'album') assert.ok(e.year <= b.year, key);
    if (['artist', 'lyrics', 'composition', 'arrangement', 'production', 'bass', 'guitar', 'drums'].includes(e.role) && b.kind === 'album') {
      assert.equal(e.year, b.year, key);
    }
    touched.add(a.id);
    touched.add(b.id);
  }
  assert.deepEqual(nodes.filter(n => !touched.has(n.id)).map(n => n.id), []);
});

test('每张唱片均有主艺人及双指标，并将缺测与低热度分离', () => {
  for (const n of nodes.filter(n => n.kind === 'album')) {
    assert.ok(edges.some(e => e.to === n.id && e.role === 'artist'), n.id);
    for (const k of ['commercial', 'revival']) {
      assert.ok(['unknown', 'limited', 'medium', 'high', 'exceptional'].includes(n[k]), n.id);
    }
    assert.ok(n.market_note?.trim(), n.id);
  }
});

test('路由散列正确编码、解码并兼容旧链接', () => {
  const s = { ...defaultRoute, page: 'albums', era: 'early80s', sort: 'year-asc', selected: 'for-you', theme: 'slate' };
  assert.deepEqual(decodeRoute(encodeRoute(s)), s);
  assert.equal(decodeRoute('#page=chronicle').page, 'albums');
  assert.equal(decodeRoute('#surface=editions').page, 'editions');
  const oldEdition = decodeRoute('#page=editorial&etab=editions&theme=slate');
  assert.equal(encodeRoute(oldEdition), '#page=editions&theme=slate');
  assert.deepEqual(decodeRoute(encodeRoute(oldEdition)), oldEdition);
});

test('专辑渠道链接均为合法直达页，禁止搜索链接', () => {
  const directPatterns = {
    youtubeMusic: /^https:\/\/music\.youtube\.com\/(?:playlist\?list=OLAK5uy_[A-Za-z0-9_-]+|browse\/MPREb_[A-Za-z0-9_-]+)$/,
    spotify: /^https:\/\/open\.spotify\.com\/album\/[A-Za-z0-9]{22}$/,
    apple: /^https:\/\/music\.apple\.com\/[a-z]{2}\/album\/(?:[^/?#]+\/)?\d+$/,
    discogs: /^https:\/\/www\.discogs\.com\/(?:master|release)\/\d+$/,
  };
  const keys = Object.keys(listenLinks);
  assert.ok(keys.length >= 200, '应覆盖多数已核实专辑渠道链接');
  for (const [id, entry] of Object.entries(listenLinks)) {
    const node = by.get(id);
    assert.equal(node?.kind, 'album', '渠道链接必须指向有效专辑: ' + id);
    let hasAny = false;
    for (const [field, pattern] of Object.entries(directPatterns)) {
      const url = entry[field];
      if (!url) continue;
      hasAny = true;
      assert.match(url, pattern, `${id}.${field} 须为精确直达页: ${url}`);
      assert.doesNotMatch(url, /\/search\b|[?&](?:q|term)=/i, `${id}.${field} 禁止搜索链: ${url}`);
    }
    assert.ok(hasAny || entry.note, `${id} 不应保留空对象`);
  }
});
