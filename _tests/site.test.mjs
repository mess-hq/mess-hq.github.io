import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
  assert.throws(() => render([{ ...first, motto: undefined }]), /motto/);
});

const vox = projects.find((p) => p.slug === 'xenovox');

test('Xenovox has four public destinations and two overview actions', (t) => {
  const dir = emptyDir(t);
  const routes = build(projects, dir);
  const sitemap = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
  const home = routes.get('/xenovox/');
  const paths = ['/xenovox/', '/xenovox/dispatches/001/', '/xenovox/docs/', '/xenovox/support/'];
  assert.deepEqual([...routes.keys()].filter((path) => path.startsWith('/xenovox/')), paths);
  for (const path of paths) {
    const html = routes.get(path);
    assert.ok(sitemap.includes(path + '</loc>'));
    assert.match(html, /Communications Division/);
    assert.doesNotMatch(html, /github\.com|download|private preview|<a [^>]*href="https?:/i);
    if (path !== '/xenovox/') assert.match(html, /class="control back" href="\/xenovox\/"/);
  }
  assert.match(routes.get('/'), /Project &nbsp; 02[^]*Explore Xenovox/);
  assert.match(home, /Xeno<em>vox<\/em>/);
  assert.match(home, /Fig\. 02 &nbsp; \/ &nbsp; Agent switchboard/);
  assert.match(home, /class="note".*href="\/xenovox\/support\/"/);
  assert.equal(home.match(/class="actions">(.*?)<\/div>/)[1].match(/<a /g).length, 2);
  assert.match(home, /href="\/xenovox\/dispatches\/001\/">Try the demo/);
  assert.match(home, /href="\/xenovox\/dispatches\/001\/">Connect a line/);
});

test('publication controls files while availability only controls the stamp', (t) => {
  const clean = emptyDir(t);
  const hidden = emptyDir(t);
  build([first], clean);
  build([first, { ...vox, visibility: 'draft', availability: 'released' }], hidden);
  checkMirror(clean, hidden);

  const upcoming = render([first, { ...vox, availability: 'coming-soon' }]).routes;
  const released = render([first, { ...vox, availability: 'released' }]).routes;
  const stamp = ' <span class="availability">Coming soon</span>';
  assert.deepEqual([...upcoming.keys()], [...released.keys()]);
  for (const [path, html] of upcoming) {
    assert.equal(html.includes(stamp), path === '/' || path === '/xenovox/');
    assert.equal(html.replace(stamp, ''), released.get(path));
    assert.doesNotMatch(released.get(path), /Coming soon/i);
  }
  assert.throws(() => render([{ ...vox, availability: 'unknown' }]), /availability/);
});

test('the inline wordmark and optional copy remain escaped', () => {
  const unsafe = '<tag>&"';
  const page = { path: 'info/', note: unsafe, label: unsafe, render: () => '' };
  const product = {
    ...sample, name: 'Example' + unsafe, italicSuffix: unsafe, pages: [page],
    footer: { division: unsafe, slogan: unsafe },
  };
  const home = render([product]).routes.get('/field-notes/');
  assert.doesNotMatch(home, /<tag>/);
  assert.match(home, /Example<em>&lt;tag>&amp;&quot;<\/em>/);
  assert.throws(() => render([{ ...product, italicSuffix: 'other' }]), /suffix/);
});

test('the verified idle portrait appears only beside the public Shallow Thought motto', (t) => {
  const dir = emptyDir(t);
  const routes = build(projects, dir);
  const file = 'shallow-thought-idle.png';
  const image = readFileSync(join(dir, 'assets', file));
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const digest = createHash('sha256').update(image).digest('hex');
  assert.ok(readme.includes(digest), 'portrait must match its documented SHA-256');
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [512, 512]);
  for (const [route, html] of routes) {
    assert.equal(html.split(file).length - 1, route === '/shallow-thought/' ? 1 : 0, route);
  }
  const home = routes.get('/shallow-thought/');
  assert.match(home, /class="quip"><img class="portrait" src="\/assets\/shallow-thought-idle\.png" width="512" height="512" alt="">The second greatest/);
  assert.match(home, /<img src="\/assets\/research-terminal\.png"/);
  assert.match(home, /href="\/shallow-thought\/cases\/001\/"/);

  const visible = emptyDir(t);
  const hidden = emptyDir(t);
  build([vox], visible);
  build([vox, { ...first, visibility: 'draft' }, { ...first, visibility: undefined }], hidden);
  checkMirror(visible, hidden);
  assert.throws(() => readFileSync(join(hidden, 'assets', file)), { code: 'ENOENT' });
});
