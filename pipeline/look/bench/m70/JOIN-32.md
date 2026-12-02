# The light's commits for join 32: the files the manager's M51 asks for, with their numbers

The seventh look builder, Dec 2, 2026. MEASURED by me on this machine (4 cores, the browser draws in software:
SwiftShader; no headset) unless a line says STATED or UNKNOWN. Nothing here is judged.
The branch is `agent/world` at `ca031f94` (the four commits of the light, the box rule `efdd7c55` between them,
and the built eye's mend `8664223a`); main is `7c7f3f10`.

By the lead's ruling of 4:50 PM MT `agent/world` is NOT in join 32: it is named for the join after it, from the
pushed tip. The lead's ruling of the same hour: the key of the proposal under (d) and the two smaller ways are not
built before the manager's word.

## A worse number first: the rough tier draws more than main

On the rough tier the branch draws 255 a sample against main's 233: 22 draws, 1,340 triangles and 2 textures
more. The manager's M51 says "no light and no draw more on the rough tier without my word". The lead's ruling B265
took "the counters are the same" from the sixth builder's count: that count set the eyes' key against the
branch's own tip before the key (254 against 254), not against main. What the 22 are, and at which commit the
count leaves main's, is under (d) below.

## (a) The frame time over 300 frames in `?mode=probe`, rough tier, main against the branch

`node src/world/bench/frametime.mjs NAME` (3 min 20 s a read): the game's page at `?mode=probe&tier=rough&stats=1`,
1280 by 720, seated; the probe's own text (240 frames after 30 left out) and, where kept, my own count on the same
loop (300 frames after 30). Four reads, one after the other, nothing else running, 4:25 to 4:39 PM MT; main's from
a tree of `7c7f3f10` with the same script.

| read | tree | the probe's mean | median | 95 in 100 under | worst | my own count's mean (300 frames) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | main `7c7f3f10` | 555.4 ms | 533.3 | 700.0 | 899.9 | not kept (my job's print cut it off) |
| 2 | branch `ca031f94` | 565.9 ms | 533.4 | 733.3 | 849.9 | not kept |
| 3 | main `7c7f3f10` | 574.1 ms | 516.7 | 800.0 | 1066.6 | 565.87 ms |
| 4 | branch `ca031f94` | 557.6 ms | 533.4 | 683.4 | 866.7 | 559.64 ms |

- Means of the two reads: main 564.8 ms, the branch 561.8 ms: the branch reads 3.0 ms LOWER.
- The noise: the two reads of one tree differ by 18.7 ms (main) and by 8.3 ms (the branch). The difference between
  the trees is inside it: no rise beyond the noise can be read here.
- A fault of mine: during read 3 I made six git trees (about 40 s of disk work, 4:32:50 to 4:33:27 PM). Read 3 is
  not clean; it is the highest. Without it: main 555.4 against the branch's 565.9 and 557.6.
- What these numbers are not: the browser draws in software here (SwiftShader), 1.8 frames a second. What the
  pass costs on a graphics card or in the headset is UNKNOWN.

## (b) The three heads at the bulb and above, with the eye boxes

`heads.eyes.jpg` (`heads.py`): a row a tree (four rows: main, the branch, the branch with the eyes' key alone
false, the branch with both keys false); for each man his close still at 320 by 320 with the two eye boxes
drawn, then his right and his left box at 2 times, nearest pixel. Made by
`node src/world/bench/men.mjs --head <the film head, sha256 8a8b33f7...> --trials pipeline/look/bench/m46/built.json --lamp 1 --views close --out DIR`
(68 s for the three stills; film tier, 1280 by 1280, the lamp on, the head's file stood at each man's place; the
camera is the bench's close camera on each head) and counted by `python3 src/world/bench/eyes.py close STILL...`.
The head is `agent/blender-look` 36f82adc, the file's own eye materials (so on these stills the eyes take the
built eye's way of `8664223a`).

Pixels at 255 in each eye's box, and the box's lightest pixel (L*):

| tree | Sal's left | Sal's right | Vince's left | Vince's right | Donnie's left | Donnie's right |
| --- | --- | --- | --- | --- | --- | --- |
| main `7c7f3f10`: the wide light at the bulb, no shadow of its own | 4 (100.0) | 4 (100.0) | 0 (83.9) | 12 (100.0) | 13 (100.0) | 5 (94.9) |
| branch `ca031f94`: 0.5 m up, the cut shadow, both keys on | 4 (100.0) | 4 (100.0) | 0 (83.9) | 12 (100.0) | 13 (100.0) | 5 (94.9) |
| branch with the eyes' key alone false (`eyesFromBulb` false, `shadow.takeBelow` on) | 0 (97.3) | 0 (95.9) | 0 (73.4) | 5 (98.5) | 16 (100.0) | 5 (94.1) |
| branch with BOTH KEYS FALSE (`eyesFromBulb`, `shadow.takeBelow`) | 0 (97.3) | 0 (95.9) | 0 (73.4) | 5 (98.5) | 16 (100.0) | 5 (94.1) |

The boxes (x, y, width by height in the 1280 by 1280 still): Sal 404,435 and 761,435 (116 by 45); Vince 719,405
(118 by 46) and 954,443 (113 by 43); Donnie 210,447 (113 by 44) and 439,423 (119 by 46). None is over the manager's
bound of 20. Vince's left eye has no pixel at 255 on any of the four rows. SEEN on Sal's stills: the stand-in's hand ball and
cigar stand in front of the built head's nose and mouth (the bench stands the head's file at the stand-in's place). On these close stills, with the bench's
own camera, Sal's eyes read 4 and 4 on main and on the branch; from the player's eye on the scene's bench page the
same head read 0 before `8664223a` and 9 after (EYES-POINT.md): the two cameras are not one, and the close
camera's 4 was there before the mend (the sixth builder's table has the same 4).

## (c) V1 from the seat, a still of each tier beside a copy of the approved V1

`v1.tiers.jpg` (`v1.py`): a row a tier (film 16 samples, preview 4, rough 1); the branch before the built eye's
mend (`2b63de73`, which has the light's four commits), the branch after (the same tree with the mend, later `8664223a`), and a COPY of the approved V1
(`out/work/world/refs/V1.png`), each at 640 by 360. Made by
`node src/world/bench/still.mjs --view room.v1 --lamp 1 --format 1280x720 --tier TIER --out FILE` (15 s a still):
the game's first seat camera `room.v1`, frame 33 of `hand.before-draw`, the lamp on. Pixels that differ between the
two branch columns: film 0, preview 0, rough 0 of 921,600. The three means of the branch against the copies
(`bash pipeline/look/bench/m46/game.sh NAME`, film, 2720 by 1530, 15 patches, 2 min 40 s): V1 16.285, V2 15.591,
V3 19.519. Main's three means were not read by me today: UNKNOWN here.

## (d) What the cut shadow adds on the rough tier: draws, triangles, textures

`node src/world/bench/cost.mjs` (35 s; the game's page through `tools/still.mjs`, view `room.v1`, frame 33 of
`hand.before-draw`, 1280 by 720; the page's own counters `vrPoker.stats()`), a sample:

| tree | tier | draws | triangles | textures | programs | geometries |
| --- | --- | --- | --- | --- | --- | --- |
| main `7c7f3f10` | rough | 233 | 55,503 | 18 | 18 | 107 |
| branch `ca031f94` | rough | 255 | 56,843 | 20 | 18 | 107 |
| main `7c7f3f10` | film | 233 | 391,818 | 18 | 18 | 107 |
| branch `ca031f94` | film | 255 | 393,158 | 20 | 18 | 107 |

More on the branch, on both tiers: 22 draws, 1,340 triangles, 2 textures.

### What the 22 draws are (the lead's question of 4:32 PM MT), from the renderer's own calls

`node src/world/bench/drawlist.mjs` (15 s, rough): it wraps, on all 268 things of the scene, the two calls
three.js itself makes before each draw (`onBeforeShadow` into a light's shadow picture, `onBeforeRender` into the
view), and draws the seat's still again.

| pass | main: draws, triangles | branch: draws, triangles |
| --- | --- | --- |
| the view | 202, 53,235 | 202, 53,235 |
| the shadow picture of `world.light.lamp` | 29, 1,428 | 29, 1,428 |
| the shadow picture of `world.light.lamp-wide` (the cut shadow) | the light casts false: no pass | 22, 1,340 |
| written down by the wrappers | 231 | 253 |
| the page's own counter | 233 | 255 |

- The 22 draws and the 1,340 triangles are the cut shadow's pass, to the unit. The view and the lamp's own shadow
  are the same on both trees. 2 draws on each tree are of no thing in the scene (not listed: UNKNOWN which).
- The 22 by thing, all of them the men's stand-ins (the same list by `node src/world/bench/casters.mjs`, which walks
  the scene as three.js does; the two lists agree, 22 things and 1,340 triangles):
  Sal 9: head ball (252 triangles, 1.15 to 1.43 m), the box on the head (12), the cigar (12), the torso box (12,
  top at 1.13 m), the neck cylinder (32), three arm cylinders (96; tops at 1.12, 1.13 and 1.25 m), a hand ball (168,
  1.19 to 1.29 m).
  Vince 7: head ball (252), the box on the head (12), the toothpick (12), the torso box (12), the neck (32), two arm
  cylinders (64).
  Donnie 6: head ball (252), the box on the head (12), the torso box (12), the neck (32), two arm cylinders (64).
  Nothing of the room, the table, the chairs, the lamp or the kegs is drawn into it.
- The 2 textures: on the branch the wide light has a shadow picture of 2048 by 2048 with its texture and a depth
  texture; on main it has no picture. The renderer gives a count of textures and no list, so that these two are
  the two is STATED from 18 + 2 = 20.
- The count is this frame's. It is what stands between 1.06 and 1.53 m. At noon the fifth builder listed 20 things
  (1,140 triangles); today Sal's stand-in has a lower arm and a hand ball in the band (32 + 168 triangles more).
  STATED by the sixth builder on a scratch tree (not checked by me): with the built Sal's body the same pass was 33
  draws and 27,413 triangles.

### At which commit the count leaves main's

The rough still at each commit, each in a tree of its own
(`node tools/still.mjs --view room.v1 --preset hand.before-draw --format 1280x720 --tier rough --out FILE`, 15 s):

| commit | draws | triangles | textures |
| --- | --- | --- | --- |
| `0bfa5fcf`, before the light's commits | 234 | 55,671 | 18 |
| `53445144`, the height | 234 | 55,671 | 18 |
| `cfc3f8aa`, the cut shadow: THE FIRST TO LEAVE | 260 | 57,003 | 20 |
| `efdd7c55`, the box rule (B223) | 254 | 56,811 | 20 |
| `850b9c04`, way (b) | 254 | 56,811 | 20 |
| `df83c136`, the eyes' key | 254 | 56,811 | 20 |
| `ca031f94`, today's tip (with the mend `8664223a` and main `7c7f3f10`) | 255 | 56,843 | 20 |

### The earlier count "the same"

It was not another page or mode. Both counts used the game's page through `tools/still.mjs`
(`src/world/bench/cost.mjs`): view `room.v1`, frame 33 of `hand.before-draw`, 1280 by 720, rough tier, 1 sample,
`vrPoker.stats().perSample`. They were set against different trees. The sixth builder's (its hand-over, below in
`src/world/HANDOVER.md`): "Cost at `df83c136`: 254 draws a sample ... the tip's": the eyes' key against the branch
before the key, which already had the cut shadow. Mine: the branch against main. So "the counters are the same"
holds for the eyes' key, for way (b) and for the mend; it does not hold for the cut shadow against main.

### A proposal only, not built: the rough tier held at main's count

One key, for example `lightGroups.lamp.wide.shadow.rough` set false: on the rough tier `wide.castShadow` stays
false. `buildLights` would take the tier from the room's build (`src/scenes/room/`, which has `stage.tier`).
STATED, not measured: the rough tier would then draw as main does (233 draws, 18 textures), because the view and
the lamp's shadow are the same on both trees today. What it would cost, STATED: on the rough tier the wide light
would stand 0.5 m up with no shade of its own on the men, so the faces on rough and on film would not be lit the
same; way (b) would do nothing on rough; the eyes' key would still work (it reads no picture). The men's rows on
rough without the pass: UNKNOWN. Two smaller ways, STATED only: draw the picture only on a frame where a man moved
(the 22 draws stay on those frames and the 2 textures stay); or let only the 8 head things cast (about 8 draws for
22; the 2 textures stay).

## (e) The read with BOTH KEYS FALSE, on the same stills

A tree of `ca031f94` with `lightGroups.lamp.wide.eyesFromBulb` false and `lightGroups.lamp.wide.shadow.takeBelow`
false (a scratch tree, `out/work/before7`; not pushed), the same command and the same three views:

| view | mean, both keys on | mean, both keys false | pixels that differ of 4,161,600 | the largest difference, of 255 |
| --- | --- | --- | --- | --- |
| V1 | 16.285 | 16.285 | 16,320 | 24 |
| V2 | 15.591 | 15.591 | 1,553 | 36 |
| V3 | 19.519 | 19.519 | 6,503 | 16 |

The three means are the same to three places; the stills are not the same (the fourth and fifth columns). The
rough tier's counters with both keys false: 255 draws, 56,843 triangles, 20 textures, 18 programs: the keys add and
take no draw. The eyes with both keys false are the third row of (b).

## What is still owed for the naming

- The read with both keys false on one tree: it is here, (e) and the third row of (b), on a scratch tree of
  `ca031f94` with the two keys false.
- A fresh reviewer's reading of the three heads with and without the eyes' key: OWED, not mine to make. The sheet
  for it is `heads.eyes.jpg`: its rows are main, the branch with both keys on, the branch with the eyes' key alone false
  (`eyesFromBulb` false, `shadow.takeBelow` on) and the branch with both keys false.
- The frame time on a graphics card or in a headset: UNKNOWN.
- The cut shadow's pass with the built bodies of the scene's own files: STATED by the sixth builder as 33 draws
  and 27,413 triangles with the built Sal's body on its scratch tree; not checked by me.

## What the join must take, and in what order

Not four commits: the light's commits stand on others of `agent/world` that main does not have. In the branch's
own order: `f46f87c6` (the men's light bench), `3205bd14` (a pattern on a skinned mesh), `53445144` (the height),
`cfc3f8aa` (the cut shadow), `efdd7c55` (the box rule, B223: without it the pass is 260 draws, not 254),
`850b9c04` (way (b)), `df83c136` (the eyes' key), `4c985555` (the frame time's bench), `8664223a` (the built eye's
point, M70), then this hand-over's commit. Taken as one merge of `agent/world`'s tip they come in that order.
`df83c136` needs `cfc3f8aa`; `8664223a` needs `df83c136`; `tests/world.eyespoint.test.ts`, `tests/world.shade.test.ts`
and `tests/world.lights.test.ts` read the tip's `config/look.json` and `src/world/lights.ts`.
