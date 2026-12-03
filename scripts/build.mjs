import fs from 'node:fs';
import {compile} from './compiler.mjs';
compile();
const modules=fs.readFileSync('out/atlas.js','utf8');
const boot=`const registry=new Map(), instances=new Map();
function define(id,deps,fn){registry.set(id,{deps,fn});}
function load(id){if(instances.has(id))return instances.get(id);const module=registry.get(id), exports={};instances.set(id,exports);module.fn(...module.deps.map(dep=>dep==='require'?load:dep==='exports'?exports:load(dep)));return exports;}
`;
const fontDir = 'ui/fonts/';
const fontCss = fs.readFileSync(fontDir + 'title-fonts.css', 'utf8')
  .replace(/__FONT_([a-z-]+)__/g, (_, name) =>
    'data:font/woff2;base64,' + fs.readFileSync(fontDir + name + '.woff2').toString('base64'));
const fontNotices = ['archivo-black-OFL.txt', 'baskervville-OFL.txt', 'noto-serif-cjk-OFL.txt']
  .map(file => '/*\n' + fs.readFileSync(fontDir + file, 'utf8') + '\n*/')
  .join('\n');
const styles = [fontCss, ...['style', 'plot', 'detail'].map(name =>
  fs.readFileSync('ui/' + name + '.css', 'utf8')), fontNotices].join('\n');
function embeddedCover(filename) {
  return 'data:image/jpeg;base64,' + fs.readFileSync('ui/' + filename).toString('base64');
}
const html=fs.readFileSync('ui/index.html','utf8')
  .replace('FOR_YOU_COVER',()=>embeddedCover('for-you-cover.jpg'))
  .replace('REFLECTIONS_COVER',()=>embeddedCover('reflections-cover.jpg'))
  .replace('<!--CSS-->',()=>'<style>'+styles+'</style>')
  .replace('<!--JS-->',()=>'<script>'+boot+modules.replace(/<\/script/gi,'<\\/script')+"\nload('app');</script>");
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',html);
console.log('dist/index.html',Buffer.byteLength(html),'bytes');
