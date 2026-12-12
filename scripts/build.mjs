import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {brotliCompressSync, constants, gzipSync} from 'node:zlib';
import {compile} from './compiler.mjs';

compile();
const modules = fs.readFileSync('out/atlas.js','utf8');
const boot = `const registry=new Map(), instances=new Map();
function define(id,deps,fn){registry.set(id,{deps,fn});}
function load(id){if(instances.has(id))return instances.get(id);const module=registry.get(id), exports={};instances.set(id,exports);module.fn(...module.deps.map(dep=>dep==='require'?load:dep==='exports'?exports:load(dep)));return exports;}
`;
const script = boot + modules + "\nload('app');";
const template = fs.readFileSync('ui/index.html','utf8');
const coverSources = JSON.parse(fs.readFileSync('ui/album-art/sources.json','utf8'));
const spotlightFiles = new Set(fs.readdirSync('ui/spotlight-art'));
const editionSources = JSON.parse(fs.readFileSync('ui/edition-art/sources.json','utf8'));
const editorialSources = JSON.parse(fs.readFileSync('ui/editorial-art/sources.json','utf8'));
const fontTemplate = fs.readFileSync('ui/fonts/title-fonts.css','utf8');
const fontNotices = ['plus-jakarta-sans-OFL.txt','newsreader-OFL.txt','shippori-mincho-OFL.txt','noto-serif-sc-OFL.txt','ibm-plex-mono-OFL.txt']
  .map(name => '/*\n' + fs.readFileSync('ui/fonts/'+name,'utf8') + '\n*/').join('\n');
const sheets = ['style','detail'].map(name => fs.readFileSync('ui/'+name+'.css','utf8'));

function stylesheet(fontURL, sceneURL) {
  const fonts = fontTemplate.replace(/__FONT_([a-z0-9-]+)__/g, (_,name) => fontURL(name));
  const css = [fonts,...sheets,fontNotices].join('\n');
  return css.replace(/__SCENE_([a-z0-9-]+)__/g, (_,name) => sceneURL(name));
}
function renderPage({head, end, coverURL, spotlightURL, editionURL, editorialURL}) {
  const albumArt = Object.fromEntries(Object.entries(coverSources).map(([id,source]) =>
    [id, {image:coverURL(id), source, spotlight:spotlightFiles.has(id+'.jpg') ? spotlightURL(id) : undefined}]));
  const editionArt = Object.fromEntries(Object.entries(editionSources).map(([catalog,info]) =>
    [catalog, editionURL(info.slug)]));
  const editorialArt = Object.fromEntries(Object.entries(editorialSources).map(([id,info]) =>
    [id, editorialURL(id, info.file)]));
  return template
    .replace('<!--ALBUM_ART-->', () => JSON.stringify(albumArt).replace(/</g,'\\u003c'))
    .replace('<!--EDITION_ART-->', () => JSON.stringify(editionArt).replace(/</g,'\\u003c'))
    .replace('<!--EDITORIAL_ART-->', () => JSON.stringify(editorialArt).replace(/</g,'\\u003c'))
    .replace('<!--CSS-->', () => head)
    .replace('<!--JS-->', () => end);
}
function dataURL(file, mime) {
  return 'data:'+mime+';base64,'+fs.readFileSync(file).toString('base64');
}

// An open preview can keep streaming the previous file while a build replaces it.
function publishFile(file, data) {
  const temporaryFile = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(temporaryFile, data);
  fs.renameSync(temporaryFile, file);
}

// Keep the downloadable file self-contained, including all album, edition, editorial, and scene assets.
fs.mkdirSync('dist',{recursive:true});
const offline = renderPage({
  head:'<style>'+stylesheet(
    name=>dataURL('ui/fonts/'+name+'.woff2','font/woff2'),
    name=>dataURL('ui/scene-art/'+name+'.jpg','image/jpeg')
  )+'</style>',
  end:'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>',
  coverURL:id=>dataURL('ui/album-art/'+id+'.jpg','image/jpeg'),
  spotlightURL:id=>dataURL('ui/spotlight-art/'+id+'.jpg','image/jpeg'),
  editionURL:slug=>dataURL('ui/edition-art/'+slug+'.jpg','image/jpeg'),
  editorialURL:(_id,file)=>dataURL('ui/editorial-art/'+file,'image/jpeg'),
});
publishFile('dist/index.html', offline);

const onlineDir = 'dist/online';
fs.mkdirSync(onlineDir+'/assets',{recursive:true});
const publishedAssets = new Set();
function writeCompressed(file, data) {
  publishFile(file + '.br', brotliCompressSync(data, {params: {[constants.BROTLI_PARAM_QUALITY]: 8}}));
  publishFile(file + '.gz', gzipSync(data, {level: 9}));
  publishFile(file, data);
}
function asset(label, extension, contents) {
  const hash = createHash('sha256').update(contents).digest('hex').slice(0,12);
  const file = label+'.'+hash+'.'+extension;
  const dest = onlineDir+'/assets/'+file;
  publishedAssets.add(file);
  if (extension === 'js' || extension === 'css') {
    publishedAssets.add(file + '.br');
    publishedAssets.add(file + '.gz');
    writeCompressed(dest, contents);
  }
  else publishFile(dest, contents);
  return 'assets/'+file;
}
const cssURL = asset('atlas','css',stylesheet(
  name => './' + asset(name,'woff2',fs.readFileSync('ui/fonts/'+name+'.woff2')).slice('assets/'.length),
  name => './' + asset('scene-'+name,'jpg',fs.readFileSync('ui/scene-art/'+name+'.jpg')).slice('assets/'.length)
));
const scriptURL = asset('atlas','js',script);
const online = renderPage({
  head:'<link rel="stylesheet" href="'+cssURL+'"><script defer src="'+scriptURL+'"></script>',
  end:'',
  coverURL:id=>asset(id,'jpg',fs.readFileSync('ui/album-art/'+id+'.jpg')),
  spotlightURL:id=>asset('focus-'+id,'jpg',fs.readFileSync('ui/spotlight-art/'+id+'.jpg')),
  editionURL:slug=>asset('ed-'+slug,'jpg',fs.readFileSync('ui/edition-art/'+slug+'.jpg')),
  editorialURL:(id,file)=>asset('art-'+id,'jpg',fs.readFileSync('ui/editorial-art/'+file)),
});
writeCompressed(onlineDir+'/index.html',online);
for (const entry of fs.readdirSync(onlineDir+'/assets')) {
  if (!publishedAssets.has(entry)) fs.rmSync(onlineDir+'/assets/'+entry, {force:true});
}
console.log('dist/index.html',Buffer.byteLength(offline),'bytes');
console.log('dist/online/index.html',Buffer.byteLength(online),'bytes');
