import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Pages serves the repository root. Detect leftover routes or assets even
// when the clean preview looks correct after a removal or slug change.
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (/^[_.]/.test(entry.name) || ['LICENSE', 'README.md'].includes(entry.name)) return [];
    return entry.isDirectory()
      ? files(join(dir, entry.name)).map((path) => join(entry.name, path))
      : [entry.name];
  });
}

export function checkMirror(source, root) {
  const expected = new Set(files(source));
  for (const path of files(root)) {
    if (!expected.delete(path)) throw Error('Unexpected public file: ' + path);
    if (!readFileSync(join(source, path)).equals(readFileSync(join(root, path))))
      throw Error('Stale file: ' + path + ' (run node _src/build.mjs --sync)');
  }
  if (expected.size) throw Error('Missing public files: ' + [...expected].join(', '));
}
