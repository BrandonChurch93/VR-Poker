# Hands, pass 30

## one_watch/: how many watches the page draws with the watch raised (B561 2)

Made by `node pipeline/look/bench/hands_tools/watch_count.mjs --out pipeline/look/bench/hands_pass30/one_watch`
at commit `0cc14f847ee7613cdce2bbc2cebfc12e0b25a4ca` (the hands' branch with the join's tip `77d4949b` merged in), rough tier.
The built page in live play, mouse hands, the key W; the page draws the frame; nothing is hidden or moved.
After the frame the scene is read as it stands. All numbers MEASURED, in the left wrist's frame, mm
(y out of the back of the hand, +z up the arm, -z toward the fingers).

| Watch | Drawn by | The dial's or the cloud's middle, mm | From the wrist's bone |
|---|---|---|---|
| The hands' file's (`left_watch_dial`, and the case and strap inside `left_hand`) | `src/hands/built.ts` | 4.8, 20.4, 14.8 | 14.8 mm up the arm, 20.4 mm off the axis |
| The words' (`ui.words.rough.lit`, 533 vertices within 40 mm of its own place) | `src/ui/words3d.ts`, `src/ui/roughbatch.ts` | -2.0, 22.2, -10.5 (its own place by `WATCH_LOCAL_POS`: -2, 25, -8) | 8 mm toward the fingers, 25 mm off the axis |

- Watches drawn: 2. Nothing else in the scene is named a watch.
- The two stand 24.2 mm apart (dial's middle to the words' own place). The words' watch does not follow the hands' file: its place is a number of its own.
- A trial with the left hand's file of `d1ef1630` (never a proof): the hands' dial at 1.3, 21.9, 5.1; two watches then too, 13.8 mm apart.
- `watch_raised_eyes_rough.png`: the player's own view, 1360 x 765. `watch_raised_x3_rough.png`: the same eye, a field of 20 degrees aimed at the wrist.
