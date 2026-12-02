import assert from 'node:assert/strict';
import {nodes,edges} from '../src/data/catalog.ts';
import {layout,labels,width,height} from '../src/engine.ts';
import {marketGroups} from '../src/market.ts';
import {chart} from '../src/chart.ts';import {views,initial} from '../src/state.ts';
const db=new Map(nodes.map(n=>[n.id,n]));
let elapsed=0,render=0,overlaps=0,clipped=0,labelCount=0;
for(const view of Object.keys(views)){
 const start=performance.now(),s={...initial,view};
 const {points,svg}=chart(nodes,edges,s,db);const t=performance.now()-start;render=Math.max(render,t);
 assert.equal(points.length,view==='matrix'?nodes.filter(n=>n.kind==='album').length-marketGroups(nodes).unplotted.length:view==='quadrant'?nodes.filter(n=>n.kind!=='event').length:nodes.length);assert.ok(svg.includes('data-node'));
 const second=chart(nodes,edges,s,db);assert.deepEqual(second.points,points);
 for(let i=0;i<points.length;i++)for(let j=0;j<i;j++)if(Math.hypot(points[i].x-points[j].x,points[i].y-points[j].y)<14)overlaps++;
 const ls=labels(points,db,s.selected);labelCount+=ls.length;
 for(let i=0;i<ls.length;i++){const l=ls[i];if(l.x<0||l.y<0||l.x+l.w>width||l.y+l.h>height)clipped++;
 for(let j=0;j<i;j++){const b=ls[j];assert.ok(!(l.x<b.x+b.w&&l.x+l.w>b.x&&l.y<b.y+b.h&&l.y+l.h>b.y));}}
}
const diagnostic={steps:0,residual:0,settled:false};const times=[];for(let k=0;k<5;k++){const t=performance.now();layout(nodes,edges,'graph',diagnostic);times.push(performance.now()-t);}times.sort((a,b)=>a-b);elapsed=times[2];
assert.ok(diagnostic.settled&&diagnostic.residual<.12);assert.equal(overlaps,0);assert.equal(clipped,0);assert.ok(labelCount>=20);
console.log(JSON.stringify({layout_ms:+elapsed.toFixed(2),render_ms:+render.toFixed(2),overlaps,clipped,labelCount,settling_steps:diagnostic.steps,residual_px:+diagnostic.residual.toFixed(4)}));
