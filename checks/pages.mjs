import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const seen = new Set();
function walk(file) {
  assert(file.startsWith('site/'), file);
  if (seen.has(file)) return;
  seen.add(file);
  const source = readFileSync(file, 'utf8');
  if (file.endsWith('.html')) {
    for (const [, target] of source.matchAll(/<(?:link|script|img)\b[^>]*(?:src|href)="([^"]+)"/g)) {
      assert(!target.includes(':') && !target.startsWith('/'), target);
      walk(join(dirname(file), target));
    }
  }
  if (file.endsWith('.js')) {
    assert.doesNotMatch(source, /\b(?:fetch|import|sendBeacon|WebSocket)\s*\(/, file);
    for (const [, dep] of source.matchAll(/(?:from|import)\s*['"]([.][^'"]+\.js)['"]/g)) {
      walk(join(dirname(file), dep));
    }
  }
  if (file.endsWith('.css')) assert.doesNotMatch(source, /@import|url\(/);
}
walk('site/index.html');
assert(!seen.has('site/study.js'));
assert(!seen.has('site/redsky/profiles.js'));
assert(seen.has('site/redsky/painter.js'));
assert(seen.has('site/redsky/optics.js'));
const initial = seen.size;
walk('site/study.html');
for (const name of ['LICENSE', 'vendor/LICENSE', 'revision.txt']) walk('site/redsky/' + name);
const html = readFileSync('site/index.html', 'utf8');
assert(html.includes('Et voilà le tour ;<br><i>est joué ?</i>'));
const adapter = readFileSync('site/paint.js', 'utf8');
assert.match(adapter, /new Painter\(gpu, width, height, paintOptions\(instrument\)\)/);
assert.match(adapter, /painter\.paint\(optics\.render\(world\), dt, index\)/);
assert(!adapter.includes('letter.js'));
console.log('Local entrance graph', initial, 'files. With study and notices', seen.size);
