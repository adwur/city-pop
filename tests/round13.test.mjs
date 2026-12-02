import test from 'node:test';import assert from 'node:assert/strict';
import {themes} from '../src/theme.ts';import fs from 'node:fs';test('图像导出模块使用浏览器本地序列化与二倍画布',()=>{const src=fs.readFileSync('src/snapshot.ts','utf8');assert.match(src,/XMLSerializer/);assert.match(src,/canvas\.width\s*=\s*2000/);assert.ok(!src.includes('fetch('));assert.notEqual(themes.slate.surface,themes.paper.surface);});
