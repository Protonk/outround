// The two duration choices never change the opening. Paint each distinct
// set of physical inputs once, sequentially, keeping one WebGL context.
const { launch, pageFor, engine } = require('../tools/browser.cjs');

async function main() {
  const b = await launch();
  try {
    const { page, errors } = await pageFor(b, 'study.html');
    const summary = await page.evaluate(async () => {
      const { readings, bookmark } = await import('./letter.js');
      const { gaps } = await import('./places.js');
      const { enter } = await import('./paint.js');
      const { examine } = await import('./inquiries.js');
      const { answer } = await import('./world.js');
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 400;
      const counts = {};
      for (const c of readings()) {
        if (c.duration !== 'hour' || c.nearly !== 'less' || gaps(c).length) continue;
        const view = enter(canvas, c);
        try {
          const a = answer(view.visit);
          const ray = examine(view);
          const signal = ray.radiance?.reduce((s, v) => s + v, 0);
          const oil = view.painter.film.account();
          const gl = view.optics.gpu.gl;
          if (
            !Number.isFinite(signal) || signal <= 0 || a.ticks !== 0 ||
            !a.sun.vector.every(Number.isFinite) || !(oil.strokes > 0) || gl.getError() !== gl.NO_ERROR
          ) {
            throw Error('Failed opening ' + bookmark(c));
          }
          const key = [c.shore, c.left, c.right, c.posture, ray.water ? 'water' : 'land'].join('/');
          counts[key] = (counts[key] ?? 0) + 1;
        } finally {
          view.dispose();
        }
      }
      return counts;
    });
    if (errors.length) throw Error(errors.join('\n'));
    const total = Object.values(summary).reduce((a, b) => a + b, 0);
    console.log(engine, b.version(), total, 'physical openings', summary);
    if (total !== 72) throw Error('Check the admissions ledger');
    if (
      summary['rocks/trees/mountains/sitting/land'] !== 36 ||
      summary['rocks/trees/mountains/standing/water'] !== 36
    ) throw Error('The borrowed sightline changed');
  } finally {
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
