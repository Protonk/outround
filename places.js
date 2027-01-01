import { coast } from './redsky/shore.js';
import { firs } from './redsky/firs.js';
import { locality, request } from './visit.js';

// Rehang the borrowed 1,900 m skyline at 360 m. Keep its bearings,
// amplify its rise toward the right and leave the near stand alone.
function stand(input) {
  firs({
    ...input,
    point(x, y, z, ...material) {
      if (z !== 1900) return input.point(x, y, z, ...material);
      const scale = 360 / z;
      const rise = 1 + 2.4 * Math.min(1, Math.max(0, x / z) * 2);
      input.point(x * scale, y < 0 ? y : y * scale * rise, 360, ...material);
    },
  });
}

// Each entry is a commitment. Supply one shore to the basin, air, wash,
// stand and optics. Ground coordinates are relative to the station.
export const places = {
  'rocks-trees-mountains': {
    seed: 61,
    ground: coast,
    plant: stand,
    source: 'redsky/shore.js + redsky/firs.js',
    seaLevel: -.31,
    fetch: 14000,
    view: { field: 1.16, minWidth: 1.12, horizon: .51, portraitShift: 0, portraitLift: 0 },
    target: [0, -.31, 7],
    limits: (c) => c.posture === 'lying' ? ['room to lie down'] : [],
  },
};
export function gaps(c) {
  const place = places[locality(c)];
  if (!place) return ['ground'];
  return place.limits?.(c) ?? [];
}
export function resolve(c) {
  const wanted = request(c);
  const missing = gaps(c);
  if (!places[wanted.locality]) return { wanted, missing };
  const place = places[wanted.locality];
  const shore = place.ground(place.seed);
  const support = shore.height(0, 0);
  return {
    wanted,
    missing,
    place,
    shore,
    seat: {
      source: place.source,
      seed: place.seed,
      station: [0, 0],
      support,
      datum: shore.datum,
      eye: support + wanted.eyeAboveGround,
      gaze: wanted.gaze,
      seaLevel: place.seaLevel,
      fetch: place.fetch,
    },
  };
}
