# B7828 Item 3(v) Paper 1 (FOUND, NOT MENDED): Sal Right Hand R=255 Burn on Film and Rough

Date: 2026-12-14 (~12:10 PM MST)
Order: B7828 Item 3(v) — "then the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper. This line does not run out: after each paper take the next, until a ruling says otherwise."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7828_item3_v_1_sal_R_hand_burnt.md`; no start, no removal, no home repo file changed)
Source papers: `PAPER_b7828_item3_iii.md` (`6ffacacce7`) and `PAPER_b7828_item3_iv.md` (`9f9dc62247`), which found `sal_R_hand [548, 378, 595, 395]` is `24.0%` `BURNT` on film and `24.4%` `BURNT` on rough.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: On kept film still `v1_film_base.png`, the `R = 255` burnt patch on Sal's right hand extends beyond `[548, 378, 595, 395]` across the top/back of the hand (`>= 200` burnt skin pixels), while `sal_L_hand` has `0` burnt pixels (`0.0%`).
  - Outcome: **STOOD** (`MEASURED`: `395` burnt skin pixels on film across `[550, 382, 603, 403]`, `411` on rough across `[550, 383, 604, 404]`; `sal_L_hand` has `0/900` = `0.0%` burnt on both tiers).
- **Forecast 2**: The primary driver is the overhead table `lamp` + `sal` `bsGrade` red gain (`1.58x`) + `menHandLight`.
  - Outcome: **PARTIALLY FELL / REFINED** (`MEASURED` by code read): `sal_clay_skin` is NOT in `MEN_HAND_SPECS` (no `menHandLight`); instead, the decisive missing guard is `MEN_BODY_SKIN_GRADE.sal` having `capStart: 0, capKnee: 0` (`src/world/lights.ts:200-201`), making Sal the ONLY man with NO upward-facing hand highlight knee (`capSnippet` at `lights.ts:1653-1656`), combined with `grade: [1.58, 2.26, 2.50]` and the overhead table `lamp` (`liveAngleDegrees: 38`).
- **Forecast 3**: On `v1_film_base.png`, `sal_R_hand` is the only `> 5%` `BURNT` hand skin region across all three men.
  - Outcome: **STOOD** (`MEASURED`: all other 5 hand boxes are `0.0%` burnt on film; on faces, `sal_face_broad` and `vince_face_broad` are `0.0%` burnt, while `donnie_face_broad [1030, 175, 1165, 305]` has `270` burnt skin pixels = `1.5%` on film and `328` = `1.9%` on rough inside `[1044, 221, 1129, 251]`).

---

## 2. Measured Burnt-Pixel Audit on Kept Film and Rough Stills (`MEASURED`)

Burnt rule (B7828 Item 2): `max(R, G, B) == 255`; `> 5%` = `BURNT`.

| Region | Box `[x0,y0,x1,y1]` | Film Burnt | Film Mean Burnt RGB | Film Burnt Bbox | Rough Burnt | Rough Mean Burnt RGB |
|---|---|---:|---|---|---:|---|
| `sal_R_hand` (clean box) | `[548, 378, 595, 395]` | `192/799 (24.0%)` **BURNT** | `255.0, 183.5, 154.7` | `[550, 382, 595, 395]` | `195/799 (24.4%)` **BURNT** | `255.0, 181.3, 151.4` |
| `sal_R_hand` (broad) | `[520, 360, 620, 415]` | `395/5500 (7.2%)` **BURNT** | `255.0, 183.5, 154.6` | `[550, 382, 603, 403]` | `411/5500 (7.5%)` **BURNT** | `255.0, 181.0, 151.1` |
| `sal_L_hand` (clean box) | `[695, 355, 740, 375]` | `0/900 (0.0%)` OK | max `219, 128, 119` | none | `0/900 (0.0%)` OK | max `220, 129, 115` |
| `sal_face_broad` | `[590, 175, 690, 290]` | `0/11500 (0.0%)` OK | max `252, 191, 188` | none | `0/11500 (0.0%)` OK | max `254, 189, 159` |
| `vince_face_broad` | `[165, 195, 295, 330]` | `0/17550 (0.0%)` OK | max `246, 219, 207` | none | `0/17550 (0.0%)` OK | max `242, 213, 200` |
| `donnie_face_broad` | `[1030, 175, 1165, 305]` | `270/17550 (1.5%)` OK* | `255.0, 203.3, 178.8` | `[1044, 221, 1129, 251]` | `328/17550 (1.9%)` OK* | `255.0, 204.0, 179.5` |

*Note: `donnie_face_broad` is `1.5%` across the whole `135x130` face box, but the `270` burnt pixels cluster tightly in Donnie's cheek/forehead highlight `[1044, 221, 1129, 251]` (`85x30` = `2,550` px -> `10.6%` local `BURNT` on film; logged as next `FOUND, NOT MENDED` candidate).*

Linear luminance on kept film still (`MEASURED`, Rec.709 `Y` after sRGB-to-linear decode):
- `sal_R_hand [548, 378, 595, 395]`: `Y_mean = 0.439`, `Y_p95 = 0.593`, `Y_max = 0.602`; burnt pixels sit in `Y in [0.548, 0.602]`, while unburnt pixels top out at `Y = 0.550`.
- `sal_L_hand [695, 355, 740, 375]`: `Y_mean = 0.263`, `Y_p95 = 0.289`, `Y_max = 0.313` (`0.0%` burnt).

---

## 3. Root Cause in Code (`MEASURED` by file read)

In `src/world/lights.ts:193-224` (`MEN_BODY_SKIN_GRADE`):
- `vince`: `grade: [0.71, 0.79, 1.05]`, `capStart: 0.120`, `capKnee: 0.055` (asymptotic linear ceiling `0.175` on upward-facing hand skin).
- `donnie`: `grade: [0.65, 0.72, 0.76]`, `capStart: 0.04`, `capKnee: 0.068` (asymptotic linear ceiling `0.108` on Donnie's right hand).
- **`sal`**: `grade: [1.58, 2.26, 2.50]`, **`capStart: 0`, `capKnee: 0`**.

In `src/world/lights.ts:1651-1656`:
- `upExpr` for non-Donnie men is `float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;`
- `capSnippet` is emitted ONLY when `spec.capKnee > 0`.
- Because `sal.capKnee === 0`, `sal_clay_skin` gets **zero highlight compression** on upward-facing hand skin near the felt (`bsUp`), even though Sal's right hand sits flat under the overhead `lamp` (`config/look.json` `lightGroups.lamp`, `liveAngleDegrees: 38`, `liveScale: 0.43`) with a `1.58x` red `bsGrade` multiplier.

---

## 4. Least Change (IN WORDS, NOT TYPED) and Test Impact

- **File and lines**: `src/world/lights.ts:200-201` (`MEN_BODY_SKIN_GRADE.sal.capStart` and `MEN_BODY_SKIN_GRADE.sal.capKnee`).
- **What it does (in words, NOT TYPED)**: Give `MEN_BODY_SKIN_GRADE.sal` nonzero `capStart` and `capKnee` values (exact tuning left to a measured draw, with `capStart` set above `sal_L_hand`'s linear reflectance band so `sal_L_hand` stays untouched while `bsUp`-weighted `sal_R_hand` compresses below `R = 255` before tone mapping). No new shader code is needed because `lights.ts:1653-1656` already compiles `capSnippet` whenever `spec.capKnee > 0`, and `bsUp` (`lights.ts:1651`) already isolates upward-facing hand skin near the felt (`bsNearFelt = smoothstep(1.02, 0.94, vBodySkinWorldPos.y)`), leaving Sal's face (`clay_head.004`, not in `MEN_BODY_SKIN_MATS`) and jacket untouched.
- **Tests of record that read these lines (`MEASURED` by code read)**:
  - `tests/world.body.skin.test.ts`: imports `MEN_BODY_SKIN_GRADE` and checks keys `["sal", "vince", "donnie"]`, `bsSkinMask`, and `menBodySkinV3` — stays **GREEN** on the unit test (its `MEASURED` object at lines 24–43 is a static hardcoded table, not a live render).
  - `tests/world.sal.bodymask.test.ts`: checks `sal_clay_skin` rough vs film vertex-color mask — stays **GREEN** on the unit test, but touching `src/world/lights.ts` triggers the B3478 `pipeline/look/film-lab-record.json` hash guard unless `node tools/record-film-lab.mjs` is rebuilt in the same commit.
  - `tests/world.hand.skin.seat.test.ts`: required by B3478 whenever `src/world/lights.ts` changes.
