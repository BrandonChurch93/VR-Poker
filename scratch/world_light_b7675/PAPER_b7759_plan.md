# B7759 Plan Paper — Item 2(i)–(iii) (Pushed Before Start, Scratch Only)

- **Timestamp (MT)**: `2026-12-13 11:34 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Reads named first (`MEASURED`)**: `scratch/world_light_b7675/run_b7730.mjs:105–154`, `scratch/world_light_b7675/run_b7744.mjs:85–145`, `scratch/world_light_b7675/run_b7751.mjs:93–160`, `src/world/lights.ts:214–223, 1638–1654`.

---

## 2(i) — Call-by-Call Comparison: `run_b7751.mjs` vs `run_b7730.mjs` (`MEASURED`)

| Step | `run_b7730.mjs` | Old `run_b7751.mjs` (`432acaf6c6`) | Status / Mend Applied |
|---|---|---|---|
| 1. Route rough GLB | `page.route("**/assets/men/donnie-body.rough.glb*", ...)` | Same (gated on `shot.tier === "rough"`) | Match |
| 2. URL params | `mode, tier, w, h, preset, seed` | Added `autoplay=1` and `captions=0` to URL | **DIFFERED -> MENDED**: removed both URL params |
| 3. Navigate & ready | `page.goto`, `waitForFunction(window.vrPoker.ready)`, `evaluate(window.vrPoker.ready)` | Same | Match |
| 4. Autoplay | `if (shot.autoplay) window.vrPoker.setAutoplay(true)` (`l.127`) | Missing | **DIFFERED -> MENDED**: added `setAutoplay(true)` |
| 5. Step loop | `state().tick`, `while (at < shot.tick) step(min(4000, shot.tick - at))` | Same | Match |
| 6. Captions off | `if (shot.captionsOff) window.vrPoker.setCaptions(false)` (`l.136`) | Missing | **DIFFERED -> MENDED**: added `setCaptions(false)` |
| 7. Camera | `if (shot.cam) window.vrPoker.setCamera(c.place, c.aim, c.fov)` (`l.137`) | Called `window.vrPoker.camera(c)` (`l.147`) | **DIFFERED -> MENDED**: replaced with `setCamera(c.place, c.aim, c.fov)` |
| 8. Capture | `window.vrPoker.still(shot.view)` | Same | Match |
| 9. Captions restore | `if (shot.captionsOff) window.vrPoker.setCaptions(true)` (`l.141`) | Missing | **DIFFERED -> MENDED**: added `setCaptions(true)` |
| 10. Tick & close | `state().tick`, `ctx.close()` | Same | Match |

---

## 2(ii) — Still 1 State Check Against Base (`MEASURED`)

- For Still 1 (`v1_film_chg_b7751`), `shot.autoplay = false`, `shot.captionsOff = false`, `shot.cam = null`, `preset = "hand.before-draw"`, `seed = 1987`, `tick = 33` (landed at `tick = 4416`), `w = 1280`, `h = 720`, `view = "room.v1"`, `tier = "film"`.
- Neither `autoplay` nor `captions` was appended to the URL, and every call executed for Still 1 was **100% identical** to `v1_film_base` in `run_b7744.mjs`.
- **Verdict**: **Still 1 IS HELD**. Item 3 draws **only Stills 2 and 3** (`over_film_chg_b7751` and `v1_rough_chg_b7751`).

---

## 2(iii) — Why Both Still 1 Forecasts Fell by ~4 on Red (`MEASURED` & `RECKONED`)

- Raising film hand grade from `[1.16, 1.10, 1.75]` (B7744) to `[1.26, 1.19, 1.95]` (B7751, `+8.6% R, +8.2% G, +11.4% B`) moved `seat_film_R` by only **`+0.5, +0.4, +0.5`** (`[147.9, 98.8, 74.5]` -> `[148.4, 99.2, 75.0]`) and `seat_film_L` by only **`+1.9, +1.7, +2.4`** (`[178.0, 106.9, 87.8]` -> `[179.9, 108.6, 90.2]`), instead of our forecast `+4.5` R and `+6.5` R.
- **Why**:
  1. `bsCapScale` (`lights.ts:1648`, `capStart = 0.04, capKnee = 0.068`) compresses `directDiffuse + indirectDiffuse` by **luminance `bsY`**. When all three channels rise together by `~+8.5%`, `bsY` rises by `~+8.5%` too, so the hyperbolic knee cancels `~85–90%` of a uniform brightness gain (`d(bsNew)/d(bsY) = (0.068 / (0.068 + ex))^2 ~ 0.10–0.15`, not our reckoned `0.78`).
  2. On the left hand (`L`), ACES Filmic shoulder compression near `R ~ 180/255` plus partial `bsUp` capping on upward-facing finger tops (`vBodySkinWorldNY > 0.32`) reduces effective red elasticity to `~0.13` instead of our assumed `0.95 / 2.2 = 0.43`.

---

## Forecasts for Item 3 (Stills 2 and 3 Only, 300 s Bound) (`RECKONED`)

| Still | Box / Reading | Forecast RGB (`RECKONED`) | Tolerance for `STOOD` |
|---|---|---|---|
| 2. `over_film_chg_b7751` | `over_film_R_chg` | mean `[161.2, 93.4, 74.8]` (softer band than rough `w028`) | `+-3.0 / 255` per channel |
| 2. `over_film_chg_b7751` | `over_film_L_chg` | mean `[180.5, 103.5, 86.2]`, `p99 <= [235, 145, 125]` | `+-3.0 / 255` per channel & `p99` bound |
| 3. `v1_rough_chg_b7751` | `seat_rough_R_chg` | `[150.3, 102.0, 76.9]` (`maxAbs 4.6`, IN) | `+-0.2 / 255` per channel & IN |
| 3. `v1_rough_chg_b7751` | `seat_rough_L_chg` | `[189.2, 119.6, 95.9]` (`maxAbs 4.5`, IN) | `+-0.2 / 255` per channel & IN |
