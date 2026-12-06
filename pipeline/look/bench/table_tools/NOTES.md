# The table unit's working notes (table_builder_twenty)

A running log so the work can be picked up from the repo alone. Times are Mountain Time, Dec 4, 2026.

- 1:54 PM. Merged `origin/main` (fc7c1554) into `agent/blender-table` (tip c40998ad): merge commit b95384a4. MEASURED: 0 conflicts; `main` changed no file in the table's folders since the merge base 49b92567, and the branch changed no file outside them.
- 1:55 PM. On b95384a4: `npx tsc --noEmit` exit 0 (MEASURED); `npm run build` exit 0 (MEASURED); the whole `npm test` started.
- 2:30 PM. The whole run is still going (browser files). One file has failed so far: `tests/page.contextlost.test.ts`, third test, at 240,008 ms (the test's own limit). The first two tests of that file took 181,921 ms and 183,005 ms. To be settled: whether the table's built models (drawn on this branch, not on `main`) make the page slow enough to cross that limit.

## Dec 4, 2026, 2:56 PM MT: why `tests/page.contextlost.test.ts` test 3 times out on the merge (b95384a4)

All MEASURED on this machine (4 cores, headless Chrome drawing in software, 1280x720, rough tier), with a
copy of test 3's own steps that prints the time of each step (not a test; `out/work/prof/t3.mjs`, git-ignored).

| step of test 3 | `origin/main` fc7c1554 | this branch b95384a4 |
|---|---|---|
| open the page on `hand.before-draw` until ready | 13.8 s | 19.0 s |
| "Sit down" until seated | 23.5 s | 36.2 s |
| hand 1 with money in the pot | 3.2 s | 4.4 s |
| 10 + 10 live frames | 36.3 s | 47.3 s |
| loss, 10 frames, end, 10 frames, restore | 2.0 s | 2.6 s |
| 20 frames standing | 38.2 s | 51.2 s |
| "Sit down" again | 23.2 s | 31.3 s |
| 30 live frames | 51.0 s | 67.6 s |
| the whole of test 3 | 191.3 s | 259.6 s |

The test's own limit is 240 s. `main` has 49 s to spare on this machine; the branch is 20 s over. The
difference is the table: on `main` it is unlit stand-ins, on this branch it is the built models, lit by
the room's nine lights. One still of `room.v1`: 1.72 s on `main`, 2.20 to 2.30 s on the branch, 1.72 s
on the branch with the table hidden.

Where the table's time goes (one still, best of 3 or 4, each step on top of the one before):
every opaque table material drawn on one side instead of two 2.17 -> 1.93; no normal maps 1.88; no
shadows cast by the table 1.84; everything but the felt hidden 1.78; all hidden 1.72.
Texture filtering (anisotropy 8 -> 1), the roughness and metal maps, shadows received, and the glass:
each within the noise (0.05 s).

Next: draw the opaque table things on one side only (the models are closed solids; checked by counting
open edges in the GLB files), order the draw so hidden parts are not shaded, then run the file again.
The limit is not touched.

## Dec 4, 2026, 3:13 PM MT: the table's solid materials drawn on the outer side only

MEASURED, same machine and method as above. `src/scenes/table/draw.ts`, `outerSideOnly`.

- One still of `room.v1` at 1280x720: 2.20 to 2.32 s before, 1.93 to 2.01 s after (`main`: 1.72 s).
- The copy of test 3's steps: 259.6 s before, 230.5 s after (`main`: 191.3 s; the limit is 240 s).
  That leaves under 10 s, so more is still to be found before the whole run is made again.
- Pixels changed, of 921,600 in each still (rough tier, `hand.before-draw`, frame 33): `table.top` 35,
  `room.v1` 21, `room.v2` 7, `room.v3` 21, `table.player` 32. Looked at: one-pixel lines, where an inner
  face (a divider in the beer case) showed through a seam when both sides were drawn.
- `still.mjs` says `table.side` and `table.crate` do not exist yet and draws `room.v1` in their place.
- Each of these alone changed the still's time by 0.05 s or less (the noise): texture filtering 8 -> 1,
  2 or 4; no normal maps; no shadows from the small things; the order the table is drawn in; drawing
  the table before the room.

## Dec 4, 2026, 3:32 PM MT: the context-loss file alone, on 4eb0edcf

MEASURED: `npx vitest run tests/page.contextlost.test.ts`: 3 passed of 3, 609.82 s. Case 1: 161.7 s,
case 2: 161.1 s (182 s each on the merge), case 3: 237.3 s of its 240 s (over 240 s on the merge).
A live frame: 2.09 s (62,813 ms for 30 frames); 2.36 s on the merge.

Case 3 has 2.7 s to spare on this machine. What was tried to find more and what it gave (one still of
`room.v1`, 1280x720): the table's eight model parts unlit 1.96 -> 1.84 s; every solid table thing unlit
1.75 s (the time on `main`); the plain material in place of the physical one, with or without the
normal and roughness maps: no change. So what is left of the table's time is the lighting of its pixels
by the room's ten lights, the same sum every lit surface of the room and the men pays. Nothing more was
found that leaves the picture as it is.

The build crop boxes in `crops.json` are now set on the build's own `room.v1` still. The glass crop of
the build is the glass at the left seat, because the hands at rest cover the player's glass.

## Dec 4, 2026, 3:48 PM MT: pass 19 proofs; the lead's two meeting points

Pass 19 proofs are in `pipeline/look/bench/table_pass19/` (proof commit `ba60b5ed`, drawn from clean
`d1d66b70`).

Point (a), the WeakMap test (`tests/table.audio-and-events.test.ts`): it now allows a named list, each
made at module level: `seen` in `things.ts` and `grabHoldCache` in `draw.ts`; any other `new WeakMap`
in `src/scenes/table/`, or one of those two inside a function, fails. MEASURED: on this branch 4 passed
of 4 (one map). On the join `e7ed1b71` as it stands 1 failed (it names `draw.ts:810`, the map made
inside `buildTable`). On the join with that one line moved to module level (scratch, not pushed)
4 passed of 4 (two maps).

Point (b), read tick by tick with a copy of the hands' test that writes the card's state each tick
(scratch, `/tmp/wg`). MEASURED: the test aims the hand at the card's place of that tick, every tick, so
the hand chases the card. Tick 0: the hand steps 0.085 m in one tick and the card takes its speed,
5.07 m/s (both trees). On `main`'s table code the card stops dead at the felt's edge on tick 16; on
this branch it slides along the edge, the hand takes it on tick 25 while both move, and lets it go on
tick 28 with its middle at radius 0.520 m, 3 mm past the felt's 0.517 m: it rests `on: rail`. Tick
200: the hand steps 0.96 m in one tick to the card on the far rail; the push is the step times 60,
clamped to `SIM.maxSpeed` 18: the card leaves at 17.84 m/s with nothing between the rail and the room.

## Dec 4, 2026, 4:05 PM MT: (a) and (b) reported; main merged again; pass 19 measured

(a) and (b) were sent to the lead and to the joiner at 4:00 PM MT. MEASURED on a scratch tree (the
join `48677a8c` + this branch's `86e2c8b9` + Sal's hoist `557c995c`): `tests/hands.vr-and-perf.test.ts`
5 passed of 5; the table's files 20 passed, 1 failed of 21 (157 tests passed, 1 failed, 111.92 s). The
one failure is `tests/table.hands.test.ts` line 292: the hands' port `layout()` on the join returns
`feltRadius` and `railRise` too, and the test expects the object without them. It passes on this
branch. Not mended here: reported.

`origin/main` `7f168897` merged (`f47d180c`): kit notes only, 4 files, 0 conflicts. `npx tsc --noEmit`
exit 0, `npm run build` exit 0. The whole `npm test` was started on `f47d180c` at 3:59 PM MT.

Pass 19, the differences measured on the film tier of the seat view (`room.v1` beside V1). Each is the
mean of a small box on the same thing in each picture, CIE Lab, and dE2000 between the two means.

| Thing | Build Lab | V1 Lab | dE2000 | What else |
|---|---|---|---|---|
| Rail, near left | 23.9, 13.7, 18.2 | 24.0, 21.4, 16.6 | 6.0 | spread of L 2.5 against 10.5 |
| Rail, above the tape | 27.9, 15.0, 19.7 | 33.0, 25.6, 21.8 | 7.5 | spread of L 3.7 against 7.5 |
| Rail, right | 29.2, 17.7, 19.6 | 21.0, 20.5, 15.1 | 7.3 | spread of L 3.7 against 6.4 |
| Rail, far | 30.9, 12.2, 16.3 | 49.4, 32.8, 24.6 | 19.7 | V1's far rail carries a broad highlight |
| The tape on the rail | 45.6, 8.1, 17.0 | 55.7, 8.8, 11.7 | 10.8 | spread of L 7.0 against 11.9; a woven band against flat grey tape |
| Card back, the player's row | 44.8, 27.8, 19.8 | 62.3, 15.9, 4.7 | 19.7 | against the men's held fans in V1: 44.6 to 51.7, 20.4 to 25.1, 9.5 to 16.6 |
| Whiskey in a glass | 31.1, 18.2, 26.5 | 42.2, 22.9, 40.8 | 11.0 | |
| The ashtray (whole crop) | | | 19.84 | detail 0.44 of V1's |
| The bottle and two glasses (whole crop) | | | 9.88 | detail 0.43 of V1's |
| Bill paper on a banded stack | 82.7, 8.7, 27.9 | 72.0, 11.7, 21.9 | 8.9 | detail 0.48 of V1's; the pot is three banded stacks where V1 has two rolls on loose bills |
| Felt, clear of things | 50.6, -16.6, 22.7 | 45.0, -10.9, 17.0 | 6.9 | spread of L 5.1 against 12.6 |
| The lighter's body | 27.0, 9.1, 34.8 | 27.5, 1.2, 31.7 | 6.1 | about 100 px tall against about 210 px |
| A die | 74.5, 7.7, 20.6 | 21.2, 35.9, 23.5 (a red one) | 55.3 | the build has two ivory dice; V1 two ivory and two red; kit/02 line 37 says two dice |

The card back was ruled by the manager (M145 point 27, STATED): the back follows the men's held fans,
no medallion. Against those fans the build's back is within dE 8; against V1's own cards on the felt
it is 19.7 away. That is a ruling to ask of the lead, not a thing to mend unasked.

The five largest, worst first: (1) the rail's leather and its tape; (2) the glass things (bottle,
glasses, ashtray); (3) the money (paper, print, the pot's make-up); (4) the card backs, if V1's felt
cards are the target; (5) the felt's evenness. Pass 20 takes the rail and the tape.

## Dec 4, 2026, 4:20 PM MT: ruling B356 (a throw is the hand's last few ticks; the house card laid on the felt)

The lead's ruling B356 (4:07 PM MT), two mends on the table's side.

A release. Before, a thing let go left with the hand's velocity of the last tick alone, clamped only to
`SIM.maxSpeed` 18 m/s. Now `throwOf` (`src/scenes/table/queries.ts`) keeps the hand's velocity of each of
its last `HAND.throwTicks` (4) ticks in `world.things.handWas[side].moved` and a release leaves with
their mean; ticks the record does not hold count as standing still. A tick faster than `HAND.jumpSpeed`
(18 m/s, which is `SIM.maxSpeed`: a step of 0.30 m in one tick), or not a number, is a jump of the
tracking: the record is emptied, the release has no speed and no spin. No line of the kit or of
`config/showcase.json` gives a number for either; 4 ticks are 1/15 s. One line of `src/core/world.ts`
changed: the things slice's `handWas` gains the optional `moved`.

`layAt` (`src/scenes/table/things.ts`). A flat thing wider than the rail (the house card alone today)
asked for on the rail, or nearer the rail than its own reach, is laid at the nearest place on the same
line from the table's middle where the whole of it lies on the felt.

Tests: `tests/table.hand-arrives.test.ts` now 17 (8 new). `tests/table.hands.test.ts` line 248: the
real hand now moves at its speed for the four ticks before it lets go, where before the speed was set
on the last tick alone; the numbers it expects are the same. MEASURED: the table's and the hands'
files 30 passed of 30, 256 tests, 100.88 s; `npx tsc --noEmit` exit 0; the new file against the old
code 6 failed, 11 passed (of the 8 new tests 6 fail on the old code; the two that pass there are the
steady sweep and the coming back, which hold on both).

## Dec 4, 2026, 4:33 PM MT: pass 20, the rail's leather and its tape (code)

What changed, all in `pipeline/blender/table/textures.py` (the models are rebuilt from it):
- The rail's colours: base (0.315, 0.221, 0.213), worn (0.400, 0.280, 0.262), dark (0.120, 0.078, 0.070);
  before (0.276, 0.226, 0.190), (0.344, 0.287, 0.243), (0.126, 0.098, 0.079). A first try at
  (0.300, 0.185, 0.180) drew green at 0.37 to 0.41 of red where V1 has 0.45 to 0.49; this one draws 0.45 to 0.49.
- A seam round the rail at v 0.33, soft creases across the roll, roughness base 0.62 clipped to 0.44 to 0.80
  (before 0.80, clipped to 0.70 to 0.92).
- The tape: grey (0.60, 0.62, 0.65) (before 0.48, 0.48, 0.47), the weave cut from 0.10 to 0.03, long folds,
  roughness 0.33 (before 0.42). Its shape is not changed.
- `tests/blender.table.color.test.ts`: the rail's authored colour in the test follows the code, [80, 56, 54]
  (before [71, 58, 49]); the check itself (the packed colour within 3 of 255 of the authored one) is unchanged.

MEASURED before the commit, on scratch stills of `room.v1`, film tier, same boxes as pass 19 (mean Lab, dE2000
against V1): rail near left 23.3, 20.9, 18.5 (dE 1.5; pass 19: 6.0); rail above the tape 26.8, 22.2, 19.4
(5.1; 7.5); rail right 28.7, 26.2, 18.8 (6.4; 7.3); tape 58.5, 7.9, 12.6 (2.9; 10.8). Spread of lightness:
near left 2.6 (V1 10.5), above the tape 5.1 (7.5), right 6.4 (6.4). The clean proofs give the numbers that count.
The far rail's box of pass 19 was set partly off the rail (its lightness spread 22); it is set again for pass 20.

Still different, seen on the same stills: the build's rail stands 12 mm over the felt (`TABLE.railRise`) and
draws about 20 px tall at the far side, where V1's padded roll draws about 45 px tall under Sal's hand; the
tape is one clean band where V1 has two torn pieces, one lying on to the felt; V1's leather has a broad
highlight along its top that the build's has not.

Proof tools: `table.side` and `table.crate` are drawn with `still.mjs`'s free camera (`crops.json`, `closes`),
each beside its part of V2 or V3 (the lead's ruling, 4:22 PM MT).

## Dec 4, 2026, 5:55 PM MT: pass 20's clean proofs; the bought things (ruling B357)

Pass 20 proofs: `pipeline/look/bench/table_pass20/` (commit `9b86f7f8`), drawn from `852228e6`, an empty commit
whose tree is the tested `4bd04e4a`'s. They were drawn twice: a measuring script of mine wrote a `__pycache__`
into this folder during the first drawing and ten still records said `+changes`. Every Python run in the tree
now writes no bytecode (`PYTHONDONTWRITEBYTECODE=1`, or `python3 -B`).

MEASURED on the clean V1 still (film, dE2000 of patch means; pass 19 in brackets): rail near left 1.5 (6.0),
above the tape 5.1 (7.5), right 6.4 (7.3), far 6.3, tape 2.9 (10.8), felt 7.2. The whole felt-and-rail crop went
the other way, 9.65 (9.01), build lighter by dL 10.09 (8.66): the patch sits on the tape's lit top; over the whole
crop the build's tape is one wide pale band. Side table sheet 10.69 and crate sheet 5.51 (first sheets; the
free camera is not the approved pictures' camera, so the numbers compare two framings).

The bought things. The shop's `f5bb20d1` is merged whole (`85ee892a`): the kinds of the bought things are rows
of `kinds.ts` (the shop's commit; `BOUGHT` says what each menu thing is made as), and `world.shop` carries
`serve`, `orders`, `bought[].uid`, `gone`. The table reads them and is the one writer of `world.things`:
- `landing.ts`: the landing place. One pass at the tick the slide starts. Every place of a 2 cm grid inside the
  reach line, in twelve turns, the thing's own outline (a rectangle, or a 16-sided round); the place with the
  most room wins (room = the least of: the gap at rest to every thing, pile, card place, the pot's disc and the
  two resting hands' boxes; the gap on its last 7 cm of slide; the gap to the reach line). Room under 2 mm, or an
  arc over 0.45 m, is no place: the thing goes by the floor, to [0.352, 0.86], between the chair
  (`chairSideX` 0.235, my number: the chair is a solid in no unit) and the side table.
- `bought.ts`: `stepBought` in the table system's step. Nothing while Sal takes the price or reaches under.
  On the first `sliding` tick seen the things are made (`<uid>`, `<uid>.2`, `<uid>.3`; `data.bought` = the uid)
  over the rail on Sal's left and sent on a path timed to end on `since` + round(slideAcrossSeconds x 60).
  A floor thing is `away` until it comes out from under the table's edge. `gone` sets each thing of the order
  `away` unless a hand holds it.
- No clear SLIDING way exists on T's table for a circle of radius 3 cm or more (MEASURED, 1 cm grid, 1 cm
  clearance; radius 2 cm has one). So a felt thing is carried over in a low arc and slides the last 7 cm.
  Asked of the lead: is that what "carry it" means, or does something give way.

Ruling B361 (5:46 PM MT), coded in the same commit:
- The arc is accepted as Sal's hand's path. `serveWayOf(list, thing)` gives the whole way (from, come-down,
  rest, their ticks, the arc's lift, the turn) and `servePoseAt(list, thing, tick)` the pose at any tick, for
  Sal's scene. Until his scene plays the hand, the thing moves with NO HAND ON IT; a proof of a serve says so.
- The come-down is `config.table.serve.comeDownShortM` (0.07 m before the place) and the push takes
  `config.table.serve.pushSeconds` (0.28 s): numbers in the config, to be ruled again if the come-down lies
  beyond Sal's reach. (A dealt card's own slide stays `PATH.slideM` in `cards.ts`.)
- The places are tried on the 2 cm grid and then on a 1 cm grid (`fineGridM`); the fine grid's place is taken
  unless its arc is higher. The fine pass measures only places the field says could beat the coarse best.
  MEASURED: the camera's arc 0.186 m (0.345 m on the coarse grid alone), room 7.4 mm (2.3 mm).
- The bottle rocket is ruled 0.28 m and on the felt; the row is the shop's to change. MEASURED: a 0.28 m stick
  lands at [-0.25, 0.11] turned 60 degrees, 4.9 mm clear, arc 0.315 m; a 0.29 m stick has no place.
- One search, both grids, on this machine with nothing else running: 2.6 to 38 ms a thing; the two dice
  together 56 ms, the three darts 50 ms, all in the one tick the slide starts. On the headset UNKNOWN.

MEASURED on T's table (seed 1987), before B361's finer grid: 16 of the 18 menu things land on the felt; the boombox (0.45 m) and the
bottle rocket (0.30 m; a 0.28 m stick fits) go by the floor. Least rooms: camera 2.3 mm (7.4 mm on a 1 cm
grid), clippers 4.2 mm, extinguisher 11.6 mm, flare 12 mm, peanuts 12.6 mm. One search takes 2.0 to 11.5 ms on
this machine with two renders running (5 to 53 ms on a 1 cm grid, which is why the grid is 2 cm); on the
headset UNKNOWN.

## Dec 4, 2026, 6:30 PM MT: the landing search spread over the ticks before the slide (ruling B365)

Outside the table's folders in this commit: `config/showcase.json` gets `table.serve.searchTickMsMost` (4) beside
`comeDownShortM` and `pushSeconds` (the `table.serve` block came with the reader, accepted in B365).

- `landing.ts`: the search is written as steps (`landingSteps`, `foundSteps`): it counts its own work in rough
  microseconds of the build machine (`COST`, fitted to MEASURED times of each part) and stops each time
  `LANDING.sliceWork` (700) is done. `landingFor` runs the same steps to their end at once.
- `bought.ts`, `stepBought`: from the first tick a serve is seen (`taking_payment` or `reaching_under`) one slice
  a tick; on the first `sliding` tick the things are made at the places found. The search is kept beside the
  world in `servePlans` (a WeakMap by the things' slice): it is work done early and nothing else. A serve cut
  short drops it and nothing lands. A world that meets the slide with no search done (a take taken up at that
  tick) does the whole search on that tick and makes the same things at the same places (tested).
- When the table moves under a search. `tableState(list)` gives a number for the room on the felt (every
  thing on or over the table that is in no hand and not wholly inside the pot's disc or a card place) and
  the things that lie wholly inside those fixed places. The number changed, or a thing gone from a fixed
  place or moved in it: the search begins again. A thing come to lie inside a fixed place (a bet into the
  pot, a card dealt to its place) takes no room the place had not taken and can only raise an arc, so the
  search goes on and on the slide's tick the arcs of the places found are measured again (`landingAgain`,
  two measurements a thing) and the choice between the two grids made again: the landing is the one the
  whole search gives on that tick's table (tested against it, in a played night and with a bet put in by hand).
- A square thing (the die) is tried in the turns under a quarter turn only: a quarter turn on is the same
  outline. Same places; the two dice take 30 ms of search in place of 52.
- NOT covered, said plainly: a thing that leaves or comes to the felt outside the fixed places in the last
  ticks before the slide (a stack leaving a man's pile for the pot is one: the pile is not a fixed place)
  begins the search again, and if fewer ticks are left than the search has slices, the rest is done on the
  slide's tick. Slices needed on T's table: 6 (boombox) to 76 (three darts), of the 149 ticks of the reach.
- `tests/table.audio-and-events.test.ts` allows a WeakMap in the table's folder only by name; `servePlans`
  was added to its names with this commit and is put to the lead (the two before it: `seen`, and
  `grabHoldCache` by the lead's ruling).

MEASURED on this machine, nothing else running, the table's whole step tick by tick, least of 5 plays of each
tick (`out/work/worst.ts`, not in the repo; the test measures the same):
- before (`c9a362d4`): worst tick 61.11 ms (dice), darts 47.76, clippers 40.00, flare 26.14, bottle rocket
  24.84, camera 18.44, lighter 16.79, tonic 16.05, firecrackers 13.93, the others 3.95 to 8; all on the tick
  the slide starts. Median tick 0.020 ms.
- after: worst tick 2.12 ms (bottle rocket), flare 1.90, darts 1.67, clippers 1.58, dice 1.41, lighter 1.41,
  the others 0.91 to 1.12. Median tick while a serve is on 0.113 ms (the table's number is taken every tick).
- places on T's table: the same as at `c9a362d4` for all 18 things (place, turn, room, arc).
- a played night (`night.later`, flare, darts, dice bought at ticks 30 to 32): each serve had its place before
  the slide; the dice's search began twice (Vince's stack left his pile for the pot while Sal reached under).
On the headset: UNKNOWN.

## Dec 4, 2026, 6:43 PM MT: Sal's hand on the thing (ruling B368), and what it found

Ruled: his hand stays on the thing for the whole carried part and the last stretch is a push with the
fingers. Built in `landing.ts` and `bought.ts`:

- Which hand: `serveSide(rest x)`: his left (the player's right) for x >= 0, his right for x < 0.
  `serveStart(kind, side)` is the same place mirrored. `Carry` (landing.ts) gives the search the start for
  each place and turns away a place his hand does not reach.
- The reach (`SAL_REACH`): Sal's scene's measurement on his seated skeleton leaning 25 degrees
  (`src/scenes/sal/built/places.json` at `fd0c73de` on `agent/scene-sal-body`; the file is not on this branch,
  the numbers are copied): shoulders L [0.3313, 0.9484, -0.6092], R [-0.3347, 0.9478, -0.6079], palm 0.6577 m,
  fingertip 0.7369 m.
- What "the palm is on the thing" is taken to mean (`servePalm`), said plainly because it decides which
  places there are: the point of the thing nearest the carrying shoulder (of its box in its turn, or of its
  round side, no higher than its top) is within 0.6577 m, and its middle is within 0.7369 m. `serveWayOf`
  gives that point as `palm` (a step from the thing's middle, the same the whole way) and the hand as `side`.
  MEASURED with the stricter reading (the thing's MIDDLE within 0.6577 m): peanuts, camera, firecrackers,
  extinguisher and clippers have no place on the felt at any come-down from 0.03 to 0.30 m, and the glass
  none from 0.12 m on.
- With the come-down 0.07 m short, the same point of the thing is within his fingertips' reach at rest
  (0.6577 + 0.07 < 0.7369): his fingers need never leave it. With 0.12 m they would, by up to 4 cm.
- The trial of `comeDownShortM` 0.12 (B368, a), on T's table, 1 cm grid: camera and extinguisher have no place
  on the felt (the longest clear push: camera 0.10 m with 2 mm of room, 0.09 m with 7 mm; extinguisher 0.11 m
  with 3 mm); peanuts are left 2.9 mm of room. So 0.07 stays. At 0.07 every menu thing but the boombox has a
  place on the felt, the least room 7.4 mm (camera).

Found on the way, and mended in the same commit because the mirrored start fell into it:
- `arcOver` measured the lift with a round bound and skipped a thing whose bound still overlapped at the
  come-down. A dart turned 150 degrees, carried from Sal's right, went through Vince's roll 1.4 mm under its
  top (the old test of "touching nothing" caught it). The lift is now measured against the outlines
  themselves, for exactly the stretch the thing is over each (`overStretch`).
- With exact lifts nearly every way passes over nothing, so the old rule "the finer grid's place only if its
  arc is no higher" turned on a millimetre of plain arc. It now compares the lift forced by what is passed
  over (`liftOf`). The camera's place is the same as before (7.4 mm of room).
- Test numbers measured again, none loosened: a stick has a place on the felt up to 0.32 m (was 0.28: the
  round bound turned 0.29 to 0.32 away for their arcs); the bottle rocket (0.30 m row) is on the felt.

NOT true today and not mended: the things of one order leave Sal from one place at one tick. Two darts that
land on the same side pass through each other for the first 34 of 78 ticks. One hand cannot carry three
things to three places; put to the lead.

`config.table.serve.searchWorkATick` (700) replaces `LANDING.sliceWork` (ruling B371, 3): a slice ends by a
count of the search's own steps, never by the clock.

## Dec 4, 2026, 8:25 PM MT: `world.shop.made`; the lists of places (ruling B371, 4); one order is one group (B380, 3)

`world.shop.made` is read by the table in commit `d9fa379e` (its message says "Heartbeat": my heartbeat tool
pushed the working copy's tree by mistake; the diff is the `made` change alone). `bought.ts`, `makeMade`;
`tests/table.made.test.ts`.

The search in slices is gone (`landingSteps`, `servePlans`, `tableNumber`, `searchWorkATick`). What stands:
- `src/scenes/table/serve-places.json`: for each order of the menu up to `config.table.serve.placesTriedMost`
  (20) places, first choice first. Made by `src/scenes/table/serve-list.ts` with the search (`landingFor`):
  `npx tsx pipeline/table/make_serve_places.ts` (`--check` to compare). After a change to the layout, a size
  in `kinds.ts`, `SAL_REACH`, `LANDING`, `config.table.serve` or T's key: make the file again, or
  `tests/table.serve.places.test.ts` fails.
- A list's order depends on the order's outline, the table's fixed layout AND T's key as `setPictureT` sets
  it (the places with the most room on that table first, then places of the bare felt). Not on any tick's world.
- While the game plays: nothing on the ticks before the slide. On the slide's tick `orderChoice` takes the
  first place of the list that is clear (`firstClear`, landing.ts): what the order sweeps from its come-down
  to its rest is `LANDING.clearLeastM` or more from every loose thing's own outline, and the arc over what
  lies between is `arcMostM` or less. None clear: by the floor. Nothing is kept between ticks, so a world cut
  at any tick lands the same.
- MEASURED (build machine; Headset: UNKNOWN): worst tick of a serve 1.09 ms (whiskey bottle) against 4 ms;
  with a thing moved by hand on each of the last 76 ticks, lighter 0.90 ms and 2 places looked at; the most
  places a tick can look at is the list's length (20 for lighter and dice).
- MEASURED against the search it replaces (a scratch comparison, 60 runs of 5 random orders on T's table):
  orders on the felt by position in the run, search 60 37 33 30 23, list 60 37 33 29 22; the first order the
  same place 60 of 60; mean room where both land 20.1 mm (search) and 18.5 mm (list). So after several
  buys the list sends a thing by the floor a little more often than the search did, and lands with less room.
- MEASURED: a fourth three of darts, with a die on each of the three places before it, goes by the floor.

One order is one group: `orderKind(item)` is the one outline the place is chosen for (the box around two
dice or three darts, `SERVE.besideM` 8 mm apart); `memberStep` is each thing's step from its middle;
`serveWayOf` gives `item`, `count`, `index`, one `side` and one palm point in the room for the whole order.
MEASURED: least gap between two things of an order on every tick of the way and at rest, 8.00 mm.

The stick (B380, 4). MEASURED on T's table, sticks 0.28 to 0.32 m: the arc by the stick's own outline is
0.090 to 0.091 m at the place the search takes; by the round bound the old search measured with it is 3.5 to
7.7 m, over `arcMostM` 0.45. The old search turned a long thing through the same 12 turns. So the cause is
the arc's measure, not a new turn.

Arcs over 0.15 m with the group, MEASURED over every place of every list that is clear on T's table and on
a later night's table (222 clear places): two, both over Vince's roll of bills: lighter place 10 at
[-0.24, 0.10] 0.317 m, flare place 5 at [-0.22, 0.10] 0.438 m (0.087 m without the roll). The first places
on T's table: 0.085 to 0.094 m.

The arc's height (B411, 5). An arc lifted for what lies between rises no higher than the top of the tallest
thing it passes over plus 50 mm (`LANDING.overTopMostM`; landing.ts, `arcOver` says Infinity, and the place is
out for that thing). The way every carried thing has with nothing between (0.12 x its length + 0.02 m) is not
a lift and is not weighed. A served thing's underside starts 0.100 m over the felt, so a lift is only ever
allowed over a thing some 0.09 m tall or more; over cards, money and glasses none is.
The ten played nights are `PLAYED_NIGHTS` (tests/table.helpers.ts): night.later, seeds 1 to 10, the made-up
player's hands playing, each read at 600, 1,200, 1,800, 2,400, 3,000 and 3,600 ticks (60 tables; with
autoplay off and no script the table is one and the same from tick 600 on every seed). MEASURED on them,
every order of the menu alone on each table (1,080 orders):
- before the rule: 6,540 clear places, 601 lifted, 288 with an arc over 0.15 m; 32 taken places lifted, 17 of
  them over 0.15 m (all peanuts, 0.348 to 0.391 m, over a card on the felt); 94 orders by the floor (boombox
  60, camera 17, extinguisher 17).
- with the rule and the lists remade: 6,054 clear places, 0 lifted, 0 over 0.15 m; the highest taken arc
  0.094 m; 116 orders by the floor (the 94, and peanuts 7, firecrackers 7, clippers 8).

The clear things (pass 24; B522 6, place 3). One drawing each, `transmission` 0 on both tiers, no new draw:
the glass and the whiskey are drawn by their own materials' shaders in src/scenes/table/draw.ts
(`GLASS_LOOK`, `WHISKEY_LOOK`; the numbers are this unit's choices, set by eye on V1 at 1280x720 and read
again at 2720x1530).
- Why not alpha alone: three.js's blending lays a pale veil of the glass's paint over what is behind, and a
  wall that turns from the eye is as pale as one that faces it. V1's glass is dark at its outline, has a
  bright line just inside it, and is its own colour over what is behind (amber bottle, grey ashtray).
- The lamp's light on this table is strong enough that any paint over about 0.3 of white draws as white.
  So the whiskey's numbers are multiples of its own painted colour and stay under 1.25; the first try with
  plain colours drew one flat orange (MEASURED: 239, 162, 79 through the middle).
- The whiskey's side that is turned from the lamp was near black with the light on its skin (MEASURED 116,
  51, 23 against V1's 146, 87, 46 below the label); its light is taken as on a level top, `through` 0.8.
- Rough tier, `node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough`, MEASURED on f6610afe:
  the table 53 draws (24 in the lamp's shadow pass) and 57,556 triangles, as before the pass in draws
  (57,708 triangles before: the props file's glass changed by 152). Its share is 20 and 45,000 (B371, 5).
- A second glass with an orange column stands at Vince's and Donnie's places in room.v1: the men's own
  (B510 takes it away); the pink sheet on it is not the table's whiskey.

Pass 25 (Dec 5, 2026): two dark shapes at the ashtray, and the three short lists of places.
- The ash mound's skirt (code 97b057a0). The lathe closed the mound underneath; its lowest ring shared its
  points with that cap and their smooth normals turned down, so the skirt drew near black. No cap now.
  MEASURED on 1280x720 stills, lamp on, `hand.before-draw` frame 33, eye [-0.15, 1.02, 0.47], aim
  [-0.15, 0.74, 0.20], fov 22, box x 605 to 674, y 412 to 429 (levels 0 to 255, mean of R, G, B):
  film, before least 22, mean 54.5, 751 of 1,260 points under 60; after least 77, mean 119.5, 0 under 60;
  rough, before least 7, mean 49.6, 781 under 60; after least 68, mean 120.1, 0 under 60.
  Files: `table_pass25/ashtray_close_film.jpg`, `ashtray_close_rough.jpg`, `pair_ash_edge_3x.jpg`.
- The joiner's patch (B556, 3) is ANOTHER shape and is NOT mended by that. In the view of the hands' still
  (`table_pass25/seat_film.jpg`, x 1003 to 1030, y 505 to 520) the box reads the same before and after:
  least 23, mean 79.4, 213 of 448 points under 60. Its cause, MEASURED on trial stills (not proofs; a line
  of draw.ts changed for each, then put back): from the seat's eye at fov 5, aim [-0.1356, 0.755, 0.2434],
  box x 600 to 669, y 325 to 379: as built least 19, mean 49.9; with the ashtray's glass throwing no thin
  shade the same (19, 49.9); with the ashtray's glass taking no shadow on itself least 49, mean 93.9. So it
  is the shadow of what lies in the ashtray (the near butt's cork end and the mound) drawn on the ashtray's
  own see-through faces. A ray from the eye through the patch meets the outer wall and then the underside
  of the base and nothing else (the base is solid there).
  tests/table.pbr-and-budget.test.ts asks every see-through thing to take shadow; that line is not changed
  without the lead's word. B598 (4) puts the patch with the ashtray's rebuild.
- The three short lists (code 7b250f30): family D of src/scenes/table/serve-list.ts, the search run on T's
  table with every seat's five cards lying in its row. MEASURED over the 60 tables of `PLAYED_NIGHTS`, by
  the floor before -> after: peanuts 7 -> 0, firecrackers 7 -> 0, clippers 8 -> 0, camera 17 -> 0,
  extinguisher 17 -> 0, boombox 60 -> 60 (no place on the felt, as ruled). What stood in the way: a card of
  Donnie's row lies under the last stretch to the first place of each list, and no thing is lifted over a
  card (`arcOver`).

## Pass 26 (Dec 5, 2026): the whiskey fitted to its vessel (B598, 1)

- Code `43e504805cf51b0112d89848adee9cd245d6760c`; proofs in `pipeline/look/bench/table_pass26/`, drawn from it clean
  (the seat's view `room.v1`, `hand.before-draw` frame 33, lamp on, 2720x1530, film and rough). Pairs at 3x, the
  build left and the approved V1 right: the player's glass (build box [1659,1180,220,250], V1 [1870,1280,220,250]),
  the glass at the left seat (build [850,873,220,250], the same V1 box), the bottle (build [1679,829,420,460],
  V1 [1500,690,420,460]).
- MEASURED on the pairs as drawn (film; rough within 3 of it unless said): the whiskey of the left seat's glass
  spans 207 px of the glass's 225 at row 450 (0.92; the reader's 0.77); the bottle's whiskey starts 5 px inside the
  body's left edge and ends 10 px inside its right at row 1200 of 420 x 3 (the reader's inset 0.11 of the body); under
  the player's whiskey at column 420 the felt beside the glass starts 4 px below the whiskey (no clear band).
  The player's whiskey: top (89,43,27) where V1's same region reads (140,73,33); side (116,53,23) film and
  (138,64,28) rough where V1's reads (106,47,13). The bottle's whiskey low (123,54,27).
- Not the table's: at the left seat Vince's own glass stands beside the table's with an orange block narrower than
  its vessel; at Donnie's place his own glass (a pink puck with pale squares on film) stands inside the table's.

## Pass 27 (Dec 5, 2026): the rough tier's draws, step 1 (the lead's B584 a, B644, B657 1)

Code `09b41634da94c95a34cc9e04e7661f644dc05f1a`. Proofs in `pipeline/look/bench/table_pass27/` (`rough_a_*`).

- What changed: on the rough tier the felt, the line, the tape on the rail, the cards and the ranking card are
  not drawn into the lamp's shadow picture (`castsOnTier` in `src/scenes/table/draw.ts`). Film tier untouched;
  no model file changed.
- MEASURED by `whole_game_join1/drawlines.mjs`, rough, hand.before-draw frame 33, 1280x720: the table 53 draws
  and 57,360 triangles before (`43e50480`), 48 draws and 51,180 triangles after. The tier's bar is 20 and 45,000.
  The whole rough frame on this branch 141 -> 136 draws, 347,595 -> 341,415 triangles.
- MEASURED on the pair from the seat (`room.v1`, rough, lamp on, 2720x1530, hand.before-draw frame 33), before
  against after: of 4,161,600 pixels 95 differ at all and 1 by more than 8 levels (x 1803, y 1043). In the boxes
  drawn at 3x: bottle 1 pixel, glass 0, ashtray 0, note stack 0, cards 0.
- The fan held in the hand (B584 a): `hand.whole` frame 1750, seed 1987, the player's five cards held 0.31 m over
  the felt in his right hand. Before against after: 94 pixels differ at all, the largest by 2 levels, none in the
  fan's box. The lamp is at [0,1.61,0] and the fan at z 0.49: its shadow falls past the rail, outside the view.
  No second shape for held cards was made.
- Step 2 (the see-through things drawn once instead of twice, `forceSinglePass`) was tried and NOT taken: every
  kind's pair changes. Trial stills on `09b41634` with the change uncommitted (not proofs), the same view,
  pixels that differ by more than 8 levels / more than 24 / the largest difference: glass alone 2,964 / 1,838 /
  140; whiskey alone 3,961 / 192 / 81; bottle alone 3,126 / 1,368 / 179; ashtray alone 2,300 / 1,764 / 122;
  all four 12,382 / 5,170 / 179. All four stay drawn twice.

## Pass 28 (Dec 5, 2026): the tumbler's taper, lip and base; the whiskey's top (B598, 2; B659, 2)

Code `0ad028126f7465db72e886453b2dc2560ed5e0c3`. Proofs in `pipeline/look/bench/table_pass28/` (the build LEFT, V1 RIGHT,
both at 3x; `seat_film.jpg`, `seat_rough.jpg` the whole view).

- What changed: the glass's foot 0.034 -> 0.0316 m radius (0.81 of the rim in the file; 396 rough and 704 film
  triangles a glass, unchanged); the lip 4.6 mm across; the solid base painted warm with two rows of bright points;
  thick and painted glass lit as a level top (`GlassLook.through`); the whiskey's top and line lit more; a leaning
  glass's plain column 0.39 of its width.
- MEASURED on `pair_glass_film_3x.jpg` as drawn, the build beside V1: rim 423 px wide (V1 475); height 604 (V1 670);
  height over width 1.43 (V1 1.41). The foot's left side is behind the player's hand in this view, so the foot's
  width is not read on the pair; worked out from the file and the view it is 0.79 of the rim (V1 0.77; before 0.87).
- MEASURED colours on the pairs, film / rough / V1: top of the whiskey (127,69,27) / (128,70,27) / (138,81,36),
  before (83,31,18); the whiskey's side (101,45,21) / (120,55,26) / (107,49,15); the base strip mean (144,76,24) /
  (163,93,33) / (164,110,75), its brightest tenth from (198,111,34) / (217,135,51) / (248,212,162), near-white
  pixels 0 / 0 / 2.9 in 100; the glass over the whiskey where felt is behind (94,105,67) / (93,103,66) /
  (110,116,81); the near rim (86,102,62) / (90,106,65) / (112,120,83).
- Still differs from V1: the base has no white points (V1 2.9 in 100) and less blue; the rim is 26 levels darker;
  the glass is 52 px narrower and 66 px shorter on the pair (the table's size, settled difference S1); where the
  bottle stands behind the glass the wall reads brown (the bottle seen through it, not a film on the glass); the
  rough tier's whiskey side is 19 levels redder than film's.

## Pass 29 (Dec 5, 2026): the white points in the tumbler's base (B598, 2)

Code `b66c5249c1d1eb3fcba954e6415af59d948ccb9b`. Proofs in `pipeline/look/bench/table_pass29/` (same views and boxes as pass 28).

- What changed: the glass's own picture only. The bright points 16 round the heel and 10 under the inner floor,
  each 2 to 6 mm across (they were 22 and 13, under 1.5 mm: under one texel of the rough tier's 256 px picture,
  so they came out orange); the base's paint paler.
- MEASURED on the pairs, the base strip beside the hand, pass 28 -> pass 29, then V1's whole base: film mean
  (144,76,24) -> (149,86,41), brightest tenth from (195,110,40) -> (201,126,67), pixels with every channel over
  200: 0 -> 0 in 100; rough mean (163,93,33) -> (167,103,51), brightest tenth (217,134,55) -> (221,148,84),
  over 200: 0 -> 1.0 in 100; V1 mean (164,110,75), brightest tenth (251,210,166), over 200: 2.9 in 100.
- A CORRECTION to pass 28: "the near rim (86,102,62) / (90,106,65) / (112,120,83)" was read on a box that does
  not lie on my rim. Read as the brightest row across the rim at three places: my near rim film (147,105,73),
  (139,97,65), (148,108,67); rough (156,109,72), (183,107,37), (157,114,69); V1's (142,126,86), (129,116,78),
  (137,113,82). My far rim film (171,153,120), (191,159,133); V1's (146,122,103), (152,134,111), (170,154,121).
  The rim is not darker than V1's; it is redder (green 10 to 20 under V1's) where the bottle stands behind it.
  A trial with the lip's cover at 0.27 read (200,162,130) to (226,192,171): not taken, the lip stays 0.20.
- A CORRECTION to pass 28: "the glass over the whiskey 16 levels darker" is the felt's own difference: felt
  beside the glass reads (92,113,70) in mine and (109,127,88) in V1; through the glass (94,105,67) and
  (110,116,81).
- Still differs from V1: of my base only the right quarter shows beside the player's hand; the film tier's points
  stay under 200 (the brightest tenth 50 levels under V1's in red, 84 in green, 99 in blue); V1's base has one
  white patch about 20 px wide at the seat's size, mine separate points of 3 to 10 px.

## Pass 30 (Dec 5, 2026): the bottle's glass over the whiskey, its heel and streaks (B598, 2); B617 (3) checked

Code `6678d435de8f94d1b08429cb40594b8c9a45a782`. Proofs in `pipeline/look/bench/table_pass30/` (same views and boxes as pass 29).

- What changed: the bottle's thin wall was a brown film (tint 0.85, 0.45, 0.26 at cover 0.4, never under 0.22);
  it is the tumbler's kind of glass now (tint 1, 0.93, 0.86, cover 0.3, least 0.08), and its painted and thick
  parts take 0.33 of a level top's light. The bottle's picture: a thick heel to 9 mm up (it was a grey band to
  30 mm), 26 bent orange streaks and 9 white points round it, four soft upright streaks at the body's corners
  and one on the neck. No shape, draw or triangle count changed.
- A CORRECTION to the code commit's message: it says the heel band is "to 8 mm up (was a grey band to 21 mm)".
  The picture's rows give 9 mm and 30 mm.
- MEASURED at 2720x1530 from the seat, pass 29 -> pass 30, then V1: the label rough (123,87,48) ->
  (216,174,127), film (123,87,48) -> (214,172,125); V1 (214,163,113). The glass over the whiskey with the hand
  behind it: rough (141,87,54) -> (144,97,65), film (137,84,52) -> (140,92,63); the band under the cap film
  (21,9,4) -> (66,50,36), rough (20,8,3) -> (68,51,38); V1's glass over the whiskey, with the suit
  behind it, (134,81,82): not the same thing behind, so no number of the film's going is read from it. The
  heel's strip: mean rough (101,63,33) -> (114,73,38), film (90,56,29) -> (104,65,35), V1 (140,66,28);
  brightest tenth rough (134,119,83) -> (179,121,80), film (135,116,82) -> (175,121,83), V1 (216,157,107);
  pixels with red over 200 and green over 120: rough 0.3 -> 1.2 in 100, film 0.0 -> 1.0, V1 5.7; pixels with
  every channel over 200: 0 in mine on both tiers, V1 0.7 in 100.
- Still differs from V1: the heel's streaks are a fifth of V1's count of bright pixels and none reaches white;
  my label is 9 to 14 levels paler in green and blue; the band under the cap reads (66,50,36) film where the
  lead's reader read V1's as (58,27,41); the bottle's shape, cap, fill and label's slant are B598 (3), not
  touched here.
- B617 (3), MEASURED on a scratch merge (never pushed) of the join's `c655b79c` with my `b66c5249`, film tier,
  1280x720, hand.before-draw frame 33. A pink point is a pixel with red over 200, red over green by more than
  100 and blue over green by more than 10 (my earlier 177 and 41 were by another reading; by this one the kept
  stills from before read 162 and 42). Lamp lit: the ashtray's close view 0, the bottle's close view 0. Lamp
  out: 214 and 64 (left, as told). The rail's patch (the seat's view, x 739 to 808, y 430 to 450): (81,47,34)
  with the neon, (72,45,30) without; before the light's mend (104,49,45) and (72,45,30).

## Pass 31 (Dec 5, 2026): the tumbler's foot as one pale band (B714, 2)

Code `5f6729c78c7607cc2feb136c0af30db92ef36884`. Proofs in `pipeline/look/bench/table_pass31/`: the seat's stills and pairs as in
pass 30, and one more view, the player's glass from nearer than the seat (eye 0.33,1.1,0.75, aim 0.33,0.80,0.3,
fov 30, 1280x720), because from the seat the player's hand hides most of that glass's foot and a note stack most
of the left glass's.

- What changed: the glass's own picture only. The base's outer wall was orange paint in nine upright streaks
  with white points. Now its lower part is solid pale gold with 9 white patches, its upper part thick clear glass
  in grey-violet with 12 small gold points along the inner floor.
- MEASURED from the seat at 2720x1530 on the pixels of the player's glass that the commit changed (784 film, 664
  rough), pass 30 -> pass 31: film mean (145,87,45) -> (169,114,74), brightest tenth (207,160,124) ->
  (236,199,170); rough mean (172,103,53) -> (195,136,94), brightest tenth (227,182,147) -> (247,215,194), every
  channel over 200: 1.7 -> 3.9 in 100. V1's foot (x 1912 to 2062, y 1470 to 1503): mean (140,97,64), brightest
  tenth (250,221,176), over 200: 2.2 in 100. The whiskey's wall over the foot: mine film (92,58,29), rough
  (105,69,34); V1 (105,47,13).
- Still differs from V1: my foot is two even stripes, V1's is broken into patches with one dark patch a quarter of
  its width (mine has a dark patch in the picture; none shows from these views); my foot's mean is 29 (film) and
  55 (rough) levels over V1's in red and 10 to 30 over in blue (pinker); the film tier has no pixel over 200.

## Pass 32 (Dec 5, 2026): the whiskey's fall from pale to amber (B714, 2)

Code `15944a3bb12b14ba4c6614e75cb4b4437bf033f2`. Proofs in `pipeline/look/bench/table_pass32/` (the same ten views and pairs as pass 31).

- What changed: the whiskey's shader in `draw.ts` only. The level top runs from pale and more see-through at the
  edge far from the eye (cover 0.6) to amber at the near edge (cover 0.92); the line round it is weaker; the
  wall's core has less green and blue; the wall's lowest 7 mm over the inner floor glow.
- MEASURED on the close view (1280x720), pass 31 -> pass 32, at the same six points of the player's glass, then
  V1's glass at 2720x1530 (rows across x 1950 to 2010):
  top's far edge film (134,89,52) -> (145,99,57), rough (149,100,58) -> (160,111,64); V1 (158,128,90).
  top's middle film (118,65,23) -> (126,72,26), rough (120,66,24) -> (131,75,28); V1 (125,71,25).
  top's near edge film (116,62,22) -> (113,57,21), rough (119,64,23) -> (116,59,23); V1 (117,54,11).
  wall, upper film (93,46,27) -> (95,46,27), rough (117,64,40) -> (120,63,40); V1's wall (105,47,13).
  wall, lowest film (93,47,27) -> (137,66,30), rough (114,62,38) -> (163,86,42); V1's wall's foot (192,98,13).
- From the seat (2720x1530) the top's far edge film (130,67,23) -> (136,73,25), rough (132,67,23) -> (141,76,27);
  the line round the top film (125,64,20) -> (117,55,19), rough (128,65,21) -> (121,57,20).
- Still differs from V1: V1's far edge is 29 (film) and 17 (rough) levels greener and 33 and 26 bluer (the felt
  comes through it); my wall's blue is 14 (film) and 27 (rough) over V1's and its upper part is one even brown
  where V1's is see-through; V1 has bright points inside the whiskey, mine none; my wall's lowest part is 55
  (film) and 29 (rough) under V1's in red.
- The rim's flat sides (the lead's B726, 3). MEASURED in the two props files: the glass's top ring has 32 sides
  on film and 18 on rough. WORKED OUT, not read off a picture: with the rim 141 px wide from the seat at 2720
  the outline's largest step off a true round is 1.07 px on rough and 0.34 px on film (3.2 and 1.0 px at 3x).

## Pass 33 (Dec 5, 2026): the tumbler's foot, its lip, the whiskey's wall (B736 2a, 2b, 2c)

Code `25560e3db273b475051708dd9f6d423880d07dae`. Proofs in `pipeline/look/bench/table_pass33/` (the ten views and
pairs of pass 32, and four before/after pairs from the seat against pass 32's stills, film and rough).

- What changed: the glass's picture (the foot's paint from 2.5 to 22 mm up, 0.259 of its height; the lip painted
  warm) and the whiskey's shader (glow to 30 mm over the inner floor, the wall lighter in the 12 mm under its top).
- MEASURED on the close view (1280x720, x 425 to 465, rows of 8 px), film then rough, then V1 (x 1960 to 2010):
  wall's middle (109,59,20), (113,62,22); V1 (110,49,11) to (115,50,10).
  wall just over the foot (157,83,34), (179,101,49); V1 (186,91,10) to (220,134,33).
  the foot's band (178..188, 115..139, 74..106), 23 to 43 in 100 over 200; rough (196..203, 133..153, 93..120),
  36 to 45; V1 (170..214, 116..179, 58..145), 24 to 70 in 100 in the same column.
- From the seat (2720x1530), the left glass, column x 945 to 975: the foot is 22 px of the glass's about 96
  (0.23); V1's 44 of 215 (0.20).
- Still differs from V1: V1's foot has one dark patch and an amber edge of (190,119,63) under its patches, mine
  ends in a thin edge of (107,83,44); V1's wall just over the foot has 28 to 69 in 100 over 200 (points of
  light), mine 8; my wall's blue is 9 to 24 over V1's; my wall is straight where V1's narrows; on rough a dark
  wedge lies on the left glass's whiskey (in pass 32's still too; cause UNKNOWN).
