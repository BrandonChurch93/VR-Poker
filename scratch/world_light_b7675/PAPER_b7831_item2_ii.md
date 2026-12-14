# B7831 Item 2(ii): Soft Knee Across Donnie's Mid-Face Gap (vHeadRestPos.y -0.064 to +0.022)

Date: 2026-12-14 (~12:25 PM MST)
Order: B7831 Item 2(ii) — "the soft knee across Donnie's mid face gap (vHeadRestPos.y -0.064 to +0.022): its form in words and its numbers; the burnt share after it in your four burnt boxes; how far the upper forehead and chin boxes move."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_ii.md`; no start, no build, no fetch, no removal, NOT TYPED)
Files read (`MEASURED`): `src/world/lights.ts:110-119, 1417-1425`, `src/core/headsetgrade.ts:40-49`, `config/look.json:3-4, grade`, and kept stills `/dev/shm/b7811_film_out/v1_film_base.png` + `/dev/shm/b7783_out/v1_rough_base.png`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `donnieForeheadKneeSnippet` and `donnieLipKneeSnippet` operate on `peak = max(tot.r, max(tot.g, tot.b))` with asymptote `knee + 1 / slope`; inverting ACES (`exposure = 1.0`) + `gain [1.13, 0.93, 0.93]` on Donnie's cheek highlight gives `peak_clip ~ 1.1-1.4`.
  - Outcome: **PARTIALLY REFINED / STOOD** (`MEASURED`: exact `peak_clip = 1.4514`, just above `1.4`).
- **Forecast 2**: A mid-face knee strictly gated on `vHeadRestPos.y` between `donnieLipKneeSnippet` (`-0.074..-0.064`) and `DONNIE_FOREHEAD_KNEE` (`+0.022..+0.038`) with `knee + 1 / slope < peak_clip` yields `0.0%` burnt wherever `mask = 1.0` and `0.0` RGB shift on `forehead_upper` and `donnie_chin`.
  - Outcome: **STOOD** (`MEASURED` + `RECKONED`).
- **Forecast 3**: Because the `270` film / `328` rough burnt pixels hide their true pre-tonemap `peak` and per-pixel `vHeadRestPos.y` near the ramp edges, exact post-knee burnt share in the four burnt boxes is `NOT SUMMED`, and we name the ONE start that would read it.
  - Outcome: **STOOD**.

---

## 2. Form in Words and Numbers (NOT TYPED)

- **Placement (`src/world/lights.ts:1417-1425`)**: A third peak-channel hyperbolic soft knee on Donnie's head shader (`manKey === "donnie"`), immediately between `donnieForeheadKneeSnippet` and `donnieLipKneeSnippet`, using the exact same formula on `tot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular` and `peak = max(tot.r, max(tot.g, tot.b))`:
  `newPeak = knee + (peak - knee) / (1.0 + (peak - knee) * slope)`, scaling `directDiffuse`, `indirectDiffuse`, and `directSpecular` by `mix(1.0, newPeak / peak, mask)`.
- **Vertical gate (`vHeadRestPos.y`)**: `mask = smoothstep(-0.074, -0.064, vHeadRestPos.y) * (1.0 - smoothstep(0.022, 0.038, vHeadRestPos.y))`. This is the exact complement of the two existing knees (`donnieLipKneeSnippet` rolls off over `[-0.074, -0.064]`; `DONNIE_FOREHEAD_KNEE` rolls in over `[+0.022, +0.038]`), so there is no gap and no double-knee over the forehead or chin.
- **Numbers**: **`knee = 0.60`**, **`slope = 2.00`** (asymptote `0.60 + 1.0 / 2.00 = 1.1000`).

---

## 3. Exact Inverse-Tonemap Sum and Box Effects (`MEASURED` / `NOT SUMMED`)

Inverted pre-tonemap `peak` on `v1_film_base.png` (`MEASURED` through `ACESFilmicToneMapping(exposure=1.0)` + `gain [1.13, 0.93, 0.93]`):
- Donnie front cheek highlight (`R in 248..254`, `n = 40`): `mean pre_lin = [1.252, 0.498, 0.287]`; exact `R = 254.5` clip threshold is **`peak_clip = 1.4514`**.
- `tight_cluster [1044, 221, 1129, 251]` median unburnt pixel (`sRGB [226, 138, 105]`): `pre_lin = [0.630, 0.207, 0.120]`, `peak = 0.6300` -> after `knee = 0.60, slope = 2.00`, `newPeak = 0.6283` (`0.997x`, `< 0.5` RGB shift — unburnt midtones stay visually unchanged).
- Asymptote at `mask = 1.0`: `newPeak < 1.1000 < 1.4514 = peak_clip` -> max possible sRGB **`[247.6, 186.5, 156.9]`** (`0.0%` burnt even at infinite input).

Burnt share after the knee in our four burnt boxes (from `PAPER_b7828_item3_v_2_donnie_face_burnt.md` `73dd2beec0`):
- `brow_bridge [1040, 220, 1130, 238]` (before: `5.3%` film / `6.0%` rough): **`NOT SUMMED`** (exact final share depends on per-pixel `vHeadRestPos.y` across the `+0.022..+0.038` transition seam and hidden pre-tonemap `peak` of the `86`/`97` clipped pixels; asymptotically `0.0%` wherever `mask = 1.0`).
- `cheek_nose [1040, 238, 1130, 265]` (before: `7.6%` film / `9.5%` rough): **`NOT SUMMED`** (asymptotically `0.0%` where `mask = 1.0`).
- `tight_cluster [1044, 221, 1129, 251]` (before: `10.6%` film / `12.0%` rough): **`NOT SUMMED`** (asymptotically `0.0%` where `mask = 1.0`).
- `left_subpatch [1044, 221, 1085, 265]` (before: `13.2%` film / `15.1%` rough): **`NOT SUMMED`** (asymptotically `0.0%` where `mask = 1.0`).

Movement of `forehead_upper` and `donnie_chin`:
- `forehead_upper [1040, 195, 1130, 220]` (`0.0%` burnt): **`0.0` RGB (`0` px touched)** — sits above `vHeadRestPos.y = +0.038` (`mask = 0.0`).
- `donnie_chin [1060, 290, 1085, 308]` (`0.0%` burnt): **`0.0` RGB (`0` px touched)** — sits below `vHeadRestPos.y = -0.074` (`mask = 0.0`).

Tests of record: `0` tests in `tests/` reference `DONNIE_FOREHEAD_KNEE` or `donnieLipKnee`; touching `src/world/lights.ts` triggers the B3478 `film-lab-record.json` hash guard (`world.sal.bodymask.test.ts` red unless `node tools/record-film-lab.mjs` is rebuilt in the same commit alongside `world.hand.skin.seat.test.ts`).

---

## 4. The ONE Start That Would Read the `NOT SUMMED` Four Burnt Boxes

- **Command**: One Vite + Playwright `room.v1` `hand.before-draw` film 2-still draw (`base` vs Donnie mid-face knee `knee=0.60, slope=2.00` over `[-0.074, -0.064]` to `[+0.022, +0.038]`, fresh load per still under B5314, one Chromium at a time under B5339 (2)), reading all four burnt boxes plus `forehead_upper` and `donnie_chin` with burnt shares.
- **Earlier timings (`MEASURED`)**: B7811 film 2-still draw took `177.40 s` (`~88.7 s`/still), `memLeast = 3,251 MB`.
- **Bound from timings**: `<= 240 s` wall time, `>= 3,000 MB` RAM available, `>= 1,000 MB` free on `/`.
- **Forecast**: All four burnt boxes (`brow_bridge`, `cheek_nose`, `tight_cluster`, `left_subpatch`) drop to `< 1.0%` burnt (`<= 5%`), `forehead_upper` shifts `0.0` RGB (`0.0%` burnt), `donnie_chin` shifts `0.0` RGB (`0.0%` burnt).
