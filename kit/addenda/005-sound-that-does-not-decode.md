# 005 · A browser that cannot decode the game's sound

Project: VR Poker. Addendum 005, Dec 2, 2026, by the manager, who planned this kit.

This file is the manager's call M11 (Dec 2, 2026, sent to the build chat with this file; the build's log gives the time). It adds one case to two lists of the kit: the states of a start in `kit/02-SUBJECT.md` ("No WebGL, or a failed start: the picture of the room and one sentence.") and the things startup fails loudly on in `kit/05-ARCHITECTURE.md`. The Builder's choice of the format the game loads, B12, stands as it is. Everything else in the kit stands.

## 1. What Brandon said

Nothing about sound formats, or about a browser that cannot play one. This call is the manager's, and he can reverse it.

## 2. The rule

- The game never runs without its sound because the browser cannot decode the files, unless the page says so.
- At the start, before the first sound is needed, the game decodes one short shipped file in the format it loads.
- If that file decodes, the game starts as it does now.
- If it does not, the build takes one of two roads. It picks the road once and records it in `audio/FORMAT.json`.
- Road A: the second-choice set of B12 ships beside the first and is loaded in its place. Both sets together fit `budgets.site`, and each loop is proven on both files that ship (`kit/12-SOUND.md`, section 4). If the second set does not decode either, road B is taken.
- Road B: it is a failed start by `kit/02-SUBJECT.md`: the picture of the room and one sentence. The sentence says that this browser cannot play the game's sound and names the browsers of `kit/05-ARCHITECTURE.md` that the game is made for.
- Which road is the Builder's choice, by what it costs to build and to ship.

## 3. Why

- STATED by the build in `audio/FORMAT.json` (Dec 2, 2026): the chosen format was measured in Chrome for Testing 159, and whether the Meta Quest browser and Safari decode it is UNKNOWN. The Meta Quest browser cannot be measured before Brandon opens the page in his headset.
- Without this rule, a browser that cannot decode the files could show the room with no sound and no word about it. That would read as a fault of the game.
- With it, the first visit in the headset shows which it is: the game with its sound, or that sentence.
- The kit already has the state for it (`kit/02-SUBJECT.md`): "No WebGL, or a failed start: the picture of the room and one sentence."

## 4. What the build does with it

- Nothing now. It is no part of the Phase 0 gate, and B12 is not opened again.
- It is built with the loader of the game's sound, in the phase that builds that loader.
- One test: with the decode made to fail, the page takes the road the build picked, and no game runs without sound.
- Row 16 of `kit/09-QA-GAUNTLET.md` (a browser without WebGL) gets this case beside it, checked in the same way.
