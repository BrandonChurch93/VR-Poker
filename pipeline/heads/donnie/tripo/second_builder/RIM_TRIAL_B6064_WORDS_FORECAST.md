# B6064: the rim trial, words and forecast (written 11:29 PM MT, Dec 10, before any make)

A trial on scratch. Nothing is named, offered or laid. No draw is made
before the read by files is mailed. The rough file is not changed.

## The rule (one cause)

Tool: `rim_rides_with_the_skin_behind_it.py` (commit 85ed42b63, sha256
5402878d...), run on a copy of the standing film ecafd11e.

- The skin: the head draw's triangles whose three points lie under 8527.
- The rim: skin triangles whose three points are within 2 edges of the
  skin's open border inside the mouth box (mm, x -48..48, y -110..-75,
  z over -5). MEASURED: 81 border points, 322 rim rows.
- The mend: in viseme_E, viseme_I and viseme_SS alone, at rim points
  whose rest x is 28 mm or more from the middle (the mouth's two ends),
  a point's move is set to the mean of the moves of the skin points one
  edge from it, 300 passes. 105 welded rim points, 132 rows of the draw.
- Not touched: rest points, normals, triangles, colours, uv, every other
  shape, every other draw.

## Forecast (MEASURED by count on ecafd11e, far frame and weights STATED
by the second mouth, file b6056/given_by_the_second_mouth...json)

| rim rows back to the far eye | before | forecast after |
|---|---|---|
| rest | 3 | 3 |
| tick 71 | 38 (23 left end, 15 right end) | 29 (20, 9) |
| tick 100 | 40 (25, 15) | 21 (18, 3) |

- Greatest move of any row at weight 1: viseme_E 7.016 mm, viseme_I
  8.142 mm, viseme_SS 6.255 mm (row 7688). Laid at the ticks' weights:
  4.994 mm (tick 71), 5.351 mm (tick 100).
- Rows changed in each named shape: 132. Rows changed outside the named
  shapes: 0.
- Report: `b6064/forecast_on_ecafd11e.json`.

The forecast does not reach 0. Read in memory, not in the repo, STATED:
with the three shapes wholly at 0 the counts are 11 and 10, so no mend
in these shapes alone goes under those. A reach of 3, 4, 5 edges read
18-19 and 16, 12-13 and 11-12, 10-11 and 8-9; that is past "the rim
alone" and is not built.

## Bars that stand (none moved)

Film at most 10,000,000 B, at most 30,000 points, 7 draws. Rest points
and normals byte for byte as ecafd11e. If the built file misses a number
foretold here it is closed NOT MET by B6022 (6), with where count and
build part.

## The rough file's rim (B6064 (4)), MEASURED, like with like on the
fitted pair w7.fs1 (film c2ba657f, rough 695d329a)

It does not read the same.

- Fitted film: 322 rim rows; back to the far eye 4 at rest, 38 at tick
  71, 38 at tick 100; of them facing at rest 37 and 37.
- Fitted rough (skin = points of part 0): 35 border points, 180 rim
  rows; back to the far eye 164 at rest, 156 at tick 71, 152 at tick
  100; of them facing at rest 6 (4 left, 2 right) and 2 (0, 2).
- The rough's skin border in the mouth box stands on a strip already
  turned from the far eye at rest; the shapes turn 6 and 2 further rows.
  Whether any of it is drawn before the piece: UNKNOWN, no draw made.
- Reports: `b6064/rim_of_fitted_film_c2ba657f.json`,
  `b6064/rim_of_fitted_rough_695d329a.json`.
