# B6483 (6) / B6498 (4): Sal `mouthSmile` Lower-Lid Closure on Film vs Rough GLBs

Status: **MEASURED** (read-only GLB morph-target vertex read; no file, weight, or head changed).
Repo: `agent/tripo-heads-in-game` (`c6afede2f05a744a56fac20bff3817c676bd317c`); line: `tests/faces.shapes-left-out`.

## Method
Read `public/assets/men/sal-head.film.glb` and `public/assets/men/sal-head.rough.glb` directly. For each eye (`L`, `R`), located the eyeball centre from the `eyeball_L` / `eyeball_R` node translation (`IOD = 82.64 mm`, scale `94.0 / IOD`), selected the 4 closest upper-lid rim vertices and 4 closest lower-lid rim vertices on the front skin within `|x - cx| < 4 mm` of the pupil column, and summed vertical displacement `d_open = d_up - d_lo` (negative = closes eye) in `px @ IOD=94` at morph weight `1.0`.

## Four Lid Rows Read (MEASURED, `px @ IOD=94` at weight `1.0`)

| Row | Rest 4-vert lid gap | `mouthSmile` (`L`/`R`) | `cheekSquint` (`L`/`R`) | `eyeSquint` (`L`/`R`) | `eyeBlink` (`L`/`R`) |
|---|---:|---:|---:|---:|---:|
| `sal-head.film.glb` **L** | `13.60` | **`-2.40`** (`up +0.00, lo +2.40`) | `-0.94` (`up +0.65, lo +1.60`) | `-3.19` (`up +0.80, lo +3.99`) | `-13.38` |
| `sal-head.film.glb` **R** | `13.65` | **`-1.90`** (`up +1.27, lo +3.18`) | `-0.81` (`up +1.05, lo +1.86`) | `-2.25` (`up +0.70, lo +2.94`) | `-12.37` |
| `sal-head.rough.glb` **L** | `12.82` | **`-5.45`** (`up +0.00, lo +5.45`) | `-1.37` (`up +0.08, lo +1.45`) | `-1.06` (`up +0.93, lo +1.99`) | `-12.38` |
| `sal-head.rough.glb` **R** | `12.83` | **`-7.07`** (`up +0.00, lo +7.07`) | `-0.12` (`up +0.41, lo +0.53`) | `-0.39` (`up +1.01, lo +1.40`) | `-13.03` |

## Contribution at F1.03 Peak (`tick 251`: `mouthSmile L 0.949 / R 0.851`, `cheekSquint 1.000`, beat `eyeSquint 0.425 / 0.350`)
- **`mouthSmileLeft`**: film `-2.27 px` vs rough **`-5.17 px`** (`+2.90 px` extra closure on rough).
- **`mouthSmileRight`**: film `-1.62 px` vs rough **`-6.01 px`** (`+4.39 px` extra closure on rough).
- **`cheekSquintLeft`**: film `-0.94 px` vs rough `-1.37 px` (`+0.43 px` extra on L).
- **`cheekSquintRight` + `eyeSquintLeft/Right`**: all close rough **less** than film (rough `cheekSquintRight -0.12` + `eyeSquintRight -0.14` = `-0.26 px` total).

**B6523 (2) withdrawal (2:46 PM MT Dec 11):** The film numbers above read stale checkout `8998bf131` (`dd4b91b2`) rather than tip `0743e0b4` (`a461f884`), and the claim that rough's `mouthSmile` closes Sal more than film is withdrawn; on `0743e0b4`, the ruled raycast stands at film `6.900 / 5.650 mm` and rough `5.650 / 6.900 mm` at weight `1.0`.
