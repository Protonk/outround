import { ds, nx, Pool } from './redsky/pool.js';
import { resolve } from './places.js';

// The screen faces +z. All y coordinates, including the eye, use pool zero.
export function clearance({ shore, seat }, target, spacing = .005) {
  const [x, y, z] = target;
  if (!target.every(Number.isFinite) || z <= 0 || !Number.isFinite(spacing) || spacing <= 0) {
    throw RangeError('Check the target and step');
  }
  const count = Math.ceil(Math.hypot(x, z) / spacing);
  let minimumEye = -Infinity, gap = Infinity, at = null, firstHit = null;
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const ground = shore.height(t * x, t * z);
    const d = seat.eye + t * (y - seat.eye) - ground;
    if (!Number.isFinite(d)) throw Error('Missing ground');
    minimumEye = Math.max(minimumEye, (ground - t * y) / (1 - t));
    if (d <= 0 && !firstHit) firstHit = [t * x, ground, t * z];
    if (d < gap) {
      gap = d;
      at = [t * x, ground, t * z];
    }
  }
  return { target, spacing, gap, at, firstHit, minimumAboveGround: minimumEye - seat.support };
}

function rest({ shore, seat }) {
  // A conservative screen on one patch just ahead of the seat.
  const samples = [];
  for (let i = -20; i <= 20; i++) for (let j = 0; j <= 16; j++) samples.push(shore.height(i * .05, j * .05));
  const low = Math.min(...samples), high = Math.max(...samples);
  return {
    dryAtRest: seat.support > Math.max(0, seat.seaLevel),
    patch: {
      x: [-1, 1],
      z: [0, .8],
      spacing: .05,
      low,
      high,
      spread: high - low,
      candidate: low > Math.max(0, seat.seaLevel) && high - low <= .10,
    },
  };
}

function components(pool) {
  const wet = new Set(pool.wet), sizes = [];
  while (wet.size) {
    const queue = [wet.values().next().value];
    wet.delete(queue[0]);
    for (const i of queue) for (const j of [i - 1, i + 1, i - nx, i + nx]) if (wet.delete(j)) queue.push(j);
    sizes.push(queue.length);
  }
  return sizes;
}

// Test for a spill even if the solver's edge predicate, depth threshold
// or border would make a wall. Start at every wet cell centre and flood
// the underlying relief at pool level, with four neighbours. The far
// boundary is an explicit seaward test line, the other bounds are unknown.
export function escape(shore, pool, subdivision = 2) {
  if (!Number.isSafeInteger(subdivision) || subdivision < 1) throw RangeError('Use whole subdivisions');
  if (!pool.wet.length) return { result: 'no pool' };
  const step = ds / subdivision;
  const x0 = pool.shift[0] - 2.56 + ds / 2, z0 = pool.shift[1] + 2 + ds / 2;
  const seen = new Set(), queue = [];
  function add(i, j) {
    const k = i + 100000 * j;
    if (seen.has(k)) return;
    seen.add(k);
    const x = x0 + step * i, z = z0 + step * j;
    if (shore.height(x, z) <= 0) queue.push([i, j]);
  }
  for (const i of pool.wet) add((i % nx) * subdivision, Math.floor(i / nx) * subdivision);
  let edge = null;
  for (const [i, j] of queue) {
    const x = x0 + step * i, z = z0 + step * j;
    if (z >= Math.min(23, shore.range[1])) return { result: 'reached sea line', at: [x, z], step };
    if (Math.abs(x - pool.shift[0]) >= 8 || z <= shore.range[0]) {
      edge = [x, z];
      continue;
    }
    add(i - 1, j);
    add(i + 1, j);
    add(i, j - 1);
    add(i, j + 1);
  }
  return { result: edge ? 'left survey' : 'contained', edge, step, area: queue.length * step ** 2 };
}
function basin({ pool, shore }) {
  return {
    shift: pool.shift,
    wet: pool.wet.length,
    area: pool.wet.length * ds ** 2,
    volume: pool.initial,
    components: components(pool),
    spill: escape(shore, pool),
  };
}
export const questions = {
  rest,
  basin,
  sightline: (visit) => clearance(visit, visit.place.target),
};
// All questions run without instantiating any air, forest, GPU or studio.
export function survey(c, tests = questions) {
  const visit = resolve(c);
  const { wanted, missing, seat, shore } = visit;
  if (!shore) return { wanted, missing };
  visit.pool = new Pool(shore);
  const readings = {};
  for (const [name, test] of Object.entries(tests)) readings[name] = test(visit);
  return { wanted, missing, seat, readings };
}

// Read the corresponding camera ray, including mesh, water and atmosphere.
// Optics.probe uses fractional coordinates measured from the upper left.
export function examine({ optics, visit }, target = visit.place.target) {
  const [x, y, z] = target;
  const { size, center } = optics.env;
  const u = center[0] + x / (z * size[0]), v = 1 - center[1] - (y - visit.world.view.eye) / (z * size[1]);
  if (z <= 0 || u < 0 || u >= 1 || v < 0 || v >= 1) return { target, u, v, outside: true };
  const ray = optics.probe(u, v);
  return {
    target,
    u,
    v,
    radiance: ray.radiance,
    landZ: ray.terrainAndDepth[3],
    water: ray.water ?? null,
    fog: ray.fog,
  };
}
