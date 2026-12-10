# B5545 (4): the first row's ONE scratch trial, VT95r. Its bars, written 6:26 PM MT, Dec 9, before the build

The row: bar 4 on the carried ROUGH file ad91a0d7 at the laugh's peak: the lining THROUGH the skin on 16 px close (7.2 px in area, 5 half or more),
3 px at the seat's own size.

## The test first: a sum by files (no fit, no draw). MEASURED

wallsum.py lays the carried rough file by bar4s.py's own lay and moves rows as the knob `wallsIn` moves them when it is bound to a shape.
- Its control: no move reads 7.2 px in area on 16 px, 5 half or more, 0.02 to 3.58 mm before the skin, 3 px at the seat: bar4s.out's own line.
- The fault is ONE triangle, 10301, rows 6214 (the lips' loop), 6165 (ring 1, turn 0) and 6178 (ring 1, turn 13/14: rest x +51.1, y -127.2, z +7.6 mm).
- Row 6178 drawn in, bound to mouthSmileLeft (weight 1 in the laugh, 0 in the widest speech): 0.5 mm 12 px; 1 mm 9; 1.5 mm 8; 2 mm 4; 2.25 mm 1;
  2.5 mm 2; 2.75 mm 0 close but 1 px at the seat; 3 mm, 3.5 mm, 8 mm, 12 mm: 0 close and 0 at the seat (scan1.out, scan2.out).
- Row 6165 drawn in instead makes it worse (18 to 19 px). Both rows together read as row 6178 alone.
- The widest speech: 0 before and 0 after, the lining nearest on 19,845.8 px in area both times (the shape's weight there is 0; scan4.out).
- Three other faces by the same sum, 0 px through and 0 past a back before and after: the laugh at half its weights; both smiles at 1 with the
  jaw shut; the left smile alone (scan3.out). A pose of my own making that no face I know lays (both smiles at 1 over the widest speech) reads
  483.2 px through before and 468.7 after: it is not this trial's and it is said here so that it is not lost.

## The ONE change

The recipe vince.VT95r.json = trials/vince.VT90L.json with one entry added to `wallsIn` for rough:
`{"rings": [1], "turnFrom": 0.92, "turnTo": 0.93, "mm": 3.5, "shape": "mouthSmileLeft"}`.
3.5 mm and not 3: 3 mm is the least half-millimetre step that reads 0 at both sizes by the sum, and the sum's middle of the hollow is read from
the finished file while the tool takes its own in the middle of the fit; one step is added for that, STATED, before the build. No tool is changed.
Rough alone is fitted; no film file is built. Nothing is laid, placed or named.

## The bars (none is moved or written after a read)

- (c0) The control: the tool as it stands with trials/vince.VT90L.json gives ad91a0d7e99d875f7379938c4981c598e092433d44a2c48cfe1772d5a2ce6e7e
  byte for byte. If not, the trial is not fitted.
- (k1) The recipe differs from vince.VT90L.json in that one entry and in the line `trial` alone.
- (k2) The fit's report says for `wallsIn`: two entries; the first's points [6186] as before; the second's points [6178] and no other.
- (g1) By files against ad91a0d7: 6,240 rows, 10,302 triangles, the same index list; the mouth's inside 848 triangles (cap 900); POSITION at rest
  differs on 0 rows; of all the shapes' POSITION steps only mouthSmileLeft's differs, on row 6178 alone, by 3.49 to 3.51 mm, within 3 degrees of
  the sum's direction (-0.908, +0.294, -0.300).
- (g2) COLOR_0 differs on 0 rows. A normal (at rest or a shape's step) may differ only on the 11 rows of the 10 triangles that hold row 6178
  (6165, 6177, 6178, 6179, 6192, 6214 to 6219).
- (b4L) Bar 4 by bar4s.py on the made file at the laugh's peak: THROUGH 0 px in area on 0 px close and 0 px at the seat's size; PAST BACK 0 at
  both. Forecast by the sum: 0 and 0.
- (b4W) Bar 4 by bar4s.py on the made file at the widest speech: THROUGH 0 and PAST BACK 0 at both sizes; its control against the carried file's
  shares in hand: 0 of 5,856 px differ. Forecast: 0, the shape is not laid there.
- (h) bar4s.py's line of the parts nearest on the close lay at the laugh: the lining 7,590.6 to 7,592.6 px in area (forecast 7,591.6: only the
  px that stood through leave); upper teeth 6,667.1, lower teeth 1,628.2, gums 15.4, tongue 2,190.8, each within 0.5.
- (L1) Two lit close draws at the laugh's peak (13.3 degrees; lanczos nothing: the stills are read at 1 to 1), one of the carried file and one of
  the made file, one after the other by tongue/drawlit94c.sh: the px that differ by more than 2 of 255 in any channel lie all inside
  x 712..806, y 340..541 (the 10 triangles' place on the still before and after, box.out, and 8 px round it). 0 outside. The count inside and
  the colour at the lump's px (x 756..757, y 369..379) before and after are said, and are no bar.
- (f) No film file is built; 0 bytes of any film file differ.

NOT read in this trial, and owed before any naming: `npx tsc --noEmit`, the faces' tests (bar 7's 47 rows), W1's lines, any face that lays
mouthSmileLeft other than the four the sum read. They stay UNKNOWN for the made file.

## How it is run

One job at a time; before each: the clock, load 4 or less, memory 1,500 MB or more, /dev/shm 900 MB or more, root 350 MB or more (said before the
fit). fit95.sh (the control, then the one fit, both into /dev/shm/mi/vt95); then the read by files; then bar4s.py twice; then the two draws. If the
browser is lost I stop and mail. The build begins when 10 minutes have passed from my mail of this file's commit without the lead's word.
