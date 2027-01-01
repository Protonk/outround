# A first piece of country

You have a letter, a borrowed stretch of coast and a way to examine it. Make one place of our own. Carry it all the way through the calculation, send a letter from it and take a good long look at what came back. Decide what you learned before making a second place.

The island's title is

> Et voilà le tour ;<br>
> *est joué ?*

The pleasure we are after is recognition. A friend who has only the paragraph should be able to come back to the very same seat. Let the friend stand up. There should be something to tell us about the view.

We have supplied a wealth of [plant influences](notes/plants.md) and exercised considerable restraint elsewhere. Take the choice of form, distribution and character seriously. There is no further allusion to recover. If the physical situation holds and the painting has acquired an unexpected quality, give it time. Keep a record of what you would lose by correcting it.

## Spend a morning here first

Follow [the setup](README.md#first-visit). Read [the observations](notes/visit.md), especially the discrepancy in the height of the seat and the isolated wet cell. The measured results there belong to the current excursion. The instructions below for making a new place are proposals.

```sh
node tools/inspect.mjs rocks-trees-mountains --world --wind
node tools/inspect.mjs rocks-trees-mountains posture=standing --world
node tools/inspect.mjs rocks-trees-mountains posture=lying
node tools/inspect.mjs pools-trees-cliffs
node tools/inspect.mjs --list > .work/prospects.jsonl
```

The first command also asks for six readings of wind on an independent continuation. The third preserves the survey of a failed promise. The fourth is a request whose geography is still yours to supply. The last command writes one record per prospect including the address to reopen. Keep the line that failed. Add the edition, source revision, observation and expected outcome to a regression case when you fix it.

Open [the study](http://127.0.0.1:8727/study.html). Select any prospect or paste a return fragment from the listing. **Take a look** opens at exposure zero. **Keep this pair** leaves two stills for comparison and releases the running view. Change only posture, look again, then try a different air and sun. The exposure numbers matter. For longer comparisons use [the capture command](notes/checks.md). The kept images last only in this tab. The address records the reading, so advance again to compare the same instant.

## What is already here

1. [The letter](site/letter.js) gives the stable names, printed forms, order, reader, optional invitation and fragment. [The door](site/door.js) manages controls, history and a single canvas. The ordinary entrance offers the furnished choices. [The whole language](http://127.0.0.1:8727/?all) can be read, changed and sent now. The title has two lines. Keep the invitation in the past visitor's voice, *I should like to see it again.*
2. [The visit](site/visit.js) describes the physical obligations before there is a world. Only shore and the ordered left and right sides identify the locality. [The register](site/places.js) names the supplier and any remaining limitations. [The inquiries](site/inquiries.js) sample that supplier and the actual basin without a renderer. A missing place has a valid request and an explicit reason. An unreadable letter has a location in the text and cannot replace a good reading.
3. [World assembly](site/world.js) gives Red Sky the physical inputs. Call `assemble(c)`, then `trip.world.prepare()` on a numerical visit and `answer(trip)` for the supplied state. The browser [host](site/paint.js) must instead prepare with its exposure callback so that all five impressions reach the hand. A numerical copy already prepared without paint cannot be used for the opening canvas.
4. [Red Sky](https://github.com/Protonk/redsky/tree/0b4630c692c4d2f015e34b615ca52436a9a465aa) is pinned. The paths below beginning with `site/redsky/` are the local build of its `site/` tree. Follow [the shared calculation](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/lib/README.md) and [soundings](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/docs/soundings.md) there. Work on suppliers here. The copies are regenerated. If a new dependency is necessary, change [the build](tools/prepare.mjs) and test both projects.

## The promises, word by word

| Choice | Keep or supply |
| --- | --- |
| Lying down, sitting, standing | Hold the station still. The eye is presently 0.24, 1.00 or 1.60 m above its support. Find space for the whole first posture. Check direct, mirrored and transmitted rays. |
| At the edge of the marsh, beside the tide pools, among the rocks, on the sand | Make a distinct foreground relationship to the water. For the plural, try one working pool with smaller, distinguishable neighbours. Decide what those neighbours need to do before promising them. |
| Trees, mountains, cliffs, bracken | Supply two different flanks. Their order counts. Read both clauses in the English table. A recession, an opening beyond water, a descent to the sea or a transition to bare stone commits the geography. Check that both clauses can be seen from the seat. |
| Sun ahead, overhead, behind | Keep the line of sight. Change solar initial conditions. Check shadow, glare and transmitted light. Retain a latitude compatible with the zenith. |
| Warm, mild, cold | Use the atmospheric reference temperature. Check the vapour and liquid accounts. Leave the oil room alone. |
| Fog, mist, breeze, calm | Make this the leading condition at the opening. Inspect local wind, distant and near extinction, water and branches. A breeze can leave visible mist. The words do not guarantee a fixed afternoon. |
| Minute or hour, a little less or a little longer | Admit a notice after ¾ or 5⁄4 of the named interval. Continue painting. [Clocks and exact counts](notes/visit.md#when-to-notice) are already in use. |

Offer all four left features as they become available. Selecting the current right one exchanges the two. Otherwise the right stays put. The right list excludes the left by ID. Read the complete paragraph aloud after changing a realization. Keep the soft departure of *sure* and the immediate settled reading on copy and for speech.

## One locality, from the ground up

I would try **pools-trees-cliffs** first. This makes us answer what a plural costs while we still have just one place to look after. Use another of the missing descriptions if a different question seems more interesting. The current single prospect is an edition-one address. Leave it reproducible.

### 1. Put a simple place under the words

Work in metres, x right, z away, y up, pool at zero. Keep the local station at (0, 0). For a world-space supplier translate the fixed station into world coordinates inside the sampler. Apply that transform consistently to all the queries below. Begin with a deliberate profile for the near ground, the seat, one basin and its rim, the two sides and the passage out to sea. Leave a dry area a person can stretch out on. Aim for one narrow sightline over the foreground.

Use an explicit, stable integer seed per locality. Add seeded gradient Perlin noise at several scales in world coordinates after the silhouette and the basin work. Let the larger scales disturb the headland, the next the shore, the smallest the nearby relief. Taper their influence on the support and the vulnerable parts of the rim. [Red Sky's existing noise](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/lib/base/math.js) interpolates scalar lattice values. It supplies a useful control, and a gradient implementation remains to be written. Hold all sampling positions fixed when posture, weather or time changes. Vary elevation, slope, exposure and wetness together when placing growth.

### 2. Register it provisionally

Give a new module two exports. Follow [the register](site/places.js) for the entry shape and [the trial supplier](checks/ground.mjs) for a test that inserts one and removes it again. While developing, use an entry in a local working tree. Keep it outside the public build until the obligations pass.

- `ground(seed)` returns `height(x,z)`, a basin `edge(x,z)` nonpositive inside, optional pool `shift: [x,z]`, and the result of `mapped(chart,sample,material,datum)` from `site/redsky/survey.js`. Begin with its `shelf` chart. Return the **same** height as the first member of `sample(x,z)`, with linear diffuse reflectance. Supply the material lookup for standing geometry. Record the datum separately from the support.
- `plant({seed,shore,member,point,limb,range,rng,endGround})` supplies triangles and mechanical attachments to `site/redsky/lib/air/forest.js`. Put any extra ground triangles first, call `endGround()`, then place plants. Use the supplied shore at the roots. Keep visible passes, shadow passes and probes on the same geometry. Do a first optical trial with a sparse stand.
- Give the entry a source description, seed, sea level, fetch, view and a world target `[x,y,z]` for the sightline. Let `limits(c)` return reasons for any unsupported conditions. The study can still survey a registered place with limitations. To try the entire pipeline locally, enable one candidate reading. Keep missing readings legible.

### 3. Reconcile the different accounts of ground

| Where to look under `site/redsky/` | What it asks |
| --- | --- |
| `shore.js`, `survey.js`, `optics.js`, `gl/land.js` | Analytic height becomes a 513 × 513 sampled relief plus materials. Near rows are 2.5 cm apart in depth. The distant grid spreads. Intersections use triangles, water also samples the texture. Compare at cell centres and between nodes. |
| `lib/water/pool.js`, `gl/surface.js` | The basin uses shifted centres, an edge test, a 25 mm minimum depth and a dry border on a 64 × 40 grid. The shader looks up interpolated depth and checks a different threshold, 12 mm. Inspect both sides of the lip. |
| `lib/water/wash.js`, `lib/simulation.js` | Wash samples height and slope on a separate 20 cm grid from z = 5 to 23. It needs chart coverage. Leave inlet exchange off. Its optional head and the solver inlet assume particular positions. Moving a pool warrants checking both. |
| `lib/water/inshore.js` | The near air sees wet fraction and subsampled sea cover in 14 m horizontal cells. Outside the chart it assumes land behind and water ahead. A raised skyline does not by itself block wind. For a test of solid cells read [the ridge experiment](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/docs/ridge.md). |
| `firs.js`, `gl/canopy.js` | The borrowed stand carries an extra bank and skyline, visible in depth and absent from the analytic height. New nearby ground belongs in the common sampler. Keep distant exceptions explicit and document what they affect. |
| `gl/water.js`, `gl/marine.js` | Moving water, the mirrored pass, refraction into the bed and atmospheric paths have different sampling limits. The reflected view is an approximation. Use the optical probe before diagnosing a lost shape from a brush mark. |

I would keep the proposed underlying relief. The important departure from the borrowed example is to ask the same height function for all near ground. Beyond the present chart, test whether expanding its coverage costs the foreground too much resolution before introducing additional geometry.

### 4. Ask inexpensive questions first

Run this from the root with `node --input-type=module` or in an ES module at the root.

```js
import { first } from './site/letter.js'
import { survey, questions, clearance, escape } from './site/inquiries.js'

const tests = {
  ...questions,
  narrow: v => clearance(v, v.place.target, .001),
  finer: ({shore, pool}) => escape(shore, pool, 4),
  fall: ({shore}) => shore.height(0, .2) - shore.height(0, 0)
}
console.log(survey(first, tests).readings)
```

Replace `first` with `{...first, shore:'pools', right:'cliffs'}` when your supplier exists. Keep a negative control with a leaking channel. Check the water volume, wet area and connected components alongside the flood without the solver mask. Record what lies beyond the survey. The first dry-patch screen uses a 10 cm span of relief across one rectangle. That is a proposed screening tolerance. Check more orientations, slope, plant clearance and wet excursions before accepting the posture. Find a target for which a small eye change changes the first intercept. Then make sure that change survives sampling.

### 5. Let the brush answer

In the study look at the prepared opening, one second and four seconds. Try both postures with the same forcing. Swap the sun, then the air, one change at a time. Read the JSON and look at the whole image, including its edges. Mark where the eye first meets water, what can be seen through it, what comes back from the sky and which marks survive the passage into oil. Keep paired captures and a few sentences describing both gains and losses. Ask another reader which place the painting describes before showing them the letter.

If the optical input is right and the oil is surprising, keep that version for comparison. Never identify objects to the brush. The useful next experiment may be a change to the light or the composition. A shared change to Red Sky needs its own upstream review and common-instrument replay.

## Admitting more letters

Only after that first complete sitting would I try the reversed flanks, then the other shores under the same pair, then complete the twelve ordered pairs on each shore. Keep a small record per failure. There is no need for a general editor.

Before opening a locality, require a replayable source and seat, dry support for every offered posture, a contained pool with comparable measured area and volume, a legible shore and two distinct flanks, credible forcing and a stable opening. Require a separate visual reading in light and paint, in a clear condition and a difficult one. A feature obscured by fog can be present. Return in clear air to decide. Record unresolved differences explicitly.

Keep [the ledger](checks/letters.mjs), [opening sweep](checks/openings.cjs) and browser checks current as you admit prospects. At completion each of 48 places should account for 432 readings with no missing obligation. Compare starting conditions between two independent browsers by exchanging plain text, then repeat the offline and keyboard journeys. Keep the framed painting and an easy way back. Preserve old spellings as read aliases. If a new edition needs another place under the same words, give that locality a printable name and retain the earlier lookup. A bookmark alone cannot rescue an old letter.
