# Hand-over of the faces' code: `src/faces/` and `pipeline/faces/`

One file for both folders. Written by `faces_owner_two` (the second owner), Dec 2, 2026, 7:55 AM MT.
Branch: `agent/faces` (both folders live on it since join 24; `agent/pipeline-faces` is left as it is).
Read first: `src/faces/CONTRACT.md` (the law of the face player), `pipeline/faces/FORMAT.md` (the file
format) and `kit/14-FACES.md` with its addenda. The first owners' own records stay where they were:
`pipeline/faces/HANDOVER.md` and the git history of this file.

Labels: MEASURED (run here today and the number read), STATED (a page or a person says so), UNKNOWN.
Nobody in this build watched a face move or heard a line. No sentence here says a face or a mouth is
right. No mouth shape is proven by a talking clip (addendum 009, section 4).

## 1. What is pushed

Tip of `agent/faces`: the commit that holds this file; under it 1b1d941, the code as tested (origin/main f7d299f, join 26, merged in). After 1b1d941 only this file changed.

| What | Where | State |
| --- | --- | --- |
| The live layer reads its numbers from the config | `src/faces/live.ts`, `tests/faces.config.test.ts` | Step 7 of the old hand-over, done. `LIVE` is gone; the 37 names stay; a missing key throws by name. MEASURED: 3 men, 3,600 ticks, stepped and smooth, 61,807,703 bytes of faces, the same bytes before and after (sha256 1543c946a9ef...); each of the 37 keys changes a face when its number changes |
| Where the shipped head lives (ruling B91) | `names.ts` (`shippedHeadUrl`), `viewer.ts`, `CONTRACT.md` sections 4, 9, 10 | `<site>assets/men/<man>-head.film.glb` and `.rough.glb`; `headUrl` stays one argument. No head is there until the Look lock (STATED by the lead) |
| The head on a man's body | `src/faces/body.ts`, `tests/faces.body.test.ts`, `CONTRACT.md` section 11 | New. `bodyOf`, `mountHead`, `applyBody`, `moveOwnThing`. 12 of 12 tests with a made-up body (MEASURED). No real body tried: UNKNOWN |
| `--look-from` reads the whole look of another checkout | `pipeline/faces/faces.mjs` | Mended: a checkout named by its whole path (`--look-from /tmp/look`) found no head; `at()` now keeps a whole path |
| Where the check reads the jaw | `pipeline/faces/lib/score.mjs` (an INFO line of `check`) | New line, no check changed: the point, how far under the lip, how far `jawOpen` moves it, which shape lifts it most |
| Six rows baked again | `public/faces/` A2.01, C6.21, C6.23, C6.24, D1.03, D2.72 | After join 24 the sound changed under them: five name a new sound sha only; C6.21's last word ends 3 frames sooner. MEASURED: `npm run faces -- --all` then gives the same bytes again for all 657 |
| The player's sheet | `pipeline/faces/player_sheet.mjs`, `player_sheet.py`; `window.faceBench` in `src/faces/viewer.page.ts` | New. The face player in the browser, a row step by step, the lips' gap counted in pixels on each drawn frame (section 4) |

Nothing outside `src/faces/`, `pipeline/faces/`, `public/faces/`, `tests/faces*` and
`tests/pipeline-faces*` was edited. No line was added to `package.json` (the player's sheet is run
with `node`, like `choice.mjs`).

## 2. What is not pushed, and what is not done

- The records of `check` and `choice` on a head that is not joined (`pipeline/faces/records/choice.json`,
  `score.json`): not committed. The committed records stand on the head on `main`. When a head is
  joined: build it from `main`, run `npm run faces -- --all && npm run faces -- check && npm run faces -- choice`
  and commit the records.
- The sheets and the reviewer files are under `out/work/faces/` (git-ignored); they went to the lead as
  attachments (section 4).
- THE JAW CHECK FAILS on the heads of `origin/agent/blender-look` ad65ac4 and f18dc06 (29 of 30 lines,
  lowest 0.47, D2.84; the least allowed is 0.5) and PASSES on 2490b8d (30 of 30, lowest 0.596), on
  1db259f and on a66dac7 (30 of 30, lowest 0.66). The
  lead ruled at 6:57 AM MT: the check is not changed; a head that fails it is the head's fault.
  Section 3 has the numbers. Which head `main` (f7d299f, join 26) builds: UNKNOWN to me. MEASURED:
  its files under `pipeline/blender/look/` and `pipeline/blender/sal/` differ from each head I built
  (ad65ac4, f18dc06, 2490b8d, 1db259f, b4f8755), and I built no head from `main` today. On a machine
  where `out/work/look/ict_facekit/` holds a head that fails the jaw (ad65ac4 and f18dc06 do), two
  tests of `tests/pipeline-faces.test.ts` fail for that reason ("no check fails", and 0.47 against
  0.5). With the head of 1db259f there they pass. Do not weaken them.
- THE CHOICE OF THE MOUTH'S WAY: THE LETTERS' WAY STANDS (STATED by the lead, 7:40 AM MT; section 4
  has the three pairs' counts). No fourth pair is asked on the ways. What the reviewers named on the
  letters' way is the head's builder's to mend (section 4); none of it is mended on a head I built.
- The three rows on the service's timing, A5.07, C6.21 and D1.13, ship as they are (ruling B48, the
  manager's M33): not failed, not remade, left out of every score, to be named to Brandon at Review
  stop 2. MEASURED: `check` says "69 checked, 3 on the service's timing".
- Vince and Donnie have stand-in rest faces (`pipeline/faces/moods.json`; `rest.ts` gives them all 0)
  and no head. Left as they are, on purpose. Their 42 voiced lines are baked and not scored on a mesh.
  `OWN_THING` in `names.ts` names no thing of theirs, so `moveOwnThing` moves nothing for them.
- `faces.live.neckShare` is Decision B96 (first value 0.4) and is not on `main` yet: the engine's
  owner adds it. Until then the scene gives the number to `bodyOf` (section 7, step 5).
- Requests 9 to 11 of `CONTRACT.md`, section 10: with the body's builder (`sal_body_two`) and the
  head's builder (STATED by the lead, 7:28 AM MT). While the cigar is in a hand the lips keep the
  clench of the rest face: not handled; asked of the head's builder.
- `?mode=face` is mounted by the engine's owner in `src/ui/faceview.ts` (STATED by `main`'s code; not
  opened by me). Whether its default head path is the B91 one: UNKNOWN to me, the engine's owner had
  the change.
- No man's scene calls `faceAt`, `applyBody` or `moveOwnThing` yet.
- The numbers of `faces.live` are starting numbers. No reviewer has judged one.

## 3. Sal's head as it stands, MEASURED on my builds today

Each built from `origin/agent/blender-look` at the commit named, in a scratch worktree, with `pipeline/blender/look/rebuild_all.sh --only=ict_facekit`.
The row files of `public/faces/` baked against each head (the five of the table and a66dac7) are the same bytes (0 of 657 differ; a bake into another folder writes no `index.json`):
the bake reads names and the rest face, never the mesh.

| | 2aa71f1 | ad65ac4 | f18dc06 | 2490b8d (7:20 AM MT) | 1db259f (the newest, 7:30 AM MT) |
| --- | --- | --- | --- | --- | --- |
| Head gate (`tests/faces.head.test.ts`), nothing loosened | 8 of 8 | 8 of 8 | 8 of 8 | 8 of 8 | 8 of 8 |
| Blink, film: points of an eyeball that show from the front, of 240 an eye, open left / right, then in a blink | 127 / 130, then 0 / 0 | 127 / 130, then 0 / 0 | 127 / 130, then 0 / 0 | 128 / 128, then 0 / 0 | 128 / 128, then 0 / 0 |
| Blink, rough | 125 / 130, then 0 / 0 | 125 / 130, then 0 / 0 | 125 / 130, then 0 / 0 | 126 / 126, then 0 / 0 | 126 / 126, then 0 / 0 |
| Film: shapes; points | 68; 17,777 | 68; 17,777 | 68; 17,777 | 68; 17,777 | 68; 17,777 |
| Film, the cigar's ride: shapes; longest; ends apart from the skin beside it at `jawOpen` 1 | 47; 28.1 mm (`mouthRight`); 3.8 mm | 49; 22.7 mm (`mouthRight`); 2.5 mm | 49; 22.8 mm (`mouthRight`); 2.2 mm | 49; 22.7 mm (`mouthRight`); 2.3 mm | 49; 22.8 mm (`mouthRight`); 10.5 mm |
| Rough: points; ride shapes; longest; ends apart | 7,900; 34; 22.4 mm (`jawOpen`); 6.2 mm | 7,898; 35; 13.7 mm (`jawOpen`); 1.9 mm | 7,897; 35; 14.0 mm (`mouthLeft`); 1.8 mm | 7,898; 35; 13.9 mm (`mouthLeft`); 1.8 mm | 7,899; 35; 13.2 mm (`mouthLeft`); 1.7 mm |
| Check: the jaw follows the loudness (least 0.5) | PASS, 30 of 30, lowest 0.691, median 0.795 | FAIL, 29 of 30, lowest 0.47 (D2.84), median 0.702 | FAIL, 29 of 30, lowest 0.47 (D2.84), median 0.73 | PASS, 30 of 30, lowest 0.596 (D2.84), median 0.782 | PASS, 30 of 30, lowest 0.66, median 0.782 |
| Where the check reads the jaw | point 1733, 41.4 mm under the lower lip; `jawOpen` moves it 58.6 mm; lifted most by `mouthShrugLower`, 3.57 mm | point 964, 7.59 mm under; 47.4 mm; `mouthShrugLower` 18.28 mm | point 964, 7.69 mm under; 47.4 mm; `mouthShrugLower` 14.68 mm | point 966, 37.87 mm under; 57.82 mm (33.38 down); `mouthShrugLower` 8.46 mm | the same as 2490b8d |
| For knowing only: the jaw read at point 1733 | 30 of 30, lowest 0.691 | 30 of 30, lowest 0.645, median 0.784 (`jawOpen` moves it 36.97 mm) | 30 of 30, lowest 0.664, median 0.788 (36.97 mm) | not read | not read |
| The lips' opening, widest speech shape (`viseme_aa` 1) | 26.68 mm | 22.96 mm | 22.96 mm | 22.96 mm | 26.81 mm |
| F and V, lower lip to upper teeth, point to point at the 25 sounds | 1.23 to 5.44, median 1.66 mm | 4.11 to 8.33, median 4.74 mm | 4.48 to 8.10, median 5.10 mm | 4.48 to 8.10, median 5.10 mm | 0.24 to 5.33, median 0.84 mm |
| The head's own: at rest; its F shape alone | 1.46; 1.05 mm | 1.41; 0.31 mm | 1.41; 0.76 mm | 1.41; 0.76 mm | 1.41; 0.49 mm |
| Check: closures; lip to teeth by height (lips also shut on) | 31 of 31; 25 of 25 (6) | 31 of 31; 25 of 25 (5) | 31 of 31; 25 of 25 (6) | 31 of 31; 25 of 25 (6) | 31 of 31; 25 of 25 (6) |
| Choice on D1.79, letters: closures, lip to teeth, jaw | jaw 0.729 (STATED by the first owner) | 3 of 3, 2 of 2, 0.604, passes | 3 of 3, 2 of 2, 0.633, passes | 3 of 3, 2 of 2, 0.715, passes | 3 of 3, 2 of 2, 0.715, passes |
| Choice, model | 1 of 3, jaw 0.062 (STATED) | 0 of 3, 1 of 2, 0.362, fails | 0 of 3, 2 of 2, 0.352, fails | 0 of 3, 2 of 2, 0.229, fails | 1 of 3, 2 of 2, 0.229, fails |
| Choice, hybrid | jaw 0.141 (STATED) | 3 of 3, 2 of 2, 0.376, fails | 3 of 3, 2 of 2, 0.366, fails | 3 of 3, 2 of 2, 0.318, fails | 3 of 3, 2 of 2, 0.315, fails |

The same on all five: 657 of 657 rows have a file; top value 1; 654 closures keep a step of their own
at all 4 starts; the bake gives the same bytes again; timing 69 checked, 3 on the service's.
Only the letters route passes every check.

What the numbers show about the jaw (STATED as a reading, not as how to build a head): the check finds
the lowest front point under the lower lip and reads how far it drops. On 2aa71f1 that point is the
chin's underside. On ad65ac4 and f18dc06 it is a fold 7.6 mm under the lip, which the lips' shapes lift
by up to 18 mm, so a loud sound with a lip shape on it reads as a jaw that did not drop. On 2490b8d
and 1db259f it is 37.87 mm under the lip again and the check passes.

Worse on 1db259f than on 2490b8d, said first to the lead at 7:31 AM MT: at `jawOpen` 1 the film cigar
ends 10.5 mm from the skin beside it (2490b8d: 2.3 mm): the file's ride moves the cigar 11.2 mm down,
the 24 skin points nearest it move 20.8 mm down. The head test passes it (its rule is "less than half
of the skin's move", 12.4 mm here) and was not touched. Whether it shows: UNKNOWN. Also the hybrid
way's jaw, 0.315 against 0.318. STATED by the head's builder, not measured here: at `viseme_FF` 20 of
280 points of the lower teeth stand in the lower lip, deepest 2.8 mm.
Better on 1db259f: F and V point to point, median 0.84 mm (2490b8d: 5.10); the lowest jaw line 0.66
(0.596); the lips' opening 26.81 mm (22.96).

THE NEWEST HEAD, a66dac7 (its look files are those of b4f8755, pushed 7:40 AM MT; built by me unasked
at 7:51, 2 min 35 s; film sha256 df11f4d8d9175d02, rough 47ed26f44ed8c9cd; table to the lead at 7:55).
MEASURED beside 1db259f: head gate 8 of 8; film blink 128 / 128, then 0 / 0; rough blink 124 / 128
(126 / 126), then 0 / 0; film 68 shapes, 17,777 points; film cigar rides on 46 shapes (49), longest
24.7 mm at `jawOpen` (22.8 mm at `mouthRight`), ends 0.0 mm from the skin at `jawOpen` 1 (10.5 mm);
rough 7,902 points (7,899), 33 ride shapes (35), longest 19.2 mm at `mouthLeft` (13.2 mm), 1.6 mm
apart (1.7). The check and the choice give the same numbers as on 1db259f, line for line (jaw 30 of
30, 0.66, 0.782; opening 26.81 mm; F and V 0.24 to 5.33, median 0.84 mm; letters 0.715, model 1 of 3
and 0.229, hybrid 0.315). The 0.0 mm is not a free measure: the builder STATES the cigar's ride is now
made from the same 24 skin points the head test reads. Whether the hole under the cigar that the
reviewers named is gone on it: UNKNOWN. No still, no reviewer set and no player's sheet was made on
it. It lies in `/tmp/look2/out/work/look/ict_facekit/` (scratch); `out/work/look/ict_facekit/` of
the clone holds the head of 1db259f.

## 4. Sal talking, for reviewers (kit/14, sections 7 and 9)

Two kinds of sheets, both stills, both made on the heads of f18dc06 and of 1db259f:

1. THE PLAYER'S SHEETS. `node pipeline/faces/player_sheet.mjs --row <id>`: the face player itself, in
   the build's browser (drawn in software), shows the row at every step of `faces.stepHz` (15 a second),
   stepped and smooth. One small frame a step, the step, the time, the file's frame, the word and the
   sound under it, a red edge where the player says the lips are closed. On each frame the lips' gap is
   counted in pixels: the page draws the same pose again with each part of the head in one flat colour,
   and the count is the run of pixels that are not skin between the lips, 9 mm to the side of the
   mouth's middle that shows less cigar (the count at the very middle is kept in the JSON too).
   Files: `out/work/faces/player/<row>/<row>.stepped.png`, `.smooth.png` (full size, 3,583 pixels wide),
   `.stepped.jpg`, `.smooth.jpg` (no side over 1,568 pixels), `<row>.json` (every number). Copies:
   `out/work/faces/player-1db259f-sheets/`, `player-f18dc06-sheets/` (no full PNG of D1.79 there).
   Sent to the lead at 7:19 AM MT (f18dc06) and 7:45 AM MT (1db259f).

   MEASURED on the drawn frames, 2.954 pixels a millimetre, gap counted 9 mm beside the mouth's middle
   (in brackets: the count at the very middle):

   | Row, way | Head | Widest gap of the row | Widest in a word | Each closure: smallest gap, step, file's frame |
   | --- | --- | --- | --- | --- |
   | D1.79 stepped (52 steps, 3.46 s) | 1db259f | 57 px (60), step 44, "company" [AH] | the same | B of "bottle": 0 px (0), step 20, frame 82. M and P of "company": 0 px (0), steps 45 and 46, frames 183 and 186 |
   | | f18dc06 | 50 px (61), step 44 | the same | B: 0 px (3), step 20. M and P: 0 px (3), steps 45 and 46 |
   | D1.79 smooth | 1db259f | 62 px (65), step 44 | the same | B: 0 px (0), step 21, frame 84 (the step before, frame 80: 1 px). M and P: 0 px (0), steps 45 and 46, frames 180 and 184 |
   | | f18dc06 | 55 px (66), step 44 | the same | B: 0 px, step 21 (frame 80 also 0 px (7)). M and P: 0 px (3) |
   | D1.14 stepped (50 steps, 3.27 s) | 1db259f | 60 px (63), step 6, in the laugh before the words | 57 px (65), step 42, "more" [AO] | M of "more": 0 px (0), step 40, frame 162 |
   | | f18dc06 | 61 px (71), step 6 | 52 px, step 42 | M: 0 px (4), step 40 |
   | D1.14 smooth | 1db259f | 60 px (62), step 22, in the laugh | 53 px (58), step 42 | M: 0 px (0), step 41, frame 164. The step before it (step 40, frame 160, inside the M's sound) shows 6 px |
   | | f18dc06 | 61 px (70), step 22 | 48 px, step 42 | M: 0 px (4), step 41; frame 160 shows 5 px |

   So at every closure of both rows, both ways, both heads, a drawn step shows the lips 0 pixels apart
   beside the cigar, against 48 to 62 pixels at the widest word. On 1db259f the count at the very
   middle is 0 at the closures too (the builder STATES the cigar moved 2.7 mm toward the corner). At
   the F of "for" and the V of "save" (lip to teeth, not a closure) the gap is 11 to 14 pixels on
   1db259f, 8 to 12 on f18dc06. D1.14 starts with a sound the script asks for ("laughing", STATED by
   `script/lines.json`): its first 2 seconds are that sound, with no word.
   The page wrote one error line: a 404. MEASURED by asking each address alone: every file the viewer
   reads answers 200 and `/favicon.ico` answers 404.

2. THE REVIEWER FILES of D1.79 said the three ways (letters, model, hybrid), from Blender's stills
   (`npm run faces -- sheet --row D1.79 --look-from /tmp/look2`), 33 moments, four rows a file, columns
   P, Q, R, nine files a set, two sets with the ways in a different order, a `key.json` beside them, no
   way's name in a picture or a file name. Made by `out/work/faces/reviewer_sets.py <out> <commit>
   ["P,Q,R ways/P,Q,R ways"]` (scratch, not in the repo). Made three times and sent to the lead:
   f18dc06 (7:03 AM MT, `out/work/faces/reviewers-f18dc06/`), 2490b8d (7:24, `reviewers-2490b8d/`,
   made unasked) and 1db259f (7:33, `reviewers/`).

   THE THREE PAIRS' COUNTS, STATED by the lead (stills that fit the sound / that do not, of 31):

   | Pair, head | Set | Model | Hybrid | Letters |
   | --- | --- | --- | --- | --- |
   | First, f18dc06 | 1 (P letters, Q model, R hybrid) | 14 / 17 | 18 / 13 | 26 / 5 |
   | | 2 (P hybrid, Q letters, R model) | 14 / 17 | 19 / 12 | 28 / 3 |
   | Third, 1db259f | 1 (P model, Q hybrid, R letters) | 14 / 17 | 19 / 12 | 28 / 3 |
   | | 2 (P letters, Q hybrid, R model) | 14 / 17 | 19 / 12 | 28 / 3 |

   The lead STATES (7:40 AM MT): three pairs, three heads, one order: model least, hybrid, letters
   most. The second pair's counts (2490b8d) were not told to me. THE CHOICE: the letters' way stands.
   It is also the only way that passes every check of `choice` (MEASURED, section 3). No fourth pair is
   asked on the ways. The record `pipeline/faces/records/choice.json` on `main`'s head was not written
   again by me (section 2).

   WHAT BOTH REVIEWERS NAMED ON THE LETTERS' WAY ONLY, on 1db259f (STATED by the lead): a dark hole
   under the cigar at the right of the lower lip in 15 frames (largest at 49, 131, 178; a pale piece
   inside it in 9); at frame 68 a folded, rolled-out lower lip with a separate lump beside the cigar;
   a square dent under the lower lip at 52, 63, 87, 167, 170, 174. These are the head's builder's to
   mend. The shapes worn there, MEASURED (read from the job the stills were drawn from; the same values
   as the shipped `public/faces/D1.79.json`; 60 frames a second), sent to `head_builder_four` and to
   the lead at 7:42 AM MT:

   | Frame | Word | Top shapes by value |
   | --- | --- | --- |
   | 68 | "good" | `sal_cigarClench` 1.000, `viseme_U` 0.996, `browInnerUp` 0.612, `browOuterUpLeft/Right` 0.529, `eyeWideLeft/Right` 0.345, `mouthFrownLeft/Right` 0.318; `jawOpen` 0 |
   | 49 | "the" | `sal_cigarClench` 1.000, `viseme_TH` 0.800, `mouthFrownLeft/Right` 0.318, `browInnerUp` 0.310, `jawOpen` 0.290 |
   | 131 | one frame before "I" | `sal_cigarClench` 1.000, `viseme_aa` 0.702, `mouthFrownLeft/Right` 0.318, `browInnerUp` 0.212; `jawOpen` 0.05 |
   | 174 | "company" | `sal_cigarClench` 1.000, `viseme_kk` 0.824, `mouthFrownLeft/Right` 0.318, `browInnerUp` 0.239; `jawOpen` 0.11 |
   | 178 | "company" | `sal_cigarClench` 1.000, `viseme_aa` 0.714, `browInnerUp` 0.490, `browOuterUpLeft/Right` 0.435, `mouthFrownLeft/Right` 0.318; `viseme_PP` 0.20, `jawOpen` 0.06 |
   | 52, 63, 87, 167, 170 | the dent | `viseme_aa` 0.28; `viseme_kk` 0.73; `viseme_aa` 0.42; `viseme_O` 0.31; `viseme_RR` 0.51 (clench 1.000 and frown 0.318 on each) |

   MEASURED on all 33 stills of each way: `sal_cigarClench` is 1.000 on every still of all three ways;
   a `viseme_` shape above 0.3 is worn on 29 of 33 stills of the letters' way, 0 of 33 of the model's,
   7 of 33 of the hybrid's. So each named break is the clench at 1 together with one `viseme_` shape.
   UNKNOWN: which of the two makes the hole. A still of each `viseme_` shape alone, with the clench,
   with and without the frown, would say (asked of the head's builder, not made by me).

What these sheets do not say: how the mouth moves between two steps, whether it sits on the sound, or
whether any shape is the right one for its sound. Nobody watched it move. Nobody heard it.

## 5. The head on a man's body (step 4)

`CONTRACT.md`, section 11, is the contract. In short: the scene calls `bodyOf(man, bodyRoot, { neckShare })`
once (it finds `neck`, `head`, `<man>_head_mount`, `<man>_hold_L`, `<man>_hold_R` by name and fails with
the name), `mountHead(body, head)` once, and `applyBody(body, face)` once a drawn frame after the body's
action wrote its pose. "Takes the cigar out" is `moveOwnThing(body, head, "R")` and back with `"head"`.
The test builds a body whose bones lie at odd turns on purpose. Open: requests 9, 10, 11 of section 10.

## 6. Every command, with its time (MEASURED here: 4 cores, no graphics card)

| Command | What for | Time |
| --- | --- | --- |
| `npm ci` | the packages | not timed today |
| `npm run faces -- fetch` | the pinned dictionary into `.tools/faces/` (sha256 checked) | a few seconds |
| The free model for `choice` (no service, nothing paid): the two files named in `pipeline/faces/README.md`, Job 1, into `.tools/models/wav2arkit_cpu/`, sha256 against `licences/wav2arkit_cpu/NOTICE.md`; a Python in `.tools/venv-faces` with onnxruntime 1.32.0 and numpy 2.5.5 | without it `choice` cannot run the model and the hybrid | not timed (402 MB) |
| `git worktree add --detach /tmp/look2 <commit of blender-look>`; link `.tools` and `node_modules` into it; there: `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | Sal's head of another branch, into `/tmp/look2/out/work/look/ict_facekit/` | 4 min 3 s the first time, 2 min 34 s to 2 min 47 s after |
| `FACES_HEAD_DIR=/tmp/look2/out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts` | the head gate, both heads | 1 s |
| `npm run faces -- --all --look-from /tmp/look2 --out out/work/faces/faces-<commit>` | the bake against that head's look | 2 s |
| `npm run faces -- check --look-from /tmp/look2 --dir out/work/faces/faces-<commit>` | the checks of kit/14, section 9 | 2 s |
| `npm run faces -- choice --look-from /tmp/look2` | the three ways on D1.79 (writes `records/choice.json`: put it back with `git checkout` if the head is not joined) | 3 s |
| `npm run faces -- sheet --row D1.79 --look-from /tmp/look2` | Blender's stills of the three ways | 1 min 43 s to 2 min 3 s |
| `cp /tmp/look2/out/work/look/ict_facekit/sal-head.*.glb out/work/look/ict_facekit/`, then `node pipeline/faces/player_sheet.mjs --row D1.79 --note "head of <commit>"` | the player's sheet of a row (needs Python 3 with Pillow) | 2 min 2 s a row (D1.79, alone on the machine) |
| `npm run faces -- --all` | every row's file, the index and the records, on this checkout | 2 s |
| `npx tsc --noEmit` | types | under 1 min |
| `npx vitest run tests/faces tests/pipeline-faces` | both folders' tests | 9.4 s: 65 of 65 (6 files) at 7:44 AM MT with the head of 1db259f in `out/work/look/ict_facekit/`; with `main`'s own head there, 2 fail on the jaw (section 2) |
| `npx vite --port 5199 --strictPort`, then `/src/faces/viewer.html?man=Sal&line=D1.79&stepped=1&renderer=page&head=/out/work/look/ict_facekit/sal-head` | the bench page | starts in 1 s |
| `npx vitest run` | the whole suite, alone on the machine | 6 min 11 s: 110 of 110 files, 1,262 of 1,262 tests, at 7:45 to 7:51 AM MT on 1b1d941 (origin/main f7d299f, join 26, merged in), with the head of 1db259f in `out/work/look/ict_facekit/` |

## 7. The exact next steps for a fresh owner

1. `git fetch origin && git merge origin/main`; `npx tsc --noEmit`; `npx vitest run tests/faces tests/pipeline-faces`.
2. The heads of `origin/agent/blender-look` 2490b8d, 1db259f and a66dac7 pass the jaw check and are not on
   `main` yet (the join is the lead's). When one is joined: build the head from `main`
   (`pipeline/blender/look/rebuild_all.sh --only=ict_facekit`), run
   `npm run faces -- --all && npm run faces -- check && npm run faces -- choice` with no
   `--look-from`, and commit the records (`pipeline/faces/records/`) and `public/faces/` if a byte
   changed (MEASURED today: against the look of 1db259f and of a66dac7 no row file changes). If the
   two jaw tests of `tests/pipeline-faces.test.ts` fail on the head built from `main`, the head is
   at fault (the lead's ruling); nothing is to be loosened.
3. When the lead names another head commit: `git -C /tmp/look2 checkout --detach <commit>`,
   `rm -rf /tmp/look2/out/work/look`, the head's one command there, then the gate, the bake, the check
   and the choice of section 6. Put the numbers beside the table of section 3. A number that got worse
   is said first. Read the check's INFO line "where the jaw is read".
4. The letters' way stands as the choice (section 4). When the head's builder pushes a head that
   mends what the reviewers named (the hole under the cigar, frame 68, the dent): step 3, then the
   reviewer files and the player's sheets on it (section 4 and section 6 name the commands), and
   say to the lead what the reviewers' frames show in numbers. The first thing a fresh owner can do
   for it, unasked work of about 6 minutes: `npm run faces -- sheet --row D1.79 --look-from /tmp/look2`
   and `python3 out/work/faces/reviewer_sets.py <out> a66dac7 "<orders>"` on the head of a66dac7
   (the lead rules the orders), and the two player's sheets on it.
5. `faces.live.neckShare` is Decision B96 (the lead, 7:28 AM MT): first value 0.4, a look value; the
   engine's owner adds it to the config and to the required keys. When it is on `main`: add the name
   to `LIVE_KEYS` in `live.ts` and to the list in `tests/faces.config.test.ts`, let `bodyOf` take it
   from `liveOf(config)` when the caller gives none, and change the test's made-up 0.4 to the
   config's number. Until then `bodyOf` takes it from the caller, as built (adding the name before
   the key is there makes `liveOf` throw by name).
6. When Sal's body exists: run `bodyOf` on it in a test of its own (the names, `head` under `neck`, the
   mount under `head`), then measure in the room that the head file's +z is the man's forward after
   `mountHead`, and that the cigar does not jump at `moveOwnThing` (the made-up test's two measures).
7. When the men's scenes call `faceAt`: check that they pass `lastPerformance` and `head: head.numbers`,
   that a cut line is at rest within one step in a real night, and that the action writes `neck` and
   `head` every frame before `applyBody`.
8. When Vince's and Donnie's heads and sheets exist: their rest faces into `moods.json` and `rest.ts`,
   their heads into `HEADS` of `faces.mjs`, their own things into `OWN_THING`, the lid test on their heads.
9. When the sound's owner passes A5.07, C6.21 or D1.13: `npm run faces -- --all` picks the checked
   timing up by itself; until then they ship as they are.
10. Before every push: `git status --short references/approved` prints nothing; the trailer line once.

## 8. Rules that bit, so they do not bite again

- Do not save a file under `src/` while a player's sheet runs: the dev server loads the page again.
  The tool asks a lost step again up to three times, then stops.
- Do not start a second dev server while a player's sheet runs: the first one loaded its page again
  and hung for a minute, and the second run failed (ERR_CONNECTION_REFUSED).
- The player's sheet opens the bench page with `?still=1`: the page then draws only when asked.
  Without it the build's capture browser draws as fast as it can and a row took 5 to 8 minutes
  (MEASURED: 0.3 to 0.7 files a second without, about 4.5 a second with).
- `tests/faces.live.test.ts`, "tick for tick, over a minute", ran out of its 5 s when a head was being
  built beside it; alone it passes in 3.8 s. Run the tests with nothing heavy beside them.
- Making a row's player sheet again removes the row's folder first: copy the old sheets away before.
- The cigar's end hides the lips at the very middle of Sal's mouth: a gap counted there is never 0.
- A lit picture of the head needs the head's own point colours: the parts' flat colours are put on
  for one draw and taken off again (`faceBench.parts()` in `viewer.page.ts`).
- `--look-from` must be given to the bake AND to the check, or the check scores the wrong head.
- `choice` and `check` write records into `pipeline/faces/records/`: on a head that is not joined,
  put them back before a commit.
- Commit before `git merge origin/main`. A background job needs `(set -m; cmd >log 2>&1 &)`.
- A test with tens of thousands of `expect` calls times out: compare by hand, throw once.
- The build's capture browser runs its pictures faster than the clock; a measure of real time on a
  page needs a browser started without `--disable-frame-rate-limit`.
