import fs from 'node:fs';import {execFileSync as exec} from 'node:child_process';
const [op,id,title,target]=process.argv.slice(2);
const log='ITERATION_LOG.md',history='tests/iterations.json';
if(op==='begin'){fs.appendFileSync(log,'\n## 第 '+id+' 轮 · '+title+'\n\n假设与验收：'+target+'\n');}
else if(op==='fail'){fs.appendFileSync(log,'\n门禁失败：'+title+'\n');}
else if(op==='keep'){
 const m=JSON.parse(fs.readFileSync('out/metrics.json')),rows=fs.existsSync(history)?JSON.parse(fs.readFileSync(history)):[];
 const prev=rows.at(-1)?.metrics;
 if(prev&&m.tests<=prev.tests&&m.overlaps>=prev.overlaps&&m.p99_ms>=prev.p99_ms)throw Error('需要净提升');
 rows.push({id:Number(id),title,status:id==='0'?'[BASELINE]':'[KEPT]',metrics:m});
 fs.writeFileSync(history,JSON.stringify(rows,null,2)+'\n');
 fs.appendFileSync(log,'\n'+rows.at(-1).status+' '+title+'。全量门禁通过。独立测试 '+m.tests+' 项；布局 '+m.layout_ms+' ms；SVG 生成 '+m.render_ms+' ms；节点重叠 '+m.overlaps+'、标签裁剪 '+m.clipped+'；联合查询 P99 '+m.p99_ms+' ms；最低对比度 '+m.min_contrast+'。'+(m.browser_ms?' Chromium 实际排版/绘制探测 '+m.browser_ms+' ms。':'')+'\n');
 exec('git',['add','.']);exec('git',['-c','user.name=Codex','-c','user.email=codex@localhost','commit','-qm','Iteration '+id+' '+title]);
}
