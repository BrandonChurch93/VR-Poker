# B6410 (2) — Arithmetic Proof & Root Cause of the 4 Red Sal Rows on Trial 2 (9187458c5)

Not committed / not pushed (B6401 (1) disk stop: / is 1,242 MB < 1,500 MB). Nothing built.

## 1. Which Step of Trial 2 Drives Each of (a)–(d)

Trial 2 (`scripts/mend_sal_b2735_trial2.py`, `9187458c5`) has one edit: a downward upper-lid delta on `sal_laughUpperLip` (`387` film / `390` rough upper-lid vertices, max `-2.111 mm` film / `-1.457 mm` rough, widest at the pupil column with lateral taper). That single step drives all four reds:

- **(b) & (c) `tests/faces.laugh-squeeze.test.ts` and `tests/faces.laugh-shapes.test.ts` (`ratio` in `[0.536, 0.736]`)**: Lowering the upper lid at `F1.03` (`sal_laughUpperLip = 1.000`) reduces `expr.heightMm` to `6.000 mm` on both tiers, giving `ratio = 6.000 / 13.000 = 0.462` (film) and `6.000 / 12.000 = 0.500` (rough), both below `0.536`.
- **(d) `tests/faces.laugh-shapes.test.ts` (`shapeRatio = maxH / pupil <= 1.15`)**: Because the upper-lid drop tapers laterally from the pupil column, the pupil column (`6.000 mm`) drops slightly more than an adjacent column (`7.000 mm`), yielding `7.000 / 6.000 = 1.167` (`1.17`) > `1.15` on film L/R and rough L.
- **(a) `tests/faces.sal-laugh-eye-arch.test.ts` (film L `sagOverWidth = 0.05012` vs `<= 0.05`, R `0.023`)**: Trial 2 moves `0` lower-lid vertices; lowering the upper lid clips the upper outer/inner corners of the detected sclera/iris component in the 640x480 box, narrowing `width = xMax - xMin + 1` slightly so `sag / width` crosses `0.05` by `0.00012`.

## 2. Arithmetic: B2735 (3) Iris Band and Laugh Squeeze Band Are Disjoint on Both Tiers

Both `tests/faces.sal-laugh-iris.test.ts` (B2735 (3), `[5.00, 7.00] px` at `CLOSE_SHEET_IOD_PX = 94`) and `tests/faces.laugh-squeeze.test.ts` / `tests/faces.laugh-shapes.test.ts` (B1230 (1) / B1231 (6), `ratio = expr.heightMm / rest.heightMm` in `[0.536, 0.736]`) measure the exact same `F1.03` pupil-column opening `expr.heightMm` from `loadHeadPictureReader` against the shipped rest opening `rest.heightMm`:

- **Film (L and R)**:
  - `iodMm = 82.639 mm`, `pxPerMm = 94 / 82.639 = 1.1375 px/mm`, `rest.heightMm = 13.000 mm` (`14.79 px`).
  - Squeeze band `[0.536, 0.736]` requires `expr.heightMm` in `[6.968, 9.568] mm` = **`[7.93, 10.88] px`**.
  - B2735 (3) band `[5.00, 7.00] px` requires `expr.heightMm` in `[4.396, 6.154] mm` = **`ratio` in `[0.338, 0.473]`**.
  - **Empty intersection**: `[5.00, 7.00] px` and `[7.93, 10.88] px` are separated by **`0.93 px`** (`0.063` in ratio).

- **Rough (L and R)**:
  - `iodMm = 85.017 mm`, `pxPerMm = 94 / 85.017 = 1.1057 px/mm`, `rest.heightMm = 12.000 mm` (`13.27 px`).
  - Squeeze band `[0.536, 0.736]` requires `expr.heightMm` in `[6.432, 8.832] mm` = **`[7.11, 9.77] px`**.
  - B2735 (3) band `[5.00, 7.00] px` requires `expr.heightMm` in `[4.522, 6.331] mm` = **`ratio` in `[0.377, 0.528]`**.
  - **Empty intersection**: `[5.00, 7.00] px` and `[7.11, 9.77] px` are separated by **`0.11 px`** (`0.008` in ratio).

No laugh-lid opening on the shipped rest head (`rest = 13.000 mm` film, `12.000 mm` rough) can satisfy both B2735 (3) and the `[0.536, 0.736]` squeeze band at `F1.03`. Stopping here per B6410 (2).
