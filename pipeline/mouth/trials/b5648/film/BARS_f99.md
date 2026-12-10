# B5648 (3) SECOND: VT99f, one film trial on scratch, two parts under this one bars file. Bars as words, before any tool of the trial

Written 10:06 PM MT, Dec 9 (the clock's print, laid in by the command). The first trial (VT98r) has ended and its result is mailed (Report 298,
commit 52a35d35). One build, one draw; a miss ends it (no second build). Scratch only: nothing placed, named or carried by me; files in /dev/shm.

The base: the film scratch file VT96f's made file, sha256 fa3640d3... (the film file as it stands today). The trial writes bytes into a copy.

## What was read first, by files and stills in hand (MEASURED 10:02 to 10:04 PM; the three small reads are beside this file: facts99.py, facts99b.py, fore99.py; no build, no draw)

- COLOR_0 on film is 8-bit, 4 a row; POSITION is 32-bit float, metres; the lining's rows sit on one white point of the colour picture, so the
  stored colour is the paint.
- PART ONE, the side wall. The three large triangles 42617, 42618, 42620 hold 5 rows: 24209 [38, 13, 12], 24210 [38, 13, 12],
  24257 [38, 19, 17], 24258 [38, 15, 13], 24259 [38, 15, 13]. 20 triangles hold one of the 5 rows; 4 of them are nearest on a cell at this view
  (the three, and 42715 on 50 cells). The back wall's own range by the lead: [20..31, 5..8, 4..7].
  WHICH I TOOK AND WHY: each row's own colour brought to the nearest edge of that range, a byte at a time: all five rows become [31, 8, 7].
  Why: it is the least change that is inside the range. Forecast, STATED (fore99.py: today's still scaled px by px by new over old stored
  colour, the page's grade left out): the pale patch's rule reads a greatest group of 7 px against 164 today; the range's middle or its least
  forecast the same 7, so the darker choices buy nothing by forecast.
- PART TWO, the nick. The lining's 2 triangles there are 43036 [24436, 24437, 24449] and 43037 [24437, 24438, 24449]: two of the 48 triangles
  of the back wall's fan; 24449 is the fan's centre (held by all 48), the other three are on its rim (each held by 5). By the lay at the widest
  speech the two are nearest on 8,088 cells; on 100 of them (x 650..651, y 502..508) the tongue's skin stands behind them, by 0.000 to 0.012 mm:
  the two meet the tongue's skin there to a hundredth of a mm. One mm of the head's own z is 0.999 mm of depth from the eye at this pose.
  THE STEP AND WHY: the four rows of the two triangles (24436, 24437, 24438, 24449) set straight back along the head's own z (toward the back
  of the head), by the LEAST step on a ladder of 0.1 mm (0.1, 0.2, ... 1.0) at which, by the lay at the widest speech, close, every cell of
  the two triangles that lies over the tongue's skin stands 0.05 mm or more BEHIND it. No step on the ladder: no build, stop and mail. Forecast:
  0.1 mm. Why all four rows: the lead's words are "the lining's 2 triangles set back"; the pair moves as it is, no tilt. What goes with it,
  said before the build: 24449 is a row of all 48 fan triangles and the three rim rows of 9 more triangles, so the whole back wall's middle
  moves back by the step with them. No normal, no colour, no shape's (morph's) bytes are written.

## The one build and the one draw

Build: paint99.py (to be written after this file is pushed): a copy of fa3640d3 with (a) the red, green, blue bytes of COLOR_0 on the 5 side
rows, (b) the z float of POSITION on the 4 nick rows. Out /dev/shm/mi/vt99/VT99f/vince-head.film.glb.
Draw: ONE: film, the widest speech, close (13.3 degrees), the base tree b581e6db in /dev/shm/c79, by drawlit94c.sh as B5577's lmB_f13 was
drawn (today's still, the one read against). Not drawn, so UNKNOWN by this trial: the laugh's peak, the seat's 70 degrees (the pale patch's
2 px at the seat stay NOT MET by name), the light's tree.

## The bars (all must hold; any one NOT MET ends the trial)

- (T0) before the build, by the same tool: today's still must FAIL (T1) and today's lay must FAIL (T2). If either passes today: stop, mail.
- (T1) the lead's: "the pale patch under 30 px close, as your row asks": rule (P3) of b5605/finds12 word for word (among px that are all
  lining, 16 of 16 cells, a px is pale if its luminance is 1.5 times or more the middle luminance of the all-lining px in the 41 x 41 px around
  it, 100 or more of them, and 6 levels or more over it): on the trial's draw, with the lay of the trial's file, the greatest group of pale px
  that touch (8 ways) is UNDER 30 px. Today 164.
- (T2) the lead's: "the nick's box at 0 lining px": by the lay of the trial's file at the widest speech, close: in the box x 650..651,
  y 502..506, 0 cells of the lining (of 160 cells); and rule (P7) of b5605/finds12 on film: 0 px. Today 5.7 px in area and 8 px.
- (T2s) the same on the still, so that a tie of depths on the page is not missed: the 8 px of today's (P7) run, on the trial's draw: each px's
  luminance inside least..greatest of the all-tongue px (16 of 16 cells) within 3 px of the box. Guard: today's still must fail it (one px or
  more outside); if today's still passes it, this rule tells nothing, it is printed beside and (T2) alone judges; said in the result.
- (T3) "no byte outside the rows named": the trial's file against fa3640d3: the same length; every byte that differs is a red, green or blue
  byte of COLOR_0 on one of the 5 side rows (15 at most) or a byte of the z float of POSITION on one of the 4 nick rows (16 at most). The
  count is printed. The new z of each row stays inside POSITION's least..greatest as the file's own words give them.
- (T4) "the rough file byte for byte": VT95r reads sha256 27ea6640... before and after; no rough file is built.
- (T5) "the same no-worse rows": tests/faces.head.vince.test.ts alone, project unit, the base tree, the trial's film file and rough VT95r in
  the heads' places: 47 rows; no row that passed in B5577's read (b5577/rows.B.txt, the same tree, VT96f and VT95r: 36 passed, 11 failed) fails.
- (T6) no row green today turns red in the mouth's own test files that project unit runs: tests/faces.b3670-vince-opening.test.ts,
  tests/world.vince.mouth-switch.test.ts, tests/mouth.bake.test.ts, tests/pipeline.mouth.bytes.test.ts (FOUR files, 10 rows;
  tests/world.vince.mouthbox.test.ts launches a browser and is not run: B2057). "Today" is the run of 9:53 PM this evening on the same tree
  with VT96f and VT95r (8 passed, 2 failed; own_rows98.txt); it is not run again. With the trial: one run of the four; 4 files must report.
- (T7) B5522 (1): bar4s.py on the trial's file at the widest speech and at the laugh's peak: THROUGH 0 and PAST BACK 0, close and seat's size.
- (T8) the rest of the still: px of the trial's draw that differ from today's still by over 2 of 255 in any byte lie within 3 px of a cell
  (by today's lay or the trial's) of a triangle that holds one of the 9 rows named; 0 px elsewhere in the 1280 x 720 still.
- (T9) the guard: root 350 MB or more, /dev/shm 900 MB or more, load 4 or less, memory 1,500 MB or more before each step; free MB on root and
  on shared memory printed before the build and before the draw. A failed draw or test run stops the chain; no second try.

Printed beside, no bar: (P3) and (P7) at the laugh's peak by the lay of the trial's file (no still of the laugh is drawn, so (P3) there is not
read); the patch's and the nick's mean colour before and after; the px that differ, by part; the step taken.

If every bar holds: by B5648 (3) the lead's word for the SECOND names no carrying and no sheet; I carry nothing and lay no sheet, mail the
result and wait for no one. If one fails: NOT MET by name, no second build, the two finds stay on the list.
