// Edition one. IDs survive changes in wording. Keep former renderings as
// additional entries in a phrase's array (first spelling goes to print).
export const words = {
  posture: { lying: 'lying down', sitting: 'sitting', standing: 'standing' },
  shore: {
    marsh: 'at the edge of the marsh',
    pools: 'beside the tide pools',
    rocks: 'among the rocks',
    sand: 'on the sand',
  },
  sun: { ahead: 'in front of me', overhead: 'overhead', behind: 'at my back' },
  warmth: { warm: 'warm', mild: 'mild', cold: 'cold' },
  air: {
    fog: 'fog',
    mist: 'a little mist',
    breeze: ['a stiff breeze', 'a stiff breeze in the air'],
    calm: 'a languid calm',
  },
  left: {
    trees: 'the trees recede into the distance',
    mountains: 'the mountains fade into the distance',
    cliffs: 'the cliffs run down to the sea',
    bracken: 'the bracken gives way to bare stone',
  },
  right: {
    trees: 'the trees follow the shore',
    mountains: 'the mountains rise beyond the water',
    cliffs: 'the cliffs run down to the sea',
    bracken: 'the bracken gives way to bare stone',
  },
  duration: { minute: 'a minute', hour: 'an hour' },
  nearly: { longer: 'a little longer', less: 'a little less' },
};
export const names = {
  posture: 'Posture',
  shore: 'Shore',
  sun: 'Sun',
  warmth: 'Temperature',
  air: 'Air',
  left: 'To my left',
  right: 'To my right',
  duration: 'How long',
  nearly: 'How nearly',
};
export const keys = Object.keys(words);
export const first = {
  posture: 'sitting',
  shore: 'rocks',
  sun: 'behind',
  warmth: 'warm',
  air: 'mist',
  left: 'trees',
  right: 'mountains',
  duration: 'hour',
  nearly: 'less',
};
export function options(c, key) {
  return Object.keys(words[key]).filter((id) => key !== 'right' || id !== c.left);
}
export function valid(c) {
  return !!c && keys.every((k) => typeof c[k] === 'string' && options(c, k).includes(c[k]));
}
export function choose(c, key, id) {
  if (!options(c, key).includes(id)) throw RangeError(names[key]);
  const result = { ...c, [key]: id };
  if (key === 'left' && id === c.right) result.right = c.left;
  return result;
}
export function* prospects() {
  for (const shore of options(first, 'shore')) {
    for (const left of options(first, 'left')) {
      for (const right of options({ left }, 'right')) yield { shore, left, right };
    }
  }
}
export function* readings() {
  function* expand(c, i) {
    if (i === keys.length) {
      yield c;
      return;
    }
    const key = keys[i];
    for (const id of options(c, key)) yield* expand({ ...c, [key]: id }, i + 1);
  }
  yield* expand({}, 0);
}
const forms = (key, id) => [words[key][id]].flat();
export const phrase = (key, id) => forms(key, id)[0];
export const invitation = 'I should like to see it again.';
const slot = (key) => ({ key });
const lines = [
  ['I am ', slot('posture'), ' ', slot('shore'), ', with the sun ', slot('sun'), '.'],
  ['It ', slot('warmth'), ' out. There is ', slot('air'), '.'],
  ['To my left ', slot('left'), '. To my right ', slot('right'), '.'],
  ["I couldn't say how long I lingered. Perhaps ", slot('duration'), '. Perhaps ', slot('nearly'), '.'],
];
const prefix = (key, id) => key === 'warmth' ? (id === 'mild' ? 'is ' : 'sure is ') : '';
export const suffix = (key, id) => key === 'air' && id !== 'breeze' ? ' in the air' : '';
export function paragraphs(c) {
  return lines.map((line) =>
    line.map((part) => {
      if (typeof part === 'string') return { text: part };
      const { key } = part;
      return { key, before: prefix(key, c[key]), text: phrase(key, c[key]), after: suffix(key, c[key]) };
    })
  );
}
export function print(c) {
  return [
    ...paragraphs(c).map((line) =>
      line.map(({ before = '', text, after = '' }) => before + text + after).join('')
    ),
    invitation,
  ].join('\n\n');
}
const normalize = (text) => text.replace(/[‘’]/g, "'").trim().replace(/\s+/gu, ' ');
const tokens = lines.flatMap((line, i) => i ? [' ', ...line] : line);
const lexicon = Object.fromEntries(
  keys.map((key) => [
    key,
    Object.keys(words[key]).flatMap((id) =>
      forms(key, id).map((form) => ({ id, text: prefix(key, id) + form + suffix(key, id) }))
    ).sort((a, b) => b.text.length - a.text.length),
  ]),
);
export function read(source) {
  const text = normalize(source);
  let at = 0;
  const choices = {};
  function lost(expect, key) {
    const before = text.slice(0, at);
    // Locate the word even in the original, uncollapsed text.
    const spans = [...source.matchAll(/\S+/gu)];
    const n = before.trimEnd() ? before.trimEnd().split(' ').length : 0;
    const offset = spans[n]?.index ?? source.length;
    return {
      ok: false,
      key,
      at,
      offset,
      problem: (before ? 'After “' + before.slice(-36).trim() + '” I expected ' : 'I expected ') + expect +
        '. I found ' + (text.slice(at) ? '“' + text.slice(at, at + 34) + '”.' : 'the end of the letter.'),
    };
  }
  for (const part of tokens) {
    if (typeof part === 'string') {
      if (!text.startsWith(part, at)) return lost('“' + part.trim() + '”');
      at += part.length;
    } else {
      const key = part.key;
      const match = lexicon[key].find(({ text: t }) => text.startsWith(t, at));
      if (!match) return lost('a phrase for ' + names[key].toLowerCase(), key);
      if (key === 'right' && match.id === choices.left) return lost('a different feature on the right', key);
      choices[key] = match.id;
      at += match.text.length;
    }
  }
  if (text.slice(at) && text.slice(at) !== ' ' + invitation) return lost('“' + invitation + '”');
  return { ok: true, choices };
}
// When a single phrase is unfamiliar, try the finite alternatives at its
// boundary. A proposal must make the entire remaining letter readable.
export function repairs(source, issue) {
  if (!issue.key) return [];
  const text = normalize(source);
  const { key, at } = issue;
  const next = tokens[tokens.findIndex((token) => token.key === key) + 1];
  const stops = next === ' ' ? lexicon.shore.map((s) => ' ' + s.text) : [next];
  for (const stop of stops) {
    const end = text.indexOf(stop, at);
    if (end < 0) continue;
    const result = [];
    for (const id of options({}, key)) {
      const replacement = prefix(key, id) + phrase(key, id) + suffix(key, id);
      const parsed = read(text.slice(0, at) + replacement + text.slice(end));
      if (parsed.ok) result.push({ replacement, passage: print(parsed.choices) });
    }
    if (result.length) return result;
  }
  return [];
}
export function bookmark(c, open = false) {
  if (!valid(c)) throw RangeError('Invalid letter');
  return '#1/' + keys.map((k) => c[k]).join('/') + (open ? '/again' : '');
}
export function restore(hash) {
  if (!hash) return { choices: { ...first }, open: false };
  const parts = hash.split('/');
  if (parts.shift() !== '#1') return null;
  const open = parts.at(-1) === 'again';
  if (open) parts.pop();
  if (parts.length !== keys.length) return null;
  const choices = Object.fromEntries(keys.map((key, i) => [key, parts[i]]));
  return valid(choices) ? { choices, open } : null;
}
