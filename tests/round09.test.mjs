import test from 'node:test';import assert from 'node:assert/strict';
import {inside} from '../src/lasso.ts';test('自由圈选覆盖凹多边形、外部与退化输入',()=>{const poly=[[0,0],[8,0],[8,8],[4,3],[0,8]].map(([x,y])=>({x,y}));assert.ok(inside({x:2,y:2},poly));assert.ok(!inside({x:4,y:6},poly));assert.ok(!inside({x:0,y:0},[]));});
