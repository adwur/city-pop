import test from 'node:test';import assert from 'node:assert/strict';
import {neighbors} from '../src/network.ts';test('邻域分层、不越过筛选边界',()=>{const e=[{from:'a',to:'b'},{from:'c',to:'b'},{from:'c',to:'d'}],set=new Set(['a','b','c']);assert.deepEqual([...neighbors('a',e,1,set)],['a','b']);assert.deepEqual([...neighbors('a',e,2,set)],['a','b','c']);assert.equal(neighbors('x',e,2,set).size,0);});
