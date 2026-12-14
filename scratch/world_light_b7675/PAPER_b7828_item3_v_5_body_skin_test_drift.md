# B7828 Item 3(v) Paper 5 (FOUND, NOT MENDED): Hardcoded MEASURED Table in tests/world.body.skin.test.ts Drifted 10-43 RGB From Live origin/main Renders

Date: 2026-12-14 (~12:16 PM MST)
Order: B7828 Item 3(v) — "then the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper. This line does not run out: after each paper take the next, until a ruling says otherwise."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7828_item3_v_5_body_skin_test_drift.md`; no start, no removal, no home repo file changed)
Source files read (`MEASURED`):
- `tests/world.body.skin.test.ts:13-43, 105-114`
- Kept film stills `/dev/shm/b7811_film_out/{v1_film_base.png, v1_film_scratch.png}` and kept rough stills `/dev/shm/b7783_out/v1_rough_base.png`, `/dev/shm/b7794_out/v1_rough_lift_after.png`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Against `V1_BOXES` (`tests/world.body.skin.test.ts:13-21`), at least `4` of the `7` boxes on current `origin/main` exceed the test's `10/255` tolerance on BOTH film and rough (`vince_R_hand`, `donnie_R_hand`, `donnie_L_hand`, `donnie_neck`).
  - Outcome: **STOOD** (`MEASURED`: all `4` exceed `10/255` on BOTH film and rough).
- **Forecast 2**: On `scratch`, `donnie_neck` returns within `<= 10/255` on film (`max|d| = 9.8`), while `vince_R_hand` and `donnie_L_hand` remain `> 10/255` and `sal_R_hand` is `BURNT`.
  - Outcome: **STOOD** (`MEASURED`).
- **Forecast 3**: `vince_L_hand` and `sal_L_hand` are the ONLY two unburnt boxes within `<= 10/255` of `V1_BOXES` on BOTH film and rough on `origin/main`.
  - Outcome: **STOOD** (`MEASURED`).

---

## 2. Current Live Renders vs `tests/world.body.skin.test.ts` `V1_BOXES` (`MEASURED`)

Burnt rule (B7828 Item 2): `max(R, G, B) == 255`; `> 5%` = `BURNT`.

| Box (Clean Coords) | `V1_BOXES` Target | Film Base `max\|d\|` (Burnt) | Film Base Status | Film Scratch `max\|d\|` (Burnt) | Rough Base `max\|d\|` (Burnt) | Rough Base Status | Rough Scratch `max\|d\|` (Burnt) |
|---|---|---:|---|---:|---:|---|---:|
| `vince_R_hand` `[312, 518, 355, 545]` | `190.6, 115.7, 92.1` | `20.5` (`0.0%`) | **FAIL > 10** | `20.5` (`0.0%`) | `22.6` (`0.0%`) | **FAIL > 10** | `22.6` (`0.0%`) |
| `vince_L_hand` `[350, 410, 410, 445]` | `217.2, 139.0, 107.4` | `8.2` (`0.0%`) | PASS <= 10 | `8.2` (`0.0%`) | `5.7` (`0.0%`) | PASS <= 10 | `5.7` (`0.0%`) |
| `sal_R_hand` `[548, 378, 595, 395]` | `236.4, 162.6, 127.6` | `9.1` (`24.0%`) | **BURNT** | `9.1` (`24.0%`) | `4.8` (`24.4%`) | **BURNT** | `4.8` (`24.4%`) |
| `sal_L_hand` `[695, 355, 740, 375]` | `199.8, 123.9, 110.6` | `5.8` (`0.0%`) | PASS <= 10 | `5.8` (`0.0%`) | `8.2` (`0.0%`) | PASS <= 10 | `8.2` (`0.0%`) |
| `donnie_R_hand` `[905, 435, 955, 465]` | `152.0, 97.4, 78.1` | `10.4` (`0.0%`) | **FAIL > 10** | `10.4` (`0.0%`) | `16.3` (`4.7%`) | **FAIL > 10** | `16.3` (`4.7%`) |
| `donnie_L_hand` `[940, 480, 1015, 530]` | `185.0, 115.1, 91.9` | `28.8` (`0.0%`) | **FAIL > 10** | `14.5` (`0.0%`) | `42.2` (`0.0%`) | **FAIL > 10** | `27.8` (`0.0%`) |
| `donnie_neck` `[1090, 315, 1126, 328]` | `135.1, 74.2, 45.0` | `40.7` (`0.0%`) | **FAIL > 10** | `9.8` (`0.0%`) PASS | `42.6` (`0.0%`) | **FAIL > 10** | `11.1` (`0.0%`) |

---

## 3. Root Cause and Implications (`MEASURED` by code read)

- `tests/world.body.skin.test.ts:105-114` only loops over two hardcoded B1332 constant tables (`V1_BOXES` at lines 13–21 and `MEASURED` at lines 24–43). It does not read any live render or `film-lab-record.json` artifact, so subsequent lighting/shader changes since B1332 moved `4` of the `7` boxes (`10.4–42.6` RGB off `V1_BOXES`) without the test ever failing, and left `sal_R_hand` (`24.0%`/`24.4%` `BURNT`) unflagged.
- Note: Under B3027 (1) ("No line goes out of a test again without my word"), no edit to `tests/world.body.skin.test.ts` is made or proposed without explicit ruling.
