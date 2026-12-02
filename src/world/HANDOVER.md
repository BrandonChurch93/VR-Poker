# src/world: hand-over from the look builder

Written 6:26 AM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. Read `src/world/README.md` first: it holds the recipes,
the measured cost and the known gaps. Nothing here has been judged. MEASURED, STATED and UNKNOWN are said on each line.

## What is pushed

Branch `agent/world`, last commit `the commit that carries this file (the pushed one before it was fbd6883)`, on top of `origin/main` as fetched at 6:19 AM.

- `config/look.json`: every number of the look. `lightGroups` (lamp, neon, fill: colour, baked gain, live strength, shadow,
  glows), `bake`, `materials` (14 recipes, the eye, layer sizes for each tier), `smoke`, `bench`, the grade.
- `src/world/look.ts`: reads the file. `groupGains`, `addGroups`, `liveStrengths`, `gradeNumbers`, `materialNumbers`, `layerPixels`.
- `src/world/lights.ts`: `buildLights(parent, neonAt)`: the lamp (spot, one 2048 px shadow), the neon (point), the fill and a
  STAND-IN for the lamp's bounce (a sky light that follows the lamp).
- `src/world/materials.ts`: `worldMaterial(name, tier, options)`, `eyeMaterial()`, `bakedLight(map, tops)`.
- `src/world/textures.ts`: `makeLayer(recipe, px)`: the surface layers, made in code from a seed (no Math.random, no clock).
- `src/world/smoke.ts`: `buildSmoke(parent, tier, middle, neonAt)`: sheets and threads, a function of tick and seed.
- `src/world/bench.ts`, `src/world/bench/still.mjs`: the test ball, the cloth balls, Sal's head; the bench's still command.
- `src/scenes/room/shapes.ts`: the room wears the shared look: walls `plaster`, floor `floor`, door, crates and shelf `wood`,
  kegs `steel`, the shade `enamel`; fan, sign, dartboard, radio, phone, calendar `plain`. The three baked groups are added with
  the file's gains; the lamp dims and goes out; the live lights and the smoke are in the scene.
- No file from anyone else was added: nothing new for `ASSETS.md`. No paid service, no credential, nothing bought.

## What is not pushed, or not done

- Nothing is left uncommitted in my folders. `out/work/world/` (stills, sheets, helper scripts) is local only, by the rules.
- Job 1: done as a first pass. NOT done: the call from `grade()` in `src/capture/api.ts` (not my folder; kit/REQUESTS.md row 5);
  the men, hands, table and loose things do not wear the look yet (other folders; same row).
- Job 2 (clay): a first pass. Fine stipple and tool marks are faint; no seams. The eye's lamp highlight is not seen from the front.
  Sal's head as built on this branch has its eyeballs inside out; the bench tests for it and draws their backs.
- Job 3 (room materials): a first pass on walls, wood, steel, floor. There is no bar shape in the room's file and the table's
  edge is not the room's: neither wears anything of mine.
- Job 4 (cloths): a first pass on balls. No folds (a ball has none). The wool's stripes pinch at the ball's poles.
- Job 5 (smoke): tick and seed only. The sheets were raised from eye height to the lamp and thinned in round 5 (the lead's
  word: streaks at eye height stand against V1). NOT DONE: disturbance by hands and thrown things; thickening over the night;
  threads from the cigars' own tips (two stand-in starts in `smoke.thread.starts`).
- The stand-in flag: every material of the look takes `flagged` and the stand-in colour (`flagMaterial`); my own test of it
  is `tests/world.flag.test.ts`, a NEW file in `tests/`, which is not my folder: the lead asked for the test. No other
  file of `tests/` was touched.
- `npx vitest run` whole: one test fails on this machine, and it is not of this folder: `tests/faces.head.test.ts`, "lids
  close fully in a blink", on the rough head I built here from this branch's pipeline (`out/work/look/ict_facekit/`, not in
  the repo): 1 point of the right eyeball shows. The test is skipped where the head is not built. The head's builder
  mended the head at `agent/blender-look` 54bcf06 (the lead's word); that is not on `main` yet.
- One merge commit, `549d3e6`, has git's own message and NO `Co-authored-by` trailer. It is pushed and cannot be changed
  without a rewrite, which the rules forbid. Every other commit of mine has the trailer once.

## Measured, last round (round 5)

Film tier, 2720x1530, frame 33 of `hand.before-draw`, seed 1987. All MEASURED.

| View | c9c370d (mean / largest) | round 5 (mean / largest) | the frame against the picture |
| --- | --- | --- | --- |
| V1 | 21.195 / 40.343 | 18.473 / 40.352 | 4.622 L* lighter |
| V2 | 18.139 / 36.249 | 20.638 / 36.249 | 6.315 L* darker |
| V3 | 26.911 / 47.528 | 19.559 / 35.696 | 7.578 L* lighter |

The three means together: 66.245 at c9c370d, 58.670 now (58.656 in round 3, 58.509 in round 4). V2 is further from its
picture than at c9c370d. Most of V1's patches lie on the men's stand-ins.

Wall crops of the first seat's frame, mean linear light (V1's copy / c9c370d / round 5 / round 5, lamp off): wall beside the
door 0.271 / 0.061 / 0.114 / 0.022; ceiling 0.080 / 0.081 / 0.127 / 0.015; wall upper right 0.095 / 0.024 / 0.064 / 0.008; the
door's pink 0.130 / 0.119 / 0.166 / 0.076.

One frame's cost (software GL, 1360x765, second drawing; c9c370d / now): rough 0.2 / 0.5 s; preview 0.9 / 2.6 s; film 3.6 / 11.0 s.
A sample now: rough 53,696 triangles and 615 draws; film 390,014 and 615. Against `budgets.rough` (200,000 triangles, 100
draws, 256 MB of textures, STATED): triangles under; draws over, as they were before the look (616 at c9c370d); the look's
layers are about 20 MB at 512 px in the rough tier (STATED from the measured size of one, 5,592,405 bytes at 1024 px).

The `standins` view at the first seat (preview, 1360x765): 99.89% of the picture is #f71fcc, the smoke among it, the same
before and after the materials took the flag (the scene swaps every marked mesh's material in that view); 1,109 pixels are
other colours (13 red marks on the table, a 2 pixel row at the door's top, 25 pixels at the table's edge): whose they are is UNKNOWN to me.

Looks by count, all rounds: room 12 of 12 (used up); clay and eye 10; cloths 4; smoke 5.
Sheets (local, sent to the lead): `out/work/world/sheet.r5.v1|v2|v3|lampoff|smoke.{jpg,png}`, `sheet.r3.clay|cloths.{jpg,png}`.
Job 3's sheet of named crops (wall, wood, steel, floor beside V1 and V2) was made once (`out/work/world/mat.py`) and NOT sent:
its crop boxes were set without looking and fall on the wrong things (a tray, a chair, a shoe). Setting the boxes is a next step.

## Commands, with their minutes (MEASURED on this machine unless said)

| Command | Time |
| --- | --- |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/room tests/world` | 2.5 s (56 tests in 7 files) |
| `npx vitest run` (alone) | 6 min 4 s (364 s). Run at 6:20 AM MT on fbd6883 (join 23 merged in): 1,159 passed, 1 failed, 2 skipped (1,162 tests in 96 files, 95 files passed). The one failure is not of this folder (see above). Before the merge, at 6:10: 1,106 passed, 1 failed (the same one), 2 skipped in 89 files, 343 s. |
| `npm run -s determinism -- --preset hand.whole` | 36 to 43 s |
| `node tools/still.mjs --view room.v1 --preset hand.before-draw --format 2720x1530 --tier film --out out/work/world/NAME.v1.png` | about 60 s, two at a time |
| `node tools/measure.mjs patches --frame out/work/world/NAME.v1.png --key V1 --view room.v1` | about 2 s |
| `node src/world/bench/still.mjs --view room.v1 --lamp 0 --format 2720x1530 --tier film --out out/work/world/NAME.lampoff.png` | about 60 s |
| `node src/world/bench/still.mjs --bench ball --lamp 0.2 --place 0,1.12,0.0 --aim 0,1.12,-0.6 --fov 30 --format 1200x896 --tier film --out out/work/world/NAME.ball.png` | about 20 s |
| `node src/world/bench/still.mjs --bench head --head out/work/look/ict_facekit/sal-head.film.glb --lamp 0.2 --place 0,1.13,-0.3 --aim 0,1.13,-0.6 --fov 30 --format 1600x900 --tier film --out out/work/world/NAME.face.png` | about 25 s |
| `node src/world/bench/still.mjs --bench cloths --lamp 0.2 --place 0,1.12,0.3 --aim 0,1.12,-0.6 --fov 14 --format 2000x600 --tier film --out out/work/world/NAME.cloths.png` | about 20 s |
| `node src/world/bench/still.mjs --view room.v1 --timing 1 --format 1360x765 --tier rough --out out/work/world/cost.png` | about 10 s; prints the second drawing's seconds and each layer's making time |
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (Sal's head; not mine) | 147 s (its own record) |
| `node tools/sheet.mjs --out P.png --title T --labels "a\|b\|c" A.png B.png C.png` then `ffmpeg -i P.png -vf "scale='min(1568,iw)':-2" -q:v 3 P.jpg` | about 3 s |

At most two stills at a time on this machine. A still builds its own frozen copy of the site when it starts: do not change
`src/` or `config/` while a batch of stills is starting, or the later ones draw the changed look.
The approved pictures: copy to `out/work/` first (`out/work/world/refs/` holds my copies); `git status --short references/approved`
must print nothing before every commit.

## The request for the room's bake (the lead said: write it; the room's next owner gets it)

ROW FOR kit/REQUESTS.md (exact words)

From: the look builder (agent/world), Dec 2, 2026, 6:19 AM MT.
Whose folder: `pipeline/blender/room/` (the room's light map; the room's next owner). Nothing in `src/world/` or `config/look.json` can do it.
What is needed: bake the lamp's group again so that the lamp lights the walls at head height more and the ceiling less. In V1 the wall beside the door is 3.4 times as light as the ceiling; in the frame it is 0.9 times. The shade is closed above and open below: the ceiling should get only what comes back off the table and the walls. After the bake, give the three groups' tops as now; the look's gains are then set again in `config/look.json` (`lightGroups.lamp.baked`, now 2.8).
Why: the browser adds each baked group with one gain (`config/look.json`), so it cannot move the wall and the ceiling apart. Raising the lamp's gain until the wall is V1's would make the ceiling 3.8 times V1's.
The numbers, MEASURED: mean linear light (Y) of four crops of V1's copy and of the frame from the first seat (room.v1, film tier, 2720x1530, frame 33, hand.before-draw, seed 1987). Each crop is given as parts of the picture's width and height (x0, y0, x1, y1).

| Crop (x0, y0, x1, y1) | V1 (copy) | frame at c9c370d | frame now (round 5) | now, lamp off |
| --- | --- | --- | --- | --- |
| wall beside the door (0.70, 0.30, 0.715, 0.40) | 0.271 | 0.061 | 0.114 | 0.022 |
| ceiling (0.62, 0.01, 0.75, 0.04) | 0.080 | 0.081 | 0.127 | 0.015 |
| wall, upper right (0.80, 0.03, 0.93, 0.12) | 0.095 | 0.024 | 0.064 | 0.008 |
| the door's pink (0.56, 0.30, 0.60, 0.40) | 0.130 | 0.119 | 0.166 | 0.076 |

So now: the ceiling is 1.6 times V1's, the wall beside the door 0.42 of V1's, the wall upper right 0.67 of V1's. (In round 3 the ceiling read 0.162 and the wall upper right 0.107: the smoke's sheets lay between the eye and those crops then and added their light. They are out of that line now.)
Also for the same owner, smaller: the bulb hangs below the shade's rim in the room's shapes (`lamp.bulbAboveRim` 0.04 in `src/scenes/room/layout.ts` is above, the shape in the file is seen below from the first seat); V1 hides the bulb.
Not asked: any change to a kit number, to a test, or to the look's file.

## Next steps for a fresh owner, in order

1. The room's bake: the request above is the room's next owner's. When the map is baked again, set `lightGroups.lamp.baked`
   again and take the four wall crops again (the table above).
2. Walls: the lower band. Now `materials.plaster.bandY` 0.98 (metres up), `bandSoft` 0.02, `bandColour` `#8c836b`; the wall
   above is `colourA` `#c6b08d`, `colourB` `#aba293`, marks `tileM` 1.7, `depthM` 0.004, `stain` 0.25. The height 0.98 was read
   off V1 by eye, once: it is NOT MEASURED. Measure the band's top edge on V1's copy under the fitted view
   (`src/scenes/room/fit.ts`) on the back wall and on the left wall, and set `bandY`. V1's wall is more olive and its peeled
   patches are smaller and paler; V2's has long streaks down it. Change `materials.plaster` only; keep the wall crops on every sheet.
3. Clay: the fine marks. Now `materials.clay`: `tileM` 0.08, `depthM` 0.0009, `cavity` 0.34; the layer's steps: stipple
   `dots` 140 cells a tile (0.57 mm a dot cell) at amount -0.1 under a mask of 4 cells; dents `dots` 5 cells at -0.45; tool
   marks `strokes` 7 a tile, 0.1 to 0.35 of the tile long, 0.006 to 0.014 wide, amount -0.3, tone 0. SEEN at film tier on the
   ball and on Sal's head beside F1 and P1 (sheet r3, clay): the dents are seen; the stipple and the tool marks are faint; there
   are no seams (no step makes one). Next: raise `depthM` or the stipple's amount one at a time, add a `seams` step to
   `textures.ts` (a soft groove along a path, a few in a tile), and look at the head at film tier each time. 10 looks used of 12.
4. The eye: when the head of `agent/blender-look` 54bcf06 (eyeballs turned out) is on `main` and is the one the bench loads,
   take `insideOut()` out of `src/world/bench.ts` (it only turns a file that tests inside out; it does nothing to a file that
   is right). The lamp's highlight is not seen from the front at the bench: check it from a seat once Sal sits under the lamp.
5. When the engine's owner has done kit/REQUESTS.md row 5 (men, hands and table wear `worldMaterial`, `grade()` reads
   `gradeNumbers()`): run the three seat stills again and log the patches; most of V1's patches lie on the men.
6. Neon: V1's glow on the door and beads is wider than the bake's neon group gives. The gain is `lightGroups.neon.baked`;
   the width is the bake's (pipeline).
7. Smoke: the sheets are now at the lamp (`smoke.sheet`: 8 sheets, 1.38 to 1.56 m, 1.3 m across, density 0.03); the haze is
   not seen as a haze from the first seat. Then the two things not done (disturbance, thickening): the sim already writes
   the smoke's disturbances down (tests/sim.test.ts). The threads' starts move to the cigars' own tips when the men have them.
   It stays flagged a stand-in part.
8. Cost: the rough frame is 0.5 s against 0.2 s at c9c370d on software GL. If it has to come down, the place is the three
   layer reads a pixel on the still shapes (`materials.ts`, the `W_BAKED` path), not the shadow.
9. Before every push: `git fetch origin && git merge origin/main`, `npx tsc --noEmit`, `npx vitest run tests/room tests/world`,
   `npm run -s determinism -- --preset hand.whole`, then `git push origin agent/world`. Merge only; the commit trailer once.
