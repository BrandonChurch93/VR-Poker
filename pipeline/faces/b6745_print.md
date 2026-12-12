# B6745 (2), (4), (5) — Row of Gain, Comparison Sheets by Lot, and Cards Forecasts

- Branch: `scratch/faces-b6720-pitchlid-trial-a` (not offered, not laid; no new build, no new draw, no blind read)
- Repo `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Untouched frozen rule (`644c10d0eed315e436bcd2dd4211ba45f2889e3e`): `pipeline/faces/b6636_frozen_rule.py` sha256 `2e94fadb0ade37bde50da701eb3d0d0fac9f02b9b78945d8427eb4e4d7276fc5`
- Line for every commit: `tests/faces.shapes-left-out`

## 1. B6745 (2) — Row of Gain on Paper (MEASURED from Stills in Hand, No New Draw)

**End `(a)` was opened for**: removing steady downward `look.head.pitch` leakage into `eyeBlink` at calm rest (`night.first` frame 0), which pulled Vince's and Donnie's upper lids down below their approved pictures' blind readings.

All 8 Vince and Donnie rest eyes move **TOWARD** the approved picture's blind reading (`[least..greatest]` at B6655 (b) by-man bounds: Vince `±3`, Donnie `±3`, Sal `±6`), clearing all three `LESS OPEN` calls (Vince film L, Vince rough L, Donnie film R) and landing 5 of 8 inside the approved band itself. Sal's 3 moved rest eyes move `+1 px` **AWAY** (collateral).

| Man & Pose | Tier | Eye | Before exact (scaled, verdict) | After `(a)` exact (scaled, verdict) | Approved picture reading `[lo..hi]` | Direction vs approved |
|---|---|---|---|---|---|---|
| Vince, `night.first` f0 (rest) | film | R (VL) | `20` (`20.11`, NOT TOLD APART; `760cf15d8f33`) | `22` (`22.14`, NOT TOLD APART; `e5854bc3eae3`) | `F2 rest VL [22..24]` | **TOWARD** (`+2.03 px`, now inside `[22..24]`) |
| Vince, `night.first` f0 (rest) | film | L (VR) | `19` (`19.11`, **LESS OPEN**; `760cf15d8f33`) | `20` (`20.12`, NOT TOLD APART; `e5854bc3eae3`) | `F2 rest VR [23..24]` | **TOWARD** (`+1.01 px`, clears LESS OPEN) |
| Vince, `night.first` f0 (rest) | rough | R (VL) | `20` (`19.65`, NOT TOLD APART; `1547e0074fd9`) | `22` (`21.61`, NOT TOLD APART; `2499b2bd7e2c`) | `F2 rest VL [22..24]` | **TOWARD** (`+1.96 px`, gap `2.35 -> 0.39 px`) |
| Vince, `night.first` f0 (rest) | rough | L (VR) | `19` (`18.67`, **LESS OPEN**; `1547e0074fd9`) | `21` (`20.63`, NOT TOLD APART; `2499b2bd7e2c`) | `F2 rest VR [23..24]` | **TOWARD** (`+1.96 px`, clears LESS OPEN) |
| Donnie, `night.first` f0 (rest) | film | R (VL) | `18` (`18.00`, **LESS OPEN**; `798a948a0168`) | `24` (`24.00`, NOT TOLD APART; `8cfdeef159a3`) | `F3 rest VL [22..23]` | **TOWARD** (`+6.00 px`, clears LESS OPEN; gap `4.00 -> 1.00 px`) |
| Donnie, `night.first` f0 (rest) | film | L (VR) | `19` (`19.00`, boundary; `798a948a0168`) | `23` (`23.00`, NOT TOLD APART; `8cfdeef159a3`) | `F3 rest VR [22..25]` | **TOWARD** (`+4.00 px`, now inside `[22..25]`) |
| Donnie, `night.first` f0 (rest) | rough | R (VL) | `19` (`19.00`, boundary; `a17fb82a7156`) | `23` (`23.00`, NOT TOLD APART; `2e08f1bdf76e`) | `F3 rest VL [22..23]` | **TOWARD** (`+4.00 px`, now inside `[22..23]`) |
| Donnie, `night.first` f0 (rest) | rough | L (VR) | `19` (`19.00`, boundary; `a17fb82a7156`) | `22` (`22.00`, NOT TOLD APART; `2e08f1bdf76e`) | `F3 rest VR [22..25]` | **TOWARD** (`+3.00 px`, now inside `[22..25]`) |
| Sal, `night.first` f0 (rest) | film | R (VL) | `28` (`29.41`, NOT TOLD APART; `aef6444950f9`) | `29` (`30.46`, NOT TOLD APART; `4374f1b82126`) | `F1 rest VL [25..25]` | **AWAY** (`+1.05 px`, collateral) |
| Sal, `night.first` f0 (rest) | film | L (VR) | `27` (`28.36`, NOT TOLD APART; `aef6444950f9`) | `28` (`29.41`, NOT TOLD APART; `4374f1b82126`) | `F1 rest VR [22..24]` | **AWAY** (`+1.05 px`, collateral) |
| Sal, `night.first` f0 (rest) | rough | R (VL) | `27` (`28.20`, NOT TOLD APART; `fdb4c628c0af`) | `28` (`29.25`, NOT TOLD APART; `b2d827a3fc71`) | `F1 rest VL [25..25]` | **AWAY** (`+1.05 px`, collateral) |
| Sal, `night.first` f0 (rest) | rough | L (VR) | `26` (`27.16`, NOT TOLD APART; `fdb4c628c0af`) | `26` (`27.16`, NOT TOLD APART; `b2d827a3fc71`) | `F1 rest VR [22..24]` | unchanged (`0 px`) |

## 2. B6745 (4) — Comparison Sheets by Lot (No New Draw, No Blind Read)

- Drawn size (`1x`): `pipeline/faces/b6745_sheet_1x.png` (`1076x3196`, sha256 `8291f4dd3465...`).
- Eye band at four times (`4x`, nearest-neighbor): `pipeline/faces/b6745_sheet_4x.png` (`2036x2282`, sha256 `a7434874cf9d...`).
- Sealed key: `pipeline/faces/b6745_sheet_key.md` (`random.Random(6745)`, 9 rows: 3 men at rest × 2 tiers + Vince at cards × 2 tiers + 1 null row with the same picture twice). Visually inspected both sheets; zero overlapping text or clipped labels. No blind read run.

## 3. B6745 (5) — Forecast for Sal and Donnie at Their Cards Under `(a)`

- **Donnie at his cards (`MEASURED` from held `pipeline/faces/b6720_stills/meta.json` sha256 `80ab846ee2bbda9cc1ec59fe81a65d206d21db1b041fffe109e5d13b3d4eb103`)**:
  - `hand.deal`, seed 2, frame `226`: `eyeLookDownLeft = 0.450000`, `eyeLookDownRight = 0.450000`, `eyeBlinkLeft = 0.000000`, `eyeBlinkRight = 0.000000` both before and after `(a)`.
  - Forecast / measured diff: `0.000000` weight diff, `0 px` exact-judge diff, bit-for-bit identical PNGs (`film` `660a5fdeb978` exact `23/22`, rule `23/21`; `rough` `16073ca2821f` exact `22/21`, rule `22/21`).
- **Sal at his cards**: **NOT READ** (no held `meta.json` for Sal at his cards on disk).
