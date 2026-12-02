# src/world: the shared look

The shared look of the room and of everything in it (kit/03-METHOD.md, The clay and the cloth; kit/04-LOOK.md).
Every number is in `config/look.json`; none is in this folder's code. Nothing here has been judged: the numbers are
starting numbers read from copies of the approved pictures.

## What is here

| File | What |
| --- | --- |
| `look.ts` | Reads `config/look.json`. `addGroups` adds the three baked light groups, each with its strength (`lightGroups.<group>.baked`). `liveStrengths` gives the matching live lights' strength. `gradeNumbers` gives exposure, tone curve, gain, lift and saturation in one place. No three.js. |
| `lights.ts` | The live lights that match the groups, for what moves: the lamp (a spot with a shadow), the lamp's wide light for faces (the men's light, M46: `upM` over the bulb, with a shadow of its own cut to the heads' height, out when the lamp is out; `lightGroups.lamp.wide`), the neon (a point), the fill, and a STAND-IN for the lamp's bounce. |
| `materials.ts` | `worldMaterial(name, tier, options)`: one patched three.js lit material for the clay, the room's plaster, wood, steel and floor, and the cloths. `eyeMaterial()`. `bakedLight()`: the room's baked light for what stands still. |
| `textures.ts` | `makeLayer(recipe, px)`: a material's surface picture, made in code from a seed. No three.js. |
| `smoke.ts` | The smoke: a slow layer under the lamp and thin threads, a function of the tick and the seed. |
| `bench.ts`, `bench/still.mjs` | The look builder's bench (test ball, cloth balls, Sal's head) and its still command. Drawn only when a still's address asks. |

## How the light is put together

- What stands still in the room takes its matte light from the bake: `lamp x level x baked + neon x level x baked + fill x baked`,
  each with its colour. The lamp's level can go to 0: the room is then lit by the neon and the fill.
- The fine surface detail turns the baked lamp light a little (`bake.relight`), so a dent reads under baked light.
- The live lights give what stands still only their shine, and the shadow of what moves.
- What moves is lit by the live lights alone. Live strength = `baked x candelaPerBaked`, so one number moves both.
- STAND-IN: the lamp's bounce on what moves is one sky-and-ground light, not the per-group bake of kit/03.
- NOT DONE: the headset path applies no gain, lift or saturation (open item with the lead).

## The surface layers: the recipe (kit/06)

Each material has one square picture that repeats without a seam. It is made in the browser at load, in code, from the
recipe in `config/look.json` (`materials.<name>.layer`): no file is read and none is shipped. No `Math.random`, no clock.
A picture holds, at each point: the slope across and down (red, green), the height (blue), and the tone (alpha: how
much of the material's second colour shows). Size in pixels: 512 at the rough tier, 1024 at preview and film
(`materials.pixels`). The size in metres is the material's `tileM` (one repeat); `depthM` is how deep the marks are.
The detail is laid by size in metres on the thing itself (`object`), in the room (`room`) or by the shape's own UVs (`uv`).

Step kinds: `noise` slow or fine unevenness (cells across and down; 1 across gives streaks); `dots` small round dents,
one a cell at most, with a slow mask so they come in patches; `strokes` long thin marks in one direction with a spread;
`weave` threads (`plain`, `twill`, `rib`, `satin`); `stripes` thin uneven lines; `planks` boards with a gap;
`peel` patches where a top coat is gone. A step's `amount` is height (negative digs in); `tone` shows the second colour.

| Material | Seed | One repeat (m) | Depth (m) | Steps, in order | Why |
| --- | --- | --- | --- | --- | --- |
| `clay` | 1987 | 0.08 | 0.0009 | `noise` (cellsU 5, cellsV 5, octaves 3, amount 0.35); `dots` (cells 140, share 0.8, radius [0.3, 0.7], amount -0.1, tone 0.12, maskCells 4, maskLow 0.3, maskHigh 0.65); `dots` (cells 5, share 0.3, radius [0.1, 0.26], amount -0.45, tone 0.12); `strokes` (count 7, length [0.1, 0.35], width [0.006, 0.014], turn 0.05, spread 0.5, amount -0.3, tone 0.0) | The men's and hands' clay: matte, a slow unevenness (pressed by hand), fine stipple that comes and goes in patches, a few small dents, a few long shallow tool marks. Read from copies of F1 and P1. |
| `plaster` | 4401 | 1.7 | 0.004 | `noise` (cellsU 6, cellsV 6, octaves 5, amount 0.18); `peel` (cellsU 9, cellsV 9, octaves 4, level 0.73, amount -0.6, tone 1); `dots` (cells 90, share 0.5, radius [0.3, 0.7], amount -0.06); `strokes` (count 10, length [0.1, 0.35], width [0.0015, 0.003], turn 0.25, spread 0.3, amount -0.5, tone 0.5) | The walls: slow unevenness, patches where the top coat is gone and the plaster under it shows (second colour), fine pitting, a few cracks. A painted band below a line (bandY). Read from copies of V1 to V3. |
| `wood` | 5120 | 0.62 | 0.003 | `planks` (lines 4, lineWidth 0.06, amount -0.8, tone 1); `noise` (cellsU 1, cellsV 90, octaves 2, amount 0.2, tone 0.3); `strokes` (count 40, length [0.03, 0.2], width [0.002, 0.004], turn 0, spread 0.06, amount -0.4, tone 0.4); `dots` (cells 9, share 0.3, radius [0.08, 0.2], amount -0.4, tone 0.5) | Bar, shelf, crates, door: boards with a dark gap, grain along the board, scratches along the grain, a few knocks. Read from copies of V1 to V3. |
| `steel` | 6203 | 0.5 | 0.0012 | `noise` (cellsU 1, cellsV 160, octaves 2, amount 0.12, tone 0.25); `dots` (cells 6, share 0.5, radius [0.15, 0.45], amount -0.7, tone 0.15); `strokes` (count 30, length [0.02, 0.15], width [0.0015, 0.003], turn 0.1, spread 1, amount -0.3, tone 0.5); `noise` (cellsU 7, cellsV 7, octaves 3, amount 0, tone 0.3, maskCells 3, maskLow 0.45, maskHigh 0.7) | The kegs: brushed lines round the keg, a few wide dents, scratches, patches of dull stain. Read from the copy of V1. |
| `floor` | 7307 | 1.1 | 0.003 | `noise` (cellsU 80, cellsV 1, octaves 2, amount 0.5, tone 0.3); `noise` (cellsU 9, cellsV 9, octaves 4, amount 0.2, tone 0.4, maskCells 3, maskLow 0.4, maskHigh 0.7); `strokes` (count 50, length [0.02, 0.12], width [0.001, 0.003], turn 0.25, spread 0.2, amount -0.5, tone 0.3); `dots` (cells 12, share 0.3, radius [0.05, 0.15], amount -0.4, tone 0.4) | The floor boards (the gaps are in the shapes and the bake, so the layer has none): grain along the boards, worn patches, scuffs, knocks. Read from copies of V2 and V3. |
| `wool` | 8101 | 0.1 | 0.0003 | `weave` (pattern "twill", threadsU 60, threadsV 60, amount 0.6); `stripes` (lines 3, lineWidth 0.045, amount 0.25, tone 1); `noise` (cellsU 40, cellsV 40, octaves 2, amount 0.2) | Pinstripe wool: a twill weave, thin pale stripes, a little fuzz. Read from the copy of P1 (Sal's suit). |
| `leather` | 8202 | 0.12 | 0.0006 | `dots` (cells 36, share 0.95, radius [0.5, 0.8], amount 0.25); `strokes` (count 26, length [0.15, 0.5], width [0.004, 0.01], turn 0.1, spread 0.6, amount -0.7, tone 0.6); `noise` (cellsU 5, cellsV 5, octaves 3, amount 0.25, tone 0.25, maskCells 3, maskLow 0.5, maskHigh 0.75) | Leather: fine pebbled grain, long soft creases, worn patches that are lighter and rougher. Read from the copy of P1 (Vince's jacket). |
| `satin` | 8303 | 0.06 | 8e-05 | `weave` (pattern "satin", threadsU 220, threadsV 220, amount 0.5, tone 0.5); `noise` (cellsU 3, cellsV 3, octaves 3, amount 0.5) | Satin: a very fine satin weave under slow soft folds; the sheen is the material's (low roughness, sheen). Read from the copy of P1 (Donnie's jacket). |
| `knit` | 8404 | 0.08 | 0.0011 | `weave` (pattern "rib", threadsU 22, threadsV 44, amount 0.8, tone 0.6); `noise` (cellsU 90, cellsV 90, octaves 2, amount 0.12) | Ribbed knit: wide ribs with stitches along them. Read from the copy of P1 (the turtleneck). |
| `denim` | 8505 | 0.08 | 0.00035 | `weave` (pattern "twill", threadsU 56, threadsV 56, amount 0.7, tone 0.35); `noise` (cellsU 50, cellsV 50, octaves 2, amount 0.15, tone 0.1) | Denim: a twill weave with pale threads showing. Read from the copy of P1. |
| `backdrop` | 9001 | 0.5 | 0.0002 | `noise` (cellsU 40, cellsV 40, octaves 2, amount 0.3) | The bench's grey card: nearly flat. |
| `plain` | 9002 | 0.4 | 0.0005 | `noise` (cellsU 30, cellsV 30, octaves 3, amount 0.3, tone 0.2) | What a room shape wears that has no material of its own yet: nearly flat. |
| `smoke` | 9107 | - | - | `noise` (cellsU 4, cellsV 4, octaves 5, amount 1.0) | Not a surface: the smoke's slow shapes; only the height is read. |
| `enamel` | 9102 | 0.4 | 0.0005 | `noise` (cellsU 30, cellsV 30, octaves 3, amount 0.3, tone 0.2) | The lamp's shade outside: deep green enamel, nearly flat, glossier than the walls. Read from the copy of V1. The shade's inside is a plain glow (`lightGroups.lamp.shadeInside`) that dims with the lamp. |

## What it costs (MEASURED on the build machine, software GL; UNKNOWN in a headset)

One frame, the second drawing of the same frame (room.v1, frame 33, 1360x765), seconds. MEASURED Dec 2, 2026, 5:29 AM MT.

| Tier | Samples | c9c370d | first pass (c6512b9 + anisotropy 2) | now |
| --- | --- | --- | --- | --- |
| rough | 1 | 0.2 | 0.8 | 0.5 |
| preview | 4 | 0.8 | 3.8 | 2.2 |
| film | 16 | 3.0 | 14.5 | 9.0 (8.3 with anisotropy 1; 8.2 with the lamp's shadow off) |

Four film stills at 2720x1530, two at a time: 112 s in all (MEASURED, round 2).
The cost is the lit material on every still shape (three layer reads and one stain read a pixel), not the shadow.
The tiers name the samples (1, 4, 16) and the asset set (rough shapes and 512 px layers; 1024 px layers above). The lamp's
one shadow map (2048 px) and the live lights (one spot, one point, one sky light) are the same in all tiers.
Triangles and draw calls for each sample are unchanged by the look: rough 51,878 triangles and 616 draws; film 386,508 and 616
(MEASURED at c6512b9). With the smoke of this folder in the room (2 draws) and the shade's inside (1 draw): film 390,462 triangles and 614 draws (MEASURED, round 3).

Measured again with the smoke in the room, alone on the machine, Dec 2, 2026, 6:17 AM MT (same frame, second drawing, seconds):

| Tier | c9c370d | now (round 5) | triangles and draws a sample, now |
| --- | --- | --- | --- |
| rough | 0.2 | 0.5 | 53,696 and 615 (51,878 and 616 at c9c370d) |
| preview | 0.9 | 2.6 | 390,014 and 615 (386,508 and 616 at c9c370d) |
| film | 3.6 | 11.0 | 390,014 and 615 |

(The same c9c370d film frame read 3.0 s at 5:29 and 3.6 s at 6:17: the machine's own spread is about a fifth.)
The smoke is 2 draws (8 sheets as one, 2 threads as one). Textures on the page: 14 now, 4 at c9c370d.
Against `budgets.rough` (200,000 triangles, 100 draw calls, 256 MB of textures; STATED starting numbers): the triangles are
under; the draws are over as they were before the look (the room's and the stand-ins' shapes, not the materials).

The room's still shapes joined by material (Dec 2 2026, `src/scenes/room/shapes.ts`): the twelve still objects of
the room's file were 12 draws and are 5 (the wood's: door, crates and shelf as one; the plain's: fan, sign,
dartboard, radio, phone and calendar as one; walls, floor and kegs as they were). MEASURED with
`src/world/bench/census.sh` at the rough tier: 645 draws a sample before, 638 after; 55,291 triangles both times.
MEASURED on film stills of V1, V2 and V3 (2720 by 1530) before and after: 0 of 4,161,600 pixels differ on each.
The joined mesh hangs under the part of its first object, so the census gives 0 draws to the parts joined into it.
The draws by part are now read with `npm run draws` (47 s; `src/capture/testing/draws.mjs`, six moments from the
seat). `src/world/bench/census.sh` and `census.patch` are gone (Dec 2, 2026, 11:02 AM MT, the lead's word).

Layers made in code at load, MEASURED at 1024 px, milliseconds: clay 222, plaster 457, wood 150, steel 342, floor 393, wool 305,
leather 374, satin 259, knit 267, denim 223, backdrop 160, plain 204, smoke 206 (`enamel` is the same recipe kind as `plain`:
not measured). None is over a second. The rough tier makes them at 512 px.
Texture memory, MEASURED: 7 layers at 1024 px are 39,146,835 bytes with their mipmaps (5,592,405 bytes each). All 14 would be
about 78 MB at 1024 px and about 20 MB at 512 px (STATED from the size of one), against 256 MB with everything else.
The lamp's shadow map: 2048 x 2048 (about 16 MB as a depth texture, STATED).

## How to make the stills

```
node tools/still.mjs --view room.v1 --preset hand.before-draw --format 2720x1530 --tier film --out out/work/world/NAME.v1.png
node tools/measure.mjs patches --frame out/work/world/NAME.v1.png --key V1 --view room.v1
node src/world/bench/still.mjs --view room.v1 --lamp 0 --format 2720x1530 --tier film --out out/work/world/NAME.lampoff.png
node src/world/bench/still.mjs --bench ball --lamp 0.2 --view eyes --place 0,1.12,0.4 --aim 0,1.12,-0.6 --fov 16 --format 896x896 --out out/work/world/ball.png
node src/world/bench/still.mjs --bench head --head out/work/look/ict_facekit/sal-head.film.glb --lamp 0.2 --view eyes --place 0,1.09,0.4 --aim 0,1.09,-0.6 --fov 30 --format 1200x896 --out out/work/world/head.png
node src/world/bench/still.mjs --bench cloths --lamp 0.2 --view eyes --place 0,1.12,0.4 --aim 0,1.12,-0.6 --fov 36 --format 1600x600 --out out/work/world/cloths.png
```
Sal's head is built by `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (not this folder's).
The approved pictures are only ever read as copies under `out/work/`.

## Looks tried, by count

Rounds 1 to 5 (Dec 2, 2026), all counted as one round against the limit of 12 a part: room light and materials 12 looks
(r1 to r4 at full size and eight previews; round 5 changed the smoke only); clay and eye 10 looks; cloths 4 looks;
smoke 5 looks (one preview and round 5 for the sheets raised to the lamp).

Patch distance, MEASURED (15 fixed patches, mean / largest), film tier, 2720x1530, frame 33, hand.before-draw, seed 1987:

| View | c9c370d | round 1 | round 2 | round 3 | round 4 | round 5 |
| --- | --- | --- | --- | --- | --- | --- |
| V1 | 21.195 / 40.343 | 20.886 / 40.331 | 19.273 / 40.381 | 18.746 / 39.489 | 18.748 / 39.489 | 18.473 / 40.352 |
| V2 | 18.139 / 36.249 | 30.685 / 54.585 | 17.998 / 36.249 | 20.953 / 36.249 | 20.271 / 36.249 | 20.638 / 36.249 |
| V3 | 26.911 / 47.528 | 19.108 / 35.696 | 24.047 / 44.375 | 18.957 / 35.696 | 19.490 / 35.696 | 19.559 / 35.696 |

The three means together: 66.245 at c9c370d, 58.656 in round 3, 58.509 in round 4, 58.670 in round 5.
Round 4 changed the plaster's second colour and the wall's lower band. Round 5 changed the smoke only: the sheets went from
eye height (1.18 to 1.5 m, 14 sheets, 2.6 m across, density 0.045) up to the lamp (1.38 to 1.56 m, 8 sheets, 1.3 m across, density 0.03).
Most of V1's patches lie on the men's stand-ins, which this folder does not draw.

Wall crops of the first seat's frame, mean linear light (Y), MEASURED (V1's copy / c9c370d / round 5 / round 5 with the lamp off):
wall beside the door 0.271 / 0.061 / 0.114 / 0.022; ceiling 0.080 / 0.081 / 0.127 / 0.015; wall upper right 0.095 / 0.024 / 0.064 / 0.008;
the door's pink 0.130 / 0.119 / 0.166 / 0.076. (Round 3's 0.107 and 0.162 for the wall upper right and the ceiling had the smoke's
sheets in front of them.)

The `standins` view, MEASURED at the first seat (preview, 1360x765): 99.89% of the picture is one colour, #f71fcc (the stand-in
colour after the grade), the smoke and every wall, floor and keg among it; 1,109 pixels are not: 13 small red marks on the table
(#ea394b, about 14 by 7 pixels each), a row 2 pixels high at the door's top (#cb009f) and 25 pixels at the table's edge. Which
shapes those are is UNKNOWN to this folder; none wears a material of `src/world/`. The scene swaps every marked mesh's material
for one flagged material in that view (`src/capture/gamescene.ts`); the look's materials also take the flag themselves
(`flagged`, `uFlagColour`; `flagMaterial`), tested in `tests/world.flag.test.ts`.

## Round 6 (the room's second owner of the look, Dec 2, 2026, 6:35 to 8:20 AM MT)

What changed, and where it is written in full: `pipeline/blender/room/README.md`, "The lamp's group in parts".

- The lamp's group of the light map is four parts that are mixed (`bake.lamp` in `config/look.json`); a wide light
  at the bulb lights the walls at head height; the bead curtain stops the lamp at the doorway (`doorCover`).
  `lightGroups.lamp.baked` 2.8 -> 2.4.
- The wall's band, MEASURED on V1's copy under the fitted view (not by eye): top edge 1.01 m up on the back wall
  (rows 643 and 644 of 1530), 1.09 m on the left wall; the wall below reads 0.44 to 0.67 of the wall above. `bandY`
  0.98 -> 1.05. The band's colour is the wall's colour times V1's own ratio below over above (red 0.488, green 0.522,
  blue 0.675).
- Where the band ends (lead, B93: each wall follows the picture that shows it most fully): `bandOff` (right wall,
  from z -0.5) and `bandOffLeft` (left wall, from z -0.2); `wBandOff` and `wBandOffLeft` in `materials.ts`.
- The plaster's colour: `colourA` `#c6b08d` -> `#cbad9c`. MEASURED in five wall boxes of V1 and V2 at equal light:
  the frame was short of blue by 1.15 to 1.65 times (middle 1.28), red 1.05, green 0.96. The new colour has the same
  luminance to four places (0.4079 with `colourB`), so the bake's grey for the walls did not move.
- The bulb: `lamp.bulbAboveRim` 0.04 -> 0.08 m (`src/scenes/room/layout.ts`); V1 hides the bulb.

Looks in round 6, the room: 10 of 12 (looks 7 to 10 are below the table; look 10 was not kept). Patch distance, MEASURED (mean of 15 patches; film tier, 2720x1530, frame 33,
hand.before-draw, seed 1987):

| View | before (8cbfbbd) | bake1 | mix2 | mix3 | look 5 (bake4) | look 6 (bake5) |
| --- | --- | --- | --- | --- | --- | --- |
| V1 | 18.473 | 22.043 | 20.781 | 19.495 | 18.862 | 18.777 |
| V2 | 20.638 | 16.958 | 17.126 | 16.694 | 16.785 | 16.385 |
| V3 | 19.559 | 27.904 | 24.990 | 21.266 | 25.197 | 24.298 |

bake1: the four parts, a plain bulb for the wide light, back 1, baked 2.8. mix2: back 0.6, baked 2.4. mix3: the wide
light even with distance, back 0.5, the band at 1.05 m and off the right wall. Look 5: the door's sheet, the
plaster's colour, the band off the left wall from z -0.2. V3 went from 21.266 to 25.197 with look 5: the left wall
lost its band there and is 2 to 3 times as light as V3's picture (0.30 against 0.106), so the band had been hiding
a wall that is too light. The cause is the wide light on the side walls.

Look 6 (the lead's road (a), 7:51 AM MT): the wide light weaker towards the side walls in the bake (`bake.lamp.sides`:
left 0.55, right 0.78), and the pull chain's shadow taken out of the wide light's parts (it drew a dotted line up the
left wall; SEEN gone in `out/work/world/bandend6.left.png`). All three means came down a little. V3's wall patches
are still 18 to 21 L* lighter than the picture (r1c1 to r1c3: 56 to 59 against 36 to 39), and five of V3's patches
lie on things the frame does not have (the big crate and the chair of the picture; the men's stand-ins), so the
wall alone cannot bring V3 to its picture. The four crops at look 6: wall beside the door 0.255, back wall top
strip 0.078, wall upper right 0.123 (0.136 at look 5; the picture 0.097), door's pink 0.130; the pass line 3.28.

Looks 7 and 8 (the third owner, Dec 2 2026): V3 with the lamp off came first. MEASURED, V3's left wall, L* of
r1c1/r1c2/r1c3: the picture 36.2/38.8/38.0; look 6 56.1/57.1/59.0; lamp off 19.4/22.3/24.4; the fill alone
16.0/18.6/19.7. So the light that kept that wall up is the lamp's baked group, and in it the wide light. Changed in
the bake only (nothing painted, B111): `bake.lamp.sides.left` and a new `leftPower`.

| View | look 6 | look 7 (left 0.1, leftPower 1.5) | look 8 (left 0.0, leftPower 1.0) |
| --- | --- | --- | --- |
| V1 | 18.777 | 18.293 | 18.012 |
| V2 | 16.385 | 16.363 | 16.355 |
| V3 | 24.298 | 21.576 | 20.573 |

V3's wall at look 8: 40.7/39.4/40.5. Worse numbers at look 8 (look 6 -> 8; all move away from the picture): V3 r1c5
L* 29.6 -> 21.5 (picture 44.8); V1 r2c1 31.6 -> 29.7 (picture 41.5); V1's crop of the wall beside the door 0.254 ->
0.252 (copy 0.272); the back wall's top strip 0.078 -> 0.075 (copy 0.080). Still far on V3: r2c3 75.7 (picture
37.2), r2c2 60.3 (40.0), r3c1 40.1 (4.3), r2c1 45.1 (18.0). Wall upper right 0.122 (copy 0.097), door's pink 0.130
(0.134), the pass line 3.345 (3.382).

From 9:00 AM MT the frames are made on the tree with join 27 in it (the stand-in men wear the world's materials and
answer the live lights), which moved the means with no change to the room: look 8 reads V1 14.679, V2 15.294, V3
19.132 there. Looks from 9 on are compared on that tree.

Look 9: the neon's group baked again with the bake's bead strands in the doorway (the mend of 7:22 AM; no number of
the config changed). MEASURED look 8 -> 9: V1 14.679 -> 14.686 and V2 15.294 -> 15.333 (both a little worse: V1 r2c2
12.1 -> 12.3, V2 r1c1 33.3 -> 33.6), V3 19.132 -> 18.859. The door's pink 0.130 -> 0.136 (copy 0.134), the pass line
3.345 -> 3.367 (copy 3.382), wall beside the door 0.252 -> 0.251 (copy 0.272), wall upper right 0.122 -> 0.121.
Minutes: film 248 s, rough 328 s (stills beside it).

Look 10, NOT KEPT (nothing of it is in the repo): the lamp's mix at wide 0.53, back 0.45 (the second owner's forecast
for the pass line, made at look 6). MEASURED look 9 -> 10: V1 14.686 -> 14.724, V2 15.333 -> 15.415, V3 18.859 ->
18.878; the pass line 3.367 -> 3.523 (copy 3.382). Every mean rose, so the mix stays at wide 0.5, back 0.5.

The men's light at head height, on the bench only (B129; nothing of it is in the live groups or in `lights.ts`):
`node src/world/bench/heads.mjs` puts a grey ball (and with `--balls grey,clay` a skin-like one) at each man's head
and reads its L* from the player's side and the lamp's side, upper and lower half. `--trial JSON` (`trial.mjs`)
tries a light on the page: `wide` (a wide light at the bulb that goes out with the lamp), `bounce` and `fill`
(factors). `still.mjs` takes the same `--trial`. The page hands its lights to the bench as `vrPokerWorld.lights`.
MEASURED base, grey ball, all lights: Sal 38.2, Vince 34.1, Donnie 39.3 from the player's side, the lower half
lighter than the upper on every ball; lamp off 1.3, 2.1, 1.2. The trials' tables are in the hand-over.

The men's light, in the game (M46, B157, B167; Dec 2 2026): `config/look.json` has `lightGroups.lamp.wide`
(strength 3.0, 89 degrees, softness 0.1, no fall with distance) and the bounce from below is 1.0 (was 4.0).
`lights.ts` builds the wide light `world.light.lamp-wide` `upM` (0.5 m, the lead's ruling of 12:07 PM MT, Dec 2 2026) over
the lamp's place; its strength is the lamp's level times the key. It has a shadow picture of its own
(`lightGroups.lamp.wide.shadow`, the lead's ruling B216): the picture's box runs from `nearM` to `farM` along the light's
aim, from just over the men's crowns to just under their chins, so only what stands at the heads' height is drawn
into it. A thing is walked into that picture only if its own box meets the picture's box (the lead's ruling B223): three.js
asks only whether the ball around a thing meets it, which drew the stand-ins' six lower arms and clipped them away
whole. A mesh that bones move, and a mesh of many copies, keep three.js's answer, since their geometry's box is not
where they are drawn; the lamp's own picture is walked as three.js walks it. MEASURED: 20 draws a sample with the
three stand-ins (26 before the box rule, 38 uncut), by `bench/cost.mjs`; `node src/world/bench/casters.mjs` prints
what is walked into it, thing by thing, with its shape and its height. On Dec 2, 2026 at 4:40 PM MT it was 22 draws and 1,340 triangles a sample (Sal's stand-in has a lower arm and a hand ball in the band), and 2 textures: against main the rough tier draws 255 for 233. `node src/world/bench/drawlist.mjs` reads the same from the renderer's own calls, pass by pass (the view, each light's shadow picture). The room's baked light does not read it. `node src/world/bench/men.mjs` stands a built head's file at the three men's places in
the game's own room (the bench word `men`: no grey card, the stage stays shown; the stand-in heads are hidden for the
still), tries lights on the page from a JSON list, draws each head close from the seat or the seat's V1, and writes
boxes beside each still (forehead, cheek, under the brow, the nose and the chin, the eye, the wall behind).
`python3 src/world/bench/boxes.py table DIR on|off TRIAL...` reads them as L* a* b*; `sheet.py` lays stills side by
side for a mail. The tries, the tables and what no try holds are in `pipeline/look/bench/MEN-LIGHT-BUILT.md`.

Why V2 had gone further from its picture between c9c370d (18.139) and 8cbfbbd (20.638), by patch (MEASURED, dE to
the picture before -> after): r2c4 +18.0 and r2c5 +17.4 (the painted band on the right wall, where V2 shows none);
r3c5 +19.8 (the floor at L 5.0 where the picture has the side table's top at L 34.8); r2c1 +6.9; r1c3 +3.4 (the
crates); r1c1 +1.3. The right way: r1c4 -10.6, r1c5 -12.7.

Named crops (wall, wood, steel, floor) beside V1 and V2, boxes set by looking at grids laid over the copies and the
frames: `out/work/world/named.py` made the sheet; its numbers are in the hand-over.

## Known gaps (said, not hidden)

- The lamp's bounce off the table onto what moves is a STAND-IN (a sky light whose strength follows the lamp), not a bake.
- Smoke: NOT DONE: disturbance by hands and thrown things; thickening over the night. The threads start at stand-in places.
- The men, the table, the hands and the loose things are still unlit stand-ins of other folders: they do not wear these materials yet.
- The headset path applies no gain, lift or saturation; `gradeNumbers()` is the one place to ask (kit/REQUESTS.md row 5).
- Sal's head file once had its eyeballs inside out, and the bench drew an inside-out eyeball's back (`insideOut()` in `bench.ts`). The head's builder turned them out at 54bcf06, which is in `main`, and `tests/look.winding.test.ts` holds it. The head the lead gave on Dec 2 (10:00 AM MT) has 696 of 696 triangles and every normal of each eyeball facing out, in both files (MEASURED). So `insideOut()` is gone from `bench.ts` (10:56 AM MT, Dec 2): three close stills before and after, 0 pixels differ. An older head file with inside-out eyeballs now shows dark eyes at the bench; build the head from `main`.
- The bulb: raised in round 6 (`bulbAboveRim` 0.08 m).
- The bake, round 6: the pass line and the four crops are in `pipeline/blender/room/README.md`. The side walls are lighter than their pictures (numbers there).
- The smoke's haze under the lamp is not seen as a haze in the first seat's still at round 5; one thread is seen.
- The eye's highlight from the lamp is not seen from the front at the bench: the lamp is overhead and the lid covers where it falls.
- The grade and the live lamp were not checked against a grey card.
