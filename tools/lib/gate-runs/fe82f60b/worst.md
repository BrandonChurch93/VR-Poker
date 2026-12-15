# The five worst FAIL lines of each gate, joined top fe82f60b

Gates 3 to 8 run once at 478e2201 (fe82f60b merged into agent/gates-finish-upper), `npm run -s gate -- --phase N`, phases 7 and 8 with `--no-tests`. Every line below is copied whole from the gate's printed output in this folder. Which five are the worst is the gates builder's own choice (STATED); the files hold every line.

One FAIL line of phases 7 and 8 is the gates builder's own fault and is not among the five: "tests: the typecheck" (tests/tools.qarows.test.ts, commit 43d0a7f26). It is mended in the commit that adds this file: `npx tsc --noEmit` exit 0 (MEASURED). With it mended phase 7 would count 19 FAIL and phase 8 24 FAIL (STATED: the gates were not run again).

## Phase 3

`phase 3 exit 1 seconds 224`. Last line: "Phase 3 gate: FAIL, 14 of 21 lines not passed: 8 FAIL, 6 NOT MEASURED." FAIL lines: 8.

- FAIL  comparison images committed: one for each of Sal's approved pictures: 0 of 4 keys have a committed comparison image; none for P1, F1, L, V1
- FAIL  "Look lock" written: the section says so itself: Begun Dec 2, 2026, 4:06 AM MT. Not yet written: the settings, what worked and its cost, the mouth route, the step rates, and the recipes for clay, cloth, hair, eyes, the lamp's light and the smoke.
- FAIL  score and faults in kit/FAULTS.md, for Sal: kit/FAULTS.md, "## sal", holds no score (it says "none")
- FAIL  faces, section 9: every action of section 4 exists for Sal: 20 of 90 action parts of Sal pass the parts check (node tools/parts.mjs --unit sal)
- FAIL  Review stop 1: Sal beside his sheet (export.files.lookSampleStill): no tracked file is named "VR Poker - Sal Beside His Sheet <NN> - <Resolution>" (export.files.lookSampleStill)

## Phase 4

`phase 4 exit 1 seconds 299`. Last line: "Phase 4 gate: FAIL, 25 of 42 lines not passed: 13 FAIL, 12 NOT MEASURED." FAIL lines: 13.

- FAIL  the parts check, unit donnie: built with no stand-in left: `node tools/parts.mjs --unit donnie --standins <the seat's standins view>` exit 1. Parts, donnie: FAIL, 200 of 274 parts pass. Record: out/work/gate/phase4.parts.donnie.json standins view: 376311 of 921600 pixels flagged (40.83 in a hundred)
- FAIL  the parts check, unit vince: built with no stand-in left: `node tools/parts.mjs --unit vince --standins <the seat's standins view>` exit 1. Parts, vince: FAIL, 175 of 263 parts pass. Record: out/work/gate/phase4.parts.vince.json standins view: 376311 of 921600 pixels flagged (40.83 in a hundred)
- FAIL  a comparison image for every key in `keys`: 0 of 14 keys have a committed comparison image; none for P1, P2, P3, F1, F2, F3, L, V1, V2, V3, T, H3, H4, H5
- FAIL  faces, section 9: every action of section 4 exists for Vince: 9 of 82 action parts of Vince pass the parts check (node tools/parts.mjs --unit vince)
- FAIL  the every-tick hand check, core grip "single card": held in the grip "pinch", not in its core grip "single card" (a generic grip: the named fallback, an open item); a finger 9.8 mm deep in the thing (hands.checks.skinDeepMm 4)

## Phase 5

`phase 5 exit 1 seconds 6`. Last line: "Phase 5 gate: FAIL, 6 of 26 lines not passed: 5 FAIL, 1 NOT MEASURED." FAIL lines: 5.

- FAIL  section 6, recorded for each: Blind description by a tool on the record (sounds-heard.json): 207 of 300; not recorded or not passed: fan.tick.take1.remake.wav, table.fingertap.take1.wav, cigar.ash.piece1.note.wav, cigar.ash.piece2.note.remake.wav, cigar.ash.piece3.note.wav, peanut.ashtray.piece1.note.remake.wav, watch.button.piece…
- FAIL  section 6, recorded for each: Voice: the speech-to-text check on the record (words-heard.json): 634 of 635; not recorded or not passed: A11.01
- FAIL  Review stop 2: a sound sampler for each group of the game's own sounds (every group but `shop`; export.files.soundSampler): 0 of 7 groups have a tracked sampler; none for beds, cards, drinks, fire, small, room, hands
- FAIL  Review stop 2: the radio sampler (export.files.radioSampler): no tracked file is named "VR Poker - Sound Sampler <NN> - The Radio - <Resolution>" (export.files.radioSampler)
- FAIL  Review stop 2: the nine files of test talking (the eight pieces, and one as it sounds in the room): 0 tracked files by export.files.reviewTalk (8 asked), 0 by export.files.reviewTalkInRoom (1 asked)

## Phase 6

`phase 6 exit 1 seconds 69`. Last line: "Phase 6 gate: FAIL, 5 of 14 lines not passed: 4 FAIL, 1 NOT MEASURED." FAIL lines: 4.

- FAIL  the parts check, unit shop: built with no stand-in left: `node tools/parts.mjs --unit shop --standins <the seat's standins view>` exit 1. Parts, shop: FAIL, 34 of 38 parts pass. Record: out/work/gate/phase6.parts.shop.json standins view: 376311 of 921600 pixels flagged (40.83 in a hundred)
- FAIL  the every-tick hand check, core grip "house card": held in the grip "pinch", not in its core grip "house card" (a generic grip: the named fallback, an open item); a finger 5.6 mm deep in the thing (hands.checks.skinDeepMm 4)
- FAIL  the every-tick hand check, core grip "cigar": held in the grip "pinch", not in its core grip "cigar" (a generic grip: the named fallback, an open item)
- FAIL  the unit's judged views captured (export.files.unitStill, the buy menu shown alone): no tracked file is named "VR Poker - <Unit> Beside Its Picture <NN> - <Resolution>" (export.files.unitStill)

## Phase 7

`phase 7 exit 1 seconds 767`. Last line: "Phase 7 gate: FAIL, 27 of 43 lines not passed: 20 FAIL, 7 NOT MEASURED." FAIL lines: 20.

- FAIL  the parts check: every part built, no stand-in path left: tools/parts.mjs exit 1; 1472 of 1838 parts pass; 27 stand-in flags left in src; units still waiting on merges/built state: sal (310/398), vince (175/263), donnie (200/274), table (29/30), hands (17/27), shop (34/38), sound (683/784)
- FAIL  the parts check: no flagged pixel in the standins view from the seat: 376311 of 921600 pixels flagged (40.83 in a hundred)
- FAIL  the scripted whole night plays to its end in `capture`: no stuck turn, no line twice against the rules of the script, exactly 52 cards throughout: the list read; seed 1987: ended (left) after 23 hands, 122309 ticks, 52 cards on 122309 ticks, 1 of 654 lines twice against the script: the once line D2.r04 twice in the night at tick 33686
- FAIL  the parts check: the page names no stand-in in a night drawn from the seat: the page names 1 stand-in (preset night.first, seed 1987, frame 33): table.thing.banded-stack
- FAIL  Review stop 3: a preview video of one whole hand (export.files.previewWholeHand): no tracked file is named "VR Poker - Preview <NN> - One Whole Hand - <Resolution>" (export.files.previewWholeHand)

## Phase 8

`phase 8 exit 1 seconds 900`. Last line: "Phase 8 gate: FAIL, 34 of 52 lines not passed: 25 FAIL, 9 NOT MEASURED." FAIL lines: 25.

- FAIL  the parts check: every part built, no stand-in path left: tools/parts.mjs exit 1; 1472 of 1838 parts pass; 27 stand-in flags left in src; units still waiting on merges/built state: sal (310/398), vince (175/263), donnie (200/274), table (29/30), hands (17/27), shop (34/38), sound (683/784)
- FAIL  `parts/PARTS.json`: every part `built` or `fallback`: 366 of 1838 parts are neither built nor fallback: sal.material.clay, sal.material.cloth, sal.material.hair, sal.material.eyes, sal.light.lamp-light, sal.light.neon-light…
- FAIL  the scripted whole night plays to its end in `capture`, 3 seeds: no stuck turn, no line twice against the rules of the script, exactly 52 cards throughout: the list read; seed 1987: ended (left) after 23 hands, 122309 ticks, 52 cards on 122309 ticks, 1 of 654 lines twice against the script: the once line D2.r04 twice in the night at tick 33686; seed 1988: ended (left) after 16 hands, 93660 ticks, 52 cards on 93660 ticks, 3 of 500 lines twice against the script: the once line D2.r04 twice in the night at tick 50452, the once line D2.r04 twice in the night at tick 54688; seed 1989: ended (l…
- FAIL  each unit's final number and state from the frozen build: "Final scores" in kit/PROGRESS.md has no number and state (clear, parked or Accepted by Brandon) for sal, room, table, hands, vince, donnie, shop (the section says "none")
- FAIL  gauntlet evidence: a result for every row of kit/09-QA-GAUNTLET.md: "QA results" in kit/PROGRESS.md holds nothing (it says "none"): 0 of 22 rows of kit/09-QA-GAUNTLET.md have evidence
