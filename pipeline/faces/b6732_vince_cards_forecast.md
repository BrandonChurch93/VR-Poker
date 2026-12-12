# B6732 (3) Vince True-Cards Draw — Mended Script & Pre-Draw Forecast

- Branch: `scratch/faces-b6720-pitchlid-trial-a`
- Repo `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Trial `(a)` build: `/dev/shm/dist_b6720_trial_a` (from `fe50a9ab8`, `src/faces/face.ts` sha256 `944e4fcf6628deb5d04a709d5fdf0d4c69d5497d07dd2c5f96a75567bb95521b`)
- Baseline ("before") build: `/dev/shm/dist_b6425_tip`
- Untouched frozen rule (`644c10d0eed315e436bcd2dd4211ba45f2889e3e`): `pipeline/faces/b6636_frozen_rule.py` sha256 `2e94fadb0ade37bde50da701eb3d0d0fac9f02b9b78945d8427eb4e4d7276fc5`
- Line for every commit: `tests/faces.shapes-left-out`

## Why B6720's Vince Cards Frame Missed and the Mend

In B6720 (`render_b6720_trial_a.mjs`), `v.makeTake({ preset: "hand.deal", seed: 2, seconds: 16, autoplay: true })` did not run with `autoplay: true` because `hand.deal` sets `autoplay: false` in `src/capture/presets.ts:84` and `makeWorldTake` takes `ticks`, not `seconds`.

Mend (`pipeline/faces/render_b6732_vince_cards.mjs`): use `preset: "hand.whole"` (which has `autoplay: true` in `src/capture/presets.ts:93`), `seed: 1987`, `ticks: 2600`, `captions: false`, and snap `vince_head_mount` at **frame `1222`** (tick `4309`, `lookAt = "cards"`, settled downward head pitch `0.3582 rad`).

## Pre-Draw Forecast (Both Tiers, Before vs After)

- Weights read from `meta.json` before judging: `eyeLookDownLeft = 0.450000`, `eyeLookDownRight = 0.450000`, `eyeBlinkLeft = 0.000000`, `eyeBlinkRight = 0.000000` on both `before` and `after` (`0.000000` max weight diff).
- `vince_film_cards_before.png` vs `vince_film_cards_a.png` (`432x324`, `FOV 13.3`, `DIST 0.918`): exact judge forecast `R 18, L 17` (`±1 px` for head-pitch foreshortening); **before vs after diff `0 px`**, bit-for-bit identical PNG; frozen rule forecast `0 px` diff before vs after (`±3 px` off exact judge at cards due to upper-lid shadow).
- `vince_rough_cards_before.png` vs `vince_rough_cards_a.png` (`432x324`, `FOV 13.3`, `DIST 0.918`): exact judge forecast `R 18, L 16` (`±1 px`); **before vs after diff `0 px`**, bit-for-bit identical PNG; frozen rule forecast `0 px` diff before vs after.
