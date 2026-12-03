# Hand-over of the faces' code: `src/faces/` and `pipeline/faces/`

One file for both folders. Brought up to date by `faces_owner_six` (the sixth owner), Dec 2, 2026, about 7:20 PM MT:
PART 0.000 OF SECTION 0 IS THE STATE NOW and holds over everything under it. Under it: part 0.00, the fifth owner's
(about 5:10 PM MT), then the fourth owner's section 0
(about 3:10 and 3:40 PM MT) and its additions in sections 8 to 11; under that the text of `faces_owner_three` (the third owner), 9:07 AM MT.
Branch: `agent/faces` (both folders live on it). Read first: `src/faces/CONTRACT.md` (the law of the
face player), `pipeline/faces/FORMAT.md` (the file format), `pipeline/faces/README.md` (part "The cigar
in the stills") and `kit/14-FACES.md` with its addenda. The second owner's record of the earlier heads
and sheets is kept whole in section 12.

Labels: MEASURED (run here today and the number read), STATED (a page or a person says so), UNKNOWN.
Nobody in this build watched a face move or heard a line. No sentence here says a face or a mouth is
right. No mouth shape is proven by a talking clip (addendum 009, section 4).

## 0. The afternoon of Dec 2, 2026 (the fourth owner, then the fifth, then the sixth): read this first, and part 0.000 before the rest

Written by `faces_owner_four`, Dec 2, 2026, about 3:10 PM MT by this machine's clock (the lead stamps the times of record). Everything from section 1 down is
the third owner's text of 9:07 AM MT, kept, with additions marked "(fourth owner)" in sections 8, 9,
10 and 11. Where this section and an older one differ, this one holds.

Head for every number and every still of this section: Sal's head built from `main` (fd119af6 merged
in when it was built), `out/work/look/ict_facekit/sal-head.film.glb`, sha256 2a7f5f47e8a26047007afa1bed854e9159efd3ca450e0a8a02a05c70ae9d2c07.
NOT the head builder's newer `agent/blender-look` 1470e734 (brows raise less; not on `main` when this was written).

### 0.000 THE SIXTH OWNER'S HOUR (Dec 2, 2026, 6:09 PM to about 7:40 PM MT): READ THIS FIRST. It holds over 0.00 to 0.3

Written by `faces_owner_six`. Times are this machine's clock in Mountain Time (the lead's stamps run about a minute
ahead). Labels as above: MEASURED, STATED, UNKNOWN. Nobody in this hour called a face good, and no line here does.
TWO HEADS, both built on this machine, and every number below says which:
- MAIN's head: built from `agent/faces` cbbd8348, `out/work/look/ict_facekit/sal-head.film.glb`, sha256
  2a7f5f47e8a26047007afa1bed854e9159efd3ca450e0a8a02a05c70ae9d2c07 (rough a4c2103eea3e7c26a0e40e9623dd2c9f1b94d651ae3e0d00b68527d0553193ad).
- T1's head: a worktree of `origin/agent/blender-look` at 43088b4b in `../look` (beside the clone),
  `../look/out/work/look/ict_facekit/sal-head.film.glb`, sha256
  16c94a2b9aded27cb7c8ff1a45096a34d383e5b01c27e7ca3295fb2f2c593a30 (rough 37c0516d8a115a9024d33bb5321a43a020f3290d94d0566aacbe6b01cbf7d696).
  The head has moved on since (the eleventh builder holds it): draw the next stills on the head the lead names.

WHAT IS PUSHED BY THIS OWNER (all on `origin/agent/faces`; NOT ONE BYTE OF `public/faces`, no curve, no preset, no rule of the bake):

| Commit | PUSHED | What | MEASURED |
| --- | --- | --- | --- |
| 25359bf8 | 6:41 PM MT | `tests/faces.live.test.ts`: the one test "tick for tick, over a minute, for the three men, stepped and smooth" is two (the lead's word, 6:38 PM MT), the file's 5 s limit untouched. 1: the same seed's minute, every tick, stepped and smooth, as before. 2: seed 1948's whole minute walked and read face by face against the first, no 21 MB string; it says the first face that differs | before: 2831, 2654, 2740 ms alone (4.4 s on the lead's machine in one run). After: test 1 1861, 1927, 1741 ms; test 2 1581, 1624, 1661 ms. The file: 11 tests |
| bd92ab94 | 6:46 PM MT | THE COUNT BY CAST LINES (the lead's word, 6:38 PM MT): `pipeline/faces/cigar_lines.py` (new: the rule and the tally, no Blender in it), `cigar_side_by_lines` in `pipeline/faces/strip_stills.py` (writes `<folder>/cigar_lines.json`), `tests/pipeline-faces.cigarlines.test.ts` (2 tests, python3 only). The old count `cigar_and_skin` keeps its name and numbers; its text names its two faults | `cigar.json` and `eyes.json` of the eight jobs of sheets 19 and 20 byte for byte the same after the change (`cmp`); ten jobs (20 stills, two views each) in 50 s |
| ea9e0925 | 6:57 PM MT | `pipeline/faces/chandiff.py` and `pipeline/faces/whatstands.py` (the two measuring tools of this hour, kept so that they are not lost a second time: the fifth owner's `chandiff.mjs` was git-ignored and gone); in `strip_stills.py`, with `"linesMap": true`, each pixel of the count by cast lines also carries its mm along the cigar | no number of the count changes; tsc clean; the faces' own tests 15 files pass, 1 skipped (`tests/faces.body.sal.test.ts`, 8 tests), 122 tests pass, 13.6 s |
| the commit that carries this part | see the last line of this part | this part of `src/faces/HANDOVER.md` and the file's head lines; no other file | see the last line |

DELETED ON ORIGIN (job 4, 6:16 PM MT): the side branch `agent/faces-clench`. Before: `git branch -r --contains 2551ea47`
named `origin/agent/faces`. After `git fetch --prune`: of the faces' branches only `origin/agent/faces` (and
`origin/agent/faces-c621`, which rides in join 32).

WHAT IS A TRIAL, STILL (nothing changed in this hour): e20e02dd, f33e8dd0, 362e804d's bake, 1c7e0e6d's 92 rows and the
clench bake 2551ea47 are on `agent/faces` and NOT on `main`. In the lead's words for this hour "the trial" is the
branch's file of today (block 3 of sheets 16T and 17T: e20e02dd with the clench at 1). M35, M89 and M91 stand: nothing
of `public/faces` joins without the manager's word; "No laugh joins before a fresh reviewer has read it beside F1
again."; "A file of public/faces with no such call does not join."

JOB 1, THE SHEET THE MANAGER ASKED FOR (M89): SENT 6:21 PM MT, read by nobody when this was written.
- SHEETS 19M and 19T (main's head, T1's head): D1.r03 at 0.517 s and 1.117 s and F1.02 at 0.75 s, the pulses where the
  CIGAR stood deepest before the bake (the lead's reading of "deepest"); block 1 BEFORE (the row files of 983ecf1f, the
  clench 0.702), block 2 AFTER (cbbd8348, the clench 1); player's eye and front; R = a copy of F1's laughing panel.
- SHEETS 20M and 20T: the LAUGH's biggest pulse (beat 1): D1.r03 at 0.383 s, which carries the same weights as F1.02
  at 0.2 s, channel for channel (MEASURED from the files), so one still stands for both.
- MEASURED by the old count (the cigar's top half under the skin, of 138; deepest in mm), stills a, b, c:
  main's head BEFORE 12, 6.65 | 12, 6.55 | 13, 6.29; AFTER 8, 4.46 | 9, 4.36 | 10, 4.35.
  T1's head BEFORE 13, 6.60 | 11, 6.39 | 13, 5.96; AFTER 8, 4.41 | 8, 4.34 | 10, 4.33.
  Sheet 20: main's head BEFORE 13, 4.56; AFTER 10, 4.25. T1's BEFORE 13, 4.26; AFTER 10, 4.19. Pupil faces hidden
  there, of 72, player's eye: main's head 42 / 41; T1's 18 / 17 (the bake does not move them).
- THE SPLIT (the lead asked, 6:30 PM MT): every point the old count calls under the skin in the twelve stills of sheet
  19 stands in the rings 0 and 2 mm from the cigar's mouth end, the cigar's end inside the mouth. BEFORE: 4 or 5 in
  the ring at 0 mm, 13 to 15 in the ring at 2 mm. AFTER: 0 to 2, and 13 or 14. Nearest face: skin for 10 to 16 of
  them, the mouth's inside for 2 to 4.

JOB 2, WHAT MAKES EACH FAULT r33 NAMES IN THE TRIALS AND NOT IN MAIN'S FILE: SENT 6:36 PM MT (sheet 21T, its key, its
table, a paragraph for the head's owner, the whole stills; the lead passed the paragraph to the head's eleventh
builder at 6:38 PM MT). MEASURE AND SHOW ONLY. D1.14 on T1's head, player's eye unless said.
- THE WEIGHTS: e20e02dd's D1.14 and today's differ in `sal_cigarClench` alone (0.776 against 1; largest 0.224 at
  0.2 s). Today's against main's at 0.2 s: mouthUpperUp left / right 0.510 against 0.157 / 0.078; mouthSmile 0.847
  against 0.714 / 0.518; cheekSquint 0.988 against 0.859; eyeWide 0.337 against 0.557; jawOpen 0.714 against 0.639;
  the three brows 0.847 against 0.792; frown 0.063 against 0.082; shrugLower 0.090 against 0.125; the clench 1 in
  both. Over the whole bake 93 of 657 files move a curve against main's.
- (a) THE HARD STEP of the upper lip over the last tooth before the cigar: `mouthUpperUp`, both sides. The lip's edge
  over the teeth drops 7 px (1.6 mm) inside 15 columns in the trial, 1 px with main's file, 3 px with both sides set
  back to main's numbers (right alone 4, left alone 6; any other channel back: 6 or 7).
- (b) THE STRAIGHT RED HAIRLINE above the teeth: `mouthUpperUp`, both sides. It is the dark inner side of the upper
  lip standing 0.2 to 1.9 mm IN FRONT of the lip's own skin. Pixels: trial 437, main 0, both sides back 8, right alone
  115, left alone 167, mouthSmile both back 280, every other channel 435 to 438. THE SWEEP of mouthUpperUp (both
  sides, the rest the trial's), hairline px / step px: 0.1: 5 / 3; 0.2: 18 / 4; 0.3: 117 / 4; 0.4: 271 / 6; 0.45:
  365 / 7; 0.51: 437 / 7. Main's file with mouthUpperUp alone at 0.51: 275 / 6.
- (c) THE LONG DARK FOLD on the viewer's-right cheek: `mouthUpperUpLeft` first, `mouthSmileLeft` second. Rows with a
  dark line, player / front: trial 59 / 66, main 33 / 32, mouthUpperUpLeft back 40 / 47, mouthSmileLeft back 53 / 51,
  mouthUpperUp both back 43 / 43; cheekSquintLeft back 63 / 62 (no less).
- (d) THE LOWER LID AND THE PUPIL: NO ONE CHANNEL. Pupil faces hidden, of 72, his right / his left: trial 23 / 22
  (front 33 / 33), main 4 / 10 (front 14 / 16); cheekSquint both back 12 / 13; mouthSmile both back 15 / 19;
  mouthUpperUp both back 19 / 20; eyeWide both back 25 / 25 (the trial's LOWER eyeWide hides fewer, not more).
- (e) THE NUB WITH A DARK SPECK in 3c (0.533 s): it is THE CIGAR. A line from the camera meets the cigar's wrapper
  first and the upper lip's skin 0.02 to 0.48 mm behind it, 2.2 to 5.7 mm from the cigar's mouth end: 82 px in the
  trial (the clench 1), 16 px with main's file (the "speck"), 8 px with the clench at 0.776.
- THE SMALLEST MEND of (a) and (b) would be a lower `mouthUpperUp` in the preset "open laugh" or the head's shape
  itself. NEITHER IS THIS OWNER'S: the numbers went to the lead for the manager and to the head's builder. Do not turn
  the cheek down for (d) (step 6 of part 0.00).
- A CORRECTION, from the head's eleventh builder through the lead (7:01 PM MT; STATED to this owner, MEASURED by that
  builder with `trials/lip_back.py` on T1 and on T1 with m3, the laugh's other weights as this owner gave them). This
  owner wrote at 6:36 PM MT that the shape `mouthUpperUp` does it by itself past about 0.2. That is wrong. The line at
  the upper lip is the SUM of two shapes, not mouthUpperUp by itself: mouthUpperUp alone at 0.2: 0 px, at 0.51: 4 px,
  at 1: 695 px; mouthSmile alone at 0.847 and at 1: 0 px; mouthSmile 0.847 with mouthUpperUp 0.51 and nothing else:
  489 px; without the clench 461. Its sweep with the laugh's weights: 0: 0; 0.1: 6; 0.2: 24; 0.3: 127; 0.4: 291;
  0.45: 368; 0.51: 445 (this owner's: 5, 18, 117, 271, 365, 437). Neighbouring rows of the lip cross when
  1.2 x mouthUpperUp + 0.6 x mouthSmile passes 0.6. A blob on the head for mouthUpperUp is in trial with that builder
  (by numbers 445 to 63 at 0.51; not built when this was written).

THE COUNT BY CAST LINES, AND WHAT THE BAKE'S 1 COSTS (sent 6:47 PM MT; table `out/work/faces/six/sheets/cigar_lines.table.md`,
with the lead). The old count has TWO FAULTS, MEASURED here: it is blind between 2 and 47 mm from the cigar's mouth
end (the cigar's points stand in rings at 0, 2, 47, 57, 93, 103, 105 mm; 20, 20, 60, 60, 60, 20, 20 points), and with
main's file of D1.14 at 0.2 s on T1's head it called 12 open-air points of the rings at 47 and 57 mm "under the skin",
38 to 50 mm deep (the nearest face of the skin was seen from its back). The new count asks every pixel of a still:
it counts where the cigar is what the pixel shows and the OUTER side of the skin stands inside the cigar behind it,
split by how far behind (to 0.5, to 2, to 5 mm, over 5). THIN PATCH (`thinPatchPx`) = pixels of the nearest band with
that band on all four sides: the cigar broken through a thin skin over an area. The nub of 3c is 54 of them.
MEASURED, thin patch BEFORE -> AFTER the bake's 1, player's eye, T1's head / main's head (the front is in the table):
- sheet 19 a, D1.r03 at 0.517 s: 5 -> 95 / 3 -> 89 (the largest; a nub nobody had named).
- D1.14 at 0.533 s (before = e20e02dd, the clench 0.776): 11 -> 54 / 4 -> 45; with main's file 1 / 1.
- sheet 19 b, D1.r03 at 1.117 s: 38 -> 2 / 37 -> 2. Sheet 19 c, F1.02 at 0.75 s: 47 -> 0 / 60 -> 0.
- sheet 20, the laugh's biggest pulse: 8 -> 0 / 9 -> 0.
- Summed over the table's 20 lines: thin patch 306 -> 486 px; skin 0.5 to 2 mm behind 8256 -> 3561 px; every pixel
  with skin inside the cigar 128,498 -> 98,796 (four in five of those have the skin over 5 mm behind: the lips closed
  further than the cigar is thick, seen through its body).
So the bake's 1 takes a patch away at three of the five moments and makes one at two; every other band falls in every still.
WHY TWO MOMENTS GET THE THIN PATCH AND THREE LOSE IT (the lead's word, 6:51 PM MT; sent 6:57 PM MT with sheet 22T,
its key and `patch_why.table.md`; NOTHING IS MENDED). MEASURED on T1's head, player's eye:
- The clench is 1 at all five moments. The two with the patch have the two lowest jawOpen: D1.r03 at 0.517 s 0.176
  (mouthUpperUp 0.478), D1.14 at 0.533 s 0.200 (0.404). The three without: 0.251 (0.502), 0.302 (0.518), 0.549 (0.600).
- ONE WEIGHT AT A TIME at D1.r03 0.517 s, thin patch px. jawOpen 0: 21; 0.176: 95; 0.200: 46; 0.225: 12; 0.251: 0;
  0.302: 0. mouthUpperUp 0.1: 0; 0.2: 0; 0.3: 12; 0.404: 58; 0.478: 95; 0.6: 59. mouthSmile 0.835: 98; cheekSquint
  0.698: 93 (neither moves it). The clench 0.702: 5; 0.776: 5; 0.85: 80; 0.9: 46; 0.95: 71; 1: 95 (at D1.14: 75, 50,
  74, 54): no clench between 0.85 and 1 takes it away. Each of the three moments that lose it gets it with jawOpen
  alone at 0.176: 98, 83, 65 px. D1.14 at 0.533 s with jawOpen 0.251 or 0.302: 0.
  So the patch needs the clench near 1 AND jawOpen under about 0.25 AND mouthUpperUp about 0.3 or more.
- WHERE: the upper lip's skin stands 0.09 to 0.47 mm (middle 0.25) behind the cigar's seen top, 2.3 to 5.6 mm from the
  cigar's mouth end (x 489 to 510, y 503 to 516 of the still); at D1.14 0.06 to 0.31 mm (middle 0.20), 2.5 to 5.0 mm.
- A CORRECTION of the line "makes one at two" above. In that same place the cigar was seen in front of the lip BEFORE
  the bake too: 231 px before, 239 after. Before, the skin stood 0.76 to 5.27 mm behind it (middle 1.55; 0 px within
  0.5 mm); after, the middle is 0.42 mm (135 px within 0.5 mm). By the clench the middle goes 0.776: 1.25; 0.85: 0.98;
  0.9: 0.81; 0.95: 0.63; 1: 0.42 mm. The bake's 1 brought the lip nearer the cigar's top; the thin patch count rose
  because the nearest band filled from the band behind it. Over the cigar's first 8 mm, pixels with skin up to 2 mm
  behind: 530 before, 282 after, 101 with jawOpen 0.251. WHICH OF THE TWO IS WORSE TO THE EYE IS UNKNOWN: cells 1 and
  2 of sheet 22T are that pair, read by nobody.
- WHICH FILES CARRY SUCH FRAMES TODAY (the clench 1, jawOpen under 0.25, mouthUpperUp 0.3 or more; of the file's
  frames at 60 a second): 14, all Sal's: B1.11 78 of 93, B12.12 77 of 93, B2.r01 41 of 73, D1.14 60 of 197, D1.r01 34
  of 77, D1.r03 48 of 138, D2.106 41, D2.r02 41, F1.01 41, F1.02 30, F1.03 30, F1.04 35, F1.05 41, G5.r01 30 (of 73
  each). With the jaw shut the patch is 9 to 21 px (B1.11 at 0 s: 9; at 0.667 s: 21; D1.r03 at 0.3 s: 18; F1.01 at
  0.317 s: 12; D1.14 at 1.05 s: 14). On main these 14 files have the clench at 1 already and mouthUpperUp low (D1.14
  at 0.533 s: 0.133 and 0.067; thin patch 1): against main it is the trial's mouthUpperUp that brings the patch.
- THE MENDS THIS OWNER SAW, sent as numbers, NONE BUILT: (a) on the head: the lip at the cigar's first 6 mm 0.5 mm
  further out (or the cigar's ride 0.5 mm lower) when the clench is 1, mouthUpperUp over 0.3 and the jaw under 0.25:
  0 files of `public/faces`, the head builder's file, the only one that mends the jaw's passing frames too; (b) in
  the bake: mouthUpperUp held at 0.2 or less while jawOpen is under 0.25 and the clench is 1: those 14 files and no
  other (all among the 93 that differ from main already), a rule of `perform.mjs`, and it changes the laugh's upper
  lip that r33 read; (c) a laugh's pulse never peaking under 0.251: mends the two named moments, not the passing
  frames nor the shut jaw: not offered. This owner's pick, STATED: (a). The lead's answer: (7:01 PM MT) none of (a), (b), (c) is built by the faces' owner. (a) went to the head's eleventh builder as numbers,
  told not asked. (b) and (c) stay unbuilt: the curves stay as reviewer r33 read them. The manager has the correction
  in his item 149 (6:58 PM MT): the bake did not put the cigar through the lip, it brought the lip's skin nearer the
  cigar's top; whether it reads worse is UNKNOWN.
WHAT THE NEW COUNT DOES NOT SAY: it reads two cameras (the player's eye, 8 degrees above, and the front), so a patch on
the cigar's far side is not in it; a pixel is a pixel of a still (0.23 mm at the mouth), not of the game's screen.

WHAT EACH REVIEWER SAID IN THIS HOUR:
- r33 on SHEET 16T ("sheetU" in its file; D1.14 on T1's head; block 1 = MAIN's file, 2 = e20e02dd, 3 = the trial with
  the clench at 1), second sending, `reviewer_r33.second.md` in the lead's files (this owner read it whole; what
  follows is a short). "LAUGHS?" YES / IN PART / NO of 12: block 1 0 / 8 / 4; block 2 8 / 4 / 0; block 3 8 / 4 / 0.
  Block 2's eyes are less open than block 1's in 12 of 12; block 3's eyes are the same as block 2's in 12 of 12.
  Blocks 2 and 3 differ only in a patch of about 1,900 to 2,500 pixels where the cigar meets the mouth. ON THE
  CIGAR'S TOP: block 2 has a fault in 12 of 12 pictures (a hump through the upper lip at a, b, d, f; a ragged step at
  e; two bumps at c), block 3 in 2 of 12 ("one round nub sticking up with a dark speck beside it", 3c, both views),
  block 1 in 0 of 12 (a speck in 1c). IN BLOCKS 2 AND 3, NOT IN 1: "Upper lip dropping in a hard step over the last
  tooth before the cigar"; "Straight red hairline on the upper lip above the teeth"; a dark hairline at the outer end
  of the crease under the viewer's-left eye; "Hard straight fold ending in a point on the viewer's-right cheek above
  the cigar"; the lower lid cutting more of the pupil (a, b, d, f: 9 to 16 px hidden against 5 to 12). IN R AND IN
  NONE OF THE 36, the largest first: cheeks standing up as round mounds with a deep fold round the mouth's corner;
  the corner drawn back and up to the height of the upper lip's middle (in the 36 it is 13 to 51 px below); a thick
  pouch of lower lid; a small iris with a whole round pupil; brows pulled down at their inner ends; a row of lower
  teeth; a full lower lip, the mouth higher at the cigar; folds at the eyes' outer corners; the cigar nearly level.
  Job 2 above is this owner's answer to its five faults.
- On sheets 19M, 19T, 20M, 20T, 21T and 22T: NO ANSWER had reached this owner: UNKNOWN. The lead starts the reviewers.
- The manager's word on the numbers of the thin patch and on `mouthUpperUp`: UNKNOWN when this was written.

EVERY COMMAND OF THIS HOUR, WITH ITS TIME (MEASURED on this machine: 4 cores, 7 GB, no graphics card):

| Command | For | Time |
| --- | --- | --- |
| a fresh clone, `npm ci`, Blender 5.3.0 into `.tools/blender/` (a mirror; download.blender.org answered 403), then `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` in the clone and in the worktree `../look` at 43088b4b, side by side | the two heads | 5 min 56 s for the two builds together |
| `npm run faces -- fetch` | the pronouncing dictionary into `.tools/faces/`. WITHOUT IT `tests/pipeline-faces.mid.test.ts` FAILS in a fresh clone ("the pronouncing dictionary is not at .tools/faces/cmudict.dict") | 0.5 s |
| `.tools/blender/blender --background --factory-startup --python pipeline/faces/strip_stills.py -- <job.json>` | the stills of a job, with all three counts | about 9 s a still alone, 15 s with a second Blender beside it, 25 s with three |
| the same with `"measureOnly": true` in the job | the three counts, no picture | 5 s a job of 1 to 3 stills; ten jobs 50 s; 28 stills with `"linesMap": true` 69 s; 5 stills 13 s |
| `python3 pipeline/faces/chandiff.py <dir before> <dir after> [row ids]` | which files and channels differ between two bakes, the largest difference and its second (`git archive origin/main public/faces \| tar -x -C <dir>` gives main's) | under 1 s for 657 files |
| `.tools/blender/blender --background --factory-startup --python pipeline/faces/whatstands.py -- <job.json> <letter> <view> <x0,y0,x1,y1> <step> <out.json>` | what stands at a place of a still: for each pixel of a box everything a line from the camera meets (thing, part and colour, mm, facing), and the cigar's points under the skin with their ring | 5 to 9 s |
| `python3 pipeline/faces/strip_sheet.py <jobs> --cols N [--by view] --beside <copy of F1's panel> --name <name> --out <dir>` | a sheet with its key apart | 2 s |
| `npx vitest run tests/faces.live.test.ts` | the live layer's tests | 4.4 to 4.8 s the file |
| `npx tsc --noEmit`; `npx vitest run tests/faces tests/pipeline-faces` | before every push | tsc 12 s; the tests 13.5 s (16 files) |
| `npx vitest run`, alone | the whole suite | 14 min 0 s (839.82 s), 183 files, on ea9e0925 |

WHERE THIS HOUR'S WORK FILES ARE (git-ignored, on this machine only): `out/work/faces/six/`: `sheets/` (sheets 19M,
19T, 20M, 20T, 21T with keys and tables, `sheet21T.head.md`, `cigar_lines.table.md`: all with the lead), `s19/`, `s20/`
(the jobs and stills of sheets 19 and 20 for each head), `j2/` (job 2: `v.job.json`, 20 stills a to t; the sweep; the
ray maps), `lines/` (the ten count jobs and `table.py`; `why*.job.json`, `whystills.job.json` and their folders: the look at the thin patch), `sheets/sheet22T.jpg` with its key and `sheets/patch_why.table.md` (with the lead), `fill/` (this part's pieces), `before/` (the row files of 983ecf1f), `main/public/faces/`
(origin/main's 658 files), `live/faces.live.less-work.diff` (a lighter way the lead did NOT take). The jobs are plain
JSON: `"head"` names the film file, `"stills"` carry the weights; to draw them on another head change `"head"`.

THE EXACT NEXT STEPS FOR A FRESH OWNER (they hold over the steps of part 0.00 where the two differ):
1. Read the lead's log first: the reviewers' answers on sheets 19, 20 and 21T, the manager's word on the thin patch
   (M89's missing number) and on `mouthUpperUp`, and whether `main` has moved with join 32.
2. JOB 3 IS DONE by this owner (the lead's word that main had moved came at 7:34 PM MT; see the line under this
   part's last line). `main` is 8f7245d7 (join 32: the merge of 153d2aa8, which adds `lookFromStand` to
   `src/core/world.ts` for the stand-in). It is in `agent/faces` by the merge 9f031c65. The next merge of main is made
   the same way: `TIP=$(git rev-parse HEAD)`; `git fetch origin`;
   `git merge --no-ff -m "<what>" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main`
   (a merge made without both messages carries no trailer and cannot be mended; NEVER take the revert d098bbc0 out);
   `npm run faces -- --all` (2 s); then `git diff --stat $TIP HEAD -- public/faces pipeline/faces pipeline/blender/sal src/faces`
   and `git status --short` must BOTH print nothing. Do not push a merge of main before they do.
3. NOT YOURS WITHOUT THE LEAD'S WORD: a change to any curve of a row, to the preset "open laugh" (the one lent file,
   `pipeline/blender/sal/sal.json`, that key only, on the lead's word for a named change, B257), to `perform.mjs`'s
   rules; the brows' own rule (step 5 of part 0.00); beats on silent laughing lines (step 8). If one of them is the
   smallest mend of a fault, send the numbers and the still; the lead asks the manager.
4. THE THIN PATCH: read the lead's answer to the 6:57 PM MT mail first. The numbers are above and in
   `out/work/faces/six/sheets/patch_why.table.md`; the jobs are `out/work/faces/six/lines/why.job.json` (28 stills),
   `why2.job.json`, `why3.job.json` (measure only, 69 s, 20 s, 13 s) and `whystills.job.json` (sheet 22T's five). Build
   no mend without the lead's word. If the head changes, run those jobs again on the new head before anything else:
   the patch is a matter of half a millimetre and every number of it is T1's head's.
5. THE OLD COUNT's second fault (open-air points called under the skin) is NAMED, NOT MENDED: its numbers stand in
   sheets 12 to 21. If the lead wants it mended, the sign must come from a line cast from the point (an odd count of
   skin faces met on the way out), not from the nearest face's normal; then every table that carries the old numbers
   needs a note. 
6. THE HEAD: T1 is no longer the newest head. When the lead names a head: a worktree at its commit,
   `rebuild_all.sh --only=ict_facekit`, set `"head"` in the jobs of `out/work/faces/six/` (or make them again with
   `npm run faces -- strip`), draw, and name both sha256 in every key. Steps 4 to 8 of part 0.00 stand.
7. THE LEAD'S RULING, 6:51 PM MT: the live test's split (25359bf8) and the new count (bd92ab94) stay on `agent/faces`;
   they join with the faces' branch when it is named, not before (M89, M91). The tools' commit ea9e0925 rides with
   them. The live test's limit is 5 s a test; do not raise it.

THE WHOLE SUITE, ONCE, ALONE (`npx vitest run`, nothing else running on the machine): started 6:57:54 PM MT, ended
7:11:53 PM MT, 839.82 s (14 min 0 s; vitest's own "tests" time 2411 s over 4 cores), on ea9e0925 (`origin/main` 7c7f3f10
merged in; the two heads built in `out/work/`, NO BODY of Sal built on this machine). MEASURED: 183 files: 182 passed,
0 FAILED, 1 skipped; 1,933 tests: 1,909 passed, 0 FAILED, 24 skipped; exit 0. Log: `out/work/faces/six/whole.log`.
- FAILURES: none. `tests/sound.notebuy.test.ts` (24 tests), which failed by one test in part 0.00's run, passes here;
  this owner did not touch it (its last commit is main's 5a3d0cfe, "The laugh's string follows the script").
- EVERY SKIPPED FILE, with its count (24 in all; each is skipped by its own `skipIf` for want of Sal's BUILT BODY
  files on this machine, none is skipped by this owner's hand):
  `tests/faces.body.sal.test.ts` 8 of 8 (the one file skipped whole; it is the faces' own);
  `tests/scene.sal.joined.test.ts` 13 of 14; `tests/scene.sal.played.test.ts` 1 of 7;
  `tests/scene.sal.loading.test.ts` 1 of 7; `tests/scene.sal.places.test.ts` 1 of 2.
- A whole run begun at 6:47 PM MT was stopped by this owner at 6:51 PM MT, about 29 files in, to make room for
  Blender on the lead's word "NOW" (its piece: `out/work/faces/six/whole.stopped.log`); it is not counted.

THE LAST LINE OF THIS PART: THE BRANCH AS HANDED OVER. `origin/agent/faces` = the commit whose message begins "faces: the sixth owner's hand-over", on top of ea9e0925
(under it bd92ab94, 25359bf8, cbbd8348). `origin/main` was 7c7f3f10 when it was pushed and is an ancestor of it; the revert
d098bbc0 is in it. Before the push, MEASURED: `git status --short references/approved` printed nothing; `git fetch origin` and the
merge of `origin/main` said "Already up to date."; `npx tsc --noEmit` clean; `npx vitest run tests/faces tests/pipeline-faces`
15 files passed, 1 skipped (`tests/faces.body.sal.test.ts`, 8 tests), 122 tests passed. Against `main`, `public/faces` stands
exactly as the fifth owner left it (cbbd8348): this owner wrote no byte of it. No paid service was called and no credential
used. Disk free: 13 GB. If a later commit of this owner stands on top (job 3), its own line is added under this one.

JOB 3, DONE 7:35 TO 7:38 PM MT (the lead's word, 7:34 PM MT: `main` moved to 8f7245d7, join 32). MEASURED, in this order:
`TIP` = fb4f39ec; `git fetch origin` (main 7c7f3f10 to 8f7245d7; its tree is 153d2aa8's tree, db631648); the merge
with both messages = 9f031c65, 7 files, none of the faces' (`src/core/CONTRACT.md`, `src/core/HANDOVER.md`,
`src/core/world.ts`, `src/scenes/sal/puppet/pose.ts`, `src/scenes/sal/puppet/system.ts`, `tests/men.lookstand.test.ts`,
`tests/men.test.ts`), no conflict; `npm run faces -- --all`: 657 rows, 2,721,840 bytes, 2.1 s;
`git diff --stat fb4f39ec HEAD -- public/faces pipeline/faces pipeline/blender/sal src/faces` printed nothing and
`git status --short` printed nothing. Then the one line into `src/faces/CONTRACT.md` section 7 (the engine also writes
`lookFromStand` for the stand-in; the faces never read it: no `.ts` file of `src/faces/` names it, by `git grep`).
`npx tsc --noEmit` clean; `npx vitest run tests/faces tests/pipeline-faces tests/men.lookstand.test.ts`: 17 files, 16
passed, 1 skipped (`tests/faces.body.sal.test.ts`, 8 tests); 133 tests, 125 passed, 8 skipped; 75.9 s. THE WHOLE
SUITE WAS NOT RUN AGAIN after this merge: the count above is ea9e0925's. `origin/agent/faces` = the commit whose
message begins "faces: main 8f7245d7 (join 32) merged in", on top of 9f031c65 and fb4f39ec; the revert d098bbc0 is in it.

### 0.00 THE FIFTH OWNER'S HOUR (Dec 2, 2026, 4:24 PM to about 6:05 PM MT): READ THIS FIRST. It holds over 0.0 to 0.3

Written by `faces_owner_five`. Times are this machine's clock in Mountain Time. Labels as above: MEASURED, STATED, UNKNOWN.
Head for every number and still of this part: built here from `agent/faces` (holds main 7c7f3f10),
`out/work/look/ict_facekit/sal-head.film.glb`, sha256 2a7f5f47e8a26047007afa1bed854e9159efd3ca450e0a8a02a05c70ae9d2c07
(the same sha256 as the fourth owner's). NOT the head builder's K2 cheeks: they were not on `agent/blender-look` in this hour.
Two things are on ANOTHER head, T1's (43088b4b), and say so where they stand: the counts of job 6 and the sheets 16T and 17T.

WHAT IS PUSHED BY THIS OWNER, AND WHAT IS NOT:

| Where | Commit | What | MEASURED |
| --- | --- | --- | --- |
| `origin/agent/faces`, PUSHED 4:56 PM MT | e2d29a14 | CONTRACT.md section 7: the engine writes the three from-points of a look WHOLE, not rounded. Test `tests/faces.look.whole.test.ts` (2 tests). No `public/faces` byte | written whole: no part's aim point past its seconds, 3 lines x 90 starts; rounded to 0.1 mm: the head over by 0.008 mm at a start of 20 ticks |
| `origin/agent/faces`, PUSHED 4:56 PM MT | 983ecf1f | `strip_stills.py` measures the eyes behind the lids (`eyes_and_lids`, written to `<folder>/eyes.json`): pupil and iris faces the skin hides from each view, the lids' gap in mm. A job with `"measureOnly": true` draws nothing (5 s for 24 faces). No `public/faces` byte | agrees with r25's reading of sheet 14 (see below) |
| `origin/agent/faces-c621`, PUSHED 5:02 PM MT, a branch of its own from `main` 7c7f3f10 | 5cfb37b2 | C6.21's mood fix ALONE, for the join (the manager, item 146 point 2: "one file, may join"): one line of `pipeline/faces/row_moods.json` (amused 0.6 to 0.9), `public/faces/C6.21.json` (sha256 7c1d5488... to 9a254e21..., `made.rules` 1 as on main; the bytes of 362e804d), its record `pipeline/faces/records/rows/C6.21.json` | no other file of `public/faces` moves, `index.json` neither; tsc clean; the faces' tests on it 7 files, 77 tests: 69 passed, 8 skipped, 0 failed (main without it: 1 FAILED, the row_moods test) |
| `origin/agent/faces-clench`, PUSHED 5:07 PM MT, a side branch on top of 983ecf1f; MERGED INTO `agent/faces` at 5:28 PM MT (merge 70110b74) on the manager's word M89 | 9be776c3, 2551ea47 | THE CLENCH (see job 5 below): code, then the bake. On `agent/faces` now. NOT on `main`: M35 stands | on `agent/faces` after the merge: `npm run faces -- --all` moved no byte (3.7 s), `check` no FAIL; tsc and the tests: see the last lines of this part |

THE MANAGER'S WORD ON THE CLENCH, M89 (5:19 PM MT, STATED by the lead at 5:26 PM MT, his words): "THE CLENCH PAIR (item
148 point 8). My word: yes." "My word covers it, and it may be merged into agent/faces by the hand-over's own steps."
"Nothing of public/faces joins by this word. M35 stands; C6.21 alone, as said. When the faces' branch is named for a
join: D1.r03 and F1.02 at their deepest pulse, before and after, beside the copy of F1's laughing panel." "No laugh
joins before a fresh reviewer has read it beside F1 again." DONE on it: the pair merged (70110b74), and the line he
asked for is in `src/faces/CONTRACT.md`, section 6 (the bake holds 1 through a laugh, and why). NOT DONE: the sheet
of D1.r03 and F1.02 before and after (the count jobs are in `out/work/faces/sheet19/`; draw them without
`measureOnly`, about 9 s a still, on the head the lead names).

ONE LINE FOR THE HEAD'S NEXT OWNER, to put beside the preset "open laugh" in the notes of
`pipeline/blender/sal/sal.json` (the lead's ruling, 5:26 PM MT; this owner does not edit that file):
"open laugh: sal_cigarClench 0.7 is the sheet's number, for the head's own stills. The faces' bake does NOT take it:
it holds 1 through a laugh (pipeline/faces/lib/perform.mjs step 5, RULES 3; src/faces/CONTRACT.md section 6), because
with 0.7 at a pulse the cigar stood deeper under the skin (6.13 mm against 4.52 mm, D1.14 at 0.533 s, head 2a7f5f47).
Do not mend either number to match the other."

THE TRAP OF JOIN 32: DONE FOR REAL ON THIS BRANCH AT 5:51 PM MT, BEFORE `main` MOVED (the lead's word, 5:45 PM MT:
"Main will carry exactly that tree plus my records in `kit/`"). `agent/faces` now holds `origin/join/32` 814db8cf
(merge 12ce44c2, this branch's own files kept at the 96 conflicts) and the revert of that revert (d098bbc0). MEASURED:
`npm run faces -- --all` then moved no byte; `git diff --stat e09d3aba HEAD -- public/faces pipeline/faces
pipeline/blender/sal src/faces 'tests/faces*' 'tests/pipeline-faces*'` printed NOTHING; `check` no FAIL. So when `main`
moves to that tree, `git merge origin/main` here should bring only the lead's records in `kit/` and stop on nothing
of the faces'. If it DOES stop, or if `git diff --stat <tip before> HEAD -- public/faces pipeline/faces
pipeline/blender/sal` prints a line after it, the steps below are the way back. NEVER take d098bbc0 out of this
branch: it is what carries the preset and the 93 rows to `main` on the day the branch is named for a join.

A TRAP WHEN `main` MOVES WITH JOIN 32 (the lead, 5:26 PM MT; rehearsed here, then done for real, above).
- WHAT HAPPENED (STATED by the lead, and MEASURED here on `origin/agent/core` and `origin/join/32` e1df9d50):
  `agent/core` has held this branch's 1c7e0e6d since 2:30 PM MT (the preset "open laugh" set to FACE C's nine numbers
  in `pipeline/blender/sal/sal.json`, 93 files of `public/faces`, `bake.json`, `choice.json`, four row records). So
  join 32 as put together moved 94 files of `public/faces` against `main`, not one. That is against the manager's
  word (M35: C6.21 alone).
- THE LEAD'S MEND: join 32 gets ONE new commit, a revert of 1c7e0e6d. MEASURED here on a scratch copy (join 32 with
  that revert, against `main` 7c7f3f10): `public/faces` then differs in C6.21.json alone.
- WHAT IT DOES TO THIS BRANCH. Rehearsed on a scratch branch (this branch at 70110b74, merged with join 32 plus the
  revert; thrown away after): the merge STOPS on 96 conflicts (92 rows of `public/faces`, 4 files of
  `pipeline/faces/records/rows`), and it puts THREE files back to main's WITHOUT A WORD: the preset "open laugh" in
  `pipeline/blender/sal/sal.json` (jaw 0.78, smile 0.9 and 0.65, cheek 0.8, upper lip 0.2 and 0.1, eyeWide 0.7),
  `pipeline/faces/records/bake.json` and `pipeline/faces/records/choice.json`. Take neither as it comes.
- THE STEPS THAT WORKED IN THE REHEARSAL (under 1 minute; the revert's sha comes from the lead):
  1. `BEFORE=$(git rev-parse HEAD)`; `git fetch origin`;
     `git merge --no-ff -m "<what>" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main` (it stops).
  2. `git checkout --ours -- public/faces pipeline/faces/records`; `git add public/faces pipeline/faces/records`;
     `git commit` (the merge's message is kept).
  3. `git revert --no-commit 814db8cf` (the lead's revert of 1c7e0e6d, as it will stand on `main`) (it stops on the same 96; it brings the
     preset, `bake.json`, `choice.json` and `index.json` back). Again `git checkout --ours -- public/faces
     pipeline/faces/records`, `git add` them, then `git commit -m "<what>" -m "Co-authored-by: Perplexity
     <noreply@perplexity.ai>"`. (In the rehearsal the revert was ended with `git revert --continue`; either way the
     commit must carry the trailer once.)
  4. `npm run faces -- --all` (4 s), `npm run faces -- check`, tsc, the tests.
  5. THE PROOF: `git diff --stat $BEFORE HEAD -- public/faces pipeline/faces pipeline/blender/sal src/faces` and
     `git status --short` after the bake. In the rehearsal both printed NOTHING: every file of `public/faces`, of
     the records and the preset was the branch's own again, byte for byte, C6.21 and `bake.json` too.
- THE OTHER HALF: when `agent/faces` is one day named for a join, the 93 rows and the preset reach `main` ONLY if
  this branch holds that revert of the revert (step 3). Without it git takes 1c7e0e6d as already joined and taken
  back, and the preset stays main's while the rows are FACE C's: the check "the same input gives the same file" then
  FAILS on main.
- ALSO SEEN in join 32 against `main` (MEASURED by `git diff --stat origin/main origin/join/32`; the lead's to weigh,
  it came through `agent/core`, not from this owner): `src/faces/live.ts`, `src/faces/index.ts`, four lines of
  `src/faces/CONTRACT.md`, `tests/faces.look.night.test.ts`, and the strip tools `pipeline/faces/strip.ts`,
  `strip_sheet.py`, `strip_stills.py` as of 03da2667 (older than this branch's: no eyes' count, no `measureOnly`).

WHAT IS A TRIAL, STILL: e20e02dd (the cheeks keep the pulse's own number at a laugh's pulses on a row with words).
RULED by the lead at 4:26 PM MT: KEPT on `agent/faces`, not reverted; f33e8dd0 is never joined without it. Nothing of
362e804d's bake, f33e8dd0 or e20e02dd is on `main`.

WHAT THE JOIN OF THIS BRANCH MOVES ON THE PAGE (job 4; sent to the lead at 4:35 PM MT for the manager, M35: nothing of
`public/faces` joins before his word). MEASURED, main 7c7f3f10 against `agent/faces`:
- All 658 files of `public/faces` change bytes. 564 rows: only `made.rules` 1 to 2 (60f75c94), no curve. `index.json`.
  93 rows change curves: 81 Sal silent, 11 Sal voiced, 1 Vince voiced (C6.21). By commit: 1c7e0e6d (preset "open laugh"
  to FACE C) 92 rows; 362e804d C6.21; 60f75c94 the laughing rows' curves; f33e8dd0 and e20e02dd D1.14 and D2.10.
- Rows that differ in any channel by more than 0.01: 93. More than 0.05: 89. 0.1: 68. 0.2: 15. 0.3: 13. Largest: F1.02,
  F1.03, G5.r01 0.506; D1.r03 0.498; F1.04 0.435; D1.14 0.431; D2.10 0.384 (mouthUpperUpRight in 92 of the 93).
- The test `row_moods.json is what the script's how and to give today` passes on this branch since 362e804d (C6.21
  amused 0.9). `npm run faces -- moods` and `npm run faces -- --all` run again here: not one byte moves. What job 4
  alone owes the page is ONE file, C6.21.json (7c1d5488... to 86fa5676...).
- To make the two lists again: `git archive origin/main public/faces | tar -x -C <dir>`, then sha256 each file against
  the branch's, and decode each curve (base64, one byte a frame, value / 255) for the largest difference.

JOB 1, THE LOOK TEST ON THE SCENE'S BRANCH: TRACED, NOT OURS. MEASURED on `origin/agent/scene-sal` 8dfbd86d, seed 1987,
Sal, tick 53292: the head's aim point moved 3.74459 mm, allowed 3.73696 mm. The look's own step is 3.69821 mm (a look
begun 20 ticks into the look before meets the head at its fastest: 0.0495 of the 0.05 allowed). The other 0.04854 mm is
the engine's rounding of the three from-points to 0.1 mm (`tidy3` in `src/scenes/sal/puppet/system.ts`, `look()`).
`lookFromNow` is exact. With the three points written whole the night test passes on seeds 2, 1987, 3 (scratch copy).
ASKED of the lead (4:28 PM MT), who sent it to the engine's and the scene's owners: write `from.eyes`, `from.head`,
`from.shoulders` as given. It changes the nights' chains, so it is not in join 32 (the lead). `tests/faces.look.night.test.ts`
is not on `main` at all (only on `agent/faces`, `agent/core`, `agent/scene-sal`).

JOB 2, WHAT "TODAY" IS FOR D1.14. MEASURED: main's `public/faces/D1.14.json` is the bake of f4808c66. ONE commit lies
between it and 362e804d's file: 1c7e0e6d (the preset to FACE C). At the six pulses main against 362e804d: eyeWide 0.56 to
0.59 against 0.32 to 0.34; smile left 0.71 to 0.77 and right 0.52 to 0.55 against 0.79 to 0.85 both; upper lip up 0.16
left, 0.08 right against 0.51; cheekSquint 0.86 to 0.90 against 0.94 to 0.99; jaw, brows, frown, shrug, clench the same.
So block 1 of sheets 12 and 14 was NOT the page's laugh. SHEET 15 (sent 4:42 PM MT, for a fresh reviewer): D1.14 at its
six pulses, four blocks (1 = 362e804d, 2 = f33e8dd0, 3 = e20e02dd, 4 = MAIN's file), player's eye and front, R = a copy
of F1's top right panel. Its table holds every weight, the cigar's count and the eyes' count.

JOB 3, D2.38 HAS NO BEAT: NOTHING OWED, NOTHING BUILT (the lead accepted it, 4:38 PM MT). D2.38 has no sound (no cut, not
in `public/audio/manifest.json`); its file is `silent`, 1.2 s. `perform.mjs` step 5 gives a `sound_lead` a laugh stretch
only on a voiced row; the made-up pulses (`silentPulses`) are only for a silent WORDLESS row (55 rows carry beats that
way). 19 silent lines have a laugh lead and 0 beats (Sal 12, Donnie 7). `npm run faces -- --all` gives each its laugh and
beats when its cut exists. Proposal left with the lead for the scene's owner: if the shoulders must beat on a silent
laughing line, the scene reads `sound_lead` itself; the face file does not say a sound pulsed where there is none.

THE REVIEWER r25 ON SHEET 14 (STATED by the lead, 4:26 and 4:33 PM MT; the whole answer is in the lead's files):
"LAUGHS?" YES 8, IN PART 4, NO 0 of 12 in every block. Most of a laugh: blocks 1 (362e804d) and 3 (e20e02dd) share
first in 12 of 12; block 2 (f33e8dd0) third in 12 of 12; the deciding point the eye's opening and the crease under the
eye. Block 3 against 1: THE SAME. "No block comes near R in any group": R has a smile-shaped mouth with the corner level
with the upper lip, round pouches under the eyes, a whole round pupil, lifted arched brows; none of the 36 has one of
them. Faults that differ: the lower lid cuts about the lower half of the pupil in 1 and 3 and a quarter to a third in 2;
a black slit beside the cigar's end in 2c and 3c, not 1c; the upper lip steps over the cigar's top with a spike in 2e
and 3e, not 1e; the cigar's top outline wavy in 2 and 3, straight in 1.

WHICH CHANNEL MAKES EACH (MEASURED with the new eyes' count and the cigar's count; sent 4:42 and 4:46 PM MT):
- THE LID'S CUT IS cheekSquint, and the smile adds to it. Pupil faces hidden from the front, of 72, left and right eye,
  at moment a: block 1 43, 45; block 2 27, 26; block 3 52, 52; main 34, 31. One change at a time on block 3's face at a:
  cheekSquint 0.9 42, 41; 0.8 31, 32; 0.761 27, 26; 0.7 17, 17; 0.6 10, 11; 0.5 3, 2; 0.3 0, 0. eyeWide does not uncover
  the pupil (0: 51, 50; 0.59: 55, 55; 1: 55, 56): it lifts the upper lid only (gap 4.3 to 8.3 mm). Smile 0: 34, 34;
  0.5: 43, 44; 1: 55, 57. Brows 0: 45, 46; 1: 53, 53. So more cheek reads as more laugh (r24, r25) AND hides the pupil
  that R shows whole: on this head the two pull apart. That is the head's shape of the cheek (the head builder's K2), not
  a number of the bake.
- THE CIGAR'S FAULTS AT c AND e ARE THE CLENCH (1 in main and block 1; 0.776 in blocks 2 and 3, from job 4's line "the
  man's own shape takes the sheet's number too", FACE C's sheet 0.7). Points under the skin, all then top half: at c,
  block 1 14 (8); with block 3's clench alone 19 (12); jaw alone 14 (8); frown and shrug alone 14 (8); block 3 17 (11);
  block 3 with the clench at 1: 14 (8). At e: 15 (9); 18 (12); 17 (11); 17 (11); 18 (12); 15 (10). SHEET 15b holds the
  12 stills.

JOB 5, THE LAUGH BESIDE F1'S PANEL: ONE CHANGE AT A TIME. Every sheet below has D1.14 (or D2.10) at its pulses, the
player's eye and the front, R = a copy of F1's top right panel, a KEY kept apart and a TABLE of every weight, the cigar's
count and the eyes' count. All in `out/work/faces/sheets/` on this machine (git-ignored) and with the lead.
No jaw share above 1 was tried (ruled). The preset "open laugh" in sal.json was NOT touched (the lead, 4:50 PM MT: FACE
C's 0.7 stays the head's sheet number).

| Sheet | Blocks | Sent | MEASURED |
| --- | --- | --- | --- |
| 15 | D1.14: 1 = 362e804d, 2 = f33e8dd0, 3 = e20e02dd, 4 = MAIN | 4:42 PM | see job 2 above |
| 15b | D1.14 at c and e, one change at a time on block 1 | 4:44 PM | the cigar's faults go with the clench (above) |
| 16 | D1.14: 1 = MAIN, 2 = the trial e20e02dd, 3 = the trial with the clench at 1 | 4:47 PM | cigar points under the skin, all (top half), a to f: main 19 (11), 15 (11), 13 (7), 19 (11), 15 (9), 15 (11); trial 14 (10), 14 (10), 17 (11), 16 (11), 18 (12), 14 (10), deepest 6.13 mm at c; clench at 1: 14 (10), 14 (10), 14 (8), 15 (11), 15 (10), 14 (10), deepest 4.52 mm. The eyes' count is the trial's |
| 17 | D2.10 at its five pulses (0.3, 0.85, 0.967, 1.167, 1.75 s), the same three blocks | 4:52 PM | all (top half), a to e: main 21 (10), 16 (10), 16 (10), 19 (10), 19 (10); trial 14 (10), 17 (12), 17 (12), 14 (10), 17 (12), deepest 5.96 mm; clench at 1: 15 (11), 15 (10), 15 (10), 15 (11), 16 (11), deepest 4.42 mm. Pupil faces hidden from the front at a: main 17, 15; trial 38, 38 |
| 18 | D1.14: 1 = the clench at 1 (sheet 16's block 3), 2 = the same with the brows divided by 0.847 (1 at the biggest pulse) | 4:57 PM | cigar the same; pupil hidden from the front, a: 52, 52 against 53, 53; lids' gap 5.58, 5.09 mm against 5.86, 5.35 mm. STILLS ONLY: no bake of the brows before a reviewer has read sheet 16 (the lead) |

Main's count of 19 or 21 at some pulses holds 4 points that read 38 to 49 mm deep: they are far inside the head, not
at the cigar's top. Read the "top half" number for the top.

SHEETS 16T AND 17T: SHEETS 16 AND 17 DRAWN AGAIN ON T1's HEAD (the lead's word, 5:26 PM MT; sent 5:33 and 5:37 PM MT).
The same rows, moments, views, camera, layout and block order (1 = MAIN's file, 2 = the trial e20e02dd, 3 = the trial
with the clench at 1, which is weight for weight the file of `agent/faces` today); R the same copy; no title line on
the sheet. Head: `agent/blender-look` 43088b4b built in `/home/user/workspace/look`, film sha256
16c94a2b9aded27cb7c8ff1a45096a34d383e5b01c27e7ca3295fb2f2c593a30, rough
37c0516d8a115a9024d33bb5321a43a020f3290d94d0566aacbe6b01cbf7d696 (both in each key). MEASURED: 66 stills, 9 min 38 s of
Blender (9 s a still). Jobs: `out/work/faces/t1s/*.job.json`; the sheets, keys and tables: `python3
out/work/faces/t1s/make.py 16T` and `17T` (git-ignored, this machine; 20 s each). The counts on these stills equal the
count jobs of job 6 (compared by script).
- 16T, pupil faces hidden from the front (L, R of 72), a to f: block 1 16,14 / 23,15 / 0,0 / 14,11 / 2,0 / 21,15;
  blocks 2 and 3 33,33 / 33,33 / 4,4 / 24,24 / 9,9 / 32,33. Cigar's top half under the skin: block 1 11, 11, 8, 11,
  9, 11; block 2 11, 11, 12, 12, 12, 11; block 3 9, 9, 8, 10, 10, 9. Deepest of all points at c: block 2 6.09 mm,
  block 3 4.45 mm.
- 17T, a to e: block 1 9,4 / 0,0 / 0,0 / 10,8 / 7,4; blocks 2 and 3 21,23 / 0,0 / 1,1 / 15,15 / 13,14. Cigar's top
  half: block 1 11, 10, 10, 11, 11; block 2 11, 12, 12, 11, 12; block 3 11, 10, 10, 11, 11. Deepest of all points:
  block 2 5.90 mm (b), block 3 4.38 mm (a).
- 16T is with a fresh reviewer, r33, since about 5:35 PM MT (the lead: answers about 5:57 and 6:11 PM MT). What a
  reviewer reads in either sheet: UNKNOWN when this was written.
- IN SHEETS 15 TO 18 AND 16T THE STILLS a AND b OF THE TRIAL'S BLOCKS ARE THE SAME PICTURE. It is the row, not the
  tool (asked by the lead for r32, answered 5:37 PM MT). MEASURED: the weights at 0.2 s and 0.417 s are equal channel
  for channel in the trial's, the clench's and the brows' jobs, and the two stills have no pixel that differs in
  either view. The trial keeps the pulse's own number and D1.14's first two pulses have the same size. In MAIN's
  file the two moments differ in 14 channels.

THE CLENCH IS BUILT (the lead's word, 4:50 PM MT). It stood on its own side branch from 5:07 PM MT and is ON
`agent/faces` since the merge 70110b74 (5:28 PM MT, the manager's M89, above), in two commits so that either can be taken back alone. The lead: `RULES` stays 3 ("the file's own rule decides, not the count of files"); the
changed line in `tests/faces.thingout.test.ts` stays ("a changed claim that follows the ruling"):
- 9be776c3, CODE: `pipeline/faces/lib/perform.mjs`, step 5: the man's own shape (`sal_cigarClench`) is no longer taken
  from the sheet at a laugh; it holds the rest's 1 through the row. `RULES` 2 to 3. New test
  `tests/pipeline-faces.clench.test.ts` (10 tests). In `tests/faces.thingout.test.ts` the line that asked D1.r03 to let
  go of some clench at its pulses now asks it to hold the rest's at every tick (the ruling turned the claim round; told
  to the lead at 4:57 PM MT).
- 2551ea47, BAKE: `npm run faces -- --all`. MEASURED by decoding every channel of every file before and after: curves
  move in 13 files, all Sal's, in ONE channel, `sal_cigarClench`, from a curve to the one number 255: B2.r01, D1.14,
  D1.r01, D1.r03, D2.10, D2.106, D2.r02, F1.01, F1.02, F1.03, F1.04, F1.05, G5.r01 (lowest before: 0.702, 0.776 or
  0.851 by the laugh's size 1, 0.75, 0.5). The other 644 row files change by `made.rules` 2 to 3 only; `index.json`
  by its sizes and sums. In all 294 of Sal's files the clench is now 255. Against `main`: all 658 files, curves in the
  same 93 rows, the clench in none. The baked D1.14 and D2.10 are sheet 16's and 17's block 3, weight for weight.
- The two biggest laughs, where the clench stood lowest (0.702), counted with no picture drawn (the files before the
  bake against after, the cigar's points under the skin, all (top half), deepest mm): D1.r03 at its six pulses BEFORE
  18 (13) 4.81; 17 (13) 4.56; 18 (12) 6.65; 18 (13) 4.71; 18 (13) 5.18; 18 (12) 6.55; AFTER 15 (10) 4.29; 14 (10) 4.25;
  14 (8) 4.46; 15 (10) 4.28; 15 (10) 4.31; 15 (9) 4.36. F1.02 at its four BEFORE 17 (13) 4.56; 18 (13) 4.91; 19 (14)
  5.60; 19 (13) 6.29; AFTER 14 (10) 4.25; 15 (10) 4.29; 15 (10) 4.32; 15 (10) 4.35. No still of these two rows was
  drawn or read by anyone; the jobs are in `out/work/faces/sheet19/`.
- Taken back ALONE, either commit leaves the tests that read the baked files failing until `npm run faces -- --all`
  is run again. Taken back together: nothing to run.
- The tool that compares two bakes channel by channel: `node out/work/faces/five/chandiff.mjs <dir before> <dir after>`
  (git-ignored, this machine; 2 s). The manager's list made again: `out/work/faces/five/public-faces-main-to-2551ea47.sha256.tsv`.

WHAT THE BAKE CAN AND CANNOT MOVE OF THE FOUR THINGS r25 FOUND IN NO PICTURE (told to the lead, 4:42 and 4:47 PM MT):
- The lifted brows: the bake gives 0.79 to 0.85 at a pulse of D1.14 (the laugh's size times the sheet's 1); it could
  give 1 (sheet 18 shows it as stills). The forehead's lines are the head's.
- The whole pupil: NOT a number of the bake. Only less cheekSquint uncovers it, and less cheek read as less of a laugh
  (r24, r25). It is the head's cheek shape. The count a head's builder can run on any head, 5 s, no picture:
  a job json `{"head": "<film glb>", "views": ["player","front"], "size": [784,940], "acrossM": 0.18, "folder": "<out>",
  "measureOnly": true, "stills": [{"letter": "a", "shapes": {"cheekSquintLeft": 0.988, ...}, "cigar": "in"}]}`, then
  `.tools/blender/blender --background --factory-startup --python pipeline/faces/strip_stills.py -- job.json`; read
  `<out>/eyes.json` (`pupilHidden` of `pupilFaces`, `lidsGapMm`, `pupilSeenHeightMm` per eyeball and view). The number
  to beat on main's head: 52, 52 of 72 hidden from the front at D1.14's biggest pulse. Sent to head_builder_ten 4:48 PM.
- The mouth's shape (the corner level with the upper lip) and the pouches under the eyes: the head's shapes.

EVERY COMMAND OF THIS HOUR, WITH ITS TIME (MEASURED on this machine: 4 cores, 7 GB, no graphics card):

| Command | What for | Time |
| --- | --- | --- |
| `npm ci` | the packages | under 1 min |
| `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | Blender into `.tools/blender/` and Sal's head from this checkout | 4 min 0.5 s in all (of it the Blender download and unpack 60 s); 2 min 38 s with Blender in place (T1's head, in a worktree) |
| `npm run faces -- fetch` | the dictionary | 1 s |
| `npm run faces -- moods` | the mood rows | 0.4 s |
| `npm run faces -- --all` | the whole bake: 657 rows | 3.8 to 4.8 s |
| `npm run faces -- check` | the faces' check | 3.1 to 5.6 s |
| `npx tsc --noEmit` | types | under 1 min |
| `npx vitest run tests/faces tests/pipeline-faces` | both folders' tests | 13.4 to 14 s. On the pushed 983ecf1f: 14 files, 117 tests: 109 passed, 8 skipped (the body test: no body built here), 0 failed. On the local 2551ea47 (the clench pair): 15 files, 127 tests: 119 passed, 8 skipped, 0 failed. NOT while Blender draws: tests time out then |
| `npx tsx pipeline/faces/strip.ts --row D1.14 --faces <folder of row files> --at 0.2,0.417,0.533,0.65,0.9,1.467 --views player,front --name b1 --out <dir>` | a job of stills of one row out of any bake at asked seconds | 2 s |
| `.tools/blender/blender --background --factory-startup --python pipeline/faces/strip_stills.py -- <dir>/b1.job.json` | draws the stills; writes `cigar.json` and (new) `eyes.json` | 8.5 s a still (12 stills 100 s); with `"measureOnly": true` in the job 5 s for 24 faces, no still |
| `python3 pipeline/faces/strip_sheet.py b1.job.json b2.job.json b3.job.json --cols 6 --by view --beside <a copy of the panel> --name sheetN --out out/work/faces/sheets` | the sheet, full PNG, JPEG 1568 wide, its key apart | 10 to 20 s |
| `python3 out/work/faces/five/sheet_table.py <out.md> "<title>" <dir>/b1 "<what block 1 is>" <dir>/b2 "..."` (git-ignored, this machine) | the table that goes with a sheet: weights that differ, cigar's count, eyes' count | under 1 s |
| `node out/work/faces/five/chandiff.mjs <dir before> <dir after>` (git-ignored, this machine) | two bakes channel by channel: which files, which channels, by how much | 2 s |
| `git archive origin/main public/faces \| tar -x -C <dir>` | main's row files beside the branch's | 1 s |

JOB 6, THE HEAD BUILDER'S CHEEKS (K2): NOT STARTED, BY THE LEAD'S WORD (5:00 PM MT): K2 is not on `agent/blender-look`
and is not committed today (the manager: "K2 is not committed and none of the three laughs joins"). No bake was made on
a head that is not on its branch. What came on that branch instead: THE REST EYE T1, 43088b4b (5:18 PM MT, the manager's
M84): `pipeline/blender/sal/sal.json`, `restMix.eyeBlinkLeft` and `Right` 0.2 to 0.0, nothing else (`presets` equal to
its parent's). NOT joined to `main` when this was written.

T1 AGAINST THE FACES' CHECKS (sent to the lead 5:23 to 5:25 PM MT; MEASURED here unless said):
- The head: built in a worktree at 43088b4b (`/home/user/workspace/look` on this machine), 2 min 38 s. Film sha256
  16c94a2b9aded27cb7c8ff1a45096a34d383e5b01c27e7ca3295fb2f2c593a30, rough 37c0516d8a115a9024d33bb5321a43a020f3290d94d0566aacbe6b01cbf7d696:
  both equal the sums the lead gave (the builder's, STATED).
- NO BYTE of `public/faces` moves: all 657 rows of `agent/faces` 7a8f13c0 baked with its own sal.json carrying T1's
  two numbers (a scratch copy at `/tmp/t1look`, `npm run faces -- --all --look-from /tmp/t1look --out
  out/work/faces/faces-t1`): 657 of 657 files byte for byte the branch's. `npm run faces -- check --look-from
  /tmp/t1look --dir out/work/faces/faces-t1`: no FAIL. So no row's blink or lid value changes (lid channels in the
  files: eyeSquint in 460, eyeWide in 316, eyeBlink in 9). One record goes stale when T1 joins: the line of
  `pipeline/faces/records/bake.json` with the sum of sal.json; `npm run faces -- --all` writes it.
- No code or test of the faces reads `restMix` (only `build_head.py`). ONE test reads the built head:
  `FACES_HEAD_DIR=<T1's folder> npx vitest run tests/faces.head.test.ts`: 8 of 8 passed. Its count of eyeball points
  that show from the front, of 240 an eye: eyes open, film head, main's 128, 128, T1's 145, 145 (rough 124, 128
  against 146, 145); in the player's blink 0, 0 on both heads and both tiers. The head's own numbers in the file
  (`blinkShutAt` 1, 1; the eyes' turn) are the same on both.
- The same faces on the two heads, no picture drawn (`out/work/faces/t1/counts.md`, sent): pupil faces hidden from
  the front, of 72, left, right. The rest face: main's head 4, 4, lids' gap 10.85, 10.94 mm; T1's 0, 0, gap 13.01,
  13.59 mm. D1.14, the trial (and the clench at 1: the same eyes), a to f: main's head 52,52 / 52,52 / 13,14 / 39,40
  / 17,17 / 51,50; T1's 33,33 / 33,33 / 4,4 / 24,24 / 9,9 / 32,33. D1.14, MAIN's file: 34,31 / 39,35 / 6,4 / 30,25 /
  12,9 / 38,34 against 16,14 / 23,15 / 0,0 / 14,11 / 2,0 / 21,15. D2.10, the trial, a to e: 38,38 / 10,9 / 10,10 /
  32,32 / 28,27 against 21,23 / 0,0 / 1,1 / 15,15 / 13,14. D2.10, MAIN's file: 17,15 / 4,2 / 4,2 / 22,15 / 17,15
  against 9,4 / 0,0 / 0,0 / 10,8 / 7,4. Over the 33 faces and both eyes (computed): the lids' gap is 1.87 to 4.01 mm
  more on T1's head; fewer pupil faces hidden by 2 to 20 (the trial alone 8 to 19 in D1.14, 9 to 17 in D2.10). The
  order of the three blocks is the same on both heads. What a reviewer reads from it is UNKNOWN: NO STILL was drawn
  on T1's head.
- The cigar's top half under the skin: at most 1 point apart between the two heads in all 33 faces. The count of ALL
  points for main's file reads higher on T1's head at some pulses (D1.14 a: 19 against 27): the points far inside
  the head; why they move with the lids is UNKNOWN (the head builder's to say).
- The count jobs on T1's head are `out/work/faces/t1/*.job.json` (5 s each).

What a new head costs these checks, in numbers (MEASURED here unless said):
- Build the head: 4 min 0.5 s with the Blender download, 2 min 38 s without (`rebuild_all.sh --only=ict_facekit`
  in a worktree of the head's commit with `.tools` and `node_modules` linked in).
- The counts again, no picture: 5 s a job (`"measureOnly": true`), `"head"` set to the new file.
- The stills again, if a reviewer is to read them on the new head: 8.5 s a still. Sheets 15 (48 stills), 15b (12), 16
  (36, of which 24 are sheet 15's), 17 (30), 18 (24, of which 12 are sheet 16's): ALL are on main's head, sha256
  2a7f5f47... 114 different stills: about 16 minutes of Blender for all of them, 4 to 5 min for sheet 16 or 17 alone.
  If T1 joins, the reviewers' answers on the eyes in sheets 15 to 18 stand on a head the page will not have.
- The bake: 5 s, and it is needed ONLY if the head's commit changes a preset of `pipeline/blender/sal/sal.json` that a
  row reads. Then, until `npm run faces -- --all` is run: `npm run faces -- check` FAILS ("the same input gives the same
  file"), and `tests/pipeline-faces.laughjaw.test.ts` fails if "open laugh" changed its `jawOpen` or `cheekSquintLeft`.
- ONE THING SEEN ON THAT BRANCH TODAY (MEASURED by reading its sal.json): its "open laugh" is still main's (jaw 0.78,
  smile 0.9 and 0.65, cheek 0.8, eyeWide 0.7, upper lip 0.2 and 0.1), not FACE C (jaw 0.55, smile 1, cheek 0.9,
  eyeWide 0.4, upper lip 0.6), which is on `agent/faces` since 1c7e0e6d. Git will keep FACE C when the two meet,
  unless the head's branch edits those lines too; then it is the lead's call, not a builder's.

WHAT EACH REVIEWER SAID IN THIS HOUR (all STATED by the lead; the whole answers are in the lead's files):
- r25 on sheet 14: above.
- r28 on SHEET 16 (D1.14; block 1 = MAIN's file, 2 = the trial e20e02dd, 3 = the trial with the clench at 1; main's
  head). Both sendings are in the lead's files (`reviewer_r28.second.md`); what follows is this owner's short of it.
  "LAUGHS?" YES / IN PART / NO of 12: block 1 0 / 8 / 4; block 2 8 / 4 / 0; block 3 8 / 4 / 0 (IN PART at c and e in
  2 and 3: "the mouth open only 39 px"). Most of a laugh: 2 and 3 share first in 12 of 12, block 1 third in 12 of 12.
  Nearest to R, the whole: block 3 first in 10, tied with 2 in 2 (c, both views); "the 10 firsts of block 3 over block
  2 rest on the cigar's end in the mouth alone". Blocks 2 and 3 are the same pixels but for that patch (about 1,000 to
  1,500 pixels). THE EYES ALONE: block 1 most open in 12 of 12; blocks 2 and 3 are 6 to 11 px lower. R's opening is
  about 33 / 29 px at the stills' scale: block 1 at a, b, d, f (28 to 34 px) and blocks 2 and 3 at c, e (29 to 33 px)
  "stand at R's height"; blocks 2 and 3 at a, b, d, f (20 to 26 px) are less open than R. THE PUPIL: R's is whole;
  block 1 at a, b, d, f loses "about its lower two fifths"; blocks 2 and 3 there are "cut to a low cap, half or less".
  HIS FAULTS (part 4), in one block and not in another:
  - In block 2, NOT in 3: the cigar's top "as a hump in front of the upper lip, with a step where they meet" (a, b,
    d, f); a ragged spike and notch at the lip (e); a hump with a dip (c).
  - In block 3, NOT in 2: "upper lip lying over the cigar's top corner (skin over the cigar)" at a, b, d, e, f; a
    small square tab and notch in the cigar's top outline at c.
  - In blocks 2 and 3, NOT in 1: the lower lid "a straight ledge with a roll under it"; the left cheek's crease lumpy,
    ending in a thin hard dark line with a point; a hard straight slanting line low on the right cheek to the cigar;
    the upper lip cutting across the last tooth before the cigar; the lower lip rising to a point under the cigar; at
    c and e (front) the upper lid nicks the pupil's top; the two eyes unlike in height at d (front), 26 against 23 px.
  - In block 1 only: a dark two-pronged nick outside the left mouth corner.
  - In all 36: hard-edged blocks in the iris; the cigar's end an outline of straight pieces; the dark of the mouth
    open up to the cigar's left edge; a thin dark line from the right eye's outer corner.
  What R has and none of the 36: his list (c) is in his file; this owner did not short it.
- r31 on SHEET 17 (D2.10, the same three blocks, main's head; `reviewer_r31.first.md`, first sending, part 4 on
  faults NOT YET WRITTEN in it: UNKNOWN). "LAUGHS?" of 10: block 1 YES 0, IN PART 6, NO 4; blocks 2 and 3 YES 6, IN
  PART 4, NO 0 (IN PART at b and c: "mouth is a low slot"). Most of a laugh: 2 and 3 share first in 10 of 10. Nearest
  to R, the whole: 3, 2, 1 in 10 of 10; "3 stands before 2 only by the lip over the cigar's end". Block 3 against
  2: "THE SAME" as a laugh. THE EYES ALONE: block 1 most open in 10 of 10 (blocks 2 and 3 are 6 to 10 px lower). The
  lower lid cuts the pupil at a, d, e in all three blocks, more in 2 and 3 ("cut to half", "flat edge", 16 of 32 px
  left at a against 24 in block 1). In none of the 30: raised round cheeks, a pouch under the eye, the mouth's corner
  near the upper lip's level (28 to 55 px below in the 30), a strip of lower teeth, arched brows.
- r29 on the HEAD's sheet L (STATED by the lead, 5:26 PM MT; not this owner's sheet): T1 with the lower-lid trial m3
  "reads SMILES 2 of 2, LAUGHS 2 of 2, pupil whole, nearest to F1's laughing eyes"; T1 alone has the lower lid
  cutting the pupil with a straight edge in the smile and in face C. So the head moves from T1 to T1 WITH m3. It was
  not committed when this was written: the next head owner's first job. THE STILLS AFTER SHEETS 16T AND 17T ARE DRAWN
  ON THAT HEAD, when it is on its branch.
- r31's second sending on SHEET 17 (STATED by the lead, 5:35 PM MT; the file did not reach this owner): counts
  unchanged. Faults only in blocks 2 and 3: "the lower lid cuts away about half the pupil with a straight flat edge at
  a, d, e (16 to 20 of 32 px left; block 1 22 to 25)", the lower lid's edge pulled flat in all 10, the last upper
  tooth a sliver cut off by the cigar's end with a notch in the lip's edge, the left under-eye furrow forked and
  blotchy at a, d, e, two slanting creases on the right cheek above the cigar, a pinched crease up from the left
  mouth corner. Between 2 and 3 only the cigar's end differs (block 2: a hump above the lip's line, the lip stopping
  dead; block 3: the lip's skin across the corner in one straight slant, a slight swell of lower lip).
- r32's first sending on SHEET 18, the brows (STATED by the lead, 5:35 PM MT): both blocks YES 8, IN PART 4, NO 0;
  block 2 (the brows divided by 0.847) "a little more of a laugh in 8 of 12, never less"; brows 7 to 13 px higher,
  the forehead fold harder, "a hard line ending in a sharp point at the brow's upper edge" at a, b, d, f; nearer to
  R in brows and forehead together: neither in 12. The lead: NO RULING on the brows before its part 4. STILLS ONLY.
- Sheet 15: NO ANSWER had reached this owner: UNKNOWN. Nobody has read a still of D1.r03 or F1.02 after the
  clench bake. Nobody has read sheets 16T and 17T (below) when this was written.

THE EXACT NEXT STEPS FOR A FRESH OWNER (they hold over section 10 where the two differ):
1. Read the lead's log for the answers on sheets 15 to 18 and for the manager's word on `public/faces` (M35) before
   anything else. Nothing of `public/faces` is pushed or joined before that word.
2. The clench pair is on `agent/faces` (M89). Still owed for the day the branch is named for a join (the manager):
   a sheet of D1.r03 and F1.02 at their deepest pulse, before and after the clench bake, beside the copy of F1's
   panel (jobs: `out/work/faces/sheet19/`; D1.r03's deepest before the bake: its third and sixth pulse, 6.65 and
   6.55 mm; F1.02's: its fourth pulse, 6.29 mm), and a fresh reviewer's reading of the laugh beside F1. And the list for the manager
   again if a curve moves (`chandiff.mjs` against main's files; the sha256 list of 658 as of 2551ea47 is sent).
3. WHEN `main` MOVES WITH JOIN 32 (the lead: about 6:15 PM MT): the trap's steps are ALREADY DONE here against
   `origin/join/32` 814db8cfd554d008898967cdb1f141b6028ed12d (12ce44c2, d098bbc0). So: `TIP=$(git rev-parse HEAD)`,
   `git fetch origin`, the merge of `origin/main` with both messages, `npm run faces -- --all`, then
   `git diff --stat $TIP HEAD -- public/faces pipeline/faces pipeline/blender/sal src/faces` and `git status --short`
   must both print nothing. Do not push a merge of `main` before they do.
4. THE HEAD: sheets 16T and 17T are on T1's head (below). The head moves on to T1 with m3 (r29, above). When that
   head is on `agent/blender-look` and the lead says so: a worktree at its commit, `rebuild_all.sh
   --only=ict_facekit` (2 min 38 s), the count jobs of `out/work/faces/t1/` and the stills jobs of
   `out/work/faces/t1s/` with `"head"` set to the new film file, then `strip_sheet.py` and `sheet_table.py`; the key
   must name the head's two sha256. When a head's commit joins `main` and main is merged here: `npm run faces --
   --all`; `git status` should show `pipeline/faces/records/bake.json` alone if no preset a row reads has changed.
5. The brows (sheet 18) are STILLS ONLY. If a reviewer's answer and the lead's word ask for them: in `perform.mjs`
   step 5 the brows get the sheet's share times the laugh's size like every sheet shape; to reach 1 at the biggest
   pulse of a laugh of size 0.75 they need their own rule. One change, its own commit, its own bake, its own test.
6. The whole pupil, the mouth's shape and the pouches are the head's. Give the head's builder the count; do not turn
   the cheek down in the bake to show the pupil: both reviewers read less cheek as less of a laugh.
7. Job 1's request (the from-points written whole) is with the engine's and the scene's owners; when it lands,
   `tests/faces.look.night.test.ts` on the scene's branch should pass on seeds 2, 1987, 3. Nothing to change here.
8. Job 3: nothing owed. If the lead rules that silent laughing lines must carry beats, it is a new rule of the bake
   (19 rows), not a fix.

THE WHOLE SUITE, ONCE, ALONE (`npx vitest run`, nothing else running on the machine): MEASURED 5:05:14 to 5:17:36 PM MT,
12 min 22 s (741.60 s), on a2a73442 (`agent/faces` as pushed: `main` 7c7f3f10 merged in, WITHOUT the clench pair; the
head built here in `out/work/`, no body built). 163 files: 161 passed, 1 FAILED, 1 skipped. 1,726 tests: 1,701 passed,
1 FAILED, 24 skipped.
- THE ONE FAILURE, by name: `tests/sound.notebuy.test.ts` > "what may be bought on the note" > "the laugh's string is
  the script's, and the two rows are in the scene's order". It expects C6.21's `v4` to be "[laughing, caught off guard,
  quick] [laughs] Heh." and the script holds "[a real laugh, caught off guard, three beats] ...". NOT the faces': the
  sound's test against the script (the same one failure as the fourth owner's run at 3:06 PM MT).
- THE SKIPPED: `tests/faces.body.sal.test.ts` 8 of 8 (no body is built on this machine; `bash
  pipeline/blender/sal/make_body.sh quick` builds it); `tests/scene.sal.joined.test.ts` 13 of 14;
  `tests/scene.sal.played.test.ts`, `tests/scene.sal.loading.test.ts`, `tests/scene.sal.places.test.ts` 1 each (not
  the faces').
- THE WHOLE SUITE A SECOND TIME, alone, on e09d3aba (with the clench pair, BEFORE join 32 was merged in): MEASURED
  5:38:41 to 5:51:00 PM MT, 12 min 19 s (737.27 s). 164 files: 162 passed, 1 FAILED, 1 skipped. 1,736 tests: 1,711
  passed, 1 FAILED, 24 skipped. The one failure is the same one, by name: `tests/sound.notebuy.test.ts` > "what may be
  bought on the note" > "the laugh's string is the script's, and the two rows are in the scene's order". The skipped
  are the same 24 (`faces.body.sal` 8 of 8, `scene.sal.joined` 13, `scene.sal.played`, `.loading`, `.places` 1 each).
  Log: `out/work/faces/five/suite2.log`.
- NOT run as a whole after join 32 came in (12ce44c2, d098bbc0): UNKNOWN. What was run on that tip: SEE THE LAST
  LINE OF THIS PART.

THE LAST LINE OF THIS PART: THE BRANCH AS HANDED OVER (5:53 PM MT). `agent/faces` holds, in this order on top of
983ecf1f: the hand-over's commits (a2a73442, 7a8f13c0, f07be260), the clench pair by its merge (70110b74), the
contract's line (e09d3aba), join 32's tree 814db8cf (merge 12ce44c2), the revert of its revert (d098bbc0), and this
text. MEASURED on that tip at 5:52 PM MT, nothing else running: `npm run faces -- --all` moved no byte (4 s);
`npm run faces -- check`: no FAIL; `npx tsc --noEmit` exit 0; `npx vitest run tests/faces tests/pipeline-faces`: 15
files, 127 tests: 119 passed, 8 skipped (the body test: no body built here), 0 failed, 12.98 s;
`git status --short references/approved` printed nothing. `origin/main` was still 7c7f3f10.
NOT ON `main`, ANY OF IT, but C6.21's mood fix, which rides in join 32 from `agent/faces-c621` 5cfb37b2.

### 0.0 AFTER THE LEAD'S RULINGS OF 3:25 PM MT (written about 3:40 PM MT): this holds over 0.1 to 0.3 and section 10

Nothing here is called done: the laugh and the smile each go to a fresh reviewer again (the lead).

| Commit | What | MEASURED |
| --- | --- | --- |
| 036ffa29 | A laugh inside a line (`sound_mid`) is baked for a VOICED row, between the two words (0.3) | made-up voice: 3 bursts, 3 pulses; `tests/pipeline-faces.mid.test.ts` |
| d6d6a56a | The one long test of `tests/faces.test.ts` has a time limit of 20,000 ms (the lead's yes; 5,000 was the runner's default) | 3.4 s alone; no check changed |
| f33e8dd0 | JOB 4 WITH THE VOICE'S JAW: on a row WITH words the jaw the voice's loudness gives stays and the pulse's jaw lies on top (kit/14 lines 63, 64, 71 as the manager read them, M72). A row with NO word keeps the pulse's jaw alone. `perform.mjs`, the line `alone`. Test `tests/pipeline-faces.laughjaw.test.ts` (5 tests) | two row files moved: D1.14, D2.10. D1.14's jaw at its six pulses (0.2, 0.417, 0.533, 0.65, 0.9, 1.467 s): before job 4 0.639, 0.639, 0.176, 0.545, 0.298, 0.635; job 4 as pushed 0.412, 0.412, 0.125, 0.329, 0.176, 0.412; now 0.714, 0.714, 0.2, 0.604, 0.333, 0.71. D2.10's biggest: 0.639, 0.412, 0.714. Highest value in any row file: 1 (the closures' `viseme_PP`); highest jawOpen in these two rows 0.714; no value past the top before it is kept in (`pastTop` 0) |
| bb546b81, 9374d059 | Strip tools: `strip.ts --at <seconds>`; `strip_stills.py` counts the cigar's top half apart; `strip_sheet.py --cols 6 --by view` | sheet12 was made with them |
| 365c21bf | THE SMILE, request 1 ruled YES: `config/showcase.json` gains `faces.live.smileTakesAway` = `{ "mouthFrownLeft": 1, "mouthFrownRight": 1, "mouthShrugLower": 1 }`, the one key lent by the lead, on this branch; it reaches `main` only in a join the lead names. The key is one of `LIVE_KEYS` (39): a config without it is refused at the first face. `tests/faces.config.test.ts`, `tests/faces.smile.test.ts` | the broad run with the numbers of Dec 2 keeps its bytes; the smile drawn again with the key and no trial file: 8 pictures, 0 pixels differ from trial A's (sheet13) |

JOB 4 IS NOT JOINED AS IT WAS (the lead). The fresh reviewer r20 on sheets 5 to 8, STATED by the lead: D1.r03 laughs 4 yes,
5 in part, 3 no in both blocks; D1.14 the bake before job 4 nearer F1 on 7 pairs, job 4 on 0; in job 4's block skin
passes through the cigar's top with a ragged edge. Ruled: way (b) no (no jaw share above 1 for a pulse); way (c) YES
and built (f33e8dd0); way (a) is the head's owner's; way (d) not now. D1.r01: job 4 brings it nothing (the lead).
SHEET 12 (sent to the lead, for a fresh reviewer): D1.14 at its six pulses in three blocks (before job 4, job 4 as
pushed, job 4 with the voice's jaw), player's eye and front, a copy of F1's top right panel beside, key apart.

THE RAGGED EDGE AT THE CIGAR'S TOP, MEASURED with the strip tool (`out/work/faces/strips/jaw/cig.job.json`, head of `main`,
260 cigar points, 138 in its top half; "under" = points under the whole skin, then the deepest):
- D1.r03's biggest pulse (0.383 s): before job 4 15 under, 4.30 mm (top half 10, 3.76 mm). Job 4: 17, 4.56 mm (top half 13, 3.48 mm).
- One change at a time on the bake of before: clench 1 to 0.702 alone 19, 4.98 mm (top half 14). cheekSquint 1 to
  0.902 alone 15, 4.30 mm (top half 10): no change. Jaw 0.451 to 0.549 alone 14, 4.25 mm (top half 10).
  Job 4 with the clench back at 1: 14, 4.25 mm (top half 10). So at the pulse it is THE CLENCH.
- Between two pulses (0.3 s): before 14 under, 5.06 mm (top half 7, 3.88 mm). Job 4: 20, 7.12 mm (top half 13, 4.96 mm).
  Job 4 with the clench at 1: 13, 4.85 mm (top half 6). Job 4 with the frown and shrug of before back and the
  clench at 0.702: 23, 7.49 mm. So between pulses it is the clench too; the frown and shrug gone is not the cause.
- Which clench keeps the skin off: none takes every point out (the cigar stands between the lips: at rest 20 under,
  5.74 mm). At the pulse: clench 1 14 under (top half 10); 0.9 15 (11); 0.8 15 (11); 0.702 17 (13); 0.5 18 (14);
  0.3 20 (16); 0 23 (19). Only clench 1 gives the count of before job 4. The sheet's `sal_cigarClench` 0.7 is the
  head builder's number (FACE C); nothing was mended. D1.14's pulses on the same measure: before 15 under, 4.2 mm;
  job 4 17, 5.8 mm; with the voice's jaw 14, 3.9 mm at the three big pulses and 17 to 18, about 6 mm at the two small.

THE SMILE (reviewer r21, STATED by the lead): smiles today 0 yes of 10; trial A (request 1) 2 yes, 4 in part, 2 no of 8;
trial B (request 2) 4 yes, 2 in part, 2 no of 8. Request 1 is in (365c21bf). REQUEST 2 (`faces.live.smileMix` to FACE D)
is NOT in: it waits for the head's mends of what r21 names at full strength (the tooth row into the cigar's side, a
black wedge between the corner and the first tooth, sharp folds beside the nose, the iris cut flat by both lids, teeth
a thin even strip) and then a fresh reviewer again. The quarter strength read as the rest scowl in all three.
ASKED of the lead for the engine's owner: `src/core/required-keys.json` holds the other 38 names; `faces.live.smileTakesAway`
is not in it (not this owner's file).

THE RULE FOR A SILENT ROW (the lead, 3:25 PM MT): no made-up length. A silent row gets no laugh, lead or mid, until it
has a voice; a laughing face with no sound is not built. kit/14: the row "is re-made when the row gets a voice". So
A11.01, E2.05 and the 12 silent lines with a laugh lead (0.3) are not work owed: `npm run faces -- --all` laughs them
when their voices exist.

WHERE IT ENDS (the lead, 4:00 PM MT): sheet14 is with a fresh reviewer (r25). Nothing of the three blocks (before job 4,
f33e8dd0, the trial e20e02dd) is joined before its answer. `agent/faces` stays out of the next join. The fourth owner ended here.

THE EYES AT THE PULSES (the lead, 3:55 PM MT, on the fresh reviewer r24's answer on sheet12; written 3:58 PM MT).
r24, STATED by the lead: most laugh to least in all 12 groups: before job 4, then the voice's jaw (f33e8dd0), then job 4
as pushed. Against before job 4 the voice's jaw reads "LESS, by a smaller step, on the eyes only": openings equally tall,
eyes 4 to 7 px more open at every moment. RULED: neither job 4 as pushed nor f33e8dd0 is joined as it stands. Asked:
f33e8dd0's mouth with the eyes at the pulses no more open than before job 4.
- WHICH WEIGHTS (MEASURED in the row files of D1.14 at its six pulses, 0.2, 0.417, 0.533, 0.65, 0.9, 1.467 s; left and right
  the same): `cheekSquintLeft/Right` before job 4 0.941, 0.988, 0.675, 0.894, 0.729, 0.980; after it (60f75c94 and
  f33e8dd0 alike) 0.761, 0.765, 0.549, 0.698, 0.588, 0.761. `eyeWideLeft/Right` 0.318 before and 0.337 after at the
  first pulse only; the same at the other five (0.337, 0.271, 0.318, 0.282, 0.337). The brows the same way: 0.792 to
  0.847 at the first pulse only. eyeBlink and eyeSquint are 0 in all. D2.10's cheekSquint: 0.820, 0.651, 0.655, 0.847,
  0.808 before; 0.675, 0.463, 0.467, 0.631, 0.596 after; its eyeWide 0.267 to 0.302 at the first pulse only.
- WHY JOB 4 MOVED THEM: before, a pulse added the laugh kind's own `pulse.cheekSquint` 0.3 (times the laugh's size times
  the pulse's size) ON TOP of the sheet's share. Job 4 made a pulse shape the sheet names stop at the sheet's number
  (0.9), so at size 0.75 the cheek stopped at 0.76. The first pulse's eyeWide and brows rose because job 4 lets a pulse
  that comes before the laugh is fully worn reach its whole share (`Math.max(worn, beat)`).
- WHAT PUTTING THEM BACK COSTS, AND WHICH NUMBER MEASURES IT: this owner has NO measure of the skin at the cheek or of
  the lid against the ball. The numbers there are: the top of a shape (`faces.checks.maxShapeValue` 1; the cheek reaches
  0.988, `pastTop` 0); the cigar's points under the skin (the same as f33e8dd0 at the three big pulses: 14, 3.9 mm; 16
  against 15 at 0.65 s); and the head builder's STATED gap between the lids at the eye's middle (rest 11.7 mm; 6.1 mm
  with FACE C's weights on the head of `main`, cheekSquint 0.9; 5.2 mm at cheekSquint 0.9 alone). The gap at
  cheekSquint 0.988: UNKNOWN, not measured by anybody. r19 named the lower lid cutting the iris on the bake of before
  job 4, which is this cheek number. A measure of the lid's gap in `strip_stills.py` is the fifth owner's to add.
- BUILT AS A TRIAL, ONE COMMIT TO DROP OR KEEP ON THE LEAD'S WORD: e20e02dd, on top of 5d53be54. On a row WITH words the
  cheeks get the pulse's own number on top again (two lines of `perform.mjs`, step 5: `top` and `hold`). Two row files
  moved, D1.14 and D2.10, no other. D1.14's cheekSquint now 0.988, 0.988, 0.675, 0.894, 0.729, 0.984 (at or over
  before at every pulse); jaw as f33e8dd0. NOT put back: eyeWide and the brows at the first pulse (0.337 against 0.318).
  SHEET 14 (sent to the lead for a fresh reviewer): before job 4, f33e8dd0, e20e02dd. To drop it: `git revert e20e02dd`,
  `npm run faces -- --all`, commit the two row files.

OPEN FOR THE FIFTH OWNER, NOT TRACED BY THIS ONE: `tests/faces.look.night.test.ts` at seed 1987 FAILS ON THE SCENE'S BRANCH
(it passes on `agent/faces` 8f87be33 and on `agent/core` cc5d6ad8, MEASURED by the lead at 3:50 PM MT). STATED by the
scene's fourth owner at 3:59 PM MT: the cause is its own `src/scenes/sal/built/seconds.json` (the body's rows have other
lengths, so the night plays other starts); with `agent/core`'s copy of that one file the test passes. The tick: Sal, tick
53292, the head: a look that began 20 ticks after the look before it (53272), at the start of "shuffle" variant 2 under
line A2.03; the head's aim point moved 3.74459 mm in that tick, the test allows 3.73696 mm, over by 0.0076 mm (the
test's line 121: 0.0000076 against 0.000001). UNKNOWN: whether `lookFromNow` lets the head step a little more than its
own ease when a new look starts 20 ticks into the one before, or the test's allowance is too tight by its own rounding.
First step: play that night with the scene's `seconds.json` and print the head's from-point, the ease and the chord
at ticks 53272 to 53293. No test and no number was changed for it. The lead ruled it the scene's owner's to trace.

A QUESTION FOR THE HEAD'S TENTH OWNER AND THE FIFTH FACES' OWNER (the lead, 3:41 PM MT): the laugh's sheet number
`sal_cigarClench` 0.7 against clench 1 at the pulse (14 cigar points under the skin against 17, measures above). To be
TRIED AND SHOWN TO A FRESH REVIEWER, not decided by the count alone. The count is the tool's; nobody has said the
count is what a reviewer sees as the ragged edge. How to try it: a poses file with D1.r03's biggest pulse at clench
0.7 and at 1 (`out/work/faces/strips/jaw/cig.poses.json` has both), `strip.ts --poses`, the stills, one sheet by letter.

WHERE IT STANDS AT 3:55 PM MT (the lead): sheet12 is with a fresh reviewer (r24); the head's sheet E with another
(r23). Until both are read `agent/faces` is NOT joined, and nothing more is built on the voice's jaw. The lead passes
the `required-keys.json` line to the engine's owner. The notes line of the new key is in (the lead's yes).

Own tests on this state, alone: `npx vitest run tests/faces tests/pipeline-faces`: 13 files, 114 tests: 106 passed,
8 skipped (the body file, no body built), 0 failed.
THE WHOLE SUITE A SECOND TIME, alone, on 8f87be33 (`main` 7c7f3f10 merged in), 3:38 to 3:51 PM MT, 743.81 s (12 min
24 s): 162 files: 160 passed, 1 failed, 1 skipped; 1,723 tests: 1,698 passed, 1 FAILED, 24 skipped. The one failure
is not this owner's: `tests/sound.notebuy.test.ts`, "the laugh's string is the script's": it expects C6.21's old
string "[laughing, caught off guard, quick] [laughs] Heh." and the script has "[a real laugh, caught off guard, three
beats] ...". The faces test that timed out in the first run passed (its limit is 20,000 ms now). Log: `/tmp/whole2.log`.
The commits after 8f87be33 change one note line of the config and this file; own tests were run on them, the whole suite not.

### 0.1 What is on `agent/faces` from this afternoon, in order

| Commit | What | MEASURED |
| --- | --- | --- |
| 1c7e0e6d | Preset "open laugh" of `pipeline/blender/sal/sal.json` set to the head builder's FACE C (the one key lent); 92 row files baked again | check: no FAIL |
| 8c66b7ad, 26a2239c, bb73f239 | The look that turned in one tick: `lookFromNow(world, man, tick, config)` gives three from-points (eyes, head, shoulders); `FaceWorld` has `lookFromEyes`, `lookFromShoulders` (`Vec3` or null). Test `tests/faces.look.night.test.ts` (4 tests) | with the three points: head 0.0539 to 0.0597 rad a tick (allowed 0.1047), shoulders 0.0112 to 0.0117 (allowed 0.0194). The old kind, made by the test itself: head 0.741 to 0.758, shoulders 0.154 to 0.183 |
| 362e804d | C6.21's mood row baked again after addendum 013 changed its direction (amused 0.6 to 0.9). Ruled right by the lead | `tests/pipeline-faces` row_moods test passes |
| 03da2667, ecfc46cb, e6f0c6f5 | The strip tools: `pipeline/faces/strip.ts`, `strip_stills.py`, `strip_sheet.py` (section 9) | sheets 1 to 11 of today were made with them (`out/work/faces/sheets/`, git-ignored, all sent to the lead): 1 to 3 three laugh rows before job 4, 4 the body smile today, 5 to 7 the same rows before and after, 8 the peak with the cigar in and out, 9 and 10 the smile trials, 11 the four moods on the preset of before and of now |
| 60f75c94 | SAL'S LAUGH BY THE SHEET (kit/14 line 64). `pipeline/faces/wordless.json`, laugh kind: `"bySheet": { "hold": 0.45, "holdOfPulseShapes": 0.25 }`; `lib/perform.mjs` (RULES 2); only a man with his own head script (`ownSheet`) | D1.r03 (size 1), biggest pulse at 0.383 s: jawOpen 0.451 to 0.549 (sheet 0.55), sal_cigarClench 1 to 0.702 (sheet 0.7), cheekSquint 1 to 0.902 (sheet 0.9). Between pulses: frown 0.122 to 0, shrug 0.18 to 0. Its six pulses' jaw: 0.498, 0.549, 0.176, 0.498, 0.435, 0.251. Curves moved on 13 rows, all Sal's. check: every count as before; jaw follows loudness 30 of 30, lowest 0.645, median 0.78 |
| 2e51e1b8 | ADDENDUM 013, the face's part: a line whose timing record has no word gets no words (no mouth shape, no closure mark on a letter time) and wears the laugh its `sound_lead` and direction name over the whole cut. `recordHasNoWord` in `faces.mjs`; `tests/pipeline-faces.noword.test.ts` (6 tests) | made-up cuts of C6.21 of 1.4, 2.54 and 3.9 s. Today's shipped C6.21 has a word in its record: no row file changed |
| 6a904b32 | THE SMILE: optional `faces.live.smileTakesAway` (shape: share). The rest face's value of a named shape is lowered by body.smile times the share. `smileTakesAwayOf`, `restUnderSmile` in `live.ts`; `tests/faces.smile.test.ts` (6 tests) | key absent on `main`: the face player's output is as before. With `{ mouthFrownLeft: 1, mouthFrownRight: 1, mouthShrugLower: 1 }` (a trial, never committed): frown 0.3, 0.2, 0.1, 0 and shrug 0.45, 0.3, 0.15, 0 at body.smile 0.25, 0.5, 0.75, 1 (0.4 and 0.6 at every step without it) |
| eaee06af | THE CIGAR IN THE HAND: `BodyFace.thingOut`, optional, 0 to 1, left out 0. The man's own shapes (`sal_cigarClench`) are scaled by 1 minus it, last of all. CONTRACT request 11 answered. `tests/faces.thingout.test.ts` (6 tests) | 0, 0.5, 1 at rest: the whole clench, half, none. At every tick of the baked row D1.r03: the line's own clench times (1 - thingOut), the jaw unmoved. 0 or left out: the face of before |
| 41c3cdfd, then the merge of `main` 9012fed4 | Merges of `main`. The whole suite ran on e0dbc169 (41c3cdfd plus this file); after the merge of 9012fed4 (only `kit/` moved) the bake moved no byte | tsc clean; `npx vitest run tests/faces tests/pipeline-faces`: 91 passed, 8 skipped, 0 failed, 11 files; check: 0 FAIL |

JOB 4 AND JOB 5 ARE TRIALS (the lead, 3:02 PM MT) until a fresh reviewer has seen sheets 5 to 10 by letter.
A fresh reviewer (r19) saw sheets 1 to 4, the bake BEFORE job 4, without the key. STATED by the lead, its counts:
D1.r03, 12 pictures: laughs 0 yes, 4 in part, 8 no. D1.r01, 7 pictures: laughs 0 yes, 2 in part, 5 no. D1.14,
12 pictures: laughs 4 yes, 1 in part, 7 no. The body smile, 10 pictures: smiles 0 yes, 3 in part, 7 no. Note for the
ruling to come: job 4 took D1.14's jaw at its pulses from 0.639 to 0.412 (a lead of size 0.75 times the sheet's
0.55; before, the loudness jaw of the voiced line was added on top) and D1.r03's from 0.451 to 0.549. What the bake
would need to open further than the sheet's number, smallest first: (a) the sheet's own jawOpen raised by the head's
builder; (b) a jaw share above 1 in `wordless.json` `bySheet` (against kit/14 line 64 as read here: the lead's or the
manager's to allow); (c) the loudness jaw left on top of a voiced laugh (take out the rule `alone` in `perform.mjs`);
(d) a laugh lead of size 1. None was changed.
WHAT MOVES THE LOWER LID AT A PEAK (the reviewer named the lower lid cutting the iris): MEASURED in the row files at
the pulses: eyeBlink 0, eyeSquint 0; cheekSquint 0.94 to 1.0 before job 4, 0.902 at D1.r03's biggest pulse now, 0.70
to 0.77 on D1.14 now. So it is the head's cheekSquint shape at the sheet's 0.9. The number is the sheet's, the shape the head's.
Faults the reviewer listed that are the head's, not ours: the lip cutting a step into the cigar, a black wedge at his
right mouth corner, one flat band of upper teeth and no lower teeth, a pale block on each iris.

THE HEAD IS MOVING UNDER THESE NUMBERS (STATED by the head's builder, not on `main`): `agent/blender-look` 1470e734
(brows raise less) and, local to him at 3:07 PM MT, 3948d417: cheekSquint lifts the cheek less and closes the lids
less (the gap between the lids at the eye's middle, rest 11.7 mm: 8.0 mm with FACE C's weights, was 6.1; 7.1 mm at
cheekSquint 0.9 alone, was 5.2). No preset and no weight of ours is touched by either. Every still of today is on
the head of `main`; draw them again when a new head is joined (section 10, E).

### 0.2 What waits on somebody else

- CONFIG REQUEST 1, sent to the lead (held by the lead until the reviewer's answer on sheets 9 and 10): key `faces.live.smileTakesAway`, old value absent, new value
  `{ "mouthFrownLeft": 1, "mouthFrownRight": 1, "mouthShrugLower": 1 }`. Until it is on `main` a body
  smile is laid on top of the frown 0.4 and the shrug 0.6. After it: add the key to `LIVE_KEYS` in
  `live.ts` and to `tests/faces.config.test.ts`.
- CONFIG REQUEST 2, sent to the lead as a choice, not asked for by this owner: `faces.live.smileMix`
  to the head builder's FACE D (mouthSmile 1.0, cheekSquint 0.6, mouthUpperUp 0.3). Drawn on sheet10.
- The engine's two places for the look (`lookFromEyes`, `lookFromShoulders` written by the engine):
  the engine owner's, on `agent/core` 79589ca5 (STATED by it). Not checked by me on `main`.
- Addendum 013's new cut of C6.21 and its timing record: from `/root/sound_buyer_six` (started 2:50 PM MT; it sends
  the record's path and shape). When they are on its branch: `npm run faces -- --all`, then one sheet of the row's
  stills at the jaw's turns as sheet 1 was made (`strip.ts --row C6.21`), with the laugh's pulses found in the cut
  (count, times, sizes: the `beat` accents of the row file). NOT DONE: the cut had not come when this was written.
- `body.thingOut` and the shoulder beat from `face.breath.beat`: told to `/root/sal_scene_three` and `/root/sal_body_six`;
  theirs to set and to play.
- The head's mount at 1.18 (B258, B262): `src/faces/body.ts` was NOT changed this afternoon, so no
  test for 1 and 1.18 was added. What the code does with it was sent to the lead in the first message
  (STATED there). `moveOwnThing`'s `atTheHold` must set the cigar's size when the head is larger. The
  faces' check reads the head FILE at scale 1; its closure tolerance is a share of the open gap, so a
  larger drawn head does not change a pass or a fail (lips' openings in mm are 1.18 times larger on it).

### 0.3 What is not done (the list starts section 10)

- THE TWO `sound_mid` LAUGHS, A11.01 ("laughs" after word 3) and E2.05 ("chuckles" after word 8): a fault by
  Brandon's own words (the lead, 2:44 PM MT). HALF DONE. Built (the commit "A laugh inside a line"): for a VOICED
  row the bake takes the quiet between that word and the next from the voice's own timing, seeks the pulses there
  and laughs by the sheet (`perform.mjs`, step 5; only a sound that wears a sheet face; a sigh or a scoff is left).
  MEASURED on a made-up voice (`tests/pipeline-faces.mid.test.ts`, 7 tests; `node out/work/faces/mid_measure.mjs`):
  3 bursts in the quiet give 3 pulses; at them, against the same line with the laugh taken out of the script:
  jawOpen 0.302 to 0.412 (size 0.75 times the sheet's 0.55), mouthSmile 0.388 to 0.847, cheekSquint 0.353 to 0.765,
  mouthFrown 0.243 to 0.063, sal_cigarClench 1 to 0.776; the words keep their closures; half a second away the
  face is the plain line's. NOT DONE: both rows are SILENT today (no voice is bought), so on the page they still
  show no laugh: there is no sound to seek in, and the made-up timing leaves 7 frames (0.117 s) between the two
  words. A silent line's length is the talk's (`src/talk/captions.ts`, `talk.silentCharactersPerSecond`), not the
  face's to stretch. Their records now say so (`laughInsideTheLineNotBaked`). When their voices are bought,
  `npm run faces -- --all` laughs them by itself; then measure the real rows and draw a sheet of each.
- The 12 silent lines of Sal with a laugh lead get no laugh on the face: `perform.mjs` laughs a lead
  only when the row is voiced (`else if (voice && row.sound_lead)`). Their ids: A10.13, B12.09, C15.03, D2.30,
  E3.02, E5.04, H2.03 (chuckles); B12.12, B13.05 (laughs); D2.38 (starts laughing); D2.41, G5.04 (wheezing).
  14 more silent lines of Sal carry another lead (sighs, exhales, grunts, groans, inhales sharply, clears throat).
  What the bake needs: a made-up length for the lead (a number for each kind in `wordless.json`), the words
  pushed later by it (today the first word starts at frame 5 of 60), the row longer by it, and made-up pulses
  as a silent wordless row has (4 at 0.2, 0.383, 0.567, 0.75 s). When the voice is bought the real pulses take their place.
- No still of the lips with the clench at 0 was judged (sheet 8, picture d, has one at a laugh's peak).
- Vince and Donnie have stand-in rest faces and stand-in presets (no jawOpen in their "open laugh"):
  left as they are, on purpose. The three rows on the service's timing (A5.07, C6.21, D1.13) ship as they are.
- Whether teeth show at a laugh's peak: UNKNOWN, no measure of teeth exists here. Nobody judged a still.

## 1. What is pushed

Tip of `agent/faces`: the commit that holds this file. Under it: 00cc082, the code as tested (item 5), on a50f04b, the merge of origin/main c9eda71 (join 27). After 00cc082 only this file changed, and `main`'s records (`kit/`) were merged in three times.

| What | Where | State |
| --- | --- | --- |
| Blender's stills move the cigar as the game moves it | `pipeline/faces/sheet_frames.py`, `pipeline/faces/README.md` (part "The cigar in the stills") | The lead's ruling of 8:20 AM MT. The cigar rides by the head file's `extras.rideM` unless a job says `"ride": false`. Every pair of reviewer stills before 8:20 AM MT was drawn with the cigar at rest, which the game never draws (section 4) |
| Large stills of the mouth, with counts | `pipeline/faces/mouth_stills.py` (Blender), `pipeline/faces/mouth_sheet.py` (`render`, `measure`, `sheets`) | New. Chosen frames of a row on one or two heads, the mouth drawn large, the part of each pixel known, counts of what shows under and over the cigar, sheets with neutral names and a key file (section 4) |
| A bench clip of a row, stepped beside smooth | `pipeline/faces/player_clip.mjs` | New. The head alone on the bench page, with the row's sound. Not the kit's clip of Review stop 1 (section 8) |
| A man's four faces beside a copy of his sheet | `pipeline/faces/four_faces.py` | New. Lays the head builder's four stills beside a COPY of F1; refuses a sheet under `references/approved/` |
| `bodyOf` and `applyBody` on Sal's real body | `tests/faces.body.sal.test.ts` | New. 8 of 8 on the film and the rough body file (section 7). Skipped, and it says so, where no body is built |
| `faces.live.neckShare` read from the config (Decision B96) | `src/faces/live.ts` (`LIVE_KEYS`, 38 names: the 37 and this one), `src/faces/body.ts`, `tests/faces.config.test.ts`, `tests/faces.body.test.ts`, `CONTRACT.md` sections 10 and 11 | Done after join 27. `bodyOf(man, root, { config })` reads it through `liveOf(config)`; a caller's own `{ neckShare }` still wins; neither given, or a config without the key, is refused by name; changing it changes no face byte (MEASURED) |
| The records on `main`'s own head | `pipeline/faces/records/bake.json`, `choice.json`, `score.json` | Written on the head built from `main` c9eda71 itself, no `--look-from` (section 3). `score.json` is written only by `npm run faces -- score`; it dated from the first owner's head and was run again |
| Everything of the second owner | sections 1 of the file before this one (git: 03cdb24) | On `main` since join 26 or on this branch: the live layer on the config, `shippedHeadUrl` (B91), `body.ts`, `--look-from` with a whole path, the jaw's INFO line, the player's sheet |

Nothing outside `src/faces/`, `pipeline/faces/`, `public/faces/`, `tests/faces*` and
`tests/pipeline-faces*` was edited. No line was added to `package.json` (the new tools are run with
`node` and `python3`, like `choice.mjs`). No paid service was called and no credential was used.
`git status --short references/approved` printed nothing before every commit.

## 2. What is not pushed, and what is not done

- Nothing of the order of work is left unpushed. Item 5 is on the branch (00cc082). The branch is
  not on `main`: the join is the lead's.
- Everything under `out/work/faces/` is git-ignored and lives on this machine only: the stills, the
  sheets, the clips, the four faces. All of it went to the lead as attachments. Every one can be made
  again with the commands of section 9. Scratch worktrees on this machine, gone with it: `/tmp/look_new`
  (blender-look 7e4cad5), `/tmp/look_old` (1db259f), `/tmp/look_main` (main f7d299f), `/tmp/join27`
  (scratch/join27, never pushed to), `/tmp/look_collar` (blender-look c2997c4f, its head inside), `/tmp/head_1a5d7a5`
  (the built head of 1a5d7a5e). `out/work/look/ict_facekit/` of the clone holds the head built
  from `main` c9eda71; `out/work/sal/` holds Sal's body built from it.
- THE HEAD OF JOIN 27 IS THE HEAD OF `origin/agent/blender-look` 7e4cad5 (MEASURED: the same bytes,
  film sha256 c625a318819a752b). The reviewers of sets K and R named, on that head, an opening over
  the cigar with teeth seen through it at frames 49, 131 and 178 (STATED by the lead, 8:29 AM MT).
  The lead chose (B125): the cigar rests on the lower lip at the corner, as F1's laugh shows it; no
  slit under it at any row; the opening over it is printed, not barred. That is the head's builder's
  to make. When he sends a changed head, the ten frames drawn the game's way are the check (section
  10, step 3). Nothing in my folders changes for it.
- The three rows on the service's timing, A5.07, C6.21 and D1.13, ship as they are (ruling B48, the
  manager's M33): not failed, not remade, left out of every score. MEASURED: `check` says "69 on
  timing that passed the check; 3 on the service's timing as it came".
- Vince and Donnie have stand-in rest faces (`pipeline/faces/moods.json`; `rest.ts` gives them all 0)
  and no head. Left as they are, on purpose. `check` prints NOT RUN for their heads. Their 42 voiced
  lines are baked and not scored on a mesh.
- No man's scene calls `faceAt`, `applyFace`, `bodyOf`, `applyBody` or `moveOwnThing` yet (MEASURED by
  search: no file outside `src/faces/` calls them).
- `?mode=face` on the public page loads no head until the Look lock ships one (section 8).
- While the cigar is in a hand the lips keep the clench of the rest face: not handled; asked of the
  head's builder by the second owner (CONTRACT.md, section 10).
- The numbers of `faces.live` are starting numbers. No reviewer has judged one.

## 3. Sal's head as it stands: 7e4cad5, which is join 27's head

Built by me from `origin/agent/blender-look` 7e4cad5 in a scratch worktree with
`bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit`: 2 min 54 s on 4 cores. Film sha256
c625a318819a752b (7,402,392 bytes), rough 0fc87c21a1c41e29. The head built from `scratch/join27`
4e013e0a has the same bytes (MEASURED). The tip of `origin/agent/blender-look` moved to 5700592 after
it; MEASURED: the two differ in `HANDOVER.md` only.

All MEASURED today, beside 1db259f (the second owner's numbers, section 12a):

| | 1db259f | 7e4cad5 (join 27) |
| --- | --- | --- |
| Head gate (`tests/faces.head.test.ts`), nothing loosened | 8 of 8 | 8 of 8 |
| Check: closures; lip to teeth by height (lips also shut on) | 31 of 31; 25 of 25 (6) | 31 of 31; 25 of 25 (6) |
| Check: the jaw follows the loudness (least 0.5) | PASS, 30 of 30, lowest 0.66, median 0.782 | PASS, 30 of 30, lowest 0.66 (D2.84), median 0.782 |
| Where the check reads the jaw | point 966, 37.87 mm under the lower lip | point 966, 37.87 mm under; `jawOpen` moves it 57.82 mm (33.38 down); lifted most by `mouthShrugLower`, 8.46 mm |
| Choice on D1.79, letters | 3 of 3, 2 of 2, jaw 0.715, passes | 3 of 3, 2 of 2, jaw 0.715, passes |
| Choice, model | 1 of 3, 2 of 2, 0.229, fails | 1 of 3, 2 of 2, 0.229, fails |
| Choice, hybrid | 3 of 3, 2 of 2, 0.315, fails | 3 of 3, 2 of 2, 0.315, fails |
| Rough blink: points of an eyeball that show, open left / right | 126 / 126 | 124 / 128 (WORSE on the left) |
| The builder's own tool `pipeline/blender/look/cigar_skin.py`, run by me: `viseme_O`, points of the cigar under the skin | 0 | 4, deepest 8.73 mm (WORSE) |
| The same, `viseme_U`, deepest | 6.27 mm | 12.44 mm (WORSE) |
| The same, `jawOpen` 1, the cigar's nearest skin | 9.97 mm | 4.70 mm |

The bake against 7e4cad5's look gives the same bytes as `public/faces/` on `main` for all 657 rows
(MEASURED: the bake reads names and the rest face, never the mesh). 657 of 657 rows have a file; top
value 1; 654 closures keep a step of their own at all 4 starts; the same input gives the same file.

ON `main` ITSELF (c9eda71, join 27), MEASURED at 8:44 to 8:46 AM MT: the head built from `main` has
the same bytes (film c625a318819a752b, rough 0fc87c21a1c41e29; about 2 min 40 s). `npm run faces --
--all && npm run faces -- check && npm run faces -- choice` with no `--look-from`: exit 0, the numbers
of the right column above, line for line; no row file of `public/faces/` changed. The records are
committed (00cc082). The lead's own run of join 27: 1,262 tests passed and 14 skipped in 111 files (STATED).

`main` before join 27 (f7d299f, c97dfa9) builds another head: film sha256 04a336883d6ead83. On it the
jaw check FAILS, 29 of 30, lowest 0.47, median 0.702, read at point 964, 7.59 mm under the lip
(MEASURED). That is why join 27 carries a new head.

THE FIRST COLLAR HEAD, `origin/agent/blender-look` 1a5d7a5e (the head's fifth builder, pushed 8:50 AM
MT; not joined). Built here in 2 min 39 s: film sha256 69f9704d497ef8f6 (7,291,176 bytes), rough
f139ec3aa7fb162c. MEASURED beside 7e4cad5 (= 5700592e = `main`), a worse number first:
- WORSE: the head gate's print, film, at `jawOpen` 1 the cigar ends 7.4 mm from the 24 skin points
  nearest it (was 0.0); rough 5.3 mm (was 1.6). The gate's rule passes both; nothing loosened.
- WORSE: `cigar_skin.py`, film: at `jawOpen` 0.25, 3 of 260 cigar points under the skin, deepest
  11.26 mm (was 0); at `viseme_U` the nearest outside point 0.56 mm from the skin (was 2.39); at
  `jawOpen` 1 3.49 mm (was 4.70).
- Smaller: `viseme_O` 0 points under the skin (was 4, deepest 8.73 mm); `viseme_U` deepest 9.09 (12.44).
- Head gate 8 of 8. Film blink 128 / 128 then 0 / 0; rough 124 / 128 then 0 / 0: the same.
- Film cigar rides on 47 shapes (46), longest 24.8 mm at `mouthRight` (24.7 at `jawOpen`); at `jawOpen`
  1 it moves -0.6, -13.9, -10.7 mm (0, -20.8, -13.3). Rough: 33 shapes, longest 17.5 mm at `jawOpen`.
- The bake: 0 of 657 row files differ. Check and choice: the same numbers, line for line.
The ten frames on it are in section 4.

THE SECOND COLLAR HEAD, c2997c4f (the collar fades from 2 to 14 mm, was 6 to 12; STATED by the
builder, 8:58 AM MT; not joined). Built by me unasked at 9:03 to 9:05 AM MT, 2 min 40 s: film sha256
83e3de3a0af50348 (7,292,600 bytes), rough f923ae9102f3bd30. MEASURED: head gate 8 of 8; film at
`jawOpen` 1 the cigar ends 7.5 mm from the 24 nearest skin points, rough 5.3; `cigar_skin.py`:
`jawOpen` 0.25: 3 of 260 under the skin, deepest 11.25 mm; `viseme_U`: 6 under, deepest 9.04 mm,
nearest outside 0.57 mm; `viseme_O`: 0 under; `jawOpen` 1: nearest 3.54 mm; the bake: 0 of 657 row
files differ; check: no FAIL, closures 31 of 31, lip to teeth 25 of 25, jaw 30 of 30, lowest 0.66,
median 0.782. Choice not run on it. Its ten frames are in section 4. The builder asked that the
reviewers' pair stay 1a5d7a5e beside 5700592e.

## 4. The cigar in the stills, and what the ten frames show (item 2)

THE FINDING, MEASURED: `pipeline/faces/sheet_frames.py` drew the head's shapes and left the cigar where
it rests. The face player moves the cigar by the head file's `extras.rideM` at every step. So every
still of every reviewer pair before 8:20 AM MT shows a cigar the game never draws. The lead ruled at
8:20: reviewers get the game's way; the tool now does that when nothing is asked; the earlier pairs
stay in the record only. `pipeline/faces/README.md` says so.

THE TEN FRAMES of D1.79, the letters' way: 49, 52, 63, 68, 87, 131, 167, 170, 174, 178. Drawn at 8
pixels a millimetre, each still 760 by 520, pasted unscaled into the sheets. The lips' opening is 406
pixels wide at the narrowest (frame 68) and up to 710. (At 5.5 pixels a millimetre frame 68's opening
was 280 pixels: too small for the brief's 400.) The sheets are at most 1,568 pixels wide.

MEASURED on the drawn frames, the game's way, pixels of the inside of the mouth that show:

| Frame | Under the cigar, 1db259f | Under, 7e4cad5 | Over the cigar, 1db259f | Over, 7e4cad5 (WORSE on every frame) |
| --- | --- | --- | --- | --- |
| 49 | 8,503 | 933 | 907 | 8,709 |
| 52 | 755 | 45 | 164 | 613 |
| 63 | 1,608 | 57 | 381 | 1,404 |
| 68 | 1,093 | 117 | 11 | 249 |
| 87 | 2,202 | 84 | 302 | 2,067 |
| 131 | 11,220 | 1,657 | 1,263 | 10,837 |
| 167 | 123 | 36 | 38 | 161 |
| 170 | 62 | 24 | 25 | 131 |
| 174 | 3,021 | 118 | 544 | 2,833 |
| 178 | 11,380 | 1,621 | 1,160 | 10,814 |

With the cigar left at rest (the old way) the counts under it are the same on the two heads within
0.5 % (frame 49: 16,631 and 16,606): the old stills could not show the difference between the heads.
The groove under the lower lip, steepest side: 52: 7.80 to 7.17; 63: 7.53 to 7.13; 87: 7.74 to 7.13;
174: 7.35 to 6.89; WORSE at 167: 5.56 to 6.40; 170: 3.82 to 5.16; frame 68: 1.38 to 2.54.
The cigar's move at frame 49: 9.6 mm down and 7.5 mm back on 7e4cad5; 4.4 down, 6.2 back and 2.0
sideways on 1db259f. Every number: `out/work/faces/mouth8/numbers.txt` and `numbers.json`.

THE SHEETS that went out: sets K and R (the game's way; in K the upper picture of each frame is the
older head, in R the newer: `key-K-R.json`), and sets D and W (the cigar at rest, record only).
THE REVIEWERS OF K AND R, STATED by the lead at 8:29 AM MT: asked which head shows "fewer things
that look broken", of 20 answers: the newer 11, the older 2, no difference 7. Both saw the older
head's cigar higher and at or through the upper lip. Both saw on the newer head an opening over the
cigar with teeth seen through it at 49, 131 and 178. Then B125 (section 2).
STATED by the lead from the head's builder (his tool `pipeline/blender/look/cigar_hold.py`): in the
294 files of Sal in `public/faces/` `jawOpen` never passes 0.64 while `viseme_aa`, `E`, `I`, `O`, `U`,
`PP`, `FF`, `RR` reach 1.0. Not measured by me.

THE TEN FRAMES ON THE FIRST COLLAR HEAD (asked by the lead at 8:55, sent 9:00 and 9:02 AM MT).
1a5d7a5e beside 5700592e (whose stills are those of 7e4cad5: the same head bytes), the game's way.
Two pairs went to the lead; he names them for two fresh reviewers; which pair goes out is his.
- Sets G and N, 8 pixels a millimetre, the scale of K and R (`out/work/faces/mouth9/`; in G the upper
  picture is 5700592e, in N the collar head). At this scale the lips' opening at frame 68 is 388
  pixels on the collar head (406 on 5700592e): under the brief's 400.
- Sets H and V, 8.4 pixels a millimetre (`out/work/faces/mouth9b/`; in H the upper picture is
  5700592e, in V the collar head): frame 68 is 408 and 426 pixels; the widest opening 732 of 760.
MEASURED at 8 pixels a millimetre, 5700592e to 1a5d7a5e:

| Frame | Under the cigar, before | Under, collar (LARGER on 9 of 10) | Over the cigar, before | Over, collar (smaller on 10 of 10) | Groove, steepest side, before to collar |
| --- | --- | --- | --- | --- | --- |
| 49 | 933 | 1,122 | 8,709 | 1,213 | 6.52 to 6.96 (steeper) |
| 52 | 45 | 76 | 613 | 224 | 7.17 to 7.40 (steeper) |
| 63 | 57 | 199 | 1,404 | 545 | 7.13 to 6.93 |
| 68 | 117 | 338 | 249 | 55 | 2.54 to 2.78 (steeper) |
| 87 | 84 | 218 | 2,067 | 461 | 7.13 to 7.36 (steeper) |
| 131 | 1,657 | 1,649 | 10,837 | 1,350 | 5.89 to 6.34 (steeper) |
| 167 | 36 | 69 | 161 | 64 | 6.40 to 6.68 (steeper) |
| 170 | 24 | 49 | 131 | 49 | 5.16 to 5.30 (steeper) |
| 174 | 118 | 321 | 2,833 | 760 | 6.89 to 6.68 |
| 178 | 1,621 | 1,712 | 10,814 | 1,295 | 6.55 to 6.37 |

THE SAME TEN FRAMES ON THE SECOND COLLAR HEAD, c2997c4f, drawn unasked at 8 pixels a millimetre
(`out/work/faces/mouth9c/`, with sheets set-P, upper picture 5700592e, and set-Y, upper picture
c2997c4f, and `key-P-Y.json`; not sent to reviewers). MEASURED, 5700592e / 1a5d7a5e / c2997c4f:
under the cigar: 49: 933 / 1,122 / 806; 52: 45 / 76 / 115; 63: 57 / 199 / 151; 68: 117 / 338 / 274;
87: 84 / 218 / 252; 131: 1,657 / 1,649 / 1,015; 167: 36 / 69 / 63; 170: 24 / 49 / 45; 174: 118 /
321 / 229; 178: 1,621 / 1,712 / 1,090. So against 5700592e it is LARGER on 7 of 10 (52, 63, 68, 87,
167, 170, 174) and smaller at 49, 131, 178; against 1a5d7a5e it is LARGER at 52 and 87.
Over the cigar: 49: 8,709 / 1,213 / 1,107; 52: 613 / 224 / 245; 63: 1,404 / 545 / 488; 68: 249 / 55
/ 37; 87: 2,067 / 461 / 467; 131: 10,837 / 1,350 / 1,069; 167: 161 / 64 / 61; 170: 131 / 49 / 46;
174: 2,833 / 760 / 662; 178: 10,814 / 1,295 / 1,051. The groove's steepest side on c2997c4f: 6.99,
7.42, 6.95, 2.17, 7.39, 6.50, 6.69, 5.30, 6.92, 6.40 (frames in order). Frame 68's opening: 390 pixels.

Pale pixels under the cigar on the collar heads: 0 on every frame. The cigar's move at frame 49: 5.9
mm down, 6.7 back, 2.4 sideways (before: 9.6 down, 7.5 back). At 8.4 pixels a millimetre every frame
goes the same direction (`mouth9b/numbers.txt`). What the reviewers say of it: not told to me yet.

## 5. The player's sheets on 7e4cad5 (item 3)

`node pipeline/faces/player_sheet.mjs --row <id> --note "head of 7e4cad5"`, 2 min 6 s and 2 min 0 s a
row. MEASURED: every number is equal to 1db259f's in section 12b. D1.79 stepped: widest 57 px (60),
smooth 62 (65). D1.14: 60 (63) in the laugh and 57 (65) in a word stepped; 60 (62) and 53 (58)
smooth. At every closure a drawn step shows 0 pixels. The one page error is `/favicon.ico`, 404.
Files: `out/work/faces/player-7e4cad5/<row>/`.

## 6. Why tests are skipped where no head is built, and the one line (item 4)

`tests/faces.head.test.ts` (8 tests) uses `it.skipIf(!existsSync(...))` on the head's folder
(`FACES_HEAD_DIR`, or `out/work/look/ict_facekit`). Two tests of `tests/pipeline-faces.test.ts` use
`it.runIf(...)` on the pinned dictionary in `.tools/faces/` and, for one, on the head too. The head
is not in the repo (it is built), and the dictionary is fetched. So on a fresh machine they are
skipped. A skip is not a pass. The one line that builds what they need and runs them:

    bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit && npm run faces -- fetch && npx vitest run tests/faces.head.test.ts tests/pipeline-faces.test.ts

MEASURED: on `main` f7d299f's own head: 19 passed, 2 failed (the jaw), 0 skipped. On a clean checkout
of `scratch/join27` 4e013e0a: 21 passed, 0 failed, 0 skipped; 5 min 7 s on 2 cores; the jaw's line
"30 of 30 lines at or over 0.5 = 1; lowest 0.66, median 0.782". The lead asks for this line in every
join that changes the head. `tests/faces.body.sal.test.ts` (8 tests) is skipped the same way where
`out/work/sal/sal-body.film.glb` is not built; `bash pipeline/blender/sal/make_body.sh quick` builds it.

## 7. The head on a man's body (items 5 and 6 of the old hand-over)

`CONTRACT.md`, section 11, is the contract. The scene calls `bodyOf(man, bodyRoot, { config })` once (it
finds `neck`, `head`, `<man>_head_mount`, `<man>_hold_L`, `<man>_hold_R` by name and fails with the
name; it reads `faces.live.neckShare`, 0.4 today, through `liveOf(config)`), `mountHead(body, head)`
once, and `applyBody(body, face)` once a drawn frame after the body's action wrote its pose. "Takes
the cigar out" is `moveOwnThing(body, head, "R")` and back with `"head"`. Requests 10 and 11 of
`CONTRACT.md`, section 10, are still with the body's and the head's builders.

SAL'S REAL BODY, MEASURED at 8:46 AM MT on `main` c9eda71 (`tests/faces.body.sal.test.ts`, 8 of 8, film
and rough; body built with `bash pipeline/blender/sal/make_body.sh quick`, 1 min 19 s with the head in place): 65 nodes; the
mount `sal_head_mount` hangs under `head`, `head` under `neck`, then `chest`, `spine_2`, `spine_1`,
`hips`, the root; `sal_hold_L` and `sal_hold_R` hang under `hand_L` and `hand_R`; the mount at rest is
at 0, 1.3020, 0.1250 m (y up; the body's record says [0, -0.125, 1.302] in Blender's axes) and leans
0.0000 degrees from the man's axes; 79 performances, 3,239 channels, 0 of them on `neck`, `head` or
the mount; a look of 0.6 rad with `neckShare` 0.4 carries the mount 45.3 mm. So what the body's owner
STATES holds on the file. (The body before join 27 held 40 performances and 1,640 channels.)
One thing that bit: an angle near 0 read with `angleTo` grows 32-bit error past 1e-4 rad; the test
reads it from the sine of the half angle.
Still UNKNOWN, to measure in the room: that the head file's +z is the man's forward after `mountHead`
on the joined man, and that the cigar does not jump at `moveOwnThing` (both hold on the made-up body).

## 8. What Review stop 1 needs from this owner (item 6)

(a) THE CLIP OF SAL TALKING. The kit (kit/08 line 90; kit/14, section 10; `export.files.salTalking` =
"VR Poker - Preview <NN> - Sal Talking - <Resolution>") asks for Sal at the table in the room. It is
made by `npm run clip` (`tools/clip.mjs`, not ours) from a take. It cannot be made today. It needs
from others: the men's scene calling `faceAt`, `applyFace`, `bodyOf`, `applyBody`, `moveOwnThing`;
Sal's body and head joined and shipped at the Look lock; a stepped or smooth switch the capture can
set; `keep` to name the file. Which of the two ships is the lead's to name (kit/14 line 13 STATES
"The stepped, stop-motion movement stays").
What exists in its place, and is NOT that clip: `node pipeline/faces/player_clip.mjs --row <id> --note
"<head>"`: the head alone on the bench page, stepped on the left, smooth on the right, the row's sound
under both. It needs the built head in `out/work/look/ict_facekit/`, the row's file in `public/faces/`,
the row's `.ogg`, the build's Chromium and ffmpeg. MEASURED on 7e4cad5: D1.79: 1520 by 500, 104
pictures a side at 30 a second, 3.47 s, the picture changed 51 times stepped and 103 smooth, 6 closed
pictures a side, 1 min 33 s to make. D1.14 ("Take eight more."): 99 pictures a side, 3.30 s, 49 changes stepped and 98 smooth, 2 closed pictures a side. Files: `out/work/faces/clip/<row>/`. Nobody
watched or heard them.

(b) HIS FOUR FACES BESIDE A COPY OF F1. `python3 pipeline/faces/four_faces.py --stills <head
folder>/stills --sheet out/work/faces/review1/F1.copy.png [--tier rough] --says "head of 7e4cad5"`.
Left: the copy of F1. Right: the head builder's own `preset_1..4.png` (600 by 448), in the config's
order: neutral, open laugh, scowl, sceptical side-eye. Film and rough, 2412 by 940 PNG and 1568 by 611
JPEG: `out/work/faces/review1/`. The name of record (`facesStill` = "VR Poker - <Man> Four Faces <NN>
- <Resolution>") is `keep`'s and the lead's to give.

(c) THE FACE VIEWER'S ADDRESS ON THE PUBLIC PAGE. Today: the live address of kit/PROGRESS.md with
`?mode=face&man=Sal&line=D1.79&stepped=1`. MEASURED on the dev server of this branch: the mode mounts,
`vrPoker.ready` resolves, and the panel prints "no head file for Sal at /assets/men/sal-head.film.glb".
`public/assets/men/` does not exist. So it loads no shipped head until the Look lock writes
`public/assets/men/sal-head.film.glb` and `.rough.glb` (B91, the head builder's command). `?mode=face`
takes no `head=`; only the bench page `src/faces/viewer.html?head=` does. The live page itself:
UNKNOWN from this machine (it answered 403 with a "Just a moment..." check page).

(fourth owner, about 3:05 PM MT) THE LINE OF kit/14-FACES.md, line 136, piece by piece: "Sal finished
at the table beside his sheet, talking in his real voice, laughing and looking at the player; the same
clip stepped and smooth, side by side, with the build's pick named; the four presets beside F1."

| Piece | What exists as a file today | Tool that makes it | What it needs from the others |
| --- | --- | --- | --- |
| Sal finished at the table, beside his sheet | Nothing of mine. Files outside `src/faces/` that name the face player's calls today (MEASURED by search): `src/scenes/sal/built/man.ts`, `table.ts`, `places.tool.ts`, `played.tool.ts` | the scene's and `npm run clip` (`tools/`), not ours | Sal's body and head joined; the scene drawing him at the table; the capture laying a COPY of F1 beside (never the file under `references/approved/`) |
| talking in his real voice | `public/faces/<row>.json` for his 30 voiced lines on checked timing (check: closures 31 of 31, jaw follows loudness 30 of 30, lowest 0.645) | `npm run faces -- --all` | the voice files and their timing records (the sound's); the three rows on the service's timing are not final |
| laughing | 11 wordless rows of Sal and the laugh leads of D1.14 and D2.10, by the sheet (60f75c94). Stills: `out/work/faces/sheets/sheet5` to `sheet8` (before and after, a copy of F1 under) | `npx tsx pipeline/faces/strip.ts`, `strip_stills.py`, `strip_sheet.py` | the body's shoulder beat from `face.breath.beat` (the body's owner); the head's "open laugh" as it stands on `main` |
| looking at the player | `lookFromNow` and the three from-points; `tests/faces.look.night.test.ts` | the test | the engine writing `lookFromEyes` and `lookFromShoulders` on `main` (engine owner, `agent/core` 79589ca5), the scene passing the world |
| the same clip stepped and smooth, side by side, the build's pick named | Only the bench clip (the head alone): `out/work/faces/clip/<row>/`, made this morning on an older head, not made again on today's | `node pipeline/faces/player_clip.mjs --row <id> --note "<head>"` (1 min 33 s) | the kit's clip is `npm run clip` on the scene; the pick is the lead's to name (kit/14 line 13 STATES the stepped movement stays) |
| the four presets beside F1 | `out/work/faces/review1/sal-four-faces.film.2412x940.png` and `.1568x611.jpg`, made again at 3:05 PM MT on today's head (built from `main`, sha256 2a7f5f47...) from the head builder's own `preset_1..4.png` and a COPY of F1. Not judged | `python3 pipeline/faces/four_faces.py --stills out/work/look/ict_facekit/stills --sheet out/work/look/ref/F1.png --says "head of <commit>"` (2 s) | the head builder's stills of the head that ships; the file name of record from `keep` and the lead |

## 9. Every command, with its minutes (MEASURED here: 4 cores, 7 GB, no graphics card)

| Command | What for | Time |
| --- | --- | --- |
| `npm ci`; Blender 5.3.0 into `.tools/blender/` (download.blender.org answered 403 here; a mirror gave the same sha256); `npm run faces -- fetch`; the free model of `pipeline/faces/README.md`, Job 1, into `.tools/models/wav2arkit_cpu/` with a Python in `.tools/venv-faces` | setting up a fresh machine | not timed apart: from the clone to two heads built, 9 min |
| `git worktree add --detach /tmp/look_new <commit>`; link `.tools` and `node_modules` into it; there `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | Sal's head of another commit | 2 min 54 s on 4 cores; 4 min 37 s with another build beside it; about 5 min on 2 cores |
| `FACES_HEAD_DIR=/tmp/look_new/out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts` | the head gate | 1 s |
| `npm run faces -- --all --look-from /tmp/look_new --out out/work/faces/faces-<commit>`; `npm run faces -- check --look-from /tmp/look_new --dir out/work/faces/faces-<commit>`; `npm run faces -- choice --look-from /tmp/look_new` | bake, check, choice on a head that is not joined (`choice` and `check` write records: put them back with `git checkout pipeline/faces/records`) | 2 s, 2 s, 3 s |
| `npm run faces -- --all && npm run faces -- check && npm run faces -- choice` (and `npm run faces -- score` for `score.json`) | the same on this checkout's own head, for the records | 5.7 s (and 2 s) |
| The one line of section 6 | the head tests on a fresh machine | 5 min 7 s on 2 cores |
| `python3 pipeline/faces/mouth_sheet.py render --frames 49,52,63,68,87,131,167,170,174,178 --px 8 --width 760 --height 520 --drop 14 --head new=<film.glb> --head old=<film.glb> --out out/work/faces/<dir>`, then `... measure --out <dir>`, then `... sheets --out <dir> --ride on --older old --newer new --names <two neutral names> --older-says "head of <commit>" --newer-says "head of <commit>"` | the ten frames on two heads, the counts, the two sheets and the key | 3 min 13 s a head with `--ride both`; 1 min 5 s a head with `--ride on` (the default); measure and sheets under 20 s |
| `npm run faces -- sheet --row D1.79 --look-from /tmp/look_new` | Blender's stills of the three ways (the cigar now rides) | 3 min 15 s |
| `cp <head>/sal-head.*.glb out/work/look/ict_facekit/`, then `node pipeline/faces/player_sheet.mjs --row D1.79 --note "head of <commit>"` | the player's sheet of a row | 2 min 6 s a row |
| `node pipeline/faces/player_clip.mjs --row D1.79 --note "head of <commit>"` | the bench clip | 1 min 33 s |
| `python3 pipeline/faces/four_faces.py --stills <head>/stills --sheet out/work/faces/review1/F1.copy.png` | the four faces beside a copy of F1 | 2 s |
| `bash pipeline/blender/sal/make_body.sh quick` | Sal's body for `tests/faces.body.sal.test.ts` (the whole build is about 6 min, STATED) | 1 min 19 s |
| `npx tsc --noEmit` | types | under 1 min |
| `npx vitest run tests/faces tests/pipeline-faces` | both folders' tests | 11 s: 77 of 77 in 7 files, 0 skipped, at 8:46 AM MT on `main` c9eda71 merged in, with the head and the body built from it in `out/work/` |
| `npx vitest run` | the whole suite, alone on the machine | 6 min 40 s: 114 files, 1,288 tests: 1,287 passed, 1 FAILED, 0 skipped, at 8:47 to 8:54 AM MT on 00cc082 (origin/main c9eda71, join 27, merged in), with the head and the body built from `main` in `out/work/`. The one failure is not in these folders: `tests/sound.ship.test.ts`, "a row of several pieces: one cut a piece ...", "Test timed out in 5000ms" (it took 5,214 ms). Alone right after, that file passes 16 of 16 and the same test takes 2,854 ms. Told to the lead; nothing changed for it. These folders' 7 files: 77 of 77 inside the whole run |


(fourth owner) Commands of this afternoon, MEASURED on this machine (4 cores, no graphics card):

| Command | What for | Time |
| --- | --- | --- |
| `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | Sal's head from this checkout | 4 min 51 s |
| `npm run faces -- --all` | bake every row | about 2 s |
| `npm run faces -- check` | the faces' check (writes records) | about 10 s |
| `npm run faces -- choice`; `npm run faces -- moods` | the choice record; the mood rows | 2.7 s; a few seconds |
| `npx tsx pipeline/faces/strip.ts --row <id> --name s1 --stills 12 --out <dir>` | a job of stills of one row at its jaw's peaks and troughs, and its table of shape values | a few seconds |
| `npx tsx pipeline/faces/strip.ts --smile 0.25,0.5,0.75,1 --views player,front --name s6 --out <dir> [--live trial.json]` | a job of stills of the rest face under body.smile; `--live` lays trial numbers over `faces.live` (the config file is not touched) | a few seconds |
| `npx tsx pipeline/faces/strip.ts --poses <file.json> --name s8 --out <dir>` | a job of stills of poses given by shape values | a few seconds |
| `.tools/blender/blender --background --factory-startup --python pipeline/faces/strip_stills.py -- <dir>/s1.job.json` | draws the job's stills; writes `<dir>/s1/cigar.json` (the cigar's 260 points against the whole skin) | 10 to 15 s a still, alone |
| `python3 pipeline/faces/strip_sheet.py <job.json> [<job.json>] --beside out/work/look/ref/F1.png --name sheetN --out out/work/faces/sheets` | one sheet: full PNG, JPEG 1568 wide, key file apart | 5 to 20 s |
| `npx tsx pipeline/faces/strip.ts --row D1.14 --faces <folder of row files> --at 0.2,0.417 --views player,front --name b1 --out <dir>` | (after 3:25 PM) one row out of another bake at asked seconds: the same moments out of two or three bakes | a few seconds |
| `python3 pipeline/faces/strip_sheet.py b1.job.json b2.job.json b3.job.json --cols 6 --by view --beside <copy> --name sheet12 --out out/work/faces/sheets` | (after 3:25 PM) each line one view of one block, the same moment in the same column | 10 s; three jobs of 12 stills drawn side by side took about 6 minutes, and the tests time out while they draw |
| `node out/work/faces/jaw3.mjs D1.14 D2.10` (git-ignored, this machine) | a row's jaw, clench, cheek and smile at its pulses in three bakes (`/tmp/faces_pre4`, `/tmp/faces_job4`, `public/faces`), and the highest value in any row file | 2 s |
| `node out/work/faces/rowdiff.mjs <dir before> <dir after>` (git-ignored, this machine) | which rows' curves moved between two bakes | 2 s |
| `npx vitest run tests/faces.look.night.test.ts` | the look in a real night | about 11 s |
| `npx vitest run tests/faces tests/pipeline-faces` | both folders' tests | 13.4 s: 11 files, 99 tests: 91 passed, 8 skipped (one file, the body test: no body is built on this machine), 0 failed, at 41c3cdfd |
| `npx vitest run` | the whole suite, alone, on the commit that holds this section | 11 min 52 s (711.79 s), 3:06 to 3:18 PM MT, alone, on e0dbc169 (`main` 1432b70c merged in; the head built from `main` in `out/work/`, no body built): 160 files: 157 passed, 2 failed, 1 skipped; 1,708 tests: 1,682 passed, 2 FAILED, 24 skipped. Failure 1, ours, a time-out: `tests/faces.test.ts`, "nothing past faces.checks.maxShapeValue, and nothing under 0, in any mix the moods use", 5,188 ms against the 5,000 ms limit; alone right after, that file passes 16 of 16 and the test takes 3,393 ms. The test was not changed; told to the lead. Failure 2, not ours: `tests/sound.notebuy.test.ts`, "the laugh's string is the script's, and the two rows are in the scene's order": it expects C6.21's old string "[laughing, caught off guard, quick] [laughs] Heh." and the script on `main` now says "[a real laugh, caught off guard, three beats] ..." (addendum 013). Told to the lead |

## 10. The exact next steps for a fresh owner

(fourth owner, about 3:05 PM MT) THE LIST OF TODAY, first things first. The third owner's list follows it and still holds where it does not clash.

A, B. THE LAUGHS OF SILENT ROWS (A11.01, E2.05 inside a line; 12 lines with a laugh lead): RULED, section 0.0. Nothing
   to build. When a row gets its voice: bake, measure the jaw and the sheet shapes at its pulses and the row's
   closures, draw one sheet a row (`strip.ts --row <id>`).
C. `faces.live.smileTakesAway`: DONE on this branch (365c21bf), sheet13 drawn. Left: it reaches `main` in a join
   the lead names; the engine's `required-keys.json` does not hold it yet. Request 2 (`smileMix`) waits (0.0).
D. THE LAUGH AFTER THE REVIEWER: sheet12 goes to a fresh reviewer (the lead sends the answer). Job 4 is joined only
   on the lead's word. If the clench is to change, it is the sheet's number (`sal_cigarClench` of "open laugh", the
   head builder's): the measures of 0.0 say what each clench gives.
D2. ADDENDUM 013's new cut of C6.21: NO CUT CAME. STATED by the sound's commit f6927bf8 on `origin/agent/pipeline-sound`
   (read at 3:38 PM MT): the new take was 5.230 s with a silence of 0.77 s inside, two marks missed, "not kept, C6.21
   as it was". So nothing was baked and no sheet was drawn; C6.21 ships on the service's timing as before. The face's
   part of 013 (2e51e1b8) stands ready: a cut whose record carries no word is laughed over its whole length by the bake alone.
E. When the head builder's 1470e734 (or a newer head) is on `main`: build it, `npm run faces -- --all`,
   `check`, `choice`, `score`, commit the records if a byte changed, and draw sheets 5 to 10 again.
F. Job 6 of today's brief (the moods before and after the preset): done and sent (sheet11). Not done: a voiced amused row with more than one closure does not exist for Sal (D1.14 has one, 0 mm before and after).
G. The head's mount at 1.18: if `src/faces/body.ts` changes, a test that holds for 1 and for 1.18,
   agreed with the scene's owner.

1. `git fetch origin && git merge origin/main`; `npx tsc --noEmit`; `npx vitest run tests/faces tests/pipeline-faces`.
2. The records stand on `main`'s own head (section 3). When a join changes the head again: build it
   from `main` (`bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit`), run
   `npm run faces -- --all && npm run faces -- check && npm run faces -- choice && npm run faces -- score`
   with no `--look-from`, and commit `pipeline/faces/records/` and `public/faces/` if a byte changed.
   If the jaw tests of `tests/pipeline-faces.test.ts` fail on that head, the head is at fault (the
   lead's ruling of 6:57 AM MT); nothing is to be loosened.
3. WHEN THE HEAD'S BUILDER SENDS ANOTHER CHANGED HEAD (B125; c2997c4f is the newest drawn here) and
   the lead asks: build it in a worktree (section 9), then the gate, the bake, the check, the choice,
   `python3 pipeline/blender/look/cigar_skin.py <film.glb>`; then the ten frames the game's way on it
   and on the head it is set beside (on a fresh machine build both; one head's ten stills take 1 min 5 s
   with `--ride on`). Use `--px 8.4` if the brief's 400 pixels must hold on the collar heads at frame 68. Send the table beside section 3's, a worse number first, and the two
   sheets with neutral names and the key. Say what was measured on the frames and nothing about how
   it looks. What to read first: the count over the cigar at 49, 131 and 178 (8,709, 10,837, 10,814
   on 7e4cad5) and the count under it (933, 1,657, 1,621).
4. In every join that changes the head: the one line of section 6, on a clean checkout of the join.
5. When the men's scenes call `faceAt`: check that they pass `lastPerformance` and `head: head.numbers`,
   that a cut line is at rest within one step in a real night, that the action writes `neck` and
   `head` every frame before `applyBody`; then measure in the room the two UNKNOWNs of section 7.
6. At the Look lock: once `public/assets/men/sal-head.film.glb` and `.rough.glb` exist, open
   `?mode=face&man=Sal&line=D1.79&stepped=1` on the dev server and on the public page and read what
   the panel prints (today: "no head file").
7. For Review stop 1: the four faces with the lead's file name; the kit's clip when the men's scene
   and `npm run clip` can make it (section 8); until then the bench clip stands in and says so.
8. When Vince's and Donnie's heads and sheets exist: their rest faces into `moods.json` and `rest.ts`,
   their heads into `HEADS` of `faces.mjs`, their own things into `OWN_THING`, the lid test on their heads.
9. When the sound's owner passes A5.07, C6.21 or D1.13: `npm run faces -- --all` picks the checked
   timing up by itself; until then they ship as they are.
10. Before every push: `git status --short references/approved` prints nothing; the trailer line
    once, on merge commits too (`git commit --amend` before the push).

## 11. Rules that bit, so they do not bite again

- Blender's stills and the game must move the cigar the same way. A still with the cigar at rest
  shows a mouth the game never draws (section 4).
- A still must be drawn large enough before it is counted: at 5.5 pixels a millimetre the narrowest
  mouth of the ten frames was 280 pixels wide.
- `git merge` makes a commit without the trailer: amend it before the push, as a step of its own.
  MEASURED fault of mine at 9:07 AM MT: the merge commit 5b6a1593 (origin/main e98305e5 into this
  branch) was pushed without the trailer, because the merge and the push stood in one command line.
  It cannot be mended without a forced push, which is forbidden. Told to the lead.
- Close only the browser and the server you started, by the handle or the process id (rule B130).
  `player_sheet.mjs` and `player_clip.mjs` do: `browser.close()` and the dev server's own process group.
- STATED by the lead, 8:41 AM MT, not on `main` yet: `launch({ frameLimit: true })` in
  `tools/lib/browser.mjs` leaves out the two no-frame-limit flags, so `page.screenshot` comes back on a
  page that runs its own loop. The tools here do not need it: they open the bench page with `?still=1`.
- The body's file changes with a join: build it again from `main` before reading a count from it
  (40 performances before join 27, 79 after).
- `player_clip.mjs` cut the film at the line's length and lost the last picture of D1.14 (99 taken,
  98 kept). It now keeps every picture taken (`-frames:v`).
- Two head builds side by side on 4 cores take 4 min 37 s each instead of 2 min 54 s.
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

- (fourth owner) `tests/faces.test.ts`, "nothing past faces.checks.maxShapeValue ...", takes 3.4 s alone and ran out of its
  5 s inside the whole suite (5,188 ms). It is the second faces test that does so (see `faces.live` above). Not changed:
  a longer limit for the test, or fewer mixes in it, is the lead's to allow.
- (fourth owner) Never chain the push after the tests with `;`. MEASURED fault of mine: the merge
  4b008f02 was pushed with a broken import (`seatedHead` had become `plainSeatedHead` on `main`),
  because the push stood after the tests with `;`. Use `&&`, read the result, then push. Mended in bb73f239.
- (fourth owner) Merge with the trailer in one step: `git merge --no-ff -m "<what>" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/main`.
- (fourth owner) A change of the script on `main` (a direction, a `sound_lead`) can change a row's mood
  row or its bake: after every merge of `main` run `npm run faces -- moods` and `--all` and see whether a byte moved.
- (fourth owner) A test that shows an old fault must make the old thing itself, not lean on a helper
  that `main` may rename or mend (the engine owner's ask on the look's night test).
- (fourth owner) The faces' tests time out beside Blender renders. Run them alone. A long job in the
  background must be started as `(set -m; cmd >log 2>&1 &)` or the shell stops it.
- (fourth owner) The key of a sheet names the folder a row was read from, not the commit it was baked
  at: when a sheet sets a before beside an after, add that line to the key by hand.
- (fourth owner) Sal's laugh takes its jaw from the RAW sheet face (jawOpen 0.55); the moods still get
  the cleaned presets (`neverFromAPreset`). Do not "mend" either to match the other.

## 12. The second owner's record, kept whole (written 7:55 AM MT)

### 12a. The heads before 7e4cad5, MEASURED by the second owner on his builds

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

### 12b. Sal talking, for reviewers, before 8:00 AM MT (the second owner's record)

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

