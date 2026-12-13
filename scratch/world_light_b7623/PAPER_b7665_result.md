# B7665 Result Paper — Way 4 (`bsUp = bsNearFelt`, `capStart 0.055`, `capKnee 0.090`)

**Time**: 2026-12-13, Mountain Time (`America/Boise`)
**Branch**: `agent/world-light-b7623-paper` (pre-launch commit `5638c488371d42f09555088a5f4ae0a30aaeb4fa`, base `07307998cb2eca1b0b812caa47e09c7a6c1c002a`)
**Outcome**: **Outcome C** (`donnie_L_hand` leaves its `±10` V1 band on all three channels; `F4` also falls above `(1.20, 1.30, 1.40)`).
**Sheet**: `scratch/world_light_b7623/b7665_way4_sheet.jpg` (`5536 x 4022`, drawn size: `over_base` & `over_way4` at `2720 x 1530`, `v1_base` & `v1_way4` at `1280 x 720`, with `4x` hand cuts under each; pushed and attached).
**Status**: A reading, not a change. Way 4 stays worded and the choice stays the lead's. Nothing edited under `src/`, `config/`, `tests/`, or `references/approved/`. No bar MET.

## Run Record (MEASURED)

- Command: `timeout 94s node /dev/shm/work_bfa3d3fa/scratch/world_light_b7623/run_b7665.mjs` (1 Vite + 1 Chromium, rough tier, route-served `/src/world/lights.ts`, 2 fresh-load stills).
- Exit: **`0`** in **`48.98 s`** (`over_way4`: `28.59 s` at tick `38,936`; `v1_way4`: `17.43 s` at tick `4416`).
- Pre-still served-text guard (B7652 (3)): `n1=1 n2=1 n3=1 n4=1 n5=1` on served `/src/world/lights.ts` (`len=265542`); `READBACK` confirmed `routeHits=2` per still, `bsUp = bsNearFelt` on Donnie, and Sal/Vince `else` branch untouched.
- Resources: `memBefore = 5,855 MB`, **`memLeast = 4,345 MB`** (floor `1,600 MB`), `memEnd = 5,380 MB`; `rootBefore = 1,869 MB`, **`rootLeast = 1,867 MB`** (floor `1,000 MB`); `shmLeast = 2,715 MB`. `pgrep` `0` before and after.

## Forecast (`F1–F6`) vs Measured (MEASURED + STATED)

| Line | Metric | Pre-launch forecast (`5638c48837`) | Measured (`run_b7665.mjs`) | Verdict |
| --- | --- | --- | --- | --- |
| **F1** | Wall-clock seconds | `42` to `62 s` (bound `94 s`) | **`48.98 s`** | **STOOD** |
| **F2** | `donnie_R_hand` (`YOUR box` `[820,430,895,480]`, `n=2,461`, target `(152.0, 97.4, 78.1) ± 10`) | `R 158..161, G 109..116, B 83..89` | **`(148.31, 102.04, 76.41)`** (`-3.69, +4.64, -1.69` vs target) | Forecast fell high; **row WITHIN `±10`** (`maxAbs 4.64`) |
| **F3** | `donnie_L_hand` (`YOUR box` `[895,465,970,520]`, `n=3,745`, target `(185.0, 115.1, 91.9) ± 10`) | `R 175..182, G 111..118, B 82..88` | **`(170.82, 104.43, 74.87)`** (`-14.18, -10.67, -17.03` vs target) | **FELL** — **row LEAVES `±10`** (Outcome C) |
| **F4** | `over_way4` L/R (`lin_px`, `over_L / over_R`) | `<= (1.20, 1.30, 1.40)` | **`(1.2182, 1.7552, 2.4376)`** (down from `(2.884, 3.997, 5.882)` as-is and `(1.700, 2.577, 3.543)` `l.1641-1653`) | **FELL** on all 3 channels |
| **F5** | `over_way4` red `p10 / p50 / p90` | `over_R: 165/168/170`; `over_L: 138/158/170` | **`over_R: 168 / 169 / 170` (spread `2`)**; **`over_L: 160 / 173 / 219` (spread `59`)** | `over_R` flatness **STOOD** (`spread 2`); `over_L` `p90` stayed at `219` |
| **F6** | Other 4 hands + `donnie_neck` delta vs `v1_base.png` | `0 / 255` | **`0.0 / 255`** on all 5 boxes (all `8,656` changed px on `v1_way4` lie inside Donnie's hands `bbox (875, 435, 1022, 541)`) | **STOOD** |

## What the Numbers Show (MEASURED)

1. **Near-hand flatness confirmed again**: on `over_way4`, `over_R` reads `(168.90, 95.46, 63.89)` with `R p10/p50/p90 = 168 / 169 / 170` (**spread `2`**). Raising the cap ceiling from `0.108` to `0.145` shifts the flat tone up by `~20` red counts without adding form.
2. **Why `over_L` still reached `p90 = 219` under `bsUp = bsNearFelt`**: even without the `0.32..0.72` normal cliff, `over_L` still has a bright highlight ridge (`p90 = 219`, `RGB (182.31, 116.99, 88.47)`, visible on the `4x` crop in `b7665_way4_sheet.jpg`) where the raised knuckle/finger ridge catches lamp specular/diffuse or tapers out of `bsNearFelt`, keeping `over` L/R at `(1.2182, 1.7552, 2.4376)`.
3. **Seat trade-off on Donnie's hands (`room.v1`)**: `bsUp = bsNearFelt` at `0.055 / 0.090` holds `donnie_R_hand` right on target (`(148.31, 102.04, 76.41)` vs `(152.0, 97.4, 78.1)`, `maxAbs 4.64`), but pulls `donnie_L_hand` down from `(202.81, 125.36, 95.10)` (`v1_base`) and `(183.58, 115.91, 84.44)` (`v1_changed`) to `(170.82, 104.43, 74.87)` — **`14.2` to `17.0` counts below** the V1 target `(185.0, 115.1, 91.9)` (**Outcome C**).

## Item 4 Restated — Vince's Right Hand Green `138.8` vs Target `115.7` (Kept Stills Alone)

- On `/dev/shm/b7623_out/v1_base.png` (tick `4416`), `b1332` `gameBox [312, 518, 375, 545]` (`1,701 px`) reads `(191.97, 138.80, 108.03)` vs target `(190.6, 115.7, 92.1)` (MEASURED):
  - **The hand itself is off its Dec 6 row (`81.7%` skin, `1,389 px`)**: `skinMean = (212.3, 141.2, 114.3)` — `(+21.7, +25.5, +22.2)` brighter than target on all three channels.
  - **The old box also clips `18.3%` green felt (`312 px`)**: felt mean `(101.4, 128.3, 80.1)`, which pulls red down from `212.3` to `191.97` (masking the red excess) while leaving green high at `138.80`.
  - **Tick `4416` vs post-Dec 6 drift**: `UNKNOWN` from kept stills alone (no tick-`33` still is kept).
