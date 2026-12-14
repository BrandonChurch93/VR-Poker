# B7831 Item 2(iv) Paper 6 (FOUND, NOT MENDED / Test Guard): How Three Donnie Head Browser Tests Constrain B7831 Item 2(ii)'s Mid-Face Knee

Date: 2026-12-14 (~12:33 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_6_donnie_head_tests_guard.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `tests/world.head.forehead-collateral.browser.test.ts`, `tests/world.donnie.forehead-r240.browser.test.ts`, `tests/world.donnie.laugh-lip-r255.browser.test.ts`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `tests/world.head.forehead-collateral.browser.test.ts` checks outside-forehead collateral for `DONNIE_FOREHEAD_KNEE` and could trip if `DONNIE_FOREHEAD_KNEE` itself were lowered into the cheek.
  - Outcome: **STOOD** (`MEASURED`: lines 1–2, 70, 175, 182 disable the marked forehead-edit block and assert `diffOutside === 0` for `max(|dR|,|dG|,|dB|) > 8` at `y >= 220` — proving `DONNIE_FOREHEAD_KNEE.yLo/yHi` must NOT be lowered, and a separate mid-face knee block as designed in `PAPER_b7831_item2_ii.md` `a1c1bd4c02` is required to keep it GREEN).
- **Forecast 2**: `tests/world.donnie.forehead-r240.browser.test.ts` and `tests/world.donnie.laugh-lip-r255.browser.test.ts` stay GREEN under B7831 Item 2(ii)'s mid-face knee (`knee = 0.60, slope = 2.00`).
  - Outcome: **STOOD** (`MEASURED` by code read):
    - `world.donnie.forehead-r240.browser.test.ts:219-221` asserts `fhR240Pct <= 2.0%`, `mfOverFh >= 0.80`, and `ckOverFh >= 0.65` (median luminance ratios). Because `knee = 0.60, slope = 2.00` shifts the median unburnt mid-face pixel (`peak = 0.6300`) by only `0.997x` (`-0.3%`, `< 0.5` RGB), `mfOverFh` and `ckOverFh` stay intact (whereas a lower knee like `0.40` would push down median cheek/mid-face luma).
    - `world.donnie.laugh-lip-r255.browser.test.ts:164` asserts `at255 === 0` on Donnie's lower lip (`vHeadRestPos.y < -0.064`), which is `0.0` RGB touched by the mid-face knee.

---

## 2. Summary of Constraints on B7831 Item 2(ii) (`MEASURED` by code read)

| Browser Test of Record | What It Asserts | Verdict Under `PAPER_b7831_item2_ii` (Separate Knee `0.60, 2.00`) | Verdict If `DONNIE_FOREHEAD_KNEE.yLo` Were Lowered Instead |
|---|---|---|---|
| `tests/world.head.forehead-collateral.browser.test.ts` | `0` px with `max \|d\| > 8` at `y >= 220` when forehead-edit block is disabled | **GREEN** (forehead block untouched) | **RED** (cheek/nose `y >= 220` moves `> 8` RGB) |
| `tests/world.donnie.forehead-r240.browser.test.ts` | `fhR240Pct <= 2.0%`, `mfOverFh >= 0.80`, `ckOverFh >= 0.65` | **GREEN** (median mid-face shifts `0.997x`, `< 0.5` RGB) | **AT RISK** if `knee = 0.40` pulls median mid-face down |
| `tests/world.donnie.laugh-lip-r255.browser.test.ts` | `at255 === 0` on lower lip at laugh hold | **GREEN** (`0.0` RGB change below `y = -0.074`) | **GREEN** |

Note: Also corrects our note in `PAPER_b7831_item2_ii.md` (`a1c1bd4c02`) that "`0` tests reference `DONNIE_FOREHEAD_KNEE`": while `0` tests import the symbol `DONNIE_FOREHEAD_KNEE` by name, `tests/world.head.forehead-collateral.browser.test.ts` and `tests/world.donnie.forehead-r240.browser.test.ts` DO test the forehead knee live on the rendered page!
