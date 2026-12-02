// Test the shipped HTML on a loopback-only ephemeral fixture server, including real SVG geometry and animation frame scheduling.
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {createServer} from 'node:http';import assert from 'node:assert/strict';
const fixture=createServer((req,res)=>{if(req.url!=='/'){res.writeHead(404).end();return;}res.writeHead(200,{'content-type':'text/html;charset=utf-8'});res.end(fs.readFileSync('dist/index.html'));});
await new Promise(resolve=>fixture.listen(0,'127.0.0.1',resolve));
const fixtureUrl='http://127.0.0.1:'+fixture.address().port+'/';
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'lineage-chrome-')),binary=process.env.CHROMIUM||'chromium';
const cp=spawn(binary,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-extensions','--no-first-run','--remote-debugging-pipe','--user-data-dir='+profile],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let serial=0,buffer='',session;const pending=new Map();
cp.stdio[4].on('data',data=>{buffer+=data.toString();let end;while((end=buffer.indexOf('\0'))>=0){const msg=JSON.parse(buffer.slice(0,end));buffer=buffer.slice(end+1);const fn=pending.get(msg.id);if(fn){pending.delete(msg.id);msg.error?fn.reject(Error(JSON.stringify(msg.error))):fn.resolve(msg.result);}}});
cp.on('error',err=>{for(const fn of pending.values())fn.reject(err);});
cp.on('exit',()=>{for(const fn of pending.values())fn.reject(Error('Chromium 提前退出'));});
function send(method,params={},sid){const id=++serial;return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});cp.stdio[3].write(JSON.stringify({id,method,params,sessionId:sid})+'\0');});}
async function js(expression){const v=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true},session);if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description||JSON.stringify(v.exceptionDetails));return v.result.value;}
const timeout=setTimeout(()=>cp.kill('SIGKILL'),22000);
try{
 const {targetId}=await send('Target.createTarget',{url:'about:blank'});({sessionId:session}=await send('Target.attachToTarget',{targetId,flatten:true}));
 await send('Page.navigate',{url:fixtureUrl},session);
 for(let i=0;i<100&&!await js("!!document.querySelector('.mark')");i++)await new Promise(r=>setTimeout(r,30));
 assert.ok(await js("document.querySelectorAll('.mark').length>=100"),'页面未显示完整知识库');
 const outcome=await js(`(async()=>{
   const durations=[];let clipping=0,frames=0,labelCollisions=0,glyphLabelCollisions=0;
   const views=[...document.querySelectorAll('[data-view]')].map(b=>b.dataset.view);
   for(let i=0;i<3;i++)for(const view of views){
     await new Promise(requestAnimationFrame);const t=performance.now();
     document.querySelector('[data-view='+view+']').click();
     const svg=document.querySelector('#plot');svg.getBoundingClientRect();
     const boxes=[],dots=Array.from(svg.querySelectorAll('.mark'),m=>m.transform.baseVal.getItem(0).matrix);
     const intersects=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
     for(const l of svg.querySelectorAll('.nodeLabel')){const b=l.getBBox();for(const other of boxes)if(intersects(b,other))labelCollisions++;boxes.push(b);for(const dot of dots)if(intersects(b,{x:dot.e-6.5,y:dot.f-6.5,width:13,height:13}))glyphLabelCollisions++;if(b.x<0||b.y<0||b.x+b.width>1000.5||b.y+b.height>532.5)clipping++;}
     durations.push(performance.now()-t);await new Promise(requestAnimationFrame);frames++;
   }
   return {clipping,frames,labelCollisions,glyphLabelCollisions,browser_ms:Number(Math.max(...durations).toFixed(2))};
 })()`);
 assert.equal(outcome.clipping,0);assert.equal(outcome.labelCollisions,0);assert.equal(outcome.glyphLabelCollisions,0);
 assert.ok(await js(`(async()=>{const api=load('snapshot'),svg=document.querySelector('#plot'),p=load('theme').themes.paper,source=api.svgSnapshot(svg,p);
 const doc=new DOMParser().parseFromString(source,'image/svg+xml');if(doc.querySelector('parsererror')||source.includes('var(--'))return false;const bitmap=await createImageBitmap(await api.pngSnapshot(source));return bitmap.width===2000&&bitmap.height===1064;})()`),'PNG/SVG 离线解码');
 for(const width of [390,1440]){await send('Emulation.setDeviceMetricsOverride',{width,height:860,deviceScaleFactor:1,mobile:false},session);assert.ok(await js("document.documentElement.scrollWidth<=innerWidth+1"),'页面溢出 '+width);}
 await send('Emulation.clearDeviceMetricsOverride',{},session);

 const acts=await js(`(async()=>{
 function input(id,v,event='change'){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event(event,{bubbles:true}));}
 const take=(test,desc)=>{if(!test)throw Error(desc);};
 document.querySelector('[data-view=quadrant]').click();input('search','Terao','input');take(document.querySelectorAll('.mark').length>0,'罗马音查找');document.querySelector('#clear').click();
 input('hub','hayashi');take(document.querySelectorAll('.mark').length>=2&&document.querySelector('.mark[data-node=miki]'),'林哲司合作网络');document.querySelector('#clear').click();
 document.querySelector('[data-view=matrix]').click();document.querySelector('.mark[data-node=reflections]').dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector('#pinCurrent').click();
 document.querySelector('.mark[data-node=variety]').dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector('#pinCurrent').click();take(document.querySelectorAll('.compareGrid article').length===2&&!!document.querySelector('#pathMode'),'固定与链路');
 const original=getComputedStyle(document.body).backgroundColor;document.dispatchEvent(new KeyboardEvent('keydown',{key:'t',bubbles:true}));take(getComputedStyle(document.body).backgroundColor!==original,'主题快捷键');
 document.querySelector('#notebook').open=true;input('note','浏览器门禁笔记','input');document.querySelector('#saveNote').click();take(JSON.parse(localStorage.getItem('lineage-atlas-patch')).notes.variety==='浏览器门禁笔记','笔记保存');
 input('certainty','debatable');take(location.hash.includes('certainty=debatable'),'筛选链接');document.querySelector('#clear').click();
 take(!!document.querySelector('.evidence article a'),'逐条出处');
 return true;})()`);
 assert.ok(acts);
 const navigation=await js(`(async()=>{
   document.querySelector('[data-view=quadrant]').click();
   document.querySelector('#play').click();await new Promise(r=>setTimeout(r,520));
   const advanced=Number(document.querySelector('#year').value)>1970;document.querySelector('#play').click();
   if(!advanced)throw Error('年份未播放');document.querySelector('#clear').click();
   const m=document.querySelector('.mark[tabindex="0"]');m.focus();m.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
   if(!document.activeElement.classList.contains('mark'))throw Error('箭头选点');
   const z=document.querySelector('[data-zoom=in]');z.click();if(!document.querySelector('#scene').getAttribute('transform').includes('1.25'))throw Error('缩放');document.querySelector('[data-zoom=home]').click();
   const prior=localStorage.getItem('lineage-atlas-patch'),fileInput=document.querySelector('#importPatch'),dt=new DataTransfer();dt.items.add(new File(['{"version":1,"nodes":[],"edges":[],"notes":{"ghost":"invalid"}}'],'invalid.json',{type:'application/json'}));fileInput.files=dt.files;fileInput.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,70));
   if(localStorage.getItem('lineage-atlas-patch')!==prior||!document.querySelector('#noteStatus').textContent.includes('无效'))throw Error('非法补丁改变持久状态');
   return true;
 })()`);assert.ok(navigation);
 await send('Page.reload',{},session);for(let i=0;i<100&&!await js("!!document.querySelector('#pinCurrent')");i++)await new Promise(r=>setTimeout(r,30));
 assert.ok(await js("document.querySelectorAll('.compareGrid article').length===2&&JSON.parse(localStorage.getItem('lineage-atlas-patch')).notes.variety==='浏览器门禁笔记'"),'重载保留对比和笔记');

 // browser assertions
 // Exercise a real drag with pointer capture, then choose two records from the selection.
 await js("document.querySelector('[data-view=quadrant]').click();document.querySelector('#lassoBtn').click();");
 const box=await js("(()=>{const b=document.querySelector('#plot').getBoundingClientRect();return {left:b.left+2,top:b.top+2,right:b.right-2,bottom:Math.min(b.bottom-2,innerHeight-3)};})()");
 assert.ok(box.bottom>box.top);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:box.left,y:box.top,button:'left',buttons:1,clickCount:1},session);
 for(const [x,y] of [[box.right,box.top],[box.right,box.bottom],[box.left,box.bottom],[box.left,box.top]])await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,buttons:1},session);
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:box.left,y:box.top,button:'left',buttons:0,clickCount:1},session);
 assert.ok(await js("document.querySelectorAll('[data-pin]').length>=2"),'真实指针圈选');
 const imported=await js(`(async()=>{
   const patch=JSON.parse(localStorage.getItem('lineage-atlas-patch'));const original=load('data/catalog').nodes.find(n=>n.id==='reflections');patch.nodes=[{...original,x:23}];patch.notes.reflections='已导入的笔记';
   const data=new DataTransfer();data.items.add(new File([JSON.stringify(patch)],'valid.json',{type:'application/json'}));
   const input=document.querySelector('#importPatch');input.files=data.files;input.dispatchEvent(new Event('change'));
   for(let i=0;i<80&&document.querySelector('#noteStatus').textContent!=='补丁已验证并保存';i++)await new Promise(r=>setTimeout(r,10));
   return JSON.parse(localStorage.getItem('lineage-atlas-patch')).nodes[0]?.x===23&&document.querySelector('#noteStatus').textContent==='补丁已验证并保存';
 })()`);assert.ok(imported,'合法补丁导入');
 console.log(JSON.stringify(outcome));
}finally{fixture.close();clearTimeout(timeout);cp.kill();await new Promise(r=>cp.exitCode!==null||cp.signalCode!==null?r():cp.once('exit',r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:40});}
