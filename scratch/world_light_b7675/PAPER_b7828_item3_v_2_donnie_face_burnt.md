# B7828 Item 3(v) Paper 2 (FOUND, NOT MENDED): Donnie Mid-Face R=255 Burn Cluster Between Forehead and Lip Knees

Date: 2026-12-14 (~12:12 PM MST)
Order: B7828 Item 3(v) — "then the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper. This line does not run out: after each paper take the next, until a ruling says otherwise."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7828_item3_v_2_donnie_face_burnt.md`; no start, no removal, no home repo file changed)
Source paper: `PAPER_b7828_item3_v_1_sal_R_hand_burnt.md` (`cd7e8ac599`), which uncovered `270` burnt skin pixels on film (`328` on rough) inside Donnie's face `[1044, 221, 1129, 251]`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: On kept film still `v1_film_base.png`, the `270` burnt skin pixels inside `[1044, 221, 1129, 251]` sit on Donnie's front cheek, nose bridge, and lower brow (NOT upper forehead or chin).
  - Outcome: **STOOD** (`MEASURED`: `forehead_upper [1040, 195, 1130, 220]` has `0/2250` = `0.0%` burnt; `donnie_chin [1060, 290, 1085, 308]` has `0/450` = `0.0%` burnt; all `270` burnt pixels sit in `brow_bridge [1040, 220, 1130, 238]` (`86` px, `5.3%`) and `cheek_nose [1040, 238, 1130, 265]` (`184` px, `7.6%`), concentrated `239/270` in the table-facing `left_subpatch [1044, 221, 1085, 265]` at `13.2%` `BURNT`).
- **Forecast 2**: In `src/world/lights.ts`, `donnieForeheadKneeSnippet` only caps Donnie's upper forehead, leaving the cheek and nose bridge uncapped.
  - Outcome: **STOOD** (`MEASURED` by code read): `DONNIE_FOREHEAD_KNEE` (`lights.ts:114-119`) gates on `vHeadRestPos.y in [0.022, 0.038]` and `donnieLipKneeSnippet` (`lights.ts:1422-1425`) gates on `vHeadRestPos.y in [-0.155, -0.064]`, leaving the entire mid-face band `vHeadRestPos.y in [-0.064, +0.022]` completely uncapped.
- **Forecast 3**: On kept rough still `v1_rough_base.png`, the `328` burnt pixels cover the same cheek/nose highlight plus a slightly lower tail down to `y = 262`.
  - Outcome: **STOOD** (`MEASURED`: `97` px in `brow_bridge` = `6.0%` `BURNT`, `231` px in `cheek_nose` = `9.5%` `BURNT`, `273/1804` = `15.1%` `BURNT` in `left_subpatch [1044, 221, 1085, 265]`, bbox `[1044, 221, 1130, 262]`).

---

## 2. Measured Burnt-Pixel Distribution on Kept Film and Rough Stills (`MEASURED`)

Burnt rule (B7828 Item 2): `max(R, G, B) == 255`; `> 5%` = `BURNT`.

| Sub-region | Box `[x0,y0,x1,y1]` | Film Burnt | Film Status | Film Mean RGB | Rough Burnt | Rough Status | Rough Mean RGB |
|---|---|---:|---|---|---:|---|---|
| `forehead_upper` | `[1040, 195, 1130, 220]` | `0/2250 (0.0%)` | OK | `166.5, 103.7, 77.4` | `0/2250 (0.0%)` | OK | `168.1, 104.3, 77.7` |
| `brow_bridge` | `[1040, 220, 1130, 238]` | `86/1620 (5.3%)` | **BURNT** | `210.5, 144.3, 113.3` | `97/1620 (6.0%)` | **BURNT** | `212.8, 148.4, 117.8` |
| `cheek_nose` | `[1040, 238, 1130, 265]` | `184/2430 (7.6%)` | **BURNT** | `204.5, 123.2, 95.7` | `231/2430 (9.5%)` | **BURNT** | `205.5, 125.6, 98.4` |
| `tight_cluster` | `[1044, 221, 1129, 251]` | `270/2550 (10.6%)` | **BURNT** | `219.8, 146.2, 116.0` | `305/2550 (12.0%)` | **BURNT** | `221.6, 149.7, 119.9` |
| `left_subpatch` (front cheek/nose) | `[1044, 221, 1085, 265]` | `239/1804 (13.2%)` | **BURNT** | `205.1, 137.1, 109.3` | `273/1804 (15.1%)` | **BURNT** | `207.5, 142.0, 114.7` |
| `right_subpatch` | `[1085, 221, 1130, 265]` | `31/1980 (1.6%)` | OK | `214.6, 129.3, 99.3` | `55/1980 (2.8%)` | OK | `215.7, 131.1, 101.4` |
| `donnie_chin` (from Item 3(iii)/(iv)) | `[1060, 290, 1085, 308]` | `0/450 (0.0%)` | OK | `231.5, 168.3, 133.1` | `0/450 (0.0%)` | OK | `232.1, 169.2, 134.1` |

Note: This means any front-cheek box read on Donnie's table-facing cheek inside `[1044, 221, 1085, 265]` sits in a `13.2%` (film) / `15.1%` (rough) `BURNT` zone whose RGB read holds nothing under B7828 Item 2 until unburnt!

---

## 3. Root Cause in Code (`MEASURED` by file read)

In `src/world/lights.ts`:
- `DONNIE_FOREHEAD_KNEE` (`lights.ts:114-119`, `donnieForeheadKneeSnippet` at `1417-1421`): soft highlight knee `knee: 0.40, slope: 1.5`, strictly gated above `vHeadRestPos.y in [0.022, 0.038]` (`forehead_upper` -> `0.0%` burnt).
- `donnieLipKneeSnippet` (`lights.ts:1422-1425`): soft highlight knee `knee: 0.550, slope: 2.200`, strictly gated on `vHeadRestPos.y in [-0.155, -0.064]` (`donnie_chin` -> `0.0%` burnt).
- **Uncapped mid-face gap**: `vHeadRestPos.y in [-0.064, +0.022]` — Donnie's brow bridge, nose bridge, and front cheek — sits between those two knees with NO highlight compression, so `man-top-donnie` + `man-fill-donnie` + `lamp` clip `R = 255` on `270` film pixels (`328` rough pixels).

---

## 4. Least Change (IN WORDS, NOT TYPED) and Test Impact

Two candidate least changes (both in words, NOT TYPED):
1. **Highlight-only option (`src/world/lights.ts:115-116`)**: Lower `DONNIE_FOREHEAD_KNEE.yLo` and `yHi` (or add a gentle mid-face knee across `vHeadRestPos.y in [-0.064, 0.022]` with `knee` set just below `R = 255` clipping), compressing ONLY the `270`/`328` burnt highlight pixels while leaving unburnt midtones, `donnie_chin`, `donnie_jaw`, and `donnie_neck` untouched.
2. **Rig-level option (`config/look.json`, from `PAPER_b7825_item2_ii.md` `23fd600644`)**: Scale `man-fill-donnie` and/or `man-top-donnie` for `0.938x` front cheek (`fill` alone `1.414`, `top` alone `5.246`, equal scale `0.9051x`). This lowers the whole front cheek (both burnt and unburnt pixels) and also darkens `donnie_chin`/`donnie_jaw`.

Tests of record (`MEASURED` by `rg` across `tests/`):
- `0` tests in `tests/` reference `DONNIE_FOREHEAD_KNEE`, `donnieForeheadKnee`, `dfhk`, or `donnieLipKnee`.
- Touching `src/world/lights.ts` triggers the B3478 `pipeline/look/film-lab-record.json` hash guard (`world.sal.bodymask.test.ts` turns red unless `node tools/record-film-lab.mjs` is rebuilt in the same commit, and `world.hand.skin.seat.test.ts` must run).
