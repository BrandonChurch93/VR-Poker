# sal2: B5229 (3) with B5232 (2): the gap itself, shirt collar to coat at his left side (print, no build)

Drawn 11:58 AM to 12:22 PM MT, Wednesday; tree c9dc57f9, 0 changed (the three draws with the head builder's files: his two GLB over the
tree, sha 0fff1d07 film, cc14b3fe rough, then the tree's own back: 0 changed, sha 5356fb21, ffcee66d). No src line, no test, no approved
file touched. V1 and P1 were read on copies in /dev/shm only; no picture with them is pushed or mailed; their numbers alone are here.

All MEASURED: `bash /tmp/k/print/all44.sh` (12 draws), `bash /tmp/k/print/head44.sh` (3 draws), `python3 tab44.py ...` (gap44.py on each),
`python3 ref44.py` (the copies). Night.later seed 1987, line D2.10. Close eye: 0,1.25,0.90 to 0.03,1.16,-0.58, fov 30, 768 by 768
(1.11 to 1.20 mm per px at the wing). Seat eye: the page's own still "eyes", 1280 by 960, fov 70 (2.32 to 2.48 mm per px).
Tick 0 = rest; tick 58 = Sal in the action "laugh" (head's whole turn 13.7 deg, yaw 0.0, body risen); tick 124 = idle, head's yaw -20.6 deg.

## Rules of the read (gap44.py)

- Each px of the id / file-place / room-place pictures is ONE surface (no smoothing). Lit colours are of the page's canvas (edges mixed).
- WINDOW: follows his left collar wing: the wing's seen px give a least-squares map from the wing's file places to the picture (rms 0.04 to
  0.27 px); the file place of the wing px nearest 452,495 of the close tick-124 draw is put through it; the window is 60 mm to its left,
  66 mm to its right, 85 mm up, 55 mm down. (A first version held the window to a room place; at tick 58 the body has risen and that
  window showed his chest: those zeros were thrown away, not reported.)
- GAP: by rows, a run of px that are no cloth of his, with a px of his left wing at its left and any cloth of his at its right.
  mm = px times mm per px at the wing edge's depth (across the eye).
- BEHIND: px of the window that are his cloth more than 150 mm further from the eye than the wing (the coat's far side at room z -0.99 to
  -0.91, front faces, seen through the hollow) or head px cut off from the face's piece. "Wing at the left" rows are the gap cloth to cloth.
  Rows with the face at the left hold also the coat's collar behind the neck, which V1 and P1 show too: not a fault by themselves.
- PART: head px of the window cut off from the face's piece (the shape the bar reads). SKIN: head px of the face's piece 2 to 6 px straight
  above a px of his left wing. Luma = 0.2126 R + 0.7152 G + 0.0722 B of the picture's values. R/B = mean R over mean B.

## (3) The gap, as the tree stands

| tier, eye | tick | GAP px | rows | breadth px most / middle | mm most / middle | filled by | wing-left BEHIND rows | its breadth px most / middle | mm most / middle |
|---|---|---|---|---|---|---|---|---|---|
| rough close | 0 | 18 | 5 | 7 / 3 | 7.6 / 3.2 | skin paint, face's piece | 0 | 0 | 0 |
| rough close | 58 | 108 | 13 | 15 / 9 | 17.0 / 10.3 | skin paint, face's piece | 0 | 0 | 0 |
| rough close | 124 | 162 | 27 | 8 / 7 | 9.0 / 7.8 | the cut-off part, dark paint | 27 | 23 / 20 | 25.8 / 22.2 |
| rough seat | 0 | 4 | 2 | 3 / 2 | 6.7 / 4.5 | skin paint | 0 | 0 | 0 |
| rough seat | 58 | 23 | 6 | 7 / 4 | 16.5 / 9.4 | skin paint | 0 | 0 | 0 |
| rough seat | 124 | 44 | 15 | 4 / 3 | 9.4 / 7.0 | the part | 13 | 11 / 8 | 25.7 / 18.5 |
| film close | 0 | 103 | 11 | 14 / 10 | 15.1 / 10.8 | skin paint, face's piece | 0 | 0 | 0 |
| film close | 58 | 163 | 15 | 17 / 12 | 19.4 / 13.1 | skin paint, face's piece | 0 | 0 | 0 |
| film close | 124 | 359 | 41 | 12 / 10 | 13.4 / 11.1 | the cut-off part, dark paint | 41 | 24 / 13 | 26.9 / 14.6 |
| film seat | 0 | 20 | 5 | 6 / 5 | 13.5 / 11.2 | skin paint | 0 | 0 | 0 |
| film seat | 58 | 35 | 7 | 8 / 4 | 18.9 / 10.6 | skin paint | 0 | 0 | 0 |
| film seat | 124 | 76 | 19 | 6 / 5 | 13.8 / 11.5 | the part | 19 | 11 / 6 | 25.7 / 13.9 |

- Lit colour of the GAP px: tick 0 rough 172,104,72 (luma 116.5), film 222,150,116 (163.1); tick 58 rough 197,122,87 (135.1), film
  217,143,108 (156.3); tick 124 rough 122,66,50 (77.0), film 113,53,41 (64.7).
- In the room, tick 124, close: from the wing's outer edge px to the coat's front edge px (middle of the rows): film 47.7 mm (14.0 to the
  side, 45.2 toward the eye), rough 61.2 mm (19.2 to the side, 50.0 toward the eye). Further from the eye than the wing's anchor px (least / middle / most): the head's
  cut-off part film 25.7 / 64.3 / 116.8 mm, rough 77.1 / 91.3 / 106.5 mm; the coat's far side film 282.2 / 287.6 / 298.4 mm, rough
  227.1 / 263.5 / 301.7 mm (gap44.py with one print line added, both tick-124 close draws).
- BEHIND px in the window, close: rough 234 / 0 / 1658 (coat's far side 234 / 0 / 1495, part 0 / 0 / 163) at ticks 0 / 58 / 124; film
  133 / 0 / 565 (133 / 0 / 206, part 0 / 0 / 359). With the face at the left: rough 43 rows (most 8 px) / 0 / 55 rows (most 28 px);
  film 29 rows (most 10 px) / 0 / 0.

## (3) The same place on the copies of V1 and P1 (numbers only; ref44.py)

| | V1 (rows 630..730, 57 read) | P1 front view (rows 425..535, 72 read) |
|---|---|---|
| px between the last collar-bright px and the first coat-dark px | least 0, middle 1, most 1 (1.0 mm at 0.97 mm per px) | least 0, middle 1, most 1 (0.9 mm at 0.86 mm per px) |
| those px | 56 px, 147,88,79, luma 99.8 (a mix of collar and coat) | 48 px, 193,172,152, luma 175.0 |
| a line darker than the coat's middle by 15 or more, right after the edge | in 14 of 57 rows, most 1 px; 14 px, 75,28,31, luma 37.9 | in 64 of 72 rows, middle 7, most 11 px (6.0 / 9.5 mm); 433 px, 97,68,65, luma 73.9, R/B 1.50 |
| collar | 206,146,132, luma 158.0, R/B 1.56 | 228,214,191, luma 215.3, R/B 1.19 |
| coat beside it | 88,54,62, luma 61.8, R/B 1.43 | 123,100,107, luma 105.0, R/B 1.15 |
| lit skin nearest the collar | 218,138,97, luma 152.4, R/B 2.24 | 175,131,110, luma 139.1, R/B 1.60 |
| skin in the jaw's shade beside the collar | 112,55,44, luma 66.0, R/B 2.54 | 172,123,98, luma 132.0, R/B 1.76 |

Boxes were picked by eye on gridded crops (collar, coat, skin). mm per px: our head's file height crown to chin 253.6 mm over the copy's
crown-to-chin px (V1 261.5; P1 294, or 313 to the fold under the chin = 0.81). Rows that did not start collar-bright were not read.
P1's side view shows his RIGHT side: shirt collar between neck and coat the whole way, no skin between; not measured.

## (2) The part's lit colour with the head builder's two files (b3ae8746), tick 124, close

| draw | part px (shape) | part lit mean | luma | R/B | neck skin above the collar: n, mean, luma, R/B | part px darker than the skin's mean by 20 or more | paint red < 140 |
|---|---|---|---|---|---|---|---|
| rough, 36 mm, his files | 163 | 231,163,128 | 175.2 | 1.81 | 453; 183,109,76; 122.4; 2.41 | 0 | 0 |
| rough, 51 mm, his files | 217 | 232,165,129 | 176.5 | 1.80 | 453; 183,109,76; 122.4; 2.41 | 0 | 0 |
| film, his files | 359 | 226,157,120 | 168.9 | 1.88 | 461; 186,113,80; 126.0; 2.32 | 0 | 0 |
| rough, 36 mm, the tree's files | 163 | 123,67,51 | 77.8 | 2.40 | 453; 119.1; 2.48 | 146 | 162 |
| film, the tree's files | 359 | 113,53,41 | 64.7 | 2.73 | 461; 122.8; 2.34 | 353 | 359 |

- With his files the part is LIGHTER than the neck skin above the collar: by 52.8 levels (rough 36), 54.1 (rough 51), 42.9 (film).
  The neck there lies in the jaw's shade (luma 10th / 50th / 90th percentile: rough 105.1 / 123.8 / 136.4, film 94.7 / 122.8 / 162.8).
- The shape does not move with the paint: 163 / 217 / 359 px, GAP rows and breadths as in the table above.
- On the copies: the place holds no px of a part (0 to 1 px between collar and coat). "Darker than the skin by 20 or more" among the
  edge's own px: V1 54 of 56 (collar and coat mixed, luma 99.8 against lit skin 152.4), P1 2 of 48. P1's dark line on the coat side
  (433 px, luma 73.9) is 65 levels under P1's neck skin (139.1): what surface it is stays UNKNOWN from a picture.

## What this answers, and what it does not

1. Why the gap stands open on film at tick 124 (MEASURED): the coat's front edge stands off the collar wing's outer edge (film 14 mm to
   the side and 45 mm toward the eye, rough 19 and 50), so the eye looks past the wing into a hollow. At ticks 0 and 58 the jaw covers
   those rows (0 rows with the wing at the left); the head's turn of -20.6 deg carries the jaw off them, and the head's skirt, which turns
   with the head, shows in the hollow. Whether the hollow is as broad at tick 0 behind the jaw is UNKNOWN from a picture (the jaw covers it).
2. Whether the approved pictures show skin there (MEASURED on copies): no. V1 and P1 show collar, then coat, with 0 to 1 px between.
   Ours shows head px there at every tick read: skin-painted at ticks 0 and 58 (18 to 163 px close), the part at tick 124.
3. NOT answered: whether a viewer reads our skin-painted notch at ticks 0 and 58 as a fault; that is a sheet's question, not a print's.
4. What flatters: the GAP rule needs a wing px at the left, so rows where the jaw meets the coat with no wing between are not in it;
   mm are across the eye, not along the cloth; the seat rows are few px (2 to 19 rows), so their middles are coarse.

Sheet of own draws: kit/notes/sal2/scratch/b5229.gap.png, 2320 by 2160, the close eye; each tile is that draw's window (116 by 128 px)
at 4 times, plain above, marked below (green GAP rows, blue BEHIND rows). Whole print: scratch/b5229.all.txt; rows: scratch/b5229.rows.json.
