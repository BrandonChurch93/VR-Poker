# B6713 (4) Six-Still Draw Printout — Exact Judge vs Untouched Frozen Rule (`644c10d0e`)

- Repo `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Forecast commit: `d66c39fd7df7d105b968c9716db6f6a8c145b521` (`pipeline/faces/b6713_forecast.md`)
- Frozen rule (untouched): `644c10d0eed315e436bcd2dd4211ba45f2889e3e` (`pipeline/faces/b6636_frozen_rule.py`)
- `meta.json` sha256: `d4055b21d1207ce6a6aac19b75616dda8831b974def5dd587277d9a6b6df3f07`
- Line for every commit: `tests/faces.shapes-left-out`
- Render: single process (`render_b6713_six_stills.mjs`), `rough 19.7s` + `film 128.7s`, `errors=0`, no sheet made.

## Results (Misses Outside `± 1 px` Forecast Listed First)

| Still (sha256) | Eye (`cx,cy`) | Exact Judge (rows) | Scaled (`IPD_copy/IPD_still`) | Verdict (`±3 px` vs blind `[lo..hi]`) | Frozen Rule (rows, branch) | `Rule - Exact` | Forecast (`±1 px`) |
|---|---|---|---|---|---|---:|---|
| `vince_film_zero.png` (`1e14bba35ef9`) | L (VR) (`297,164`) | 23 (`148..170`) | 23.14 (`1.0061`) | NOT TOLD APART (`23..24`) | 18 (`153..170`, `white-over-iris`) | -5 | **MISS** (forecast `22..24`) |
| `vince_film_a.png` (`39e660c9766b`) | L (VR) (`297,164`) | 20 (`151..170`) | 20.12 (`1.0061`) | NOT TOLD APART (`23..24`) | 18 (`153..170`, `white-over-iris`) | -2 | **MISS** (forecast `19..21`) |
| `vince_rough_zero.png` (`ef760c8e868e`) | R (VL) (`132,162`) | 22 (`151..172`) | 21.61 (`0.9824`) | NOT TOLD APART (`22..24`) | 24 (`148..171`, `iris-at-lid`) | +2 | **MISS** (forecast `21..23`) |
| `vince_rough_zero.png` (`ef760c8e868e`) | L (VR) (`302,162`) | 22 (`149..170`) | 21.61 (`0.9824`) | NOT TOLD APART (`23..24`) | 24 (`147..170`, `iris-at-lid`) | +2 | **MISS** (forecast `21..23`) |
| `donnie_film_nf0.png` (`798a948a0168`) | R (VL) (`161,181`) | 18 (`173..190`) | 18.00 (`1.0000`) | **LESS OPEN** (`22..23`) | 20 (`171..190`, `iris-at-lid`) | +2 | **MISS** (exact `18` vs `19` approx; diff `+2`) |
| `donnie_rough_nf0.png` (`a17fb82a7156`) | L (VR) (`315,185`) | 19 (`172..190`) | 19.00 (`1.0000`) | NOT TOLD APART (`22..25`) | 17 (`174..190`, `iris-at-lid`) | -2 | **MISS** (forecast `18..20`) |
| `vince_film_zero.png` (`1e14bba35ef9`) | R (VL) (`131,164`) | 23 (`151..173`) | 23.14 (`1.0061`) | NOT TOLD APART (`22..24`) | 23 (`149..171`, `iris-at-lid`) | +0 | within 1 px |
| `vince_film_a.png` (`39e660c9766b`) | R (VL) (`131,164`) | 22 (`153..174`) | 22.13 (`1.0061`) | NOT TOLD APART (`22..24`) | 21 (`151..171`, `iris-at-lid`) | -1 | within 1 px |
| `vince_rough_a.png` (`2499b2bd7e2c`) | R (VL) (`132,162`) | 22 (`153..174`) | 21.61 (`0.9824`) | NOT TOLD APART (`22..24`) | 21 (`151..171`, `iris-at-lid`) | -1 | within 1 px |
| `vince_rough_a.png` (`2499b2bd7e2c`) | L (VR) (`302,162`) | 21 (`151..171`) | 20.63 (`0.9824`) | NOT TOLD APART (`23..24`) | 21 (`150..170`, `iris-at-lid`) | +0 | within 1 px |
| `donnie_film_nf0.png` (`798a948a0168`) | L (VR) (`315,180`) | 19 (`172..190`) | 19.00 (`0.99998`, `18.9996`) | boundary (`19` vs `22-3=19`) | 19 (`172..190`, `iris-at-lid`) | +0 | within 1 px |
| `donnie_rough_nf0.png` (`a17fb82a7156`) | R (VL) (`161,185`) | 19 (`172..190`) | 19.00 (`1.0000`) | NOT TOLD APART (`22..23`) | 20 (`170..189`, `iris-at-lid`) | +1 | within 1 px |

## Notes on Misses and Cause

- `vince_film_zero.png L (VR)` (`-5 px`) and `vince_film_a.png L (VR)` (`-2 px`): exact-judge raycast confirms the upper lid lifts to row `148` (`zero`) and `151` (`(a)`), matching our paper raycast to the pixel; the frozen rule's `white-over-iris` upward walk stops at row `153` on both because rows `148..152` of the exposed upper sclera lie in deep cast shadow (`L = 4.1..69.9` vs sclera peak `L = 239.7` at `y=155`).
- `vince_rough_zero.png` (`+2` on both eyes): upper lid shadow is dark enough on rough that `iris-at-lid` walks 2–3 px above the exact top edge (`148` vs `151`, `147` vs `149`).
- `donnie_film_nf0.png` & `donnie_rough_nf0.png`: actual built-body weights at `night.first` frame 0 are `eyeBlinkLeft/Right = 0.1655`, `eyeLookDownLeft/Right = 0.053503`, `eyeLookInLeft = 0.069324`, `eyeLookInRight = 0.06991`. The `+2` (`donnie_film_nf0 R`) and `-2` (`donnie_rough_nf0 L`) frozen-rule misses are both on the upper edge (`171` vs `173` and `174` vs `172`). If Donnie's B6655 (b) bound (`2 + worst built-rest rule miss`) is taken on `night.first` tick 0 (`2 + 2 = 4 px`), `donnie_film_nf0 R` (`18.00`) sits on the `22 - 4 = 18` boundary (`NOT TOLD APART`); at the standing `±3 px` bound, `donnie_film_nf0 R` (`18.00`) reads `LESS OPEN` and `donnie_film_nf0 L` (`18.9996`, `19` raw) sits on the `19` boundary.
