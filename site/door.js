import {
  bookmark,
  choose,
  first,
  invitation,
  keys,
  names,
  options,
  paragraphs,
  phrase,
  print,
  read,
  repairs,
  restore,
  suffix,
} from './letter.js';
import { gaps } from './places.js';
import { enter } from './paint.js';
import { answer } from './world.js';
import { paintStep, tick as tickSeconds } from './redsky/lib/simulation.js';

const byId = (id) => document.getElementById(id);
const all = new URLSearchParams(location.search).has('all');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pick = byId('pick'), inbox = byId('inbox'), letter = byId('letter'), frame = byId('frame');
const fields = new Map();
let c = { ...first };
const sure = document.createElement('span');
sure.className = 'sure';

function button(text, fn) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = text;
  el.addEventListener('click', fn);
  return el;
}
const again = button(invitation, openVisit);
again.id = 'again';

for (const line of paragraphs(c)) {
  const p = document.createElement('p');
  let previousKey;
  for (const { key, text } of line) {
    if (!key) {
      // Keep punctuation with the last word across a narrow line break.
      if (/^[.,]/.test(text) && !['left', 'right', 'air'].includes(previousKey)) {
        const group = document.createElement('span');
        group.className = 'joined';
        group.append(p.lastChild, text[0]);
        p.append(group, text.slice(1));
      } else p.append(text);
      continue;
    }
    previousKey = key;
    if (key === 'warmth') p.append(sure, 'is ');
    const field = document.createElement('span');
    fields.set(key, field);
    p.append(field);
  }
  letter.append(p);
}
letter.append(again);

for (const key of keys) {
  const term = document.createElement('dt'), values = document.createElement('dd');
  term.textContent = names[key];
  values.textContent = options({}, key).map((id) => phrase(key, id)).join(' · ');
  byId('list').append(term, values);
}
function available(key) {
  return options(c, key).filter((id) => all || !gaps(choose(c, key, id)).length);
}
function compose(next) {
  c = next;
  letter.classList.toggle('mild', c.warmth === 'mild');
  sure.textContent = c.warmth === 'mild' ? '' : 'sure\u00a0';
  sure.setAttribute('aria-hidden', String(c.warmth === 'mild'));
  for (const [key, field] of fields) {
    const text = phrase(key, c[key]);
    if (available(key).length < 2) {
      field.textContent = text + suffix(key, c[key]);
      continue;
    }
    const split = ['left', 'right'].includes(key) ? text.indexOf(' ', 4) : -1;
    const part = split === -1 ? text : text.slice(0, split);
    const el = button(part, () => offer(key, el));
    el.className = 'word';
    el.dataset.key = key;
    el.setAttribute('aria-label', names[key] + ', ' + part);
    el.setAttribute('aria-haspopup', 'dialog');
    field.replaceChildren(el, text.slice(part.length) + suffix(key, c[key]));
  }
  byId('status').replaceChildren();
  byId('notice').replaceChildren();
  const missing = gaps(c);
  again.disabled = !!missing.length;
  if (missing.length) {
    byId('notice').append(
      missing.includes('ground')
        ? 'I can read this letter. That shore and its two sides are still to come. '
        : 'I can read this letter. There isn’t yet room to lie down here. ',
      button('Return to the first letter', () => edit({ ...first })),
    );
  }
}
function edit(next) {
  compose(next);
  history.replaceState(null, '', bookmark(c));
}
function offer(key, anchor) {
  const area = byId('alternatives');
  byId('label').textContent = names[key];
  area.replaceChildren();
  for (const id of available(key)) {
    const option = button(phrase(key, id), () => {
      pick.close();
      const swap = key === 'left' && c.right === id;
      edit(choose(c, key, id));
      fields.get(key).querySelector('button')?.focus({ preventScroll: true });
      if (swap) byId('status').textContent = 'The two sides have traded places.';
    });
    option.dataset.id = id;
    option.setAttribute('aria-pressed', String(c[key] === id));
    area.append(option);
  }
  const rect = anchor.getBoundingClientRect();
  pick.showModal();
  const width = pick.offsetWidth, height = pick.offsetHeight;
  pick.style.left = Math.max(8, Math.min(rect.left - 20, innerWidth - width - 8)) + 'px';
  const y = rect.bottom + height < innerHeight - 10 ? rect.bottom + 3 : rect.top - height - 3;
  pick.style.top = Math.max(8, Math.min(y, innerHeight - height - 8)) + 'px';
  area.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
}
pick.addEventListener('keydown', (e) => {
  if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  const choices = Array.from(byId('alternatives').children);
  const i = choices.indexOf(document.activeElement);
  choices[(i + (e.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length].focus();
});
pick.addEventListener('click', (e) => {
  const box = pick.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) {
    pick.close();
  }
});
byId('rules').onclick = (e) => {
  e.preventDefault();
  byId('words').showModal();
};
function clearProblem() {
  byId('problem').textContent = '';
  byId('repairs').replaceChildren();
}
byId('passage').oninput = clearProblem;
byId('bring').onclick = () => {
  clearProblem();
  inbox.showModal();
  byId('passage').select();
};
byId('cancel').onclick = () => inbox.close();
byId('read').onsubmit = (e) => {
  e.preventDefault();
  const field = byId('passage');
  const result = read(field.value);
  if (!result.ok) {
    clearProblem();
    byId('problem').textContent = result.problem;
    for (const { replacement, passage } of repairs(field.value, result)) {
      byId('repairs').append(button(replacement, () => {
        field.value = passage;
        clearProblem();
        field.focus();
        const at = passage.indexOf(replacement);
        field.setSelectionRange(at, at + replacement.length);
      }));
    }
    field.focus();
    field.setSelectionRange(
      result.offset,
      field.value.indexOf(' ', result.offset) < 0
        ? field.value.length
        : field.value.indexOf(' ', result.offset),
    );
    return;
  }
  inbox.close();
  edit(result.choices);
  if (!again.disabled) byId('notice').textContent = 'Your letter is here.';
};
byId('copy').onclick = async () => {
  const passage = print(c);
  try {
    await navigator.clipboard.writeText(passage);
    byId('status').textContent = 'Passage copied.';
  } catch {
    byId('passage').value = passage;
    byId('bring').click();
    byId('problem').textContent = 'The clipboard is unavailable. Copy the selected passage here.';
  }
};

// Rendering has a single owner. A pause throws away wall time, never an exposure.
let active, raf, previous = 0, credit = 0, paused = false, arriving = false;
// Detached readings for a browser check. No renderer is started by inspection.
export function inspectVisit() {
  return active ? answer(active.visit) : null;
}
function stop() {
  cancelAnimationFrame(raf);
  previous = 0;
}
function leave() {
  stop();
  arriving = false;
  const old = active;
  active = null;
  old?.dispose();
  frame.replaceChildren();
  byId('visit').hidden = true;
  byId('desk').hidden = false;
  byId('elapsed').textContent = '';
}
function fail(reason) {
  leave();
  history.replaceState(null, '', bookmark(c));
  byId('notice').textContent = 'The letter is safe. ' + reason;
  again.focus();
}
function tick(now) {
  if (!active || document.hidden || paused) return;
  if (previous) credit += Math.min((now - previous) / 1000, paintStep);
  previous = now;
  if (credit >= paintStep) {
    credit -= paintStep;
    try {
      active.advance();
    } catch {
      fail('The painting stopped. Try opening it again.');
      return;
    }
    const { world, wanted } = active.visit;
    if (world.ticks === Math.round(wanted.notice / tickSeconds)) {
      byId('elapsed').textContent = 'Perhaps ' + phrase('duration', c.duration) + '. Perhaps ' +
        phrase('nearly', c.nearly) + '.';
    }
  }
  raf = requestAnimationFrame(tick);
}
function resume() {
  stop();
  if (document.hidden) return;
  if (arriving) raf = requestAnimationFrame(start);
  else if (active && !paused) raf = requestAnimationFrame(tick);
}
function pause(value) {
  paused = value;
  byId('pause').textContent = paused ? 'Continue' : 'Pause';
  resume();
}
function start() {
  if (!arriving || document.hidden) return;
  arriving = false;
  const canvas = document.createElement('canvas');
  canvas.width = innerWidth < 600 ? 640 : 960;
  canvas.height = canvas.width * 5 / 8;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', print(c));
  canvas.addEventListener('webglcontextlost', () => {
    if (frame.contains(canvas)) fail('The graphics connection was lost. Try opening it again.');
  });
  try {
    active = enter(canvas, c);
  } catch (error) {
    console.error(error);
    fail('This view needs WebGL 2 with floating-point colour buffers. It couldn’t open on this device.');
    return;
  }
  frame.replaceChildren(canvas);
  frame.setAttribute('aria-busy', 'false');
  byId('pause').disabled = false;
  credit = 0;
  pause(reduced.matches);
}
function arrive() {
  byId('desk').hidden = true;
  byId('visit').hidden = false;
  byId('pause').disabled = true;
  byId('return').focus({ preventScroll: true });
  scrollTo(0, 0);
  frame.setAttribute('aria-busy', 'true');
  frame.textContent = 'The light is coming in…';
  arriving = true;
  resume();
}
function openVisit() {
  history.replaceState(null, '', bookmark(c));
  history.pushState({ fromDesk: true }, '', bookmark(c, true));
  arrive();
}
function back() {
  if (history.state?.fromDesk) history.back();
  else {
    leave();
    edit(c);
    again.focus();
  }
}
byId('return').onclick = back;
byId('pause').onclick = () => pause(!paused);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (active || arriving)) back();
});
document.addEventListener('visibilitychange', resume);
reduced.addEventListener('change', () => {
  if (reduced.matches && active) pause(true);
});
function route() {
  const wasOpen = active || arriving;
  leave();
  const mark = restore(location.hash);
  if (!mark) {
    compose(c);
    byId('status').textContent = 'I couldn’t read that bookmark. Your last letter is here.';
    return;
  }
  compose(mark.choices);
  if (mark.open && !again.disabled) arrive();
  else if (wasOpen) again.focus();
}
addEventListener('popstate', route);
addEventListener('pagehide', leave);
addEventListener('pageshow', (e) => {
  if (e.persisted) route();
});
route();
