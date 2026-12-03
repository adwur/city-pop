// Test the shipped HTML on a loopback-only ephemeral fixture server, including real SVG geometry and animation frame scheduling.
import {createHash} from 'node:crypto';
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
async function waitFor(expression, message) {
  for (let i = 0; i < 120; i++) {
    if (await js(expression)) return;
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  assert.fail(message);
}
async function clickVisible(selector) {
  const position = await js(`(() => {
    const target = document.querySelector(${JSON.stringify(selector)});
    if (!target || !target.checkVisibility()) throw Error('控件不可见 ' + ${JSON.stringify(selector)});
    target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    const box = target.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    if (!target.contains(document.elementFromPoint(x,y))) throw Error('控件被遮挡 ' + ${JSON.stringify(selector)});
    return {x,y};
  })()`);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',...position,button:'left',buttons:1,clickCount:1},session);
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',...position,button:'left',buttons:0,clickCount:1},session);
}
async function typeSearch(selector, term) {
  await clickVisible(selector);
  await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'a',code:'KeyA',windowsVirtualKeyCode:65,modifiers:2},session);
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA',windowsVirtualKeyCode:65,modifiers:2},session);
  await send('Input.insertText',{text:term},session);
}
// Start with the night photograph so opening the coastal one must change the selected record.
const featuredScenes = [
  {id:'reflections',label:'夜色',photo:'tokyo-night.jpg',description:/夜|暮|灯光|车灯|灯轨|霓虹/,title:'Reflections',artist:'寺尾聪'},
  {id:'for-you',label:'海岸',photo:'daylight-coast.jpg',description:/海|岸|沙滩|波浪/,title:'For You',artist:'山下达郎'}
];
async function checkSceneAssets() {
  const embedded=await js(`(async()=>{
    const images=[...document.querySelectorAll('.cover button[data-feature] img')];
    await Promise.all(images.map(image=>image.decode()));
    return images.map(image=>({id:image.closest('[data-feature]').dataset.feature,alt:image.alt,
      src:image.currentSrc,decoded:image.complete && image.naturalWidth>0 && image.naturalHeight>0}));
  })()`);
  assert.equal(embedded.length,featuredScenes.length,'首页提供两个摄影入口');
  for(const {id,label,photo,description} of featuredScenes) {
    const scene=embedded.find(image=>image.id===id);
    assert.ok(scene?.decoded && scene.alt.trim().length>label.length && description.test(scene.alt),'替代文字应描述实际拍摄的场景 '+label);
    assert.ok(scene.src.startsWith('data:image/jpeg;base64,'),'景观照片应内嵌以便离线打开 '+label);
    const bytes=Buffer.from(scene.src.slice(scene.src.indexOf(',')+1),'base64');
    assert.ok(bytes.equals(fs.readFileSync('ui/'+photo)),'唱片入口应使用对应的摄影源文件 '+label);
  }
}
async function checkArtworkCatalog() {
  const result=await js(`(async()=>{
    const albums=load('data/catalog').nodes.filter(node=>node.kind==='album').map(node=>node.id).sort();
    const manifest=JSON.parse(document.getElementById('albumArt').textContent);
    const failures=[],digests={};
    for(let start=0;start<albums.length;start+=8) {
      await Promise.all(albums.slice(start,start+8).map(async id=>{
        const art=manifest[id];
        if(!art?.image.startsWith('data:image/jpeg;base64,') || !/^https?:/.test(art.source)) {
          failures.push(id);return;
        }
        const img=new Image();img.src=art.image;
        try {
          await img.decode();
          if(!img.naturalWidth || !img.naturalHeight) failures.push(id);
          const bytes=await (await fetch(art.image)).arrayBuffer();
          const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
          digests[id]=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
        }
        catch { failures.push(id); }
      }));
    }
    return {albums,keys:Object.keys(manifest).sort(),failures,digests,
      sources:Object.fromEntries(Object.entries(manifest).map(([id,art])=>[id,art.source]))};
  })()`);
  assert.deepEqual(result.keys,result.albums,'离线封面目录须覆盖每张正式唱片');
  assert.deepEqual(result.failures,[],'所有正式唱片须有可离线解码的 JPEG 与可核对的出处');
  assert.deepEqual(result.sources,JSON.parse(fs.readFileSync('ui/album-art/sources.json','utf8')),'打包后的封面与来源按唱片 ID 对应');
  for(const id of result.albums) {
    const bytes=fs.readFileSync('ui/album-art/'+id+'.jpg');
    assert.equal(result.digests[id],createHash('sha256').update(bytes).digest('hex'),'档案应内嵌它自己的 JPEG '+id);
  }
}
async function checkRecordJacket(id,selector='#detail') {
  const valid=await js(`(async()=>{
    const file=document.querySelector(${JSON.stringify(selector)});
    const images=[...file.querySelectorAll('img.record-cover')];
    if(images.length!==1 || !images[0].checkVisibility()) return false;
    const image=images[0], id=${JSON.stringify(id)};
    const node=load('data/catalog').nodes.find(n=>n.id===id);
    const manifest=JSON.parse(document.getElementById('albumArt').textContent);
    await image.decode();
    const alt=image.alt.normalize('NFKC').toLowerCase();
    return image.naturalWidth>0 && image.naturalHeight>0 && image.currentSrc===manifest[id].image &&
      [node.ja,node.en].some(name=>alt.includes(name.normalize('NFKC').toLowerCase()));
  })()`);
  assert.ok(valid,'档案应显示对应专辑的可读封面 '+id+' '+selector);
}
async function checkSceneLinks(width) {
  const aligned=await js(`(() => {
    const left=document.querySelector('.cover button[data-feature="for-you"]').getBoundingClientRect();
    const right=document.querySelector('.cover button[data-feature="reflections"]').getBoundingClientRect();
    return left.width>0 && right.width>0 && left.left>=0 && right.left>=left.right-1 &&
      right.right<=document.documentElement.clientWidth+1 && Math.abs(left.top-right.top)<=1;
  })()`);
  assert.ok(aligned,'海岸和夜色应在同一行按从左到右的顺序展示 '+width);
  for (const {id,label,title,artist} of featuredScenes) {
    const selector='.cover [data-feature="'+id+'"]';
    const readable=await js(`(()=>{
      const entry=document.querySelector(${JSON.stringify(selector)});
      entry.scrollIntoView({block:'center',behavior:'instant'});
      const image=entry.querySelector('img');
      const visibleText=[...entry.querySelectorAll('*')].filter(el=>{
        const r=el.getBoundingClientRect();
        return !el.children.length && r.width>1 && r.height>1 &&
          el.checkVisibility({opacityProperty:true,visibilityProperty:true});
      }).map(el=>el.textContent).join(' ').toLowerCase();
      const accessibleName=entry.getAttribute('aria-label') ||
        (entry.getAttribute('aria-labelledby')||'').split(' ').map(id=>document.getElementById(id)?.textContent??'').join(' ');
      if(!accessibleName.toLowerCase().includes(${JSON.stringify(title.toLowerCase())}) ||
         visibleText.includes(${JSON.stringify(title.toLowerCase())}) || visibleText.includes(${JSON.stringify(artist)}) ||
         /198[12]/.test(visibleText)) return false;
      const arrow=entry.querySelector('.sleeve-arrow,svg[aria-hidden=true]');
      if(!arrow?.checkVisibility({visibilityProperty:true,opacityProperty:true})) return false;
      const surface=image.getBoundingClientRect(), icon=arrow.getBoundingClientRect();
      if(!icon.width || !icon.height || icon.left<surface.left-1 || icon.right>surface.right+1 ||
         icon.top<surface.top-1 || icon.bottom>surface.bottom+1) return false;
      const heading=[...entry.querySelectorAll('*')].find(el=>!el.children.length && el.textContent.trim()===${JSON.stringify(label)});
      if(!heading?.checkVisibility({visibilityProperty:true,opacityProperty:true})) return false;
      const letters=new Range();letters.selectNodeContents(heading);
      const text=letters.getBoundingClientRect();
      return text.width>0 && text.height>0 && [image,entry].every(el=>{
        const r=el.getBoundingClientRect();
        return text.left>=r.left-1 && text.right<=r.right+1 && text.top>=r.top-1 && text.bottom<=r.bottom+1;
      });
    })()`);
    assert.ok(readable,'摄影入口应显示场景标题和箭头，屏幕阅读名称应包含唱片名 '+label+' '+width);
    await clickVisible(selector);
    const detail=await js(`(() => {
      const card=document.querySelector('#detail');
      return {title:card.querySelector('.record-header h3').textContent,
        artist:card.querySelector('.record-byline [data-node]').textContent,
        focused:document.activeElement===card,scope:document.querySelector('#scopeGuide').getAttribute('aria-pressed')};
    })()`);
    assert.deepEqual(detail,{title,artist,focused:true,scope:'true'},'景观入口应打开对应唱片的精选档案 '+title);
    await checkRecordJacket(id);
  }
}
async function readerLayout() {
  return js(`(() => {
    const box = selector => {
      const target=document.querySelector(selector);
      if(!target || !target.checkVisibility()) return null;
      const r=target.getBoundingClientRect();
      return {left:r.left,top:r.top+scrollY,width:r.width,height:r.height,bottom:r.bottom+scrollY};
    };
    return {workspace:box('.workspace'),graph:box('.canvasCard'),overview:box('#detail'),
      desk:box('#comparisonDesk'),first:box('.compareGrid > article:first-child'),second:box('.compareGrid > article:nth-child(2)'),
      fitsWidth:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1};
  })()`);
}
function sameGeometry(a,b,reason) {
  for(const key of ['left','top','width','height']) assert.ok(Math.abs(a[key]-b[key])<=1,reason+' · '+key);
}
async function closeReader(selector, useEscape=false) {
  if(useEscape) {
    await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27},session);
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27},session);
  } else {
    await clickVisible('#readerClose');
  }
  await waitFor("!document.getElementById('recordReader').open && document.activeElement===document.querySelector("+JSON.stringify(selector)+")",'关闭阅读器后应还焦至 '+selector);
}
async function checkReaderLayout(width) {
  await send('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:900,deviceScaleFactor:1,mobile:false},session);
  await js("location.hash='scope=all&view=quadrant&selected=tatsuro'");
  await waitFor("document.querySelector('#detail [data-reader=relations][data-record=tatsuro]') && !document.querySelector('.compareGrid > article')",'应载入山下达郎档案并清空比较');
  const before=await readerLayout();
  const trigger='#detail [data-reader=relations][data-record=tatsuro]';
  await clickVisible(trigger);
  await waitFor("document.querySelector('dialog#recordReader:modal .record-relations li:last-child')",'署名阅读器应独立打开');
  const after=await readerLayout();
  sameGeometry(before.graph,after.graph,'打开长署名列表不应移动图表 '+width);
  sameGeometry(before.overview,after.overview,'署名不能撑长右侧档案 '+width);
  assert.ok(after.fitsWidth,'阅读器打开时页面横向溢出 '+width);
  assert.ok(await js(`(() => {
    const dialog=document.querySelector('#recordReader');
    const entries=[...dialog.querySelectorAll('.record-relations li')];
    const evidence=entries.at(-1)?.querySelector('.record-sources a');
    if(entries.length<25 || !entries.every(row=>/^https?:/.test(row.querySelector('.record-sources a')?.href??'')) || !evidence) return false;
    evidence.scrollIntoView({block:'center',behavior:'instant'});
    const r=evidence.getBoundingClientRect(),d=dialog.getBoundingClientRect();
    return r.top>=Math.max(0,d.top) && r.bottom<=Math.min(innerHeight,d.bottom)
      && evidence.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  })()`),'长署名列表应可滚到末条并访问每条出处 '+width);
  await clickVisible('#recordReader [data-section=sources]');
  assert.ok(await js("document.querySelector('#recordReader [data-section=sources]').getAttribute('aria-pressed')==='true' && document.querySelector('#recordReader .reader-content a').checkVisibility()"),'阅读器可直接切换到资料出处 '+width);
  await closeReader(trigger,true);
  await clickVisible('#pinCurrent');
  sameGeometry(before.graph,(await readerLayout()).graph,'固定第一项不应挤占地图 '+width);
  await typeSearch('#search','林哲司');
  await clickVisible('#searchMatches [data-hit=hayashi]');
  const beforeSecondPin=await readerLayout();
  await clickVisible('#pinCurrent');
  const paired=await readerLayout();
  assert.ok(paired.desk && paired.first && paired.second,'应显示两个固定对象 '+width);
  assert.ok(paired.desk.top>=paired.workspace.bottom-1 && Math.abs(paired.desk.width-paired.workspace.width)<=2,'比较台应位于图谱下方并使用整行 '+width);
  sameGeometry(beforeSecondPin.graph,paired.graph,'固定第二项不应挤占地图 '+width);
  assert.ok(paired.fitsWidth,'比较台横向溢出 '+width);
  if(width===390) {
    assert.ok(paired.second.top>=paired.first.bottom-1 && paired.first.width>paired.desk.width*.8,'手机应以单栏阅读完整比较档案');
  } else {
    assert.ok(paired.second.left>=paired.first.left+paired.first.width-1 && Math.abs(paired.second.top-paired.first.top)<=1,'桌面比较应并排显示两张卡 '+width);
    assert.ok(paired.overview.bottom-paired.graph.bottom<180,'概要区造成大段未利用的图侧空白 '+width);
  }
  const secondReader='#comparisonDesk [data-record=hayashi][data-reader=relations]';
  await clickVisible(secondReader);
  await waitFor("document.querySelectorAll('#recordReader:modal .record-relations li').length>=10",'比较表第二人应能读到自己的署名');
  const pairDialog=await readerLayout();
  sameGeometry(paired.graph,pairDialog.graph,'展开比较中的第二份档案应保持图表位置 '+width);
  sameGeometry(paired.desk,pairDialog.desk,'展开署名不应撑高比较台 '+width);
  await closeReader(secondReader);
}
const timeout=setTimeout(()=>cp.kill('SIGKILL'),40000);
try{
 const {targetId}=await send('Target.createTarget',{url:'about:blank'});({sessionId:session}=await send('Target.attachToTarget',{targetId,flatten:true}));
 await send('Page.navigate',{url:fixtureUrl},session);
 for(let i=0;i<100&&!await js("!!document.querySelector('.mark')");i++)await new Promise(r=>setTimeout(r,30));
 await waitFor("document.querySelectorAll('.mark').length===6",'初次访问应展示 6 张精选唱片');
 assert.ok(await js("/for you/i.test(document.querySelector('#detail').textContent)"),'初选 For You 研究卡');
 assert.ok(await js("['filtersPanel','toolsPanel'].every(id=>!document.getElementById(id).open)"),'研究工具默认收起');
 await checkSceneAssets();
 await checkArtworkCatalog();
 await checkRecordJacket('for-you');
 for(const width of [1440,1024,390,320]) {
   await send('Emulation.setDeviceMetricsOverride',{width,height:width>=1024?900:844,deviceScaleFactor:1,mobile:false},session);
   assert.ok(await js('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1'),'景观入口横向溢出 '+width);
   if(width===320) {
     const navFits=await js(`(() => {
       const buttons=[...document.querySelectorAll('#views [data-view]'),document.getElementById('directoryJump')];
       const boxes=buttons.map(b=>b.getBoundingClientRect());
       return boxes.length===5 && buttons.every(b=>b.checkVisibility()) &&
         Math.max(...boxes.map(b=>b.top)) < Math.min(...boxes.map(b=>b.bottom)) &&
         boxes.every((b,i)=>b.left>=0 && b.right<=innerWidth && (!i||b.left>=boxes[i-1].right-1));
     })()`);
     assert.ok(navFits,'320px 的四个视图与选集入口须在一行内完整显示');
   }
   await checkSceneLinks(width);
 }
 await send('Emulation.clearDeviceMetricsOverride',{},session);
 await clickVisible('#scopeAll');
 await clickVisible('nav [data-view=graph]');
 await clickVisible('nav [data-view=quadrant]');
 assert.ok(await js("document.querySelector('nav [data-view=quadrant]')===document.activeElement && document.activeElement.getAttribute('aria-pressed')==='true'"),'视图导航支持聚焦并选中听感地图');
 await clickVisible('#scopeGuide');
 assert.ok(await js("document.activeElement.id==='scopeGuide' && document.querySelector('#scopeGuide').getAttribute('aria-pressed')==='true' && document.querySelectorAll('#plot .mark').length===6 && /for you/i.test(document.querySelector('#detail .record-header h3').textContent)"),'从全库回到精选应加载六张唱片并选中 For You');
 const guideHeading=await js("document.querySelector('#viewTitle').textContent.trim()");
 assert.ok(guideHeading,'精选图谱有可读标题');
 const altId=await js("Array.from(document.querySelectorAll('.guideChoices [data-node]')).find(b=>b.dataset.node!=='for-you').dataset.node");
 await clickVisible('.guideChoices [data-node="'+altId+'"]');
 assert.equal(await js("new URLSearchParams(location.hash.slice(1)).get('selected')"),altId,'点名字与点图形对应同一档案');
 await checkRecordJacket(altId);
 await clickVisible('#plot .mark[data-node=variety]');
 await checkRecordJacket('variety');
 await clickVisible('#detail [data-reader=sources]');
 assert.ok(await js(`(() => {
   const source=JSON.parse(document.getElementById('albumArt').textContent).variety.source;
   return [...document.querySelectorAll('#recordReader:modal .reader-content a')].some(link=>
     link.href===source && link.checkVisibility() && link.textContent.includes('封面'));
 })()`),'在资料出处中可找到所选专辑的封面来源');
 await closeReader('#detail [data-reader=sources]');
 await clickVisible('#detail .record-byline [data-node]');
 assert.ok(await js("document.querySelector('#detail .record-meta').textContent.includes('音乐人') && !document.querySelector('#detail img.record-cover')"),'切换至艺人不能保留刚才的专辑封面');
 await clickVisible('#scopeGuide');
 await clickVisible('#filtersPanel > summary');
 assert.ok(await js("document.querySelector('#kind').checkVisibility()"),'筛选器展开可用');
 await clickVisible('#filtersPanel > summary');
 await clickVisible('#toolsPanel > summary');
 assert.ok(await js("document.querySelector('#exportSvg').checkVisibility()"),'展开图表工具可导出');
 await clickVisible('#toolsPanel > summary');
 const guidedViews=await js(`(()=>{
   const headings=[];
   for (const id of ['graph','timeline','matrix','quadrant']) {
     document.querySelector('nav [data-view="'+id+'"]').click();
     const oldHelp=document.getElementById('readHelp');
     if(oldHelp?.checkVisibility() && oldHelp.textContent.trim()) throw Error('精选视图仍重复显示读图说明 '+id);
     const count=document.querySelectorAll('.mark').length;
     if(count<2||count>=100)throw Error('精选样本规模异常 '+id);
     headings.push(document.querySelector('#viewTitle').textContent.trim());
   }
   return new Set(headings).size;
 })()`);
 assert.equal(guidedViews,4,'四个精选视图各有可区分的标题');
 await js("document.querySelector('#search').value='Terao';document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))");
 assert.ok(await js("new URLSearchParams(location.hash.slice(1)).get('scope')==='all'&&document.querySelectorAll('.mark').length>0"),'检索可进入全库');
 await js("document.querySelector('#clear').click()");
 await clickVisible('#scopeGuide');
 await waitFor("document.querySelectorAll('.mark').length===6",'可返回精选');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false},session);
 assert.ok(await js("document.documentElement.scrollWidth<=innerWidth+1"),'精选模式窄屏横向溢出');
 await clickVisible('.guideChoices [data-node="'+altId+'"]');
 assert.equal(await js("new URLSearchParams(location.hash.slice(1)).get('selected')"),altId,'窄屏可用文字选择档案');
 await clickVisible('#theme');
 assert.ok(await js("new URLSearchParams(location.hash.slice(1)).get('theme')==='slate'"),'窄屏切换暮色主题');
 await clickVisible('#theme');
 await clickVisible('#directoryJump');
 assert.ok(await js("document.getElementById('researchDirectory').open && document.activeElement.id==='trackSearch'"),'首页入口应展开曲目目录并聚焦搜索框');
 assert.ok(await js(`(() => {
   const editions=[...document.querySelectorAll('#editionList details.edition')];
   return editions.length>1 && editions.every(edition=>{
     const preview=edition.querySelector('summary .edition-preview');
     const first=edition.querySelector('ol li');
     return !edition.open && preview?.checkVisibility() &&
       preview.textContent.includes(first.querySelector('strong').textContent) &&
       preview.textContent.includes(first.querySelector('span').textContent);
   });
 })()`),'每张收起的选集应显示其原版第一曲和艺人');
 const firstEdition='#editionList .edition:first-child';
 await clickVisible(firstEdition+' > summary');
 assert.ok(await js("document.querySelector('#editionList .edition').open && !document.querySelector('#editionList .edition-preview').checkVisibility() && document.querySelector('#editionList .edition li:first-child strong').checkVisibility() && document.querySelector('#editionList .edition li:first-child strong').textContent==='I Say Who'"),'展开 Pacific Breeze 后应显示原曲目，并隐藏重复的首曲预览');
 await clickVisible(firstEdition+' > summary');
 assert.ok(await js("document.querySelector('#editionList .edition-preview').checkVisibility() && !document.querySelector('#editionList .edition').open"),'收起选集后应恢复首曲预览');
 assert.equal(await js("document.getElementById('trackStatus').textContent.trim()"),'','未输入筛选条件时无需重复显示曲目总数');
 await typeSearch('#trackSearch','not-a-listed-track-qa');
 assert.ok(await js("!document.querySelector('#editionList li') && document.getElementById('trackStatus').textContent.trim()"),'没有匹配曲目时应给出可读反馈');
 await typeSearch('#trackSearch','Blind Curve');
 assert.ok(await js("/(?:^|[^0-9])1(?:[^0-9]|$)/.test(document.getElementById('trackStatus').textContent)"),'有结果时选集搜索显示匹配曲数');
 const match=await js(`(() => {
   const rows=[...document.querySelectorAll('#editionList li')];
   return rows.map(row=>({
     title:row.querySelector('strong').textContent,credit:row.querySelector('span').textContent,
     number:row.value,edition:row.closest('details').querySelector('summary b').textContent,
     visible:row.checkVisibility()
   }));
 })()`);
 assert.deepEqual(match,[{title:'Blind Curve',credit:'Momoko Kikuchi',number:7,edition:'Pacific Breeze 2',visible:true}],'搜索须保留厂牌原曲序、艺人和版本');
 assert.ok(await js("document.documentElement.scrollWidth<=innerWidth+1"),'选集搜索结果窄屏溢出');
 await clickVisible('#editionList li button[data-node]');
 assert.ok(await js("document.querySelector('#detail h3').textContent.includes('菊池桃子') && document.querySelector('#detail .record-meta').textContent.includes('音乐人') && document.activeElement.id==='detail'"),'Blind Curve 的署名应打开菊池桃子档案');
 await clickVisible('#researchDirectory > summary');

 await clickVisible('.cover [data-feature=reflections]');
 await checkRecordJacket('reflections');
 await typeSearch('#search','晓霖');
 await waitFor("!!document.querySelector('#searchMatches button[data-hit]')?.checkVisibility()", '全库搜索应给出晓霖档案');
 await clickVisible('#searchMatches button[data-hit=xin-ai-2024]');
 assert.ok(await js("document.querySelector('nav [data-view=timeline]').getAttribute('aria-pressed')==='true' && !!document.querySelector('#plot .mark[data-node=xin-ai-2024]')"),'点传播事件须切入时间河流');
 assert.ok(await js("document.querySelector('#detail h3').textContent.includes('晓霖') && document.querySelector('#detail .record-meta').textContent.includes('传播事件') && document.querySelector('#detail .record-meta').textContent.includes('2024') && document.querySelector('#detail .record-note').textContent.trim() && !document.querySelector('#detail [data-reader=axes],#detail .record-axis-words,#detail .record-scale')"),'事件卡显示发生经过并省去音乐双轴');
 assert.ok(await js("!document.querySelector('#detail img.record-cover')"),'事件档案不能沿用上一张唱片封面');
 assert.ok(await js("document.documentElement.scrollWidth<=innerWidth+1"),'事件时间线与档案在窄屏溢出');

 await clickVisible('nav [data-view=matrix]');
 await clickVisible('#plot .mark[data-node=reflections]');
 await clickVisible('#detail [data-reader=market]');
 assert.ok(await js(`(() => {
   const n=load('data/catalog').nodes.find(n=>n.id==='reflections');
   const content=document.querySelector('#recordReader:modal .reader-content');
   return !!n.market_note && content?.innerText.includes(n.market_note) &&
     [...content.querySelectorAll('a')].some(a=>a.href===n.commercial_source && a.checkVisibility());
 })()`),'具有发行期商绩资料的唱片应保留说明与对应来源');
 await closeReader('#detail [data-reader=market]');
 await clickVisible('#missingMarket > summary');
 assert.ok(await js("!document.querySelector('#plot .mark[data-node=september-wind]') && document.querySelector('#missingMarket [data-node=september-wind]').checkVisibility()"),'两项缺测的专辑应列在图外目录');
 await clickVisible('#missingMarket button[data-node=september-wind]');
 assert.deepEqual(await js("[...document.querySelectorAll('#detail .record-market dd')].map(item=>item.textContent)"),['资料不足','资料不足'],'目录可打开缺测唱片并读到两个指标');
 assert.equal(await js("new URLSearchParams(location.hash.slice(1)).get('selected')"),'september-wind','缺资料目录应打开所点的那张唱片');
 await clickVisible('#detail [data-reader=market]');
 await waitFor("document.querySelector('#recordReader:modal [data-section=market]')?.getAttribute('aria-pressed')==='true'",'缺测唱片应能打开发行与传播栏目');
 assert.deepEqual(await js("[...document.querySelectorAll('#recordReader .reader-content dd')].map(item=>item.textContent)"),['资料不足','资料不足'],'内页保留发行期与后世传播的缺测标记');
 assert.ok(await js("Array.from(document.querySelectorAll('#recordReader .reader-content a'),a=>a.checkVisibility() && /^https?:/.test(a.href)).some(Boolean)"),'缺测唱片也应提供可核对的唱片来源');
 await closeReader('#detail [data-reader=market]');
 assert.ok(await js("document.documentElement.scrollWidth<=innerWidth+1"),'展开缺测目录和唱片说明后窄屏溢出');
 await clickVisible('#missingMarket > summary');
 await send('Emulation.clearDeviceMetricsOverride',{},session);
 for(const width of [1440,1024,390]) await checkReaderLayout(width);
 await send('Emulation.clearDeviceMetricsOverride',{},session);
 // A pre-redesign hash carries no scope. Restore the original full-dataset view and selected node.
 await js("location.hash='view=graph&selected=tatsuro'");
 await waitFor("document.querySelectorAll('.mark').length>=100 && document.querySelector('nav [data-view=graph]').getAttribute('aria-pressed')==='true'",'旧版链接应恢复完整谱系网络');
 assert.ok(await js("/Tatsuro/i.test(document.querySelector('#detail').textContent)"),'旧链接保留人物');
 await js("document.querySelector('nav [data-view=quadrant]').click()");
 await clickVisible('#scopeGuide');
 await clickVisible('#scopeAll');
 assert.ok(await js("document.querySelectorAll('.mark').length>=100"),'全库压测须展示至少 100 个节点');
 const outcome=await js(`(async()=>{
   const durations=[];let clipping=0,frames=0,labelCollisions=0,glyphLabelCollisions=0;
   const views=[...document.querySelectorAll('[data-view]')].map(b=>b.dataset.view);
   for(let i=0;i<3;i++)for(const view of views){
     await new Promise(requestAnimationFrame);const t=performance.now();
     document.querySelector('[data-view='+view+']').click();
     const oldHelp=document.getElementById('readHelp');
     if(oldHelp?.checkVisibility() && oldHelp.textContent.trim()) throw Error('全库视图仍重复显示读图说明 '+view);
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
 for(const width of [390,1440]){
   await send('Emulation.setDeviceMetricsOverride',{width,height:860,deviceScaleFactor:1,mobile:false},session);
   assert.ok(await js("document.documentElement.scrollWidth<=innerWidth+1"),'页面溢出 '+width);
   if(width===390){
     const accessibleIndex=await js(`(()=>{
       const index=document.querySelector('.mobileIndex');
       if(!index?.checkVisibility())return false;
       index.querySelector('summary').click();
       return index.open&&index.querySelector('button[data-node]')?.checkVisibility();
     })()`);
     assert.ok(accessibleIndex,'窄屏完整图谱提供可展开的节点索引');
     await js("document.querySelector('.mobileIndex').open=false");
     assert.ok(await js("(()=>{const c=document.querySelector('#canvas');return c.scrollWidth<=c.clientWidth+1||['auto','scroll'].includes(getComputedStyle(c).overflowX);})()"),'窄屏过宽图面应可局部滚动');
   }
 }
 await send('Emulation.clearDeviceMetricsOverride',{},session);

 const acts=await js(`(async()=>{
 function input(id,v,event='change'){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event(event,{bubbles:true}));}
 const take=(test,desc)=>{if(!test)throw Error(desc);};
 document.querySelector('[data-view=quadrant]').click();input('search','Terao','input');take(document.querySelectorAll('.mark').length>0,'罗马音查找');document.querySelector('#clear').click();
 input('hub','hayashi');take(document.querySelectorAll('.mark').length>=2&&document.querySelector('.mark[data-node=miki]'),'林哲司合作网络');document.querySelector('#clear').click();
 document.querySelector('[data-view=matrix]').click();document.querySelector('.mark[data-node=reflections]').dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector('#pinCurrent').click();
 document.querySelector('.mark[data-node=variety]').dispatchEvent(new MouseEvent('click',{bubbles:true}));document.querySelector('#pinCurrent').click();take(document.querySelectorAll('.compareGrid > article').length===2&&!!document.querySelector('#pathMode'),'固定与链路');
 const original=getComputedStyle(document.body).backgroundColor;document.dispatchEvent(new KeyboardEvent('keydown',{key:'t',bubbles:true}));take(getComputedStyle(document.body).backgroundColor!==original,'主题快捷键');
 document.querySelector('#notebook').open=true;input('note','浏览器门禁笔记','input');document.querySelector('#saveNote').click();take(JSON.parse(localStorage.getItem('lineage-atlas-patch')).notes.variety==='浏览器门禁笔记','笔记保存');
 input('certainty','debatable');take(location.hash.includes('certainty=debatable'),'筛选链接');document.querySelector('#clear').click();
 return true;})()`);
 assert.ok(acts);
 await checkRecordJacket('reflections','#comparisonDesk .compareGrid > article:first-child');
 await checkRecordJacket('variety','#comparisonDesk .compareGrid > article:nth-child(2)');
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
 assert.ok(await js("document.querySelectorAll('.compareGrid > article').length===2&&JSON.parse(localStorage.getItem('lineage-atlas-patch')).notes.variety==='浏览器门禁笔记'"),'重载保留对比和笔记');

 // browser assertions
 // Exercise a real drag with pointer capture, then choose two records from the selection.
 await js("document.querySelector('[data-view=quadrant]').click();document.querySelector('#toolsPanel').open=true;document.querySelector('#lassoBtn').click();document.querySelector('#plot').scrollIntoView({block:'start',behavior:'instant'});");
 const box=await js(`(()=>{
   const svg=document.querySelector('#plot'), canvas=document.querySelector('#canvas');
   const bounds=svg.getBoundingClientRect(), frame=canvas.getBoundingClientRect();
   // Full mode may scroll a wide SVG inside a narrow panel. Drag only on the visible chart surface.
   const left=Math.max(0,bounds.left,frame.left)+8;
   const top=Math.max(0,bounds.top,frame.top)+8;
   const right=Math.min(innerWidth,bounds.right,frame.left+canvas.clientWidth)-8;
   const bottom=Math.min(innerHeight,bounds.bottom,frame.top+canvas.clientHeight)-8;
   const corners=[[left,top],[right,top],[right,bottom],[left,bottom]];
   const hittable=corners.every(([x,y])=>svg.contains(document.elementFromPoint(x,y)));
   const expected=Array.from(svg.querySelectorAll('.mark')).filter(mark=>{
     const p=new DOMPoint().matrixTransform(mark.getScreenCTM());
     return p.x>left+2 && p.x<right-2 && p.y>top+2 && p.y<bottom-2;
   }).map(mark=>mark.dataset.node);
   return {left,top,right,bottom,hittable,expected};
 })()`);
 assert.ok(box.hittable && box.expected.length>=2, '真实拖动必须在可见图面内圈住至少两个节点');
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:box.left,y:box.top,button:'left',buttons:1,clickCount:1},session);
 for(const [x,y] of [[box.right,box.top],[box.right,box.bottom],[box.left,box.bottom],[box.left,box.top]])await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,buttons:1},session);
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:box.left,y:box.top,button:'left',buttons:0,clickCount:1},session);
 const selectedIds=await js("Array.from(document.querySelectorAll('[data-pin]'),b=>b.dataset.pin)");
 assert.ok(box.expected.every(id=>selectedIds.includes(id)),'真实指针圈选应包含拖动区域内的全部节点');
 const imported=await js(`(async()=>{
   const patch=JSON.parse(localStorage.getItem('lineage-atlas-patch'));
   const catalog=load('data/catalog');
   const original=catalog.nodes.find(n=>n.id==='reflections');
   const unknown={id:'qa-jacketless-record',kind:'album',zh:'无图唱片样本',ja:'無画像のテスト盤',
     en:'Jacketless test record',aliases:[],year:1981,branch:original.branch,x:0,y:0,confidence:'verified',
     musicology_note:'用于检验无图档案仍能显示正文。',source:original.source,commercial:'unknown',revival:'unknown',market_note:'无可比市场记录。'};
   patch.nodes=[{...original,x:23},unknown];
   const mainArtist=catalog.edges.find(e=>e.to==='reflections' && e.role==='artist');
   patch.edges.push({...mainArtist,to:unknown.id});patch.notes.reflections='已导入的笔记';
   const data=new DataTransfer();data.items.add(new File([JSON.stringify(patch)],'valid.json',{type:'application/json'}));
   const input=document.querySelector('#importPatch');input.files=data.files;input.dispatchEvent(new Event('change'));
   for(let i=0;i<80&&document.querySelector('#noteStatus').textContent!=='补丁已验证并保存';i++)await new Promise(r=>setTimeout(r,10));
   return JSON.parse(localStorage.getItem('lineage-atlas-patch')).nodes[0]?.x===23&&document.querySelector('#noteStatus').textContent==='补丁已验证并保存';
 })()`);assert.ok(imported,'合法补丁导入');
 await typeSearch('#search','无图唱片样本');
 await clickVisible('#searchMatches [data-hit=qa-jacketless-record]');
 const fallback=await js(`(()=>{
   const file=document.querySelector('#detail');
   return file.querySelector('.record-header h3')?.checkVisibility() &&
     file.querySelector('.record-note')?.textContent.includes('无图档案') &&
     !file.querySelector('img') && file.querySelector('#pinCurrent')?.checkVisibility();
 })()`);
 assert.ok(fallback,'导入没有封面的唱片应显示正文与对比入口');
 await clickVisible('#pinCurrent');
 await checkRecordJacket('variety','#comparisonDesk .compareGrid > article:first-child');
 assert.ok(await js(`(()=>{
   const file=document.querySelector('#comparisonDesk .compareGrid > article:nth-child(2)');
   return file.querySelector('.record-header h3')?.checkVisibility() && !file.querySelector('img') &&
     file.querySelector('[data-record=qa-jacketless-record][data-reader=sources]')?.checkVisibility();
 })()`),'无图的导入唱片也可以与正式唱片并排阅读');
 console.log(JSON.stringify(outcome));
}finally{fixture.close();clearTimeout(timeout);cp.kill();await new Promise(r=>cp.exitCode!==null||cp.signalCode!==null?r():cp.once('exit',r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:40});}
