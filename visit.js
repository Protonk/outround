import { valid } from './letter.js';

// Obligations, independent of any renderer. Metres, seconds, degrees Celsius.
// Directions are relative to +z. The equator admits the zenith at the equinox.
export const eyes = { lying: .24, sitting: 1, standing: 1.6 };
const sun = {
  ahead: { elevation: 16, bearing: 0 },
  overhead: { elevation: 90, bearing: 0 },
  behind: { elevation: 16, bearing: Math.PI },
};
const warmth = { warm: 24, mild: 16, cold: 5 };
const air = {
  fog: { wind: 2, humidity: .06, liquid: 1 },
  mist: { wind: 2, humidity: 0, liquid: .042 },
  breeze: { wind: 12, humidity: -.03, liquid: 0 },
  calm: { wind: .2, humidity: -.03, liquid: 0 },
};
const minutes = { minute: 1, hour: 60 };
const fraction = { longer: 1.25, less: .75 };
export const locality = ({ shore, left, right }) => [shore, left, right].join('-');
export function request(c) {
  if (!valid(c)) throw RangeError('Unrecognised reading');
  const { shore, left, right } = c;
  return {
    edition: 1,
    locality: locality(c),
    land: { shore, left, right },
    support: 'dry ground at the station',
    eyeAboveGround: eyes[c.posture],
    gaze: [0, 0, 1],
    solar: { latitude: 0, ...sun[c.sun] },
    air: { temperature: warmth[c.warmth], ...air[c.air] },
    water: { basin: 'closed', exchange: false },
    start: 0,
    notice: 60 * minutes[c.duration] * fraction[c.nearly],
  };
}
