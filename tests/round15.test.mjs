import test from 'node:test';import assert from 'node:assert/strict';
import {nodes} from '../src/data/catalog.ts';import {createIndex,query} from '../src/engine.ts';import {decode,encode,initial} from '../src/state.ts';test('四视图共享证据与分支筛选并能复建链接',()=>{const f={...initial,certainty:'debatable',year:2025};const result=query(createIndex(nodes),f);assert.ok(result.length>=3&&result.every(n=>n.confidence==='debatable'));for(const view of ['graph','quadrant','matrix','timeline'])assert.equal(decode(encode({...f,view})).certainty,'debatable');});
import {records,recordEdges} from '../src/data/records.ts';import {evidence} from '../src/data/market-evidence.ts';test('Last.fm 累计听众只进入带日期的平台观察字段',()=>{
 assert.ok(evidence.length>=30);
 for(const sample of evidence){
   assert.match(sample.platform_audience.observed_on,/^\d{4}-\d{2}-\d{2}$/);
   assert.match(sample.platform_audience.source,/^https:\/\/www\.last\.fm\/music\//);
   assert.equal(Object.hasOwn(sample,'revival'),false);
   assert.deepEqual(records.find(n=>n.id===sample.id)?.platform_audience,sample.platform_audience);
 }
 assert.ok(recordEdges.some(e=>e.from==='ito-koki'&&e.to==='variety'&&e.role==='bass'));
});
