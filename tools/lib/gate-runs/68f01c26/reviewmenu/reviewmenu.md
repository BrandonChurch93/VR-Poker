# The review menu, commit 53c67ccb9

`node tools/reviewmenu.mjs` on Dec 15, 2026, 12:34 PM MT; this tree at 53c67ccb9, its dist as `npm run -s build` left it (Dec 15, 2026, 12:18 PM MT) and served from this machine: not the live address. The parameters are the kit's (tier, seed, preset, cards, line, gag, captions, stats, view); each example is README.md's own, opened as written.

- PASS: `tier` works with the example in `README.md` (`?tier=film`): info().tier is "film", the scene built at "film"; no note of a repair, no page error
- PASS: `seed` works with the example in `README.md` (`?seed=1987`): info().seed is 1987; no note of a repair, no page error
- PASS: `preset` works with the example in `README.md` (`?preset=hand.whole`): info().preset is "hand.whole"; no note of a repair, no page error
- PASS: `cards` works with the example in `README.md` (`?cards=As,Kd,10h,9c,2s`): after a real click on "Sit down" the player was dealt 10h 13d 14s 2s 9c by tick 4448; no note of a repair, no page error
- PASS: `line` works with the example in `README.md` (`?line=A1.01`): after a real click on "Sit down" world.talk.started holds A1.01 from tick 0; no note of a repair, no page error
- PASS: `gag` works with the example in `README.md` (`?gag=buy.flare`): after a real click on "Sit down" and 60 ticks world.shop holds flare (ordered, served or bought); no note of a repair, no page error
- PASS: `captions` works with the example in `README.md` (`?captions=0`): info().captions is false; no note of a repair, no page error
- PASS: `stats` works with the example in `README.md` (`?stats=1`): the page's meter is shown and says "60.9 ms a frame, worst 400.0 ms, 16.4 frames a second, tier rough" (not shown without it); after a real click on "Sit down" the note under the picture is shown and says "tick 0, seed 3366417957, 81 draws, 179144 triangles, 1 samples"; no note of a repair, no page error
- PASS: `view` works with the example in `README.md` (`?view=standins`): info().diagnostic is "standins"; no note of a repair, no page error
- PASS: a bad value is repaired with a console note (`?tier=ruogh`): the console (a warning) says "VR Poker: tier=ruogh is not usable; using rough." and the page uses rough; no page error
- PASS: a bad value is repaired with a console note (`?seed=abc`): the console (a warning) says "VR Poker: seed=abc is not usable; using 1987." and the page uses 1987; no page error
- PASS: a bad value is repaired with a console note (`?preset=hand.whol`): the console (a warning) says "VR Poker: preset=hand.whol is not usable; using hand.whole." and the page uses hand.whole; no page error
- PASS: a bad value is repaired with a console note (`?view=standin`): the console (a warning) says "VR Poker: view=standin is not usable; using standins." and the page uses standins; no page error
- PASS: a bad value is repaired with a console note (`?captions=maybe`): the console (a warning) says "VR Poker: captions=maybe is not usable; using 1." and the page uses 1; no page error

**Review menu: PASS, 14 lines.**
