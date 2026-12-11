# B6300 (5): The 13 Bars of `tests/world.sal.sockets.test.ts` (On Paper Only)

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-sockets-b1900-paper`
Standing file `tests/world.sal.sockets.test.ts`: **UNTOUCHED** (no bar moved, reworded, skipped, or pinned).

## How Brow Hair in `sockL` and `sockR` Bends the Row
- `sockL [155, 210, 240, 238]` (`2,380 px`) and `sockR [390, 210, 475, 238]` (`2,380 px`) are `85 x 28` boxes whose upper half is filled by Sal's dark reddish-brown eyebrow hair (`L* ~ 8..32`, low hue angle ~`20–28 deg`).
- Under the `skin_L35` cut (`L* >= 35.0` on the `0.24` baseline still, same pixel mask applied to `0.24` and `0.36`), only `(371, 429)` px (`15.6%, 18.0%`) on `rough` and `(474, 945)` px (`19.9%, 39.7%`) on `film` are lit socket skin; the remaining `60–84%` of each box is brow hair or shadow edge.
- Effect on each metric:
  1. **Lift `d = lifted.L - base.L` (bar `3.0..9.0`)**: dark brow hair dilutes the lift downward (e.g., `film sockL` reads `+2.60` whole-box vs `+5.32` on `skin_L35`).
  2. **Spread `sd(L)` (bar `>= 12.0`)**: brow-hair-vs-skin contrast artificially inflates `sd(L)` to `14.8–21.2` whole-box; on skin alone (`skin_L35`), natural shading spread is `6.5–7.9` (below `12.0` on every eye/tier).
  3. **Hue diff `dh` vs cheek (bar `<= 2.0 deg`)**: dark reddish-brown brow hair drags the whole-box mean hue `-3.85..-7.64 deg` redder than the cheek, masking the true skin hue (`rough` skin is already `0.49 / 1.15 deg` off cheek; `film` skin is `+3.08 / +3.34 deg` yellower than cheek, the opposite sign).

## All 13 Bars of `tests/world.sal.sockets.test.ts` (With Today's Numbers)

| # | Standing Bar in `tests/world.sal.sockets.test.ts` | Status on `0743e0b4e` (whole-box) | Bent by Brow Hair? | Today's Whole-Box (`0743e0b4e`) | Today's `skin_L35` (`0743e0b4e`) | Today's `skin_L35` (Trial 2 `8fee6bc3`, film only) | What the Row Would Have to Ask to Read Skin Alone (Paper Only) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `lights.SAL_BROW_BAND_STRENGTH` closeTo `0.36` | `it` PASS | No (code constant) | `0.36` | `0.36` | `0.36` | Unchanged (`0.36`) |
| 2 | `rough` `sockL` lift `d` in `3.0..9.0` | `it` PASS | Yes (diluted down) | `+3.16` | `+5.43` (`n=371`) | *(rough untouched)* | Same bar (`3.0..9.0`) evaluated on `skin_L35` mask (`L* >= 35` on `0.24`) |
| 3 | `rough` `sockR` lift `d` in `3.0..9.0` | `it` PASS | Yes (diluted down) | `+3.74` | `+5.62` (`n=429`) | *(rough untouched)* | Same bar (`3.0..9.0`) evaluated on `skin_L35` mask |
| 4 | `rough` `sockL` `sd(L) >= 12.0` | `it` PASS | **Yes (inflated by brow/skin step)** | `15.43` | `7.73` (`n=371`) | *(rough untouched)* | On skin alone, brow-to-skin step is removed; `sd(L)` floor would need a skin-only shading bar (e.g., `>= 5.0` or `>= 6.0` on `skin_L35`) rather than `>= 12.0` |
| 5 | `rough` `sockR` `sd(L) >= 12.0` | `it` PASS | **Yes (inflated by brow/skin step)** | `14.77` | `7.90` (`n=429`) | *(rough untouched)* | Skin-only shading floor (e.g., `>= 5.0` or `>= 6.0` on `skin_L35`) |
| 6 | `rough` `sockL` `dh <= 2.0 deg` vs cheek | `it.fails` NOT MET | **Yes (brow pulls -red)** | `6.51 deg` | **`0.49 deg`** | *(rough untouched)* | Same bar (`<= 2.0 deg`) evaluated on `skin_L35` mask (already MET on `0743e0b4e`) |
| 7 | `rough` `sockR` `dh <= 2.0 deg` vs cheek | `it.fails` NOT MET | **Yes (brow pulls -red)** | `5.07 deg` | **`1.15 deg`** | *(rough untouched)* | Same bar (`<= 2.0 deg`) evaluated on `skin_L35` mask (already MET on `0743e0b4e`) |
| 8 | `film` `sockL` lift `d` in `3.0..9.0` | `it.fails` NOT MET | **Yes (brow dilutes lift below 3.0)** | `+2.60` | **`+5.32`** (`n=474`) | **`+5.32`** (`n=474`) | Same bar (`3.0..9.0`) evaluated on `skin_L35` mask (already MET on `0743e0b4e`) |
| 9 | `film` `sockR` lift `d` in `3.0..9.0` | `it` PASS | Yes (diluted down) | `+3.48` | `+5.44` (`n=945`) | `+5.43` (`n=945`) | Same bar (`3.0..9.0`) evaluated on `skin_L35` mask |
| 10 | `film` `sockL` `sd(L) >= 12.0` | `it` PASS | **Yes (inflated by brow/skin step)** | `18.62` | `7.11` (`n=474`) | `7.14` (`n=474`) | Skin-only shading floor (e.g., `>= 5.0` or `>= 6.0` on `skin_L35`) |
| 11 | `film` `sockR` `sd(L) >= 12.0` | `it` PASS | **Yes (inflated by brow/skin step)** | `21.18` | `6.50` (`n=945`) | `6.52` (`n=945`) | Skin-only shading floor (e.g., `>= 5.0` or `>= 6.0` on `skin_L35`) |
| 12 | `film` `sockL` `dh <= 2.0 deg` vs cheek | `it.fails` NOT MET | **Yes (brow pulls -red; hides +3.08 yellow skin)** | `7.64 deg` | `3.08 deg` | **`1.42 deg`** | Same bar (`<= 2.0 deg`) evaluated on `skin_L35` mask (MET by Trial 2 `8fee6bc3`) |
| 13 | `film` `sockR` `dh <= 2.0 deg` vs cheek | `it.fails` NOT MET | **Yes (brow pulls -red; hides +3.34 yellow skin)** | `3.85 deg` | `3.34 deg` | **`1.46 deg`** | Same bar (`<= 2.0 deg`) evaluated on `skin_L35` mask (MET by Trial 2 `8fee6bc3`) |

Summary:
- **1 of 13 bars** (Bar 1, `SAL_BROW_BAND_STRENGTH`) is unaffected by brow hair.
- **12 of 13 bars** (Bars 2–13) are bent by brow hair in `sockL`/`sockR`: all 4 lift bars are diluted down (pushing `film sockL` below `3.0`), all 4 `sd(L)` bars are inflated above `12.0` by brow-vs-skin contrast, and all 4 `dh` bars are dragged `-3.85..-7.64 deg` redder by brow hair (causing `rough` to look NOT MET when its skin is already `0.49 / 1.15 deg`, and reversing the sign of `film`'s skin hue error).
- To read skin alone, the row would sample each box using a fixed skin mask computed on the `0.24` still (e.g., `L* >= 35.0`, applied identically to `0.24` and `0.36`, with a minimum pixel-count guard such as `n >= 250`), keep the `3.0..9.0` lift bar and `<= 2.0 deg` hue bar unchanged, and replace the whole-box `sd(L) >= 12.0` bar with a skin-only shading-spread floor (e.g., `>= 5.0`).
