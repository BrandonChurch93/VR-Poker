# B6472 (3)–(4) — Read-Only Origin Lookup & Lower-Row Room Results (`0743e0b4`)

Forecast pushed first at `cedd1d87d`. By file alone, no head file changed, no draw.

## (3) Origin of Film `mouthSmileRight` Upper-Lid Rim Lift (`+1.196 mm` on 29/30 Points)

- Binary search across all 75 commits in `git rev-list a523cca8b -- public/assets/men/sal-head.film.glb`:
  - Parent commit **`a8a05bd708`**: film `mouthSmileRight` upper-right lid max `+Y` delta = **`0.000 mm`**.
  - First commit WITH the lift: **`f89b5ffd8a`** (`Mon Dec 7 21:34:34 2026`, *"B2844: carry Sal l75_new open-eye/squeeze lid split on d568e754a (no rough brow darkening) + B2814/B2844 rows"*): film `mouthSmileRight` upper-right lid max `+Y` delta jumped to **`+1.200 mm`** (pure `+Y`, `[0.0, +1.196, 0.0] mm` at `v=1929`, unchanged through `a523cca8b` and `0743e0b4`).
- Script name and line: **no build script was committed in `f89b5ffd8a`** (commit touched only `public/assets/men/sal-head.film.glb`, `public/assets/men/sal-head.rough.glb`, and `tests/head.sal-b2814-l75-lid-split.test.ts`, predating B5245 (3)'s Dec 9 rule to commit each mend script beside its GLB), so the script file and line are **`NOT READ`** in git.
- Note: a later scratch commit `c1d356cb1` (`pipeline/heads/sal/step12_laugh_lid_symmetry.py`, Dec 9) trimmed that pre-existing lift (`keep = 0.62`, max `-0.456 mm`), but `c1d356cb1` is not in `0743e0b4`.

## (4) Lower-Lip Rim vs `teeth_lower` Top Room (`room = teethTop - lipCrest`, mm; `+` = Clear/Visible, `-` = Lip Over Teeth)

### `F1.03` Peak (`tick=224`)

| Tier | `sal_laughLowerRow` `w` | `x = -18.0 mm` | `x = -13.0 mm` | `x = +0.5 mm` | `min` of 3 |
|:---|---:|---:|---:|---:|---:|
| Film | `0.50` | `-0.070` | `-1.004` | `-0.543` | **`-1.004`** |
| Film | `0.75` | `+0.562` | `-0.348` | `+0.382` | **`-0.348`** |
| Film | `0.90` | `+0.942` | `+0.046` | `+0.937` | **`+0.046`** |
| Film | `1.00` | `+1.195` | `+0.308` | `+1.307` | **`+0.308`** |
| Rough | `0.50` | `-0.448` | `-0.408` | `-0.536` | **`-0.536`** |
| Rough | `0.75` | `+0.527` | `+0.726` | `+0.788` | **`+0.527`** |
| Rough | `0.90` | `+1.112` | `+1.407` | `+1.581` | **`+1.112`** |
| Rough | `1.00` | `+1.502` | `+1.861` | `+2.111` | **`+1.502`** |

### `D2.10` Hold (Tracking Exact Lower-Lip Rim Edges)

| Tier | `sal_laughLowerRow` `w` | `x = -18.0 mm` | `x = -13.0 mm` | `x = +0.5 mm` | `min` of 3 |
|:---|---:|---:|---:|---:|---:|
| Film | `0.50` | `-1.758` | `-1.496` | `-0.479` | **`-1.758`** |
| Film | `0.75` | `-1.114` | `-0.713` | `+0.444` | **`-1.114`** |
| Film | `0.90` | `-0.728` | `-0.243` | `+0.998` | **`-0.728`** |
| Film | `1.00` | `-0.471` | `+0.071` | `+1.367` | **`-0.471`** |
| Rough | `0.50` | `-2.797` | `-1.500` | `-0.648` | **`-2.797`** |
| Rough | `0.75` | `-1.762` | `-0.358` | `+0.675` | **`-1.762`** |
| Rough | `0.90` | `-1.140` | `+0.327` | `+1.469` | **`-1.140`** |
| Rough | `1.00` | `-0.726` | `+0.784` | `+1.998` | **`-0.726`** |

### One Shared Weight `w` + One Scale `s` on Rough's `sal_laughLowerRow` Giving Both Tiers the Same Minimum Room at `F1.03` Peak

- Linear slopes `room(w) = a + b*w` at the binding column on `F1.03` peak:
  - Film (`x = -13.0 mm`): `room_film(w) = -2.3157 + 2.6237 * w` (clears at `w = 0.8826`).
  - Rough (`x = -18.0 mm`): `room_rough(w_eff) = -2.3991 + 3.9016 * w_eff` (clears at `w_eff = 0.6149`).
- Matching both tiers' minimum room across the three places (`w_eff = s * w`):
  - At **`w = 0.90`**, rough scale **`s = 0.6962`** (`w_eff = 0.6266`) gives both tiers **`min room = +0.046 mm`** (film `[+0.94, +0.05, +0.94]`, rough `[+0.05, +0.17, +0.13]`).
  - At **`w = 1.00`**, rough scale **`s = 0.6939`** (`w_eff = 0.6939`) gives both tiers **`min room = +0.308 mm`** (film `[+1.19, +0.31, +1.31]`, rough `[+0.31, +0.47, +0.49]`).
  - Across the entire clearing range `w in [0.8826, 1.00]`, the matching scale is **`s = 0.694–0.697`** (`~0.695`).
- All results fell inside the pre-run forecast (`cedd1d87d`).
