# B5648 (3) FIRST: VT98r, the rough paint trial: RESULT. NOT MET by (R1); the trial is ended; nothing carried, no sheet

Written 10:00 PM MT, Dec 9 (the clock's print). Bars BARS_r98.md (fcb82afe), tools 968ad438, both pushed before the run. One build, one draw,
one run (run98.out beside this file; each test row in own_rows98.txt). Nothing placed, named or carried. No bar moved.

The file: /dev/shm/mi/vt98/VT98r/vince-head.rough.glb, sha256 b2f56386a34822852f70d4832f84c6430e0c211238e651516a847bc85ceaf7cd, 3,142,148 B
(scratch). The paint: red, green, blue of COLOR_0 on rows 5970 to 5973 and 6046 to 6050 set to 30, 7, 6 (the gums' rows 6096 and 6056).

| bar | MEASURED | |
|---|---|---|
| (R0) today's still fails (R1) | both patches OUTSIDE on (b) and (c): red over green 1.211 and 1.203 against rings' 1.395..2.629 and 1.390..2.942; 69 of 77 and 28 of 43 core px outside | MET (it fails) |
| (R1) patch 1 (93 px, core 77, ring 186) | (a) middle luminance 71.2 against the ring's 71.6..170.1: OUTSIDE by 0.4; (b) middle red over green 2.923 against 1.395..2.629: OUTSIDE; (c) 0 of 77 px outside the ring's least..greatest: inside | **NOT MET** |
| (R1) patch 2 (58 px, core 43, ring 168) | (a) 77.6 against 52.3..159.8: inside; (b) 2.807 against 1.390..2.942: inside; (c) 0 of 43: inside | MET |
| (R2) bytes | same length; 26 bytes differ (one red byte was 30 already), 0 outside the 9 rows' red, green, blue; fourth byte 255 | MET |
| (R3) film file | fa3640d3... before and after; 0 film files built | MET |
| (R4) the 47 rows | 36 passed, 11 failed; 0 rows that passed in B5577's read fail; 0 names unmatched (44 s) | MET |
| (R5) the mouth's own files | 4 of the 5 files ran (10 rows): today 8 passed, 2 failed; the trial 8 passed, 2 failed; 0 rows green today red now. The fifth did not run (see OWNED) | 0 rows turned red on the four that run; the fifth UNKNOWN; the tool's line prints NOT MET on the count of files |
| (R6) bar4s.py | widest speech and laugh's peak, close and seat's size: THROUGH 0.0 px, PAST BACK 0.0 px | MET |
| (R7) the rest of the still | 140 px differ by over 2 of 255 (greatest 78), all within 3 px of a cell of the 5 seen triangles; 0 elsewhere; 140 px differ at all in the whole still | MET |
| (R8) the guard | root 826 MB, /dev/shm 2,796 to 2,818 MB, load 0.17 to 1.20, memory 5,594 to 5,625 MB before each step | MET |

The cores' mean colour: patch 1 [146, 117, 98] today, [152, 54, 40] with the trial (ring [178, 90, 72]); patch 2 [157, 118, 99] today,
[163, 59, 43] with the trial (ring [177, 96, 77]). Px that differ, by the px's greatest kind: lower teeth 118, gums 12, skin behind the lips 9,
tongue 1.

SEEN on stills/mouth1/b5648_vt98r.png (row 1: x 540..769, y 470..579 at 3x; row 2: each patch's 40 x 28 px box at 8x; nearest neighbour both):
today a flat grey four-sided patch at each end of the lower row; with the trial no grey there; at patch 1 a four-sided block of darker red
than the red beside it can still be told; at patch 2 I cannot tell a block from the red beside it. No reader has seen it.

Why patch 1 misses, STATED (no probe): the gums' paint on a face that faces up and away draws at the dark and red end of its ring (the ring
is gums, 81 of its px by the earlier read, and skin behind the lips, which is paler); by 0.4 of luminance and 0.29 of red over green.

## By my bars: ended

(R1) is NOT MET on patch 1, so the trial is ended: no second build, nothing carried, no sheet. The rough lower row's px apart from the row
(151 close) stay NOT MET by name on the list. VT98r stays a scratch file, unplaced and unnamed. Not drawn, so UNKNOWN: the laugh's peak, the
seat's 70 degrees, the light's tree, any other view of the two teeth's sides.

## OWNED

- The bars said the 9 rows are rows of 16 other triangles; it is 15 (20 hold a row; 5 are the patches').
- (R5): the bars named tests/world.vince.mouthbox.test.ts among files "without a browser". It launches a browser and project unit did not
  run it, today or with the trial (B2057 stands: no browser file). The bars' words cover it ("a file that cannot run today is printed as such
  and judged on the rows it has"), but rows98.py asks for 5 files and so prints NOT MET; the tool was not changed after its run.
- tests/pipeline.mouth.bytes.test.ts: 2 of its 4 rows fail today and with the trial alike (the scratch heads are not the recorded bytes).
- The choice of paint was mine and not the lead's rule to the letter (the part's own rows hold the same grey); said in the bars and in Report 297.
