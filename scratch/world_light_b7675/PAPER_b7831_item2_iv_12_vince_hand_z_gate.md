# B7831 Item 2(iv) Paper 12 (FOUND, NOT MENDED): Why `vince_R_hand` Bypasses `capSnippet` (`0.120, 0.055`) While `vince_L_hand` Sits `-8.2 G` Below `V1_BOXES`

Date: 2026-12-14 (~12:40 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_12_vince_hand_z_gate.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `src/world/lights.ts:193-225, 1645-1698`, `tests/world.body.skin.test.ts:14-15, 26-27, 35-36`, `PAPER_b7831_item2_iv_1_vince_R_hand.md`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Both `vince_L_hand` and `vince_R_hand` sit `+20.5` to `+22.6` RGB above `V1_BOXES` and `MEN_BODY_SKIN_GRADE.vince.grade` has `R > 1.0`.
  - Outcome: **FELL** (`MEASURED`: only `vince_R_hand` is `+20.5 R / +14.5 G / +9.8 B` above `V1_BOXES` (`211.1/130.2/101.9` vs `190.6/115.7/92.1`, `0.0%` burnt); `vince_L_hand` (`211.1/130.8/106.3`, `0.0%` burnt) is `-6.1 R / -8.2 G` **below** `V1_BOXES` (`217.2/139.0/107.4`); and `MEN_BODY_SKIN_GRADE.vince.grade` is `[0.71, 0.79, 1.05]`, where R is already the lowest channel).
- **Forecast 2**: Lowering `MEN_BODY_SKIN_GRADE.vince.grade` globally brings both hands within `<= 6` RGB of `V1_BOXES`.
  - Outcome: **FELL** (`MEASURED`: lowering `vince.grade` globally would push `vince_L_hand` from `-8.2 G` to `~-25 G` below `V1_BOXES`).

---

## 2. Mechanism Found in `src/world/lights.ts:1648-1690` (`MEASURED` by code read)

1. `MEN_BODY_SKIN_GRADE.vince` already has a tight cap (`capStart: 0.120, capKnee: 0.055`, asymptote `0.175`), yet `vince_R_hand` renders at `bsY = 0.2509` (film) / `0.2695` (rough) — **far above `0.175`**.
2. Why `vince_R_hand` bypasses `capSnippet`: `lights.ts:1648-1650` gates `vince`'s cap with `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt` (`bsNearFelt = smoothstep(1.02, 0.94, vBodySkinWorldPos.y)`), whereas `donnie` separates his two hands in **world Z** (`smoothstep(0.24, 0.04, vBodySkinWorldPos.z)` at line 1649). On Vince's angled/elevated card-holding right hand (`[312, 518, 355, 545]`, closer to the viewer in `z`), `vBodySkinWorldNY < 0.32` or `y > 0.94` leaves `bsUp ~ 0`, bypassing the cap completely.
3. **Key structural finding (`RECKONED`)**: Just as Donnie uses `vBodySkinWorldPos.z` (`lights.ts:1649`) to separate his left and right hands, Vince's `vince_R_hand` (`[312,518,355,545]`, viewer-near, `z > 0`, `0.0%` burnt) and `vince_L_hand` (`[350,410,410,445]`, viewer-far, `z < 0`, `0.0%` burnt) are separated in world `z` — meaning any future fix to bring `vince_R_hand` down `~0.80x` (`bsY 0.2509 -> 0.2001`) without breaking `vince_L_hand` must be `z`-gated (not a global `vince.grade` reduction).
