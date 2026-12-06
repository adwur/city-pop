import test from 'node:test';
import assert from 'node:assert/strict';
import {nodes, edges} from '../src/data/catalog.ts';
import {editions} from '../src/data/listening-index.ts';
import {directory, trackCount} from '../src/directory.ts';
import {matrix,marketGroups} from '../src/market.ts';
import {card, tabPanelContent} from '../src/detail.ts';
import {missingMarketNote} from '../src/data/model.ts';
import {html} from '../src/chart.ts';
import {trajectory} from '../src/trajectory.ts';
const db=new Map(nodes.map(n=>[n.id,n]));

test('十个指定版本保留完整曲序、共同署名与不同厂牌标注顺序',()=>{
  assert.deepEqual(editions.map(v=>v.tracks.length),[16,16,16,17,17,16,14,12,10,9]);
  assert.equal(directory(nodes,'').matches,trackCount);
  for(const edition of editions) {
    assert.match(edition.source,/^https:\/\//);
    assert.equal(directory(nodes,edition.catalog).matches,edition.tracks.length);
    assert.ok(edition.tracks.every(([a,b])=>a.trim()&&b.trim()));
  }
  assert.deepEqual(editions[0].tracks[7],['Akira Inoue, Hiroshi Sato, Masataka Matsutoya','Sun Bathing']);
  assert.deepEqual(editions[2].tracks[0],['Naomi Akimoto','Bewitched (Are You Leaving Soon)']);
  assert.equal(directory(nodes,'Blind Curve').matches,1);
  assert.match(directory(nodes,'Blind Curve').markup,/value="7"/);
  assert.equal(directory(nodes,'xy-no-such-record').matches,0);
  assert.doesNotMatch(directory(nodes,'冬来たりなば').markup,/data-node="kirinji"/);
  assert.match(directory(nodes,'Hiroshi Satoh').markup,/data-node="hiroshi-sato"/);
});

test('市场矩阵完整保留缺证数据，避免新增唱片溢出有意义的档位',()=>{
  const sample=db.get('reflections');
  const many=Array.from({length:95},(_,i)=>({...sample,id:'sample-'+i,commercial:'high',revival:'medium',revival_basis:'collecting'}));
  const plotted=matrix(many), rest=marketGroups(many).unplotted;
  assert.equal(plotted.length+rest.length,many.length);
  assert.ok(plotted.every(p=>Math.abs(p.x-689)<81 && Math.abs(p.y-269)<41));
  assert.ok(nodes.filter(n=>n.kind==='album').every(n=>n.revival==='unknown'));
  assert.equal(db.get('hosono-house').revival_basis,'tribute');
  assert.equal(db.get('ocean-side').revival_basis,'reissue');
});

test('缺测状态只显示一次，额外的平台资料按专辑保留',()=>{
  const generic=nodes.filter(n=>n.kind==='album' && n.market_note===missingMarketNote);
  assert.ok(generic.some(album=>album.platform_audience));
  for (const album of generic) {
    const {content}=tabPanelContent(album,edges,db,'market');
    assert.ok(!content.includes(html(missingMarketNote)),album.id);
    assert.ok(content.includes(html(album.source)),album.id);
    if (album.platform_audience) {
      assert.ok(content.includes(html(album.platform_audience.observed_on)),album.id);
      assert.ok(content.includes(html(album.platform_audience.source)),album.id);
    }
  }
});

test('事件有出处、日期和关系，不能贡献听感坐标',()=>{
  const events=nodes.filter(n=>n.kind==='event');
  assert.ok(events.length>0);
  for (const e of events) {
    assert.equal(e.x,0); assert.equal(e.y,0);
    const view=card(e,edges,db);
    assert.ok(view.includes(String(e.year)) && view.includes(html(e.musicology_note)));
    assert.ok(view.includes('data-tab="sources"') && !view.includes('data-tab="market"') && !view.includes('record-scale'));
    assert.ok(edges.some(link=>link.from===e.id||link.to===e.id));
  }
  assert.deepEqual(trajectory(nodes,2025),trajectory(nodes.filter(n=>n.kind!=='event'),2025));
});

test('不同曲目的录音署名、作品首发年份与传播对象保持各自粒度',()=>{
  const bass=edges.find(e=>e.from==='hosono'&&e.to==='sunshower'&&e.role==='bass');
  assert.ok(bass?.musicology_note.includes('都会'));
  assert.equal(bass.source,'https://onukitaeko.jp/project/sunshower/');
  assert.equal(db.get('niagara-calendar-78').year,1977);
  assert.equal(edges.find(e=>e.to==='xin-ai-1987'&&e.role==='adaptation')?.from,'variety');
  for(const e of edges.filter(e=>['curation','inclusion','adaptation'].includes(e.role)&&db.get(e.to).kind==='event')) {
    assert.equal(e.year,db.get(e.to).year);
    assert.ok(db.get(e.from).year<=e.year);
  }
});
