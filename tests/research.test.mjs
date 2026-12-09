import test from 'node:test';
import assert from 'node:assert/strict';
import { nodes, edges } from '../src/data/catalog.ts';
import { editions } from '../src/data/listening-index.ts';
import { directory, trackCount } from '../src/directory.ts';
import { hubEdges, neighbors, shortest } from '../src/network.ts';
import { listeningTrails } from '../src/trails.ts';
import { missingMarketNote } from '../src/data/model.ts';

const db = new Map(nodes.map(n => [n.id, n]));

test('十个指定版本保留完整曲序、共同署名与不同厂牌标注顺序', () => {
  assert.deepEqual(editions.map(v => v.tracks.length), [16, 16, 16, 17, 17, 16, 14, 12, 10, 9]);
  assert.equal(directory(nodes, '').matches, trackCount);
  for (const edition of editions) {
    assert.match(edition.source, /^https:\/\//);
    assert.equal(directory(nodes, edition.catalog).matches, edition.tracks.length);
    assert.ok(edition.tracks.every(([a, b]) => a.trim() && b.trim()));
  }
  assert.deepEqual(editions[0].tracks[7], ['Akira Inoue, Hiroshi Sato, Masataka Matsutoya', 'Sun Bathing']);
  assert.deepEqual(editions[2].tracks[0], ['Naomi Akimoto', 'Bewitched (Are You Leaving Soon)']);
  assert.equal(directory(nodes, 'Blind Curve').matches, 1);
  assert.match(directory(nodes, 'Blind Curve').markup, /value="7"/);
  assert.equal(directory(nodes, 'xy-no-such-record').matches, 0);
  assert.doesNotMatch(directory(nodes, '冬来たりなば').markup, /data-node="kirinji"/);
  assert.match(directory(nodes, 'Hiroshi Satoh').markup, /data-node="hiroshi-sato"/);
});

test('专题文章收录零重复唱片且全部指向有效专辑', () => {
  const seen = new Set();
  assert.equal(listeningTrails.length, 7);
  for (const trail of listeningTrails) {
    for (const stop of trail.stops) {
      const album = db.get(stop.id);
      assert.equal(album?.kind, 'album', '无效专题唱片 ' + stop.id);
      assert.ok(!seen.has(stop.id), '跨专题重复唱片 ' + stop.id);
      seen.add(stop.id);
    }
  }
  assert.equal(seen.size, 45);
});

test('专辑回流量级保持缺证分离，并保留整碟再发现依据与平台观察', () => {
  assert.ok(nodes.filter(n => n.kind === 'album').every(n => n.revival === 'unknown'));
  assert.equal(db.get('hosono-house').revival_basis, 'tribute');
  assert.equal(db.get('ocean-side').revival_basis, 'reissue');
  const generic = nodes.filter(n => n.kind === 'album' && n.market_note === missingMarketNote);
  assert.ok(generic.some(album => album.platform_audience));
  for (const album of generic) {
    if (album.platform_audience) {
      assert.match(album.platform_audience.observed_on, /^\d{4}-\d{2}-\d{2}$/);
      assert.match(album.platform_audience.source, /^https?:\/\//);
    }
  }
});

test('事件有出处、日期和关系，且听感坐标占位为零', () => {
  const events = nodes.filter(n => n.kind === 'event');
  assert.ok(events.length >= 20);
  for (const e of events) {
    assert.equal(e.x, 0);
    assert.equal(e.y, 0);
    assert.ok(edges.some(link => link.from === e.id || link.to === e.id));
  }
});

test('不同曲目的录音署名、作品首发年份与传播对象保持各自粒度', () => {
  const bass = edges.find(e => e.from === 'hosono' && e.to === 'sunshower' && e.role === 'bass');
  assert.ok(bass?.musicology_note.includes('都会'));
  assert.equal(bass.source, 'https://onukitaeko.jp/project/sunshower/');
  assert.equal(db.get('niagara-calendar-78').year, 1977);
  assert.equal(edges.find(e => e.to === 'xin-ai-1987' && e.role === 'adaptation')?.from, 'variety');
  for (const e of edges.filter(e => ['curation', 'inclusion', 'adaptation'].includes(e.role) && db.get(e.to).kind === 'event')) {
    assert.equal(e.year, db.get(e.to).year);
    assert.ok(db.get(e.from).year <= e.year);
  }
});

test('谱系图算法支持枢纽署名查询、邻域遍历与最短关联链', () => {
  assert.ok(hubEdges(edges, 'hayashi').length >= 3);
  const allowed = new Set(nodes.map(n => n.id));
  const hop1 = neighbors('for-you', edges, 1, allowed);
  assert.ok(hop1.has('tatsuro'));
  const chain = shortest('for-you', 'variety', edges, false);
  assert.ok(chain && chain.length >= 1);
});
