# src/world and the room's light: hand-over from the second builder of the look

Written 8:08 AM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. Read `src/world/README.md` ("Round 6") and
`pipeline/blender/room/README.md` ("The lamp's group in parts") first. Nothing here has been judged: every line says
what was MEASURED, what is STATED, and what is UNKNOWN. The first owner's hand-over (6:26 AM) is kept below this one.

## What is pushed

Branch `agent/world`, last commit: the one that carries this file. Before it: `b17fec1` (look 6 and the merge of `origin/main` c31e17d), and before that `2828c3d`.

- `pipeline/blender/room/bake_light.py`: the lamp's group is baked as four parts (the cone straight on a surface, the
  wide light straight on a surface, what comes back from each) and mixed by `bake.lamp` of `config/look.json`. The
  wide light is a point at the bulb: full to 4 degrees above level, gone by 24, the same strength at every distance
  (`evenAtM` 2.5), weaker towards the side walls (`sides`). A sheet across the doorway stops 0.9 of the lamp
  (`doorCover`). The shade throws no shadow of the lamp; the pull chain throws none of the wide light.
- `pipeline/blender/room/mix_light.py`: a new mix from the kept parts in 5.2 s. `build_room.py`: `--light-groups lamp`,
  `--lamp-lights wide`. `room.layout.json`. The README.
- `config/look.json`: `lightGroups.lamp.baked` 2.4; `bake.lamp`; `materials.plaster`: `colourA` `#cbad9c`, `bandY` 1.05,
  `bandColour` `#938182`, `bandOff`, `bandOffLeft`.
- `src/world/materials.ts`, `src/world/look.ts` (the band's two ends), `src/scenes/room/layout.ts` (`bulbAboveRim` 0.08).
- `src/world/bench/cost.mjs`: the frame's cost as one command.
- `public/models/room/room.{film,rough}.{glb,light.png,light.json}`.
- No file from anyone else was added. No paid service, no credential, nothing bought.

## What is not pushed, or not done

- `out/work/` is local only, by the rules: the stills, sheets, kept parts of the bake and helper scripts named below.
- Steps 3 to 9 of the first owner's hand-over are NOT done: the clay's fine marks on Sal's head, the eye, the neon's
  width, the smoke, the rough tier's cost in the layer reads. Not started. Their words stand below as written.
- The neon's group was not baked again. It is 233 s at film (the record's own number).
- The men, hands and table do not wear the look (not my folders; kit/REQUESTS.md row 5, the first owner's).

## Measured in round 6 (all MEASURED unless said)

Film tier, 2720x1530, frame 33 of `hand.before-draw`, seed 1987. Looks used: 6 of 12 for the room in round 6.

The pass line (wall beside the door over the back wall's top strip, first seat): V1's copy 3.39; before (8cbfbbd) 0.91;
look 5: 3.27; look 6: 3.28.

| Crop of V1 (linear light) | V1's copy | before (8cbfbbd) | look 5 | look 6 |
| --- | --- | --- | --- | --- |
| wall beside the door | 0.272 | 0.116 | 0.262 | 0.255 |
| back wall, top strip (the request's "ceiling") | 0.080 | 0.128 | 0.080 | 0.078 |
| wall upper right | 0.097 | 0.065 | 0.136 | 0.123 |
| the door's pink | 0.134 | 0.174 | 0.130 | 0.130 |

| Patch mean | before (8cbfbbd) | bake1 | mix2 | mix3 | look 5 | look 6 |
| --- | --- | --- | --- | --- | --- | --- |
| V1 | 18.473 | 22.043 | 20.781 | 19.495 | 18.862 | 18.777 |
| V2 | 20.638 | 16.958 | 17.126 | 16.694 | 16.785 | 16.385 |
| V3 | 19.559 | 27.904 | 24.990 | 21.266 | 25.197 | 24.298 |

Look 6 is road (a) of the lead: `bake.lamp.sides` left 0.55, right 0.78 (the wide light weaker towards the side
walls), and the pull chain's shadow out of the wide light's parts (SEEN: the dotted line up the left wall is in
`bandend.left.over.png` of look 5 and not in `bandend6.left.png` of look 6). The lamp's baked light, MEASURED on the
kept parts, look 5 -> look 6: left wall 1.5 m up at z 0.56 0.2214 -> 0.1585, at z -0.6 0.1011 -> 0.0703; right wall
1.4 m up at z 0.65 0.2203 -> 0.1811; the wall beside the door 0.1836 -> 0.1777. The frames against the pictures at
look 6: V1 7.0 L* lighter, V2 1.4 L* lighter, V3 14.5 L* lighter. V3's largest patch is r3c1 at 47.9: the picture
has a dark crate there (L 4.3), the frame the lit wall (L 47.6).
Sheets (local): `out/work/world/sheet.bake5.v1|v2|v3.{jpg,png}` (look 6), `sheet.bake4.*` (look 5), `sheet.mix3.*`.
The parts the bake has on every sheet: the lamp's four parts mixed cone 1.0, wide 0.5, back 0.5, drawn at
`lightGroups.lamp.baked` 2.4; the neon's and the fill's groups as the first bake left them (their channels are equal
byte for byte before and after, MEASURED in both sets).

The bake: the lamp's four parts 7 min 3 s at film, 8 min 51 s at rough (with stills beside it); the wide light's two
parts alone 3 min 45 s at film, 4 min 50 s at rough. Before this round the lamp's group was 2 min 44 s at film. The light
picture: film 2,103,138 bytes before, 1,964,802 now; rough 2,051,421 before, 1,887,683 now. The shapes files kept their
size (film 6,946,868, rough 1,070,256). Against `budgets` (config/showcase.json): every file is under
`site.largestFileMb` 10; the light picture is 2048 by 2048 as before, so its share of `rough.textureMb` did not move.

Named crops at look 6 (picture | frame, as L a b, and the distance; in brackets the distance before, at 8cbfbbd):
V1 wall right of the door, upper 50.5/8.8/20.3 | 49.9/12.7/24.7, 5.8 (13.4). V1 wood, a crate's face 27.0/20.7/19.3 |
26.4/13.1/18.0, 7.7 (12.4). V1 steel, the upper keg 45.4/15.4/18.4 | 35.2/3.9/13.7, 16.0 (16.3): the frame's keg has no
yellow band and no bright rims. V2 right wall, upper 55.0/11.0/23.0 | 60.5/12.0/26.0, 6.4 (12.7; 8.9 at look 5). V2
wood, the top crate 29.7/17.0/17.3 | 25.6/18.2/25.8, 9.5 (11.0). V2 floor 24.4/18.1/11.4 | 9.6/10.6/11.4, 16.6 (22.9):
the frame's floor is far darker. V2 steel: the frame shows no keg there.
The sheet: `out/work/world/sheet.bake5.named.{jpg,png}`; `python3 out/work/world/named.py NAME "TITLE"` makes it again.
The boxes were set by looking at grids laid over the copies and the frames.

Where two approved pictures disagree (written in `pipeline/blender/room/README.md`; nothing is built for them): the band
(V1 has it on the back wall, V2 has none on the right wall, V3 none on the left: the lead's B93, each wall follows the
picture that shows it most fully); the side table (T: 0.459 by 0.457 m; V2: 1.2 m or more and turned about 45 degrees;
it follows T).

## The frame's cost

One command, run alone on the machine, 30 s: `node src/world/bench/cost.mjs`. It prints the table below for the
tree it stands in. Run it before and after every pass of the look and keep both prints.

How every number here was taken: software drawing (SwiftShader in headless Chrome, 4 cores), the first seat's view,
1280x720, the page's own counters through `tools/still.mjs`. No machine with a graphics chip. A headset: UNKNOWN.

| line | c9c370d (before the look's pass) | 8cbfbbd (the pass) | 2828c3d (this round) | the aim |
| --- | --- | --- | --- | --- |
| `budgets.rough.drawCalls` | 616 | 615 | 615 | 100: OVER, before and after |
| `budgets.rough.triangles` | 51,878 | 53,696 | 53,695 | 200,000: under |
| `budgets.rough.textureMb` | UNKNOWN | about 42 MB added (STATED by arithmetic) | the same | 256 |
| film tier, one sample | 616 draws, 386,508 triangles | 615, 390,014 | 615, 390,010 | none |
| textures / programs / geometries | 4 / 11 / 139 | 14 / 15 / 139 | 14 / 15 / 139 | no key |
| lights | UNKNOWN | 1 spot, 1 point, 2 sky lights | the same | no key |
| shadow maps | 0 seen | 1 (2048 px) | the same | no key |
| film still, 16 samples | 4.12 s | 10.61 s | 10.62 s | none |
| rough still, 1 sample, fresh page (two runs) | 1.06, 0.91 s | 1.52, 1.55 s | 1.57, 1.50 s | none |

This round's work is in the baked picture and in colours: it costs the frame nothing (10.62 against 10.61 s).
The pass, one part off at a time (film, 16 samples; the pass adds 6.49 s): the four live lights 1.27 s; the smoke
1.15 s; the lamp's shadow 1.10 s; the surface pictures and their code 0.77 s. No one part is the cost. The rest (2.2 s
or more) was not split off; STATED: the lit material on every shape, where c9c370d drew flat unlit shapes.
The scripts of those runs: `out/work/cost/alone.sh` (local).

## The 615 draws, by part (MEASURED at 8cbfbbd, whose count is the tip's)

One command, 7 s: `src/world/bench/census.sh`. It puts a count into `src/capture/gamescene.ts` for one rough
still of the first seat (`src/world/bench/census.patch`), prints it, and takes it out again; it is never committed.
It counts every shape that is switched on, those outside the camera's view too, so it sums to 625 where the page's
counter says 615.

| part | shapes | draws | materials |
| --- | --- | --- | --- |
| the table and what lies on it (`table (stand-ins)`) | 190 | 450 | 34 |
| the two hands | 101 | 101 | 3 |
| the three men (Sal 18, Vince 18, Donnie 17) | 53 | 53 | 53 |
| the room's file | 19 | 19 | 19 |
| the smoke | 2 | 2 | 2 |

So the room is 21 of the draws and is not where they are made: the table's things are 450 (190 shapes that carry
more than one material each), the hands 101. The table and the hands are the engine's and the hands' owners'.
The room's 19: walls, floor, door, kegs, crates, shelf, beads, lamp chain, dartboard, radio, phone, calendar one
each; lamp 3; fan 2; neon sign 2. No two of them share a material object now. By recipe they could: door, crates and
shelf all wear `wood` (3 draws into 1 if their shapes were one mesh in the file); fan, sign, dartboard, radio, phone
and calendar wear `plain` with their own colours (8 draws; into 1 only if the colour went into the points' colours).
That would take the room from 19 to about 11 (the neon tube glows and stays its own). It was not done. (The 139 the page calls "geometries" is the whole
scene's, not the room's.)

## The stills for Review stop 1 (the band's ends; local files)

- `out/work/world/bandend6.right.png` (and `.jpg`), look 6; `bandend.right.png` is the same place at look 5 (the one
  the lead took for the room's card at 7:51). SEEN: the band runs along the back wall under the phone, turns the
  back right corner and ends on the right wall behind the tall crates; the right wall beyond is plain.
- `out/work/world/bandend6.left.png` (and `.jpg`), look 6; `bandend.left.over.png` is the same place at look 5. SEEN:
  the band shows on the left wall under the shelf, between the calendar and the kegs; the wall on the near side of
  Vince is plain down to the skirting. The soft end itself (z -0.2) lies behind Vince's head and the calendar from
  there. A still with the men switched off would show it; `tools/still.mjs` has no switch for that (not my folder).
- Made with scratch cameras in `src/scenes/room/views.ts`, put back after (`out/work/world/bandend6.sh`): room.v2
  from 0.9, 1.75, 0.9 to 2.5, 0.95, -0.9; room.v3 from -0.5, 2.3, 0.3 to -1.3, 0.6, -0.2.

## Commands, with their minutes (MEASURED on this machine, 4 cores)

| Command | Time |
| --- | --- |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- pipeline/blender/room/room.layout.json public/models/room/room.film.glb --set film --light public/models/room/room.film.light.png --light-groups lamp` | 7 min 3 s (the lamp's four parts). `--set rough` and the rough file names: 8 min 51 s with stills beside it |
| the same with `--lamp-lights wide` added | 3 min 45 s at film, 4 min 50 s at rough (the wide light's two parts; the cone's are read from `out/work/room-bake/<set>.parts.npz`) |
| `.tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- public/models/room/room.film.light.png --set film` | 5.2 s: a new mix of `cone`, `wide`, `back` from the kept parts |
| `out/work/world/stills.sh NAME` (V1, V2, V3 at film, two at a time, then the patches) | 1 min 50 s. `stills1.sh NAME` (one at a time, beside a bake): about 4.5 min |
| `out/work/world/sheets.sh NAME "TITLE"` (three sheets, the four crops, the patch lines; keep the title short so it is whole) | about 10 s |
| `python3 out/work/world/named.py NAME "TITLE"` (the sheet of named crops) | about 5 s |
| `node src/world/bench/cost.mjs` | 30 s, alone (at look 6: film 10.77 s, rough 1.57 and 1.57 s, 615 draws: the same as before it) |
| `src/world/bench/census.sh` | 7 s |
| `npx tsc --noEmit` | about 10 s |
| `npx vitest run tests/room tests/world` | 2.4 to 4.2 s (56 tests in 7 files) |
| `npm run -s determinism -- --preset hand.whole` | 38 s |
| `npx vitest run` (alone) | 5 min 33 s (332 s). Run at 8:01 AM MT on 2828c3d with look 6's changes in the tree (before `cost.mjs`, `census.sh` and the READMEs' last words were added): 1,181 passed, 0 failed, 10 skipped (1,191 tests in 99 files; 98 files passed, 1 skipped). Again at 8:09 AM MT on the pushed b17fec1 (origin/main c31e17d merged in), alone: 6 min 12 s (371 s), 1,252 passed, 0 failed, 10 skipped (1,262 tests in 110 files; 109 files passed, 1 skipped). |

At most two render processes at a time (a bake is one). A still builds its own frozen copy of the site when it
starts: do not change `src/` or `config/` while stills are starting. The approved pictures: copies only
(`out/work/world/refs/`); `git status --short references/approved` must print nothing before every commit.
The kept parts of the bake are local (`out/work/room-bake/`): on a fresh machine bake all four parts once (no
`--lamp-lights`) before a mix or a wide-only bake.

## Next steps for a fresh owner, in order

1. Road (a) of the lead (7:51 AM MT) is DONE as look 6: `bake.lamp.sides` (left 0.55, right 0.78, power 4) and the
   wide light's two parts baked again in both sets. It moved the left wall less than hoped: the lamp's baked light
   there fell by 28 to 30 percent (MEASURED on the kept parts), V3's wall patches by 8 to 20 percent in linear light,
   and they are still L 56 to 59 against the picture's 36 to 39. So first: one still of V3 with the lamp off
   (`node src/world/bench/still.mjs --view room.v3 --lamp 0 --format 2720x1530 --tier film --out out/work/world/NAME.v3.lampoff.png`,
   about 60 s) to see what share of that wall's light is not the lamp's baked group (the fill, the neon, the live
   lights). Then either `sides.left` lower (one config number, `--lamp-lights wide`, 3 min 45 s film and 4 min 50 s
   rough) or the fill on that wall. Five of V3's 15 patches lie on things the frame does not have (the picture's
   big crate and chair; the men's stand-ins), so the wall alone will not bring V3's mean to its picture.
   Road (b) (the band back on the left wall) is NOT to be taken: B93 stands.
2. The draws: the room is 21 of 615 (the table above; `src/world/bench/census.sh` counts them again). The table's
   things and the hands (551) went to the engine's owner (the lead, 8:00 AM MT). The room's 19 are the look's: merge
   by recipe at build (door, crates and shelf into one `wood` mesh; the `plain` things into about two with the
   colour in the points), 19 to about 11. The manager's bound on it (B109, 7:53 AM MT): "cutting draws changes
   nothing that is seen; a cut that would comes to me first with a still before and after. The count against the
   aim stays a record, not a gate". So: draw V1, V2 and V3 before and after the merge and compare them pixel for
   pixel; the same bytes, or the worst difference named in 255ths. A cut that changes what is seen is not made: the
   two stills go to the lead. Not started.
3. The rest of the 12 looks of round 6 (6 used). In this order, one thing a look, the three sheets and the four
   crops each time:
   - The neon's group baked again (233 s at film): the bead strands' copies stood at the room's middle in every bake
     before 7:22 AM, so the neon's channel was baked with them in the wrong place. Take the door's pink crop after.
   - The wall upper right on V1 reads 0.123 against 0.097 at look 6, and the pass line 3.28 against 3.39 (the
     wall beside the door 0.255 against 0.272). A mix of
     `wide` 0.53 and `back` 0.45 was forecast (not drawn) to bring the line to about 3.40 and lighten the side walls
     about 4 percent. It is a 5.2 s mix a set.
   - V2's floor: L 9.6 against the picture's 24.4. `materials.floor` and the cone's light on the floor.
   - The keg: no yellow band and no bright rims (`materials.steel` has neither; the shape has no rims marked).
   - V2's wood is too yellow (b 25.8 against 17.3); V1's wood is short of red (a 13.1 against 20.7).
4. The live lamp (the app's spot light, 72 degrees) does not reach the seated men's faces; the baked wide light is
   only on the room's still shapes. When the men wear the look (kit/REQUESTS.md row 5), their light at head height
   has to come from somewhere: a live light like the wide one, or a number from the bake. UNKNOWN which; ask the lead.
5. Then the first owner's steps 3 to 9 below, in their order (the clay's fine marks on Sal's head as built from
   `origin/agent/blender-look`; the eye; the neon's width; the smoke; the rough tier's cost).
6. Before every push: `git fetch origin && git merge origin/main`, `npx tsc --noEmit`, `npx vitest run tests/room tests/world`,
   `npm run -s determinism -- --preset hand.whole`, `git status --short references/approved` (nothing), then
   `git push origin agent/world`. Merge only; the commit trailer once.

---

# The first owner's hand-over (6:26 AM), kept as written

Its step 1 (the bake) and step 2 (the band) are done in round 6 above. Its numbers are of round 5.

## (first owner) src/world: hand-over from the look builder

Written 6:26 AM, Dec 2, 2026 (Mountain Time). Branch `agent/world`. Read `src/world/README.md` first: it holds the recipes,
the measured cost and the known gaps. Nothing here has been judged. MEASURED, STATED and UNKNOWN are said on each line.

### What is pushed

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

### What is not pushed, or not done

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

### Measured, last round (round 5)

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

### Commands, with their minutes (MEASURED on this machine unless said)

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

### The request for the room's bake (the lead said: write it; the room's next owner gets it)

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

### Next steps for a fresh owner, in order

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
