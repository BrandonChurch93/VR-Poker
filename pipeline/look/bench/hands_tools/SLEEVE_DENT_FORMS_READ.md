# The sleeve's dent pass in other forms: a sum on copies, no build (the lead's B5890 (3))

Written 08:03 AM MT, Dec 10, 2026. Tool: pipeline/look/bench/hands_tools/dent_forms_sum.py. No bar is called MET on
this; it is a read. No form holds both rows by sum, so nothing was built (B5890 (4)).

## How a form is laid (MEASURED check)

Each cloth point's angle round the arm, its place along it and the share of the fold it takes are read off its
picture place as build_hands.py sets them; the point moves by the form's depth along its own spoke. Checked on the one
dent build that exists (b96314da against ad2d9f1e): the sum moves the same points (435 a rough hand, 2,735 a film
hand), its worst miss is 0.00001 mm on each of the four files, and it gives the tests' own rows at 0 mm (folds 0, 0,
0, 0; ribs 0, 0, 0, 0) and at 4.8 mm (folds 3, 3, 4, 4; ribs 99, 65, 281, 187). The triangles are that build's (a
build of another form may lay some quads the other way: 52 and 50 of 7,446 did on film). Fold row: mesh_dents.py at
0.8 mm under and 30 mm; ribs' row: rib_turn.turns over 34 degrees, rough v 0.21 to 1, film v 0.29 to 1, as the test.

## The forms, as read from the ruling

- groove 1.5 and 2 times as wide at 7 round: the groove's width at half its depth, by the profile's power (2 as it
  stands; 0.816 and 0.393). 3 times as wide does not fit at 7 round (the dents stand 2.75 groove widths apart), so
  it is laid at 3 round (power 1.158). Added, since a power under 1 makes the ridge between two grooves sharp: the
  plain cosine at 7 round (1.37 times), 1.5 times by 5 round, 2 times by 4 round.
- the pass's round one step each way: 6 and 8. Its strips a ring one step each way: 1.0 and 2.0 (a step read as half
  a strip).
- the dent's sides eased over two rings more: the depth at a place is a quarter of the depth one ring down the arm,
  half of its own and a quarter of one ring up; laid once with the rough tier's ring (16.3 mm) and once with film's
  (7.6 mm).

## The table

Depth is the pass's one number (SLEEVE_DENT_M). "Least depth" is the least, by steps of 0.24 mm up to 12 mm, at which
the fold row reads its bars on all four files (rough 3 or more, film 4 or more). Order: rough left, rough right,
film left, film right.

| form | least depth mm | dents 30 mm or longer | edges over 34 degrees (greatest turn) | farthest a point moves mm | ribs read 0 on all four up to (mm) |
|---|---|---|---|---|---|
| as the tip's lines (7 round, 1.5 strips) | 4.32 | 4, 3, 4, 4 | 86 (69.3), 52 (59.2), 196 (61.8), 144 (60.3) | 2.70 | 0.24 |
| groove 1.5 times as wide, 7 round | 5.28 | 3, 3, 4, 4 | 100 (65.8), 71 (57.7), 227 (62.1), 121 (57.7) | 2.85 | 0.36 |
| groove 2 times as wide, 7 round | 8.40 | 3, 3, 4, 4 | 164 (88.3), 110 (82.3), 686 (88.3), 389 (89.6) | 5.65 | 0.72 |
| groove 3 times as wide, 3 round | not reached; at 12 mm 0, 0, 0, 0 | | 70 (60.2), 10 (44.7), 45 (48.9), 21 (48.2) at 12 mm | 6.34 at 12 mm | 2.16 |
| plain cosine, 7 round (1.37 times) | 4.80 | 3, 3, 4, 4 | 87 (65.4), 64 (56.7), 155 (56.4), 77 (54.1) | 2.40 | 0.36 |
| groove 1.5 times as wide by 5 round | not reached; at 12 mm 3, 3, 3, 3 | | 312 (88.7), 151 (89.4), 1,007 (89.7), 377 (88.7) at 12 mm | 7.20 at 12 mm | 0.48 |
| groove 2 times as wide by 4 round | not reached; at 12 mm 2, 2, 2, 2 | | 169 (74.0), 65 (79.8), 365 (67.1), 111 (70.0) at 12 mm | 6.91 at 12 mm | 1.56 |
| 6 round | 5.04 | 3, 3, 4, 4 | 76 (56.7), 42 (60.7), 166 (60.2), 100 (62.1) | 3.15 | 0.60 |
| 8 round | 3.84 | 3, 3, 5, 5 | 65 (53.7), 59 (57.1), 244 (60.2), 181 (62.4) | 2.40 | 0.84 |
| 1.0 strips a ring | 6.72 | 3, 3, 4, 4 | 139 (70.8), 86 (71.8), 456 (74.6), 195 (69.7) | 4.20 | 0.12 |
| 2.0 strips a ring | not reached; at 12 mm 1, 1, 5, 5 | | 352 (89.9), 336 (88.9), 2,945 (89.9), 1,449 (89.8) at 12 mm | 7.50 at 12 mm | 0.72 |
| sides eased over the rough tier's ring | not reached; at 12 mm 2, 2, 3, 3 | | 21 (57.5), 20 (48.5), 70 (48.1), 45 (49.0) at 12 mm | 2.01 at 12 mm | 1.32 |
| sides eased over film's ring | 6.00 | 4, 4, 4, 4 | 74 (67.0), 52 (58.0), 136 (56.0), 79 (58.0) | 2.63 | 0.48 |

The last column was scanned upward by steps of 0.12 mm to the first red. At that greatest depth the fold row reads
0, 0, 0, 0 in every form.

## Which came nearest

- By the edges over 34 degrees at the least depth: the sides eased over film's ring, 341 in all (74, 52, 136, 79;
  greatest turn 67.0) against 0 on ad2d9f1e.
- By the greatest turn at the least depth: 6 round, 62.1 degrees against the bar's 34 (28.1 over).
- By depth: 8 round, the ribs at 0 up to 0.84 mm and the fold row first at 3.84 mm: 3.00 mm short, 4.6 times.

Without any dent the standing files' greatest turns are 30.7, 33.1, 28.1 and 28.1 degrees against 34, so the rough
tier has 0.9 to 3.3 degrees of room for a dent's own turn. UNKNOWN: a form outside this list; a dent laid where the
standing turns are small; the same rows with the rough tier's sleeve at more rings.

No bar moved, no test edited, no timeout lengthened. Nothing built.
