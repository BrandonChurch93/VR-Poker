# B7831 Item 2(iv) Paper 1 (FOUND, NOT MENDED): Why Vince Right Hand Sits +20.5/+22.6 RGB Over V1_BOXES Equal to Left Hand

Date: 2026-12-14 (~12:28 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper. This line does not run out: after each paper take the next, until a ruling says otherwise."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_1_vince_R_hand.md`; no start, no build, no fetch, no removal, NOT TYPED)
Source papers: `PAPER_b7831_item2_iii.md` (`ea64553862`) and `PAPER_b7828_item3_i.md` (`c237e7c8bc`).

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `vince_R_hand` skips `capSnippet` (`capStart: 0.120, capKnee: 0.055`, asymptote `0.175`) or gets lifted by `shadowBounce` (`[0.92, 0.78, 0.88]`), pushing it `+20` RGB above `V1_BOXES`.
  - Outcome: **STOOD** (`MEASURED`: `vince_R_hand` `bsY = 0.2509` film / `0.2695` rough, well above `0.175`).
- **Forecast 2**: Inverting ACES (`exposure = 1.0`) + `gain [1.13, 0.93, 0.93]` shows `vince_R_hand` needs `~0.75-0.82x` linear luminance reduction to match `V1_BOXES`, with `bsY ~ 0.25-0.32`.
  - Outcome: **STOOD** (`MEASURED`: `V1 / film` pre-tonemap ratio is `[0.7539, 0.8268, 0.8807]`, `bsY = 0.2509` film vs `0.2001` V1).
- **Forecast 3**: Comparing `vince_R_hand` film vs rough directly reflects `menHandLight`'s `95.8%` rough mask collapse (`rough` greener/bluer than `film`).
  - Outcome: **STOOD** (`MEASURED`: `film / rough` pre-tonemap ratio is `[1.0035, 0.8851, 0.8563]`, matching `vince.built.clay` `vec3(0.720, 0.525, 0.325)` suppressing G/B on film while `vince_painted` collapses to `0.0417` on rough).

---

## 2. Exact Inverse-Tonemap Comparison (`MEASURED`, all `0.0%` burnt)

| Box | Clean Coords | sRGB Mean | Burnt | Pre-tonemap `pre_lin` | Pre-tonemap `bsY` |
|---|---|---|---:|---|---:|
| `vince_R_hand` (film) | `[312, 518, 355, 545]` | `211.1, 130.2, 101.9` | `0.0%` | `0.5024, 0.1894, 0.1186` | `0.2509` |
| `vince_R_hand` (rough) | `[312, 518, 355, 545]` | `210.2, 138.3, 111.5` | `0.0%` | `0.5007, 0.2140, 0.1385` | `0.2695` |
| `vince_R_hand` (`V1_BOXES`) | — | `190.6, 115.7, 92.1` | — | `0.3788, 0.1566, 0.1044` | `0.2001` |
| `vince_L_hand` (film) | `[350, 410, 410, 445]` | `211.1, 130.8, 106.3` | `0.0%` | `0.5030, 0.1911, 0.1282` | `0.2529` |
| `vince_L_hand` (rough) | `[350, 410, 410, 445]` | `213.3, 138.3, 113.1` | `0.0%` | `0.5235, 0.2130, 0.1419` | `0.2739` |
| `vince_L_hand` (`V1_BOXES`) | — | `217.2, 139.0, 107.4` | — | `0.5538, 0.2141, 0.1273` | `0.2800` |

---

## 3. Root Cause and Constraint (`MEASURED` + `RECKONED`)

1. **Both Vince hands are equally bright on film (`211.1` vs `211.1`), whereas `V1_BOXES` has `vince_R_hand` `26.6 R / 23.3 G` darker than `vince_L_hand`.**
2. **Global hand scaling cannot fix `vince_R_hand` without breaking `vince_L_hand`**: `vince_L_hand` on film is already `-6.1 R, -8.2 G` below `V1_BOXES` (only `1.8` G of headroom before breaching `<= 10`). Scaling `MEN_HAND_SPECS["vince.built.clay"]` (`lights.ts:868`) down by `0.75-0.83x` to fix `vince_R_hand` would push `vince_L_hand` to `~-30 R / -25 G` below `V1_BOXES`.
3. **Why `vince_R_hand` is over-lifted (`RECKONED` from `lights.ts:204-213`)**: `MEN_BODY_SKIN_GRADE.vince` carries the highest `shadowBounce` (`[0.92, 0.78, 0.88]`) and widest shadow ramp (`shadowHi: 0.36`, vs `0.16` Sal / `0.28` Donnie) of all three men, PLUS the B3216 card-hand key illuminates Vince's card-holding right hand. Separating `vince_R_hand` below `vince_L_hand` requires trimming Vince's shadow-side bounce (`lights.ts:207-209`) or checking how `tests/world.hand.fan-skin.browser.test.ts` constrains Vince's card-hand key (which is why any trim must be checked against `world.hand.fan-skin.browser.test.ts` first!).
4. **Rough tier parity**: Fixing the 2-line `menHandLight` mask collapse (`PAPER_b7828_item3_ii.md`, `6c8d15b63a`) will bring rough `vince_R_hand` G/B down by `~-8 G / -10 B` to match film, removing the `8–10` RGB film-vs-rough G/B split on both Vince hands.
