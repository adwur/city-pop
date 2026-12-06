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
const fontTemplate = fs.readFileSync('ui/fonts/title-fonts.css','utf8');
const fontNotices = ['plus-jakarta-sans-OFL.txt','newsreader-OFL.txt','shippori-mincho-OFL.txt','noto-serif-sc-OFL.txt','ibm-plex-mono-OFL.txt']
  .map(name => '/*\n' + fs.readFileSync('ui/fonts/'+name,'utf8') + '\n*/').join('\n');
const sheets = ['style','plot','detail'].map(name => fs.readFileSync('ui/'+name+'.css','utf8'));

function stylesheet(fontURL) {
  const fonts = fontTemplate.replace(/__FONT_([a-z0-9-]+)__/g, (_,name) => fontURL(name));
  return [fonts,...sheets,fontNotices].join('\n');
}
function renderPage({head, end, coast, city, coverURL}) {
  const albumArt = Object.fromEntries(Object.entries(coverSources).map(([id,source]) =>
    [id, {image:coverURL(id), source}]));
  return template
    .replace('src="DAYLIGHT_COAST_IMAGE"', () => coast)
    .replace('src="TOKYO_IMAGE"', () => city)
    .replace('<!--ALBUM_ART-->', () => JSON.stringify(albumArt).replace(/</g,'\\u003c'))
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

// Keep the downloadable file self-contained, including all 202 album covers.
fs.mkdirSync('dist',{recursive:true});
const offline = renderPage({
  head:'<style>'+stylesheet(name=>dataURL('ui/fonts/'+name+'.woff2','font/woff2'))+'</style>',
  end:'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>',
  coast:'src="'+dataURL('ui/daylight-coast.jpg','image/jpeg')+'"',
  city:'src="'+dataURL('ui/tokyo-night.jpg','image/jpeg')+'"',
  coverURL:id=>dataURL('ui/album-art/'+id+'.jpg','image/jpeg')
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
function responsivePhoto(name, widths, priority) {
  const urls = widths.map(width => asset(name+'-'+width,'webp',
    fs.readFileSync('ui/web-images/'+name+'-'+width+'.webp')));
  const srcset = urls.map((url,i) => url+' '+widths[i]+'w').join(', ');
  return 'src="'+urls[0]+'" srcset="'+srcset+'" sizes="(min-width: 1024px) 55vw, 100vw"'+
    (priority?' fetchpriority="high"':'');
}
const cssURL = asset('atlas','css',stylesheet(name =>
  './' + asset(name,'woff2',fs.readFileSync('ui/fonts/'+name+'.woff2')).slice('assets/'.length)));
const scriptURL = asset('atlas','js',script);
const online = renderPage({
  head:'<link rel="stylesheet" href="'+cssURL+'"><script defer src="'+scriptURL+'"></script>',
  end:'',
  coast:responsivePhoto('daylight-coast',[480,960,1440],true),
  city:responsivePhoto('tokyo-night',[480,960,1400],false),
  coverURL:id=>asset(id,'jpg',fs.readFileSync('ui/album-art/'+id+'.jpg'))
});
writeCompressed(onlineDir+'/index.html',online);
for (const entry of fs.readdirSync(onlineDir+'/assets')) {
  if (!publishedAssets.has(entry)) fs.rmSync(onlineDir+'/assets/'+entry, {force:true});
}
console.log('dist/index.html',Buffer.byteLength(offline),'bytes');
console.log('dist/online/index.html',Buffer.byteLength(online),'bytes');
