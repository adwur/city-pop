import {spawnSync} from 'node:child_process';
import fs from 'node:fs';import {compile} from './compiler.mjs';
function run(args){const r=spawnSync(process.execPath,args,{encoding:'utf8'});if(r.status!==0){process.stderr.write(r.stdout+r.stderr);process.exit(r.status||1);}return r.stdout.trim();}
const reg=['--import','./scripts/register.mjs'];
const tests=fs.readdirSync('tests').filter(f=>f.endsWith('.test.mjs')).map(f=>'tests/'+f);
const suite=run([...reg,'--test',...tests]), count=Number(suite.match(/(?:ℹ|#) pass (\d+)/)?.[1]??0);
if(!count)throw Error('无法读取测试数量 '+suite);
const metrics={tests:count};
for(const name of ['layout','search','contrast'])Object.assign(metrics,JSON.parse(run([...reg,'tests/'+name+'.mjs'])));
compile(['--noEmit']);run(['scripts/build.mjs']);
Object.assign(metrics,JSON.parse(run(['tests/online.mjs'])));
if(fs.existsSync('tests/browser.mjs'))Object.assign(metrics,JSON.parse(run(['tests/browser.mjs'])));
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/metrics.json',JSON.stringify(metrics));
console.log(JSON.stringify(metrics));
