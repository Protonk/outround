// Capture wet oil and its metered source at the same exposure.
// Run from the project root after preparing the pinned modules.
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { launch, pageFor, engine } = require('./browser.cjs');
const out = process.argv[2] || '.work/plates';
const exposures = Number(process.env.EXPOSURES ?? 0);
const changes = Object.fromEntries(process.argv.slice(3).map((s) => s.split('=')));
const poses = process.env.POSES?.split(',') ?? ['sitting', 'standing'];
async function capture() {
  if (!Number.isSafeInteger(exposures) || exposures < 0) throw RangeError('Use whole exposures');
  const b = await launch();
  try {
    const { page, errors } = await pageFor(b, 'study.html');
    mkdirSync(out, { recursive: true });
    for (const pose of poses) {
      const { png, ...account } = await page.evaluate(async ({ pose, changes, exposures }) => {
        const { first, print, bookmark } = await import('./letter.js');
        const { enter } = await import('./paint.js');
        const { answer } = await import('./world.js');
        const { examine, survey } = await import('./inquiries.js');
        const c = { ...first, ...changes, posture: pose };
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 500;
        const view = enter(canvas, c);
        try {
          for (let i = 0; i < exposures; i++) view.advance();
          const png = {};
          for (const mode of ['oil', 'light']) {
            view.show(mode === 'light');
            png[mode] = canvas.toDataURL().split(',')[1];
          }
          const pool = examine(view, [0, 0, 3.8]);
          const bed = pool.water?.bedHit;
          return {
            png,
            exposures,
            letter: print(c),
            mark: bookmark(c),
            ground: survey(c),
            answer: answer(view.visit),
            sightline: examine(view),
            pool,
            bedError: bed ? bed[1] - view.visit.shore.height(bed[0], bed[2]) : null,
            strokes: view.painter.film.account().strokes,
          };
        } finally {
          view.dispose();
        }
      }, { pose, changes, exposures });
      for (const [mode, data] of Object.entries(png)) {
        writeFileSync(join(out, pose + '-' + mode + '.png'), Buffer.from(data, 'base64'));
      }
      writeFileSync(
        join(out, pose + '.json'),
        JSON.stringify({ engine, version: b.version(), ...account }, null, 2) + '\n',
      );
      console.log(
        pose,
        account.sightline.landZ,
        account.sightline.water?.surfacePoint,
        account.pool.water?.bedHit,
        account.bedError,
      );
    }
    if (errors.length) throw Error(errors.join('\n'));
  } finally {
    await b.close();
  }
}
capture().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
