# B7819 Item 2(iii) Paper — Nine Red Browser Rows at `07307998` (Light Read & Kept-Print Audit)

- **Timestamp (MT)**: `2026-12-14 11:46 MST` (`MEASURED` by file read & kept-print inventory)
- **Status**: **On paper only; no start.** Pushed via GitHub Contents API per B7823 Item 1.

---

## Pre-Read Forecast (cast before inspecting test files and kept prints)

1. Film reload row (`1`): does NOT read a light of ours; `NOT HELD`.
2. Donnie eye-white rows (`2`): DO read our lights (`man-fill-donnie`, `man-top-donnie`, `lamp`, `DONNIE_EYE_SCLERA_FILL`); `NOT HELD` if close-up camera.
3. Shop flare glow row (`1`): DOES read our lights (`world.light.flare`, `lamp`); `NOT HELD` (no struck-flare tick 950 print).
4. Sal face rows (`5`): pixel-reading Sal face rows read our lights (`man-top-sal`, `man-fill-sal`, `lamp`, `SAL_EYE_SCLERA_FILL`, `SAL_BROW_BAND_STRENGTH`); `NOT HELD` if close-up camera.

---

## Audit of the 9 Red Browser Rows (`MEASURED` by file; joiner list `STATED` by third reader)

| Group | Count | Test File(s) (`MEASURED`) | Reads a Light of Ours? | Bounds (`MEASURED` by file) | Value from Kept Prints |
|---|---:|---|---|---|---|
| Film reload row | 1 | `tests/page.b3635-reload.test.ts:378` (`film: the reload of a seated page is committed within 5 s`) | **NO** — Chromium seated reload latency only; reads no light, uniform, or pixel of `lights.ts`, `look.ts`, or `config/look.json` | Reload commit `<= 5 s` (`BAR_S`) | **`NOT HELD`** (no reload timing run) |
| Donnie eye whites | 2 | `tests/world.donnie.eyewhite.test.ts` (`rough` and `film`) | **YES** — reads `640×360` rendered sclera & lower-lid pixels at `13.3°` & `26.3°` FOV (`hand.before-draw`, tick `1260`) lit by `man-fill-donnie`, `man-top-donnie`, `lamp`, `donnieHead` (`src/world/lights.ts`, `config/look.json`) and `DONNIE_EYE_SCLERA_FILL` (`src/world/lights.ts`) | `L_white.lum >= L_lid.lum`, `R_white.lum >= R_lid.lum` (`13.3°` & `26.3°`); at `13.3°`: `L_mid - L_upper >= 12`, `R_mid - R_upper >= 12`, `L_mid - R_mid >= 10`, `minIdx <= 1`, monotonic downward profile | **`NOT HELD`** (all kept prints are `1360×765` wide V1 stills, not `640×360` `13.3°/26.3°` close-ups; V1 wide `donnie_eye_white` read in B7815 does not evaluate this camera) |
| Shop flare glow | 1 | `tests/shop.flareglow.browser.test.ts` (exact sub-row of `(b)/(c)/(d)` `UNKNOWN` from our files) | **YES** — on `film` (`gag.use.flare.strike`, tick `950`, `1360×765`), cloth pixels are lit by **`world.light.flare`** (`src/world/lights.ts`, `0xff3418`, reach `6 m`, `1.6 * level`) + `lamp` + `neon` alongside `shop.flare*`; the `rough` bare-cloth mask frame explicitly hides `world.light.flare` (`o.layers.mask = 0`) while keeping `lamp` + `neon` lit | `(b)` max neighboring-row mean R step `<= 12`; `(c)` `25..55 px` ring fraction `R > 240` `<= 0.35`; `(d)` floor `near(25 px) - far(85 px) >= 12` in R | **`NOT HELD`** (zero `gag.use.flare.strike` tick `950` prints held) |
| Sal's face | 5 | Exact 5 row names from joiner's `07307998` list **`UNKNOWN`** (not in our repo/kit files). Candidate Sal face browser files in `vite.config.ts` `BROWSER_TESTS`: `scene.sal.eyewhite-film`, `scene.sal.eye-glint`, `scene.sal.under-eye-color`, `scene.sal.lid-rim`, `scene.sal.closed-lid-colour`, `scene.sal.closed-lid-spread`, `scene.sal.rough-lid-wedge-block`, `scene.sal.lower-lip-step`, `scene.sal.blink-slit`, `scene.sal.laugh-flap`, `scene.sal.whole-blink`, `scene.sal.b2611-brow-holes`, `scene.sal.b2617-laugh-eye-opening`, `scene.sal.b2701-iris-lower-arc`, `scene.sal.b2712-laugh-pupil-hidden`, `faces.sal-laugh-eye-arch`, `faces.sal-laugh-cigar-lip-gap`, `faces.sal-laugh-upper-lip-drawn`, `faces.sal-smile-teeth-band`, `world.sal.sockets`, `world.sal.bodymask` | **YES** for all pixel-reading Sal face browser rows (lit by `man-top-sal`, `man-fill-sal`, `lamp`, `salHead`, `SAL_EYE_SCLERA_FILL`, `SAL_BROW_BAND_STRENGTH` in `src/world/lights.ts` & `config/look.json`); **NO** for morph-weight-only `faces.sal-laugh-upper-lip-drawn.browser.test.ts` | Per-file close-up pixel / socket / glint / CIELAB bounds (see test files) | **`NOT HELD`** on all 5 (every Sal face browser test uses `13.3°` or `26.3°` close-ups or dedicated takes/benchmarks; our kept prints hold only `1360×765` wide V1 `hand.before-draw` and `bet-touch` stills) |

---

## Kept-Print Inventory Checked (`MEASURED`)
- `/dev/shm/b7811_film_out/{v1_film_base.png, v1_film_scratch.png}` — `1360×765` wide V1 `hand.before-draw`, `film`.
- `/dev/shm/b7805_out/{v1_rough_bet_tree.png, v1_rough_bet_scratch.png}` — `1360×765` wide V1 `bet-touch`, `rough`.
- `/dev/shm/b7794_out/`, `/dev/shm/b7783_out/` — `1360×765` wide V1 `hand.before-draw`, `rough`.
- Result: **`0` of `9` red rows held** in our kept prints (`9` of `9` **`NOT HELD`**).

---

## Forecast Verdicts (`MEASURED`)
1. Film reload row does not read our lights and is `NOT HELD`: **STOOD**.
2. Donnie eye-white rows (`2`) read our lights and are `NOT HELD`: **STOOD**.
3. Shop flare glow row (`1`) reads our lights (`world.light.flare` + `lamp`/`neon`) and is `NOT HELD`: **STOOD**.
4. Sal face rows (`5`) read our lights (pixel-reading rows) and are `NOT HELD` (with exact 5 row names `UNKNOWN`): **STOOD**.
