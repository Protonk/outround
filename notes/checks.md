# Repeat the visit

[Start here](../README.md) · [Plan](../PLAN.md) · [Measurements](visit.md)

## From a fresh checkout

Use Node 24 and Git. The style command used Deno 2.9.10. The browser checks used Playwright 1.62.1 with WebKit 26.5 and Chromium 151.0.7922.34 on macOS. Playwright is only a development dependency. You can also supply it from an existing installation via `NODE_PATH`.

```sh
git clone https://github.com/Protonk/outround.git
cd outround
node tools/prepare.mjs
deno task style
node checks/pages.mjs
node checks/letters.mjs --ledger
node checks/ground.mjs
node checks/plates.mjs
npm install --ignore-scripts --no-save --package-lock=false playwright@1.62.1
npx playwright install webkit chromium
node checks/browser.cjs
ENGINE=chromium node checks/browser.cjs
node checks/openings.cjs
node checks/browser.cjs linger
```

The first preparation fetches Red Sky by commit. The next uses the Git object cache. Run `npm test` after preparation to repeat all four Node checks. The browser harness serves the static graph in memory at a private origin, or uses the real network when given a trailing-slash URL. On this machine SwiftShader takes much longer than WebKit. The optional linger trial runs through the first notice in world time.

```sh
LIVE=https://protonk.github.io/outround/ node checks/browser.cjs
node tools/capture.cjs .work/opening
node checks/plates.mjs .work/opening
EXPOSURES=60 node tools/capture.cjs .work/four
POSES=sitting node tools/capture.cjs .work/ahead sun=ahead
```

[Capture](../tools/capture.cjs) accepts the same key=value overrides as the visitor's vocabulary, with stable IDs from [letter.js](../site/letter.js). Use `POSES` for posture and a different output directory for each comparison. The plate check is specific to the recorded opening and its two postures. A new place needs its own expected ray results. Use `node tools/inspect.mjs --list` to see all the locality names. For the interactive study, run the [static server](../README.md#first-visit).

## What ran

- **Pages and style.** Verified the two-line title, local module and asset graphs, licences, and the painter call boundary. The entrance loaded 70 local resources in the test harness. Formatting and lint passed.
- **Letters.** All 20,736 distinct printed passages read back to the same IDs, survived their fragment round trip and yielded finite requests. The ledger has 432 readings per prospect. One admits 288 now, 144 there need space to lie down and 20,304 await the other 47 localities. The count covers obligations. We did not make 20,736 paintings. Separate prose readings included the marsh, tide pools, sand, each air and both forms of the time sentence. We shortened the breeze sentence and retained its longer spelling for incoming letters.
- **Ground.** Compared seat, stand, relief, sea and pool across a change of posture. Tested a deliberate leak, the isolated wet cell, a temporary supplier with a different seed, an extra survey question and a one-second private sounding. Compared the three solar settings and all twelve temperature and air combinations numerically. The [opening sweep](../checks/openings.cjs) separately rendered all 72 distinct physical combinations in WebKit at 640 × 400. Every trial returned light and strokes. The target hit land on all 36 seated visits and water on all 36 standing visits. [Plate checks](../checks/plates.mjs) recompute reflection, refraction and agreement with the analytic bed from the stored readings.
- **Browser.** The local journeys passed in WebKit and Chromium. The live Pages journey passed in WebKit. Two clean contexts exchanged printed text with curly punctuation, changed choices in reverse order and produced the same opening account. The checks include a phone-width touch context, 320 px wrapping, a keyboard journey, Back, an unfamiliar phrase, a proposed repair and cancellation, an unbuilt letter, a flank exchange, reduced motion, interruptions during the fade and the closing space, a failed graphics context and the inspection study. The clipboard is intercepted in the tests so it leaves the operator's clipboard alone. Hidden state is exercised by dispatching visibility changes. Actual device hardware, screen readers and physical tab suspension need human checks.
- **Disconnection and cost.** The browser went offline after initial load, entered, returned, changed posture and entered again. No further requests, WebGL while composing or animation callbacks while composing were observed. Disposal released GPU programs. Two consecutive frames on resumption were checked inside the page to avoid mistaking a slow browser round trip for a clock jump. WebKit continued to paint past the 45-second notice. The other notice dates were checked arithmetically.
- **Fresh copy.** Cloned from GitHub, fetched the pin independently, repeated preparation, surveyed all 48 addresses, tried a missing prospect and the standing wind sounding, and ran the checks and capture commands. All four opening PNGs were byte-identical on this machine in the same WebKit. The promise across devices ends at the physical opening.

## Red Sky control

The control used a clean export of `0b4630c692c4d2f015e34b615ca52436a9a465aa`. No upstream files were edited. These commands passed from the Red Sky root with the same browser setup.

```sh
deno task style
node tools/pages.mjs
for suite in check shared boundaries soundings atmosphere refraction inshore ridge light-field hour compare-check tools card relay
do
  node "checks/$suite.mjs" || exit 1
done
node checks/inshore.mjs --long
node checks/instruments.cjs --strict
node checks/opposite.cjs
node checks/soundings.cjs firline
node checks/entrance.cjs
ENGINE=chromium node checks/instruments.cjs --strict
ENGINE=chromium node checks/entrance.cjs
```

The strict replays matched 15 optical passes in each engine. The additional forced-software Chromium entrance trial exceeded the upstream 30-second timeout. The normal macOS Chromium entrance run passed at 1,250 and 393 px and at 360 px without scripting. The strict Chromium replay uses software. These results cover the shared browser and numerical work, with no changes to the formal or native libraries.

## Publish

GitHub Pages serves the root of the separate `gh-pages` branch. Only the committed site, the pinned browser modules and their notices go into the static tree. A local working file cannot enter the release through this script. Run the checks first. Commit the site on `main`, then from the project root run

```sh
git push origin main
sh tools/pages.sh
sh tools/pages.sh --push
gh run list --branch gh-pages --limit 1
```

The first script invocation is a dry run. Either invocation prints the static directory under `.work/`. Set `REDSKY` to a local Red Sky repository if you prefer to use its Git objects. The push adds a commit to the Pages history. A concurrent publication will cause a non-fast-forward rejection. Rebuild against the new head in that case. Follow the reported run with `gh run watch RUN_ID --exit-status` and repeat the live browser command above. Check [the site](https://protonk.github.io/outround/) on a narrow screen as well.
