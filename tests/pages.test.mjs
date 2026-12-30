// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, readdirSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {preparePages, revision} from '../scripts/prepare-pages.mjs';

const root = new URL('../dist/', import.meta.url);

test('the revision tracks nested imports and binary assets independently of directory order', () => {
  const files = new Map([['index.html', 'home'], ['record.mjs', 'a'], ['car.png', Buffer.from([1])]]);
  const first = revision(files);
  assert.equal(first, revision(new Map([...files].reverse())));
  assert.notEqual(first, revision(new Map(files).set('record.mjs', 'b')));
  assert.notEqual(first, revision(new Map(files).set('car.png', Buffer.from([2]))));
});

test('Pages builds a separate site with a single revision across the module graph', t => {
  const temp = mkdtempSync(join(tmpdir(), 'tascabit-pages-'));
  t.after(() => rmSync(temp, {recursive:true, force:true}));
  const output = join(temp, 'site');
  const id = preparePages(output);
  assert.match(id, /^[0-9a-f]{16}$/);
  assert.throws(() => preparePages(output), {code:'EEXIST'});
  const read = path => readFileSync(join(output, path), 'utf8');
  const paths = readdirSync(root, {recursive:true}).sort();
  assert.deepEqual(readdirSync(output, {recursive:true}).sort(), paths);
  const suffix = '?v=' + id;
  function check(link) {
    const [path, query] = link.split('?');
    assert.ok(paths.includes(path.replace(/^\.\//, '')), link);
    assert.deepEqual(new URLSearchParams(query).getAll('v'), [id], link);
  }
  for (const path of paths) {
    if (path.endsWith('.html')) {
      for (const [,link] of read(path).matchAll(/(?:src|href)="([^"]+)"/g)) {
        if (!link.startsWith('#') && !link.startsWith('installa-') && !link.includes('?icona=')) check(link);
      }
    } else if (/\.m?js$/.test(path)) {
      for (const [,link] of read(path).matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)) check(link);
    } else if (path.endsWith('.css')) {
      for (const [,link] of read(path).matchAll(/url\(['"]?([^)'"]+)/g)) check(link);
    } else if (path.endsWith('.webmanifest')) {
      const manifest = JSON.parse(read(path));
      const original = JSON.parse(readFileSync(new URL(path, root)));
      for (const icon of manifest.icons) check(icon.src);
      assert.equal(manifest.id, original.id);
      assert.equal(manifest.scope, original.scope);
      assert.equal(manifest.start_url, original.start_url);
      assert.ok(read('installa-' + path.split('.')[0] + '.html').includes('data-start="' + manifest.start_url + '"'));
    }
  }

  assert.ok(read('language.mjs').includes('./languages/en.json' + suffix));
  assert.ok(read('app-icon.js').includes('heart.webmanifest' + suffix));
  assert.ok(read('checkpoint.mjs').includes('a[href="index.html' + suffix + '"]'));
  for (const file of ['racing.mjs', 'racing-home.mjs']) {
    assert.ok(read(file).includes('racing.html?theme=metropolis&v=' + id));
  }
  assert.ok(read('racing-home.mjs').includes("'.webp" + suffix + "'"));
  assert.ok(read('riviera-art.mjs').includes('riviera/panorama.webp' + suffix));
  assert.ok(read('metropolis-art.mjs').includes('metropolis/atlas.png' + suffix));
  assert.ok(!read('blocks.html').includes('blocks.js?v=2"'));
  assert.ok(read('blocks.html').includes('blocks.js' + suffix));
  assert.ok(!readFileSync(new URL('index.html', root), 'utf8').includes(suffix));
});
