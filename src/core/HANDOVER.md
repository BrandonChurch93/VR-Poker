# Hand-over of the engine's owner (the second one)

Written Dec 2, 2026, 6:28 AM Mountain Time. Branch `agent/core`. Started 4:57 AM MT.

Every claim is labelled MEASURED (I ran it and read the number), STATED (someone or some page says so) or
UNKNOWN. "The browser" below is headless Chromium 159 on the build machine at 1280x720: a desktop browser,
never a headset. Nobody heard a sound or judged a picture.

## What is pushed

All on `origin/agent/core`. The last commit is named in the hand-over message to the lead.

| Commit | What | Test |
| --- | --- | --- |
| 48eeaf3 | Job 1. The take for the ninth file: preset `review.hand`, seed 27, 9,600 ticks. | tests/engine.reviewhand.test.ts |
| 10aa3f2 | The five music credit lines made from the config, checked against CREDITS.md. | tests/copy.credits.test.ts |
| 0efa1c7 | Job 2. Captions start on the checked word times. 23 of 23 captions of the take on the wanted tick (MEASURED). | tests/engine.captions.test.ts, tests/engine.captionparts.test.ts |
| 7e408ad | B66: one comment sentence in src/game/game.ts (a bluff ends at the fold). | none needed |
| ffbcd91 | Job 3. `?mode=face` mounts the face player's viewer (src/ui/faceview.ts, src/main.ts). | tests/ui.faceview.test.ts (5) |
| f7c78c0 | Job 4. `ManState.startledAt` and `lastLineId`, both null from the start. | tests/men.asked.test.ts (2) |
| c55e833 | Job 6. The desktop view after "Sit down" starts on room.v1's line. | tests/hands.seatview.test.ts (4) |
| 5e557e4 | The page's note lets the pointer through to the cards under it. | tests/page.seatpress.test.ts (1, in the browser) |
| d933e36 | Row 7 of kit/REQUESTS.md: the two seat numbers are read from the config; 39 keys added to required-keys.json. | tests/men.test.ts line 278 on |

Job 5 changed no code. Its numbers are below.

## The numbers

### Job 5: the first owner's open points (MEASURED in the browser; src/sound/ at commit a151e00)

- Keys. A live night, seed 2, played to its end by keys alone (tick 22,018, 4 hands). Taken: A at the ante 3
  of 3, B at the turn 9 of 9, D at the draw 4 of 4, S at the show 4 of 4, Y at the stake 1 of 1. None refused.
  Each wait moved on within 30 ticks. Control: at the show, 600 ticks with no key and the wait did not move.
- The press on any card (seed 2, tick 4,554, five cards). Before the view's mend: 5 of 5. On c55e833: 0 of 5,
  because the page's note lay over the cards and took the pointer. On 5e557e4: 4 of 5. The fifth point (card
  5's near right corner) is at pixel row 734 of 720, below the picture at rest.
- A by-name night with autoplay off (`?mode=autopilot&preset=night.first&seed=2`): key A at tick 3,436, the
  wait moved on at tick 3,437, `world.hands.reading` held nothing. A live night does the same. The made-up
  player's emptying of `reading` (src/core/standins/moves.ts, lines 44 to 83) had no effect I could measure.

### Job 6 and Decision B78: the seated view at a desktop (MEASURED in the browser, at rest, tick 120)

- Why the heads were cut: src/hands/sources/mouse.ts aimed the eyes at the middle of the table, 30.53 degrees
  down from the seat eyes (0, 1.2, 0.9). room.v1 looks 10.10 degrees down.
- Now: 10.10 degrees down at rest. room.v1 is not changed. No new number. The drag keeps its range (30
  degrees each way about the line to the table); a drag of 245 pixels down brings the view to the table.
- The middle of a ball in each head box: top at 0.45 (Sal), 0.88 (Vince), 0.75 (Donnie) of the half height.
- The corners of each man's `headBox` inside the frame: Sal 8 of 8, Vince 5 of 8, Donnie 5 of 8. B78 asks for
  the whole box inside. NOT MET for Vince and Donnie. Vince's box runs from -1.55 to -0.41 across and 0.01 to
  1.27 up; Donnie's from 0.44 to 1.55 across and -0.10 to 1.10 up. The near corners are out. It is the width of
  the view and how near the two men sit, not the pitch. No mend inside the engine's folders keeps room.v1.
- At the lower edge: the felt 0.44 m from the table's middle towards the player. The player's cards: middle
  at -0.95, far edge at -0.87, about 2 cm of the 8.9 cm under the bottom edge (ruled by the lead: left as is).
- The note (`#note`, set in index.html) covers pixel rows 593 to 710 at rest and so lies over the player's
  cards. The pointer goes through it now; the eye does not. Whether the cards read through it: UNKNOWN.
- A take does not move with the view's mend (same sha256 with and without it, MEASURED).

### Other numbers

- The take `review.hand`, made on c55e833 and again on d933e36 (after row 7): the same both times, sha256
  711ce97d3a9f13289b0bf95265112d8acd87b303e933aeec5fb7048786f725a2, 181,867,624 characters, 27 s. It moves
  whenever a field is added to the world (it moved with job 4).
- `?mode=face` with no head file (`?mode=face&man=Sal&line=D1.79&stepped=1`, on c06bab6): the controls are
  drawn, the canvas is one flat colour (691,200 of 921,600 pixels are RGB 32,35,38), and the page says "no head
  file for Sal at /assets/men/sal-head.film.glb" (the kit's place, ruling B91). No page error. That is the no-head-file state, not a fault.
- `startledAt` is the tick of a table `hit` on the man's own name. "A loud noise near him" is not built
  (Decision B77: the shop's things set it themselves in Phase 6).

## What is not pushed, and what is not done

- The merge commits of `origin/main` into `agent/core` (a34698b, 8611f14, c06bab6 and the earlier ones) carry
  git's own message and no trailer line. They are pushed and cannot be changed without a forced push, which
  the rules forbid. Every commit with work of mine in it has the trailer once.

- Nothing of mine is left unpushed. The scripts and stills under `out/work/` are not in the repo (see below).
- The look's builder's two calls (kit/REQUESTS.md row 5): `src/world/` was not on main when I stopped.
- `sound.lineTiming(lineId)`: on agent/sound-engine (4caf576), not on main when I stopped.
- The headset path applies no gain, lift or saturation ("FOR NOW" in src/capture/api.ts). It is the engine
  owner's open point. Not measured in a headset: UNKNOWN.
- No help line says how to look down at a desktop.
- Vince's and Donnie's head boxes are not whole in the frame (above). Needs a ruling.
- The note covers the player's cards for the eye (above). Needs a ruling; index.html is not the engine's.

## Every command, with its minutes (MEASURED on this machine)

| Command | Time |
| --- | --- |
| `npm ci` | not timed: UNKNOWN |
| `npx tsc --noEmit` | 15 s |
| `npm run -s determinism -- --preset hand.whole` | 35 to 38 s |
| `npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json` | 26 s |
| `npx vitest run tests/men.test.ts tests/men.asked.test.ts` | 2.2 min |
| `npx vitest run tests/page.seatpress.test.ts` | 55 s |
| `npx vitest run tests/hands.seatview.test.ts` | under 10 s |
| The hands, mouse, page, ui and capture tests together (22 files, 216 tests) | 67 s |
| The whole `npx vitest run`, alone | 5.7 min (341 s) |
| `node out/work/keys.mjs 2 150000 b` (a night by keys, in the browser) | 2 min |
| `node out/work/cards.mjs cards` (five presses) / `byname` / `control` | 4.5 min / 1.5 min / 1 min |
| `node out/work/seat.mjs <png> <ticks>` (the seated view's numbers and a still) | 15 s |
| `node out/work/facestill.mjs` (the face viewer with no head file) | 15 s |

The whole vitest, run once, alone, on d933e36 at 6:20 AM MT: 96 test files passed and 1 skipped (97); 1,155 tests
passed and 10 skipped (1,165); none failed (MEASURED). The skipped ones skip themselves and are not the engine's:
tests/faces.head.test.ts (8) and 2 of tests/pipeline-faces.test.ts.

The browser scripts live in `out/work/`, which is not in the repo. They must sit inside the clone to find
`vite`. Do not edit `src/` while one runs: the page reloads. If a fresh owner wants them, ask the lead where
they may live (`tools/` is not the engine's).

## The exact next steps for a fresh owner

1. `git fetch origin && git merge origin/main`, `npx tsc --noEmit`, the tests of the table above.
2. Make the take again and tell the lead its sha256:
   `npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json`.
3. When `src/world/` is on main (join 24), row 5 of kit/REQUESTS.md:
   (a) src/capture/api.ts, `grade()`: replace the reads of `look.exposure`, `look.toneCurve`, `look.grade` by
   `import { gradeNumbers } from "../world"` and `const g = gradeNumbers()` (fields exposure, toneCurve,
   gain[3], lift[3], saturation). Run the determinism check; the take's pixels may move, say so.
   (b) Stand-in meshes of the engine's folders that should be lit by the lamp: `mesh.material =
   worldMaterial(kind, stage.tier); mesh.castShadow = true; mesh.receiveShadow = true`.
   Then decide with the lead whether the headset path takes gain, lift and saturation too ("FOR NOW").
4. When `sound.lineTiming` is on main: in src/main.ts, `loadWordTimes()` asks `sound.lineTiming(lineId)`
   and stops fetching `audio/manifest.json` a second time. Keep tests/engine.captions.test.ts and tests/engine.captionparts.test.ts green: 23 of 23 captions
   of `review.hand` must stay on the wanted tick.
5. Ask the lead for rulings on: the two head boxes not whole in the frame; the note over the cards; a help
   line for looking down (new words: `pageWords.keys` in src/ui, and the same words in How to play).
6. A tidy, not a fault: in src/core/standins/moves.ts (lines 44 to 83) the made-up player may leave
   `world.hands.reading` alone when autoplay is off, unless he wrote it himself.
7. Phase 6: the shop's things that bang set `startledAt` themselves (B77). Nothing to build before then.
