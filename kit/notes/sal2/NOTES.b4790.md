# Sal's second builder: notes of B4739 (4), B4790 and B4806 (Dec 9, after midnight MT)

Scratch and prints alone; nothing here is in src, nothing lands. Every number is MEASURED on this machine by the
command named beside it unless it says STATED or UNKNOWN. Files named `scratch/b4790.*` are copies of the tools as
they stood on /tmp/k/thirteen (draw tool, forms, prints).

## 1. Sheet m377 (U against U + facing F7), both readers

STATED by the readers z2 and y2, read by the key (the key is with the lead, not here): U + facing is put nearer the
copy in 8 of 8 row readings, each time for U's small pale pieces alone; px differing between the two cells of a row
209, 98, 35, 22 (both readers; my own counts the same). Both, all eight cells: shading far from the copy's (flat
facets on rough), a dark band of 1 to 5 px between wing and face. z2: outline and edge far in all eight (upright
wing with a corner under the jaw, hard px stairs). y2: outline and edge near in the U + facing cells; a toothed
upper edge under the chin on film. B4790 (2): the facing is CARRIED, NOT PLACED.

## 2. The gap (B4739 (4)): what was tried, 13 eyes each (`face/geomb27.sh <name> <FORM.json>`, print `<name>.13eyes.txt`)

"today" = U + F7 with the cut's clearance of 2 mm. gap6 = gap px in runs of 6 px or fewer (the bar's count), gap40 =
the same with runs to 40 px (print (c), `gap/zz.winggap.test.ts`), both summed over 13 eyes. count = B4153's count,
the most of 13 eyes (bar 0.02). wing px at the close eye (today rough 13167, film 13415).

| form | what | rough gap6 | rough count | rough wing px | film gap6 | film count | film wing px |
|---|---|---|---|---|---|---|---|
| F7 | today | 2770 (gap40 6423) | 0.0195 | 13167 | 3536 (gap40 5098) | 0.0145 | 13415 |
| G2 | clearance 1 mm | 1727 | 0.0247 OVER | - | 3222 | 0.0186 | - |
| G1 | clearance 0 | 1536 | 0.0283 OVER | - | 2312 | 0.0235 OVER | - |
| H1 | wing 30 mm back (dz) | 2767 | 0.0120 | 12135 | 3545 | 0.0068 | 12322 |
| H2 | wing 60 mm back (dz) | 3012 | 0.0049 | 10963 | 2107 | 0.0014 | 10896 |
| K1 | dz 30 mm, clearance 0 | 1767 | 0.0223 OVER | 13153 | 1107 | 0.0153 | 12854 |
| K2 | dz 45 mm, clearance 0 | 1671 | 0.0188 | 12276 | 748 | 0.0116 | 11875 |
| R1 | back 45 mm along the eye's rays, clearance 0 | 1618 | 0.0167 | 12806 | 652 | 0.0098 | 12325 |
| R2 | the same, 60 mm | 1241 | 0.0128 | 12397 | 128 | 0.0059 | 11385 |
| S1 | R2, each point held 4 mm in front of what its ray meets | 1289 | 0.0116 | 13635 | 1151 | 0.0052 | 13957 |
| S4 | S1, no point nearer a thing than 1 mm (or than before) | 1318 | 0.0125 | 13698 | 1186 | 0.0053 | 13964 |
| S6 | S4, the move falling to 0 at 16 mm outward of the head | 1399 | 0.0122 | 14166 | 1164 | 0.0056 | 14009 |
| S8 | S4, the move falling to 0 at 6 mm outward of the head | 1315 (gap40 1724) | 0.0137 | 14162 | 1169 (gap40 1218) | 0.0076 | 14035 |
| S10 | S8, the lift's weight to the power 0.35 | 1227 | 0.0123 | 13596 | 1167 | 0.0066 | 13546 |
| S11 | S10, 80 mm | 1259 | 0.0122 | 13288 | 1032 | 0.0062 | 12722 |
| T1 | S8, the move made AFTER the cut (draw28, form.ray.after) | 1516 (gap40 1816) | 0.0116 | 14238 | 1354 (gap40 1396) | 0.0069 | 14001 |

- Step 0 (`gap/behind.sh`): behind the coat's cloth in the gap px nothing of the man lies in 2636 of 2770 rough px
  and 2523 of 3536 film px: the coat's collar is not the lever (B4790 (3)).
- A plain move back (H, K, R) narrows the wing: its lower and inner parts pass into the neck and behind the cheek
  (R2 film width at the close eye 0.027 / 0.012 W by the row's measure against 0.066 / 0.066 today).
- S1 to S8 are the draw tool `scratch/b4790.draw27.mjs.txt` (draw26 + form.ray {d, eye, keep, near, rin}): each
  lifted wing point goes back along the ray of the room's eye [0, 1.25, 0.9] through it (its place in the picture
  from that eye stays), d times the lift's weight, stopped keep in front of the first thing of the room the ray
  meets behind it, brought forward again if it would stand nearer than near to a thing and nearer than before, the
  move falling to 0 where the head is rin or more inward of the point.
- S4 and S6 in my own look at 2x: the wing's outer edge against the coat is frayed (pale shreds), most on film: no
  sheet. S8 at 4x: the fray is not seen on the right wings; the dark strip is not seen in the four wing crops; a thin
  pale spike stands beside the cheek over the rough left wing's top and teeth at the film left wing's top.

- T1 (`scratch/b4790.draw28.mjs.txt`, draw27 + form.ray.after; draw28 holds all of draw27): the cut is made as today
  with the wing in front, then the points go back. In my own look at 4x (`scratch/b4790.look_t1w.png`: left wing F7,
  left wing T1, right wing F7, right wing T1; rough above, film below): the spike over the rough left wing's top is
  not seen; teeth stand at the film left wing's top; the dark strip is not seen in the four T1 crops.
  T1 against the bars, by eye (`scratch/b4790.t1.read.txt`): (a) NOT MET (middle eyes rough 15 to 40 mm, film 22 to
  29 mm); (b) NOT MET on rough at the 6 side eyes (156, 229, 177, 220, 230, 140 against 119, 71, 58, 78, 71, 65) and
  on film at 1 eye (144 against 134); (c) under today's at 13 of 13 eyes on both tiers; the strip at the close eye:
  runs 138 to 57 rough, 129 to 74 film, a run's px middle / nine tenths 3 / 4 to 1 / 1 and 3 / 4 to 1 / 2; (d) pale
  film 0, rough 17 (the island of 187, 6 eyes), the head's move 0.000 mm, count most 0.0116 and 0.0069, run least
  rough 0.391 left, 0.288 right, film 0.370, 0.267; (e) 0 points nearer AND under 1 mm, wing px 1.08 and 1.04 of
  today's; the step: at the 7 middle eyes rough 2 to 10 px (today 2 to 3.5), film 3 to 5 px (today 3); at the 6
  side eyes rough to 16 px (today to 5.5), film to 20 px (today to 9).

## 3. S8 against the bars (a) to (e) of the 12:47 AM mail (B4790 (4): not moved)

- (a) depth at the middle of the runs, 15 mm at most: NOT MET (middle eyes rough -22 to 58 mm, film 21 to 28 mm;
  today 71 to 80 and 51 to 66).
- (b) gap px no more than today at any eye (runs of 6 px or fewer): NOT MET on rough at the 6 side eyes (148, 221,
  188, 234, 214, 126 against 119, 71, 58, 78, 71, 65), on film at 1 eye (145 against 134); under today's at the
  other eyes (close 424 to 33 rough, 399 to 73 film; seat 80 to 1, 85 to 16).
- (c) the print with runs to 40 px: under today's at 13 of 13 eyes on both tiers (the bar's 6 px limit leaves most of
  today's side-eye gap uncounted).
- The strip's breadth (B4790 (4)): a run's px, middle / nine tenths, at the close eye: rough 3 / 4 to 1 / 1, film
  3 / 4 to 1 / 2; runs 138 to 33 and 129 to 52.
- (d) pale px film 0, rough 13 (all on the island of 187, 4 eyes; today 55); the head's move 0.000 mm; count most
  0.0137 rough, 0.0076 film; run least rough 0.428 left, 0.292 right (today's 0.167 at x-0.15_y1.3 is 0.292),
  film 0.364, 0.267. Holes: UNKNOWN (no print of them). The ratios: the run's as today; the width UNKNOWN (B4806 (2)).
- (e) moved points nearer than before AND under 1 mm from a thing: 0 on both tiers; wing px 1.08 (rough) and 1.05
  (film) of today's at the close eye.
- The step in the edge against the face (B4614's row, 5 px): WORSE: most of 13 eyes rough 26.5 px (today 5.5), film
  26 px (today 9).

## 4. The width's rule (B4806 (2)): `scratch/b4790.width.py.txt`, print `scratch/b4790.width.print.txt`

Run on /dev/shm/sal2w/copy_v1.png, a copy (sha256 417bacf7..., line 9 of the manifest read as text).
- The rule as it was (collar tone by R >= 175 and hue, the largest joined piece each side, the row half way between
  the wing's top and the jaw row y 174, W 214 px): left 18 px = 0.084 W, right 22 px = 0.103 W. With the bound 10
  under: 20 and 22 px. With the bound 10 over: left 0 px (the wing falls apart from the side's largest piece),
  right 22 px. By Lum (bound 133, the 1st hundredth of the wings' Lum): 33 / 19 / 0 px left, 22 / 22 / 22 right.
  The left moves by MORE than a fifth.
- The two-edges form (the steepest fall of Lum each side, on the same rows): left x 68..93 = 26 px = 0.121 W, right
  x 251..273 = 23 px = 0.107 W; with Lum the mean of 3 and of 5 rows: 26, 25 and 23, 23 px.
- The ROW moves it more than the bound: the band widens by about 0.7 px a row downward (left 20 px at y 125, 31 px
  at y 141; right 20 px at y 132, 38 px at y 148). On y2's own rows (left y 114, right y 122) my tone band gives
  11 and 14 px against his 10 and 13. The five measures of the copy differ by where the jaw row is taken (the chin
  row y 174, or the jaw line beside the wing at y 135 to 144), not by the tone bound.
- The two-edges form above still takes its row from the tone piece's top (with R >= 185 the left has no row). The
  print's last part gives a rule with no tone bound on the band: the row is 0.18 W over the chin row (y 135); each
  side, the px of greatest Lum outside the head's skin and within 0.25 W of it; from that px each way, the px step
  with the greatest fall of Lum within 0.15 W; the width is the px from edge to edge, both in, over W. The copy by
  it: left x 68..94 = 27 px = 0.126 W, right x 253..273 = 21 px = 0.098 W (the same with Lum the mean of 3 and of 5
  rows). The row at 0.16 and 0.20 W: left 31 and 25 px, right 23 and 19 px (within a fifth); at 0.14 and 0.22 W:
  left 34 and 22 px (MORE than a fifth at 0.14), right 25 and 18 px. W and the chin row with the skin's R bound
  75 / 85 / 95: W 214 / 214 / 214 px, chin row y 176 / 174 / 173.
  THE RULE FOR THE NEXT SHEET'S QUESTIONS, word for word:
  "Lum = 0.299 R + 0.587 G + 0.114 B. The chin row is the lowest row of the face's skin at the head's centre
  column. W is the head's breadth, lit rim in, on the row 0.60 W over the chin row. The measure row is 0.18 W over
  the chin row. On it, each side: take the px of greatest Lum outside the face's skin and within 0.25 W of the
  skin; from that px go toward the face and away from it, to 0.15 W each way; the band's edge each way is the px
  step where Lum falls the most. The width is the px from edge to edge, both ends in, over W. Write the row, the
  two x and W."

## 5. NOT MET, by name

- The gap: section 3 (a), (b).
- The wing's outline: the leaf end and the inner edge's steps; the upright wing with a corner under the jaw; the hard
  px stairs; the dark strip; the flat facets on rough; the toothed upper edge under the chin on film (B4806 (1)).
- Rough: px of the island of 187 points beside the head (55 today at 6 eyes); band or cap triangles: UNKNOWN.
- Rough: B4153's run right 0.167 at one eye of 13 with U and U + F7 (bar 0.24).
- The width: UNKNOWN (B4806 (2)), neither met nor not met.
