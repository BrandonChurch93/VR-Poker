# Sal's second builder: notes of B4856 and B4873 (Dec 9, 2:15 AM to about 4 AM MT)

Scratch and prints alone; nothing here is in src or tests, nothing lands. Every number is MEASURED on this machine by
the command named beside it unless it says STATED or UNKNOWN. Files named `scratch/b4856.*` are copies of the tools
and prints as they stood on /tmp/k/thirteen and /tmp/k/hand. No key of any sheet is in this folder.

"today" = U + F7 with the cut's clearance of 2 mm (print `f7c`). Bars (a) to (e) are B4790's, not moved:
(a) head px no more than 15 mm behind wing px at the middle of the gap's runs at the 7 middle eyes; (b) gap px in
runs of 6 or fewer no more than today's at each of 13 eyes; (c) runs of 40 or fewer, a print; (d) pale px film 0,
rough 55 at most, head move 0.1 mm at most, count 0.02 at most, run 0.30 W left and 0.24 W right at least;
(e) 0 moved points nearer AND under 1 mm, wing px at the close eye 0.9 of today's at least.

## 1. Rulings

- B4856 (1): T1 (the wing form's first trial) NOT MET on depth (rough 15.1 to 39.7 mm, film 21.7 to 28.7) and on the
  gap at 6 of 13 rough eyes. Not carried.
- B4856 (2), B4873 (4): the facing's width is measured by the rule of two edges (left 27 px, 0.126 W; right 21 px,
  0.098 W; W 214 px on the copy). The rule goes word for word into the row's title and comment when the ratios become
  a row (a TEST commit seen failing first), and into every sheet's questions until then. No row written here.
- B4856 (3), B4873 (1) to (3): ONE second form (J1), bars unchanged, its numbers as mailed at 3:10 AM and not tuned.
  NOT MET: one print of where the depth is over, by eye and by run; one sheet through the clerk; no third form.
- B4873 (1): the nine forms of section 2 count as prints, not as the second form; none is carried.

## 2. Nine prints between 2:15 AM and reading B4856 (`face/geombNN.sh <name> <FORM.json>`, then `python3 read.py f7c <name>`)

All are T1 (S8's stop and facing, the ray after the stop) with one change to the ray step. Tools `draw29` (smooth),
`draw30` (even), `draw31` (slope), `draw32` (seen). Columns for each tier: gap px sum of 13 eyes (runs of 6 or fewer);
eyes of 13 with more gap px than today; middle eyes of 7 with the depth over 15 mm; step, the most of 13 eyes, px;
count, the most; run least L/R; pale px sum.

| form | change | rough gap | (b) | (a) | step | count | run | pale | film gap | (b) | (a) | step | count | run | pale |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| today | - | 2770 | - | 7 of 7 | 5.5 | 0.0195 | 0.402/0.167 | 55 | 3536 | - | 7 of 7 | 9 | 0.0145 | 0.364/0.271 | 0 |
| T1 | - | 1516 | 6 of 13 | 7 of 7 | 16 | 0.0116 | 0.391/0.288 | 17 | 1354 | 1 of 13 | 7 of 7 | 20 | 0.0069 | 0.370/0.267 | 0 |
| T2 | smooth 2 | 1654 | 6 of 13 | 6 of 7 | 16.5 | 0.0156 | 0.391/0.292 | 15 | 1399 | 1 of 13 | 7 of 7 | 17.0 | 0.0078 | 0.37/0.267 | 0 |
| T3 | smooth 5 | 1756 | 6 of 13 | 6 of 7 | 11.5 | 0.0181 | 0.391/0.292 | 17 | 1474 | 1 of 13 | 7 of 7 | 19.5 | 0.0088 | 0.37/0.267 | 0 |
| T4 | rin 16 mm | 1637 | 6 of 13 | 5 of 7 | 17.0 | 0.0094 | 0.391/0.288 | 16 | 1413 | 1 of 13 | 7 of 7 | 20.0 | 0.0048 | 0.37/0.267 | 0 |
| T5 | rin 28 mm | 1613 | 6 of 13 | 5 of 7 | 18.0 | 0.0096 | 0.391/0.288 | 13 | 1406 | 1 of 13 | 7 of 7 | 20.0 | 0.005 | 0.37/0.267 | 0 |
| T6 | even 2 | 1651 | 6 of 13 | 6 of 7 | 16.5 | 0.0156 | 0.391/0.292 | 15 | 1412 | 1 of 13 | 7 of 7 | 17.0 | 0.0078 | 0.37/0.267 | 0 |
| T7 | even 5 | 1757 | 6 of 13 | 6 of 7 | 11.5 | 0.0182 | 0.391/0.292 | 17 | 1479 | 1 of 13 | 7 of 7 | 18.0 | 0.0087 | 0.37/0.267 | 0 |
| V1 | rin 28, even 1, slope 3 | 1620 | 6 of 13 | 5 of 7 | 13.0 | 0.0099 | 0.391/0.288 | 13 | 1541 | 1 of 13 | 7 of 7 | 15.5 | 0.0054 | 0.37/0.267 | 0 |
| V2 | rin 28, even 1, slope 2 | 1600 | 6 of 13 | 5 of 7 | 14.0 | 0.0102 | 0.391/0.288 | 13 | 1608 | 1 of 13 | 7 of 7 | 15.5 | 0.0058 | 0.37/0.267 | 0 |
| X1 | seen from 8 eyes | 1517 | 6 of 13 | 6 of 7 | 14.5 | 0.0134 | 0.424/0.292 | 17 | 1458 | 1 of 13 | 7 of 7 | 18.0 | 0.0069 | 0.37/0.271 | 0 |
| J1 | section 3 | 1203 | 5 of 13 | 0 of 7 | 20.0 | 0.0073 | 0.426/0.288 | 285 | 1738 | 3 of 13 | 7 of 7 | 14.0 | 0.0022 | 0.37/0.267 | 0 |

(e), moved film points nearer AND under 1 mm (draw logs): T6 jacket 8, waistcoat 23; T7 12, 17; V1 28, 28; V2 24, 31;
X1 37, 24; the others 0. (My 3:10 AM mail named T7, V1, V2, X1 with 12 to 37; T6 belongs with them, 8 to 37.)

A find from the kind maps (`gap/dump.sh`, `scratch/b4856.dump_side.png`, `b4856.dump_side2.png`; my own look at 5x):
the side eyes' step is a line 1 px broad at the wing's inner top, where the deepened inner strip shows again past the
coat's edge. B4873 (5): it goes into the sheet's questions as one question for the side eyes.

## 3. J1, the ONE second form (`face/J1.json`, tool `form/draw33.mjs`; `bash ./geomb33.sh j1 J1.json`)

T1's stop and facing; the ray step with `target`: each wing point within 28 mm of the head's outline (as the close eye
sees it) goes back along the close eye's ray until it stands 4 mm in front of the head's surface beside it, held
1.5 mm in front of whatever lies behind it, tapered to nothing under weight 0.25; d 0.15 m at most.

RESULT: NOT MET. Not carried.
- (a) rough 0 of 7 over 15 mm (-2.6 to 7.3 mm); film 7 of 7 over (16.0 to 22.2). NOT MET on film.
- (b) rough 5 of 13 eyes more than today (172 against 71; 85/58; 217/78; 76/71; 230/65, all side eyes); film 3 of 13
  (201/200; 183/134; 168/160). NOT MET.
- (c) runs of 40 or fewer, sums: rough 1632 (today 6423), film 1804 (today 5098).
- (d) pale film 0; rough 285 against 55, NOT MET. Head move 0.000 mm. Count and run within their bars.
- (e) 0 moved points nearer AND under 1 mm on both tiers; wing px at the close eye rough 9861 of 13167 = 0.749,
  NOT MET; film 12915 of 13415 = 0.963.
- Edge's step, the most: rough 20.0 px (today 5.5), film 14.0 (today 9).
- Slits (`python3 gap/slits.py dump_f7 dump_t1 dump_j1`, print `b4856.slits.print.txt`): px of other cloth shut in
  between two wing px on a row, runs of 1 to 12, sum of 13 eyes: rough today 310, T1 987, J1 9143; film 255, 425, 3266.

WHY (J1's draw logs): wing points went back by 201.0 mm at most on rough, 100.8 mm on film. The "head's surface
beside the point" was, at the wing's top, the head's far outline (jaw corner, neck, ear); points with nothing behind
them to hold them ran far back; the wing is pulled into slivers with the vest between them
(`scratch/b4856.look_j1_zoom.png`, the close stills at 6x: rough above, film below; my own look, no reader's).
B4153 ("No form with the vest's dark strips goes on a sheet") bears on J1; see section 5.

## 4. The one print: where the depth is over, by eye and by run (`python3 depthover.py`, `b4856.depthover.print.txt`)

From `gap/coatdepth.py <dump dir> 6` on the dumps of today's form, T1 and J1 (`b4856.f7.coatdepth.txt`,
`b4856.t1.coatdepth.txt`, `b4856.j1.coatdepth.txt`): for each eye's gap runs of 6 px or fewer, how far the head's px
lies behind the wing's px, how far the px between them lies behind the wing's px, and how far the head's px lies
behind that px. Its middles differ from the row's own depth by 0.1 to 5 mm; the row's is the bar's number.

- FILM: at each of the 7 middle eyes the px between is a cloth 1.7 to 3.7 mm behind J1's wing (4.3 to 7.6 behind
  T1's, 37.5 to 40.7 behind today's) and the head's px stands 4.4 to 16.0 mm behind that cloth. The coat's cloth lies
  between the wing and the head; a wing in front of that cloth cannot come within 15 mm of the head there. B4873 (2):
  NOT MET by that name; not a ground for a third form. UNKNOWN: which mesh the cloth is, px by px.
- ROUGH: at all 7 middle eyes the px between is the far room, 285 to 308 mm behind J1's wing (an open gap); head
  behind wing today 71.9 to 79.8, T1 16.8 to 40.5, J1 2.5 to 8.0.

## 5. The sheet of B4873 (3) and B4886 (2)

B4153 ("No form with the vest's dark strips goes on a sheet") against B4873 (3), which named J1 for the sheet: my
default was J1 off the sheet; B4886: the default stands. The sheet is today's form and T1 by an even lot with a null
row: branch `sheets/sal2`, commit a2e9f783d72b8eaf99372b49000221541b3c5d8e, path
`sheets/sal2/sheet_sal_collar_b4873.png`, 2,860,375 bytes, 1352 by 3598 px, sha256 af4b44eb...0a3b78. Nine rows:
three from the seat, two close, two from the eye 0.15 m to the left at y 1.2, two from the eye 0.15 m to the right.
Tool `face/sheet10.py` (`b4856.sheet10.py.txt`); seat draws `face/four2.sh`, side-eye draws `face/side.sh` (stopped
before J1's last draw, which was no longer wanted). The lot is drawn row by row and kept only if each kind lies 4
times in each place over the 8 rows that are not the null row; the tally is counted from the record of what was
pasted where. Every draw's head move print: 0.000 mm. The key and that record are not in this folder; the key went
to the lead alone (3:54 AM). Sent to the clerk 3:54 AM with five questions: the depth from the seat; nearer the copy
(close); the side eyes' 1 px line; the two-edges rule word for word; anything else. No reading yet.
`scratch/b4856.look_j1.png` and `b4856.look_sideL.png`: today, T1 and J1 side by side (rough above, film below), for
my own look; J1's slivers are plain in both.

## 6. B4856 (4): which tier is off against the hand's bone (`b4856.hand.*.py.txt`, print `b4856.hand.tier.print.txt`)

Read with numpy alone from `public/assets/men/sal-body.rough.glb` (sha256 e9b0e48d6714...bc583) and
`sal-body.film.glb` (e173dd0daae5...1162); no code of the game; the hand not posed.
- The two files' inverse bind matrices differ by 0.000000 over 51 bones.
- The left hand (sal_body points carried by hand_L at 0.999 or over) in hand_L's frame, mm: rough 165 points, film
  369; both x -69.3 to 69.3 and y 16.0 to 128.5; z rough -30.7 to 30.7, film -32.6 to 32.6; the box's middle 0.00 off
  the bone's axis on both. NEITHER tier's hand is shifted against the bone.
- 105 of rough's 165 points are film points; every rough point lies within 0.86 mm of film's skin. Of film's 369
  points 160 stand 1 mm or more outside rough's skin, 21 at 3 mm or more, the most 3.46 mm. Rough's hand is film's
  with half the points a ring (y 77.0: 11 against 21).
- The wrist builder's points: rough 52 at (69.3, 77.0, 0.0), film 197 at (66.7, 77.0, 12.9), 13.2 mm apart on one
  ring; film 197 stands 3.35 mm outside rough's skin; it is on the hand's little-finger edge, 34.5 mm toward the
  wrist from the knuckle row.
- STATED (his): 92.0 and 86.0 mm over the felt at step 8. UNKNOWN: how the 6.0 mm splits in his pose. No mend made.
- B4886 (3): no change; the 3.46 mm of rough facets inside film's skin is a KNOWN DIFFERENCE OF THE TIERS, written
  at the head of the print's file.

## 7. NOT MET, by name

The gap ((a) on film by the coat's cloth between; (b) at the side eyes); the wing's outline (leaf end, inner edge's
steps); the upright wing with a corner under the jaw; the hard px stairs; the dark strip; the flat facets on rough;
the toothed upper edge under the chin on film; rough px of the island of 187 beside the head; the side eyes' 1 px
line. Facing: CARRIED, NOT PLACED. T1 and J1: not carried.
