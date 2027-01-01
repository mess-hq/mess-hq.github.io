import { checkMirror } from './check.mjs';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { projects } from './catalog.mjs';
import { render, origin } from './layout.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const assets = join(root, 'assets');
const preview = join(root, '_site');

export function build(catalog, destination, assetDir = assets) {
  mkdirSync(destination, { recursive: true });
  if (readdirSync(destination).length) throw Error('Build into an empty directory: ' + destination);
  // A returning visitor can receive new HTML while the previous CSS is still cached.
  const css = readFileSync(join(assetDir, 'design.css'));
  const version = createHash('sha256').update(css).digest('hex').slice(0, 12);
  const site = render(catalog, version);
  const files = new Set(['design.css', 'campus.png', 'MESS-sunburst.svg', 'paper-grain.png']);
  for (const font of readdirSync(join(assets, 'fonts'))) files.add('fonts/' + font);
  for (const p of site.projects) {
    if (p.script) files.add(p.script);
    files.add(p.art.file);
    if (p.portrait) files.add(p.portrait);
    if (p.art.retina) files.add(p.art.retina);
    for (const page of p.pages) if (page.script) files.add(page.script);
  }

  for (const file of files) {
    if (!/^(fonts\/)?[\w-]+\.[\w]+$/.test(file)) throw Error('Invalid asset: ' + file);
    cpSync(join(assetDir, file), join(destination, 'assets', file));
  }

  for (const [route, html] of site.routes) {
    const file = join(destination, route, 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  }
  const urls = [...site.routes.keys()].map((path) => `  <url><loc>${origin}${path}</loc></url>`);
  writeFileSync(
    join(destination, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
  );
  return site.routes;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  rmSync(preview, { recursive: true, force: true });
  const routes = build(projects, preview);
  // Branch-based Pages reads the root. Only mirror generated documents.
  if (process.argv.includes('--sync')) {
    for (const path of [...routes.keys()].map((route) => route + 'index.html').concat('sitemap.xml')) {
      cpSync(join(preview, path), join(root, path));
    }
    checkMirror(preview, root);
  }
  console.log('Built _site:', [...routes.keys()].join(' '));
}
