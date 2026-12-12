# B6732 (3)-(5) Printout — Vince True Cards, `faces.eye-disc-drawn`, and Paper Analysis on Sal

- Branch: `scratch/faces-b6720-pitchlid-trial-a` (not offered, not laid; no head file, no weight, no test of record, and no frozen rule touched)
- Repo `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Pre-draw forecast commit (3): `9fd9541ac181c4fdd9687bf9a7695fa65297cfbc`
- Pre-run cost/forecast commit (4): `41b28b88e564be7607d98978251e8c23fc96b329`
- Untouched frozen rule (`644c10d0eed315e436bcd2dd4211ba45f2889e3e`): `pipeline/faces/b6636_frozen_rule.py` sha256 `2e94fadb0ade37bde50da701eb3d0d0fac9f02b9b78945d8427eb4e4d7276fc5`
- Vince cards `meta.json` sha256: `f907bcfcf5787ee73e0ec96ac425f5f319e901b97e4c178dcbc603f8eaaecdbe`
- Line for every commit: `tests/faces.shapes-left-out`

## 1. Misses First (MEASURED)

1. **B6732 (3) Vince cards forecast MISS**: we forecast `eyeLookDown = 0.450000`, `eyeBlink = 0.000000` before and after, `0 px` diff, and bit-for-bit identical PNGs. Reading `meta.json` first showed Vince at `hand.whole` seed `1987` frame `1222` (`lookAt = "cards"`) carries `eyeLookDown = 0.326279` (`rawDown = 0.6526`, gentler on the built seated body than `plainSeatedHead`), so before `(a)` `downEquiv = 0.2937 < PITCH_LID_MAX = 0.35` left `eyeBlink = 0.056349`, which `(a)` dropped to `0.000000`. That lifted Vince's upper lid at his cards by **`+1 px` on all 4 eyes** by the exact judge (`film R 18 -> 19, L 17 -> 18`; `rough R 17 -> 18, L 17 -> 18`). No third draw was run.
2. **B6732 (4) cost estimate**: `tests/faces.eye-disc-drawn.test.ts` finished in `140.44 s` (below our `180..320 s` estimate) with `0 MB` net growth on `/` (`4,256 MB` free before and after) and `2 MB` net delta in `/dev/shm` (`1,342 -> 1,340 MB` free).

## 2. B6732 (3) Vince Cards Stills — Both Tiers, Both Judges (MEASURED)

Single-process draw (`render_b6732_vince_cards.mjs`): `rough 38.3 s` + `film 126.4 s`, `errors=0`.

| Still (sha256) | Eye (`cx,cy`) | `eyeLookDown` / `eyeBlink` | Exact Judge (rows) | Frozen Rule `644c10d0e` (rows, branch) | `Rule - Exact` | Before -> After (Exact) |
|---|---|---|---|---|---:|---|
| `vince_film_cards_before.png` (`dd801ce9e471`) | R (VL) (`137,163`) | `0.3263` / `0.0563` | 18 (`156..173`) | 18 (`156..173`, `white-over-iris`) | +0 | — |
| `vince_film_cards_a.png` (`38a5a1e017fd`) | R (VL) (`137,163`) | `0.3263` / `0.0000` | 19 (`155..173`) | 17 (`156..172`, `white-over-iris`) | -2 | `+1 px` (rule `-1 px`) |
| `vince_film_cards_before.png` (`dd801ce9e471`) | L (VR) (`294,164`) | `0.3263` / `0.0563` | 17 (`157..173`) | 17 (`157..173`, `white-over-iris`) | +0 | — |
| `vince_film_cards_a.png` (`38a5a1e017fd`) | L (VR) (`294,164`) | `0.3263` / `0.0000` | 18 (`156..173`) | 17 (`157..173`, `white-over-iris`) | -1 | `+1 px` (rule `0 px`) |
| `vince_rough_cards_before.png` (`840863a5906c`) | R (VL) (`137,163`) | `0.3263` / `0.0563` | 17 (`156..172`) | 17 (`156..172`, `white-over-iris`) | +0 | — |
| `vince_rough_cards_a.png` (`acf786318829`) | R (VL) (`137,163`) | `0.3263` / `0.0000` | 18 (`155..172`) | 17 (`156..172`, `white-over-iris`) | -1 | `+1 px` (rule `0 px`) |
| `vince_rough_cards_before.png` (`840863a5906c`) | L (VR) (`294,164`) | `0.3263` / `0.0563` | 17 (`157..173`) | 16 (`157..172`, `white-over-iris`) | -1 | — |
| `vince_rough_cards_a.png` (`acf786318829`) | L (VR) (`294,164`) | `0.3263` / `0.0000` | 18 (`156..173`) | 16 (`157..172`, `white-over-iris`) | -2 | `+1 px` (rule `0 px`) |

## 3. B6732 (4) `tests/faces.eye-disc-drawn.test.ts` (MEASURED)

- Result: **PASS** — `10 passed | 4 expected fail (14)` in `140.44 s`.
- Donnie rough: `noseSum = 1.5 px` (`<= 2.5`), `asym = 0.027` (`<= 0.060`). Donnie film: `noseSum = 1.0 px` (`<= 2.5`), `asym = 0.036` (`<= 0.060`).
- Vince rough: Row A `maxAbsStep = 4.5 px` (`<= 7`), Row B `maxDiff = 5.1 px` (`<= 7`), `asym = 0.014` (`<= 0.060`).
- Vince film: Row A `maxAbsStep = 4.5 px` (`<= 7`), Row B `maxDiff = 2.7 px` (`<= 7`), `asym = 0.026` (`<= 0.060`).
- Expected fails (`it.fails`, unchanged): B2575 (3) ray-miss (rough `14.34/19.13` & `14.34/17.35` deg; film `15.03/16.98` & `14.66/15.54` deg) and B3107 horizontal disc share (rough `0.122`, film `0.108`).

## 4. B6732 (5) On Paper — Least Change for Sal 0 px & Harm Check (STATED / MEASURED, NO BUILD)

- **Least change to `(a)` leaving Sal's 4 rest eyes at `0 px` by the exact judge** (2 files, 4 lines, respecting no man's name in `face.ts`):
  1. `src/faces/live.ts` (next to `LAUGH_SHAKE_PITCH_LID_BY_MAN`): `export const LOOK_PITCH_LID_BY_MAN: Record<ManName, boolean> = { Sal: true, Vince: false, Donnie: false };`
  2. `src/faces/face.ts` (import `LOOK_PITCH_LID_BY_MAN` and replace line 267): `const dynamicPitch = LOOK_PITCH_LID_BY_MAN[man] ? pitch : Math.max(0, pitch - look.head.pitch);`
- **Paper forecast for all 16 rest eyes under that change**:
  - Sal (4 eyes): bit-for-bit unchanged vs pre-`(a)` baseline (`eyeBlink = 0.012289`), `0 px` exact-judge diff (`film R 28 / 29.41, L 27 / 28.36`, rule `26 / 27`; `rough R 27 / 28.20, L 26 / 27.16`, rule `23 / 23`).
  - Vince zero (4 eyes): unchanged (`film 23/23` rule `23/18`; `rough 22/22` rule `24/24`).
  - Vince rest (4 eyes): unchanged from `(a)` (`film R 22 / 22.14, L 20 / 20.12` rule `21/18`; `rough R 22 / 21.61, L 21 / 20.63` rule `21/21`).
  - Donnie `nf0` (4 eyes): unchanged from `(a)` (`film R 24 / 24.00, L 23 / 23.00` rule `23/23`; `rough R 23 / 23.00, L 22 / 22.00` rule `25/22`).
- **Does any standing check or sheet read the `+1 px` on Sal as a harm?**
  - Standing tests of record (`MEASURED`): **no** — all 14 test files run on `(a)` passed with zero failures.
  - Standing B6655 (b) by-man bound (`±6 px`, `MEASURED`): **no** — all 4 Sal rest eyes stay `NOT TOLD APART` (`film 30.46 <= 31`, `29.41 <= 30`; `rough 29.25 <= 31`, `27.16 <= 30`).
  - Direction / sheet risk (`STATED`): Sal at rest was already on the `MORE OPEN` side of his approved blind reference (`F1 rest VL [25..25]`, `VR [22..24]`). The `+1 px` moves him further in the `MORE OPEN` direction and puts both film eyes within `< 0.6 px` of crossing into `MORE OPEN` (`30.46` vs `31`, `29.41` vs `30`), which is a real directional risk if Sal's bound ever tightens or on a blind sheet read.

## 5. Found List Additions (Frozen Rule vs Exact Judge >= 2 px, Rule Untouched)

Added to found list per B6732 (6):
- `sal_film_rest_a` R (`-3 px`), L (`-2 px` at `cx=285`, `0` at `cx=286`); `sal_rough_rest_a` R (`-2 px`), L (`-3 px`).
- `donnie_rough_nf0_a` R (`+2 px`: rule `25` vs exact `23`).
- `vince_film_cards_a` R (`-2 px`: rule `17` vs exact `19`); `vince_rough_cards_a` L (`-2 px`: rule `16` vs exact `18`).
- Carried from earlier: `vince_film_zero` L (`-5 px`), `vince_film_a` L (`-2 px`), `vince_rough_zero` R & L (`+2 px`).
