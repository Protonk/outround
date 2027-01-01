import { createWorld, inspect } from './redsky/lib/world.js';
import { proportional } from './redsky/lib/simulation.js';
import { Pool } from './redsky/pool.js';
import { Forest } from './redsky/forest.js';
import { Wash } from './redsky/wash.js';
import { coastGrid, shoreline } from './redsky/inshore.js';
import { instrument, present } from './redsky/instrument.js';
import { resolve } from './places.js';

export function assemble(c) {
  const visit = resolve(c);
  const { place, shore, seat, wanted } = visit;
  if (visit.missing.length) {
    throw Error('Unfurnished visit to ' + wanted.locality + ' (' + visit.missing.join(', ') + ')');
  }
  const { seed, seaLevel, fetch, datum, eye } = seat;
  const { liquid, ...forcing } = wanted.air;
  const pool = new Pool(shore);
  const world = createWorld({
    seed,
    seaLevel,
    fetch,
    datum,
    ...wanted.solar,
    view: { ...place.view, eye },
    air: { ...forcing, weatherModel: instrument.weatherModel },
    liquid,
    exchange: wanted.water.exchange,
    rates: { ...proportional, sea: .35, paint: present.rate },
    pool,
    wash: Wash.on(shore, seaLevel),
    surface: shoreline(shore, seaLevel, pool),
    forest: new Forest(seed, place.plant, shore),
  });
  return { ...visit, world };
}
export function answer({ seat, world: w }) {
  const { n, dy } = coastGrid;
  const i = (n * n - 1) / 2;
  const local = w.local.volume();
  return {
    ...inspect(w),
    seat: { ...seat, eye: w.view.eye, support: seat.support },
    seed: w.seed,
    view: { ...w.view },
    latitude: w.latitude,
    bearing: w.bearing,
    forcing: {
      ...w.weather.forcing,
      liquid: w.fog?.concentration ?? 0,
      exchange: w.exchange,
      fetch: w.sea.fetch,
    },
    windAtEye: Array.from(w.local.wind(0, 0, w.view.eye)),
    columnDepth: local[2 * i + 1] + dy * .5 * local[2 * i],
    coastalAir: w.local.record(),
    wetCells: w.pool.wet.length,
    poolShift: [...w.pool.shift],
    studioC: instrument.studioTemperature,
    prepared: w.prepared === true,
  };
}
