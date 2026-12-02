import test from 'node:test';
import assert from 'node:assert/strict';
import {nodes, edges} from '../src/data/catalog.ts';
import {guides} from '../src/guide.ts';
import {decode, encode, initial, views} from '../src/state.ts';

const catalog = new Map(nodes.map(node => [node.id, node]));

test('各入门问题都是可读的小样本，案例与资料库同源', () => {
  assert.equal(guides.quadrant.ids.length, 6);
  assert.ok(guides.quadrant.ids.every(id => catalog.get(id)?.kind === 'album'));
  for (const view of Object.keys(views)) {
    const guide = guides[view];
    assert.ok(guide.title.trim() && guide.reading.trim());
    assert.ok(guide.ids.length >= 2 && guide.ids.length <= 10);
    assert.ok(guide.ids.includes(guide.selected));
    assert.equal(new Set(guide.ids).size, guide.ids.length);
    assert.ok(guide.ids.every(id => catalog.has(id)), view);
  }
  for (const id of guides.graph.ids) {
    assert.ok(edges.some(edge =>
      (edge.from === id && guides.graph.ids.includes(edge.to)) ||
      (edge.to === id && guides.graph.ids.includes(edge.from))), '幕后案例存在孤点 ' + id);
  }
  assert.ok(guides.matrix.ids.every(id => catalog.get(id)?.kind === 'album'));
});

test('旧链接保持完整研究模式，新的精选与全图链接可以直接重开', () => {
  const legacy = decode('#view=graph&selected=hayashi&year=1984');
  assert.equal(legacy.scope, 'all');
  assert.equal(legacy.selected, 'hayashi');
  assert.equal(legacy.year, 1984);
  assert.equal(decode('').scope, 'guide');
  for (const view of Object.keys(views)) {
    for (const scope of ['guide','all']) {
      const state = {...initial, scope, view, selected:guides[view].selected, theme:'slate'};
      assert.deepEqual(decode(encode(state)), state);
    }
  }
});
