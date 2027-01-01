import { bookmark, first, keys, names, options, phrase, prospects, restore } from './letter.js';
import { locality } from './visit.js';
import { examine, survey } from './inquiries.js';
import { enter } from './paint.js';
import { answer } from './world.js';

const byId = (id) => document.getElementById(id);
const lands = [...prospects()];
let c, view, live;
const controls = new Map();
function select(key, name, items) {
  const label = document.createElement('label');
  const field = document.createElement('select');
  field.name = key;
  for (const [id, text] of items) field.add(new Option(text, id));
  field.onchange = () => {
    const patch = key === 'land' ? lands.find((p) => locality(p) === field.value) : { [key]: field.value };
    location.hash = bookmark({ ...c, ...patch });
  };
  label.append(name, field);
  byId('inputs').append(label);
  controls.set(key, field);
}
select('land', 'Prospect', lands.map((p) => [locality(p), locality(p)]));
for (const key of keys) {
  if (!Object.hasOwn(lands[0], key)) {
    select(key, names[key], options(first, key).map((id) => [id, phrase(key, id)]));
  }
}
function stop() {
  view?.dispose();
  view = null;
  for (const id of ['step', 'second', 'keep']) byId(id).disabled = true;
}
function reset() {
  stop();
  live?.remove();
  live = null;
  c = restore(location.hash)?.choices;
  byId('look').disabled = true;
  byId('ground').textContent = byId('result').textContent = '';
  if (!c) {
    byId('report').textContent = 'Unknown reading';
    return;
  }
  for (const [key, el] of controls) el.value = key === 'land' ? locality(c) : c[key];
  byId('letter-link').href = './?all' + bookmark(c);
  const data = survey(c);
  byId('ground').textContent = JSON.stringify(data, null, 2);
  byId('look').disabled = !!data.missing.length;
  byId('report').textContent = data.missing.length ? 'Awaiting ' + data.missing.join(', ') : 'Ready to look.';
}
function look(count = 0) {
  try {
    if (!count) {
      stop();
      live?.remove();
      live = document.createElement('figure');
      byId('pairs').prepend(live);
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 500;
      view = enter(canvas, c);
    }
    for (let i = 0; i < count; i++) view.advance();
    const world = answer(view.visit);
    const reading = { sightline: examine(view), world };
    byId('result').textContent = JSON.stringify(reading, null, 2);
    const heading = document.createElement('figcaption'), link = document.createElement('a');
    link.href = bookmark(c);
    link.textContent = [locality(c), c.posture, c.sun, c.warmth, c.air].join(' · ');
    heading.append(link, ' · exposure ' + world.ticks / 2);
    const pair = document.createElement('div');
    pair.className = 'pair';
    for (const light of [true, false]) {
      view.show(light);
      const img = new Image();
      img.alt = light ? 'Incident light' : 'Paint';
      img.src = view.optics.gpu.gl.canvas.toDataURL();
      const item = document.createElement('div');
      item.append(img, img.alt);
      pair.append(item);
    }
    live.replaceChildren(heading, pair);
    byId('report').textContent = 'Looking at exposure ' + world.ticks / 2 + '.';
    for (const id of ['step', 'second', 'keep']) byId(id).disabled = false;
  } catch (error) {
    stop();
    byId('report').textContent = error.message;
  }
}
byId('look').onclick = () => look();
byId('step').onclick = () => look(1);
byId('second').onclick = () => look(15);
byId('keep').onclick = () => {
  const held = live;
  const remove = document.createElement('button');
  remove.textContent = 'Remove pair';
  remove.onclick = () => held.remove();
  held.append(remove);
  live = null;
  reset();
};
addEventListener('hashchange', reset);
addEventListener('pagehide', stop);
reset();
