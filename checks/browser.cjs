const assert = require('node:assert/strict');
const { launch, pageFor, root, engine } = require('../tools/browser.cjs');

function measure() {
  const stats = globalThis.audit = { gpu: 0, frames: 0, deleted: 0 };
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
    if (kind === 'webgl2') stats.gpu++;
    return original.call(this, kind, ...args);
  };
  const remove = WebGL2RenderingContext.prototype.deleteProgram;
  WebGL2RenderingContext.prototype.deleteProgram = function (program) {
    stats.deleted++;
    return remove.call(this, program);
  };
  const schedule = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (fn) =>
    schedule.call(globalThis, (t) => {
      stats.frames++;
      fn(t);
    });
  // Keep the developer's clipboard intact.
  Object.defineProperty(navigator, 'clipboard', {
    value: {
      writeText: (text) => {
        stats.copy = text;
      },
    },
  });
}
const state = (p) => p.evaluate(async () => (await import('./door.js')).inspectVisit());
const audit = (p) => p.evaluate(() => globalThis.audit);
async function pick(p, key, id, touch = false) {
  const action = touch ? 'tap' : 'click';
  await p.locator('[data-key=' + key + ']')[action]();
  await p.locator('[data-id=' + id + ']')[action]();
}
async function enter(p) {
  await p.click('#again');
  await p.waitForSelector('canvas');
  const r = await p.locator('canvas').boundingBox();
  assert(r.x > 0 && r.y > 0 && r.width < p.viewportSize().width);
  return state(p);
}
async function exchange(b) {
  const a = await pageFor(b, '', { reducedMotion: 'reduce' }, measure);
  const mobile = await pageFor(b, '', {
    viewport: { width: 360, height: 720 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  }, measure);
  const p = a.page, q = mobile.page;
  assert.notEqual(p.context(), q.context());
  assert.equal(await p.locator('.word').count(), 6);
  const initial = a.requests.length;
  await p.context().setOffline(true);
  await pick(p, 'posture', 'standing');
  await pick(p, 'warmth', 'mild');
  await pick(p, 'duration', 'minute');
  assert.equal(await p.locator('.sure').evaluate((el) => el.offsetWidth), 0);
  await p.click('#copy');
  const passage = (await audit(p)).copy;
  assert.equal((await p.locator('#letter').innerText()).replace(/\s+/g, ' '), passage.replace(/\s+/g, ' '));
  assert(!passage.includes('sure'));
  assert.equal((await audit(p)).gpu, 0);
  assert.equal((await audit(p)).frames, 0);
  assert.equal(mobile.page.url(), root);
  const mobileRequests = mobile.requests.length;
  await q.tap('#bring');
  await q.fill('#passage', passage.replaceAll("'", '’').replaceAll(' ', '  '));
  await q.tap('#accept');
  assert.equal(await q.locator('#again').isEnabled(), true);
  const A = await enter(p);
  const B = await enter(q);
  assert.deepEqual(A, B);
  assert.equal(A.ticks, 0);
  assert.equal(A.forcing.temperature, 16);
  assert(A.seat.eye > 1.7);
  assert.equal(await p.innerText('#pause'), 'Continue');
  await q.click('#return');
  await q.waitForSelector('#again');
  await pick(q, 'posture', 'sitting', true);
  await pick(q, 'duration', 'hour', true);
  await pick(q, 'warmth', 'warm', true);
  await pick(q, 'duration', 'minute', true);
  await pick(q, 'warmth', 'mild', true);
  await pick(q, 'posture', 'standing', true);
  assert.deepEqual(await enter(q), A);
  assert.equal(mobile.requests.length, mobileRequests);
  await q.close();
  await p.goBack();
  await p.waitForSelector('#again');
  assert.equal(await state(p), null);
  assert((await audit(p)).deleted > 0);
  await p.click('#bring');
  await p.fill('#passage', passage.replace('standing', 'hovering'));
  await p.click('#accept');
  assert.match(await p.innerText('#problem'), /hovering/);
  await p.locator('#repairs button').filter({ hasText: 'sitting' }).click();
  assert.match(await p.inputValue('#passage'), /I am sitting/);
  await p.keyboard.press('Escape');
  assert.equal(await p.innerText('[data-key=posture]'), 'standing');
  await pick(p, 'posture', 'sitting');
  const next = await enter(p);
  assert.equal(next.seat.eye, A.seat.support + 1);
  assert.deepEqual(next.pool, A.pool);
  assert.deepEqual(next.forcing, A.forcing);
  assert.equal((await audit(p)).gpu, 2);
  await p.click('#return');
  await p.waitForSelector('#again');
  assert.equal(a.requests.length, initial);
  assert(a.requests.every((url) => url.startsWith(root)));
  assert.deepEqual([...a.errors, ...mobile.errors], []);
  await p.close();
  console.log(
    'Two contexts, plain text, reverse order, phone touch, offline, Back and re-entry.',
    initial,
    'initial requests.',
  );
}
async function rehearse(b) {
  const { page: p, errors } = await pageFor(b, '?all', { viewport: { width: 320, height: 640 } }, measure);
  assert.equal(await p.locator('.word').count(), 9);
  await pick(p, 'left', 'mountains');
  assert.equal(await p.innerText('[data-key=right]'), 'the trees');
  assert.equal(await p.locator('#again').isEnabled(), false);
  await p.click('[data-key=right]');
  assert.equal(await p.locator('#alternatives button').count(), 3);
  assert(!await p.locator('[data-id=mountains]').count());
  await p.keyboard.press('Escape');
  await pick(p, 'left', 'bracken');
  assert.equal(await p.innerText('[data-key=right]'), 'the trees');
  await pick(p, 'shore', 'marsh');
  await pick(p, 'posture', 'lying');
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.click('#copy');
  const unknown = (await audit(p)).copy;
  await p.click('#notice button');
  await p.click('#bring');
  await p.fill('#passage', unknown);
  await p.click('#accept');
  assert.match(await p.innerText('#notice'), /still to come/);
  await p.click('#notice button');
  await pick(p, 'warmth', 'mild');
  await p.waitForTimeout(750);
  const opacity = () => p.locator('.sure').evaluate((el) => Number(getComputedStyle(el).opacity));
  assert((await opacity()) > 0 && (await opacity()) < 1);
  assert.match(await p.locator('#letter').innerText(), /It is mild/);
  await p.click('#copy');
  assert(!(await audit(p)).copy.includes('sure'));
  await pick(p, 'warmth', 'cold');
  await p.waitForTimeout(250);
  await pick(p, 'warmth', 'mild');
  await p.waitForTimeout(3050);
  const width = await p.locator('.sure').evaluate((el) => el.getBoundingClientRect().width);
  assert(width > 0 && width < 40);
  await pick(p, 'warmth', 'warm');
  await p.waitForTimeout(1750);
  assert.equal(await opacity(), 1);
  assert.match(await p.locator('#letter').innerText(), /It sure\s+is warm/);
  assert.equal((await audit(p)).gpu, 0);
  await p.click('#rules');
  assert.equal(await p.locator('dt').count(), 9);
  await p.keyboard.press('Escape');
  assert.deepEqual(errors, []);
  await p.close();
  console.log('Whole vocabulary, swap, unfinished letter, interruption during fade and space closure.');
}
async function useKeys(b) {
  const { page: p, errors } = await pageFor(b, '', { viewport: { width: 540, height: 820 } }, measure);
  const press = (key) => p.keyboard.press(key);
  const focus = () => p.evaluate(() => document.activeElement.id || document.activeElement.dataset.key);
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab';
  await press(tab);
  if (await focus() !== 'posture') await press('Tab');
  assert.equal(await focus(), 'posture');
  await press('Enter');
  await press('ArrowDown');
  await press('Enter');
  assert.equal(await p.innerText('[data-key=posture]'), 'standing');
  for (const key of ['sun', 'warmth', 'air', 'duration', 'nearly', 'again']) {
    await press(tab);
    assert.equal(await focus(), key);
  }
  await press('Enter');
  await p.waitForSelector('canvas');
  assert.equal(await focus(), 'return');
  const hidden = (flag) =>
    p.evaluate((v) => {
      Object.defineProperty(document, 'hidden', { value: v, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, flag);
  await p.waitForTimeout(350);
  await hidden(true);
  const before = await state(p);
  assert(before.ticks > 0);
  const stopped = (await audit(p)).frames;
  await p.waitForTimeout(700);
  assert.equal((await state(p)).ticks, before.ticks);
  assert.equal((await audit(p)).frames, stopped);
  // Measure in the page. A slow renderer can delay a round trip to the driver.
  const resumed = await p.evaluate(async () => {
    const { inspectVisit } = await import('./door.js');
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    await new Promise(requestAnimationFrame);
    const first = inspectVisit().ticks;
    await new Promise(requestAnimationFrame);
    return [first, inspectVisit().ticks];
  });
  assert.equal(resumed[0], before.ticks);
  assert(resumed[1] - before.ticks <= 2);
  await press(tab);
  assert.equal(await focus(), 'pause');
  await press('Space');
  await press('Escape');
  await p.waitForSelector('#again');
  assert.equal(await focus(), 'again');
  assert.deepEqual(errors, []);
  await p.close();
  console.log('Keyboard journey, simulated hide, resume and pause.');
}
async function unavailable(b) {
  const { page: p } = await pageFor(b, '', {}, () => {
    HTMLCanvasElement.prototype.getContext = () => null;
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await p.click('#again');
  await p.waitForSelector('#notice:not(:empty)');
  assert.match(await p.innerText('#notice'), /WebGL/);
  await pick(p, 'air', 'fog');
  await p.click('#copy');
  assert.match(await p.inputValue('#passage'), /fog/);
  await p.close();
  console.log('Unavailable graphics and clipboard fallback.');
}
async function study(b) {
  const { page: p, errors } = await pageFor(b, 'study.html');
  const menu = p.locator('[name=land]');
  assert.equal(await menu.locator('option').count(), 48);
  await menu.selectOption('marsh-bracken-cliffs');
  await p.waitForSelector('#look:disabled');
  await p.reload();
  assert.equal(await menu.inputValue(), 'marsh-bracken-cliffs');
  await menu.selectOption('rocks-trees-mountains');
  await p.click('#look');
  await p.waitForSelector('figure img');
  const result = async () => JSON.parse(await p.innerText('#result'));
  assert.equal((await result()).sightline.water, null);
  await p.click('#step');
  assert.equal((await result()).world.ticks, 2);
  await p.click('#keep');
  await p.selectOption('[name=posture]', 'standing');
  await p.click('#look');
  assert((await result()).sightline.water.foam);
  assert.equal(await p.locator('figure img').count(), 4);
  assert.deepEqual(errors, []);
  await p.close();
  console.log('Study, revisit, advance and keep pairs.');
}
async function linger(b) {
  const { page: p, requests, errors } = await pageFor(b, '', { viewport: { width: 480, height: 780 } });
  await pick(p, 'duration', 'minute');
  const initial = requests.length;
  await enter(p);
  await p.waitForSelector('#elapsed:not(:empty)', { timeout: 240000 });
  const at = await state(p);
  assert(at.ticks >= 1350);
  assert.match(await p.innerText('#elapsed'), /Perhaps a minute. Perhaps a little less/);
  await p.waitForTimeout(650);
  const later = await state(p);
  assert(later.ticks > at.ticks);
  assert.equal(requests.length, initial);
  assert.deepEqual(errors, []);
  console.log('Notice at', at.ticks, 'ticks, still painting at', later.ticks);
  await p.close();
}
async function main() {
  const b = await launch();
  try {
    console.log(engine, b.version(), root);
    if (process.argv[2] === 'linger') return await linger(b);
    for (const test of [exchange, rehearse, useKeys, unavailable, study]) {
      if (process.argv[2] && process.argv[2] !== test.name) continue;
      await test(b);
    }
  } finally {
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
