import { bookmark, first, keys, print, prospects, valid } from '../site/letter.js';
import { locality } from '../site/visit.js';
import { survey } from '../site/inquiries.js';
import { answer, assemble } from '../site/world.js';
import { open } from '../site/redsky/soundings/index.js';

const argv = process.argv.slice(2);
const list = argv.includes('--list');
const all = [...prospects()];
const place = argv.find((v) => !v.startsWith('--') && !v.includes('='));
const land = place ? all.find((p) => locality(p) === place) : first;
if (!land) throw Error('Unknown prospect. Use --list.');
const edits = {};
for (const arg of argv) {
  if (arg === place || ['--list', '--world', '--wind'].includes(arg)) continue;
  const [k, v, ...rest] = arg.split('=');
  if (!keys.includes(k) || rest.length || !v) throw Error('Expected key=value, got ' + arg);
  edits[k] = v;
}
for (const p of list ? all : [land]) {
  const c = { ...first, ...p, ...edits };
  if (!valid(c)) throw Error('Invalid reading for ' + locality(c));
  const data = survey(c);
  data.letter = print(c);
  data.returnTo = 'study.html' + bookmark(c);
  if (!data.missing.length && (argv.includes('--world') || argv.includes('--wind'))) {
    const visit = assemble(c);
    visit.world.prepare();
    data.supplied = answer(visit);
    if (argv.includes('--wind')) {
      const test = open(visit.world);
      try {
        const watch = test.watch.sample((w) => w.local.wind(0, 0, w.view.eye));
        test.advanceSync(.4);
        data.wind = watch.history();
      } finally {
        test.close();
      }
    }
  }
  console.log(JSON.stringify(data, null, list ? 0 : 2));
}
