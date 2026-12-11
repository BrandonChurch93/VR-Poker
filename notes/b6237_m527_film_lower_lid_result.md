# B6237 (3)–(4): Sheet `m527` Result Beside `aa08566ce` & Lid-Split Test Forecast

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-film-b2844-lower-lid`
Make: `aa08566ce` (`public/assets/men/sal-head.film.glb`, `5,451,236 B`, sha256 `9a0eed43d9dff55fca4e1377294d8668d860cb8e2a7256873487ebbe70b1dc0f`)
Sheet: `m527` (`b78c7d24e`, `sheets/head_try2_depth_six/sal_film_5row_20261211.png`, sha256 `a76df7307c40e530`)
Readers: `x2` (`x2_m527.txt`, `93,189 B`, sha256 `aa18acd62613652d`), `y2` (`y2_m527.txt`, `133,416 B`, sha256 `7e882dfa64a316bd`)

## Weaknesses of Sheet `m527` (First)
1. **False finds in the same-twice control row (Row 1)**: both readers named visible differences in Row 1 (rest, `0` differing px close and seat) before measuring, then retracted them after measuring `0` differing px (`x2` L38, L186; `y2` L86).
2. **Enlarged views were not blind to the counts**: both readers inspected the enlarged (`5x`/`7x`) eye crops only after measuring where pixels differed (`x2` L181; `y2` L170), so the enlarged descriptions were written knowing where the diff boxes sat.
3. **Key routing miss**: the answer key was initially sent to the sheet clerk following a misstated line in B6206 (2); the clerk stated he neither opened/used nor passed the key to either reader, and the key went to `/root` alone in B6224 (1).
4. **Hard straight lower edge noted against the make in Row 3**: `x2` noted that in Row 3 (enlarged), the make's lower lid edge reads as one hard straight line across close `x 96..150`.
5. **1:1 invisibility**: neither reader could tell `aa08566ce` from base `0743e0b4e` at 1:1 drawn size in any row (close or seat), even on a second 1:1 look after knowing where the diff boxes sat (`y2` L170, L228, L348).

## What Both Readers Measured & Saw (`x2_m527.txt`, `y2_m527.txt`)
- **1:1 drawn size (before counts)**: both readers wrote `THE SAME` for Rows 2, 3, and 5 (close and seat); in Row 4 (squeeze), `y2` wrote `THE SAME` (close and seat) and `x2` wrote `CANNOT TELL` close (with a weak impression of more white in base's cell) and `THE SAME` from the seat.
- **Exact differing pixel counts (identical across both readers)**:
  - Row 1 (rest, same-twice control): `0` close, `0` seat.
  - Row 2 (smile): `319` close, `56` seat.
  - Row 3 (laugh peak): `320` close, `61` seat.
  - Row 4 (squeeze): `253` close, `43` seat.
  - Row 5 (swapped repeat of Row 3): `320` close, `61` seat.
- **Localization**: `0` differing pixels outside the eye/lower-lid bands in every row (`x2` L13; `y2` L173, L231, L293, L351).
- **Enlarged views (after counts)**: the step in the lower lid's edge (Rows 2, 3, and 5 — flipped from A in Row 3 to B in Row 5, matching the swapped-repeat key) and the wedge of white (Rows 2 and 4) appear in the base (`0743e0b4e`) cell alone; `y2` described the make's lower lid edge as one even curve; `x2` noted the make's lower edge in Row 3 as one hard straight line at close `x 96..150`.
- **Disposition (B6237 (3) & (5))**: `aa08566ce` is carried by `/root` as an offer to the lead behind `476df0525`, named to no one else. No bar is reworded.

## B6237 (4) Words & Forecast: `tests/head.sal-b2814-l75-lid-split.test.ts` on Whole Tree With `aa08566ce`
- Command: `npx vitest run tests/head.sal-b2814-l75-lid-split.test.ts` on `scratch/sal-film-b2844-lower-lid` (`TMPDIR=/dev/shm/brandon_sal/tmp`, `XDG_CACHE_HOME=/dev/shm/brandon_sal/cache`, `0 MB` written to `/`).
- Forecast:
  - All existing plain rows in `tests/head.sal-b2814-l75-lid-split.test.ts` pass unchanged.
  - The `it.fails('NOT MET (B2844): ...')` row at line 186 will **FAIL with `Expect test to fail`** because the unchanged `<= 0.60 px` bar now **PASSES** on `aa08566ce` (`spreadPx` `0.241 px` on `R`, `0.265 px` on `L`, vs `1.42 px` on base).
  - Upon confirming the unchanged `<= 0.60 px` bar passes, we will change ONLY the mark (`it.fails` -> `it`, removing the `NOT MET (B2844): ` prefix while keeping the bar wording and `0.60` threshold untouched) in one commit on top of the make, then re-run `tests/head.sal-b2814-l75-lid-split.test.ts` and confirm all rows pass green.
- Disk forecast: current `/` `1,256 MB` free; forecast low **`1,255 MB`** (`>= 1,225 MB` floor).
