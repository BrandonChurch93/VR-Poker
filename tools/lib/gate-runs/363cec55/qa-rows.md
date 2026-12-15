# QA rows, commit 5bdaee42

The 22 rows of "The product" in `kit/09-QA-GAUNTLET.md`, as measured by `node tools/lib/qa-rows.mjs --gate tools/lib/gate-runs/363cec55/phase8.txt` on Dec 15, 2026, 3:40 AM MT (934 s of tests). The build is not frozen: this is a reading of one commit, not the gauntlet's pass.

**1 PASS, 1 FAIL, 20 NOT MEASURED of 22.** NOT MEASURED counts as not passed. Nothing here was run at the live address, in a real headset, by eye or by ear. A test file "bears on" a row: its green does not prove the row.

## 1. Open the live address signed out, in a fresh browser: NOT MEASURED

- Gate, NOT MEASURED: the game opens from the deployed address signed out: `node tools/signedout.mjs` exit 2: the host's bot check stopped this machine's headless browser (HTTP 403, page title "Just a moment..."). What a visitor is served is not measured from this machine
- Gate, PASS: `hostcheck --strict`: the shipped site fits `budgets.site`, the headset permission, the sound that ships: run with --strict (public/audio/manifest.json is in the tree); pass, a clean build, commit 0854e852+changes; 14 lines.
- Test, bears on the row: `tests/page.test.ts`: 18 passed, 0 failed
- Test, bears on the row: `tests/copy.credits.test.ts`: 3 passed, 0 failed
- Test, bears on the row: `tests/copy.note.test.ts`: 3 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a still of the first view at the live address
- Not measured: the first load's bytes at the live address (the hostcheck figure is of a build served from this machine)

## 2. "Sit down" at a desktop, first night ever: NOT MEASURED

- Test, bears on the row: `tests/talk-moments.test.ts`: 21 passed, 0 failed
- Test, bears on the row: `tests/talk-system.test.ts`: 26 passed, 0 failed
- Test, bears on the row: `tests/engine.captions.test.ts`: 1 passed, 0 failed
- Test, bears on the row: `tests/page.seatpress.test.ts`: 2 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a clip of the first night from "Sit down"
- Not measured: the line ids played, read from a first night at the live address

## 3. One whole hand by mouse hands: NOT MEASURED

- Gate, PASS: one visitor pass in a desktop browser with mouse hands: `node tools/visitor.mjs` exit 0; sat down by a real click, one whole hand by mouse hands (ante, check, keep all five, call, show; ticks 0 to 9848; 800 dollars before and after), the help opened on the watch, the table left (left); no move key, no page error. A build of this commit served from this machine, in a headless desktop browser that draws in software: n…
- Gate, NOT MEASURED: a hand played at the live address, signed out: the signed-out check above opens the address and waits for the game to say it is ready; nobody played a hand there in this run
- Test, bears on the row: `tests/hands.mouse.test.ts`: 18 passed, 0 failed
- Test, bears on the row: `tests/hands.moves.test.ts`: 36 passed, 0 failed
- Test, bears on the row: `tests/engine.mousecards.test.ts`: 8 passed, 0 failed
- Test, bears on the row: `tests/game.rules.test.ts`: 75 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a clip of one whole hand by mouse hands
- Not measured: `state()` before and after, from the page

## 4. Out of turn, too many stacks, too few, taking too long: NOT MEASURED

- Test, bears on the row: `tests/game.rules.test.ts`: 75 passed, 0 failed
- Test, bears on the row: `tests/game.sim.test.ts`: 5 passed, 0 failed
- Test, bears on the row: `tests/hands.player.test.ts`: 8 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a test report with the line ids of the answers, from the page

## 5. Every row of "What the player can do, and what they notice": NOT MEASURED

- Test, bears on the row: `tests/hands.moves.test.ts`: 36 passed, 0 failed
- Test, bears on the row: `tests/hands.mouse.test.ts`: 18 passed, 0 failed
- Test, bears on the row: `tests/talk-moments.test.ts`: 21 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a report of every row done once by scripted hands and once by mouse hands with the line id that answered

## 6. The help: NOT MEASURED

- Test, bears on the row: `tests/ui.help-card.test.ts`: 3 passed, 0 failed
- Test, bears on the row: `tests/ui.watch-seat.test.ts`: 3 passed, 0 failed
- Test, bears on the row: `tests/ui.watch-time.test.ts`: 3 passed, 0 failed
- Test, bears on the row: `tests/ui.ranking-card.test.ts`: 2 passed, 0 failed
- Test, bears on the row: `tests/ui.ranking.held.test.ts`: 5 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: stills of the card open, the name of the hand under the fan, the two held presses, the ranking card held

## 7. Running out: NOT MEASURED

- Test, bears on the row: `tests/engine.keysnight.test.ts`: 3 passed, 0 failed
- Test, bears on the row: `tests/engine.keysread.test.ts`: 4 passed, 0 failed
- Test, bears on the row: `tests/game.night.test.ts`: 23 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: three kept takes (keys won, keys lost, keys kept) with `state()`

## 8. The end of a night, and sitting down again: NOT MEASURED

- Test, bears on the row: `tests/table.twonights.test.ts`: 2 passed, 0 failed
- Test, bears on the row: `tests/game.night.test.ts`: 23 passed, 0 failed
- Test, bears on the row: `tests/talk-system.test.ts`: 26 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a clip of the lamp going down, the page's one offer and the next night's welcome back

## 9. Coming back after closing the browser: NOT MEASURED

- Test, bears on the row: `tests/engine.test.ts`: 23 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a report of a real browser closed and opened again; of storage removed and of storage broken

## 10. A whole night by the scripted player, three seeds, in `capture` and in `autopilot`: PASS

- Gate, PASS: the scripted whole night plays to its end in `capture`, 3 seeds: no stuck turn, no line twice against the rules of the script, exactly 52 cards throughout: seed 1987: ended (left) after 23 hands, 113921 ticks, 52 cards on 113921 ticks, 653 lines and none twice; seed 1988: ended (left) after 16 hands, 87740 ticks, 52 cards on 87740 ticks, 501 lines and none twice; seed 1989: ended (left) after 17 hands, 96944 ticks, …
- Gate, PASS: the scripted whole night plays to its end in `autopilot`, 3 seeds: no stuck turn, no line twice against the rules of the script, exactly 52 cards throughout: seed 1987: ended (left) after 23 hands, 113921 ticks, 52 cards on 113921 ticks, 653 lines and none twice; seed 1988: ended (left) after 16 hands, 87740 ticks, 52 cards on 87740 ticks, 501 lines and none twice; seed 1989: ended (left) after 17 hands, 96944 ticks…

## 11. The buy menu: NOT MEASURED

- Test, bears on the row: `tests/shop.wiring.test.ts`: 5 passed, 0 failed
- Test, bears on the row: `tests/shop.comeback.test.ts`: 4 passed, 0 failed
- Test, bears on the row: `tests/shop.economy-stress.test.ts`: 12 passed, 0 failed
- Test, bears on the row: `tests/shop.onestill.test.ts`: 21 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: one still for each of the eighteen things, bought, slid over and used

## 12. Hands on the men: NOT MEASURED

- Test, bears on the row: `tests/hands.mans-thing.test.ts`: 2 passed, 0 failed
- Test, bears on the row: `tests/shop.wiring.test.ts`: 5 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a report of every row of kit/13-SHOP.md, section 6, for each man
- Not measured: three clips

## 13. Captions: FAIL

- Test, bears on the row: `tests/ui.captions.clear.test.ts`: 1 passed, 0 failed
- Test, bears on the row: `tests/engine.captions.test.ts`: 1 passed, 0 failed
- Test, bears on the row: `tests/ui.lettering.test.ts`: 20 passed, 0 failed
- Test, bears on the row: `tests/ui.caption-first-place.test.ts`: 2 passed, 0 failed
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1987, capture: the night ended at tick 113,921; captions on at the start; 653 of 653 lines said had a drawn caption; 59,888 of 59,888 caption-ticks drawn (0 with no free place); 0 outside the view, 0 over a man's face, 0 over the player's cards; measures, not faults: over the rectangle of a man's whole face box, corners and all, in 180 ticks; over the one box around all the player's cards, air and all, in 0 ticks; against the voice or the silent timing: on at most 1 ticks late (E1.01, tick 1) and 0 early, off at most 0 ticks after the end and 0 before it
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: FAIL  seed 1988, capture: the night ended at tick 87,740; captions on at the start; 501 of 501 lines said had a drawn caption; 46,828 of 46,828 caption-ticks drawn (0 with no free place); over the player's cards in 357 ticks (first at tick 38145, D2.12; by at most 7.2 degrees); measures, not faults: over the rectangle of a man's whole face box, corners and all, in 24 ticks; over the one box around all the player's cards, air and all, in 364 ticks; against the voice or the silent timing: on at most 1 ticks late (E1.01, tick 1) and 0 early, off at most 0 ticks after the end and 0 before it
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1989, capture: the night ended at tick 96,944; captions on at the start; 547 of 547 lines said had a drawn caption; 49,640 of 49,640 caption-ticks drawn (0 with no free place); 0 outside the view, 0 over a man's face, 0 over the player's cards; measures, not faults: over the rectangle of a man's whole face box, corners and all, in 61 ticks; over the one box around all the player's cards, air and all, in 0 ticks; against the voice or the silent timing: on at most 1 ticks late (E1.01, tick 1) and 0 early, off at most 0 ticks after the end and 0 before it
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1987, autopilot: the night ended at tick 113,921; captions on at the start; 653 of 653 lines said had a drawn caption; 59,888 of 59,888 caption-ticks drawn (0 with no free place); 0 outside the view, 0 over a man's face, 0 over the player's cards; measures, not faults: over the rectangle of a man's whole face box, corners and all, in 180 ticks; over the one box around all the player's cards, air and all, in 0 ticks; against the voice or the silent timing: on at most 1 ticks late (E1.01, tick 1) and 0 early, off at most 0 ticks after the end and 0 before it
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: FAIL  seed 1988, autopilot: the night ended at tick 87,740; captions on at the start; 501 of 501 lines said had a drawn caption; 46,828 of 46,828 caption-ticks drawn (0 with no free place); over the player's cards in 357 ticks (first at tick 38145, D2.12; by at most 7.2 degrees); measures, not faults: over the rectangle of a man's whole face box, corners and all, in 24 ticks; over the one box around all the player's cards, air and all, in 364 ticks; against the voice or the silent timing: on at most 1 ticks late (E1.01, tick 1) and 0 early, off at most 0 ticks after the end and 0 before it
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1989, autopilot: the night ended at tick 96,944; captions on at the start; 547 of 547 lines said had a drawn caption; 49,640 of 49,640 caption-ticks drawn (0 with no free place); 0 outside the view, 0 over a man's face, 0 over the player's cards; measures, not faults: over the rectangle of a man's whole face box, corners and all, in 61 ticks; over the one box around all the player's cards, air and all, in 0 ticks; against the voice or the silent timing: on at most 1 ticks late (E1.01, tick 1) and 0 early, off at most 0 ticks after the end and 0 before it
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1987, capture: the night ended at tick 113,921; with the capture switch (captions=0) 653 lines were said and 0 caption-ticks were in the world
- Not measured: not measured at the live address
- Not measured: the reading test's answers (kit/07, R8)

## 14. The headset emulator: NOT MEASURED

- Gate, PASS: one visitor pass in the headset emulator: a hand played to its end (an emulator, not a headset): emulator, not a headset (Meta Quest 3). node tools/emulator/hands-play.mjs exit 0; 6 of 6 hands reached their end by emulated tracked hands (seed 2 at tick 5058, seed 4 at tick 4763, seed 5 at tick 6220, seed 7 at tick 7681, seed 3 at tick 8147, seed 8 at tick 4409); commit 0854e852+changes.
- Test, bears on the row: `tests/emulator.hands.test.ts`: 6 passed, 0 failed
- Test, bears on the row: `tests/engine.headset.test.ts`: 8 passed, 0 failed
- Test, bears on the row: `tests/hands.xr-switch.test.ts`: 5 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a whole hand played with controllers in the emulator
- Not measured: stills of the session and the seat's height read against `seat.eyeAboveTableM`

## 15. The page permission for a headset: NOT MEASURED

- Gate, PASS: `hostcheck --strict`: the shipped site fits `budgets.site`, the headset permission, the sound that ships: run with --strict (public/audio/manifest.json is in the tree); pass, a clean build, commit 0854e852+changes; 14 lines.
- Not measured: not measured at the live address
- Not measured: `host.xrCheck` read at the address given for headsets (the hostcheck record is of the build served as its own page from this machine)

## 16. A phone-width window; a browser without WebGL: NOT MEASURED

- Test, bears on the row: `tests/page.test.ts`: 18 passed, 0 failed
- Test, bears on the row: `tests/page.contextlost.test.ts`: 3 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: two stills: a phone-width window, a browser without WebGL

## 17. The page by keyboard only: NOT MEASURED

- Test, bears on the row: `tests/page.test.ts`: 18 passed, 0 failed
- Test, bears on the row: `tests/ui.lettering.test.ts`: 20 passed, 0 failed
- Test, bears on the row: `tests/copy.credits.test.ts`: 3 passed, 0 failed
- Test, bears on the row: `tests/copy.seated.test.ts`: 3 passed, 0 failed
- Test, bears on the row: `tests/copy.note.test.ts`: 3 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a report of every control reached and worked by keyboard only in a real browser

## 18. The review menu: NOT MEASURED

- Gate, PASS: `README.md` lists every review parameter with one example: all 9 review parameters have an example: tier, seed, preset, cards, line, gag, captions, stats, view
- Gate, PASS: `FILMING.md` exists and every event it names plays from an address: 35 of 35 addresses of FILMING.md play: each read by the page's own reader and started by the game's own start, stepped by ticks with no browser (tools/lib/gate-plays.ts); among them a line, a gag, a hand of chosen cards, a thing bought and a thing used
- Test, bears on the row: `tests/engine.test.ts`: 23 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: each README example opened in a browser, and a bad value's console note read there

## 19. `?mode=probe` and `?mode=face`: NOT MEASURED

- Test, bears on the row: `tests/ui.faceview.test.ts`: 5 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: stills of `probe` ending in text that can be copied and of the face viewer, stepped and smooth

## 20. Loading: NOT MEASURED

- Test, bears on the row: `tests/page.defer-load.test.ts`: 10 passed, 0 failed
- Test, bears on the row: `tests/livesound.loader.test.ts`: 23 passed, 0 failed
- Test, bears on the row: `tests/talk.startreading.test.ts`: 11 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: a test with the network slowed, in a real browser

## 21. Comfort: NOT MEASURED

- Gate, NOT MEASURED: the game in a real headset: nobody in the build has a headset; an emulator is not a headset (UNKNOWN)
- Not measured: not measured at the live address
- Not measured: frame runs of the fireball, the flare and the lamp
- Not measured: a check that nothing moves the player or the horizon

## 22. Words: NOT MEASURED

- Test, bears on the row: `tests/ui.words3d.test.ts`: 8 passed, 0 failed
- Test, bears on the row: `tests/ui.lettering.test.ts`: 20 passed, 0 failed
- Evidence, not a verdict: `node tools/nightsheet.mjs`: 34 frames of a whole night, seed 1987, on 3 sheets; by the game's own state a drawn caption in 14 frames, the help with the name of the hand in 1, the house card in 1; 0 page errors; made on commit 9d914149, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address
- Not measured: the reading test of row 13
- Not measured: the sheet of frames is made (out/work/nightsheet/s1987/night.s1987.sheet01.png, out/work/nightsheet/s1987/night.s1987.sheet02.png, out/work/nightsheet/s1987/night.s1987.sheet03.png) but nobody has read it by eye
