# B7831 Item 2(iii): Least Change in Words for tests/world.body.skin.test.ts to Read a Live Picture

Date: 2026-12-14 (~12:27 PM MST)
Order: B7831 Item 2(iii) — "for the test of your paper 5: the least change in words that would make it read a live picture, and what its seven rows would give today on film and on rough, by your numbers."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iii.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `tests/world.body.skin.test.ts`, `tests/world.hand.fan-skin.browser.test.ts:1-35`, `vite.config.ts:110-126, 320-360`, and our measured box tables from `PAPER_b7828_item3_iii.md` (`6ffacacce7`), `PAPER_b7828_item3_iv.md` (`9f9dc62247`), and `PAPER_b7828_item3_v_5_body_skin_test_drift.md` (`8ca61395c3`).

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Live-picture tests use a Vite + Playwright `chromium` harness registered in `BROWSER_TESTS` of `vite.config.ts` (`fileParallelism: false, maxWorkers: 1`), so the least change in words (honoring B3027 (1)) is adding a companion `tests/world.body.skin.browser.test.ts` listed in `BROWSER_TESTS` (or, only if explicitly ruled under B3027 (1), replacing lines 23–43 & 105–114 of `tests/world.body.skin.test.ts` and moving it into `BROWSER_TESTS`).
  - Outcome: **STOOD** (`MEASURED` by code read of `vite.config.ts:118, 349-358` and `tests/world.hand.fan-skin.browser.test.ts:1-35`).
- **Forecast 2**: On today's `origin/main` renders, the 7 rows give **5 RED / 2 GREEN on BOTH film and rough** (`vince_R_hand`, `donnie_R_hand`, `donnie_L_hand`, `donnie_neck` fail `<= 10/255`; `sal_R_hand` fails `> 5%` `BURNT`; only `vince_L_hand` and `sal_L_hand` pass).
  - Outcome: **STOOD** (`MEASURED`).

---

## 2. Least Change in Words (NOT TYPED)

Under B3027 (1) ("No line goes out of a test again without my word"), the least change that removes zero existing test lines is:
1. Keep `tests/world.body.skin.test.ts` untouched in the `unit` project (preserving its fast shader-injection check).
2. Add one companion file `tests/world.body.skin.browser.test.ts` and add its path to `BROWSER_TESTS` in `vite.config.ts` (line `118`, so it runs sequentially under `--project browser` with `maxWorkers: 1`).
3. Inside `tests/world.body.skin.browser.test.ts`, reuse the Vite + Playwright `chromium` spawn pattern from `tests/world.hand.fan-skin.browser.test.ts`, open a fresh page per tier (B5314) for `room.v1` (`hand.before-draw`, seed `1987`, tick `33`) on `rough` and `film` at `1280x720`, decode each PNG/canvas buffer, compute each of the 7 clean boxes' mean RGB and burnt share (`max(R, G, B) == 255`), and assert both `burntShare <= 0.05` (B7828 Item 2) and `Math.abs(got[c] - V1_BOXES[name][c]) <= 10` for `c = 0, 1, 2`.
*(Alternative only if the lead explicitly lifts B3027 (1) for this file: replace `MEASURED` at `tests/world.body.skin.test.ts:23-43` and the loop at `105-114` with the same Playwright reader and add `"tests/world.body.skin.test.ts"` to `BROWSER_TESTS` in `vite.config.ts:118`.)*

---

## 3. What All 7 Rows Would Give Today on Film and Rough (`MEASURED` from kept stills)

Targets: `V1_BOXES` (`tests/world.body.skin.test.ts:13-21`), tolerance `<= 10.0` per channel, burnt limit `<= 5.0%` (B7828 Item 2).

| Row | Clean Box `[x0,y0,x1,y1]` | `V1_BOXES` Target | Today `origin/main` Film (`max\|d\|`, Burnt) | Film Verdict | Today `origin/main` Rough (`max\|d\|`, Burnt) | Rough Verdict | Scratch Film / Rough Note |
|---|---|---|---|---|---|---|---|
| `vince_R_hand` | `[312, 518, 355, 545]` | `190.6, 115.7, 92.1` | `211.1, 130.2, 101.9` (`20.5`, `0.0%`) | **RED** (`> 10`) | `210.2, 138.3, 111.5` (`22.6`, `0.0%`) | **RED** (`> 10`) | unchanged (RED / RED) |
| `vince_L_hand` | `[350, 410, 410, 445]` | `217.2, 139.0, 107.4` | `211.1, 130.8, 106.3` (`8.2`, `0.0%`) | **GREEN** | `213.3, 138.3, 113.1` (`5.7`, `0.0%`) | **GREEN** | unchanged (GREEN / GREEN) |
| `sal_R_hand` | `[548, 378, 595, 395]` | `236.4, 162.6, 127.6` | `235.3, 153.5, 122.0` (`9.1`, `24.0%`) | **RED (BURNT)** | `241.2, 158.2, 123.3` (`4.8`, `24.4%`) | **RED (BURNT)** | unchanged (RED / RED) |
| `sal_L_hand` | `[695, 355, 740, 375]` | `199.8, 123.9, 110.6` | `199.2, 118.1, 107.5` (`5.8`, `0.0%`) | **GREEN** | `198.6, 115.6, 105.4` (`8.2`, `0.0%`) | **GREEN** | unchanged (GREEN / GREEN) |
| `donnie_R_hand` | `[905, 435, 955, 465]` | `152.0, 97.4, 78.1` | `161.2, 107.8, 78.7` (`10.4`, `0.0%`) | **RED** (`> 10`) | `160.2, 113.7, 91.2` (`16.3`, `4.7%`) | **RED** (`> 10`) | unchanged (RED / RED) |
| `donnie_L_hand` | `[940, 480, 1015, 530]` | `185.0, 115.1, 91.9` | `213.8, 117.5, 87.8` (`28.8`, `0.0%`) | **RED** (`> 10`) | `227.2, 129.1, 99.5` (`42.2`, `0.0%`) | **RED** (`> 10`) | scratch `14.5` / `27.8` (RED / RED) |
| `donnie_neck` | `[1090, 315, 1126, 328]` | `135.1, 74.2, 45.0` | `175.3, 114.9, 85.5` (`40.7`, `0.0%`) | **RED** (`> 10`) | `177.7, 114.9, 84.8` (`42.6`, `0.0%`) | **RED** (`> 10`) | scratch `9.8` GREEN / `11.1` RED |

Summary: Today on `origin/main`, a live-picture version of this test gives **2 GREEN, 5 RED on film** and **2 GREEN, 5 RED on rough** (without the burnt check, `sal_R_hand` would falsely show GREEN despite `24.0%`/`24.4%` `BURNT`, giving 3 GREEN / 4 RED).
