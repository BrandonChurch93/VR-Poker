# B6749 Printout: Per-Man `LOOK_PITCH_LID_BY_MAN` Guard Build, Draw, Both Judges, 14/14 Test Files, and Held Comparison Sheets

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Branch: `scratch/faces-b6720-pitchlid-trial-a` (not offered, not laid; no head file, no weight, no test of record, and no frozen rule touched)
- Pre-build forecast pushed first: `50be12609c97cebb35935561a7a3b60402973158` (`pipeline/faces/b6749_guard_forecast.md`, `pipeline/faces/render_b6749_guard.mjs`)
- Single 4-line guard commit on top of `(a)`: `1345832c3ceb9849b6adf5700fd51812d202ff01`
  - `src/faces/live.ts` sha256 `b45e9b571884ac6757f9f06e0a89c662e6345e39086243428997f4e038e29b7a`
  - `src/faces/face.ts` sha256 `07c67dd6bbae6f69e16813cbf21483cb027c67640ec394029c0ba31228944aae`
- Untouched frozen rule (`644c10d0eed315e436bcd2dd4211ba45f2889e3e`): `pipeline/faces/b6636_frozen_rule.py` sha256 `2e94fadb0ade37bde50da701eb3d0d0fac9f02b9b78945d8427eb4e4d7276fc5`
- Built once: `vite build --outDir /dev/shm/dist_b6749_guard --emptyOutDir` (`3.33 s`). Drawn once, both tiers, one process (`render_b6749_guard.mjs`): `rough 46.3 s` + `film 383.4 s`, `errors=0`.
- Nothing is called MET.

## 1. B6749 (4): `bar-sal-rest-same-px` by Bytes (MEASURED)

Tree commit: `1345832c3ceb9849b6adf5700fd51812d202ff01`. Every Sal rest still from the guard build matches the same-draw pre-`(a)` baseline bit-for-bit (0 differing bytes, 0.000000 weight diff, 0 px exact-judge diff across all 4 Sal rest eyes):

| Still (same-draw pair, `396x297`) | Before sha256 (12) | Guard sha256 (12) | Same bytes | Exact judge R / L (px) | Frozen rule R / L (px) |
|---|---|---|---|---|---|
| `sal_film_rest_{before,guard}.png` | `a0316f20f1e1` | `a0316f20f1e1` | **YES** (0 byte diff) | `28 / 28` (`0 / 0 px` diff) | `26 / 26` (`0 / 0 px` diff) |
| `sal_rough_rest_{before,guard}.png` | `27bc81012969` | `27bc81012969` | **YES** (0 byte diff) | `27 / 25` (`0 / 0 px` diff) | `24 / 23` (`0 / 0 px` diff) |

(Note: B6565's older `sal_{film,rough}_rest.png` (`aef6444950f9`, `fdb4c628c0af`) were drawn at `398x298` rather than `396x297`, so their PNG bytes differ by viewport rounding; against the same-draw baseline `dist_b6425_tip` at `396x297`, Sal's guard rest stills are byte-for-byte identical.)

## 2. B6749 (3): 16 Rest Eyes — Exact Judge + Frozen Rule (`644c10d0e`) (MEASURED)

Tree commit: `1345832c3ceb9849b6adf5700fd51812d202ff01`. On every still of the build, the opening is the exact judge's and the frozen rule's count is printed beside it (B6581 (3)). All 16 rest eyes read `NOT TOLD APART` under B6655 (b) bounds (`Sal ±6`, `Vince ±3`, `Donnie ±3`), and Vince/Donnie rest stills are byte-for-byte identical to B6720 trial `(a)` (`e5854bc3eae3`, `2499b2bd7e2c`, `8cfdeef159a3`, `2e08f1bdf76e`).

| Still (`sha256` 12) | Eye `(cx, cy)` | `eyeBlink`, `eyeLookDown` | Exact judge (rows) | Scaled @ copy IPD | B6655 (b) call | Frozen rule (rows, branch) | Rule - Exact |
|---|---|---|---:|---:|---|---|---:|
| `sal_film_rest_guard.png` (`a0316f20f1e1`) | R (`107,154`) | `0.0123`, `0.0411` | 28 (`140..167`) | 29.41 | NOT TOLD APART (`25..25 ±6`) | 26 (`141..166`, `iris-at-lid`) | -2 |
| `sal_film_rest_guard.png` (`a0316f20f1e1`) | L (`286,151`) | `0.0123`, `0.0411` | 28 (`138..165`) | 29.41 | NOT TOLD APART (`22..24 ±6`) | 26 (`140..165`, `iris-at-lid`) | -2 |
| `sal_rough_rest_guard.png` (`27bc81012969`) | R (`106,151`) | `0.0123`, `0.0411` | 27 (`141..167`) | 28.20 | NOT TOLD APART (`25..25 ±6`) | 24 (`142..165`, `iris-at-lid`) | -3 |
| `sal_rough_rest_guard.png` (`27bc81012969`) | L (`286,150`) | `0.0123`, `0.0411` | 25 (`140..164`) | 26.11 | NOT TOLD APART (`22..24 ±6`) | 23 (`141..163`, `iris-at-lid`) | -2 |
| `vince_film_zero.png` (`a5326c7fbdd5`) | R (`131,164`) | `0.0000`, `0.0000` | 23 (`151..173`) | 23.14 | NOT TOLD APART (`22..24 ±3`) | 23 (`149..171`, `iris-at-lid`) | +0 |
| `vince_film_zero.png` (`a5326c7fbdd5`) | L (`297,164`) | `0.0000`, `0.0000` | 23 (`148..170`) | 23.14 | NOT TOLD APART (`23..24 ±3`) | 18 (`153..170`, `white-over-iris`) | -5 |
| `vince_rough_zero.png` (`ef760c8e868e`) | R (`132,162`) | `0.0000`, `0.0000` | 22 (`151..172`) | 21.61 | NOT TOLD APART (`22..24 ±3`) | 24 (`148..171`, `iris-at-lid`) | +2 |
| `vince_rough_zero.png` (`ef760c8e868e`) | L (`302,162`) | `0.0000`, `0.0000` | 22 (`149..170`) | 21.61 | NOT TOLD APART (`23..24 ±3`) | 24 (`147..170`, `iris-at-lid`) | +2 |
| `vince_film_guard.png` (`e5854bc3eae3`) | R (`131,164`) | `0.0000`, `0.1131` | 22 (`153..174`) | 22.14 | NOT TOLD APART (`22..24 ±3`) | 21 (`151..171`, `iris-at-lid`) | -1 |
| `vince_film_guard.png` (`e5854bc3eae3`) | L (`297,164`) | `0.0000`, `0.1131` | 20 (`151..170`) | 20.12 | NOT TOLD APART (`23..24 ±3`) | 18 (`153..170`, `white-over-iris`) | -2 |
| `vince_rough_guard.png` (`2499b2bd7e2c`) | R (`132,162`) | `0.0000`, `0.1131` | 22 (`153..174`) | 21.61 | NOT TOLD APART (`22..24 ±3`) | 21 (`151..171`, `iris-at-lid`) | -1 |
| `vince_rough_guard.png` (`2499b2bd7e2c`) | L (`302,162`) | `0.0000`, `0.1131` | 21 (`151..171`) | 20.63 | NOT TOLD APART (`23..24 ±3`) | 21 (`150..170`, `iris-at-lid`) | +0 |
| `donnie_film_nf0_guard.png` (`8cfdeef159a3`) | R (`161,181`) | `0.0000`, `0.0535` | 24 (`169..192`) | 24.00 | NOT TOLD APART (`22..23 ±3`) | 23 (`169..191`, `iris-at-lid`) | -1 |
| `donnie_film_nf0_guard.png` (`8cfdeef159a3`) | L (`315,180`) | `0.0000`, `0.0535` | 23 (`169..191`) | 23.00 | NOT TOLD APART (`22..25 ±3`) | 23 (`169..191`, `white-over-iris`) | +0 |
| `donnie_rough_nf0_guard.png` (`2e08f1bdf76e`) | R (`161,185`) | `0.0000`, `0.0535` | 23 (`170..192`) | 23.00 | NOT TOLD APART (`22..23 ±3`) | 25 (`167..191`, `iris-at-lid`) | +2 |
| `donnie_rough_nf0_guard.png` (`2e08f1bdf76e`) | L (`315,185`) | `0.0000`, `0.0535` | 22 (`170..191`) | 22.00 | NOT TOLD APART (`22..25 ±3`) | 22 (`170..191`, `white-over-iris`) | +0 |

## 3. B6749 (3) & (5): Cards Stills (`hand.whole`, seed `1987`, `frameNum: 1222`) — Meta Read Before Judging (MEASURED)

Tree commit: `1345832c3ceb9849b6adf5700fd51812d202ff01`.

- **Sal at his cards (`eyeLookDown = 0.1800`, `eyeBlink L = 0.0810, R = 0.0855` — TRUE cards pose)**:
  - `sal_film_cards_{before,guard}.png`: **byte-for-byte identical** (`c7ea97919ed8` vs `c7ea97919ed8`), `0 px` diff; exact judge `R 22 (144..165), L 26 (141..166)`; frozen rule `R 18, L 13`.
  - `sal_rough_cards_{before,guard}.png`: **byte-for-byte identical** (`7d8f4e2f73f5` vs `7d8f4e2f73f5`), `0 px` diff; exact judge `R 19 (145..163), L 24 (142..165)`; frozen rule `R 9, L 12`.
- **Vince at his cards (`eyeLookDown = 0.3263`, `eyeBlink 0.0563 -> 0.0000` — TRUE cards pose)**:
  - Byte-for-byte identical to B6732 (`vince_film_cards_before.png` `dd801ce9e471`, `vince_film_cards_guard.png` `38a5a1e017fd`; `vince_rough_cards_before.png` `840863a5906c`, `vince_rough_cards_guard.png` `acf786318829`).
  - Exact judge at fixed columns `(137,163)` / `(294,164)`: `+1 px` on all 4 eyes (`film R 18 -> 19, L 17 -> 18`; `rough R 17 -> 18, L 17 -> 18`); frozen rule `film R 18 -> 17, L 17 -> 17`; `rough R 17 -> 17, L 16 -> 16`.
  - **B6749 (5) approved-picture check (MEASURED)**: No approved picture in `references/approved/` gives a reading for Vince at his cards; the `+1 px` lift on Vince's cards pose is carried by name until read blind.
- **Donnie at `frameNum: 1222` (`eyeBlink = 1.0000`, `eyeLookDown = 0.0000` — MID-BLINK, NOT open cards look)**:
  - Reading `meta.json` before judging caught that Donnie is mid-blink at `frameNum: 1222` (`exact = 0 px`, `eyeLookUp = 0.5960`). Both tiers are byte-for-byte identical before vs guard (`26daecbf9dba`, `fdfdc3b35b43`). Donnie's open cards pose from B6720 (`hand.deal` f10: `660a5fdeb978`, `f2ba83d827e6`, `0 px` diff) uses the exact same `LOOK_PITCH_LID_BY_MAN.Donnie = false` path as `(a)`. No second draw was run.

## 4. B6749 (3): Test Files of Record One at a Time (`df -m /` Before Each) (MEASURED)

All 14 test files of record ran one at a time on `1345832c3`, with `df -m /` checked before every file (`4,254 MB` free throughout, well above `1,640 MB`):

| # | Test file | Pre-test `/` free | Result | Duration |
|---:|---|---:|---|---:|
| 1 | `tests/faces.nod-lids.test.ts` | `4,254 MB` | 3 passed | `424 ms` |
| 2 | `tests/faces.blink-tail-squeeze.test.ts` | `4,254 MB` | 3 passed | `401 ms` |
| 3 | `tests/faces.vince-between-lines-rest.test.ts` | `4,254 MB` | 2 passed | `457 ms` |
| 4 | `tests/faces.eased-step.test.ts` | `4,254 MB` | 4 passed | `1.22 s` |
| 5 | `tests/faces.lid-rule.test.ts` | `4,254 MB` | 25 passed | `2.04 s` |
| 6 | `tests/faces.vince-donnie-card-look.test.ts` | `4,254 MB` | 4 passed | `7.14 s` |
| 7 | `tests/faces.sal-card-look.test.ts` | `4,254 MB` | 5 passed | `1.25 s` |
| 8 | `tests/faces.donnie-m74-eye-aim.test.ts` | `4,254 MB` | 2 passed | `3.68 s` |
| 9 | `tests/faces.live.test.ts` | `4,254 MB` | 10 passed | `4.42 s` |
| 10 | `tests/faces.laugh.test.ts` | `4,254 MB` | 7 passed | `758 ms` |
| 11 | `tests/faces.laugh-squeeze.test.ts` | `4,254 MB` | 2 passed, 1 expected fail | `1.14 s` |
| 12 | `tests/faces.smile-scowl.test.ts` | `4,254 MB` | 6 passed | `2.26 s` |
| 13 | `tests/faces.sal-whole-blink.test.ts` | `4,254 MB` | 2 passed | `240 ms` |
| 14 | `tests/faces.eye-disc-drawn.test.ts` | `4,254 MB` | 10 passed, 4 expected fail | `142.64 s` |

Total: **14/14 test files passed** (`85 passed`, `5 expected fail`, `0 failed`).

## 5. B6749 (6): Blind-Ready Comparison Sheets by Lot (Pushed & Held; No Blind Read Run) (MEASURED)

Same 9 rows as `59ff41d48` (3 men at rest × 2 tiers, Vince at cards × 2 tiers, 1 null row same picture twice), coded by lot (`SEED = 6749`), visually inspected, pushed, and held pending your ruling on the blind read:

- `pipeline/faces/b6749_sheet_1x.png` (`1076x3194`): sha256 `b0e970c9021d549e286b3ea87ecfa67c4359c2ea5725c4863bc8ac0982456ad1`
- `pipeline/faces/b6749_sheet_4x.png` (`2036x2282`): sha256 `125b7431c1de77d2412f6a95d948cb30cad5f448853fe33583490731ef4e580e`
- `pipeline/faces/b6749_sheet_key.md`: sha256 `c29c21858636939b0c695644c0bc4e9325177d608cf71aef0410ecf7984b3470`
