import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('手机页面使用设备宽度并允许用户放大阅读', () => {
  const markup = readFileSync('ui/index.html', 'utf8');
  const viewport = markup.match(/<meta\b[^>]*name=["']viewport["'][^>]*>/i)?.[0];
  assert.ok(viewport, '缺少 viewport 配置');
  assert.match(viewport, /width\s*=\s*device-width/i);
  assert.doesNotMatch(viewport, /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?:[,"'\s]|$)/i);
  // tests/browser.mjs additionally checks index visibility, selection and real overflow at 390 px.
});
