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

## size/: the hand over the card it holds, on H5 and on the build (B541 3)

A measure the lens cannot move: a length of the hand over a side of the card it holds, both read off the same picture
(H5) or the same files (the build). All numbers MEASURED unless marked.

How: `hands_tools/size_measure.py` on a /tmp copy of H5 fits the front card's edges (three of four found by their own
steps of brightness, 0.3 to 0.6 px spread; corner 89.96 degrees; long over short 1.495) and reads the left thumb that
lies on that card's face. `hands_tools/size_build.py` and `tests/hands.size.test.ts` read the built files at rest and
the game's card (63.5 x 89.0 mm, long over short 1.402).

| measure | H5 | the hand before | the hand now (four files) | now over H5 |
|---|---|---|---|---|
| thumb, tip to end joint, over the card's long side | 0.367 (0.340 to 0.395: the end joint is the middle of two crease lines) | 0.270 to 0.271 (24.1 mm) | 0.352 to 0.354 (31.3 to 31.5 mm) | 0.959 to 0.963 |
| thumb's breadth over the card's short side | 0.309 | 0.360 to 0.374 (22.9 to 23.8 mm) | 0.312 to 0.322 (19.8 to 20.5 mm) | 1.010 to 1.042 |
| knuckle row over the card's short side | UNKNOWN: behind the cards on H5 | 1.45 (92 mm) | 1.45 (92 mm), not changed | UNKNOWN |
| thumb's whole length over the card's long side | UNKNOWN: the base joint is not to be found on H5 (the next crease, 0.504 of the long side from the tip, is one faint line) | bones 30 + 24 + 17 mm | bones 30 + 24 + 25.5 mm | UNKNOWN |

What changed: the thumb's end bone 17.0 to 25.5 mm in `src/hands/skeleton.ts` and `build_hands.py`; the thumb's clay
radii at its two outer rings and its tip 14.0, 12.8, 11.4 to 13.2, 11.0, 9.6 mm (across) and 13.5, 12.4, 11.0 to 12.8,
10.6, 9.3 mm (thick); the four hand files rebuilt. What had to follow, and is said plainly:

- The pinch's own numbers moved with the bone: the pads meet at index curl 0.69 (0.68), 19.499 mm apart (19.165). The
  test that pinned the old two numbers (`tests/hands.transitions-and-disposal.test.ts`, "Pass 10 endpoint invariants")
  now pins the new two; its other pins and every bar of that file are as they were.
- `shownCurls` (skeleton.ts): where thumb and index pads would pass through each other the index now goes to the
  nearest clear curl, tucked or opened, where before it was always opened. With the longer bone the old rule threw the
  index 0.13 of its curl in one step on the way from open to fist (9.68 degrees in one of 100 steps against the bar
  of 4.5: `broken/size_2_index_thrown_by_the_old_pull_back.txt`). Now, over the seven tested ways and back: 3.19
  degrees at most in one of 100 steps, 0.63 in one of 1,000, the pads never nearer than 19.000 mm.
- The card fan's rows (`FAN_HOLD`, grips.ts) were reckoned again by `hold_fit.ts --refit 1` with the thumb's curl 0.24
  (0.30): the pad stood 2.3 to 2.7 mm in the top card with the longer thumb; now 0.22 to 0.28 mm, index and middle
  0.21 to 0.28 mm, both hands, both tiers, one to five cards (`tests/hands.fan-hold.test.ts`, bar 0 to 0.5 mm).
- `tests/hands.size.test.ts` (3 tests) is new; on the hand as it was, 2 of 3 fail: `broken/size_1_the_hand_before.txt`.

Files: `h5_measured.png` (the crop of H5 with the fitted card edges, the thumb's line, its tip and the crease lines the
script found), `h5.json`, `build_<side>_<tier>.json`, `fan_close_rough.png`, `seat_rough.png`, `seat_x3_right_rough.png` and `h3_rough.png` (the
hand now; code `2d22b91d4e2990eb87bd203ad0f574196b6a5adf`, clean), and `pair_thumb_on_card.png` (H5's thumb on its card
beside the build's; the card's long side 560 px in both: H5's fitted by the script, the build's picked by hand on its
blank card, so the build's scale is STATED, good to a few in 100).

Still differs from H5, measured or seen: the build's picture cannot yet be read by `size_measure.py` (its cards are
blank sheets in the bench's fan, so no edge between them is found): the build's half is from the files. SEEN, not
measured: H5's thumb has a nail with a pale rim, two crease lines at the end joint and a flattened pad; the build's
thumb is a smooth round rod. The whole thumb's length and the knuckle row are UNKNOWN on H5.

