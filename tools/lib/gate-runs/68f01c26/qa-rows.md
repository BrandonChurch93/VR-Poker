# QA rows, commit 5089fcb7

The 22 rows of "The product" in `kit/09-QA-GAUNTLET.md`, as measured by `node tools/lib/qa-rows.mjs --gate tools/lib/gate-runs/68f01c26/phase8.txt` on Dec 15, 2026, 3:06 PM MT (1357 s of tests). The build is not frozen: this is a reading of one commit, not the gauntlet's pass.

**0 PASS, 2 FAIL, 20 NOT MEASURED of 22.** NOT MEASURED counts as not passed. Nothing here was run at the live address, in a real headset, by eye or by ear. A test file "bears on" a row: its green does not prove the row.

## 1. Open the live address signed out, in a fresh browser: NOT MEASURED

- Gate, NOT MEASURED: the game opens from the deployed address signed out: `node tools/signedout.mjs` exit 2: the host's bot check stopped this machine's headless browser (HTTP 403, page title "Just a moment..."). What a visitor is served is not measured from this machine
- Gate, PASS: `hostcheck --strict`: the shipped site fits `budgets.site`, the headset permission, the sound that ships: run with --strict (public/audio/manifest.json is in the tree); pass, a clean build, commit 53c67ccb9; 14 lines.
- Test, bears on the row: `tests/page.test.ts`: 19 passed, 0 failed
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

- Gate, PASS: one visitor pass in a desktop browser with mouse hands: `node tools/visitor.mjs` exit 0; sat down by a real click, one whole hand by mouse hands (ante, check, keep all five, call, show; ticks 8 to 9847; 800 dollars before and after), the help opened on the watch, the table left (left); no move key, no page error. A build of this commit served from this machine, in a headless desktop browser that draws in software: n…
- Gate, NOT MEASURED: a hand played at the live address, signed out: the signed-out check above opens the address and waits for the game to say it is ready; nobody played a hand there in this run
- Test, bears on the row: `tests/hands.mouse.test.ts`: 18 passed, 0 failed
- Test, bears on the row: `tests/hands.moves.test.ts`: 36 passed, 0 failed
- Test, bears on the row: `tests/engine.mousecards.test.ts`: 8 passed, 0 failed
- Test, bears on the row: `tests/game.rules.test.ts`: 75 passed, 0 failed
- Evidence, not a verdict: one whole hand by mouse hands (tools/visitor.mjs, a build served from this machine, not the live address): ante, check, keep all five, call, show; ticks 8 to 9843; 800 dollars before and 800 after; no key that names a move outright was pressed; 0 page errors
- Evidence, not a verdict: a clip of that hand: tools/lib/gate-runs/68f01c26/visitor/hand.mp4 (3294392 bytes), 40 pictures of ticks 8 to 9843, no two nearer than 120 ticks, shown 0.5 a second (a record of the pass, not a film); nobody has watched it
- Evidence, not a verdict: `state()` before and after, from the page: tools/lib/gate-runs/68f01c26/visitor/state.before.json (tick 8) and tools/lib/gate-runs/68f01c26/visitor/state.after.json (tick 9843)
- Evidence, not a verdict: the record was made on commit 0efb9faa6, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address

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

## 10. A whole night by the scripted player, three seeds, in `capture` and in `autopilot`: FAIL

- Gate, FAIL: the scripted whole night plays to its end in `capture`, 3 seeds: no stuck turn, no line twice against the rules of the script, exactly 52 cards throughout: the list read; seed 1987: ended (left) after 23 hands, 122309 ticks, 52 cards on 122309 ticks, 1 of 654 lines twice against the script: the once line D2.r04 twice in the night at tick 33686; seed 1988: ended (left) after 16 hands, 93660 ticks, 52 cards on 93660 t…
- Gate, FAIL: the scripted whole night plays to its end in `autopilot`, 3 seeds: no stuck turn, no line twice against the rules of the script, exactly 52 cards throughout: the list read; seed 1987: ended (left) after 23 hands, 122309 ticks, 52 cards on 122309 ticks, 1 of 654 lines twice against the script: the once line D2.r04 twice in the night at tick 33686; seed 1988: ended (left) after 16 hands, 93660 ticks, 52 cards on 93660…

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
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1987, capture, the list read: the night ended at tick 122,309; captions on at the start; 654 of 654 lines said had a drawn caption; 56,440 of 56,440 caption-ticks drawn (0 with no free place); 0 outside the view, 0 over a man's face, 0 over the player's cards; measures, not faults: over the rectangle of a man's whole face box, corners and all, in 32 ticks; over the one box around all the player's cards, air and all, in 0 ticks; against the voice (owed from the tick the line's first word starts in its file) or the silent timing: on at most 1 ticks late (E1.01, tick 7) and 0 early, off at most 0 ticks after the end and 0 before it
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1988, capture, the list read: the night ended at tick 93,660; captions on at the start; 500 of 500 lines said had a drawn caption; 44,558 of 44,558 caption-ticks drawn (0 with no free place); 0 outside the view, 0 over a man's face, 0 over the player's cards; measures, not faults: over the rectangle of a man's whole face box, corners and all, in 96 ticks; over the one box around all the player's cards, air and all, in 0 ticks; against the voice (owed from the tick the line's first word starts in its file) or the silent timing: on at most 1 ticks late (E1.01, tick 7) and 0 early, off at most 0 ticks after the end and 0 before it
- Measure, fails the row: `npx tsx tools/lib/caption-night.ts`: FAIL  seed 1989, capture, the list read: the night ended at tick 102,964; captions on at the start; 551 of 551 lines said had a drawn caption; 46,367 of 46,367 caption-ticks drawn (0 with no free place); over the player's cards in 59 ticks (first at tick 7325, E2.04; by at most 7.0 degrees); measures, not faults: over the rectangle of a man's whole face box, corners and all, in 86 ticks; over the one box around all the player's cards, air and all, in 59 ticks; against the voice (owed from the tick the line's first word starts in its file) or the silent timing: on at most 1 ticks late (E1.01, tick 7) and 0 early, off at most 0 ticks after the end and 0 b…
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1987, autopilot, the list read: the night ended at tick 122,309; captions on at the start; 654 of 654 lines said had a drawn caption; 56,440 of 56,440 caption-ticks drawn (0 with no free place); 0 outside the view, 0 over a man's face, 0 over the player's cards; measures, not faults: over the rectangle of a man's whole face box, corners and all, in 32 ticks; over the one box around all the player's cards, air and all, in 0 ticks; against the voice (owed from the tick the line's first word starts in its file) or the silent timing: on at most 1 ticks late (E1.01, tick 7) and 0 early, off at most 0 ticks after the end and 0 before it
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1988, autopilot, the list read: the night ended at tick 93,660; captions on at the start; 500 of 500 lines said had a drawn caption; 44,558 of 44,558 caption-ticks drawn (0 with no free place); 0 outside the view, 0 over a man's face, 0 over the player's cards; measures, not faults: over the rectangle of a man's whole face box, corners and all, in 96 ticks; over the one box around all the player's cards, air and all, in 0 ticks; against the voice (owed from the tick the line's first word starts in its file) or the silent timing: on at most 1 ticks late (E1.01, tick 7) and 0 early, off at most 0 ticks after the end and 0 before it
- Measure, fails the row: `npx tsx tools/lib/caption-night.ts`: FAIL  seed 1989, autopilot, the list read: the night ended at tick 102,964; captions on at the start; 551 of 551 lines said had a drawn caption; 46,367 of 46,367 caption-ticks drawn (0 with no free place); over the player's cards in 59 ticks (first at tick 7325, E2.04; by at most 7.0 degrees); measures, not faults: over the rectangle of a man's whole face box, corners and all, in 86 ticks; over the one box around all the player's cards, air and all, in 59 ticks; against the voice (owed from the tick the line's first word starts in its file) or the silent timing: on at most 1 ticks late (E1.01, tick 7) and 0 early, off at most 0 ticks after the end and 0…
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1987, capture, the list read: the night ended at tick 122,309; with the capture switch (captions=0) 654 lines were said and 0 caption-ticks were in the world
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1988, capture, the list read: the night ended at tick 93,660; with the capture switch (captions=0) 500 lines were said and 0 caption-ticks were in the world
- Evidence, not a verdict: `npx tsx tools/lib/caption-night.ts`: PASS  seed 1989, capture, the list read: the night ended at tick 102,964; with the capture switch (captions=0) 551 lines were said and 0 caption-ticks were in the world
- Evidence, not a verdict: `node tools/reading.mjs`: 4 frames from the seat at the rough tier, 25 pixels to a degree in the middle (the help card on the watch; the name of the hand, under the player's cards; a caption (line B1.13, Sal); the house card in the left hand, open on "Buy it again")
- Not measured: not measured at the live address
- Not measured: the reading test's frames are made (4) but no fresh reviewer has written down what each says (kit/07, R8)

## 14. The headset emulator: NOT MEASURED

- Gate, PASS: one visitor pass in the headset emulator: a hand played to its end (an emulator, not a headset): emulator, not a headset (Meta Quest 3). node tools/emulator/hands-play.mjs exit 0; 6 of 6 hands reached their end by emulated tracked hands (seed 2 at tick 5048, seed 4 at tick 4758, seed 5 at tick 6209, seed 7 at tick 7670, seed 3 at tick 8135, seed 8 at tick 4404); commit 53c67ccb9.
- Test, bears on the row: `tests/emulator.hands.test.ts`: 6 passed, 0 failed
- Test, bears on the row: `tests/engine.headset.test.ts`: 8 passed, 0 failed
- Test, bears on the row: `tests/hands.xr-switch.test.ts`: 5 passed, 0 failed
- Evidence, not a verdict: a whole hand with controllers in the emulator (Meta Quest 3; an emulator, not a headset): 6 of 6 hands reached their end (seed 2 at tick 5048, seed 4 at tick 4758, seed 5 at tick 6209, seed 7 at tick 7670, seed 3 at tick 8135, seed 8 at tick 4403); tools/emulator/hands-play.mjs --input controller, commit 5089fcb7
- Evidence, not a verdict: in the emulator, on the game's own page: "Sit down" starts an immersive session (tracked-hand input): a real click on "Sit down"; the page asked for "immersive-vr" (local-floor) and presents it; the page shows "seated"
- Evidence, not a verdict: in the emulator, on the game's own page: the table sits `seat.eyeAboveTableM` below the eyes (tracked-hand input): the felt is 0.46000 m below the emulated eyes (set 1.55 m up, turned 30 degrees); seat.eyeAboveTableM is 0.46; off by 0.0000 mm
- Evidence, not a verdict: in the emulator, on the game's own page: "Sit down" starts an immersive session (controllers): a real click on "Sit down"; the page asked for "immersive-vr" (local-floor) and presents it; the page shows "seated"
- Evidence, not a verdict: in the emulator, on the game's own page: the table sits `seat.eyeAboveTableM` below the eyes (controllers): the felt is 0.46000 m below the emulated eyes (set 1.55 m up, turned 30 degrees); seat.eyeAboveTableM is 0.46; off by 0.0000 mm
- Evidence, not a verdict: 2 stills of the sessions (out/work/qa68f/emulator-seat/seat.hand.seated.jpg, out/work/qa68f/emulator-seat/seat.controller.seated.jpg); nobody has read them by eye; tools/emulator/seat.mjs, commit 5089fcb7
- Evidence, not a verdict: the emulator's records were made on commit 48c1c90a9 and 53c67ccb9, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address

## 15. The page permission for a headset: NOT MEASURED

- Gate, PASS: `hostcheck --strict`: the shipped site fits `budgets.site`, the headset permission, the sound that ships: run with --strict (public/audio/manifest.json is in the tree); pass, a clean build, commit 53c67ccb9; 14 lines.
- Not measured: not measured at the live address
- Not measured: `host.xrCheck` read at the address given for headsets (the hostcheck record is of the build served as its own page from this machine)

## 16. A phone-width window; a browser without WebGL: NOT MEASURED

- Test, bears on the row: `tests/page.test.ts`: 19 passed, 0 failed
- Test, bears on the row: `tests/page.contextlost.test.ts`: 3 passed, 0 failed
- Evidence, not a verdict: the window is a phone-width window: the window is 390 px wide; the page calls 820 px and under a phone's
- Evidence, not a verdict: the picture of the room and one sentence (a phone-width window): the picture is shown, and the one sentence under it: "VR Poker is played in a VR headset or at a desktop computer with a mouse and keyboard."
- Evidence, not a verdict: nothing that looks playable (a phone-width window): no button, link or field is shown, and the game's canvas is not shown
- Evidence, not a verdict: no error on screen (a phone-width window): no word of an error in what the page shows, and no error thrown in the page; 0 console lines of the kind "error"
- Evidence, not a verdict: a still (a phone-width window): out/work/qa68f/pagestills/page.phone.png, 390x844; nobody has read it by eye
- Evidence, not a verdict: the window is a browser without WebGL: the browser was started with --disable-3d-apis; in a blank page a canvas gives no context for "webgl2", "webgl" or "experimental-webgl"
- Evidence, not a verdict: the picture of the room and one sentence (a browser without WebGL): the picture is shown, and the one sentence under it: "This browser cannot draw the game, so try a current Chrome or Edge at a desktop, or the browser of a Meta Quest headset."
- Evidence, not a verdict: nothing that looks playable (a browser without WebGL): no button, link or field is shown, and the game's canvas is not shown
- Evidence, not a verdict: no error on screen (a browser without WebGL): no word of an error in what the page shows, and no error thrown in the page; 1 console lines of the kind "error" (not on screen: error: VR Poker: This browser cannot draw the game: WebGL2 is not available.)
- Evidence, not a verdict: a still (a browser without WebGL): out/work/qa68f/pagestills/page.noWebgl.png, 1280x720; nobody has read it by eye
- Evidence, not a verdict: tools/pagestills.mjs, commit 5089fcb7; this tree at 53c67ccb9, its dist as `npm run -s build` left it (Dec 15, 2026, 12:18 PM MT) and served from this machine: not the live address; stills out/work/qa68f/pagestills/page.phone.png, out/work/qa68f/pagestills/page.noWebgl.png; not run at the live address; the record is kept at tools/lib/gate-runs/68f01c26/pagestills/pagestills.json, its stills beside it
- Evidence, not a verdict: the record was made on commit 53c67ccb9, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address

## 17. The page by keyboard only: NOT MEASURED

- Test, bears on the row: `tests/page.test.ts`: 19 passed, 0 failed
- Test, bears on the row: `tests/ui.lettering.test.ts`: 20 passed, 0 failed
- Test, bears on the row: `tests/copy.credits.test.ts`: 3 passed, 0 failed
- Test, bears on the row: `tests/copy.seated.test.ts`: 3 passed, 0 failed
- Test, bears on the row: `tests/copy.note.test.ts`: 3 passed, 0 failed
- Evidence, not a verdict: every control reached: Tab reached all 3 controls of the first view (sit, how-open, credits-open) and 3 inside the two cards
- Evidence, not a verdict: every control worked: Enter opened how-open and Escape closed it; Space opened credits-open and Enter on its Close closed it; Enter on "Sit down" seated the player; in the seat W, then H opened the help and L held left the table (left); the page shows "Sit down" again with the focus on it; no mouse was used
- Evidence, not a verdict: each has an accessible name: sit: "Sit down at the table and start the night"; how-open: "How to play"; credits-open: "Credits"; how-to close: "Close"; how-to: "How to play"; credits-box close: "Close"
- Evidence, not a verdict: each shows focus: 6 controls, each with a solid outline when the keyboard is on it (3px)
- Evidence, not a verdict: no surface pure black or pure white: none in the first view, the card how-to, the card credits-box, the seated page: every colour of every shown part of the page was read (the game's own picture is not a page surface and is not read)
- Evidence, not a verdict: no em dash or exclamation point in `src/copy.ts`: none in the 169 texts of src/copy.ts, and no em dash in the file
- Evidence, not a verdict: tools/keyboardpass.mjs, commit 5089fcb7; this tree at 53c67ccb9, its dist as `npm run -s build` left it (Dec 15, 2026, 12:18 PM MT) and served from this machine: not the live address; stills out/work/qa68f/keyboardpass/keyboard.first.png, out/work/qa68f/keyboardpass/keyboard.how-to.png, out/work/qa68f/keyboardpass/keyboard.credits-box.png, out/work/qa68f/keyboardpass/keyboard.seated.png, out/work/qa68f/keyboardpass/keyboard.help.png, out/work/qa68f/keyboardpass/keyboard.left.png; not run at the live address; the record is kept at tools/lib/gate-runs/68f01c26/keyboardpass/keyboardpass.json, its stills beside it
- Evidence, not a verdict: the record was made on commit 53c67ccb9, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address

## 18. The review menu: NOT MEASURED

- Gate, PASS: `README.md` lists every review parameter with one example: all 9 review parameters have an example: tier, seed, preset, cards, line, gag, captions, stats, view
- Gate, PASS: `FILMING.md` exists and every event it names plays from an address: 35 of 35 addresses of FILMING.md play: each read by the page's own reader and started by the game's own start, stepped by ticks with no browser (tools/lib/gate-plays.ts); among them a line, a gag, a hand of chosen cards, a thing bought and a thing used
- Test, bears on the row: `tests/engine.test.ts`: 23 passed, 0 failed
- Evidence, not a verdict: `tier` works with the example in `README.md` (`?tier=film`): info().tier is "film", the scene built at "film"; no note of a repair, no page error
- Evidence, not a verdict: `seed` works with the example in `README.md` (`?seed=1987`): info().seed is 1987; no note of a repair, no page error
- Evidence, not a verdict: `preset` works with the example in `README.md` (`?preset=hand.whole`): info().preset is "hand.whole"; no note of a repair, no page error
- Evidence, not a verdict: `cards` works with the example in `README.md` (`?cards=As,Kd,10h,9c,2s`): after a real click on "Sit down" the player was dealt 10h 13d 14s 2s 9c by tick 4448; no note of a repair, no page error
- Evidence, not a verdict: `line` works with the example in `README.md` (`?line=A1.01`): after a real click on "Sit down" world.talk.started holds A1.01 from tick 0; no note of a repair, no page error
- Evidence, not a verdict: `gag` works with the example in `README.md` (`?gag=buy.flare`): after a real click on "Sit down" and 60 ticks world.shop holds flare (ordered, served or bought); no note of a repair, no page error
- Evidence, not a verdict: `captions` works with the example in `README.md` (`?captions=0`): info().captions is false; no note of a repair, no page error
- Evidence, not a verdict: `stats` works with the example in `README.md` (`?stats=1`): the page's meter is shown and says "60.9 ms a frame, worst 400.0 ms, 16.4 frames a second, tier rough" (not shown without it); after a real click on "Sit down" the note under the picture is shown and says "tick 0, seed 3366417957, 81 draws, 179144 triangles, 1 samples"; no note of a repair, no page error
- Evidence, not a verdict: `view` works with the example in `README.md` (`?view=standins`): info().diagnostic is "standins"; no note of a repair, no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?tier=ruogh`): the console (a warning) says "VR Poker: tier=ruogh is not usable; using rough." and the page uses rough; no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?seed=abc`): the console (a warning) says "VR Poker: seed=abc is not usable; using 1987." and the page uses 1987; no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?preset=hand.whol`): the console (a warning) says "VR Poker: preset=hand.whol is not usable; using hand.whole." and the page uses hand.whole; no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?view=standin`): the console (a warning) says "VR Poker: view=standin is not usable; using standins." and the page uses standins; no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?captions=maybe`): the console (a warning) says "VR Poker: captions=maybe is not usable; using 1." and the page uses 1; no page error
- Evidence, not a verdict: tools/reviewmenu.mjs, commit 5089fcb7; this tree at 53c67ccb9, its dist as `npm run -s build` left it (Dec 15, 2026, 12:18 PM MT) and served from this machine: not the live address; stills out/work/qa68f/reviewmenu/review.stats.png, out/work/qa68f/reviewmenu/review.stats.seated.png; not run at the live address; the record is kept at tools/lib/gate-runs/68f01c26/reviewmenu/reviewmenu.json, its stills beside it
- Evidence, not a verdict: the record was made on commit 53c67ccb9, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address

## 19. `?mode=probe` and `?mode=face`: NOT MEASURED

- Test, bears on the row: `tests/ui.faceview.test.ts`: 5 passed, 0 failed
- Evidence, not a verdict: `probe` ends in text that can be copied: ?mode=probe opened; after a real click on "Sit down" the page says "Done. Copy the text below into the chat." (1647.7 s after the press, a measure); the field holds 14 lines of plain text ("Mean frame time: 6102.7 ms (0.2 frames a second)"), read-only yes, and selects whole (740 characters); a real click on "Copy the text" put the same 740 characters on the clipboard and the button says "Copied"
- Evidence, not a verdict: the face viewer plays any line of Sal, stepped: every row the viewer lists for him (294; the index of the faces holds 294) set and shown at a quarter, a half and three quarters of its length: each is playing with its frames going on, the face moves in each of the 286 rows with words (8 are wordless), and two ticks inside one face step show the same face; no page error
- Evidence, not a verdict: the face viewer plays any line of Sal, smooth: every row the viewer lists for him (294; the index of the faces holds 294) set and shown at a quarter, a half and three quarters of its length: each is playing with its frames going on, the face moves in each of the 286 rows with words (8 are wordless), and the row goes on from one tick to the next; no page error
- Evidence, not a verdict: the face viewer plays any line of Vince, stepped: every row the viewer lists for him (174; the index of the faces holds 174) set and shown at a quarter, a half and three quarters of its length: each is playing with its frames going on, the face moves in each of the 170 rows with words (4 are wordless), and two ticks inside one face step show the same face; no page error
- Evidence, not a verdict: the face viewer plays any line of Vince, smooth: every row the viewer lists for him (174; the index of the faces holds 174) set and shown at a quarter, a half and three quarters of its length: each is playing with its frames going on, the face moves in each of the 170 rows with words (4 are wordless), and the row goes on from one tick to the next; no page error
- Evidence, not a verdict: the face viewer plays any line of Donnie, stepped: every row the viewer lists for him (189; the index of the faces holds 189) set and shown at a quarter, a half and three quarters of its length: each is playing with its frames going on, the face moves in each of the 179 rows with words (10 are wordless), and two ticks inside one face step show the same face; no page error
- Evidence, not a verdict: the face viewer plays any line of Donnie, smooth: every row the viewer lists for him (189; the index of the faces holds 189) set and shown at a quarter, a half and three quarters of its length: each is playing with its frames going on, the face moves in each of the 179 rows with words (10 are wordless), and the row goes on from one tick to the next; no page error
- Evidence, not a verdict: a real press on "Play with sound" plays a row of each man to its end: Sal D3.04 (1.01 s): seen playing at 5 frames from 7 to 61, then "none"; its sound was started; Vince A6.50 (1 s): seen playing at 4 frames from 6 to 50, then "over"; its sound was started; Donnie D1.09 (1 s): seen playing at 4 frames from 6 to 42, then "over"; its sound was started. Whether a sound is heard is not measured
- Evidence, not a verdict: the viewer's own "Stepped" box switches between stepped and smooth: for Sal, Vince, Donnie: opened stepped, a real click on the box and the readout says smooth, another and it says stepped; a still of each way
- Evidence, not a verdict: tools/modepass.mjs, commit 5089fcb7; this tree at b7cf893f9, its dist as `npm run -s build` left it (Dec 15, 2026, 1:42 PM MT) and served from this machine: not the live address; stills out/work/qa68f/modepass/probe.end.png, out/work/qa68f/modepass/face.sal.stepped.png, out/work/qa68f/modepass/face.sal.smooth.png, out/work/qa68f/modepass/face.vince.stepped.png, out/work/qa68f/modepass/face.vince.smooth.png, out/work/qa68f/modepass/face.donnie.stepped.png, out/work/qa68f/modepass/face.donnie.smooth.png; not run at the live address; the record is kept at tools/lib/gate-runs/68f01c26/modepass/modepass.json, its stills beside it
- Evidence, not a verdict: the record was made on commit b7cf893f9, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address

## 20. Loading: NOT MEASURED

- Test, bears on the row: `tests/page.defer-load.test.ts`: 10 passed, 0 failed
- Test, bears on the row: `tests/livesound.loader.test.ts`: 23 passed, 0 failed
- Test, bears on the row: `tests/talk.startreading.test.ts`: 11 passed, 0 failed
- Evidence, not a verdict: the network was slowed, in a real browser: asked of the browser: 1600 kbit/s down, 750 kbit/s up, 150 ms of delay, the service worker passed by, nothing kept from before; measured: packs/audio-5.97409e0f.bin (7.6 MB) took 42.9 s, 1418 kbit/s; "Sit down" could be pressed 359.5 s after the page was asked for; the last file the page took arrived 85.7 s after the press
- Evidence, not a verdict: No line is called before its sound and face are loaded: 26 lines started in 18000 ticks stepped at the game's own pace after a real click on "Sit down" (seed 1987); 24 of them while files were still arriving; none is marked not loaded by the page, and each one's voice file and face file had wholly arrived before the tick it started
- Evidence, not a verdict: no man is seen frozen while something loads: NOT MEASURED, files were arriving over ticks 0 to 5127 of 18000; every tick asked for was stepped: yes; Donnie's state changed 57 times while files arrived (longest stretch without a change 288 ticks) and 143 times after (longest 152); Vince's state changed 43 times while files arrived (longest stretch without a change 300 ticks) and 92 times after (longest 228); Sal's state changed 53 times while files arrived (longest stretch without a change 348 ticks) and 99 times after (longest 300); the page drew 32 pictures in that time (longest wait between two 8397 ms, a measure of this machine's drawing). Whether a man is SEEN frozen is for an eye: stil…
- Evidence, not a verdict: tools/slownet.mjs, commit 5089fcb7; this tree at 456927045, its dist as `npm run -s build` left it (Dec 15, 2026, 1:14 PM MT) and served from this machine: not the live address; stills out/work/qa68f/slownet/slow.loading.1.png, out/work/qa68f/slownet/slow.loading.2.png; not run at the live address; the record is kept at tools/lib/gate-runs/68f01c26/slownet/slownet.json, its stills beside it
- Evidence, not a verdict: the record was made on commit 456927045, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address
- Not measured: no man is seen frozen while something loads (not measured by tools/slownet.mjs)

## 21. Comfort: NOT MEASURED

- Gate, NOT MEASURED: the game in a real headset: nobody in the build has a headset; an emulator is not a headset (UNKNOWN)
- Not measured: not measured at the live address
- Not measured: frame runs of the fireball, the flare and the lamp
- Not measured: a check that nothing moves the player or the horizon

## 22. Words: NOT MEASURED

- Test, bears on the row: `tests/ui.words3d.test.ts`: 8 passed, 0 failed
- Test, bears on the row: `tests/ui.lettering.test.ts`: 20 passed, 0 failed
- Evidence, not a verdict: `node tools/nightsheet.mjs`: 34 frames of a whole night, seed 1987, on 3 sheets; by the game's own state a drawn caption in 14 frames, the help with the name of the hand in 1, the house card in 1; 0 page errors; made on commit 53c67ccb9, whose src, public, config and script are the same as this commit's
- Evidence, not a verdict: `node tools/reading.mjs`: 4 frames from the seat at the rough tier, 25 pixels to a degree in the middle (the help card on the watch; the name of the hand, under the player's cards; a caption (line B1.13, Sal); the house card in the left hand, open on "Buy it again")
- Not measured: not measured at the live address
- Not measured: the sheet of frames is made (out/work/qa68f/nightsheet/night.s1987.sheet01.png, out/work/qa68f/nightsheet/night.s1987.sheet02.png, out/work/qa68f/nightsheet/night.s1987.sheet03.png) but nobody has read it by eye
- Not measured: the reading test's frames are made (4) but no fresh reviewer has written down what each says (kit/07, R8)
