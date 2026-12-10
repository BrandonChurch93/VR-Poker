# B5648 (3) FIRST: VT98r, one rough trial on scratch: the paint of the 9 rows that draw the lower row's two grey patches. Bars as words, before any tool

Written 9:48 PM MT, Dec 9 (the clock's print, laid in by the command). No tool of this trial exists yet. One build, one draw; a miss ends it
(no second build). Scratch only: nothing is placed, named or carried by me; trial files in /dev/shm.

## What was read first, by files (MEASURED at 9:45 PM, VT95r 27ea6640; the read is printed again by the trial's tool)

The lead's words: "Read first by the lay's masks which part those five triangles belong to and take the stored colour of that part's own rows
beside them; say in the bars which you took and why."
- The part: all five triangles (9873, 9874; 9987, 9988, 9989) and all 9 rows (5970 to 5973; 6046 to 6050) are LOWER TEETH by the file's own
  part numbers (the lay's mask says the same). Rows 5970 to 5973 are a level four-sided face at y -119.5 mm: the top of the last lower tooth
  on the head's left; 6047 to 6050 the same on the right, with 6046 a point 15 mm lower on its side.
- That part's own rows beside them (lower teeth within 8 mm): left 5958 [54, 57, 62], 5961 [33, 34, 37]; right 6033 [20, 18, 16],
  6036 [52, 55, 60], 6037 [32, 34, 37], 6041 [41, 43, 46]. The 9 rows hold [17..40, 16..42, 14..46]. So the part's own rows beside them
  hold the SAME even dark grey the patches already hold: paint by that rule is, to a few steps, the paint that is there, and by forecast it
  cannot bring the patches inside the range of the px around them, which are gums, skin behind the lips and tongue (red).
- WHICH I TOOK AND WHY: the stored colour of the GUMS' row nearest each patch: row 6096 (left) and row 6056 (right), both [30, 7, 6]. Why: the
  px around the patches are gums before any other part (ring of 2 px: left gums 81, skin behind the lips 33, lining 2; right skin behind the
  lips 41, gums 29, tongue 18, showing skin 12, lining 4), the teeth stand in the gums, and the gums' nearest row is the one paint in the file
  that the bar below can be met with. This is NOT the lead's rule to the letter (his rule names the part's own rows); it is my choice under his
  "say which you took and why", the cheapest to undo (a scratch file), and it is said here before any tool.
- The paint: red, green and blue of COLOR_0 on the 9 rows set to 30, 7, 6 of 255 (the fourth byte, 255, untouched). No shape, no other row.
  "Teeth do not bend" (B3711) is kept: no point moves. What is given up, said before the build: the tops of the two last lower teeth are no
  longer tooth-coloured, and the 9 rows are also rows of 16 other triangles of those teeth (their sides), which will shade toward the gums'
  colour at their upper edge; those are not seen at this view and whether they are seen in another is UNKNOWN by one draw.

## The one build and the one draw

Build: paint9.py (to be written after this file is pushed) copies VT95r's bytes and writes those 27 bytes; out /dev/shm/mi/vt98/VT98r/.
Draw: ONE: rough, the widest speech, close (13.3 degrees), on the base tree b581e6db in the scratch clone /dev/shm/c79, by drawlit94c.sh as
B5577's lmB_r13 was drawn (today's still of VT95r, the one read against). Not drawn, so UNKNOWN by this trial: the laugh's peak, the seat's
70 degrees, the light's tree.

## The bars (all must hold; any one NOT MET ends the trial)

- (R0) today's still must FAIL (R1) by the same tool before the build. If today's still passes (R1), the rule is no rule: stop before the
  build and mail.
- (R1) the lead's first bar, by a rule written here first: the two patches' px inside the range of the px around them. The patch: the lay's
  group of px that hold a cell of the lower teeth apart from the main row (93 px and 58 px today; the lay reads shape alone, so the same px
  after). Its core: the patch's px with 8 or more of 16 cells lower teeth. The px around: within 3 px of the patch (three steps of 8
  neighbours), not of the patch, with no cell of the lower teeth; at least 60 px, else not judged and NOT MET. Two numbers a px from the
  still's bytes: luminance (0.2126, 0.7152, 0.0722) and red over green (green under 1 taken as 1). For EACH patch, on the trial's own draw:
  (a) the core's middle luminance inside the ring's 10th to 90th hundredth of luminance; (b) the core's middle red over green inside the
  ring's 10th to 90th hundredth of red over green; (c) no more than 1 in 10 of the core's px outside the ring's least..greatest in either number.
- (R2) "no byte differs outside the 9 rows' colour": VT98r against VT95r: the same length; every byte that differs is a red, green or blue
  byte of COLOR_0 on one of the 9 rows (27 bytes at most); the count is printed.
- (R3) "the film file byte for byte": VT96f's made file reads sha256 fa3640d3... before and after; no film file is built.
- (R4) "your 47 rows no worse": tests/faces.head.vince.test.ts alone, project unit, on the base tree with film VT96f and VT98r in the heads'
  places: 47 rows; no row that passed in B5577's read on the same tree with VT95r (b5577/rows.B.txt: 36 passed, 11 failed) fails.
- (R5) "no row green today turns red in your own test files". My reading of "your own test files", said here: the mouth's test files that
  load Vince's head files without a browser: tests/faces.b3670-vince-opening.test.ts, tests/world.vince.mouthbox.test.ts,
  tests/world.vince.mouth-switch.test.ts, tests/mouth.bake.test.ts, tests/pipeline.mouth.bytes.test.ts. Run once with VT95r in the rough
  head's place (today) and once with VT98r, film VT96f both times, the base tree, project unit, one run at a time, no time limit changed, no
  row skipped: no row that passed today fails with the trial. A file that cannot run today is printed as such and judged on the rows it has.
- (R6) B5522 (1): bar4s.py on VT98r at the widest speech and at the laugh's peak: THROUGH 0 and PAST BACK 0, close and at the seat's size.
- (R7) the rest of the still: the trial's draw against today's still: px that differ by over 2 of 255 in any byte lie within 3 px of a cell
  (by the lay) of a triangle that holds one of the 9 rows; 0 px elsewhere in the 1280 x 720 still.
- (R8) the guard: root 350 MB or more, /dev/shm 900 MB or more, load 4 or less, memory 1,500 MB or more before each step; free MB on root and
  on shared memory printed before the build and before the draw (B5648 (4)). A failed draw or test run stops the chain; no second try.

Printed beside, no bar: the two patches' mean colour and luminance before and after; the ring's ranges; the px that differ, by part.

If every bar holds: carried, not placed (the lead's word), and a sheet of two cells with one row shown twice, the key to the lead alone. If
one fails: NOT MET by name, no second build, the patches stay on the list.
