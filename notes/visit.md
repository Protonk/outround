# What I saw when I stood up

[Return to the door](https://protonk.github.io/outround/) · [Read the letter](letter.txt) · [Repeat the comparison](checks.md)

I had been away long enough to say, quite honestly, that I remembered nothing of the place. Then I stood up. I knew exactly where the white water would run in under the last of the trees. I had forgotten there was so much of it.

The letter begins below. A friend can copy these five paragraphs by themselves.

> I am standing among the rocks, with the sun at my back.
>
> It sure is warm out. There is a little mist in the air.
>
> To my left the trees recede into the distance. To my right the mountains rise beyond the water.
>
> I couldn't say how long I lingered. Perhaps an hour. Perhaps a little less.
>
> *I should like to see it again.*

## The opening

Two visits, same opening instant. Each has had its own five preparatory impressions. The upper row shows the incident light at the meter, the lower row the oil. Open the images at their recorded size of 800 × 500. The readings retain linear radiance.

| [Sitting](plates/sitting.json) | [Standing](plates/standing.json) |
| --- | --- |
| [![Sitting, light](plates/sitting-light.png)](plates/sitting-light.png) | [![Standing, light](plates/standing-light.png)](plates/standing-light.png) |
| [![Sitting, oil](plates/sitting-oil.png)](plates/sitting-oil.png) | [![Standing, oil](plates/standing-oil.png)](plates/standing-oil.png) |

Sitting, I can follow the near edge of the pool across the bottom. The white water has a tight waist near the middle. Standing, I lose much of that near edge. I can follow the white all the way round the point under the trees, and a small interruption appears well out on the right. It is easy to see in the light. In the oil I can just make it out. The gap between the two distant heights stays almost exactly where it was.

The stillness of that gap while the foreground falls away is the part I would keep. There is something improbable about the amount of white in the opening. The sea probe actually reports a foam fraction of one where the standing sightline strikes. Keep the question of how much white one wants separate from the question of whether the water is there.

## Three heights

[Red Sky's optical station](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/optics.js) is at horizontal coordinates (0, 0), facing increasing z. Heights use still pool level as zero. The sea rests at −0.31 m. The [borrowed ground](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/shore.js) gives its shadow datum at (0, 0.5). I had expected to use that datum as the support. Sampling both places changed my mind.

| Measurement | Metres above the pool |
| --- | ---: |
| Shadow datum | 0.05548 |
| Ground under the station | 0.14600 |
| Seated eye | 1.14600 |
| Standing eye | 1.74600 |

The 9.05 cm difference matters. In [the register](../site/places.js) I use the ground directly under the eye and add 1.00 or 1.60 m. The station, gaze, terrain, stand, initial water and forcing stay fixed. A new projection also changes the sampling footprint of the near shadows in [canopy.js](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/gl/canopy.js). A changed pixel alone cannot tell you what moved.

I aimed at (0, −0.31, 7). At intervals of 5 mm along the ground, the minimum clearance at about z = 4.87 m went from −7.50 cm to +10.76 cm. The critical eye height above the support was 1.2464 m, or 1.2478 m on a 1 mm pass. For a narrower trial try 1.23 and 1.27 in [clearance](../site/inquiries.js). The calculation takes the maximum of (ground height − t × target height) / (1 − t) along the segment, then subtracts the support.

The optical question needs two different image points. The target projects to (0.5, 0.6693) and (0.5, 0.7432) measured from the upper left. Sitting, the solid buffer reports z = 4.754. Standing, the solid behind the water is at 9.078 and the moving water intercepts the ray at 6.394. Four seconds later in a second trial the water intercept was at 7.577. The letter gives a direction to look again. It cannot hold that wave.

I tried the same sightline at 640 × 400 across every sun, temperature and air. All 36 seated rays encountered ground and all 36 standing rays reached water. Even in fog the water was there.

I also aimed at (0, 0, 3.8) in the pool. The reflected fraction fell from 0.180 to 0.089. The transmitted ray reached the bed at z = 4.037 and 3.994. [An independent check](../checks/plates.mjs) reflects the incoming ray about the measured normal and refracts it with index 1.333. Both reflected directions agree within 5 × 10⁻⁸ in vector length. The two computed bed points are within 0.009 mm of the probe using its measured path length. The heights of the analytic bed and the texture differ by up to 0.67 mm here. These are two rays. The mirrored view cannot see every occluder and the [bed search](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/gl/water.js) ends after 0.54 m along a refracted ray.

## What the basin taught me

The [pool](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/lib/water/pool.js) starts with 1.07643 m³ in 972 wet cells of side 8 cm. Its mask covers 6.2208 m². I initially expected a single connected wet mask to be an easy test for a good pool. This one has **971 connected cells and one isolated cell**. At (1.16, 2.68) the depth is 27.67 mm. Two neighbours are underwater by 11.96 and 22.29 mm, both below the 25 mm cutoff. The solver has made a wall there.

The separate flood in [inquiries.js](../site/inquiries.js) ignores the mask after seeding. Starting at all wet centres, it finds no route at pool level to the seaward line or to a survey boundary at steps of 8, 4, 2 and 1 cm. At 1 cm the flooded area is 6.7459 m². A deliberately opened channel does reach the sea line. This tests the underlying height function with four-way adjacency, without waves, additional meshes or sub-grid guarantees. Record both kinds of connection. The switch that disables inlet exchange would happily close a basin whose rim has a gap.

At the seat the ground is dry by the resting levels. A 2 × 0.8 m patch just ahead of the station ranges from −0.158 to +0.425 m. A point at which one can sit tells us very little about where to lie down. We have made no such promise here.

## A change to the borrowed prospect

The existing coastal stand comes with a separate bank and a distant skyline. At 1,900 m the right-hand heights almost vanished in the first mist trial. I tried moving the same skyline to 360 m, preserving the bearings, increasing the rise on the right up to 3.4 times its original angular slope, and reducing the marine concentration from 0.08 to 0.042. The two heights and the opening between them became legible. In fog the heights are lost again. These were joint changes to the study, so I cannot assign the improvement to any one of them. They are made in the [stand supplier](../site/places.js) and [weather table](../site/visit.js), before light is calculated.

A first framing with the horizon 44% up from the bottom almost lost the pool when I stood. I settled on 51% for both views. The public frame stays 8∶5. A rotation scales the existing film.

## Three suns and four airs

The opening sun in [Red Sky's equinox calculation](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/lib/light/light.js) reaches at most 90° minus the absolute latitude. Asking for 90° at the borrowed latitude of 49° would put the inverse sine outside its domain. I use latitude zero for the entire excursion. Ahead and behind start at 16° with bearing offsets of zero and π. Overhead begins at 90°. These are separate initial solar conditions at the same elapsed time. No ground rotates. Looking into the sun, the left stand closes into a dark mass, a small bright return appears in the pool and the middle ridge falls into shadow. With the light behind me I can follow the individual trunks. Overhead, the sharp distinction between the two sides of the rim softens.

[The twelve opening trials](../checks/ground.mjs) used the historical weather driver. The wind input is a forcing parameter. The last column is the magnitude measured at the seated eye on the warm visit.

| Air | Wind input | Humidity offset | Marine concentration | Local m/s |
| --- | ---: | ---: | ---: | ---: |
| Fog | 2 | 0.06 | 1 | 0.91 |
| A little mist | 2 | 0 | 0.042 | 0.91 |
| A stiff breeze | 12 | −0.03 | 0 | 5.68 |
| A languid calm | 0.2 | −0.03 | 0 | 0.44 |

The mist is offshore here. The opening local column has zero droplet depth in this case. [Marine transport](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/gl/marine.js) blends the local and distant volumes between 48 and 98 m. The calm still has a swell. Wind affects the stand, pool stress and sea as well as the air.

Warm, mild and cold mean surface reference temperatures of 24, 16 and 5 °C. They enter [saturation and phase adjustment](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/lib/air/air-grid.js) in the weather and coastal volumes. In fog the mean local vapour fell from 18.51 to 11.14 to 5.16 g/kg. Vertical optical depth over the seat fell from 0.724 to 0.354 to 0.143. The studio stayed at 19 °C. There is no model of a visitor's skin or a guarantee that temperature alone is visually identifiable. It would take a separate heat budget to make a claim about how a wet, shaded visitor feels in the wind.

## When to notice

[Simulation](https://github.com/Protonk/redsky/blob/0b4630c692c4d2f015e34b615ca52436a9a465aa/site/lib/simulation.js) runs 120 preparatory ticks, resets its public clocks, then exposes five looks over another third of a second and resets to zero. Subsystems have their own prehistory. A nonzero internal weather time at the opening is expected. Each new impression costs two 1/30 s ticks, four 1/60 s pool steps and a brush exposure. At the chosen rates the sun, weather, trees, pool and studio run at one and the sea at 0.35.

| Words | World seconds | Ticks | New impressions | Sea seconds |
| --- | ---: | ---: | ---: | ---: |
| Minute, less | 45 | 1,350 | 675 | 15.75 |
| Minute, longer | 75 | 2,250 | 1,125 | 26.25 |
| Hour, less | 2,700 | 81,000 | 40,500 | 945 |
| Hour, longer | 4,500 | 135,000 | 67,500 | 1,575 |

The host checks whole ticks and quietly repeats the last two phrases below the frame. Nothing is advanced on the strength of a duration. A slow device takes longer. Each display callback can admit at most one new impression. A hidden tab or a pause discards elapsed wall time and keeps the wet canvas. I waited for the first notice and watched the painting continue. The longer dates are conversions.
