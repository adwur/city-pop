import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const option=(name,fallback)=>{const i=process.argv.indexOf(name);return i<0?fallback:process.argv[i+1];};
const file=fileURLToPath(new URL('../dist/index.html',import.meta.url)), port=Number(option('--port', process.env.PORT||3000));
createServer((req,res)=>{if(!['/','/index.html'].includes(req.url?.split('?')[0])){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(readFileSync(file));}).listen(port,option('--host','0.0.0.0'),()=>console.log('http://localhost:'+port));
