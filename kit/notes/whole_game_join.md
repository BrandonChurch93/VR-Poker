# The whole-game join (`agent/whole-game`)

Written by the builder `/root/whole_game_joiner` on Dec 4, 2026. This branch is every built unit merged together so the whole game is seen and tested in one place. It is not `main` and nothing here is a join until the lead says so.

Labels: MEASURED (run here and read), STATED (someone or something says so), UNKNOWN.

## Stage 1: the merges

Start: `origin/main` at `fc7c1554`. One merge commit each, in the order given, each of the commit the lead named.

| # | Unit | Commit merged | Merge commit | Conflicts |
| --- | --- | --- | --- | --- |
| 1 | `agent/world-light-m193` | `d48e7977` | `b735b49e` | none |
| 2 | `agent/blender-table` | `c40998ad` | `60e1c47d` | none |
| 3 | `agent/blender-hands` | `d8744bc0` | `3bdc10e4` | none |
| 4 | `agent/shop-unit` | `53b84f12` | `7fef7e24` | 1 file |
| 5 | `agent/scene-sal-body` | `ea57e34b` | `3b7b03d1` | 3 files |
| 6 | `agent/scene-vince` | `fa8d731b` | `3c550740` | none |
| 7 | `agent/scene-donnie` | `055b142f` | `c79b837c` | 1 file |
| 8 | `agent/ui-words-phase7` | `24c600b7` | `8ccb6588` | none |
| 9a | `agent/phase7-gate-and-readme` | `92cdd04c` | `24b8f6c4` | 2 files |
| 9b | `agent/phase7-filming-doc` | `584cb62b` | `8e4ac13e` | none |

All MEASURED (`git log`). `npx tsc --noEmit` exit 0 after every merge from 5 on (MEASURED).

### Branches that have moved past the commit named (MEASURED, `git fetch` at the end of Stage 1)

- `agent/blender-table`: named `c40998ad`, tip now `b95384a4`. Not merged.
- `agent/blender-hands`: named `d8744bc0`, tip now `e9c64dd0`. Not merged.
- `agent/ui-words-phase7`: named `24c600b7`, tip now `4e959816`. Not merged.
- `main`: this branch starts at `fc7c1554`, `origin/main` is now `af0b5f20`. Not merged.

### Every conflict and how it was settled

1. Merge 4 (shop), `src/scenes/room/room.ts`, `stepRadio`. The room (main, Join 50) had added guards against not-a-number values at the top of the function; the shop had added, at the same place, the block that drops the radio's piece while Donnie's tape plays (`world.shop.boomboxPlaying`). Two units meet: both kept, the guards first, then the shop's block.
2. Merge 5 (Sal's body), `src/scenes/table/draw.ts`. The table unit had rewritten the draw loop (its built glb, sanitized poses, pre-allocated instances, the card atlas); Sal's unit had, in the old loop, placed Sal's own fan of cards and his glass while he sips (`salPropPoses`, `readHoldLPose`). Two units meet inside the table's folder: the table's loop is the base, and Sal's prop poses are carried into it. The liquid in Sal's tilted glass keeps Sal's rule (the column stays on the glass's axis) with the table's width and its lift over the thick glass base.
3. Merge 5, `src/scenes/table/glass.ts`, imports only. Union of both.
4. Merge 5, `src/scenes/table/index.ts`. Imports: union. Both kept: the table's `safeVec3` and Sal's `syncSalFan`; `syncSalFan` is called with the table's `safeTick`.
5. Merge 7 (Donnie), `tests/scene.sal.loading.test.ts`. Vince's branch and Donnie's branch had each taken its own man out of the line that checks "this man's scene gives no drawer". With both merged no man is left in it, so the line now checks that both scenes do give one. Said plainly: this is one assertion of a test rewritten by the join.
6. Merge 9a (gate and README), `README.md`. The README unit's text wins. The hands unit had added a "Headset status" note about the pinch distances; it is kept as one more line under UNKNOWN.
7. Merge 9a, `src/core/systems.ts`, imports only. Kept both: `soundingSpanOf` (gate branch) and `shopSystem` (shop).

### Changes that merged with no conflict but reach outside a unit's own folders (MEASURED, `git diff`)

- Sal's body branch changes ten smoke numbers in `config/look.json` (`smoke.sheet.fromY`, `acrossM`, `density`, `wisp`; `smoke.threads.fromM[1]`, a new `driftM`, `highM`, `widthM`, `swayM`, `wavesPerM`, `density`, `segments`) and rewrites `src/world/smoke.ts` (Sal's Call 251, cigar smoke). The light builder's branch did not touch these lines, so git merged them with no conflict and they are kept, because Sal's cigar smoke code reads them. Rule 9 of this task gives `config/look.json` to the light builder: the lead should know these numbers are Sal's, not the light builder's.
- Sal's body branch also touches `src/ui/placer.ts` (caption clear of the cards), `src/scenes/room/shapes.ts` (smoke thread starts at Sal's cigar tip), `package.json` (`sal:built`), and `src/scenes/table/cards.ts`.
- The shop branch touches `config/showcase.json`, `src/core/*`, `src/game/system.ts`, `src/sound/system.ts`, `src/talk/*`, `src/scenes/sal/puppet/system.ts`.
- The hands branch added a section to `README.md` (see conflict 6).

## Stage 2: the built things made to show (Dec 4, 2026)

Read first: `kit/notes/phase7_readiness_audit.md`.

### Flags turned (MEASURED, `git diff`)

- `src/scenes/vince/built/shipped.ts`: `BUILT_FILES_ON_MAIN` `false` to `true`. It is the only flag turned.

Flags read and left as they were:

- `src/scenes/sal/built/shipped.ts`: `BUILT_FILES_ON_MAIN = true` already; his four files are in `public/assets/men/`.
- `src/scenes/donnie/built/shipped.ts`: `BODY_FILES_ON_MAIN = true` already. `HEAD_FILES_ON_MAIN = false` is left: no finished head of Donnie is built anywhere (see below).
- The table has no flag: `src/scenes/table/draw.ts` loads `public/models/table/*.glb`.
- The shop has no flag: `shopSystem` is in the list of `src/core/systems.ts` (merge 4) and draws through `src/shop/draw3d.ts`.

### Files added (MEASURED)

- `public/assets/men/vince-body.film.glb`, 1,857,748 bytes, sha256 `038fc079e5139281da29a794fc6b296387b0ee696678e9878d89bae90875578e`.
- `public/assets/men/vince-body.rough.glb`, 1,192,796 bytes, sha256 `2cc644539fba02832367f44288c9b611a3c67750e5212e9ada0f28e5dda8f5b4`.
  Made here with `bash pipeline/blender/vince/make_body.sh quick` (Blender 5.3.0 from `pipeline/blender/install.sh`). The script's own checks: winding PASS for both, 26,084 and 8,876 triangles, 33 animations, built twice with the same bytes. The byte sizes are the ones written in `pipeline/look/bench/vince_body_pass3/metrics.json`.
- `src/hands/built.ts` (new) and four lines in `build()` of `src/hands/system.ts`. The hands unit ships its two sculpted hands (`public/models/hands/{left,right}-hand.{film,rough}.glb`) and its poser (`src/hands/clay-pose.ts`), but the game's drawer (`src/hands/draw.ts`) drew only the stand-in balls and sticks: nothing in the page loaded the files. `built.ts` loads the two files of the tier, poses them with the unit's own `poseClayHand` from `world.hands` on every draw, and hides the two stand-in groups. With no browser, or when a file does not load, the stand-ins draw as before. This is wiring written by the join, not by the hands unit: its builder should read it.
- `pipeline/look/bench/whole_game_join1/capture.mjs` and `beside.mjs`: the two scripts that draw the pictures of Stage 4.

### What draws now (MEASURED, one rough frame, take `hand.before-draw`, frame 0, `room.v1`, looked at)

- Before the wiring: 202,448 triangles in 417 draws. After: 609,908 triangles in 438 draws.
- Sal: built body and built head, cigar and smoke.
- Vince: built body (leather jacket, cream scarf), with the clay stand-in head.
- Donnie: built body (two-tone jacket, chain), with the two-tone stand-in head.
- The table and its things: the built table, money, cards, glasses, bottle, ashtray, dice, lighter, ranking card.
- The player's hands: the built clay hands with cuffs, sleeves and the watch.
- The buy menu: the house card lies on the felt and shows its grid of things. Opened the live way (the press `shop.card.pick`, then the night stepped) `world.shop.cardOpen` reads `true` and Sal says the house-card line with its caption.

### Still a stand-in, and why

- Vince's head and Donnie's head. The finished heads wait for Review stop 1 (STATED, `kit/notes/phase7_readiness_audit.md`); no head file of either man is in the repo (MEASURED, `ls public/assets/men`).
- `window.vrPoker.info().men` names only Sal, as `built` (MEASURED). Vince and Donnie are not in that list though their built bodies draw: the capture's list is written for Sal alone (`src/capture/meninfo.ts`). Not changed: it draws nothing.
- The page's own list of stand-ins, `info().standIns`, still has 53 names at that frame (MEASURED). They are flags a unit registers, and the join turned none of them off, so some name a thing that now draws built (the two hands; the room's parts drawn from the room's model):
  `donnie.action.*` (6), `sal.action.*` (10), `vince.action.*` (7) and `vince.act.E1.06`; `hands.left-hand`, `hands.right-hand`, `hands.move-reading`, `hands.scripted-hands`; `room.*` (17: beads, calendar, crates, dartboard, door, fan, floor, kegs, lamp, lamp-chain, light-bake, neon-sign, phone, radio, shelf, smoke-in-the-room, walls); `shop.house-card`, `shop.item.darts`; `table.thing.banded-stack`, `table.words.caption-face-pictures`, `table.words.captions`, `table.words.ranking-card`, `table.words.watch`, `table.words.watch-help`.
  UNKNOWN for each of these whether the flag is still true of what is drawn: the join did not check them one by one.
- The things bought from the menu, the gags (`?gag=` is not wired), and a held house card: no preset of `src/capture/presets.ts` presses anything of the shop, so no take shows them. A take read back also draws the menu from the live engine's own state (`engine.menu` in `src/shop/system.ts`), not from `world.shop` of the take: the menu can only be shown open in a night that is stepped, which is how the Stage 4 picture is made.
- The camera names `sal.seat`, `vince.seat`, `donnie.seat`, `hands.seat`, `shop.things` and `head.close` are named in `src/main.ts` and are not in `src/capture/views.ts` (STATED by the audit, MEASURED by `rg`). The hands picture of Stage 4 uses the free camera of capture instead.
- `parts/PARTS.json`: see the count of `npm run parts` in Stage 3.

### Code written by the join, not by a unit's builder (for each builder to read)

Line numbers are those of commit `25262a5e542e5e58b71099203209e731fbec5795` (MEASURED, `git diff -U0` and `git show --cc -U0` of the merge commits).

Written new by the join:

| File | Lines | What | Whose unit |
|---|---|---|---|
| `src/hands/built.ts` | 1 to 58 (the whole file) | loads the two clay hands of the tier and poses them with `poseClayHand`; hides the stand-in groups | hands |
| `src/hands/system.ts` | 469 to 490 | `build()`: the stand-in drawer first, then the built hands; one drawer that calls both | hands |
| `src/scenes/vince/built/shipped.ts` | 6 | `BUILT_FILES_ON_MAIN = true` | Vince |
| `pipeline/look/bench/whole_game_join1/*.mjs` | whole files | the scripts of the Stage 4 pictures and counts | the join |

Settled by hand in a merge (both sides' lines are inside these ranges; the join chose how they sit together):

| File | Lines | What | Whose units |
|---|---|---|---|
| `src/scenes/room/room.ts` | 504 to 518 | `stepRadio`: the room's guards, then the shop's tape block | room, shop |
| `src/scenes/table/draw.ts` | 7 to 8, 10 to 12 | imports | table, Sal |
| `src/scenes/table/draw.ts` | 728 to 819 | the draw loop: the table's loop with Sal's `salPropPoses` and `readHoldLPose` carried in | table, Sal |
| `src/scenes/table/draw.ts` | 835 to 882, 884 to 892, 916 to 951 | Sal's fan of cards in his hand; his glass and its liquid while he sips | table, Sal |
| `src/scenes/table/glass.ts` | 5 to 8 | imports | table, Sal |
| `src/scenes/table/index.ts` | 15 to 16, 191 to 214, 237 to 239 | imports; `safeVec3` and `syncSalFan` both kept; `syncSalFan(world, safeTick)` | table, Sal |
| `src/core/systems.ts` | 13 to 14 | imports | gate branch, shop |
| `tests/scene.sal.loading.test.ts` | 81 to 83 | one assertion rewritten: both Vince's and Donnie's scene give a drawer | Vince, Donnie |
| `README.md` | 62 to 70 | the hands' pinch note kept as a line under UNKNOWN | README unit, hands |

## Stage 3: the checks, on `25262a5e542e5e58b71099203209e731fbec5795` (in progress)

- `npx tsc --noEmit`: exit 0 (MEASURED).
- `npm run build`: exit 1 (MEASURED). Its one failing line: "Build failed: the largest file, assets/men/sal-head.film.glb, is 13.62 MB, over budgets.site.largestFileMb (10)." `dist/` is written all the same: 1,630 files, 163,972,861 bytes (163.97 MB of the 400 MB the build allows); the page and the code it asks for at once, 1.87 MB of 25 MB (the build's own words).
- `npm test`: exit 1 (MEASURED), 2,504.43 seconds. Files: 243 passed, 21 failed, 5 skipped (269). Tests: 2,304 passed, 30 failed, 49 skipped (2,383). `tests/room.shaders.test.ts` passed (rough and film: compiled 146, linked 73, shader errors 0).
- `npm run hostcheck -- --strict`: exit 1 (MEASURED), 4 of 14 lines FAIL: the build (exit 1); the largest file `sal-head.film.glb` 13.62 MB of 10; 1 shipped file over the hosted limit; first load 423 files, 32,513,740 bytes (32.51 MB) of `budgets.site.firstLoadMb` 25.
- `npm run parts`: exit 1 (MEASURED): 0 of 1,836 rows pass; all 1,836 read `stand-in`.

### The failed tests, sorted (the lead's ruling of 3:06 PM MT), as far as sorted at 3:15 PM MT

Method (MEASURED): each failed file was run again alone on the unit's own named commit, in a second checkout of that commit, and its first failing line read beside the join's.

List (b), fails the same way on the unit's own commit (not mended here):

| File | Fails the same on | Tests | First failing line |
| --- | --- | --- | --- |
| 11 files `tests/scene.sal.*` (transitions, audio-and-perf, smoke-stress, pbr-and-budget, lifecycle, vr-and-resilience, actions-props, all-clips, smokecaption, wrist, sip-glass) | Sal's body `ea57e34b` | 21 | listed one by one in the full report |
| `tests/men.cuts.test.ts`, `tests/men.lookstand.test.ts`, `tests/men.sipcut.test.ts` | Sal's body `ea57e34b` (they pass on main `fc7c1554`) | 3 | `expected 207.70799… ≤ 19.5297…`; `expected 33 to be 34`; `expected 0 to be greater than 0` |
| `tests/table.hands.test.ts` | the hands `d8744bc0` (passes on main, on the table's and on the shop's commit) | 1 | `expected { feltY: 0.74, tableRadius: 0.6, …(4) } to deeply equal { feltY: 0.74, tableRadius: 0.6, …(2) }` |
| `tests/livesound.played.test.ts` | the shop `53b84f12` (passes on main, Sal's and the hands' commit): `src/sound/PLAYED.md` is not what `npm run sound:played` writes, since the shop's commit moved lines of `src/sound/system.ts` | 1 | `expected '# What plays each sound of the game…' to be '# What plays each sound of the game…'` at line 191 |

Where two units meet (passes on each unit's own commit, fails in the join; neither side's code is the join's to change, so both are reported, not mended):

- `tests/table.audio-and-events.test.ts` line 355, `expected [ …(2) ] to deeply equal [ Array(1) ]` (MEASURED): the table's test allows one `new WeakMap` in `src/scenes/table/`; Sal's commit `3ec8ceb6` ("Call 253: wire Sal's whiskey glass into holds.L during sip.1..3") adds a second, `grabHoldCache` in `src/scenes/table/draw.ts` (line 810 in the join). The test file is on the table's branch only; the line is on Sal's branch only. Passes on the table's `c40998ad` and at the join's merge `3bdc10e4` (table and hands joined, Sal not yet).
- `tests/hands.vr-and-perf.test.ts` line 404, `TypeError: Cannot read properties of null (reading 'p')` (MEASURED): passes on the hands' `d8744bc0`; fails at the join's merge `3bdc10e4` (table and hands, nothing else) and on. What happens, read tick by tick on both trees: the test moves the right hand from its rest to the house card in one tick; the card is pushed at 5.07 m/s on tick 1 on both trees. With main's table code (the hands' own commit) the card stays on the felt for all 1,000 ticks. With the table's code of `c40998ad` the card comes to rest on the rail (`on: rail`, tick 29), is pushed again on tick 201 at 17.8 m/s, leaves the table, hits the wall on tick 208 and the floor on tick 227, and at tick 400 is `where: "man"` on its way back; `tablePort.shape` gives `null` for a thing a man carries, and the test reads `.p` of it. So: the hands' test supposes the house card never leaves the table; the table's newer code lets a card that a one-tick hand jump pushes leave it. Which of the two gives way is not the join's to say.

The three browser files (MEASURED, run alone on `25262a5e`, nothing else running, 920 s): all three fail alone too, the same way as in the whole run. `tests/page.seatpress.test.ts` line 61 and `tests/page.contextlost.test.ts` line 82: `Hook timed out in 120000ms` (the hook opens the page, waits for `vrPoker.ready`, presses Sit down and waits for `seated()`). `tests/engine.headset.test.ts` line 200: `Test timed out in 600000ms`; line 374: `page.click: Timeout 30000ms exceeded`. What the page was doing when each limit ran out: see "Where the seconds go" below.

### `sal-head.film.glb` (the lead's mail of 2:35 PM MT)

- MEASURED: 13,615,512 bytes. It came with the merge of `agent/scene-sal-body` `ea57e34b` (the join's merge `3b7b03d1`); the commit that wrote it at that size is Sal's `37957c0e` (Dec 4, 12:12 PM MT). It is not on main (`fc7c1554`, nor main's tip at 3:12 PM MT) and not on `agent/blender-look`.
- MEASURED at 3:12 PM MT, every branch of `origin` read: no branch holds a `public/assets/men/sal-head.film.glb` of 10,000,000 bytes or under. `agent/blender-look` is at `3476d019` ("pass18: Step 1 likeness measurement + Step 2 rowwise mass warp and overlays") and holds no such file.
- What the checks print (MEASURED on `25262a5e`): `npm run build`: "Build failed: the largest file, assets/men/sal-head.film.glb, is 13.62 MB, over budgets.site.largestFileMb (10)." `hostcheck --strict`: FAIL on "the largest file" and on "no shipped file over the hosted limit" (1 file). The pre-commit hook's size limit is 50 MB a file and let it through.

### One seat still on the film tier, for the lead's read of Vince's and Donnie's size (asked 3:24 PM MT)

- `pipeline/look/bench/whole_game_join1/v1_film_at_25262a5e.png` with its `.record.json` beside it (MEASURED): view `room.v1`, take `hand.before-draw`, frame 33, seed 1987, film tier, 16 samples, 2720x1530, drawn from the clean commit `25262a5e542e5e58b71099203209e731fbec5795` (the record's `commit` has no `+changes`). 445.3 s to draw; 15.3 s to load. The record's `agent` field reads `lead` because `VRPOKER_AGENT` was not set for that run; the joiner made it.
- What is in it (MEASURED by `vrPoker.drawn()`: built `["sal"]`, 54 stand-in names): Sal's built body and head; Vince's and Donnie's built bodies, each with its stand-in head (a plain egg); the built table things; the clay hands; the house card.
- It is a still of the commit before the mends and before the shop's `57ee925d`; Stage 4's pictures are drawn again from the final commit.

### Where the seconds go in the browser files (MEASURED 3:40 to 3:50 PM MT; more to come)

The page opened the way `tests/page.seatpress.test.ts` opens it (vite's dev server, headless Chrome 1280x720, software WebGL, `?seed=2`, rough tier), alone on this machine (4 cores), by a script of the join that makes the same steps and reads the clock at each:

| Mark | main `fc7c1554` | the join `25262a5e` |
| --- | --- | --- |
| The Sit down button is in the page | 1.3 s | 1.9 s |
| `window.vrPoker` exists | 4.5 s | 8.0 s |
| `vrPoker.ready` answers | 11.3 s | 29.2 s |
| From the press of Sit down to `seated()` | 26.3 s, 17 page frames | about 99 s |
| `seated()` (the hook's whole wait; its limit is 120 s) | 49.1 s | 128.2 s |
| One page frame, seated | 1,627 ms | 6,088 ms |
| 30 ticks stepped | 1.63 s | 6.07 s |
| The frame: triangles, draws | 62,171, 242 | 609,322, 351 |
| Asked for until ready | 220 files, 19.0 MB | 771 files, 53.3 MB (the dev server's files, not the build's) |

So in `page.seatpress` and `page.contextlost` the hook's 120 s ran out while the page was drawing the frames between the press of Sit down and `seated()`: the load took 29 s of the 128 s; each drawn frame takes 6.1 s where main's takes 1.6 s.

### What each unit costs to draw, rough tier, from the seat (MEASURED on `25262a5e`)

Method: the page's own capture draws the take `hand.before-draw`, frame 33, view `room.v1`, at 1280x720, and the renderer's own count is read from `vrPoker.stats()`. A unit's shapes are left out of a drawing by their layer (`layers.mask = 0`), the way `npm run draws` does it, never by hiding them. "Alone" is the frame with only that unit's shapes; "share" is the whole frame minus the frame drawn without that unit. The two differ because a shape's cost hangs on others': the lamp's shadow pass draws every shadow-casting shape a second time, and one see-through material that bends light (three.js `transmission`) makes the renderer draw every solid shape a third time. The script is `pipeline/look/bench/whole_game_join1/units.mjs` (in the next code commit).

The whole frame: 609,494 triangles in 437 draws (the 133 shapes drawn hold 222,352 triangles between them).

| Unit | Triangles in its shapes | Alone: triangles | Alone: draws | Share: triangles | Share: draws |
| --- | --- | --- | --- | --- | --- |
| Clay hands | 97,224 | 194,448 | 22 | 291,672 | 33 |
| Table things | 29,754 | 57,550 | 53 | 81,512 | 74 |
| Sal body | 19,154 | 38,308 | 20 | 57,462 | 30 |
| Sal head (head, eyes, cigar) | 10,774 | 18,862 | 10 | 29,636 | 19 |
| Vince body (with his cards and glass) | 8,640 | 25,840 | 119 | 230,660 | 227 |
| Donnie body (with his cards and glass) | 11,512 | 23,024 | 64 | 34,416 | 92 |
| The two stand-in heads | 736 | 1,184 | 3 | 1,920 | 5 |
| Room | 44,410 | 44,410 | 22 | 85,976 | 43 |
| Smoke | 136 | 1,024 | 4 | 1,024 | 4 |
| Shop things (the house card) | 12 | 24 | 12 | 36 | 18 |
| In-world words | none drawn at this frame (5 flat cards of 2 triangles each, all hidden); a frame with a caption up is measured next | | | | |

One shape carries most of Vince's share: `vince.prop.glassWall` (80 triangles, Vince's whiskey glass, the only shape in the frame whose material has `transmission`). The frame drawn without that one shape: 395,954 triangles in 288 draws, and 2,656 ms where the whole frame took 6,116 ms on this machine (one drawing each; times are being taken again three at a time). That is 213,540 triangles and 149 draws for one glass, because every solid shape of the scene is drawn once more for it.

The film tier's two totals (MEASURED, the still `v1_film_at_25262a5e.png`, 2720x1530, 16 samples): 32,034,834 triangles in 7,009 draws for the whole frame; by the page's own sum for one sample, about 2,002,175 triangles in 437 draws. The per-unit rows for film come with Stage 4.
