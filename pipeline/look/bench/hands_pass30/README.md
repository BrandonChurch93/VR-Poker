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

## one_watch_after/: the same count after the hands' own case and face are held back (B561 3, B569)

Made by `node pipeline/look/bench/hands_tools/watch_count.mjs --out pipeline/look/bench/hands_pass30/one_watch_after`
at commit `38c28c95dd9a1099e857dedc6434d79ab7c482ba`, rough tier, the same play and key. All numbers MEASURED.

- Watches drawn: 1, by the words (`ui.words.rough.lit`, middle -2.0, 22.2, -10.5 mm in the wrist's frame). The hands'
  face (`left_watch_dial`) is in the scene and not shown; the hands' case draws 0 triangles (`left_hand`, case: none).
- Straps drawn: 2. The hands' strap (105 vertices of `left_hand`, wrapped round the arm, its outer face's middle at the
  seat: 4.8, 18.5, 14.6 mm in the wrist's frame with the watch raised) and the words' own flat strap under its case.
- The one watch is not yet in the one place: the words' own place (-2, 25, -8 mm) stands 24.2 mm from the hands' face at the seat
  (4.8, 20.4, 14.8 mm) until the words' builder reads `watchSeat()` from `src/hands`.
- The film tier's count: see `one_watch_film/` below.
- The record's `agent` field of `one_watch/` reads "lead" because `VRPOKER_AGENT` was not set in that shell; it was made
  by the hands' builder.

## one_watch_film/: the same count on the film tier (B575 2a)

Made by `node pipeline/look/bench/hands_tools/watch_count.mjs --tier film --out pipeline/look/bench/hands_pass30/one_watch_film`
at the merge `395922035664b5c5455c7cc81a9ec996842054e4` (it carries the one-watch code `38c28c95`), the same play and key,
1360 x 765, about 27 minutes for the two frames. All numbers MEASURED unless marked.

- Watches drawn: 1, by the words (`ui.watch`, 1,820 vertices, its group at -2, 25, -8 mm in the wrist's frame, its middle
  at -2.0, 22.3, -10.3 mm). The hands' `left_watch_case` and `left_watch_dial` are in the scene and not shown.
- Straps drawn: 2. The hands' `left_watch_strap` is shown (185 vertices); the words' watch draws a strap of its own under
  its case (SEEN in `watch_raised_x3_film.png`; its mesh spans 79.4 mm across the wrist where a case with lugs spans 41.6).
- The words' group stands 24.5 mm from the hands' face at the seat (4.8, 20.4, 14.8 mm): the same fault as on the rough
  tier, until the words' builder reads `watchSeat()`.
- `watch_raised_eyes_film.png` is the player's frame; `watch_raised_x3_film.png` is the same eye, three times nearer.

## broken/: the new test shown failing (never proofs; made from changed files, which were then put back)

`tests/hands.one-watch.test.ts`, 12 tests, 12 of 12 passing at `38c28c95`.

| File | What was broken | Failing | The number it read |
|---|---|---|---|
| `one_watch_1_case_always_drawn.txt` | `built.ts` always shows the hand's own watch | 2 of 12 | 324 and 492 case triangles drawn while the page's watch is |
| `one_watch_2_seat_off_the_file.txt` | `WATCH_SEAT.atM` moved 10.5 mm down the arm (the place before Pass 29) | 2 of 12 | 10.5 mm off the built file |
| `one_watch_3_seat_without_the_bend.txt` | `watchSeat()` in the wrist's own frame, without the sleeve's bend | 6 of 12 | 8.6 to 24.8 mm off the posed file's face |

## The watch's button on the watch's face (B575 3)

Code `90ab43039a7c454009c3a45d4b30f2fc1fba8cde`. `tests/hands.watch-button.test.ts`, 15 tests, 15 of 15 passing there.
All numbers MEASURED, with the watch raised for eyes at 1.10, 1.20 and 1.32 m.

| What | Before (`[0, 0.022, 0.035]` of the wrist's frame) | Now (`watchButton(wrist)`) |
|---|---|---|
| The button from the middle of the watch's face | 19.4 to 24.5 mm, up the arm under the cuff | 0.90 mm (the glass over the face) |
| The pressing fingertip's pad off the watch's top | not on the watch | 0.50 mm, square over the button |
| Least gap, any ball of the pressing hand to any ball of the left hand (wrist, palm, tips, knuckles) | above 0 (the tests passed) | 0.26 mm (the left wrist's ball against the right forefinger's tip) |
| The same fingertip against the watch's own stand-in ball over the case (`HAND.watchColliders[1]`) | clear | -0.86 to -1.28 mm: that ball stays in the wrist's frame and does not follow the seat; open, see below |

- `broken/watch_button_at_the_old_place.txt`: the new test with the button put back at the old place, 6 of 15 failing
  (24.5 mm from the face). Made from a changed file, never a proof; the file was put back.
- Open: the watch's two stand-in balls against the table do not follow the seat (the first is at the old place, 22.5 mm
  up the arm). They follow in the sleeve's commit (B561 4), with the five test files that place them themselves.
