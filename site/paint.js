import { GPU } from './redsky/gpu.js';
import { Optics } from './redsky/optics.js';
import { Painter } from './redsky/painter.js';
import { instrument, paintOptions } from './redsky/instrument.js';
import { assemble } from './world.js';

// Same sequence as Red Sky's independent host. Only the optical pass has
// access to the model. The painter receives light and its own clock.
export function enter(canvas, c) {
  const gpu = new GPU(canvas);
  try {
    const visit = assemble(c);
    const { world, shore } = visit;
    world.terrain = shore.survey();
    const { width, height } = canvas;
    const optics = new Optics(gpu, world, width, height, { haze: 1, opacity: instrument.opacity });
    const painter = new Painter(gpu, width, height, paintOptions(instrument));
    let stage = 0;
    const expose = (dt, index = -1) => painter.paint(optics.render(world), dt, index);
    world.prepare((dt) => expose(dt, stage++));
    return {
      visit,
      optics,
      painter,
      advance() {
        expose(world.exposure());
      },
      show(light) {
        if (light) painter.reference(optics.light);
        else painter.show();
      },
      dispose() {
        gpu.dispose();
      },
    };
  } catch (error) {
    gpu.dispose();
    throw error;
  }
}
