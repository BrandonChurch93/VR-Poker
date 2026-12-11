# B6483 (3)–(5): Sal Eye Marks — Ruled Anchor, One Scratch Row & Forecast

Status: **SCRATCH ONLY — FORECAST PUSHED BEFORE RUN** (B5290 (2), B6483 (5)). No test of record changed; not offered.
Repo: `agent/tripo-heads-in-game` (`c6afede2f05a744a56fac20bff3817c676bd317c`); line: `tests/faces.shapes-left-out`.

## Ruled Anchor & Mark Words (B6483 (1)–(2))
- **Anchor**: B6463's `mean(first, last)` skin boundary — walking up and down from the eye opening centre along the pupil's vertical column until 2 consecutive skin pixels reach `(R - B) >= 80` (capped within the upper lid skin `cy - 22` on F1 / `0.16 * IOD` on heads so the brow never bleeds).
- **Measure**: Outer vertical span of pixels with `(R - B) < 0.70 * mean(first, last)`, scaled to `IOD = 94 px`.
- **Mark rule**: Middle = F1 copy's reading on the pupil column `x_col`; half-width = `max(0.90 px, F1_3col_spread, 1_native_px)` where `F1_3col_spread = max - min` across `x_col - 3`, `x_col`, `x_col + 3`.
- **Why `rest R` showed `13.58` vs `{14.10, 14.10, 12.53}` in B6473**: B6473's Anchor B line mixed B6450's manual table middle (`13.58`, lower boundary `y=365`, `r1=83`, `skin=81.0`) with the `thr=80` 3-column check (`y=366`, `r1=86`, `skin=82.5`, giving `14.10` at `x=512`). Using the single ruled `thr=80` boundary algorithm on all 3 columns gives `14.10` at `x=512` itself.

## Four Marks by the Ruled Anchor (Forecast / Pre-Run)
- `rest L`: cols `x=689: 13.58`, `x=692: 14.10`, `x=695: 14.10` -> middle `14.10`, spread `0.52`, hw `0.90`, band **`[13.20, 15.00]`** (F1 min margin `+0.38 px`).
- `rest R`: cols `x=509: 14.10`, `x=512: 14.10`, `x=515: 12.53` -> middle `14.10`, spread `1.57`, hw `1.57`, band **`[12.53, 15.67]`** (F1 min margin `+0.00 px`).
- `F1.03 L`: cols `x=1892: 8.85`, `x=1895: 8.85`, `x=1898: 9.38` -> middle `8.85`, spread `0.52`, hw `0.90`, band **`[7.95, 9.75]`** (F1 min margin `+0.37 px`).
- `F1.03 R`: cols `x=1711: 9.38`, `x=1714: 9.38`, `x=1717: 8.85` -> middle `9.38`, spread `0.52`, hw `0.90`, band **`[8.48, 10.28]`** (F1 min margin `+0.37 px`).

## Pre-Run Forecast for One Scratch Row on Tip `0743e0b4`
- **Overall row**: **RED** by name on rough at the laugh (`rough F1.03 L` and `rough F1.03 R`).
- `film rest L/R`: `14.92 / 14.92` — **INSIDE** (`+0.08`, `+0.75`).
- `film F1.03 L/R`: `8.47 / 9.77` — **INSIDE** (`+0.52`, `+0.51`).
- `rough rest L/R`: `13.50 / 14.79` — **INSIDE** (`+0.30`, `+0.88`).
- `rough F1.03 L/R`: **`7.74` OUTSIDE (`-0.21 px` under `7.95`)**; **`8.38` OUTSIDE (`-0.10 px` under `8.48`)** — **NOT MET by name**.
- `D2.10` hold (printed beside, no bar today): `film 8.47 / 9.77`, `rough 8.34 / 8.34`.
