# outround

[Et voilà le tour ;<br> *est joué ?*](https://protonk.github.io/outround/)

A letter opens a moving painting. Change a word and visit again. Send someone the paragraph by itself and they can find the same place. Every visit starts afresh.

[![Standing at the opening](notes/plates/standing-oil.png)](https://protonk.github.io/outround/#1/standing/rocks/behind/warm/mist/trees/mountains/hour/less)

[The standing letter](notes/letter.txt) · [All the sentences](https://protonk.github.io/outround/?all) · [Inspect a prospect](https://protonk.github.io/outround/study.html)

## First visit

From a fresh clone with Git and Node 24, run the following in the repository root.

```sh
node tools/prepare.mjs
python3 -m http.server 8727 --bind 127.0.0.1 --directory site
```

Open [the door](http://127.0.0.1:8727/). Select an underlined phrase with a tap or with Tab and Enter. Choose another phrase, or use the arrow keys and Enter. Try *mild*. The last sentence enters the painting. Return to the letter with the link beneath it, Escape or Back. Pause holds the wet canvas. With reduced motion the painting opens paused. A fresh visit starts from the same conditions, including the five opening impressions.

This first excursion admits **288 readings** on one borrowed stretch of coast. [Rehearse all 20,736](http://127.0.0.1:8727/?all) in the same interface. A valid passage can request a place we cannot yet supply. [The study](http://127.0.0.1:8727/study.html) goes directly to all 48 prospects and keeps comparisons side by side in the tab. Try **Take a look**, **Keep this pair**, change the posture and look again.

The static site needs JavaScript. The painting additionally needs WebGL 2 with floating-point colour targets. All modules arrive on the first load. An open tab can revisit after disconnection. There is no service worker, analytics, remote reader, storage of passages by the application or server computation. The current reading is in the address fragment, which can remain in browser history. Share it as a bookmark or copy just the words.

## Two projects

[Red Sky at 0b4630c](https://github.com/Protonk/redsky/tree/0b4630c692c4d2f015e34b615ca52436a9a465aa) supplies the calculation, including the coast used on this outing. [The build](tools/prepare.mjs) fetches the pinned commit once into an ignored Git cache and copies the required ES modules and licence files into `site/redsky`. With a local clone containing that commit, `node tools/prepare.mjs ../redsky` works offline. Neither route reads uncommitted changes. No package install is needed for the site.

The published library holds the solver. The full upstream checkout also holds the ground, WebGL optics, painter and soundings. We use both at the same revision. The [local register](site/places.js) supplies geometry and a seat. [Assembly](site/world.js) feeds the common physics. [The small host](site/paint.js) passes incident light through Red Sky’s meter and oil process. No gallery page or upstream modification is needed. The upstream [MIT terms](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/LICENSE), [column licence](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/vendor/LICENSE) and [terms for the borrowed public-domain composition](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/ARTWORK.md) are upstream.

## In the workshop

- [What happened when I stood up](notes/visit.md) includes the plates, measurements and clock conversion.
- [Making the first new place](PLAN.md) is the handoff. [Plants](notes/plants.md) is a companion field list.
- [Checks and publication](notes/checks.md) records the trials and how to repeat them.

```sh
node checks/pages.mjs
node checks/letters.mjs --ledger
node checks/ground.mjs
node tools/inspect.mjs --list
node tools/inspect.mjs rocks-trees-mountains posture=standing air=breeze --world --wind
node tools/inspect.mjs marsh-bracken-cliffs sun=overhead
```

The last example is a readable request awaiting ground. Its output includes a return address for the study.
