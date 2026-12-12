# B6720 (4) Trial (a) Build, Single-Process Draw, and Test Printout

- Branch: `scratch/faces-b6720-pitchlid-trial-a` (gated scratch branch; not offered, not laid)
- Repo `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Pre-build forecast commit: `c7b33347fa4b722c8029e4220bc0598de610b4c9` (`pipeline/faces/b6720_trial_a_forecast.md`)
- Edited source file: `src/faces/face.ts` sha256 `944e4fcf6628deb5d04a709d5fdf0d4c69d5497d07dd2c5f96a75567bb95521b` (only file changed in `src/`; no head file, no weight, no test of record, and no frozen rule touched)
- Frozen rule (untouched at `644c10d0eed315e436bcd2dd4211ba45f2889e3e`): `pipeline/faces/b6636_frozen_rule.py` sha256 `2e94fadb0ade37bde50da701eb3d0d0fac9f02b9b78945d8427eb4e4d7276fc5`
- Stills `meta.json` sha256: `80ab846ee2bbda9cc1ec59fe81a65d206d21db1b041fffe109e5d13b3d4eb103`
- Single build: `vite build --outDir /dev/shm/dist_b6720_trial_a` (`4.09 s`)
- Single-process draw: `render_b6720_trial_a.mjs` (`rough 39.1 s` + `film 309.3 s`, `errors=0`, no sheet made)
- Line for every commit: `tests/faces.shapes-left-out`

## 1. Misses vs Pre-Build Forecast (Listed First)

1. **`bar-sal-rest-same-px` MISS (3 of 4 Sal rest eyes moved `+1 px` by exact judge)**: we forecast `0 px` diff on Sal at rest (`film 28/27`, `rough 27/26`). Measured: `sal_film_rest_a.png` (`4374f1b82126`) reads `R 29 (+1), L 28 (+1)`; `sal_rough_rest_a.png` (`b2d827a3fc71`) reads `R 28 (+1), L 26 (0)`. Dropping `eyeBlink 0.0123 -> 0` lifted Sal's upper lid ~0.3 px across an integer row boundary (`140 -> 139`, `139 -> 138`, `141 -> 140`). All 4 Sal eyes remain `NOT TOLD APART` at Sal's `±6 px` bound (`30.46 <= 31`, `29.41 <= 30`, `29.25 <= 31`, `27.16 <= 30`). Frozen rule on `sal_rough_rest_a R` also jumped `23 -> 26` (`+3 px` vs forecast `23`), and `sal_film_rest_a L` moved `27 -> 28` (`+1 px`).
2. **Vince cards draw frame MISS (`vince_{film,rough}_cards_{before,a}.png`)**: `v.makeTake({ preset: "hand.deal", seed: 2, seconds: 16, autoplay: true })` did not run with `autoplay: true`, so at frame `406` Vince was NOT looking at his cards (`eyeLookDown = 0.0658`, `eyeBlink = 0.0132` before -> `0.0000` after, lifting exact judge by `+1 px` on 3 of 4 eyes). No second draw was run (honoring the one-draw order); Vince's drawn cards still at `eyeLookDown = 0.45` is **NOT DONE**. (`tests/faces.vince-donnie-card-look.test.ts` verified Vince at his true cards tick `4880` on both tiers: 4/4 PASS.)
3. **Donnie rough `nf0` R frozen-rule MISS (`+1 px` above forecast range)**: `donnie_rough_nf0_a.png` (`2e08f1bdf76e`) R exact judge matched forecast (`23`), while frozen rule read `25` (`+1 px` above our `22..24` forecast range, `+2` off exact judge).

## 2. All Three Men at Rest — Measured (Both Tiers, Both Judges)

Every single one of the 16 rest eyes reads `NOT TOLD APART` by the exact judge under B6655 (b) bounds (`Sal ±6`, `Vince ±3`, `Donnie ±3`), and every Vince and Donnie rest exact-judge reading matched the pre-build forecast to the single pixel (12/12 exact).

| Still (sha256) | Eye (`cx,cy`) | Weights (`eyeBlink`, `eyeLookDown`) | Exact Judge (rows) | Scaled (`IPD_copy/IPD_still`) | Verdict | Frozen Rule `644c10d0e` (rows, branch) | `Rule - Exact` | vs Forecast |
|---|---|---|---|---|---|---|---:|---|
| `sal_film_rest_a.png` (`4374f1b82126`) | R (VL) (`107,154`) | `0.0000`, `0.0411` | 29 (`139..167`) | 30.46 (`1.0502`) | NOT TOLD APART (`25..25 ±6`) | 26 (`141..166`, `iris-at-lid`) | -3 | **MISS** (exact +1 vs 28) |
| `sal_film_rest_a.png` (`4374f1b82126`) | L (VR) (`286,151`) | `0.0000`, `0.0411` | 28 (`138..165`) | 29.41 (`1.0502`) | NOT TOLD APART (`22..24 ±6`) | 28 (`138..165`, `iris-at-lid`) | +0 | **MISS** (exact +1 vs 27; rule +1 vs 27) |
| `sal_rough_rest_a.png` (`b2d827a3fc71`) | R (VL) (`106,151`) | `0.0000`, `0.0411` | 28 (`140..167`) | 29.25 (`1.0446`) | NOT TOLD APART (`25..25 ±6`) | 26 (`140..165`, `iris-at-lid`) | -2 | **MISS** (exact +1 vs 27; rule +3 vs 23) |
| `sal_rough_rest_a.png` (`b2d827a3fc71`) | L (VR) (`286,150`) | `0.0000`, `0.0411` | 26 (`139..164`) | 27.16 (`1.0446`) | NOT TOLD APART (`22..24 ±6`) | 23 (`141..163`, `iris-at-lid`) | -3 | exact match (rows shifted -1) |
| `vince_film_zero.png` (`a5326c7fbdd5`) | R (VL) (`131,164`) | `0.0000`, `0.0000` | 23 (`151..173`) | 23.14 (`1.0061`) | NOT TOLD APART (`22..24 ±3`) | 23 (`149..171`, `iris-at-lid`) | +0 | exact match |
| `vince_film_zero.png` (`a5326c7fbdd5`) | L (VR) (`297,164`) | `0.0000`, `0.0000` | 23 (`148..170`) | 23.14 (`1.0061`) | NOT TOLD APART (`23..24 ±3`) | 18 (`153..170`, `white-over-iris`) | -5 | exact match (known shadow under-read) |
| `vince_rough_zero.png` (`ef760c8e868e`) | R (VL) (`132,162`) | `0.0000`, `0.0000` | 22 (`151..172`) | 21.61 (`0.9824`) | NOT TOLD APART (`22..24 ±3`) | 24 (`148..171`, `iris-at-lid`) | +2 | exact match |
| `vince_rough_zero.png` (`ef760c8e868e`) | L (VR) (`302,162`) | `0.0000`, `0.0000` | 22 (`149..170`) | 21.61 (`0.9824`) | NOT TOLD APART (`23..24 ±3`) | 24 (`147..170`, `iris-at-lid`) | +2 | exact match |
| `vince_film_a.png` (`e5854bc3eae3`) | R (VL) (`131,164`) | `0.0000`, `0.1131` | 22 (`153..174`) | 22.14 (`1.0061`) | NOT TOLD APART (`22..24 ±3`) | 21 (`151..171`, `iris-at-lid`) | -1 | exact match |
| `vince_film_a.png` (`e5854bc3eae3`) | L (VR) (`297,164`) | `0.0000`, `0.1131` | 20 (`151..170`) | 20.12 (`1.0061`) | NOT TOLD APART (`23..24 ±3`) | 18 (`153..170`, `white-over-iris`) | -2 | exact match (known shadow under-read) |
| `vince_rough_a.png` (`2499b2bd7e2c`) | R (VL) (`132,162`) | `0.0000`, `0.1131` | 22 (`153..174`) | 21.61 (`0.9824`) | NOT TOLD APART (`22..24 ±3`) | 21 (`151..171`, `iris-at-lid`) | -1 | exact match |
| `vince_rough_a.png` (`2499b2bd7e2c`) | L (VR) (`302,162`) | `0.0000`, `0.1131` | 21 (`151..171`) | 20.63 (`0.9824`) | NOT TOLD APART (`23..24 ±3`) | 21 (`150..170`, `iris-at-lid`) | +0 | exact match |
| `donnie_film_nf0_a.png` (`8cfdeef159a3`) | R (VL) (`161,181`) | `0.0000`, `0.0535` | 24 (`169..192`) | 24.00 (`1.0000`) | NOT TOLD APART (`22..23 ±3`) | 23 (`169..191`, `iris-at-lid`) | -1 | exact match |
| `donnie_film_nf0_a.png` (`8cfdeef159a3`) | L (VR) (`315,180`) | `0.0000`, `0.0535` | 23 (`169..191`) | 23.00 (`1.0000`) | NOT TOLD APART (`22..25 ±3`) | 23 (`169..191`, `white-over-iris`) | +0 | exact match |
| `donnie_rough_nf0_a.png` (`2e08f1bdf76e`) | R (VL) (`161,185`) | `0.0000`, `0.0535` | 23 (`170..192`) | 23.00 (`1.0000`) | NOT TOLD APART (`22..23 ±3`) | 25 (`167..191`, `iris-at-lid`) | +2 | exact match; **MISS** on rule (+1 vs 22..24) |
| `donnie_rough_nf0_a.png` (`2e08f1bdf76e`) | L (VR) (`315,185`) | `0.0000`, `0.0535` | 22 (`170..191`) | 22.00 (`1.0000`) | NOT TOLD APART (`22..25 ±3`) | 22 (`170..191`, `white-over-iris`) | +0 | exact match |

## 3. Cards Moments — Before vs After (Both Tiers, Both Judges)

- **Donnie at his cards (`hand.deal`, seed 2, frame `226`, `eyeLookDown = 0.4500`, `eyeBlink = 0.0000`)**:
  - `donnie_film_cards_before.png` (`660a5fdeb978`) vs `donnie_film_cards_a.png` (`660a5fdeb978`): **bit-for-bit identical PNG**, `0.000000` max weight diff; exact judge `R 23 (174..196), L 22 (174..195)`; frozen rule `R 23, L 21`.
  - `donnie_rough_cards_before.png` (`16073ca2821f`) vs `donnie_rough_cards_a.png` (`16073ca2821f`): **bit-for-bit identical PNG**, `0.000000` max weight diff; exact judge `R 22 (174..195), L 21 (174..194)`; frozen rule `R 22, L 21`.
- **Vince frame `406` (`hand.deal`, seed 2 — MISS, not at cards: `eyeLookDown = 0.0658`)**:
  - `vince_film_cards_before.png` (`f496e7ec67c1`, `eyeBlink = 0.0132`) vs `vince_film_cards_a.png` (`ad646868a8bb`, `eyeBlink = 0.0000`): exact judge `R 21 -> 21, L 21 -> 22`; frozen rule `R 33 -> 33, L 17 -> 17`.
  - `vince_rough_cards_before.png` (`0ec24cbe61d3`, `eyeBlink = 0.0132`) vs `vince_rough_cards_a.png` (`0f8b6a089f45`, `eyeBlink = 0.0000`): exact judge `R 20 -> 21, L 20 -> 21`; frozen rule `R 24 -> 24, L 16 -> 16`.
  - Vince at his true cards moment (`eyeLookDown = 0.45`) in the browser draw: **NOT DONE** (no second draw run).

## 4. Test Files Run One at a Time (No Reruns, 13/13 GREEN)

| Test file | Result | Tests | Duration |
|---|---|---|---:|
| `tests/faces.nod-lids.test.ts` | PASS | 3/3 | 0.51 s |
| `tests/faces.blink-tail-squeeze.test.ts` | PASS | 3/3 | 0.39 s |
| `tests/faces.vince-between-lines-rest.test.ts` | PASS | 2/2 | 0.36 s |
| `tests/faces.eased-step.test.ts` | PASS | 4/4 | 1.09 s |
| `tests/faces.lid-rule.test.ts` | PASS | 25/25 | 2.12 s |
| `tests/faces.vince-donnie-card-look.test.ts` | PASS | 4/4 | 7.32 s |
| `tests/faces.sal-card-look.test.ts` | PASS | 5/5 | 1.15 s |
| `tests/faces.donnie-m74-eye-aim.test.ts` | PASS | 2/2 | 3.66 s |
| `tests/faces.live.test.ts` | PASS | 10/10 | 4.16 s |
| `tests/faces.laugh.test.ts` | PASS | 7/7 | 0.65 s |
| `tests/faces.laugh-squeeze.test.ts` | PASS | 2 passed, 1 expected fail | 1.12 s |
| `tests/faces.smile-scowl.test.ts` | PASS | 6/6 | 2.45 s |
| `tests/faces.sal-whole-blink.test.ts` | PASS | 2/2 | 0.22 s |

- **NOT DONE**: `tests/faces.eye-disc-drawn.test.ts` (launches its own Chromium + `frozenSite` build/draw; omitted to stay within the single-build, single-draw order).
- **NOT DONE**: comparison sheet and blind read (withheld per B6720 (4) until the lead rules).
