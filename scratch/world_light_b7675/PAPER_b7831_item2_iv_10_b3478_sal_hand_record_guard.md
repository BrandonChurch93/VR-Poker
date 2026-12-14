# B7831 Item 2(iv) Paper 10 (Self-Correction & B3478 Guard Audit): `tests/world.sal.bodymask.test.ts` DOES Sample Sal's Hands Live Against `film-lab-record.json`

Date: 2026-12-14 (~12:38 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_10_b3478_sal_hand_record_guard.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `tests/world.sal.bodymask.test.ts`, `tests/world.sal.bodymask.helpers.ts`, `tests/world.hand.skin.seat.test.ts`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `tests/world.sal.bodymask.test.ts` checks Sal's body skin mask without pinning `capStart`/`capKnee` and stays GREEN under `sal.capStart=0.30, capKnee=0.20`.
  - Outcome: **PARTIAL / MISSED LIVE HAND CHECK** (`MEASURED`: it does NOT pin `capStart`/`capKnee` by name, **but** its `LAB_ROW` in `tests/world.sal.bodymask.helpers.ts:43-44, 153-160` **DOES** sample Sal's `handL` `[556,362,590,380]` and `handR` `[716,376,740,394]` live on `hand.ante` seed 42 `eyes` view (`rough` tier) and asserts `<= 1.0` CIELAB shift from `pipeline/look/film-lab-record.json`'s `roughHands`!).
- **Forecast 2**: `tests/world.hand.skin.seat.test.ts` reads `pipeline/look/film-lab-record.json` (requiring `node tools/record-film-lab.mjs` per B3478) and checks player hand skin & cuffs from the seat, staying GREEN once rebuilt.
  - Outcome: **STOOD** (`MEASURED`: `tests/world.hand.skin.seat.test.ts:16, 261-301` checks player `right_hand` skin and `cuffs` denim vs H5 and `film-lab-record.json`).

---

## 2. Self-Corrections to Earlier Papers (`MEASURED`)

1. **Correction to B7831 Item 2(i) (`3fa460e7d9`) — "which rows of record read them"**:
   - `tests/world.sal.bodymask.test.ts` (`LAB_ROW` via `tests/world.sal.bodymask.helpers.ts:43-44, 153-160`) **reads Sal's `handL` and `handR` live** on `hand.ante` seed 42 `eyes` view (`rough` tier), checking `handLShift <= 1.0` and `handRShift <= 1.0` CIELAB against `pipeline/look/film-lab-record.json`'s `roughHands`.
   - Because any `src/world/lights.ts` commit must rebuild `pipeline/look/film-lab-record.json` via `node tools/record-film-lab.mjs` in the same commit (B3478), `roughHands` is re-recorded alongside `sal.capStart=0.30, capKnee=0.20`, so `LAB_ROW` stays **GREEN** once `record-film-lab.mjs` is run — and `GRADE_ROW` (`world.sal.bodymask.helpers.ts:175-308`, checking collar/tie/vest/jacket `<= 1.0` CIELAB and face `> 1.0` CIELAB) stays **GREEN**.
2. **Correction to B7831 Item 2(iv) Paper 2 (`fe8a5537f4`)**:
   - We wrote "0 live browser tests cover any of the 6 opponent hands."
   - **Corrected**: `1` live browser test (`tests/world.sal.bodymask.test.ts` `LAB_ROW`) samples Sal's `handL` and `handR` on `rough` (`hand.ante` seed 42) for CIELAB stability against `film-lab-record.json`, with **0 burnt-pixel (`max == 255`) check**, and **0** live browser tests cover Vince's or Donnie's hands or any opponent hand on `film`!
