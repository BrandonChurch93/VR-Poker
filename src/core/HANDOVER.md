# Hand-over of the engine's owner (the third one)

Written Dec 2, 2026, 7:57 AM Mountain Time (the sandbox clock). Branch `agent/core`. Started 6:35 AM MT.

Every claim is labelled MEASURED (I ran it and read the number), STATED (someone or some page says so) or
UNKNOWN. "The browser" below is headless Chromium on the build machine: a desktop browser, never a headset.
The emulator is an emulator, never a headset. Nobody heard a sound or judged a picture.

My folders (the lead, 6:59 and 7:31 AM MT): `src/core/`, `src/capture/`, `src/game/`, `src/talk/`,
`src/hands/`, `src/ui/`, `src/main.ts`, `src/copy.ts`, `index.html`, the men's slices in
`src/scenes/sal|vince|donnie/`, and from 7:31 AM MT `src/scenes/table/` (ruling B100), each with its tests.
Not the engine's: `src/world/`, `config/look.json`, `src/scenes/room/`, `src/sound/`, `src/faces/`,
`pipeline/`, `tools/`, `config/showcase.json`, `kit/`.

## What is pushed

All on `origin/agent/core`. The last commit is named in the hand-over message to the lead. Every commit and
every merge of mine ends with the trailer line once. `npx tsc --noEmit` gave 0 before every push (MEASURED).

| Commit | What | Test |
| --- | --- | --- |
| 7b10c99 | The page's note sits under the picture, not over it (index.html, src/main.ts). `loadWordTimes()` asks `sound.lineTiming` (src/capture/wordtimes.ts). The head file's place is the kit's (B91; src/ui/faceview.ts `headPlace()`). The two mix keys in src/core/required-keys.json. | tests/page.seatpress.test.ts, tests/engine.wordtimes.test.ts, tests/ui.faceview.test.ts, tests/hands.seatview.test.ts |
| 479335e | A caption is hung against the men's head boxes of the tick that is drawn (src/ui/system.ts). The page's words live in src/copy.ts (`copy.seated`), letter for letter. | tests/engine.captionheads.test.ts, tests/copy.seated.test.ts |
| ad74b2d | The tidy: the made-up player leaves `world.hands.reading` alone when autoplay is off, unless he wrote it (src/core/standins/moves.ts). | tests/engine.madeup.test.ts (2) |
| 3cea5fd | tests/page.seatpress.test.ts: the wait for the player's turn is one trip to the page (it had timed out in join 25). No number of the test changed. | itself |
| 669d67d | The headset's grade: src/core/headsetgrade.ts, called at a session's start in src/capture/api.ts. | tests/engine.headsetgrade.test.ts (7) |
| 49f12d6 | Merge of `origin/join/25` (it has `src/world/`), on the lead's word of 7:28 AM MT. | |
| 9cb60ff | Row 5 of kit/REQUESTS.md: `grade()` and the headset's grade read `gradeNumbers()` of src/world; the stand-in men wear `worldMaterial(kind, tier)` and cast and take shadows (src/scenes/sal/puppet/draw.ts). | determinism, the take, tests/men.test.ts |
| 596a00b | `faces.live.neckShare`, 0.4 (Decision B96), in config/showcase.json and in src/core/required-keys.json. The config is not the engine's file: that one line was the lead's word of 7:28 AM MT. | tests/config.test.ts |
| 95dcf3d | B100, the table's side only: a dealt card may start at a given point and tick (src/scenes/table/cards.ts: `startPath` option `from`, `dealCard`, `dealHands` with `leaves`, `leavesOf`). With none given, the deck's place and the fixed gap as before. NOT joined to the game (see the first next step). | tests/table.dealfrom.test.ts (3) |

## The numbers (MEASURED by me in the browser or in node, unless said)

### The note under the picture (rulings 2 and B86 amended)

- Window 1280x720: the picture is 1070x602 (pixel rows 0 to 602), the note rows 602 to 720, the player's
  cards rows 560 to 602. Before: the note lay on rows 614 to 710, over the cards on rows 670 to 720.
- Window 1920x1080: the picture is 1280x720 (rows 121 to 841), the note rows 962 to 1080. Before: 995 to 1070.
- The note's height is fixed: 5 rows of text, or 8 with `?stats=1` (`--note-rows` in index.html), so the
  picture does not jump when the words change. The test holds that the note covers neither a card nor a
  head box.
- The words of the note before and after the move to src/copy.ts are the same (tests/copy.seated.test.ts).
  The five credit lines of M34 were not touched.

### The rest view (ruling 1)

- The corners of each man's head box inside the frame at rest: Sal 8 of 8, Vince 5 of 8, Donnie 5 of 8. The
  middles across: -0.02, -0.79, 0.82 of the half width. The lead has the stills with the boxes drawn.

### Captions and head boxes (the lead's ruling b of 6:59)

- Captions that lie over a man's head box, counted on the tick that is drawn: `hand.whole` (seed 1987) 6 of
  4,296 before, 0 after; `review.hand` (seed 27) 3 of 2,016 before, 0 after. Counted on the stepped tick: 0
  and 0 both before and after. The test asks for 0 both ways.
- Why: the systems run in the order inputs, hands, things, moves, game, men, room, talk, sound, ui, and the
  world that is drawn is one tick on from the tick the ui stepped. The ui now hangs at `tick + 1`.

### The take and determinism

- `review.hand` sha256: 711ce97d3a9f13289b0bf95265112d8acd87b303e933aeec5fb7048786f725a2 at 8435ded (the
  second owner's number). With the caption mend (479335e):
  70b31622bd02c65e81951b1186c130da04ab55e82421cb17ffab155686284186, 181,867,611 characters. It did NOT move
  with the tidy, with row 5 (the world's materials and grade), or with `faces.live.neckShare`.
- `npm run -s determinism -- --preset hand.whole` after row 5: every check passed, the take
  6426c51e800b40c74ee5a75d39900257b8d960063e72a2e29467653512ac862f twice, the same as before row 5.

### The headset's grade (the "FOR NOW" of src/capture/api.ts)

- What it does: at a session's start `useHeadsetGrade(renderer, gradeNumbers())` puts the grade at the end of
  every material through three.js's CustomToneMapping: the tone curve at the exposure, then gain, lift,
  saturation, in the Sampler's order. A neutral grade (config/look.json today: gain 1,1,1, lift 0,0,0,
  saturation 1) leaves three.js's shader text alone and draws as before.
- tests/engine.headsetgrade.test.ts, a 64x64 scene in the headless desktop browser, no headset and no
  emulator: with a grade that is not neutral, the session's way against the page's way is worst 1 of 255 a
  channel, mean 0.007. With no grade against the page's way: worst 24, mean 6.288. Neutral grade: worst 1,
  mean 0.011.
- Limits: the cleared background takes no lift in a session. No lens in a headset (kit/04, section 4). The
  shutter's samples in a headset are still FOR NOW: the kit does not say. What the grade looks like in a
  headset: UNKNOWN. Nobody wore one.

### The test that stopped join 25

- tests/page.seatpress.test.ts alone on 4 cores: 51 s before the mend and 11 s after on main; with the world's
  drawing merged in 155.5 s before and 27 s after. The lead's numbers on 2 cores (STATED): the old test 263 s
  with the world, 87 s without. It is the drawing that is slow, not the test's logic.

## What is not pushed, and what is not done

- Nothing of mine is left unpushed. Scripts and stills under `out/work/e3/` and `/home/user/workspace/stills/`
  are not in the repo.
- B100, the dealt card's start: the table's side is pushed and tested (95dcf3d); it is NOT joined to the
  game. No code calls `dealHands` with leaves. The first open step below says why and what is left.
- M37, the guard's numbers in the stats line: agent/sound-engine was not on main when I stopped. MEASURED in
  a merge I never pushed (agent/core 0096bd3 with origin/agent/sound-engine 4c6b17b), `/?seed=2&stats=1`,
  1280x720, tick 4,550: the note's last line ends "guard held 0 times, 0.0 ms in all, deepest 0.00 dB
  (134.13 s not seen)"; the note is on pixel rows 539 to 720, its words take 7 of its 8 rows, and it covers
  neither the cards nor a head box. The engine changed nothing for it. On main: UNKNOWN until that branch lands.
- The same still's frame counter read "514.5 ms a frame, worst 794.4 ms, 1.9 frames a second, tier rough".
  That is the headless desktop browser of the build machine drawing the world with no graphics card: it is
  not a headset and says nothing of one.
- A still of the stand-in men in the world's materials is made (1280x720, at rest, seed 2) and is with the
  lead's files (`/home/user/workspace/stills/men.world.1280.png`, not in the repo). Nobody judged it.
- A help line for looking down at a desktop: the lead ruled at 7:28 AM MT that it is NOT added (a word the
  player sees; it is put to Brandon). Nothing built.
- Sal's head on the page before the Look lock: the lead gave it to the tools' next owner. Nothing built.
- The second owner's open point stands: Vince's and Donnie's head boxes are not whole in the frame at rest
  (5 of 8 corners each).
- The merge commits of the second owner's time carry no trailer line (STATED in his hand-over). Mine do.

## Every command, with its minutes (MEASURED on this machine, 4 cores)

| Command | Time |
| --- | --- |
| `npm ci` | not timed: UNKNOWN |
| `npx tsc --noEmit` | 2 to 15 s |
| `npm run -s determinism -- --preset hand.whole` | 35 s before the world, 41 s with it |
| `npm run -s take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json` | 25 to 38 s |
| `npx vitest run tests/engine.headsetgrade.test.ts` | 2.3 s |
| `npx vitest run tests/engine.headset.test.ts tests/emulator.hands.test.ts` (11 tests) | under 1 min |
| `npx vitest run tests/page.seatpress.test.ts` | 11 s before the world, 27 s with it |
| config, engine.headsetgrade, engine.headset, engine.madeup, engine, men, men.asked, page.seatpress (8 files, 87 tests) | 3 min 42 s |
| The ui, engine, copy and page tests side by side (20 files, 126 tests), before the world | 3 min 14 s |
| `node out/work/e3/seat.mjs <name> <W> <H> [turn] [stats] [heads]` (a still of the seat and its numbers) | at rest 28 s; played to the player's turn 50 s before the world, 2 min 29 s to 3 min 3 s with it |
| The table's tests with engine.mousecards and engine (12 files, 117 tests) | 3 min 8 s |
| `npx vitest run tests/table.dealfrom.test.ts` | under 5 s |
| The whole `npx vitest run`, alone | 6.2 min (372 s) with the world |

The whole vitest, alone, twice (MEASURED). At 96c09a3 (7:35 AM MT): 108 test files passed and 1 skipped
(109); 1,241 tests passed and 10 skipped (1,251); none failed; 372 s. At 0096bd3 (7:51 AM MT; join 26 and
B100's table side in): 111 test files passed and 1 skipped (112); 1,262 tests passed and 10 skipped (1,272);
none failed; 372 s. The commit after 0096bd3 changes this file only.

Do not edit `src/` or `tests/` while a browser test or a whole run is going: the page reloads.

## The exact next steps for a fresh owner

1. `git fetch origin && git merge --no-ff -m "<what>" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main`,
   `npx tsc --noEmit`, the eight test files of the table above. `git status --short references/approved`
   must print nothing before every commit.
2. B100, the dealt card's start (src/scenes/table/, yours). The lead's words: `dealCard` takes a start point
   and a start tick from Sal's body's record (per deal performance: card, step, seconds, node, to), so that
   a dealt card starts at the node of his hand at that step; where the record is absent the deck's place
   stands as today; the game's own order and the fixed clock do not change; a test for both roads.
   BUILT AND PUSHED (95dcf3d, MEASURED): `startPath(..., { from })`: the thing waits where it lies until its
   start tick and then goes from that point; `dealCard(..., delayTicks, from)`; `dealHands(..., gapSeconds,
   leaves)` with one `CardLeave` (`{ afterTicks, from }`) a card in the order dealt, null for a card that has
   none; `leavesOf(rows, seats, pointOf, ticksPerStep)` makes the leaves from the record's rows by seat (the
   k-th card to a seat takes the k-th row that names that seat), so the game's order stands and a record
   for four seats works with three seats in. tests/table.dealfrom.test.ts, 3 tests: with no record every
   card starts at the deck's place 10 ticks after the last and no new field is written; with a record each
   card lies in the deck until its tick, is one tick's way from the hand's point one tick later, never goes
   under the felt, and ends at the same seat and slot as with no record. The hand's point in that test is
   made up (0.12, felt + 0.25, -0.5): the body's record is not on main. The take `review.hand` kept its
   sha256 (70b31622...).
   NOT BUILT: the join to the game. What I read (STATED: the code says so, I ran nothing for it):
   - Today a card starts at the deck's place on the felt (x -0.027, z -0.367), not at his hand
     (src/scenes/table/cards.ts `dealCard`, `startPath`). Card n starts 10 ticks after card n-1
     (`DEAL_GAP_SECONDS` 0.16 at 60 ticks a second). The table deals when it steps the game's `deal_done`
     (src/scenes/table/index.ts, line 99).
   - THE HARD POINT. The game names the cards only in `finishDeal` (src/game/game.ts, line 422), which comes
     AFTER Sal's acted deal: `deal_started` starts his action "deal" (src/scenes/sal/puppet/respond.ts,
     line 39), the night waits on him (src/game/night.ts, `DEALER_STEPS`, `hook.mayMove`), then `finish_deal`
     sends `deal_done` and only then the cards fly. So as built, the cards leave after his hands have
     stopped.
   - THE RULING (the lead, 7:54 AM MT, logged as B112): road (a). Sal's "deal" performance plays on
     `deal_done`, with the cards leaving his hand at the record's steps; the cards have their names when
     they fly; the night's wait on Sal before `open_round` stands, so the game's order holds. Sending cards
     without names during his action is NOT taken: a card on the table always has its name. That the times
     move and the takes with them is accepted. What plays from `deal_started` until `deal_done` is then only
     what the script and the body's rows give for it (the gather and the shuffle if a row exists; if none,
     nothing is invented: say which rows exist).
   - What to do, in order: (1) wait until agent/blender-sal is on main and read the body's record from its
     file: the key is `actions.performances[].cardLeaves`, rows `{card, step, seconds, node, to}`, the node
     `sal_hold_R` (STATED by the lead). (2) In src/scenes/sal/puppet/respond.ts move the action "deal" from
     `deal_started` (line 39) to `deal_done` for the dealer, and check that the night waits on him before
     `open_round` (src/game/night.ts, `DEALER_STEPS`). (3) Make the take again, name the review hand's new
     sha256 in RESULTS, and send one line to the tools' owner when it lands, so that no review file is
     rendered from an older take.
   - On either road the last step is small: in src/scenes/table/index.ts, where `dealHands` is called (line
     103), hand it `leavesOf(rows, seats, pointOf, clock.tickHz / clock.puppetStepHz)`. Hold the road with no
     record by the take's sha256.
   - A step of the body's file is 4 ticks (15 steps a second, 60 ticks a second). The node is `sal_hold_R`.
     The node's place in the room at that step must come from the men's scene; today the stand-in gives
     `world.men.Sal.handR` (src/core/world.ts, line 239).
   - The body's record was not on main when I stopped. My three asks to its builder (7:30 AM MT): "to" in the
     engine's seat names (Vince, You, Donnie, Sal); "card" counted from 0 in the order dealt; how many seats
     each performance deals for. His answer: UNKNOWN to me.
3. M37: when agent/sound-engine is on main, open `/?seed=2&stats=1` and read the note once more (my
   reading above was in a merge that was never pushed). The words took 7 of the note's 8 rows at 1280 wide;
   a longer line or a narrower window may not fit: measure it.
4. The headset's grade: when a headset is worn, look at the cleared background (no lift there) and decide
   with the lead whether a session wants the shutter's samples (the last FOR NOW in src/capture/api.ts).
5. The stills script `out/work/e3/seat.mjs` is not in the repo. To make a still of the seat again, write its
   like: `launch` from tools/lib/browser.mjs, `freePort` from tools/lib/page.mjs, a vite server with
   `hmr: false, watch: null`, open `/?seed=2`, press "Sit down", step 120 ticks, screenshot.
6. The sound's `prepare()` when it rejects (the lead, 7:54 AM MT). The shape came at 7:57 AM MT from the
   sound engine's owner (STATED by it; on agent/sound-m39 ab0c113, not pushed and not on main when I
   stopped): an `Error` subclass, `name` "SoundListError", `code` "no-lufs-after-band", `row` (the row's id),
   `band` ([lowHz, highHz]), and a `message` that is one sentence for the log, not for the page. One case
   today: a row that plays through a band has `lufs` and no `lufsAfterBand`. Tell it by
   `e instanceof SoundListError` (from `./sound/index`) or `e?.code === "no-lufs-after-band"`. The same
   rejection comes from `buttonReady()`.
   What the page does with it today (STATED: read in src/main.ts, not run, because that code is not on my
   branch): `start()` rejects at `await sound.prepare()` (line 264); `started.catch` (line 314) writes into
   the note `copy.loadFailed` and then the error's own message, so the note reads "The test page could not
   load: " followed by the sound's log sentence; no picture of the room is shown (`showFailedStart()` is
   not called on this road); `window.vrPoker` gets `{ ready: rejected, failed: text }`; the same text goes
   to the log. That is the road a wrong config takes (`fail()` at line 40: the named problem in the note).
   The open question for the lead, not decided by me: whether the sound's sentence may stand in the note
   (today's road, nothing to build), or the page shows the room's picture with the words of
   `copy`'s `failedStart` (`showFailedStart()`; its words name browsers, which is not the cause here), or a
   new sentence (Brandon's). Nothing built. No new sentence written.
7. Draw calls (the lead, 7:54 AM MT; the look's owner's number, STATED to me): the rough tier draws 615 a
   frame against `budgets.rough.drawCalls` 100 (616 before the look's pass), in software drawing. My own
   reading at tick 4,550, seed 2, `?stats=1`: 647 draws, 55,296 triangles (MEASURED, the build machine's
   headless browser). The look's owner sends the count by part. The table's things (chips, cards) drawn in
   instances are the engine's, as an early step after the deal.
8. Phase 6: the shop's things that bang set `startledAt` themselves (B77). Nothing to build before then.

## From the second owner, still standing (STATED by him, not run again by me)

- Keys: a live night, seed 2, played to its end by keys alone (tick 22,018, 4 hands); none refused.
- The view at rest looks 10.10 degrees down (room.v1); a drag of 245 pixels down brings the view to the table.
- `?mode=face` with no head file draws the controls and a flat canvas and says there is no head file. I did
  not run it again after B91 moved the place to `assets/men/<man>-head.film.glb`: UNKNOWN.
- `startledAt` is the tick of a table `hit` on the man's own name.
