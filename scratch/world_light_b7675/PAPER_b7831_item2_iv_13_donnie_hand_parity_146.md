# B7831 Item 2(iv) Paper 13 (FOUND, NOT MENDED): Why `donnie_L_hand` Sits `+28.8 R` (Film) and `+42.2 R` (Rough) Above `V1_BOXES` (`bsDonnieLScale = 1.46` + `donnieCompExpr = 1.16`)

Date: 2026-12-14 (~12:42 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_13_donnie_hand_parity_146.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `src/world/lights.ts:1646, 1659`, `tests/world.body.skin.test.ts:18-19, 30-31, 39-40`, `PAPER_b7831_item2_iii.md`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Both `donnie_L_hand` and `donnie_R_hand` have `0.0%` burnt pixels on both tiers, with `> 10` RGB film-vs-rough mismatch.
  - Outcome: **PARTIALLY FELL (rough `donnie_R_hand` burnt share)** (`MEASURED`: `donnie_L_hand` is `0.0%` burnt on both tiers, and `donnie_R_hand` is `0.0%` on film, **but** rough `donnie_R_hand` `[905,435,955,465]` is **`4.7%` burnt** — only `0.3%` below the `5.0%` BURNT bar! Film-vs-rough mismatch IS `> 10` RGB: `+13.4 R / +11.6 G / +11.7 B` on `donnie_L_hand`, `+12.5 B` on `donnie_R_hand`).
- **Forecast 2**: `donnieCompExpr` (`vec3(1.16, 1.02, 1.02)` at `lights.ts:1646`) plus `menHandLight` rough mask collapse makes rough Donnie hands warmer and greener/bluer than film.
  - Outcome: **STOOD** (`MEASURED`: compounded on BOTH tiers by `bsDonnieLScale = vec3(1.46)` at `lights.ts:1659`, which lifts `donnie_L_hand` `+28.8 R` above `V1_BOXES` on film and `+42.2 R` above `V1_BOXES` on rough).

---

## 2. Measured Table (`origin/main` kept stills vs `V1_BOXES`, with burnt shares)

| Box (`[x0,y0,x1,y1]`) | `V1_BOXES` (`R/G/B`) | Film `origin/main` (`R/G/B`, burnt) | Rough `origin/main` (`R/G/B`, burnt) | Rough − Film (`dR/dG/dB`) |
|---|---|---|---|---|
| `donnie_R_hand` `[905,435,955,465]` | `152.0 / 97.4 / 78.1` | `161.2 / 107.8 / 78.7` (`0.0%`) | `160.2 / 113.7 / 91.2` (`4.7%`) | `-1.0 / +5.9 / +12.5` |
| `donnie_L_hand` `[940,480,1015,530]` | `185.0 / 115.1 / 91.9` | `213.8 / 117.5 / 87.8` (`0.0%`) | `227.2 / 129.1 / 99.5` (`0.0%`) | **`+13.4 / +11.6 / +11.7`** |

Two compounding causes in `src/world/lights.ts` (`MEASURED` by code read):
1. `lights.ts:1659` (`bsDonnieLScale = vec3(1.46)` on `(1.0 - bsUp) * bsNearFelt * bsSkinMask`): lifts `donnie_L_hand` by `+46%` linear diffuse on both tiers, pushing film `+28.8 R` above `V1_BOXES` (while our scratch `DONNIE_HAND_LIFT` reduction already brought film `donnie_L_hand` delta down from `28.8` to `14.5` in `PAPER_b7831_item2_iii.md`).
2. `lights.ts:1646` (`donnieCompExpr`: `vec3(1.16, 1.02, 1.02)` below `y = 0.94` on rough `donnie_painted`) + `menHandLight` rough mask collapse (`PAPER_b7828_item3_ii.md`, `6c8d15b63a`): adds another `+13.4 R / +11.6 G / +11.7 B` on rough `donnie_L_hand` (`+42.2 R` above `V1_BOXES`).
