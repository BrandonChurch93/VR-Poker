# B7661 World-Light Paper (Reading Only, No Start)

- Branch: `agent/world-light-b7623-paper`, base `07307998cb2eca1b0b812caa47e09c7a6c1c002a`.
- Guard check on B7661 (STATED): all numbers (`1.030/1.204/1.477`, `0.945/1.001/1.148`, `1.700/2.577/3.543`, spreads `2/2/11/106`, `88.98 s`, `152/97/78`, `150.53/96.61/77.51`, spread `182`, Working Look `1285`) in B7661 match our pushed papers.
- No start launched; no edit under `src/`, `config/`, `tests/`, or `references/approved/`.

## 6(i). Point 5 confirmed + all test rows pinning a man's hand + reckoned effect of `0.12/0.22` and `0.18/0.36`

- **Point 5 confirmed (MEASURED + STATED)**: the lead's reading is right. `tests/world.body.skin.test.ts:18` sets Donnie's right-hand V1 target at `(152.0, 97.4, 78.1)` (`±10/255` per channel), and our box on the copy of `VR Poker - R4 V1 - 2720x1530.png` (`/dev/shm/b7656_ref_copy/R4_V1.png`, `(1912, 947, 1980, 994)`) reads `(150.53, 96.61, 77.51)` with `R p10/p50/p90 = 72 / 112 / 254` (spread `182`: dark shadowed skin with bright lamp-lit tops, not flat). The cap as laid (`0.04 / 0.068`) holds Donnie's right-hand mean right on the approved seat level, and both softer settings leave that target far behind.
- **Test of record pinning a man's hand level (STATED from `tests/`)**:
  - **`tests/world.body.skin.test.ts`** — `it("pins all 7 V1-visible boxes within 10/255 per channel of V1 on both rough and film")` (`l.105-114`), pinning 6 man-hand rows (`l.14-19, 26-31, 35-40`) plus `donnie_neck` (`l.20, 32, 41`). *(Note: `tests/world.hand.skin.seat.test.ts` pins the player's own hands against `R5 H5`, not the three men's hands.)*
  - Note: `tests/world.body.skin.test.ts` asserts hardcoded `MEASURED` triples (`l.24-43`) rather than live renders; the reckoned deltas below are what live `room.v1` re-measurement would read:

| Row (`tests/world.body.skin.test.ts`) | V1 target (`±10`) | Effect of `0.12 / 0.22` (RECKONED) | Effect of `0.18 / 0.36` (RECKONED) |
| --- | --- | --- | --- |
| `vince_R_hand` (`l.14`) | `(190.6, 115.7, 92.1)` | Unchanged (`0/255`, Vince spec untouched) | Unchanged (`0/255`) |
| `vince_L_hand` (`l.15`) | `(217.2, 139.0, 107.4)` | Unchanged (`0/255`) | Unchanged (`0/255`) |
| `sal_R_hand` (`l.16`) | `(236.4, 162.6, 127.6)` | Unchanged (`0/255`) | Unchanged (`0/255`) |
| `sal_L_hand` (`l.17`) | `(199.8, 123.9, 110.6)` | Unchanged (`0/255`) | Unchanged (`0/255`) |
| `donnie_R_hand` (`l.18`) | `(152.0, 97.4, 78.1)` | Rises to `~195–217` R (`+43..+65`, **LEAVES target** by `>30/255`) | Rises to `~210–232` R (`+58..+80`, **LEAVES target** by `>45/255`) |
| `donnie_L_hand` (`l.19`) | `(185.0, 115.1, 91.9)` | Rises to `~205–220` R (`+20..+35`, **LEAVES target** by `>10/255`) | Rises to `~210–226` R (`+25..+41`, **LEAVES target** by `>15/255`) |

## 6(ii). Rows of record that pinned `0.04` and `0.068`, by ruling and line

- **No test of record pins the literal numbers `0.04` or `0.068`** (STATED: `rg "capStart|capKnee|0\.068" tests/` has zero hits on `lights.ts`'s cap).
- **Ruling and rows that laid and pinned their effect (STATED)**:
  - Ruling **`B1332 (3)`** (`src/world/lights.ts:189, 220-221`).
  - Bench record **`pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json:181-220`** (`donnie_R_hand`: `v1 [152.0, 97.4, 78.1]`, `rough [154.2, 101.2, 73.9]`, `film [155.9, 103.6, 73.9]`, `maxAbs 6.2`).
  - Unit test **`tests/world.body.skin.test.ts:18, 30, 39, 105-114`** (`donnie_R_hand` V1 target + hardcoded `rough`/`film` triples).

## 6(iii). Where in the approved hand's box the dark tenth (`<= p10`) lies, from our COPY

- **`/dev/shm/b7656_ref_copy/R5_H5.png`** (`VR Poker - R5 H5 - 2720x1530.png`, box `(1680, 1190, 1940, 1300)`, `p10 = 139`, `2,871` dark px, MEASURED): **100% (`2,871 / 2,871 px`) lies in the bottom-left quadrant** (`mean_rel = (0.14, 0.83)`), in the shadowed hollow on the underside of the hand between the thumb base and the first knuckle ridge turning away from the overhead lamp.
- **`/dev/shm/b7656_ref_copy/R4_V1.png`** (`VR Poker - R4 V1 - 2720x1530.png`, Donnie's right hand `(1912, 947, 1980, 994)`, `p10 = 72`, `327` dark px, MEASURED): **90% (`295 / 327 px`) lies in the top-right quadrant** (`mean_rel = (0.75, 0.24)`), along the shadowed edge of the hand/wrist turning away from the lamp toward Donnie's jacket cuff, opposite the bright lamp-lit knuckle tops (`p90 = 254`).

## 6(iv). Vince's two hands from our kept stills

- **`over` stills**: **NOT READ** (Vince's hands are outside the Donnie over crop).
- **Kept `room.v1` stills** (`/dev/shm/b7623_out/v1_base.png` and `v1_changed.png`, `1280 x 720`, tick `4416`, identical on both stills, MEASURED using `b1332` `gameBox` coords):
  - `vince_R_hand` `[312, 518, 375, 545]` (`1,701 px`, `81.5%` skin): RGB **`(191.97, 138.80, 108.03)`**, `lin_px (0.5706, 0.2638, 0.1583)`, `R p10/p50/p90 = 103 / 210 / 232` (spread `129`).
  - `vince_L_hand` `[415, 420, 445, 444]` (`720 px`, `83.3%` skin): RGB **`(99.65, 59.98, 42.59)`**, `lin_px (0.2123, 0.0840, 0.0514)`, `R p10/p50/p90 = 33 / 74 / 230` (spread `197` — mostly dark/off-hand at tick `4416`, matching the stale-box drift seen on Donnie's `gameBox`).

## 6(v). Way 4 worded once more

- **Setting**: replace `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt` (`src/world/lights.ts:1644`) with **`bsUp = bsNearFelt`** so the soft highlight knee applies smoothly across all hand facets near the felt, without a normal-angle cliff.
- **What a watcher sees on the far (left) hand**: the bright tilted facets of Donnie's left hand (`p90 = 227` in `over_changed`) compress down to match the upward-facing facets (`p10 = 147`), removing the bright-vs-dark facet split on the far hand and bringing both hands to a matching level — darker brown (`~150`) if left at `0.04/0.068`, or a balanced mid-tone (`~158–178`) if paired with a small cap lift (e.g. `0.055 / 0.090`).
- **Rows it touches (`tests/world.body.skin.test.ts`)**: **`donnie_R_hand`** (`l.18, 30, 39`, target `(152.0, 97.4, 78.1) ± 10`) and **`donnie_L_hand`** (`l.19, 31, 40`, target `(185.0, 115.1, 91.9) ± 10`). Leaves Sal, Vince, and `donnie_neck` (`y > 1.02`, `bsNearFelt = 0`) untouched.

## 7. ONE candidate start named (NOT launched)

- **Why it can keep the rows of Item 5 AND lessen the `over` L/R gap (RECKONED)**: Way 4 (`bsUp = bsNearFelt`) paired with **`capStart: 0.055, capKnee: 0.090`** (asymptotic ceiling `0.145`, vs `0.108` as-is) is reckoned to hold `room.v1` `donnie_R_hand` (`YOUR box`) near `~158–161` (inside `152 ± 10`) and `donnie_L_hand` (`YOUR box`) near `~175–182` (inside `185 ± 10`), while cutting `over` L/R (`lin_px`) from `(1.700, 2.577, 3.543)` to `<= (1.20, 1.30, 1.40)`.
- **Scope**: 1 Vite + 1 Chromium, rough tier, route-served `src/world/lights.ts` (no edit under `src/`), **2 fresh-load stills**:
  1. `over_way4`: `2720 x 1530`, `night.first`, seed `1987`, tick `38,936`, Donnie over view (`over_R`, `over_L`).
  2. `v1_way4`: `1280 x 720`, `hand.before-draw`, seed `1987`, tick `4416`, `room.v1` (`YOUR boxes` only; stale Dec 6 `gameBox` not forecast).
- **Forecast & bound**: `42 s` low / `62 s` high (hard bound `94 s`); memory low `~4,400 MB` (`4,200–4,650 MB`, rough stop floor `1,600 MB`); root `/` free low `>= 1,860 MB` (floor `1,000 MB`).
