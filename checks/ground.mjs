import assert from 'node:assert/strict';
import { first, options } from '../site/letter.js';
import { places, resolve } from '../site/places.js';
import { escape, questions, survey } from '../site/inquiries.js';
import { answer, assemble } from '../site/world.js';
import { Pool } from '../site/redsky/pool.js';
import { open } from '../site/redsky/soundings/index.js';

const stand = { ...first, posture: 'standing' };
const a = survey(first), b = survey(stand);
assert.equal(a.readings.rest.dryAtRest, true);
assert.equal(a.readings.rest.patch.candidate, false);
assert.deepEqual(a.readings.basin, b.readings.basin);
assert.deepEqual(a.readings.basin.components, [971, 1]);
assert.equal(a.readings.basin.spill.result, 'contained');
assert(a.readings.sightline.gap < -.07 && b.readings.sightline.gap > .10);
assert(Math.abs(a.seat.support - a.seat.datum) > .09);
assert.equal(a.seat.eye - a.seat.support, 1);
const { shore } = resolve(first);
const pool = new Pool(shore);
assert.equal(escape(shore, pool, 8).result, 'contained');
// Deliberately bypass the mask with an open channel on the same relief.
const leak = { ...shore, height: (x, z) => Math.abs(x) < .15 && z > 3 ? -.4 : shore.height(x, z) };
assert.equal(escape(leak, pool).result, 'reached sea line');
const waiting = { ...first, shore: 'sand' };
assert.deepEqual(survey(waiting).missing, ['ground']);
assert.throws(() => assemble(waiting), /Unfurnished/);
assert.throws(() => assemble({ ...first, posture: 'lying' }), /room to lie down/);
const scout = survey(first, { ...questions, rim: ({ shore }) => shore.height(0, 4.87) });
assert.equal(scout.readings.rim, a.readings.sightline.at[1]);

function prepared(c) {
  const trip = assemble(c);
  trip.world.prepare();
  return trip;
}
const sitting = prepared(first), standing = prepared(stand);
const initial = answer(sitting);
assert.deepEqual(initial.pool, answer(standing).pool);
assert.deepEqual(initial.sea, answer(standing).sea);
assert.deepEqual(sitting.world.forest.geometry, standing.world.forest.geometry);
assert.deepEqual(sitting.shore.survey().relief, standing.shore.survey().relief);
assert(Math.abs(answer(standing).view.eye - initial.view.eye - .6) < 1e-12);
assert.equal(initial.ticks, 0);
assert.equal(initial.sun.angle, 16);
assert(initial.sun.vector[2] < -.95);
assert(answer(prepared({ ...first, sun: 'ahead' })).sun.vector[2] > .95);
assert.equal(answer(prepared({ ...first, sun: 'overhead' })).sun.angle, 90);
assert.deepEqual(initial, answer(prepared({ ...first, duration: 'minute', nearly: 'longer' })));
const readings = [];
for (const air of options(first, 'air')) {
  for (const warmth of options(first, 'warmth')) {
    const v = prepared({ ...first, warmth, air });
    const state = answer(v);
    assert.equal(state.studioC, 19);
    assert.equal(state.forcing.temperature, v.wanted.air.temperature);
    assert.equal(state.forcing.liquid, v.wanted.air.liquid);
    assert.equal(state.forcing.wind, v.wanted.air.wind);
    assert.deepEqual(state.seat, initial.seat);
    assert(Math.abs(state.pool.error) < 1e-12);
    assert(Math.abs(state.coastalAir.residual) < 1e-9);
    const speed = Math.hypot(...state.windAtEye);
    if (air === 'calm') assert(speed < 1);
    if (air === 'breeze') assert(speed > 4);
    if (air === 'fog') assert(state.columnDepth > .1);
    readings.push({
      air,
      warmth,
      t: state.forcing.temperature,
      speed,
      vapor: state.coastalAir.vapor,
      liquid: state.coastalAir.liquid,
      depth: state.columnDepth,
    });
  }
}
console.table(readings);
const run = open(sitting.world);
try {
  const data = run.watch.sample((w) => w.local.wind(0, 0, w.view.eye));
  run.advanceSync(1);
  assert.equal(data.history().length, 15);
  assert.equal(run.stats().tick, 30);
  assert.equal(run.stats().step, 60);
  assert(Math.abs(run.stats().clocks.sea - .35) < 1e-12);
  assert.deepEqual(answer(sitting), initial);
} finally {
  run.close();
}

// Exercise a new supplier without granting a second locality in the book.
let given, received;
places['sand-trees-mountains'] = {
  ...places[a.wanted.locality],
  seed: 62,
  ground: (seed) => (given = places[a.wanted.locality].ground(seed)),
  plant: (input) => {
    received = input.shore;
  },
};
try {
  const extra = prepared(waiting);
  assert.equal(given, received);
  assert.equal(extra.shore, given);
  assert.equal(extra.world.seed, 62);
  assert.deepEqual(extra.world.pool.depth, new Pool(given).depth);
  assert.notEqual(answer(extra).seat.support, initial.seat.support);
} finally {
  delete places['sand-trees-mountains'];
}
console.log('Ground, openings, transfer to a sounding and trial supplier agree.');
