// Copy committed modules, including transitive imports, from one immutable tree.
// A neighbouring checkout is optional. Its working files never enter a build.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative, resolve } from 'node:path';

const revision = '0b4630c692c4d2f015e34b615ca52436a9a465aa';
const remote = 'https://github.com/Protonk/redsky.git';
const cache = '.work/source';
const source = process.argv[2] || cache;
const git = (...args) => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8' });
if (source === cache) {
  mkdirSync(cache, { recursive: true });
  if (!existsSync(join(cache, '.git'))) git('init', '-q');
  if (!git('rev-parse', '--disambiguate=' + revision).trim()) {
    git('fetch', '--depth=1', '--no-tags', remote, revision);
  }
}
if (git('rev-parse', '--verify', revision + '^{commit}').trim() !== revision) throw Error('Wrong revision');
const base = 'site/redsky';
const files = new Map();
function borrow(path, original = 'site/' + path) {
  if (files.has(path)) return;
  if (path.startsWith('..') || !/^[\w./-]+$/.test(path)) throw Error('Invalid module ' + path);
  const content = git('show', revision + ':' + original);
  files.set(path, content);
  if (path.endsWith('.js')) {
    for (const [, dep] of content.matchAll(/(?:from|import)\s*['"](\.[^'"]+\.js)['"]/g)) {
      borrow(normalize(join(dirname(path), dep)));
    }
  }
}
for (
  const path of [
    'lib/world.js',
    'lib/simulation.js',
    'lib/air/air-grid.js',
    'shore.js',
    'firs.js',
    'forest.js',
    'wash.js',
    'pool.js',
    'inshore.js',
    'instrument.js',
    'optics.js',
    'gpu.js',
    'painter.js',
    ...(process.argv.includes('--web') ? [] : ['soundings/index.js']),
    'vendor/LICENSE',
  ]
) borrow(path);
borrow('LICENSE', 'LICENSE');
files.set('revision.txt', remote + '\n' + revision + '\n');
if (existsSync(base)) {
  for (const entry of readdirSync(base, { recursive: true, withFileTypes: true })) {
    const path = join(entry.parentPath, entry.name);
    if (entry.isFile() && !files.has(relative(resolve(base), resolve(path)))) unlinkSync(path);
  }
}
for (const [path, content] of files) {
  const out = join(base, path);
  mkdirSync(dirname(out), { recursive: true });
  if (!existsSync(out) || readFileSync(out, 'utf8') !== content) writeFileSync(out, content);
}
console.log(files.size, 'Red Sky files from', revision);
