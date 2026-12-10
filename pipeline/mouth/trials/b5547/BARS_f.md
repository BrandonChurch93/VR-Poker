# B5547 (3): ONE film fit, VT96f (LIST_B5545.md's row 2). Its bars, written 7:03 PM MT, Dec 9, before the fit

The row: bar 4 on the made FILM file 30fd4eeb (and on the carried e681627e) at the widest speech: the lining THROUGH the skin on 7 px close (1.7 px
in area, 1 half or more), 2 px at the seat's size. One triangle, 42620. The forecast by sum is FORECAST_row2.md (192f9536): MEASURED by sum, no fit.

## The ONE change and the ONE fit

- The recipe `vince.VT96f.json` = `trials/vince.VT94f.json` (the piece's file of the made file) with one entry added:
  `wallsIn.film: [{"rings": [2], "turnFrom": 0.04, "turnTo": 0.043, "mm": 1.5, "shape": "viseme_aa"}]` (film held none), and the line `trial`.
- ONE film fit with VT94f's tool (/dev/shm/vtool2, fit_mouth.py blob 0ed946db) over /tmp/vinB/inn at 5c7a3ad2, into /dev/shm. Then the tongue's
  trial is carried as it was for 30fd4eeb: `carry_piece.py` takes the piece's rows from the new fit and every other row from 30fd4eeb itself (the
  refit's file eec93256 is no longer in hand; 30fd4eeb's rows outside the piece ARE the refit's, by carry_piece.py's own words; STATED, and (c0) and
  (g1) read it). No control fit is made: the order is ONE fit. (g1) stands in the control's place: any row but 24259 that differs is a miss.
- No rough file is built. No tool is changed. The made file stays in /dev/shm; nothing is laid, carried, placed or named. No second fit on a miss.

## The bars (none is moved or written after a read)

- (c0) Before the fit: 30fd4eeb's piece carried into 30fd4eeb gives 30fd4eeb byte for byte. If not, no fit.
- (k1) The recipe differs from vince.VT94f.json in `wallsIn` (film's one entry; rough's as it was) and `trial` alone.
- (k2) The fit's report says for `wallsIn`: one entry, points [24259] and no other.
- (g1) By files against 30fd4eeb: 24,524 rows, 43,171 triangles, the same index list; the mouth's inside no more than 6,000 triangles; POSITION at
  rest differs on 0 rows; of all the shapes' POSITION steps only viseme_aa's differs, on row 24259 alone, by 1.49 to 1.51 mm, within 3 degrees of
  the sum's direction (-0.924, -0.269, -0.272).
- (g2) COLOR_0 differs on 0 rows. A normal (at rest or a shape's step) may differ only on the 7 rows of the 6 triangles that hold row 24259
  (24210, 24211, 24258, 24259, 24260, 24307, 24308).
- (b4W) The lead's first bar. bar4s.py on the made file at the widest speech: THROUGH 0 px in area on 0 px close and 0 px at the seat's size;
  PAST BACK 0 at both. Forecast by the sum: 0 and 0.
- (b4L) The lead's second bar. bar4s.py on the made file at the laugh's peak: THROUGH 0 and PAST BACK 0 at both sizes, as on the base. Forecast: 0
  (viseme_aa's weight in the laugh is 0).
- (t) The lead's third bar. The tongue's film row (line 1, R over G alone, rowread.py's lay and line) on the made file's close still at the widest
  speech reads no lower than on its base. The base's number, named now: R over G 1.6364 (6,662 px; the number 0.4935, said beside, no bar). The
  row's own floor 1.637 is not moved: at 1.6364 the row stays NOT MET by name. Forecast: 1.6364, no tongue px is touched.
- (L1) The lead's fourth bar. Lit film draws of the made file by tongue/drawlit94c.sh against the base's stills in hand (chain94c.sh's close ones,
  chain94.sh's seat ones; a film file drawn twice differs on 0 px, read_p.out (p0)), at natural size, nothing scaled. The px that differ by more
  than 2 of 255 in any channel lie inside the mouth's box, 0 outside, and their count, named now by count.py's sum (count.out), is no more than:
  - the widest speech close (13.3 degrees), box x 300..980, y 330..719 (bar4s.py's close box): 62 px (the sum puts them in x 736..800, y 389..437);
  - the widest speech from the seat (70 degrees), box x 595..695, y 345..410 (the mask's box): 7 px;
  - the laugh's peak close, box x 300..980, y 330..719: 0 px;
  - the laugh's peak from the seat, box x 585..680, y 340..400: 0 px.
  A count over its named number is NOT MET even if every px lies inside the box.
- (a) The lead's fifth bar. tests/faces.head.vince.test.ts alone, project unit, in the scratch clone /dev/shm/c79 (d3a519d4) with the made file in
  the film head's place and nothing else changed: 47 rows, and no row red that is green on the base (jf94.made.json: 36 green, 11 red).
- (r) Root stays over my floor: 350 MB or more before the fit and before each draw (it read 749 at 6:58 PM); /dev/shm 900 MB or more.

NOT read in this trial and owed before any carrying or naming: `npx tsc --noEmit`, W1's lines on film, any other face that lays viseme_aa (the
sum read the widest speech, its half, and the laugh), the fields under roomMade. UNKNOWN beforehand, by name: whether film draws the skin darker
beside the moved triangle as rough did on 4 px in VT95r.

## How it is run

One job at a time; before each: the clock, load 4 or less, memory 1,500 MB or more, /dev/shm 900 MB or more, root 350 MB or more. fit96.sh ((c0),
the ONE fit, the carry); then run96.sh (read96.py; bar4s.py twice; four draws; still96.py; the 47 rows). If the browser is lost I stop and mail.
