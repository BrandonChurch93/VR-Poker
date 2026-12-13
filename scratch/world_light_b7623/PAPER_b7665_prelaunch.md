# B7665 Pre-Launch Paper — Item 4 (Vince's Right Hand) & F1–F6 Forecast for Way 4 Start

**Time**: 2026-12-13, Mountain Time (`America/Boise`)
**Branch**: `agent/world-light-b7623-paper` (base `07307998cb2eca1b0b812caa47e09c7a6c1c002a`)
**Status**: Pre-launch paper pushed BEFORE the granted B7665 start. Nothing edited under `src/`, `config/`, `tests/`, or `references/approved/`. No bar MET.

## Guard Check on B7665

- **Box naming (STATED)**: B7665 items 5 and 6 refer to `"the lead's boxes"` / `"the lead's box"` for Donnie's hands on the seat still (`room.v1`, `1280 x 720`, tick `4416`). Under `B7648 (3)` (`"Your own boxes stand as your reading"`) and our `PAPER_b7642` / `PAPER_b7661`, those are our own Donnie hand skin-cut boxes from `run_b7623.mjs` (`skin_mask_stats`: `r > 95 and (r - g) > 20 and (r - b) > 25` inside `[820, 430, 895, 480]` for `donnie_R_hand` (`2,461 px`, `v1_changed = (152.12, 105.00, 78.86)`) and `[895, 465, 970, 520]` for `donnie_L_hand` (`v1_changed = (183.58, 115.91, 84.44)`)); the stale Dec 6 `gameBox R [852, 446, 878, 465]` is NOT forecast. All other figures in B7665 match our papers.

## Item 4 — Vince's Right Hand Green `138.8` vs Target `115.7` (Kept Stills Alone)

- **Question**: on `/dev/shm/b7623_out/v1_base.png` (`room.v1`, `1280 x 720`, `hand.before-draw`, seed `1987`, tick `4416`), `vince_R_hand` in `b1332` `gameBox [312, 518, 375, 545]` (`1,701 px`) reads **`(191.97, 138.80, 108.03)`** where `tests/world.body.skin.test.ts:14` targets `(190.6, 115.7, 92.1)` (Dec 6 tick-`33` rough record `[185.2, 115.8, 89.1]`). Is it the old box, the tick, or the hand off its row?
- **Answer (MEASURED from `/dev/shm/b7623_out/v1_base.png` alone)**: **Both the hand itself is off its Dec 6 row AND the old box clips green felt, with the hand itself being the primary driver of the high green (`+25.5/255`)**:
  - **Skin pixels on Vince's right hand (`1,389 / 1,701 px`, `81.7%` of the box)**: `skinMean = (212.3, 141.2, 114.3)` — **`(+21.7, +25.5, +22.2)` brighter than target `(190.6, 115.7, 92.1)`** across all three channels. Removing every non-skin pixel raises green from `138.8` to `141.2`, proving the hand's own skin is brighter than the Dec 6 row.
  - **Non-skin pixels in the old box (`312 / 1,701 px`, `18.3%` of the box)**: green-dominant (`G > R` and `G > B`) felt pixels reading **`(101.4, 128.3, 80.1)`**. Those green-felt pixels actually pull the box's red channel down from `212.3` to `191.97` (accidentally masking the `+21.7` red excess so red looks close to `190.6`), while pulling green only slightly from `141.2` to `138.80`.
  - **Tick `4416` vs post-Dec 6 drift (`UNKNOWN` from kept stills alone)**: no tick-`33` still is kept on `/dev/shm`, so from kept stills alone we cannot split how much of the `(212.3, 141.2, 114.3)` skin lift comes from tick `4416` vs tick `33` versus later pose/light/material changes since Dec 6.

## Served-Text Pattern Counts of Record (B7652 (3))

Verified against served `/src/world/lights.ts` (`/dev/shm/b7648_out/served_lights_miss.js`, `07307998`):

| Pattern | Source file line (`src/world/lights.ts`) | Served line | Served count | Replacement (route only) |
| --- | --- | --- | --- | --- |
| `OLD_UP`: `"float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"` | `1643` (Donnie branch of `upExpr`) | `1353` | `1` | `"float bsUp = bsNearFelt;"` (Sal/Vince `else` branch `l.1644` untouched) |
| `OLD_BOUNCE`: `const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";` | `1645` | `1354` | `1` | `const bounceSide = "";` |
| `OLD_DONNIE_L`: `bsDonnieL` lift block | `1652` | `1356` | `1` | `""` (removed) |
| `OLD_CAP_START`: `capStart: .04,` | `220` (`donnie`) | `224` | `1` | `capStart: 0.055,` |
| `OLD_CAP_KNEE`: `capKnee: .068,` | `221` (`donnie`) | `225` | `1` | `capKnee: 0.090,` |

Note: replacing ONLY Donnie's branch (`l.1643`) with `"float bsUp = bsNearFelt;"` leaves Sal (`capKnee: 0`) and Vince (`capStart: 0.12, capKnee: 0.055`, `l.1644`) untouched, preserving `0 / 255` delta on the other four hands and Donnie's neck (`F6`).

## Pre-Launch Forecast (`F1–F6`) & Outcomes (RECKONED)

- **F1 (wall-clock seconds)**: **`42` to `62 s`** (hard bound **`94 s`**; 1 Vite + 1 Chromium, rough, 2 fresh-load stills). Falls if `> 62 s` or `< 42 s` (bound stop at `94 s`).
- **F2 (Donnie's right hand from the seat, `YOUR box` `skin_mask_stats` in `[820, 430, 895, 480]`, `n = 2,461`, target `(152.0, 97.4, 78.1) ± 10`)**:
  - Red: **`158` to `161`** (`within 10` of `152.0`; falls if outside `158..161`).
  - Green: **`109` to `116`** *(note: `v1_changed` at `0.04/0.068` was already `105.00`, only `2.4` below `97.4 + 10 = 107.4`, so lifting the cap to `0.055/0.090` risks pushing green past `107.4` -> Outcome C)*.
  - Blue: **`83` to `89`** (`within 10` of `78.1`, edge `88.1`).
- **F3 (Donnie's left hand from the seat, `YOUR box` `skin_mask_stats` in `[895, 465, 970, 520]`, target `(185.0, 115.1, 91.9) ± 10`)**:
  - Red: **`175` to `182`** (`within 10` of `185.0`; falls if outside `175..182`).
  - Green: **`111` to `118`** (`within 10` of `115.1`).
  - Blue: **`82` to `88`** (`within 10` of `91.9`).
- **F4 (`over_way4` L/R ratio `lin_px`, `over_L [2360,330,2600,450]` / `over_R [1080,300,1380,560]`)**:
  - At most **`(1.20, 1.30, 1.40)`** per channel (RECKONED near `(0.90–1.05, 0.90–1.10, 0.90–1.15)` because `bsUp = bsNearFelt = 1.0` removes the normal cliff on `over_L`). Falls if any channel exceeds `(1.20, 1.30, 1.40)`.
- **F5 (`over_way4` red `p10 / p50 / p90` on each hand)**:
  - `over_R` (near hand): **`165 / 168 / 170`** (spread `~2–5`; remains flat because the rough right-hand mesh top is planar).
  - `over_L` (far hand): **`138 / 158 / 170`** (spread `~25–35`, down from `147 / 194 / 227` spread `80` as the bright tilted facets compress to the same ceiling).
- **F6 (the four other hands and Donnie's neck from the seat, delta vs kept `v1_base.png` at tick `4416`)**:
  - **`0 / 255`** max pixel difference across `vince_R_hand`, `vince_L_hand`, `sal_R_hand`, `sal_L_hand`, and `donnie_neck` (and across all pixels outside Donnie's hands). Falls if any pixel differs by `> 0`.
- **Resource floors**: memory low `~4,300–4,600 MB` (stop floor `1,600 MB`), root `/` low `>= 1,860 MB` (stop floor `1,000 MB`).

## Outcomes by Name

- **Outcome A**: Every row (`donnie_R_hand`, `donnie_L_hand` on `YOUR boxes` within `±10` of `V1_BOXES`, and `F6 = 0/255`) holds AND `F4` (`<= 1.20, 1.30, 1.40`) stands.
- **Outcome B**: Rows within `±10` (and `F6 = 0/255`), `F4` fell.
- **Outcome C**: Any row (`donnie_R_hand` or `donnie_L_hand`, any channel R/G/B) leaves its `±10` band (or `F6 > 0`).
- **Outcome D**: Process exits other than `0` or hits the `94 s` bound (stop, no retry, mail at once).
