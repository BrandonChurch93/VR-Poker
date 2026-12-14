# B7831 Item 2(iv) Paper 17 (Guard Audit): `tests/world.donnie.eyewhite.test.ts` and `tests/scene.sal.eyewhite-film.browser.test.ts`

Date: 2026-12-14 (~12:47 PM MST)
Order: B7831 Item 2(iv) + B7834 (batched into 12:55 PM roll-up)
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_17_eyewhite_guards.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `tests/world.donnie.eyewhite.test.ts`, `tests/scene.sal.eyewhite-film.browser.test.ts`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `tests/world.donnie.eyewhite.test.ts` reads only `donnie_clay_eye` (not `donnie_clay_face`) and stays GREEN under B7831 Item 2(ii)'s mid-face knee.
  - Outcome: **FELL on scope / STOOD on GREEN** (`MEASURED`: line 68 asserts `eye whites lum >= lower lid skin`, so it DOES read `donnie_clay_face` lower-lid skin — and because our mid-face knee only lowers `donnie_clay_face` highlights while leaving `donnie_clay_eye` unchanged, it strictly increases headroom and stays **GREEN**).
- **Forecast 2**: `tests/scene.sal.eyewhite-film.browser.test.ts` checks only Sal's `clay_eye` sclera with `0.0` overlap with `sal_clay_skin` hands, staying GREEN.
  - Outcome: **STOOD** (`MEASURED`: lines 184–190 assert Sal's `clay_eye` `lum 175..205`, `lumP99 <= 215`, `sat <= 0.14`, `specOver235 <= 30`, `lampOutMax <= 35`).
