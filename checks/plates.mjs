// Test rays and conditions across the paired captures. Different GPUs can
// make different marks. Compare the images themselves with your eyes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { read, restore } from '../site/letter.js';
import { resolve } from '../site/places.js';
const dir = process.argv[2] ?? 'notes/plates';
const norm = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

function check(pose) {
  const record = JSON.parse(readFileSync(join(dir, pose + '.json'), 'utf8'));
  const { answer, ground, mark, letter, pool, sightline } = record;
  const { choices } = read(letter);
  assert.deepEqual(choices, restore(mark).choices);
  assert.equal(choices.posture, pose);
  const { shore, seat } = resolve(choices);
  assert.equal(answer.seat.eye, seat.eye);
  assert.equal(record.exposures * 2, answer.ticks);
  assert(record.strokes > 0);
  assert.equal(ground.readings.sightline.gap > 0, pose === 'standing');
  if (pose === 'sitting') {
    assert.equal(sightline.water, null);
    assert(Math.abs(sightline.landZ - ground.readings.sightline.firstHit[2]) < .05);
  } else {
    assert(sightline.water.foam);
    assert(sightline.landZ > sightline.water.surfacePoint[2]);
  }
  const { normal: n, surfacePoint: p, reflectedDirection, bedHit, pathLength } = pool.water;
  const incident = [p[0], p[1] - seat.eye, p[2]];
  const d = incident.map((x) => x / Math.hypot(...incident));
  const cos = d.reduce((sum, x, i) => sum + x * n[i], 0);
  const reflected = d.map((x, i) => x - 2 * cos * n[i]);
  const ratio = 1 / 1.333;
  const transmitted = d.map((x, i) =>
    ratio * x - (ratio * cos + Math.sqrt(1 - ratio ** 2 * (1 - cos * cos))) * n[i]
  );
  const hit = p.map((x, i) => x + pathLength * transmitted[i]);
  const reflectionError = norm(reflected, reflectedDirection);
  const refractionError = norm(hit, bedHit);
  const groundError = Math.abs(shore.height(bedHit[0], bedHit[2]) - bedHit[1]);
  console.log(pose, { reflectionError, refractionError, groundError });
  assert(reflectionError < 1e-4 && refractionError < .002 && groundError < .005);
  return record;
}
const a = check('sitting'), b = check('standing');
for (const key of ['clocks', 'sun', 'seed', 'forcing', 'sea', 'pool']) {
  assert.deepEqual(a.answer[key], b.answer[key]);
}
assert.deepEqual(a.ground.readings.basin, b.ground.readings.basin);
assert.equal(a.answer.seat.support, b.answer.seat.support);
assert(a.pool.water.weight > b.pool.water.weight);
assert.deepEqual(read(readFileSync('notes/letter.txt', 'utf8')).choices, restore(b.mark).choices);
