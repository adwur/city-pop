import assert from 'node:assert/strict';import {nodes} from '../src/data/catalog.ts';import {branches} from '../src/data/model.ts';import {createIndex,query} from '../src/engine.ts';
const index=createIndex(nodes),base={year:2025,kind:'',branch:'',query:''};
const fixed=['寺尾聪','Terao','Reflections','日间派','Surf Rock','涩谷系'];
for(const q of fixed)assert.ok(query(index,{...base,query:q}).length,q);
const durations=[];
for(let i=0;i<560;i++){const n=nodes[i%nodes.length],q=[...fixed,n.zh,n.ja,n.en.slice(0,4),n.aliases[0]??n.en,''][i%11];const f={certainty:i%7===0?'debatable':'',query:q,year:i%3===0?1970+i%56:2025,branch:i%4===0?branches[i%branches.length]:'',kind:i%5===0?n.kind:''};
const start=performance.now(),res=query(index,f);if(i>=60)durations.push(performance.now()-start);assert.ok(res.every(n=>(!f.certainty||n.confidence===f.certainty)&&n.year<=f.year&&(!f.kind||n.kind===f.kind)&&(!f.branch||f.branch===n.branch)));}
durations.sort((a,b)=>a-b);const p99=durations[Math.ceil(durations.length*.99)-1];assert.ok(p99<5,'P99 '+p99);console.log(JSON.stringify({p99_ms:+p99.toFixed(4),queries:durations.length}));
