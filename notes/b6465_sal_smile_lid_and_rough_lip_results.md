# B6465 (3) — Read-Only File Results: Smile Upper-Lid Deltas, Rough Lower-Lip Rim, and Film `mouthShrugLower = 0` (`0743e0b4`)

Forecast pushed first at `b585fe893`. By file alone, no trial, no head file changed, no draw.

## (3)(a) `mouthSmileRight` & `mouthSmileLeft` Upper-Lid Rim Points (Rough vs Film, `0743e0b4`)

| Tier | Shape (Eye Upper Rim) | Rim Points | Non-Zero (`> 0.001 mm`) | Largest `|d|` (mm) | `dY` at Largest (mm) |
|:---|:---|---:|---:|---:|---:|
| Film | `mouthSmileRight` (R) | `30` | **`29`** | **`1.196`** | **`+1.196`** (`v=1929`) |
| Film | `mouthSmileLeft` (L) | `36` | `10` | `0.464` | `-0.464` (`v=9584`) |
| Rough | `mouthSmileRight` (R) | `28` | **`5`** | **`0.340`** | **`-0.340`** (`v=340`) |
| Rough | `mouthSmileLeft` (L) | `33` | `9` | `0.407` | `-0.407` (`v=1309`) |

- Note: Rough `mouthSmileRight`, rough `mouthSmileLeft`, and film `mouthSmileLeft` all carry `0.000 mm` at the central pupil column and only small downward (`-0.34` to `-0.46 mm`) deltas near the outer corner; film `mouthSmileRight` alone lifts `29/30` right upper-rim vertices upward by up to `+1.196 mm` (`+0.930 mm` at `w = 0.78` in the pupil column).
- Build step that leaves rough's at `0.000` there (name and line): **`NOT READ`** (`pipeline/blender/build_head.py` is not in this tree, and no script under `scripts/` or `pipeline/blender/sal/` zeroes `mouthSmile*` on rough's upper lid).

## (3)(b) Rough Tier Lower-Lip Rim Per-Shape Table at the Three Places (`F1.03` Peak, `0743e0b4` Rough)

| Shape | Weight `w` | `x = -18.0 mm` (mm) | `x = -13.0 mm` (mm) | `x = +0.5 mm` (mm) |
|:---|---:|---:|---:|---:|
| `jawOpen` | `0.22` | `-2.985` | `-2.918` | `-3.475` |
| `mouthLowerDownRight` | `0.25` | `-2.113` | `-1.960` | `-1.021` |
| `mouthLowerDownLeft` | `0.22` | `-0.103` | `-0.205` | `-0.928` |
| `mouthSmileRight` | `0.78` | `-1.711` | `-1.627` | `-0.874` |
| `mouthSmileLeft` | `0.78` | `-0.104` | `-0.237` | `-0.909` |
| `mouthFrownRight` | `0.40` | `-1.408` | `-1.008` | `-0.074` |
| `mouthFrownLeft` | `0.40` | `0.000` | `0.000` | `-0.099` |
| `mouthShrugLower` | `0.60` | **`+0.351`** | **`+0.429`** | **`+0.889`** |
| `sal_cigarClench` | `1.00` | `0.000` | **`+0.273`** | **`+0.486`** |
| `cheekSquintRight` | `0.60` | `+0.030` | `+0.023` | `+0.005` |
| `cheekSquintLeft` | `0.60` | `-0.010` | `-0.009` | `+0.005` |
| **SUM of shapes (`net dY`)** | — | **`-8.052`** | **`-7.238`** | **`-5.995`** |

- Rough rim vs `teeth_lower` top edge (`over = lipCrest - teethTop`) and least `sal_laughLowerRow` weight by sum (naming no value for placing):
  - `x = -18.0 mm`: `@0.50` **`+0.448 mm`** (`-87.52` vs `-87.96 mm`), `@0.75` `-0.527 mm`, clears at **`w >= 0.6149`** (binding of the three).
  - `x = -13.0 mm`: `@0.50` **`+0.408 mm`** (`-87.34` vs `-87.75 mm`), `@0.75` `-0.726 mm`, clears at `w >= 0.5899`.
  - `x = +0.5 mm`: `@0.50` **`+0.536 mm`** (`-86.91` vs `-87.44 mm`), `@0.75` `-0.788 mm`, clears at `w >= 0.6012`.
  - Least weight clearing all three places on rough: **`w >= 0.6149`**.

## (3)(c) By Sum on Film (`0743e0b4`) with `mouthShrugLower = 0` and All Else As It Stands

- `x = -18.0 mm`: `@0.50` **`+0.070 mm`** (`-88.61` vs `-88.68 mm`), `@0.75` `-0.562 mm`, clears at `w >= 0.5276` (unchanged).
- `x = -13.0 mm`: `@0.50` **`+0.800 mm`** (`-88.47` vs `-89.27 mm`), `@0.75` **`+0.144 mm`**, clears at **`w >= 0.8050`** (down from `0.8826`, still binding).
- `x = +0.5 mm`: `@0.50` **`-0.333 mm`** (`-88.26` vs `-87.92 mm`, cleared!), `@0.75` `-1.257 mm`, clears at `w >= 0.4101` (down from `0.6467`).
- All results fell inside the pre-run forecast (`b585fe893`).
