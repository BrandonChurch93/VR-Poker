# B7835 Pre-Start File Check & Forecasts (Record Rebuild + Start 1 Film + Start 2 Rough)

Date: 2026-12-14 (~12:47 PM MST)
Order: B7835 Items 1(a)–1(d)
Base tree (`MEASURED`): `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (exact tree on which `v1_film_base.png` and `v1_rough_base.png` were drawn for Papers 2(i) and 2(ii)).
Knees edit (ONLY these two changes on top of `07307998cb`):
1. `MEN_BODY_SKIN_GRADE.sal`: `capStart: 0.30, capKnee: 0.20` (was `0, 0`).
2. `DONNIE_MIDFACE_KNEE`: `{ yLo: -0.074, yLoFull: -0.064, yHiFull: 0.022, yHi: 0.038, knee: 0.60, slope: 2.0 }` as a separate block right after `donnieLipKneeSnippet` (leaving `DONNIE_FOREHEAD_KNEE` untouched).

---

## 1. File Check on `tools/record-film-lab.mjs` (B7835 1(a), one line by file)

- **Yes, `tools/record-film-lab.mjs` opens a Chromium browser** (`import { launch } from "./lib/browser.mjs"` at line 12, `launch({ width: 1280, height: 720 })` at line 103, spawning a Vite dev server and drawing 1 rough `hand.ante` + 1 film `hand.ante` + 1 film `hand.before-draw` + mask pass).
- **Start 0 (`node tools/record-film-lab.mjs`) timing, bound, and forecast**:
  - Earlier timings (`MEASURED`): rough 2-still draw `44.47 s` (`~22 s`/still); film 2-still draw `177.40 s` (`~88.7 s`/still). For 1 rough + 2 film loads: expected `~180–220 s`.
  - Bound: **`300 s`** wall clock (1-sec floor watcher: `>= 3,000 MB` MemAvailable, `>= 1,000 MB` `/`), one try, no retry.
  - Forecast R1: `node tools/record-film-lab.mjs` completes within `<= 300 s` with `MemAvailable >= 3,000 MB`, `/` `>= 1,000 MB`, updates `pipeline/look/film-lab-record.json` with the new `src/world/lights.ts` sha256, and shifts `roughHands.handR` Lab slightly downward while keeping `roughHands.handL` within `<= 1.0` Lab.

---

## 2. Start 1 (Film 2-Still Draw) & Start 2 (Rough 2-Still Draw) Pre-Start Forecasts

- **Setup**: Fresh load per still (B5314), one Chromium at a time (B5339 (2)), 1280x720 `room.v1` `hand.before-draw` seed 1987 tick 33, `base` (`07307998cb`) vs `knees` (same tree + ONLY the two knees).
- **Bound & floors**: **`240 s`** wall clock per start, cut at bound; 1-sec floor watcher (`MemAvailable >= 3,000 MB`, `/` `>= 1,000 MB`), cut if passed; no retry; Start 2 runs ONLY if Start 1 comes home inside its bound with nothing cut.
- **Forecasts (both tiers)**:
  - **F1 (`sal_R_hand` `[548, 378, 595, 395]` and `[720, 445, 785, 485]`)**: Burnt share (`max == 255`) drops below **`5.0%`** (unburnt!) on BOTH film and rough (from `24.0%`/`11.1%` film and `11.5%` rough).
  - **F2 (`sal_L_hand` `[695, 355, 740, 375]` / `[510, 415, 560, 455]`)**: Shifts **`<= 1.5` RGB** (`~0.0` RGB, `0.0%` burnt before and after).
  - **F3 (`sal_face_broad` `[595, 225, 685, 315]`)**: Shifts **`0.0` RGB** (film `0.0%` burnt, rough `0.1%` burnt unchanged).
  - **F4 (Donnie four burnt mid-face boxes: `donnie_cheek`, `donnie_nose_bridge`, `donnie_nose_tip`, `donnie_upper_lip`)**: All four drop from `6.9%–17.5%` BURNT to **`< 5.0%` burnt** (expected `0.0%` burnt because `0.60 + 1/2.0 = 1.100 < 1.4514` clip threshold!) on BOTH film and rough.
  - **F5 (`forehead_upper` `[1058, 224, 1104, 240]` / `[1060, 232, 1102, 246]` and `donnie_chin` `[1065, 295, 1100, 314]`)**: Shift **`<= 1.0` RGB** (`0.0` RGB outside `[-0.074, +0.038]`).
  - **F6 (`world.donnie.forehead-r240.browser.test.ts` 3 guards by sum on with-knees film still)**: `fhR240Pct <= 2.0%`, `mfOverFh >= 0.80`, `ckOverFh >= 0.65` (if exact camera close-up differs from `room.v1`, we report `room.v1` proxy AND note that the exact test camera needs its own start without running it).
