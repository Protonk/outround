import assert from 'node:assert/strict';
import {
  bookmark,
  choose,
  first,
  keys,
  options,
  print,
  prospects,
  read,
  readings,
  repairs,
  restore,
} from '../site/letter.js';
import { gaps } from '../site/places.js';
import { locality, request } from '../site/visit.js';

const places = new Map(Array.from(prospects(), (c) => [locality(c), { open: 0, awaiting: {} }]));
const seen = new Set();
const counts = {};
for (const c of readings()) {
  const passage = print(c);
  assert(!seen.has(passage));
  seen.add(passage);
  assert.deepEqual(read(passage), { ok: true, choices: c });
  assert.deepEqual(restore(bookmark(c)).choices, c);
  const wanted = request(c);
  const group = places.get(wanted.locality);
  assert(group);
  assert.equal(wanted.start, 0);
  assert([45, 75, 2700, 4500].includes(wanted.notice));
  assert(wanted.eyeAboveGround > 0);
  assert.deepEqual(wanted.gaze, [0, 0, 1]);
  assert.equal(wanted.water.exchange, false);
  assert(Object.values({ ...wanted.solar, ...wanted.air }).every(Number.isFinite));
  const missing = gaps(c);
  const kind = missing.join(', ') || 'open';
  counts[kind] = (counts[kind] ?? 0) + 1;
  if (!missing.length) group.open++;
  else group.awaiting[kind] = (group.awaiting[kind] ?? 0) + 1;
}
assert.equal(seen.size, 20736);
assert.equal(places.size, 48);
for (const group of places.values()) {
  assert.equal(group.open + Object.values(group.awaiting).reduce((x, y) => x + y, 0), 432);
}
assert.equal(counts.open, 288);
assert.deepEqual(read(print(first).replaceAll("'", '’').replace(/\s+/g, '\n  ')).choices, first);
assert.deepEqual(read(print(first).split('\n\n').slice(0, 4).join(' ')).choices, first);
for (
  const bad of [
    '',
    'a minute',
    print(first) + ' ...',
    print(first).replace('sitting', 'perched'),
    print(first).replace('the mountains rise beyond the water', 'the trees follow the shore'),
  ]
) assert(!read(bad).ok);
assert.equal(read(print(first).replace('sitting', 'perched')).offset, 5);
assert(!restore('#2/standing'));
assert(!restore(bookmark(first).replace('/rocks/', '/constructor/')));
assert.deepEqual(choose(first, 'left', 'mountains'), { ...first, left: 'mountains', right: 'trees' });
assert.equal(choose(first, 'left', 'cliffs').right, 'mountains');
assert.throws(() => choose(first, 'right', 'trees'));
for (const key of keys) {
  for (const id of options(first, key)) {
    const next = request(choose(first, key, id));
    const changed = Object.keys(next).filter((k) =>
      JSON.stringify(request(first)[k]) !== JSON.stringify(next[k])
    );
    const expected = {
      posture: ['eyeAboveGround'],
      sun: ['solar'],
      air: ['air'],
      warmth: ['air'],
      nearly: ['notice'],
      duration: ['notice'],
    }[key] ?? ['locality', 'land'];
    assert.deepEqual(changed, id === first[key] ? [] : expected);
  }
}
console.log(seen.size, 'readings across', places.size, 'prospects', counts);
if (process.argv.includes('--ledger')) {
  console.table([...places].map(([place, { open, awaiting }]) => ({ place, open, ...awaiting })));
}

for (
  const phrase of [
    'sitting',
    'among the rocks',
    'at my back',
    'sure is warm',
    'a little mist',
    'the trees recede into the distance',
    'the mountains rise beyond the water',
    'an hour',
    'a little less',
  ]
) {
  const bad = print(first).replace(phrase, 'something else');
  assert(repairs(bad, read(bad)).some((option) => option.passage === print(first)), phrase);
}
