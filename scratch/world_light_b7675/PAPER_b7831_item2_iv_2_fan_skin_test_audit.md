# B7831 Item 2(iv) Paper 2 (FOUND, NOT MENDED + Correction): tests/world.hand.fan-skin.browser.test.ts Covers Player Hands Only, Leaving All Six Opponent Hands Unpinned

Date: 2026-12-14 (~12:29 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_2_fan_skin_test_audit.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
File read (`MEASURED`): `tests/world.hand.fan-skin.browser.test.ts:1-240`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `tests/world.hand.fan-skin.browser.test.ts` checks each opponent man's card-holding hand `p90` luminance against his other hand on rough and film.
  - Outcome: **FELL** (`MEASURED`: lines 118–168 measure ONLY the player's own hands `fan.You`, `left_hand` / `left_hand_clay`, `right_hand` / `right_hand_clay` — NOT Vince, Sal, or Donnie).
- **Forecast 2**: Sal's `p90` in `world.hand.fan-skin.browser.test.ts` is clipped at `R = 255`.
  - Outcome: **FELL** (Sal is not measured by this test at all).
- **Forecast 3**: Donnie's `vec3(1.46)` stays inside `world.hand.fan-skin.browser.test.ts`'s band.
  - Outcome: **FELL / VACUOUS** (Donnie is not measured by this test at all).

---

## 2. Corrections to Our Earlier Papers (`MEASURED` by code read)

- In `PAPER_b7828_item3_ii.md` (`6c8d15b63a`) and `PAPER_b7831_item2_iv_1_vince_R_hand.md` (`9d9382ce45`), we noted `tests/world.hand.fan-skin.browser.test.ts` as potentially exposed to `menHandLight` (`vince_painted` / `donnie_painted`) and `MEN_BODY_SKIN_GRADE.vince.shadowBounce`.
- **Correction**: That note **does not stand**. `tests/world.hand.fan-skin.browser.test.ts` reads ONLY `You`'s hands (`left_hand`, `left_hand_clay`, `right_hand`, `right_hand_clay`, asserting `fanP90 >= restP90 * 0.78` on `rough` and `film`). Neither `menHandLight` nor `MEN_BODY_SKIN_GRADE` touches `You`'s hands, so `tests/world.hand.fan-skin.browser.test.ts` is **0-px unaffected** by any opponent-hand lighting change.

---

## 3. Two `FOUND, NOT MENDED` Findings (`MEASURED`)

1. **Zero live browser test coverage on all six opponent hands (`vince_R_hand`, `vince_L_hand`, `sal_R_hand`, `sal_L_hand`, `donnie_R_hand`, `donnie_L_hand`)**:
   - Combined with `PAPER_b7828_item3_v_5_body_skin_test_drift.md` (`8ca61395c3`, showing `tests/world.body.skin.test.ts` only compares two static B1332 arrays), NO browser test in `tests/` checks live renders of Vince's, Sal's, or Donnie's hands — which is why `vince_R_hand` drifted `+20.5/+22.6`, `donnie_L_hand` drifted `+28.8/+42.2`, and `sal_R_hand` burned to `24.0%/24.4%` undetected.
2. **No burnt-pixel guard in `tests/world.hand.fan-skin.browser.test.ts:195-237`**:
   - Line 201 computes `lum = 0.2126 * R + 0.7152 * G + 0.0722 * B` on 8-bit sRGB pixels without checking `max(R, G, B) == 255` burnt share, so clipped `R = 255` pixels on `You`'s hands would pass silently. Under B3027 (1), no line of `tests/world.hand.fan-skin.browser.test.ts` is edited.
