import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects } from '../_src/catalog.mjs';
import { build } from '../_src/build.mjs';
import { checkMirror } from '../_src/check.mjs';
import { render } from '../_src/layout.mjs';

function emptyDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'mess-site-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

// Fictional product sharing the existing campus plate for the test.
const sample = {
  visibility: 'public',
  slug: 'field-notes',
  name: 'Field Notes',
  accent: 'pine',
  cli: 'notes',
  category: 'Local notebook',
  summary: 'Record an observation.',
  art: { file: 'campus.png', width: 1704, height: 1314, caption: 'Campus', alt: 'Campus towers' },
};
const first = projects.find((p) => p.slug === 'shallow-thought');

test('checked-in Pages files match the current public build byte for byte', (t) => {
  const clean = emptyDir(t);
  build(projects, clean);
  checkMirror(clean, fileURLToPath(new URL('../', import.meta.url)));
});

test('direct routes, internal destinations and canonical URLs agree', () => {
  const { routes } = render(projects);
  const titles = new Set();
  for (const [path, html] of routes) {
    assert.ok(html.includes('rel="canonical" href="https://mess-hq.github.io' + path + '"'));
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    assert.match(html, /class="wordmark" href="\/"/);
    for (const [, href] of html.matchAll(/<a [^>]*href="(.*?)"/g)) {
      const url = new URL(href, 'https://mess-hq.github.io' + path);
      if (url.hostname !== 'mess-hq.github.io') continue;
      assert.ok(routes.has(url.pathname), href);
      if (url.hash) assert.ok(routes.get(url.pathname).includes('id="' + url.hash.slice(1) + '"'));
    }
  }
  assert.equal(titles.size, routes.size);
});

test('a draft or missing visibility contributes no files, content or metadata', (t) => {
  const clean = emptyDir(t),
    mixed = emptyDir(t);
  const draft = {
    ...sample,
    visibility: 'draft',
    art: { ...sample.art, file: 'unavailable.png' },
    pages: [{ script: 'hidden.js', render: () => assert.fail('rendered draft') }],
  };
  build([first], clean);
  build([draft, first, { ...draft, visibility: undefined }], mixed);
  checkMirror(clean, mixed);
  writeFileSync(join(mixed, 'stale.html'), 'stale');
  assert.throws(() => checkMirror(clean, mixed), /stale.html/);
  assert.throws(() => build([first], mixed), /empty directory/);
});

test('second and third products get files, directory, navigation and sitemap entries', (t) => {
  const third = { ...sample, name: 'Archive', slug: 'archive', cli: 'arc' };
  for (const catalog of [
    [first, sample],
    [first, sample, third],
  ]) {
    const dir = emptyDir(t);
    const routes = build(catalog, dir);
    const index = routes.get('/');
    assert.ok(routes.get('/field-notes/').includes('data-accent="pine"'));
    const sitemap = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
    assert.equal(index.match(/class="docket"/g).length, catalog.length);
    for (const p of catalog) {
      const path = '/' + p.slug + '/';
      assert.ok(index.includes('Explore ' + p.name));
      assert.ok(index.match(/<nav[^>]*>([^]*?)<\/nav>/)[1].includes('href="' + path + '"'));
      assert.ok(routes.get(path).includes(p.cli));
      assert.ok(sitemap.includes(path + '</loc>'));
    }
  }
});

test('invalid routes, collisions and incomplete content fail the build', () => {
  for (const slug of [undefined, '../draft', 'assets', first.slug, 'UpperCase']) {
    assert.throws(() => render([first, { ...sample, slug }]), /slug/);
  }
  assert.throws(() => render([{ ...first, pages: [...first.pages, first.pages[0]] }]), /route/);
  assert.throws(() => render([{ ...sample, cli: undefined }]), /Missing cli/);
  assert.throws(() => render([{ ...sample, art: undefined }]), /artwork/);
});
