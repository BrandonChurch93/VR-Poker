# NOTES b5080 (Sal's scene, second): the ONE cap trial, 36 mm against 34 mm

Scratch only. Nothing here is in src, nothing is placed, CAP_RAYS_MOST in src stays 2. Every number is MEASURED on my
machine by the command named, unless marked STATED or UNKNOWN. The sheet's key is not here and is in no commit; it
went to the lead alone. Files named `b5080.*` lie in `scratch/` (= /tmp/k/cap36).

## Ruling (B5080, STATED)
"36 mm goes on your list as ONE trial after Q1: bars first (rays 0, 0, 0; points through the jacket 0; the four rows;
the body's 182 cap points alone move; rough.cloth.json made again), then ONE sheet through the clerk, 34 mm against
36 mm by lot with a row shown twice, from the seat and close, rough tier; carried only if neither reader names a gap at
the jaw or the cap's edge in the 36 mm cell that the 34 mm cell lacks." The bar CAP_RAYS_MOST stays at 2.

## Base
agent/sal2-rough-cap at 157bd7d3 (e70b61c8 + rough.cap.json made for its rough head; the cap at 34 mm; rays 0, 0, 2).
Rough tier only. After the trial the tree was put back: `git status --short` empty, the body's sha256 d7abb4a57e64.

## Bars (mailed 7:35 AM, before the make and the draws) and what was read
- C-a rays at ticks 0, 58, 124 at 36 mm: 0, 0, 0. READ: 0, 0, 0 (`npm run sal:cap` with the bar at 0 in the working
  tree, `b5080.cap36.make.log.txt`; the row's own print in `b5080.node3.at36bar0.log.txt`).
- C-b points through the jacket at 36 mm: 0. READ: 0.
- C-c the four rows of tests/scene.sal.collar-cap.test.ts. (ii) With CAP_RAYS_MOST 0 in the working tree alone and
  the file made by the tool (depth 36 written, "it held 34 mm"): 4 passed. (i) With the bar as the tree has it (2),
  the body at 36 mm and rough.cap.json as committed: 1 failed, 3 passed; the failure is "the body's cap lies at the
  made depth: expected 36 to be 34", said before the run.
- C-d the body's bytes (`python3 bytes.py`, `b5080.bytes.print.txt`): length 4,391,100 both; the JSON chunk the same;
  364 bytes differ, all in the height of 182 points of sal_body (1.011 m to 1.009 m); 0 bytes elsewhere; 5 points at
  x > 0.085, z < -0.13 stand at 1.045 m. sha256 d7abb4a57e64 (34 mm), 0b7ed72fffc0 (36 mm).
- C-e rough.cloth.json made again: the one line that changes is the body's sha256; tie 171 of 2646 triangles, same
  colour elsewhere 0.
- C-f tests (`bash node3.sh`, `bash browser.sh`): at 34 mm: collar-cap 4 passed, rough-cull 1 passed, collar 3
  passed (8 passed); collar browser 8 passed, 1 expected fail (9), 112.67 s. At 36 mm: with the bar at 0: 8 passed;
  with the bar at 2: 7 passed, 1 failed (C-c (i)); collar browser 8 passed, 1 expected fail (9), 114.37 s. The other
  tests/scene.sal.* and tests/world.sal.* files: not run, UNKNOWN.
- C-g the draws (`bash six.sh 34`, `bash six.sh 36`; draw39 = draw36 with the line D2.10 at the seat eye too; no form
  and no band laid on; 12 draws, one at a time, 10 s between; `b5080.draws.log.txt`). Px of the 36 mm still that
  differ from the 34 mm still by more than 2 in any channel (`python3 diff.py`, `b5080.diff.print.txt`):
  close at rest 4 px (x 458..459, y 507..509); close tick 58 0 px; close tick 124 31 px (x 455..461, y 502..523);
  seat at rest 1 px (689, 439); seat tick 58 0 px; seat tick 124 6 px (x 688..690, y 437..440).
  By the draw's masks at tick 124 close: shirt px in the 34 mm draw alone 12, in the 36 mm draw alone 1; head px in
  the 34 mm draw alone 1, in the 36 mm draw alone 9. Seat: shirt 3 / 0, head 0 / 2.
- C-h the sheet (`python3 sheet.py`; the script holds no lot, it draws one at run time): 904 x 3595 px, 1,135,993
  bytes, on sheets/sal2 at 4440089322be5456e8abd5ed613fe2d9704932e1, path sheets/sal2/sheet_sal_cap_b5080.png. 9 rows:
  seat at rest, tick 58, tick 124; close at rest, tick 58, tick 124; the part beside the jaw at tick 124 at 3 times
  (nearest px) from each eye; one row shown twice. The two tick 58 pairs differ in 0 px and so read as null rows too;
  said to the lead with the key.
- C-i: carried only by the lead's rule on the readers' words. Not carried by me.

## What could flatter the trial
The rays are counted in the box of a 512 x 384 still at three ticks; a lean between those ticks or another eye is not
read by C-a. The 3 times windows of the sheet are centred on the px that differ at tick 124 (close 458, 512; seat
689, 441), so a reader's eye is led there. The film tier is not touched and not drawn.
