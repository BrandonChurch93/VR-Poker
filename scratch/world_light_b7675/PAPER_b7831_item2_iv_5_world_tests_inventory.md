# B7831 Item 2(iv) Paper 5 (FOUND, NOT MENDED): 42-File Inventory of tests/world.*.test.ts — Static-RGB Gaps and Missing Burn Guards

Date: 2026-12-14 (~12:32 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_5_world_tests_inventory.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files scanned (`MEASURED`): all `42` `tests/world.*.test.ts` files.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Across all `tests/world.*.test.ts` files, zero check `R = 255` clipping / burnt share.
  - Outcome: **FELL** (`MEASURED`: `tests/world.donnie.laugh-lip-r255.browser.test.ts` explicitly guards `R = 255` on Donnie's laugh lip, and `tests/world.donnie.forehead-r240.browser.test.ts` guards `R <= 240` on Donnie's forehead — explaining why those two regions stay `0.0%` burnt while the unguarded mid-face gap and Sal's right hand burn to `R = 255`).
- **Forecast 2**: At least `2` other `tests/world.*.test.ts` files (besides `world.body.skin.test.ts`) compare static hardcoded RGB tables or guard Donnie's face.
  - Outcome: **STOOD** (`MEASURED`: `3` other `staticRGB = True` files — `world.hand.skin.test.ts`, `world.skin.grade.test.ts`, `world.vince.eyewhite.test.ts` — plus `3` Donnie/head browser tests: `world.donnie.forehead-r240.browser.test.ts`, `world.donnie.laugh-lip-r255.browser.test.ts`, `world.head.forehead-collateral.browser.test.ts`).

---

## 2. Inventory Findings (`MEASURED` across all 42 `tests/world.*.test.ts` files)

- **Total**: `42` files (`9` `*.browser.test.ts` Playwright tests + `33` non-`*.browser` files, of which several also open pages and sit in `BROWSER_TESTS` of `vite.config.ts`).
- **Static-RGB unit tests (`4` files)**:
  1. `tests/world.body.skin.test.ts` (audited in Paper 5 `8ca61395c3` & B7831 Item 2(iii) `ea64553862`: 5 of 7 boxes RED today on live film & rough).
  2. `tests/world.hand.skin.test.ts` (static RGB table — queued for audit).
  3. `tests/world.skin.grade.test.ts` (static RGB table — queued for audit).
  4. `tests/world.vince.eyewhite.test.ts` (listed in `BROWSER_TESTS`, also contains static RGB literals).
- **Live burn / highlight-ceiling browser tests (`2` files, BOTH on Donnie's head)**:
  - `tests/world.donnie.forehead-r240.browser.test.ts` (covers forehead only).
  - `tests/world.donnie.laugh-lip-r255.browser.test.ts` (covers lower lip only).
  - **Gap (`FOUND, NOT MENDED`)**: ZERO live browser tests guard `R = 255` burn on Donnie's mid-face (`vHeadRestPos.y in [-0.064, +0.022]`) or on ANY of the six opponent hands (leaving `sal_R_hand` at `24.0%/24.4%` `BURNT` and Donnie's front cheek at `13.2%/15.1%` `BURNT`).
- **Live collateral guard on Donnie's head**: `tests/world.head.forehead-collateral.browser.test.ts` (queued as next paper to verify whether B7831 Item 2(ii)'s mid-face knee would trip or pass it).
- **B3478 `film-lab-record.json` reader**: `tests/world.hand.skin.seat.test.ts` (`1` file of `42`).
