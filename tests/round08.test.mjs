import test from 'node:test';import assert from 'node:assert/strict';
import {pin,encode,decode,initial} from '../src/state.ts';test('双固定去重撤销，替换最早项并从链接还原',()=>{let p=pin(pin([],'a'),'b');assert.deepEqual(p,['a','b']);assert.deepEqual(pin(p,'c'),['b','c']);assert.deepEqual(pin(p,'a'),['b']);assert.deepEqual(decode(encode({...initial,pins:p})).pins,p);});
