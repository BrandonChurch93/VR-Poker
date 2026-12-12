# B7003 (1)-(3): Way B Stills Report, Laugh Windows, and Call Comparison

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; forecast pushed first at `1e4cd3813b5e111c4cc26c332cc1512384d40155`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched; blind sheet key held outside the repo and sent to the lead alone in its own mail.

## 1. B7003 (1) Way B Run & Laugh Windows (MEASURED)

- Drawn **as the page draws them** (Playwright `index.html?tier=rough&capture=1`, `v.makeTake({ preset: "night.first", seed: 2, ticks: 18000, autoplay: true, captions: false })`, `v.frame`, live `sal_head_mount`, NOT the still seat).
- Total elapsed: `104.3 s` against `65 s` forecast (`110 s` bound, inside bound, `+39.3 s` over forecast; `base` render `55.7 s`, `trial` render `38.4 s`, two builds `~10.2 s`), `0` page errors.
- Disk (single scratch `/tmp/b7003_dist` on disk at a time, removed right after each render): `pre = 2,401 MB`, `post_base_build = 2,166 MB`, `post_base_render = 2,165 MB`, `post_base_rm = 2,400 MB`, `post_trial_build = 2,165 MB`, `post_trial_render = 2,164 MB`, `post_trial_rm = 2,399 MB`; **lowest free MB on `/`: `2,164 MB`** (above `2,100 MB` floor).
- Sal laugh windows in `parsed.slices.men` (`night.first`, `seed = 2`, `ticks = 18000`, `autoplay = true`):
  - `[{ since: 9600, until: 9668, dur: 68, cut: true }]`
- Cells rendered (`cutFrame30 = 4834`, `lowestFrame = 4800`):
  - `cut-8t (t=9660)`: `laugh`, base `-7.76 deg`, trial `-7.76 deg`, same PNG bytes
  - `cut-4t (t=9664)`: `laugh`, base `-7.40 deg`, trial `-7.40 deg`, same PNG bytes
  - `cut (t=9668)`: `idle`, base `-7.49 deg`, trial `-7.49 deg`, same PNG bytes
  - `cut+4t (t=9672)`: `idle`, base `-6.78 deg`, trial `-6.78 deg`, same PNG bytes
  - `cut+8t (t=9676)`: `idle`, base `-11.32 deg`, trial `-11.32 deg`, same PNG bytes
  - `short low (t=9600)`: `laugh`, base `+5.23 deg`, trial `+5.23 deg`, same PNG bytes
- Artifacts (sha256 printed before use):
  - Lead strip: `pipeline/faces/b7003_sal_strip.png`, sha256 `8e4835c6994d9adcbda9ebaaede30c4e4b990e287d694490437d5fd1bfce387f`
  - Blind sheet by lot (4 bands, one same-picture band): `pipeline/faces/b7003_blind_sheet.png`, sha256 `0957134b07fa883edc752727c5958e61e5a7f64d65f4787d7677339143c0877b`

## 2. B7003 (2) Call Comparison by File (6 lines, no start)

1. Page call (`pipeline/faces/render_b6987_sal_rough.mjs:69` -> `src/capture/api.ts:957` -> `src/capture/worldtake.ts:226`): `makeWorldTake({ preset: "night.first", seed: 2, ticks: 18000, autoplay: true, captions: false, cards: null, line: null, gag: null })`, calling `startNight({ ...o, mode: "capture" })` and `shop.takeEndsAt(ticks - 1)` (`worldtake.ts:235`).
2. Node tally call (`pipeline/faces/b6915_twelve_night_tally.ts:54`): `startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true })` (omits `ticks`, `captions`, `cards`, `line`, `gag`, and does not call `shop.takeEndsAt`).
3. Matching arguments: `preset` (`"night.first"`), `seed` (`2`), `mode` (`"capture"`), `autoplay` (`true`), `config` (`showcase` default at `worldtake.ts:88`), `cards`/`line`/`gag` (all falsy at `worldtake.ts:100,156,158`), and `engine.step(1)` (`worldtake.ts:253` vs `b6915_twelve_night_tally.ts:146`).
4. Differing arguments: `captions` (`false` in page vs `undefined` -> `showcase.captions.on` in Node, set on `world.ui.captionsOn` at `worldtake.ts:121`) and `ticks` -> `shop.takeEndsAt(ticks - 1)` (`worldtake.ts:235`, setting `takeLast` at `src/shop/system.ts:563`).
5. By file, `captionsOn` is read only in `src/ui/system.ts` (`796,1063,1482,1714`) and `src/ui/words3d.ts` (`432`), and `takeEndsAt` only ends shop sound loops at `takeLast` (`src/shop/system.ts:716`); neither writes to `world.men`, `world.game`, `world.hands`, or `world.talk`, so those argument differences alone do not explain moving Sal's actions.
6. What moved Sal's first laugh from `t = 9252..9292` (`dur = 40`) in the Node tally to `t = 9600..9668` (`dur = 68`) in the page take is **UNKNOWN** by file alone.
