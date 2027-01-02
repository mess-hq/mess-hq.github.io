import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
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

test('each page requests the version of the stylesheet shipped with it', (t) => {
  const dir = emptyDir(t);
  const routes = build(projects, dir);
  const css = readFileSync(join(dir, 'assets', 'design.css'));
  const version = createHash('sha256').update(css).digest('hex').slice(0, 12);
  for (const [path, html] of routes) {
    assert.ok(html.includes(`href="/assets/design.css?v=${version}"`), path);
  }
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

test('Second Look appears as Project 03 with a self-contained review and manual', (t) => {
  const dir = emptyDir(t);
  const routes = build(projects, dir);
  const index = routes.get('/');
  const home = routes.get('/second-look/');
  const stamp = '<span class="availability">Coming soon</span>';
  assert.ok(index.includes('href="/second-look/">Second Look <code>why</code> ' + stamp));
  assert.ok(home.includes(stamp));
  assert.match(home, /Second <em>Look<\/em>/);
  assert.match(index, /Explore Second Look/);
  assert.match(home, /Fig\. 03 &nbsp; \/ &nbsp; Code inspection station/);
  const sitemap = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
  for (const path of ['/second-look/', '/second-look/reviews/001/', '/second-look/docs/']) {
    assert.ok(sitemap.includes(path + '</loc>'));
    assert.match(routes.get(path), /<title>[^<]*Second Look · Ministry/);
    assert.match(routes.get(path), /<nav aria-label="Second Look">/);
    assert.doesNotMatch(routes.get(path), /github\.com|download|<a [^>]*href="https?:/i);
  }
  const review = routes.get('/second-look/reviews/001/');
  assert.match(review, /src="\/assets\/review\.js"/);
  assert.equal(review.match(/data-story=/g).length, 2);
  assert.equal(review.match(/data-example=/g).length, 6);
  assert.equal(review.match(/<summary>Why\?/g).length, 6);
  assert.equal(review.match(/>Before<\/h3>/g).length, 6);
  assert.equal(review.match(/>This PR<\/h3>/g).length, 6);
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

test('only the Shallow Thought overview uses the illustrated employee', (t) => {
  const out = emptyDir(t);
  const routes = build(projects, out);
  const { file, width, height, alt } = first.art;
  assert.equal(file, 'shallow-thought-hero.webp');
  assert.ok(!existsSync(join(out, 'assets', 'shallow-thought-idle.png')));
  assert.equal(first.art.retina, undefined);
  const image = readFileSync(join(out, 'assets', file));
  assert.equal(
    createHash('sha256').update(image).digest('hex'),
    '1bdebf4cfd25182d8873932b9fa84acc42f01f5f1f3aa2d79246c8e4ceac72f4',
    'the build must preserve the approved Fig. 01 WebP',
  );
  // VP8X stores the alpha flag and the canvas dimensions minus one.
  assert.equal(image.toString('ascii', 8, 16), 'WEBPVP8X');
  assert.ok(image[20] & 0x10, 'transparent background');
  assert.equal(image.readUIntLE(24, 3) + 1, width);
  assert.equal(image.readUIntLE(27, 3) + 1, height);

  for (const [path, html] of routes) {
    assert.doesNotMatch(html, /research-terminal|shallow-thought-idle/);
    assert.equal(html.split(file).length - 1, path === '/shallow-thought/' ? 1 : 0, path);
  }
  const page = routes.get('/shallow-thought/');
  assert.match(page, /<p class="quip">The second greatest computer of all time\.<\/p>/);
  assert.match(page, /href="\/shallow-thought\/cases\/001\/"/);
  assert.match(page, /Fig\. 01 &nbsp; \/ &nbsp; Research terminal/);
  assert.match(page, /<figure class="rig">\s*<img src="\/assets\/shallow-thought-hero\.webp"/);
  assert.equal(page.match(/<main>[^]*?<\/main>/)[0].match(/<img /g).length, 1);
  assert.ok(page.includes(`width="${width}" height="${height}" alt="${alt}"`));

  const hidden = emptyDir(t);
  build([{ ...first, visibility: 'draft' }, vox], hidden);
  assert.ok(!existsSync(join(hidden, 'assets', file)));
});

test('an optional portrait belongs only to its public project and requires a motto', (t) => {
  // Borrow a local file from a project outside this catalog to test asset copying.
  const portrait = vox.art.file;
  const product = { ...sample, portrait, motto: 'Keep notes.' };
  assert.throws(() => render([{ ...product, motto: undefined }]), /motto/);

  const dir = emptyDir(t);
  const routes = build([first, product], dir);
  const image = readFileSync(join(dir, 'assets', portrait));
  assert.deepEqual(image, readFileSync(new URL('../assets/' + portrait, import.meta.url)));
  for (const [path, html] of routes) {
    assert.equal(html.split(portrait).length - 1, path === '/field-notes/' ? 1 : 0, path);
  }
  const home = routes.get('/field-notes/');
  assert.ok(home.includes(`<p class="quip"><img class="portrait" src="/assets/${portrait}" width="512" height="512" alt="">Keep notes.</p>`));

  const visible = emptyDir(t);
  const hidden = emptyDir(t);
  build([first], visible);
  build([first, { ...product, visibility: 'draft' }, { ...product, visibility: undefined }], hidden);
  checkMirror(visible, hidden);
  assert.ok(!existsSync(join(hidden, 'assets', portrait)));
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
