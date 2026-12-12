# B6789 Printout: Donnie Open-Cards 4-Still Judge (`frameNum = 1260`), (4)(a)-(b), and (5)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Branch: `scratch/faces-b6720-pitchlid-trial-a` (nothing offered, placed, or laid; no `src/` line beyond `1345832c`; frozen rule untouched at `644c10d0e`, `pipeline/faces/b6636_frozen_rule.py` sha256 `2e94fadb0ade37bde50da701eb3d0d0fac9f02b9b78945d8427eb4e4d7276fc5`).
- Nothing is called MET.

## 1. B6789 (3): Donnie Open-Cards 4 Stills (`hand.whole`, seed `1987`, `frameNum = 1260`) — Both Judges (MEASURED)

Tree commit: `1345832c3ceb9849b6adf5700fd51812d202ff01`.
`film` pair drawn once without `--disable-dev-shm-usage` under `timeout 240`: **`173.2 s`, `errors=0`, `EXIT_CODE=0`**.
Post-draw: `/` `2,460 MB` free, `/dev/shm` `1,803 MB` free, `free -m` `4,350 MB` available RAM.

All 4 stills have `eyeBlinkLeft = eyeBlinkRight = 0.000000`, `eyeLookDownLeft = eyeLookDownRight = 0.450000`:

| Still (sha256 12) | Same bytes | Eye `(cx, cy)` | Exact judge (rows) | Diff vs before | Frozen rule (rows, branch) |
|---|---|---|---|---:|---|
| `donnie_film_cards_f1260_before.png` (`a38174d08dfc`) | — | R `(164,191)` / L `(312,191)` | `23 (174..196)` / `22 (174..195)` | — | `23 (173..195, white-over-iris)` / `22 (174..195, white-over-iris)` |
| `donnie_film_cards_f1260_guard.png` (`a38174d08dfc`) | **YES** (0 byte diff) | R `(164,191)` / L `(312,191)` | `23 (174..196)` / `22 (174..195)` | `0 / 0 px` | `23 (173..195, white-over-iris)` / `22 (174..195, white-over-iris)` |
| `donnie_rough_cards_f1260_before.png` (`5c210ee79736`) | — | R `(164,192)` / L `(312,191)` | `22 (174..195)` / `21 (174..194)` | — | `22 (173..194, white-over-iris)` / `21 (174..194, white-over-iris)` |
| `donnie_rough_cards_f1260_guard.png` (`5c210ee79736`) | **YES** (0 byte diff) | R `(164,192)` / L `(312,191)` | `22 (174..195)` / `21 (174..194)` | `0 / 0 px` | `22 (173..194, white-over-iris)` / `21 (174..194, white-over-iris)` |

- Exact judge call on both tiers: **NOT TOLD APART** (`0 px` diff, `0` differing bytes).
- Forecast miss: pre-draw forecast (`c1f47f34c`) predicted `film 14..18 px` and `rough 13..17 px` (too low; Donnie's `eyeLookDown = 0.45` morph only drops his opening `1 px` from rest `24/23` film, `23/22` rough). The `0 px` / `0` differing bytes / `NOT TOLD APART` forecast held.

## 2. B6789 (4)(a) & (4)(b) (By File, No Draw)

- **(4)(a) Forecast and build proof**:
  - Same bytes on the `rough` pair were forecast before draw in `c1f47f34c` (`pipeline/faces/b6768_donnie_forecast_and_tree.md`: `0 px` diff, `0` differing bytes, `NOT TOLD APART` on both tiers).
  - Print showing the guard's build was the one drawn (MEASURED):
    - `before` bundle `/dev/shm/dist_b6425_tip/assets/index-CRvgW2hP.js`: `4,724,252` bytes, sha256 `95ff36aef53f` — does NOT contain `Sal:!0,Vince:!1,Donnie:!1`.
    - `guard` bundle `/dev/shm/dist_b6749_guard/assets/index-D6Pev_uu.js`: `4,724,327` bytes, sha256 `391f98b23f9f` — DOES contain `Sal:!0,Vince:!1,Donnie:!1`.
    - In the B6768 page-number scan on those same two dist folders (`hand.whole` seed `1987`), `dist_b6749_guard` zeroed Donnie's `eyeBlink` at `f = 1200` (`0.017969 -> 0`), `1212` (`0.129182 -> 0`), `1216/1220` (`0.35 -> 0`), and `1224` (`0.255649 -> 0`), while at `f = 1260` `downL = 0.45` already gave `downEquiv = 0.405 >= 0.35`, so both builds output `eyeBlink = 0`.
- **(4)(b) Donnie's rest pairs (`donnie_{film,rough}_nf0.png` vs `donnie_{film,rough}_nf0_guard.png`)**:
  - **Correction / miss**: my 10:10 PM mail mis-stated `0.2586` from memory; the actual page numbers in `/dev/shm/b6713_six_stills/meta.json` (`0743e0b4`) are **`eyeBlinkLeft = 0.1655`, `eyeBlinkRight = 0.1655`**, `eyeLookDownLeft = eyeLookDownRight = 0.053503`, `eyeLookUpLeft = 0` (both tiers). Under the guard (`pipeline/faces/b6749_stills/meta.json`, `1345832c`): **`eyeBlinkLeft = 0`, `eyeBlinkRight = 0`**, `eyeLookDownLeft = eyeLookDownRight = 0.053503`, `eyeLookUpLeft = 0` (both tiers).
  - `0.1655` is the **standing `pitchLid` lid**, NOT a blink under way (`blinkAt = 0` at `night.first` frame 0).
  - How `+5` and `+4 px` square with `"16 of 16 rest eyes are not told apart"`: they compare two different pairs. `+5 / +4 px` is **`guard` (`1345832c`) vs `before` (`0743e0b4`)** (`film`: `19 -> 24` R `+5`, `19 -> 23` L `+4`; `rough`: `18 -> 23` R `+5`, `18 -> 22` L `+4`). `"16 of 16 rest eyes are not told apart"` is **`guard` (`1345832c`) vs the B6655 (b) approved copy bounds** (`Sal ±6`, `Vince ±3`, `Donnie ±3`). Before the guard, Donnie's `18 px` rough rest eyes fell below `22..23 ±3` (`TOLD APART` from copy); the `+5 / +4 px` lift is what brought Donnie's 4 rest eyes into `22..24 px` (`NOT TOLD APART` from copy).

## 3. B6789 (5): Cheapest Read Telling Sheet's Making from Page's for (a)–(g)

- **(a)** Read the raw 5x5 RGB patch at the right-eye outer corner of `donnie_rough_nf0.png` vs `donnie_rough_nf0_guard.png` directly (no sheet) to confirm the specks are in the `0743e0b4` page PNG and absent in the guard PNG; part: **faces** (`0743e0b4` standing `eyeBlink = 0.1655`) + **Donnie's rough head** (`donnie-head.rough.glb`).
- **(b)** Open `donnie_rough_nf0.png` and `donnie_film_nf0.png` directly at the eye crop (no sheet) to confirm the dark stepped rough iris vs brown-ring film iris is in the raw page PNGs; part: **Donnie's head builder / rough-tier asset & renderer**.
- **(c)** Open `sal_rough_rest_before.png` and `sal_film_rest_before.png` directly at the eye crop (no sheet) to confirm the ragged rough lid/iris is in the raw page PNG; part: **Sal's head builder / rough-tier asset & renderer**.
- **(d)** Read a horizontal RGB profile across the nose bridge of raw `sal_film_rest_before.png` and `vince_film_rest.png` (no sheet) to confirm the pale band is in the raw page PNGs; part: **Sal's and Vince's head builders / room lighting**.
- **(e)** Open raw `vince_film_rest.png` vs `vince_rough_rest.png` around the cigar/stick and eye band (no sheet) to confirm the softness/smearing is in the raw `film` page PNG (16-pass summed film render vs rough); part: **engine/renderer (`film` 16-pass render)** + **Vince's prop/scene**.
- **(f)** Open raw `donnie_film_nf0.png` at the lower-lid pixels (no sheet) to confirm the smudge/dots sit in the raw `film` page PNG; part: **Donnie's head builder (`donnie-head.film.glb`) / engine (`film` render)**.
- **(g)** Read RGB values inside the iris of raw `vince_film_rest.png` and `vince_rough_rest.png` (no sheet) to confirm the flat dark iris/pupil sits in the raw page PNGs; part: **Vince's head builder** (`vince-head.{rough,film}.glb`).
