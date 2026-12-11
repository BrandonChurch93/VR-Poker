# B6463 (2)–(4) — Relative Skin-Level Colour Rule (`50%`, `60%`, `70%`) on 16 Columns & F1 Column Sensitivity

## 1. Setup (no draw; pure arithmetic on our 16 printed B6450 columns + F1 `x_col ± 3` sensitivity)
- For each column's `R - B` line (skin above to skin below), define `skin = (first + last) / 2`.
- At `share` in `{0.50, 0.60, 0.70}`, find the outer span (first to last index in the column with `(R - B) < share * skin`), and scale to `IOD = 94 px` using the panel's own `IOD`.
- Compare the 8 built-head cells (`film`/`rough` × `rest`/`F1.03` × `L`/`R`) against Sal's head builder's front-on skin-rim openings (`a2625090e`), reporting mean and max absolute error at each share, plus the 4 `D2.10` hold cells and the 4 F1 cells, and check every number against lead's `70%` hand sum in B6463 (3).
- For B6463 (4), copy F1 to `/dev/shm`, apply the best share to columns `x_col - 3`, `x_col`, and `x_col + 3` (at F1's native `2400x1792` resolution) on all 4 F1 eyes, and delete the `/dev/shm` copy immediately.

## 2. Forecast (pushed BEFORE running)
- `50%`: mean abs error `~0.9 .. 1.8 px` on the 8 head cells (still clips `film_f103 R` upper iris `64..69` and lid-rim transitions).
- `60%`: mean abs error `~0.5 .. 1.2 px` on the 8 head cells.
- `70%`: best of the three shares, mean abs error `~0.35 .. 0.75 px`, max abs error `<= 1.1 px` on the 8 head cells.
- B6463 (4) F1 column sensitivity (`x_col ± 3 px` native): spread across the 3 columns per eye `<= 1.2 px` @ `IOD = 94`.
