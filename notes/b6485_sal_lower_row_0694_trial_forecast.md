# B6485 (4) — Pre-Run Forecast: Scratch Pair (`0.694` Rough `sal_laughLowerRow`) & Override Draw (`w = 1.00`)

Pushed before building the scratch pair or drawing any still.

## 1. Scratch Pair Build Forecast (From Clean `0743e0b4`, No Trial 2 Edits)

- Build script: `scripts/build_sal_lower_row_0694_b6485.py` committed beside the scratch GLB pair on `scratch/sal-b2735-laugh-iris` (no file placed; nothing offered to `/root/whole_game_joiner`; `0` lines of `src/faces` or `tests/` touched).
- `sal-head.film.glb`: byte-identical to `0743e0b4` (`5,451,236 B <= 9,500,000 B`, sha256 `a461f884fc73ff3e70d25a894b15b998620e3c34f47cb883f8167fefc495b351`).
- `sal-head.rough.glb`: `0743e0b4` rough with only the `sal_laughLowerRow` morph target deltas scaled by `0.694` (`<= 3,397,200 B`, `headVertices = 6,525 <= 8,000`, `0` new points, `0` new triangles, `0` protected vertices touched, `0` non-`sal_laughLowerRow` morph targets touched; only `154` `_PART 2` lower-teeth verts and `52` `_PART 4` lower-gum verts scaled by `0.694`).

## 2. Draw Forecast (Proof Override `sal_laughLowerRow = 1.00`, Stills Under `/dev/shm/brandon_sal/b6485/`)

- Views: `F1.03` peak (`tick=224`) and `D2.10` hold (`tick=170`), both `film` and `rough`, close (`320x240`, `13.3°` upright) and seat (`1280x720`), each drawn beside the `0743e0b4` base.
- Outside the mouth opening (eyes, lids, brows, skin, hair, background): **`0` pixel difference** between base and trial on both tiers (`sal_laughLowerRow` moves `0` `_PART 0` skin vertices).
- Inside the mouth opening:
  - `F1.03` peak: lower teeth row rises into view above the lower-lip rim across all three B6448 places (`min room = +0.308 mm` on both film and rough), with `>= 9.4 mm` clearance below the upper teeth (`0` crossing).
  - `D2.10` hold: lower teeth row rises cleanly inside the mouth opening (clearing the lower-lip rim near center `x = +0.5 mm`, staying behind the rim at `x = -18.0 mm`), with `>= 4.6 mm` clearance below the upper teeth (`0` crossing).
