import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';test('窄屏具有局部滚动图面与节点索引',()=>{const css=fs.readFileSync('ui/style.css','utf8');assert.match(css,/\.mobileIndex\{display:block/);assert.match(css,/#canvas\{max-width:100%;overflow:auto/);});
