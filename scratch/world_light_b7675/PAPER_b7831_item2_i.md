# B7831 Item 2(i): Highlight Knee for Sal's Hands (src/world/lights.ts:200-201)

Date: 2026-12-14 (~12:24 PM MST)
Order: B7831 Item 2(i) — "the knee for Sal's hands (src/world/lights.ts 200 to 201): which two values would bring his right hand's burnt share under 5 in 100, and what they do to his left hand and to his face boxes; which rows of record read them."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_i.md`; no start, no build, no fetch, no removal, NOT TYPED)
Files read (`MEASURED`): `src/world/lights.ts:193-234, 1648-1656`, `src/core/headsetgrade.ts:40-49`, `src/world/look.ts:174-185`, `config/look.json:3-4, grade`, `tests/world.body.skin.test.ts`, `tests/world.sal.bodymask.test.ts`, `tests/world.hand.skin.seat.test.ts`, and kept stills `/dev/shm/b7811_film_out/v1_film_base.png` + `/dev/shm/b7783_out/v1_rough_base.png`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: Because `capSnippet` runs pre-tonemap on `bsY` while the `192` burnt pixels (`24.0%`) in `v1_film_base.png` clip at `R = 255`, exact post-knee burnt share for the clipped pixels is `NOT SUMMED` from 8-bit PNGs alone, though inverting the live tone curve on unburnt pixels gives exact `capStart` / `capKnee` bounds.
  - Outcome: **STOOD** (`MEASURED`: inverting `ACESFilmicToneMapping(exposure=1.0)` + `gain [1.13, 0.93, 0.93]` gives exact clip threshold `bsY_clip = 0.5372`, while per-pixel true `bsY` and `vBodySkinWorldNY` on the `192`/`195` clipped pixels remain `NOT SUMMED`).
- **Forecast 2**: Setting `capStart` above `sal_L_hand`'s max pre-tonemap `bsY` yields `0.0` change on Sal's face (`clay_head.004` not in `MEN_BODY_SKIN_MATS`) and `0.0` change on `sal_L_hand`.
  - Outcome: **STOOD** (`MEASURED`: `sal_L_hand` max `bsY = 0.2552`, strictly below `capStart = 0.30`).
- **Forecast 3**: `config/look.json` + `src/core/headsetgrade.ts` provide the exact tone-mapping parameters for exact inversion.
  - Outcome: **STOOD** (`MEASURED`: `exposure = 1.0`, `toneCurve = "aces"`, `gain = [1.13, 0.93, 0.93]`, `lift = [0, 0, 0]`, `saturation = 1.0`).

---

## 2. Exact Inverse-Tonemap Sum and Chosen Two Values (`MEASURED` / `RECKONED`)

Pipeline (`src/core/headsetgrade.ts:40-49`, `config/look.json`):
`pre_lin` -> Three.js `ACESFilmicToneMapping(exposure = 1.0)` -> `* vec3(1.13, 0.93, 0.93)` -> `saturate` -> sRGB 8-bit.

Inverted pre-tonemap luminance `bsY = dot(pre_lin, vec3(0.2126, 0.7152, 0.0722))` on kept film still `v1_film_base.png` (`MEASURED` on unburnt pixels):
- `sal_L_hand [695, 355, 740, 375]` (`0/900` = `0.0%` burnt):
  - Median R pixel (`[200, 124, 116]`): `pre_lin = [0.431, 0.175, 0.155]`, `bsY = 0.2279`.
  - Max R pixel (`[219, 127, 105]`): `pre_lin = [0.560, 0.178, 0.125]`, **`bsY = 0.2552`**.
- `sal_R_hand [548, 378, 595, 395]` (`607/799` unburnt, `192/799` = `24.0%` `BURNT` film; `195/799` = `24.4%` `BURNT` rough):
  - Median unburnt R pixel (`[243, 155, 123]`): `pre_lin = [0.872, 0.257, 0.154]`, `bsY = 0.3806`.
  - Max unburnt R pixel (`[254, 175, 145]`): `pre_lin = [1.196, 0.344, 0.208]`, `bsY = 0.5155`.
  - Highlight chroma (`R in 248..254`, `n = 40`): exact `R = 254.5` clip threshold is **`bsY_clip = 0.5372`** (because `gain.r = 1.13` clips ACES output `0.885` to `1.0`).

Two values for `src/world/lights.ts:200-201` (`MEN_BODY_SKIN_GRADE.sal`, NOT TYPED):
- **`capStart = 0.30`**, **`capKnee = 0.20`**.
- Formula in `lights.ts:1653-1656`: `bsNew = capStart + ((bsY - capStart) * capKnee) / (capKnee + bsY - capStart)`, blended by `bsUp * bsSkinMask` where `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt`.
- **Asymptote**: `capStart + capKnee = 0.500 < 0.5372 = bsY_clip`.
  - For every upward-facing pixel (`bsUp = 1.0`) on `sal_R_hand`, **even at infinite pre-tonemap radiance**, `bsNew < 0.500`, giving max possible sRGB **`[252.6, 173.5, 143.1]`** (`0.0%` burnt, strictly `< 5%`).
  - On `sal_R_hand`'s unburnt median pixel (`bsY = 0.3806`), `bsNew = 0.3574` (`0.939x`, shifting `R = 243 -> ~238`).
  - **What is `NOT SUMMED`**: For any burnt pixel on sloped finger/knuckle sides where `vBodySkinWorldNY < 0.72` (`bsUp < 1.0`), `mix(1.0, bsNew / bsY, bsUp)` depends on the clipped pixel's hidden pre-tonemap `bsY` and per-pixel `vBodySkinWorldNY`. Exact final burnt share on `sal_R_hand` is therefore **`NOT SUMMED`**.
- **Effect on `sal_L_hand [695, 355, 740, 375]` (`MEASURED` + `RECKONED`)**: **`0.0` RGB change (`0` pixels touched)** — all `900` pixels have `bsY <= 0.2552 < 0.30 = capStart`, so `bsY > capStart` is false everywhere on `sal_L_hand`.
- **Effect on Sal's face boxes (`sal_face_broad [590, 175, 690, 290]`, `0.0%` burnt)**: **`0.0` RGB change (`0` pixels touched)** — Sal's head uses `clay_head.004`, which is NOT in `MEN_BODY_SKIN_MATS`, so `capSnippet` never compiles on Sal's face.

---

## 3. Rows of Record That Read These Lines (`MEASURED` by code read)

- `tests/world.body.skin.test.ts`: imports `MEN_BODY_SKIN_GRADE`, checks keys `["sal", "vince", "donnie"]`, `bsSkinMask`, `menBodySkinV3` -> unit test stays **GREEN** (its `MEASURED` array is static).
- `tests/world.sal.bodymask.test.ts`: checks `sal_clay_skin` rough vs film vertex-color mask -> unit test stays **GREEN**, but touching `src/world/lights.ts` turns the **B3478 `pipeline/look/film-lab-record.json` hash guard RED** unless `node tools/record-film-lab.mjs` is rebuilt in the same commit.
- `tests/world.hand.skin.seat.test.ts`: required by B3478 whenever `src/world/lights.ts` changes.

---

## 4. The ONE Start That Would Read the `NOT SUMMED` Final Burnt Share

- **Command**: One Vite + Playwright `room.v1` `hand.before-draw` film draw (`base` vs `sal capStart=0.30, capKnee=0.20`, fresh load per still under B5314, one Chromium at a time under B5339 (2)), reading `sal_R_hand [548, 378, 595, 395]`, `sal_L_hand [695, 355, 740, 375]`, and `sal_face_broad [590, 175, 690, 290]` with burnt shares.
- **Earlier timings (`MEASURED`)**: B7811 film 2-still draw (`v1_film_base.png` + `v1_film_scratch.png`) took `177.40 s` (`~88.7 s`/still), `memLeast = 3,251 MB`.
- **Bound from timings**: `<= 240 s` wall time (`1.35x` of `177.40 s`), requiring `>= 3,000 MB` available RAM and `>= 1,000 MB` free on `/`.
- **Forecast**: `sal_R_hand [548, 378, 595, 395]` burnt share drops from `24.0%` (`192/799`) to `< 3.0%` (`<= 5%`), `sal_L_hand` shifts by `0.0` RGB (`0.0%` burnt), and `sal_face_broad` shifts by `0.0` RGB (`0.0%` burnt).
