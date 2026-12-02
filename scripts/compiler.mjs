import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
export function compile(args=[]) {
  const dir='.cache/typescript';
  if (!fs.existsSync(dir+'/package/bin/tsc')) {
    const archive='vendor/typescript-5.9.3.tgz';
    if (fs.readFileSync('vendor/SHA512','utf8').trim()!=='sha512-'+createHash('sha512').update(fs.readFileSync(archive)).digest('base64')) throw Error('TypeScript 校验失败');
    fs.mkdirSync(dir,{recursive:true});
    execFileSync('tar',['-xzf',archive,'-C',dir]);
  }
  execFileSync(process.execPath,[dir+'/package/bin/tsc','-p','tsconfig.json',...args],{stdio:'inherit'});
}
