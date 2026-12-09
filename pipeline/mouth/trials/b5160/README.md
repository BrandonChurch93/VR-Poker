# B5160 / B5176: the one-tooth trial on the level base (VT90L), read against the carried level trial (VT89); the widest speech shape; sheet 12

Written 9:42 AM MT, Dec 9, 2026 (clock read). The bars: `BARS_i.md`, pushed at 06762ff0e before the fit. Every number here is MEASURED by the script named
unless marked. Nothing is placed in a head file; nothing is named to the joiner. No look is judged here; the readers of sheet 12 decide.

## The fit (one fit, `vt90Lfit.sh`; recipe `../vince.VT90L.json` = VT89's + the one `film.lowerToothSink` entry; tool blob a831966e)

film sha256 271177acf2e8ac75…, blob 540fbfa3, 8,458,108 B. rough: VT89's bytes (sha256 ad91a0d7e99d…). Both on agent/mouth-inside-carried (425c9f70).

| bar | measured | |
|---|---|---|
| (F1) against VT90's film file COLOR_0 alone differs, on the lower row's rows | COLOR_0 alone; 804 rows, all _PART 2; on every row VT90L's colour is VT89's (`glbsame.vt90_vt90L.film.txt`) | MET |
| (F2) rows that move and are not the tooth's 61 or its gum's 21 | 0 (`ownrows.vt89_vt90L.txt`) | MET |
| (F3) NORMAL differs on a row that neither moves nor shares a triangle with a row that moves | 0; 24 differ, 17 move, 7 share (`normrows.vt89_vt90L.txt`) | MET |
| (F4) rough file VT89's byte for byte | the same sha256 | MET |
| (F5) no field under roomMade worse than VT89's | 0 worse, 0 differ (`roomworse.vt89_vt90L.txt`) | MET |

Fields of the fit's report that differ from VT89's (`repfields.vt89_vt90L.film.txt`), NOT MET list by name, as on VT90 against the refit: the gum on the
face aaWidest farthestMm 2.5 to 4.0 and placesOutBefore 17 to 20; the neck's backward steps jawOpen 264 to 267, viseme_E 160 to 161, viseme_O 230 to
231, viseme_TH 186 to 188, viseme_kk 137 to 138. The report's own block says the 21 gum points lowered are of the LOWER gum's 162.

## The laugh's peak, film (stills `/tmp/mouth-proof/vparts/vt90L` against `…/vt89`; `vt90Lread.sh`)

| bar (B5136's, the level trial in the refit's place) | VT89 | VT90L | |
|---|---|---|---|
| (E1) 13.3 degrees: greatest step of the row's top no greater than the joint's | 14 px at column 554, the row's end (joint 5) (`lowertop.vt89.json`) | 5 px (joint 5, at column 437) | MET |
| (E2) 26.3 degrees: step 2 px or less and no greater than the joint's | 2 (joint 2) | 2 px (joint 2) | MET |
| (E3) the lower row's paint past the joined row | 10 px (9 + 1) / 1 px | 0 px / 0 px | MET |
| (E4) the joined row's px 2,670 / 631 or more | 2,670 / 631 | 2,670 / 631 | MET |
| (E5) gums' paint 71 or fewer / 14 or fewer | 71 / 14 | 0 / 0 | MET |
| (N2) px that differ from VT89's stills outside the boxes, lit and parts | | 0 / 0 (inside: 176 px at 13.3 degrees, 52 px at 26.3) | MET |
| triangles of the piece 4,112 | 4,112 | 4,112 (pieceTriangles 4,234 less the band's 122; the head's draw 43,171 and 43,171) | MET |

## The sliver right of the lower teeth (B5171 (4)): ONE look by part masks (`../b5171/sliver.py`, its two prints)

The reader's place (16 px from the seat, 55 px close), carried from sheet 11's cells to the still by the sheet's own crops: 26.3 degrees x 553..559,
y 610..614 (35 px); 13.3 degrees x 566..580, y 681..689 (135 px). On the level trial's parts' still there lie, close: the gums' paint 16 px pure and 7
blended with the hollow's (lit mean RGB 93,27,18: a dark red band, y 679..682); under it a wedge of the lower row's paint 10 px pure and 13 blended
(lit 91,73,59); left of both the tongue (10 px, lit 55,30,22); right and under, the head's own skin (51 px, lit 188,104,80). From the seat: gums 6 pure
and 2 blended, lower row 1 pure and 4 blended, tongue 1, skin 9. In the whole still these are endpieces.py's 71 / 14 px of gums' paint and 10 / 1 px of
lower row's paint past the joined row. WHICH ROWS: on VT90L, whose file moves the last right lower tooth's 61 rows (file rows 23462..23522) and 21 rows
of the lower gum beside it (24066..24086) and no other row ((F2)), the same boxes carry 0 px of the gums' paint and 0 px of the lower row's paint; the
hollow's paint stands there (43 px pure close, lit 61,14,9). So the sliver is that tooth's tip and that piece of the lower gum, MEASURED by the
difference of the two files. UNKNOWN: whether any further row of the gum lies under those px behind the 21 (the parts' still shows the nearest only).

## The widest speech shape (aaWidest: viseme_aa 1.0 with jawOpen 0.749, baked; stills `…/vt89w` and `…/vt90Lw`; `wsread.py`, endpieces, lowertop)

| printed | VT89, 13.3 / 26.3 degrees | VT90L, 13.3 / 26.3 degrees |
|---|---|---|
| lower row's paint in the still | 5,260 / 1,275 px | 5,180 / 1,262 px |
| the joined row | 5,176 / 1,261 px | 5,176 / 1,261 px |
| lower row's paint apart from the joined row, right end (the tooth) | 80 px (61 + 19), x 657..677, y 834..849 / 13 px (11 + 2) | 0 / 0 |
| the same, left end (not the tooth) | 4 px / 1 px | 4 px / 1 px |
| lowertop's joint step | 19 px at column 640 / 9 px at column 589 | 4 px at column 521 / 3 px at column 530 |
| lowertop's greatest step | 21 px at column 456 (the left end's 4 px) / 9 px | 21 px at column 456 / 3 px |
| gums' paint in the still | 1,180 / 256 px | 1,106 / 243 px |
| gums' paint within 20 px of the px that differ | 454 / 90 px | 380 / 77 px |
| gums' paint under the lower row's top | 328 / 69 px | 328 / 69 px |
| px that differ at all between the two | | lit 733 (472 by over 8; greatest 75), parts 435, box x 616..683, y 823..869 / lit 193 (113; 64), parts 121, box x 579..611, y 681..704 |
| what the parts' px that differ turn to (close) | | gums to hollow 159; lower row to gums 64; lower row to hollow 8; blends 193; the rest 11 |

On the level trial the last right lower tooth stands at this face as two pieces apart from the row, 11 to 26 px over the row's top at its end, right of
the tongue, behind the stick's tip. On the one-tooth trial no px of that tooth's paint is seen at either distance; the gum's piece beside it is smaller;
the hollow's paint stands where the tooth's stood. The row of teeth seen is the same 5,176 / 1,261 px on both. WEAKNESS, said in wsread.py: "px that
differ outside 20 px of the tooth's and its gum's px" is 0 by its make (the box is found from the px that differ) and reads nothing.

SEEN on `stills/mouth1/b5160_rows_end_vt89_vt90L.png` (the row's end, whole px enlarged, lit and parts, both kinds): the laugh: on the level trial a dull
wedge and a red band between the tongue and the lip, on the one-tooth trial dark there. The speech shape: on the level trial a pale piece and a red
piece over the row's end behind the stick's tip, on the one-tooth trial the pale piece gone and a smaller red piece left. SEEN on both kinds alike at
the speech shape and not of this trial: red bright sheets at the mouth's left corner (the head's skin by its paint), a thin split down the tongue's
middle, the stick's tip standing in front of the gum.

## Sheet 12 (`vsheet12.py`; sheets/mouth1 at 55158c9e: `sheets/mouth1/vince_film_sheet_12.png`, 1,068,858 B, 1912 x 2006 px, sha256 6d71c760a01c…)

Five rows by lot: the four film views and one of them a second time with one kind in both cells; each kind at A in two of the four rows and at B in
two. The laugh's cells are sheet 11's crops; the speech cells are 600 x 400 (close) and 300 x 200 (from the seat), chosen after the speech still was
seen, because the mouth stands about 310 px tall there. The key is at /tmp/mi/b5160_vince_sheet.key.txt and goes to the lead alone; it is not here.

MENDED after the first push of this file (d735cf25): (E1)'s cell for VT89 read "5 px (joint 5)", written from memory and wrong; lowertop on VT89's still
gives 14 px at column 554 against the joint's 5. The cell is now the measured one.
