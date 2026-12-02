import fs from 'node:fs';
import {compile} from './compiler.mjs';
compile();
const modules=fs.readFileSync('out/atlas.js','utf8');
const boot=`const registry=new Map(), instances=new Map();
function define(id,deps,fn){registry.set(id,{deps,fn});}
function load(id){if(instances.has(id))return instances.get(id);const module=registry.get(id), exports={};instances.set(id,exports);module.fn(...module.deps.map(dep=>dep==='require'?load:dep==='exports'?exports:load(dep)));return exports;}
`;
const styles=['style','plot','detail'].map(name=>fs.readFileSync('ui/'+name+'.css','utf8')).join('\n');
const cover='data:image/jpeg;base64,'+fs.readFileSync('ui/koshigoe-coast.jpg').toString('base64');
const html=fs.readFileSync('ui/index.html','utf8')
  .replace('HARBOR_IMAGE',()=>cover)
  .replace('<!--CSS-->',()=>'<style>'+styles+'</style>')
  .replace('<!--JS-->',()=>'<script>'+boot+modules.replace(/<\/script/gi,'<\\/script')+"\nload('app');</script>");
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',html);
console.log('dist/index.html',Buffer.byteLength(html),'bytes');
