# One seated mouse purchase in four game frames

The release and return to poker are clear. The right sleeve hides much of the first grip and obscures the can and nozzle during the spray. The spray is confirmed in the game state, not clearly visible in the image. These are the player's unaltered eyes; no alternate angle, postprocessing or camera shift was used to reveal the object.

## What is visible

| Still | Input tick / world counter | Evidence |
|---|---:|---|
| [Grip](grip.png) | 5353 / 5354 | E still down. Green body and red band visible beside the sleeve. The hand and top of the can are obscured. Right grip blend 1. |
| [Felt](felt.png) | 5594 / 5595 | Can upright beside the glass, right hand away from it. Asleep on felt, no holder, blend 0. |
| [Spray](spray.png) | 5953 / 5954 | After recovery, T down 5943 and up 5950. The blue cuff covers the projected can center at normalized (0.328, −0.805), about (850, 650) in pixels from top left. No distinct mist plume is readable. Four mist pieces requested by usePieces; not a count of visible particles. |
| [Poker](poker.png) | 6839 / 6840 | Cards and Donnie's “Check.” caption; the player's turn immediately before X. The sleeve still obscures the can. |

## Receipts

[record.log](record.log), lines 14–32: four fingertip hits including Buy, two stacks spent, one order bought.1. Lines 34–59: E, button input, first grip, release, re-grip and spray.burst from thing:bought.1 at 5943. Lines 60–71: A at 6000, X at 6840, first hand ends 10248, second player ante 10530, still one purchase. The four frame rows include the eye pose, projected center, held state and SHA256 of the nine-state excerpts. The table's on field can persist in hand; use where and held for custody.

Recorded once from 955273a9832406cf65a41f410c07c4dd4d153f99 with the successful controls of [B16822](https://github.com/BrandonChurch93/VR-Poker/blob/4c6d66f3e1196ac88f9c43301a020c17b0ea4eff/tests/B16822/lean.log). All 62 SEAT lines excluding the four new frame rows match byte for byte (LF, SHA256 395d62d8dea6c4f58c753044d46d7ad81d9d3b78a11bcbdfff5643c0203e54e1). The opt-in recorder captures only the nine states ending at each fixed tick, including previous wrists for the hands' draw.

[draw.log](draw.log) contains the command, draw reports and PNG hashes. One offline software render process, game eyes and HUD, rough tier 1280×720. All three shipped men drew without fallback. The sparse checkout has no parts register and reported 152 missing face requests and 12 missing audio requests. The only active spoken line in the four frames, A6.08, was present. Historical G4.01 and G4.02 lineAtStart entries on idle characters had no staged performance files. These pictures are not a live performance, DOM input or speaker playback test. No product edits.
