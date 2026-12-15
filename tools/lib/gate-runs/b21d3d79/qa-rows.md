# QA rows, commit f61510ca

The 22 rows of "The product" in `kit/09-QA-GAUNTLET.md`, as measured by `node tools/lib/qa-rows.mjs --gate tools/lib/gate-runs/b21d3d79/phase8.txt` on Dec 15, 2026, 11:20 AM MT (983 s of tests). The build is not frozen: this is a reading of one commit, not the gauntlet's pass.

**0 PASS, 1 FAIL, 21 NOT MEASURED of 22.** NOT MEASURED counts as not passed. Nothing here was run at the live address, in a real headset, by eye or by ear. A test file "bears on" a row: its green does not prove the row.

## 1. Open the live address signed out, in a fresh browser: NOT MEASURED

- Gate, NOT MEASURED: the game opens from the deployed address signed out: `node tools/signedout.mjs` exit 2: the host's bot check stopped this machine's headless browser (HTTP 403, page title "Just a moment..."). What a visitor is served is not measured from this machine
- Gate, PASS: `hostcheck --strict`: the shipped site fits `budgets.site`, the headset permission, the sound that ships: run with --strict (public/audio/manifest.json is in the tree); pass, a clean build, commit 868d0eb8a; 14 lines.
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

- Gate, PASS: one visitor pass in a desktop browser with mouse hands: `node tools/visitor.mjs` exit 0; sat down by a real click, one whole hand by mouse hands (ante, check, keep all five, call, show; ticks 8 to 9848; 800 dollars before and after), the help opened on the watch, the table left (left); no move key, no page error. A build of this commit served from this machine, in a headless desktop browser that draws in software: n…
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

## 13. Captions: NOT MEASURED

- Test, bears on the row: `tests/ui.captions.clear.test.ts`: 1 passed, 0 failed
- Test, bears on the row: `tests/engine.captions.test.ts`: 1 passed, 0 failed
- Test, bears on the row: `tests/ui.lettering.test.ts`: 20 passed, 0 failed
- Test, bears on the row: `tests/ui.caption-first-place.test.ts`: 2 passed, 0 failed
- Not measured: not measured at the live address
- Not measured: the caption measure over a whole scripted night
- Not measured: the reading test's answers (kit/07, R8): no frames of this commit were given

## 14. The headset emulator: NOT MEASURED

- Gate, PASS: one visitor pass in the headset emulator: a hand played to its end (an emulator, not a headset): emulator, not a headset (Meta Quest 3). node tools/emulator/hands-play.mjs exit 0; 6 of 6 hands reached their end by emulated tracked hands (seed 2 at tick 5048, seed 4 at tick 4758, seed 5 at tick 6209, seed 7 at tick 7670, seed 3 at tick 8135, seed 8 at tick 4404); commit 868d0eb8a.
- Test, bears on the row: `tests/emulator.hands.test.ts`: 6 passed, 0 failed
- Test, bears on the row: `tests/engine.headset.test.ts`: 8 passed, 0 failed
- Test, bears on the row: `tests/hands.xr-switch.test.ts`: 5 passed, 0 failed
- Evidence, not a verdict: a whole hand with controllers in the emulator (Meta Quest 3; an emulator, not a headset): 6 of 6 hands reached their end (seed 2 at tick 5048, seed 4 at tick 4758, seed 5 at tick 6209, seed 7 at tick 7670, seed 3 at tick 8135, seed 8 at tick 4403); tools/emulator/hands-play.mjs --input controller, commit f61510ca
- Evidence, not a verdict: in the emulator, on the game's own page: "Sit down" starts an immersive session (tracked-hand input): a real click on "Sit down"; the page asked for "immersive-vr" (local-floor) and presents it; the page shows "seated"
- Evidence, not a verdict: in the emulator, on the game's own page: the table sits `seat.eyeAboveTableM` below the eyes (tracked-hand input): the felt is 0.46000 m below the emulated eyes (set 1.55 m up, turned 30 degrees); seat.eyeAboveTableM is 0.46; off by 0.0000 mm
- Evidence, not a verdict: in the emulator, on the game's own page: "Sit down" starts an immersive session (controllers): a real click on "Sit down"; the page asked for "immersive-vr" (local-floor) and presents it; the page shows "seated"
- Evidence, not a verdict: in the emulator, on the game's own page: the table sits `seat.eyeAboveTableM` below the eyes (controllers): the felt is 0.46000 m below the emulated eyes (set 1.55 m up, turned 30 degrees); seat.eyeAboveTableM is 0.46; off by 0.0000 mm
- Evidence, not a verdict: 2 stills of the sessions (out/work/emulator-seat/seat.hand.seated.jpg, out/work/emulator-seat/seat.controller.seated.jpg); nobody has read them by eye; tools/emulator/seat.mjs, commit f61510ca
- Evidence, not a verdict: the emulator's records were made on commit 8c853a2d7 and 337004f2b, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address

## 15. The page permission for a headset: NOT MEASURED

- Gate, PASS: `hostcheck --strict`: the shipped site fits `budgets.site`, the headset permission, the sound that ships: run with --strict (public/audio/manifest.json is in the tree); pass, a clean build, commit 868d0eb8a; 14 lines.
- Not measured: not measured at the live address
- Not measured: `host.xrCheck` read at the address given for headsets (the hostcheck record is of the build served as its own page from this machine)

## 16. A phone-width window; a browser without WebGL: NOT MEASURED

- Test, bears on the row: `tests/page.test.ts`: 19 passed, 0 failed
- Test, bears on the row: `tests/page.contextlost.test.ts`: 3 passed, 0 failed
- Evidence, not a verdict: the window is a phone-width window: the window is 390 px wide; the page calls 820 px and under a phone's
- Evidence, not a verdict: the picture of the room and one sentence (a phone-width window): the picture is shown, and the one sentence under it: "VR Poker is played in a VR headset or at a desktop computer with a mouse and keyboard."
- Evidence, not a verdict: nothing that looks playable (a phone-width window): no button, link or field is shown, and the game's canvas is not shown
- Evidence, not a verdict: no error on screen (a phone-width window): no word of an error in what the page shows, and no error thrown in the page; 0 console lines of the kind "error"
- Evidence, not a verdict: a still (a phone-width window): out/work/pagestills/page.phone.png, 390x844; nobody has read it by eye
- Evidence, not a verdict: the window is a browser without WebGL: the browser was started with --disable-3d-apis; in a blank page a canvas gives no context for "webgl2", "webgl" or "experimental-webgl"
- Evidence, not a verdict: the picture of the room and one sentence (a browser without WebGL): the picture is shown, and the one sentence under it: "This browser cannot draw the game, so try a current Chrome or Edge at a desktop, or the browser of a Meta Quest headset."
- Evidence, not a verdict: nothing that looks playable (a browser without WebGL): no button, link or field is shown, and the game's canvas is not shown
- Evidence, not a verdict: no error on screen (a browser without WebGL): no word of an error in what the page shows, and no error thrown in the page; 1 console lines of the kind "error" (not on screen: error: VR Poker: This browser cannot draw the game: WebGL2 is not available.)
- Evidence, not a verdict: a still (a browser without WebGL): out/work/pagestills/page.noWebgl.png, 1280x720; nobody has read it by eye
- Evidence, not a verdict: tools/pagestills.mjs, commit f61510ca; this tree at 337004f2b, built by `npm run -s build` in 32.6 s and served from this machine: not the live address; stills out/work/pagestills/page.phone.png, out/work/pagestills/page.noWebgl.png; not run at the live address; the record is kept at tools/lib/gate-runs/b21d3d79/pagestills/pagestills.json, its stills beside it
- Evidence, not a verdict: the record was made on commit 337004f2b, whose src, public, config and script are the same as this commit's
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
- Evidence, not a verdict: tools/keyboardpass.mjs, commit f61510ca; this tree at 337004f2b, its dist as `npm run -s build` left it (Dec 15, 2026, 10:44 AM MT) and served from this machine: not the live address; stills out/work/keyboardpass/keyboard.first.png, out/work/keyboardpass/keyboard.how-to.png, out/work/keyboardpass/keyboard.credits-box.png, out/work/keyboardpass/keyboard.seated.png, out/work/keyboardpass/keyboard.help.png, out/work/keyboardpass/keyboard.left.png; not run at the live address; the record is kept at tools/lib/gate-runs/b21d3d79/keyboardpass/keyboardpass.json, its stills beside it
- Evidence, not a verdict: the record was made on commit 337004f2b, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address

## 18. The review menu: NOT MEASURED

- Gate, PASS: `README.md` lists every review parameter with one example: all 9 review parameters have an example: tier, seed, preset, cards, line, gag, captions, stats, view
- Gate, PASS: `FILMING.md` exists and every event it names plays from an address: 35 of 35 addresses of FILMING.md play: each read by the page's own reader and started by the game's own start, stepped by ticks with no browser (tools/lib/gate-plays.ts); among them a line, a gag, a hand of chosen cards, a thing bought and a thing used
- Test, bears on the row: `tests/engine.test.ts`: 23 passed, 0 failed
- Evidence, not a verdict: `tier` works with the example in `README.md` (`?tier=film`): info().tier is "film", the scene built at "film"; no note of a repair, no page error
- Evidence, not a verdict: `seed` works with the example in `README.md` (`?seed=1987`): info().seed is 1987; no note of a repair, no page error
- Evidence, not a verdict: `preset` works with the example in `README.md` (`?preset=hand.whole`): info().preset is "hand.whole"; no note of a repair, no page error
- Evidence, not a verdict: `cards` works with the example in `README.md` (`?cards=As,Kd,10h,9c,2s`): after a real click on "Sit down" the player was dealt 10h 13d 14s 2s 9c by tick 4393; no note of a repair, no page error
- Evidence, not a verdict: `line` works with the example in `README.md` (`?line=A1.01`): after a real click on "Sit down" world.talk.started holds A1.01 from tick 0; no note of a repair, no page error
- Evidence, not a verdict: `gag` works with the example in `README.md` (`?gag=buy.flare`): after a real click on "Sit down" and 60 ticks world.shop holds flare (ordered, served or bought); no note of a repair, no page error
- Evidence, not a verdict: `captions` works with the example in `README.md` (`?captions=0`): info().captions is false; no note of a repair, no page error
- Evidence, not a verdict: `stats` works with the example in `README.md` (`?stats=1`): the page's meter is shown and says "47.7 ms a frame, worst 450.0 ms, 21.0 frames a second, tier rough" (not shown without it); after a real click on "Sit down" the note under the picture is shown and says "tick 0, seed 4227027007, 81 draws, 179144 triangles, 1 samples"; no note of a repair, no page error
- Evidence, not a verdict: `view` works with the example in `README.md` (`?view=standins`): info().diagnostic is "standins"; no note of a repair, no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?tier=ruogh`): the console (a warning) says "VR Poker: tier=ruogh is not usable; using rough." and the page uses rough; no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?seed=abc`): the console (a warning) says "VR Poker: seed=abc is not usable; using 1987." and the page uses 1987; no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?preset=hand.whol`): the console (a warning) says "VR Poker: preset=hand.whol is not usable; using hand.whole." and the page uses hand.whole; no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?view=standin`): the console (a warning) says "VR Poker: view=standin is not usable; using standins." and the page uses standins; no page error
- Evidence, not a verdict: a bad value is repaired with a console note (`?captions=maybe`): the console (a warning) says "VR Poker: captions=maybe is not usable; using 1." and the page uses 1; no page error
- Evidence, not a verdict: tools/reviewmenu.mjs, commit f61510ca; this tree at 678f14db7, built by `npm run -s build` in 22.5 s and served from this machine: not the live address; stills out/work/reviewmenu/review.stats.png, out/work/reviewmenu/review.stats.seated.png; not run at the live address; the record is kept at tools/lib/gate-runs/b21d3d79/reviewmenu/reviewmenu.json, its stills beside it
- Evidence, not a verdict: the record was made on commit 678f14db7, whose src, public, config and script are the same as this commit's
- Not measured: not measured at the live address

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
- Not measured: not measured at the live address
- Not measured: a sheet of frames from a whole night
- Not measured: the reading test's answers (kit/07, R8): no frames of this commit were given
