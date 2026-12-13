# B7485 (3)–(4) Pre-Start Forecast — Per-Shape Share of Vince Upper-Lip Split (`1.84` / `1.89 mm`) & Sample-Place Check

- Status: **FORECAST PUSHED BEFORE START** (`STATED`).
- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/`, `tests/`, and all head/mouth files untouched).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Standalone script (outside `tests/` and `src/`): `tools/b7481_vince_upper_lip_per_shape.ts`.
- Command (`1` process, unit alone, no page, no browser, loads both Vince GLBs once, writes nothing): `timeout 3 ./node_modules/.bin/tsx tools/b7481_vince_upper_lip_per_shape.ts`.
- Scope of (4): printing `ecy`, `uRestY`, `lRestY`, and all 10 upper-lip sample `(y, z)` places per tier fits easily inside the same ONE process and `3.0 s` bound (`< 1 ms` added).

## (i) Expected Shapes Carrying the Split & Per-Shape Share Bands (`STATED`)

- `jawOpen` (`0.36` at `A`, `0.32` at `C`): primary suspect (coarse-mesh bleed across the lip seam pulling rough upper lip downward).
  - At `A`: `film` `-0.30..+0.10 mm`, `rough` `-2.00..-0.80 mm`, share (`film - rough`) `+0.80..+1.80 mm`.
  - At `C`: `film` `-0.27..+0.09 mm`, `rough` `-1.78..-0.71 mm`, share `+0.71..+1.60 mm`.
- `mouthUpperUpLeft` + `mouthUpperUpRight` (`0.14` each at `A`, `0.28` each at `C`):
  - At `A`: `film` `+1.20..+2.20 mm` combined, `rough` `+1.00..+2.20 mm` combined, share `-0.20..+0.30 mm`.
  - At `C`: `film` `+2.40..+4.40 mm` combined, `rough` `+2.00..+4.40 mm` combined, share `-0.40..+0.60 mm`.
- `mouthSmileLeft` + `mouthSmileRight` (`1.00` each at `A` and `C`) & `mouthStretchLeft` + `mouthStretchRight` (`0.45` each at `A` and `C`):
  - Combined at `A` and `C`: `film` `-1.50..+0.50 mm`, `rough` `-1.80..+0.50 mm`, combined share `-0.30..+0.60 mm`.
- `mouthLowerDownLeft` + `mouthLowerDownRight` (`0.20` each at `A`, `0.40` each at `C`):
  - Combined at `A`: `film` `-0.30..+0.30 mm`, `rough` `-0.30..+0.30 mm`, share `-0.20..+0.20 mm`.
  - Combined at `C`: `film` `-0.60..+0.60 mm`, `rough` `-0.60..+0.60 mm`, share `-0.40..+0.40 mm`.
- All other non-zero shapes (`browInnerUp`, `eyeSquintL/R`, `cheekSquintL/R`, `noseSneerL/R`, any `eyeLook*`/`eyeBlink*`):
  - Each `-0.25..+0.25 mm` on both tiers; combined share `-0.20..+0.40 mm`.
- Sample-place check `(4)`: `|uRestY_film - uRestY_rough| <= 1.0 mm` (if `> 0.5 mm`, the 10 samples sit at vertically shifted heights on the face).

## (ii) Expected Sum of Shares (`STATED`)

- Because `deformMesh` is linear (`base + sum(weight * target)`), the exact sum of all non-zero shapes' `film - rough` shares on the 10 upper-lip samples must match **`+1.84 mm` (`± 0.02 mm`)** at `A` and **`+1.89 mm` (`± 0.02 mm`)** at `C`.

## (iii) Wall Time Forecast & Bound (`STATED`)

- Low: **`0.4 s`**, high: **`2.4 s`**, bound (25% over high): **`3.0 s`** (`1` process).
