# B6465 (3) — Forecast Before Read-Only File Run (Tip `0743e0b4`)

Forecast pushed BEFORE running any script or code lookup. By file alone, no trial, no head file changed, no draw.

## (3)(a) `mouthSmileRight` / `mouthSmileLeft` Upper-Lid Rim Deltas (Rough vs Film) & Build Step

- **Method**: On `0743e0b4` film and rough, collect the front skin (`_PART == 0`) upper-lid rim vertices across both eyes (`L` and `R`) and report how many carry a non-zero delta (`|d| > 1e-6 m`) and the largest delta (`|d|` and `dY` in mm) in `mouthSmileRight` and `mouthSmileLeft`. Then check our build scripts (`pipeline/` / `scripts/`) for the step (name and line) that zeroes or omits upper-lid deltas in rough's smile shape, or report `NOT READ` if not in our tree.
- **Forecast**:
  - Film's `mouthSmileRight` / `mouthSmileLeft` will have non-zero upper-lid rim deltas peaking around `~0.8–1.5 mm` (since `mouthSmileRight * 0.78 = +0.930 mm` at the right pupil column in `40db1f2ce`).
  - Rough's `mouthSmileRight` (and likely `mouthSmileLeft`) will have `0` (or very few / near-zero) upper-lid rim vertices carrying a delta at the right pupil column, either due to a spatial mask/clamp on the rough morph transfer or a zeroed upper-lid band in the rough head build script (or `NOT READ` if the script is not in this worktree).

## (3)(b) Rough Tier Lower-Lip Rim Per-Shape Table at the Three Places (`x = -18.0, -13.0, +0.5 mm`) & Least `sal_laughLowerRow` Weight

- **Method**: Same read-only evaluation as `40db1f2ce` on `0743e0b4:public/assets/men/sal-head.rough.glb` at `F1.03` peak, reporting every active shape's `+Y` share in mm at `x = -18.0`, `-13.0`, `+0.5 mm`, the `over = lipCrest - teethTop` at `sal_laughLowerRow = 0.50` and `0.75`, and the least weight `w_min` by sum where all three places clear (`over <= 0`, naming no value for placing).
- **Forecast**:
  - Rough's lower-lip rim will follow a similar per-shape pattern (`jawOpen`, `mouthLowerDown`, `mouthSmile`, `mouthFrown` pulling down `-6 to -9 mm`, `mouthShrugLower` lifting `+0.2 to +1.0 mm` near the middle), with `w_min` falling roughly in `0.50–1.00` (depending on rough's exact lower-teeth height vs lip crest).

## (3)(c) Film Lower-Lip Rim vs Lower Row Top Edge with `mouthShrugLower = 0` (By Sum)

- **Forecast** (subtracting `mouthShrugLower` shares `0.000`, `+0.203`, `+0.872 mm` from `40db1f2ce`):
  - At `w = 0.50`: `x = -18.0 mm` stays `+0.07 mm` over; `x = -13.0 mm` drops from `+1.00` to `~+0.80 mm` over; `x = +0.5 mm` drops from `+0.54` to `~-0.33 mm` (clears!).
  - At `w = 0.75`: `x = -18.0 mm` stays `-0.56 mm` (cleared); `x = -13.0 mm` drops from `+0.35` to `~+0.15 mm` over; `x = +0.5 mm` drops from `-0.38` to `~-1.25 mm` (cleared).
  - Least `sal_laughLowerRow` weight with `mouthShrugLower = 0` will drop from `0.8826` to **`~0.80–0.81`** (`x = -13.0 mm` still binding).
