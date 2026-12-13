# B7383 (5), (6): the result

Clock 7:50 PM MT, Dec 12 (read). Root free 1,957 MB, memory 4,603 MB. Zero starts of a page. ONE script,
`read8_b7383.py`, run ONCE: exit 0, 0.7 s (forecast 2 s, low 0.5, high 20; bound 25 s). Words and reader pushed first at
b4222fbb6; the print pushed as it came at 52096ce83: `out/read8_1.txt` (the error file is empty).

## Said first: what fell, and my faults

- (H7) FELL. I forecast that the rough head's upper teeth rows are `piece.rough.npz`'s rows under the fit. They are not
  found there: the nearest piece row stands 7.48 mm away at the middle (film: 5.65 mm). My forecast of 0.53 mm in the
  piece's own frame came 0.000.
- Fault 1: in Report 495 I called the upper teeth's place "mine". I had not read it. This read does not bear it out
  (see (6) below). Said, not mended.
- Fault 2: (H7)'s rule (origin + scale times v) was my guess; I did not read `fit_mouth.py` for it. So "not found
  there" by distance alone could be my rule. The counts below do not hang on that rule.
- Fault 3: `WORDS_b7383.md` carries "Clock 7:52 PM". I wrote it without reading the clock. The push of the words was at
  7:49 PM by the clock. Said, not mended.
- (H1) to (H6) HELD.

## (5) The four points as the eye of the px read sees them

MEASURED by file. The eye (0, 1.20, 0.90), 70 degrees, 1080 by 1080, looking at each page's own aim (b7296's and
b7311's prints); the head set in the room by the print's forward vector. The head's roll: NOT READ, taken as none.
The eye stands 1,124.9 mm (film) and 1,125.9 mm (rough) from the aim; 10.26 degrees to the side of the head's
forward, 0.29 degrees up; 0.6856 and 0.6850 px a mm.

| point | film: depth mm, column, row | rough: depth mm, column, row |
|---|---|---|
| upper lip's lower edge | 1,070.51, 547.43, 535.78 | 1,070.27, 548.49, 535.27 |
| upper teeth's lowest | 1,076.95, 548.29, 542.23 | 1,076.93, 546.98, 542.87 |
| lower lip's upper edge | 1,082.21, 545.77, 553.83 | 1,082.14, 546.80, 553.77 |
| lower teeth's highest | 1,088.93, 544.04, 554.29 | 1,090.26, 544.49, 554.73 |

| along the eye | film | rough |
|---|---|---|
| the teeth shown, px | 6.44 | 7.60 |
| the open under them (down to the lower lip), px | 11.60 | 10.90 |
| the open over the teeth shown | 1.801 | 1.433 |
| the same with all four at one depth | 1.819 | 1.448 |
| by file in read7's way | 1.818 | 1.444 |
| the px read's ratio (b7365) | 1.197 | 0.349 |
| the px read's teeth a column, px | 6.04 | 7.10 |
| the px read's dark a column, px | 7.24 | 2.48 |
| the teeth shown less the px read's teeth, px | +0.40 | +0.50 |
| the open less the px read's dark, px | +4.37 | +8.42 |

- The ratio along the eye does NOT come near the px read (my rule, set before: within 0.15 on both). Film stands 0.604
  over it, rough 1.084 over it. **NOT EXPLAINED** by the four points.
- No point's depth makes it. Depth moves the ratio by 0.018 on film and 0.014 on rough. The lower lip's edge stands
  5.25 mm (film) and 5.22 mm (rough) farther from the eye than the upper teeth's edge; the depths of the four points
  agree between the tiers within 1.4 mm.
- What agrees: the teeth shown. By file 6.44 and 7.60 px; by the px read 6.04 and 7.10 px a column.
- What does not: the open under the teeth is 11.60 and 10.90 px by file; the px read found 7.24 and 2.48 px a column
  of it dark (under Lum 32). So 4.37 px of the open on film and 8.42 px on rough are not dark by the px rule. What
  stands in those px: NOT READ.

Left unread (I read nothing further, as B7383 (5) has it):

- What stands in the open under the teeth along that eye on each tier (which parts, and their light).
- The light at that still.
- The px rule itself: Lum 32 as the mark of dark; the teeth by each tier's mask.
- The columns away from the middle: the px read sums 68 and 69 columns; this read is ONE plane at the middle.
- The head's roll at that frame.
- The page's weights at that still are NOT among the unread: both pages read back the same 22 (read7's (G3)).

## (6) Which file and which rows set the rough upper teeth's lowest point

MEASURED, rough head cf2fda54cd2315dc:

- The rows: **5857** (x -0.10 mm, 108.79 mm under the eyes' middle, z 51.57) and **5872** (x -2.11, 108.64, z 51.61).
  The next rows in the slab stand 3.7 mm higher (5869 at 105.08; 5854 at 104.64). Row 5857 is the lowest of all 441
  rows of part 1 on rough.
- Film head 29570caa9cfa7558: the lowest in the slab are rows 18106 (x 1.96, 107.81), 18122 (x -0.73, 107.62), 18146
  (x -2.51, 107.40). Film's lowest of all 1,263 rows of part 1 is 109.27 at x 13.41, not at the middle.
- By bin of 2 mm of x, rough less film: at x -4 to -2: -1.24 mm; at -2 to 0: -1.17 mm; at 8 to 10: -0.36 mm; at 10
  to 12: +0.01 mm. In the other bins rough holds 0 to 4 rows and no edge row, so they say nothing.
- So at the middle the rough edge stands 1.2 mm lower than film's over 4 mm of width, and at 8 to 12 mm to his left
  the two agree within 0.4 mm. It is not the whole set standing lower.

Which file: **NOT FOUND by this read.**

- Not `pipeline/mouth/built/piece.rough.npz` (f0c6d5d66c3f8485) by count: it holds 154 rows of part 1 and its paper
  (`piece.json`) says 230 triangles of upper teeth; the head holds 441 rows and (by b7296's page print) 818 triangles.
  Film: the piece 804 rows, 1,452 triangles; the head 1,263 rows, 2,462 triangles.
- STATED by `built/vince.rough.json` and `built/vince.film.json` (my fit's own reports, read by hand for their keys):
  "before": rough 12,646 triangles, 7,439 points, part 1: 818; film 50,600 triangles, 28,273 points, part 1: 2,462;
  "after": part 1: 230 and 1,452. The two heads I read hold the "before" counts in full (rough 7,439 rows, 12,646
  triangles; film 28,273 rows, 50,600 triangles).
- So, by count, the upper teeth in both heads read here are the head's own inside as it stood before my piece is
  fitted, not my piece's rows. Which file of the head's makes them: NOT READ (by name only, unread:
  `pipeline/heads/vince/mouth_inside.py`, `teeth_count.py`, `tripo/pair_teeth.py` at the pair's tip).
- What that does to Report 495: the 0.97 mm of the upper teeth's place is not shown to be mine. The numbers stand;
  the word "mine" is withdrawn.

No change proposed in this pass, as B7383 (6) has it.

## Guard

No hash, count or name of B7383 differs from my paper. The lead's bound was 50 s; I held 25 s, the stricter.

## Standing

(D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. The lining's colour trial on film CLOSED, NOT MET. Part 4's
colour closed by paper as not borne out; not MET. FOUND, NOT MENDED: faces 8765, 8772, 11358, 9457; part 5's point
colour on Vince at C6.21 (LEAVE); the test's 2 red rows of 7; the sheet tool's lot. N2, N3, C6 CLOSED unread, not met.
Lower set parked; proposals 2, 3, 4 not taken. Sheet 20 to no reader; key unopened. Nothing called MET on scratch.
Nothing named, placed, offered or laid. No file of Vince's head changed. I sent his head's builder nothing.

I wait on the lead's word.
