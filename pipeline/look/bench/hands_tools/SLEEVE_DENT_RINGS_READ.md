# More rings where the dents lie: a sum, no build (the lead's B5894 (3a))

Written 08:12 AM MT, Dec 10, 2026. Tool: pipeline/look/bench/hands_tools/dent_rings_sum.py (it reads dent_forms_sum.py's
forms; both ran from /tmp). No bar is called MET on this; it is a read. Road (a) does not hold both rows by sum.

## How the sleeve is laid again (MEASURED check)

The sleeve's rings and strips are laid in the cuff's own frame by build_denim_cuff's own sums and carried into the
file's frame. Against the standing files: 493 sleeve points a rough hand and 2,736 a film hand matched, worst miss
0.00001 to 0.00002 mm. At 1 times the rings, with the quads cut as the files cut them, the sum gives the tests' own
rows: no dent 0, 0, 0, 0 (greatest 30.7, 33.1, 28.1, 28.1); the tip's dents at 4.8 mm 99 (72.9), 65 (63.3), 281
(66.2), 187 (64.1).

The fold row reads the cloth at the standing rings' own picture rows (14 rough, 30 film); added rings lie between
them and the dent's depth at the standing rings is the same, so each form's least depth is the one of the table
before (SLEEVE_DENT_FORMS_READ.md).

## The table: edges over 34 degrees (greatest turn), rough left, rough right, film left, film right

Rings of the dents' part: rough 14, 28, 42; film 30 + 16 past the first part, then 2 and 3 times as many.

| form at its least depth | rings x1 | rings x2 | rings x3 |
|---|---|---|---|
| no dent | 0 (30.7), 0 (33.1), 0 (28.1), 0 (28.1) | 0 (28.3), 0 (28.1), 0 (16.6), 0 (16.6) | 0 (29.3), 0 (29.0), 0 (14.4), 0 (14.3) |
| the tip's lines, 4.32 mm | 86 (69.3), 52 (59.2), 196 (61.8), 144 (60.3) | 106 (62.7), 57 (56.3), 96 (53.4), 67 (55.9) | 110 (53.1), 52 (50.9), 54 (48.1), 33 (48.3) |
| groove 1.5 times, 7 round, 5.28 mm | 100 (65.8), 71 (57.7), 227 (62.1), 121 (57.7) | 137 (54.2), 59 (54.6), 121 (48.5), 36 (50.1) | 136 (50.4), 58 (48.8), 88 (44.7), 12 (43.0) |
| groove 2 times, 7 round, 8.40 mm | 164 (88.3), 110 (82.3), 686 (88.3), 389 (89.6) | 290 (72.3), 166 (73.6), 1,104 (86.3), 551 (88.7) | 391 (74.1), 284 (77.9), 1,580 (88.9), 887 (88.0) |
| plain cosine, 7 round, 4.80 mm | 87 (65.4), 64 (56.7), 155 (56.4), 77 (54.1) | 106 (55.2), 46 (50.4), 42 (43.8), 14 (40.8) | 92 (47.9), 32 (44.4), 9 (38.6), 0 (33.9) |
| 6 round, 5.04 mm | 76 (56.7), 42 (60.7), 166 (60.2), 100 (62.1) | 88 (58.0), 43 (60.4), 67 (48.5), 29 (53.0) | 80 (52.6), 32 (53.8), 25 (42.7), 20 (45.0) |
| 8 round, 3.84 mm | 65 (53.7), 59 (57.1), 244 (60.2), 181 (62.4) | 109 (56.0), 70 (57.7), 155 (55.8), 98 (58.6) | 119 (53.3), 63 (54.4), 83 (49.0), 63 (51.1) |
| 1.0 strips a ring, 6.72 mm | 139 (70.8), 86 (71.8), 456 (74.6), 195 (69.7) | 195 (59.6), 84 (55.7), 339 (60.5), 97 (56.6) | 235 (54.5), 106 (52.5), 278 (59.5), 65 (47.5) |
| sides eased over film's ring, 6.00 mm | 74 (67.0), 52 (58.0), 136 (56.0), 79 (58.0) | 85 (57.1), 37 (50.0), 30 (44.9), 14 (49.0) | 87 (49.1), 24 (43.7), 7 (40.0), 5 (41.1) |

The five forms that do not reach the fold row's bars up to 12 mm have no least depth and are not laid here.

## What it says

- The greatest turn falls as the rings grow closer (the tip's lines on the left rough sleeve: 69.3, 62.7, 53.1). The
  count of edges over 34 degrees falls on film and does NOT fall on the rough tier: on the left rough sleeve it
  rises or stays in 8 of the 8 forms (86 to 106 to 110 with the tip's lines). More rings add edges, and the edges
  between two strips keep the dent's turn: the strips stay 28 round the rough arm (12.9 degrees of arc each) and 56
  round film's.
- No form reads 0 on all four files at 2 or 3 times the rings. The nearest is the plain cosine at 3 times: 92
  (47.9), 32 (44.4), 9 (38.6), 0 (33.9); one file of four at 0.

## Triangles and bytes beside the files' limits (tests/hands.pbr-and-budget.test.ts, as worded today)

| | today | rings x2 | rings x3 | limit |
|---|---|---|---|---|
| rough, both hands' triangles and the watch's face | 29,110 | 30,678 with the main mesh alone; 32,246 with the shadow mesh too | 32,246; 35,382 | 30,000 |
| film, cloth triangles a hand | 7,446 | 12,598 | 17,750 | none but the file's bytes |
| film, left file bytes | 8,588,184 | about 8,755,440 | about 8,922,696 | 10,485,760 |
| film, right file bytes | 8,187,292 | about 8,354,548 | about 8,521,804 | 10,485,760 |
| rough, left file bytes | 1,676,068 | about 1,703,508 (main mesh alone) | about 1,730,948 | 10,485,760, and no more than film's |

A rough ring is 56 triangles and 29 points (56 bytes a point, 6 bytes a triangle) in each mesh that holds it; a film
ring 112 triangles and 57 points (52 bytes a point). The rough tier has room for 890 triangles in all: 7 rings in the
two hands' main meshes together, or 3 with their shadow meshes. Twice the rough rings is outside the ruled share of
30,000 as it is worded today.

## Found beside it, not asked (MEASURED, one line for road (c))

The same cloth with every quad cut along its other diagonal, 1 times the rings, the tip's dents at 4.8 mm: 7 (48.1),
33 (54.7), 29 (46.9), 122 (51.5) against 99, 65, 281, 187; with no dent 0, 0, 0, 0 (31.4, 31.5, 28.1, 28.1). Which
way a quad is cut changes the row more than three times the rings do.

No bar moved, no test edited, no timeout lengthened. Nothing built.
