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
function embeddedPhoto(filename) {
  return 'data:image/jpeg;base64,' + fs.readFileSync('ui/' + filename).toString('base64');
}
const coverSources = JSON.parse(fs.readFileSync('ui/album-art/sources.json', 'utf8'));
const albumArt = Object.fromEntries(Object.entries(coverSources).map(([id, source]) =>
  [id, {image: embeddedPhoto('album-art/' + id + '.jpg'), source}]));
const html=fs.readFileSync('ui/index.html','utf8')
  .replace('DAYLIGHT_COAST_IMAGE',()=>embeddedPhoto('daylight-coast.jpg'))
  .replace('TOKYO_IMAGE',()=>embeddedPhoto('tokyo-night.jpg'))
  .replace('<!--ALBUM_ART-->',()=>JSON.stringify(albumArt).replace(/</g,'\\u003c'))
  .replace('<!--CSS-->',()=>'<style>'+styles+'</style>')
  .replace('<!--JS-->',()=>'<script>'+boot+modules.replace(/<\/script/gi,'<\\/script')+"\nload('app');</script>");
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',html);
console.log('dist/index.html',Buffer.byteLength(html),'bytes');
