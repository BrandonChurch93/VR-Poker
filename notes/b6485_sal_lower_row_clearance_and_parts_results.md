# B6485 (3) — Read-Only Results: Lower-Row Rise, Upper-Row Clearance & Non-Teeth Part Motion (`0743e0b4`)

Forecast pushed first at `2cf0bd37a`. Measured on `0743e0b4` (`sal-head.film.glb` sha256 `a461f884...`, `sal-head.rough.glb` sha256 `b59581fc...`), by file alone, no head file changed, no draw.
Target weights: film `sal_laughLowerRow = 1.00`, rough `sal_laughLowerRow = 0.694` (today's baseline `w = 0.50` on both tiers).

## 1. Lower-Row Top Rise vs Today (`w = 0.50`) & Clearance to Upper Row (`teeth_upper` Bottom Minus `teeth_lower` Top)

### `F1.03` Peak (`tick=224`)

| Tier (`w_new`) | `x` (mm) | `loTop` @ `0.50` (mm) | `loTop` @ `w_new` (mm) | Rise vs `0.50` (mm) | `upBot` (mm) | Room `upBot - loTop` (mm) |
|:---|---:|---:|---:|---:|---:|---:|
| Film (`1.000`) | `-18.0` | `-88.681` | `-87.417` | **`+1.264`** | `-74.294` | **`+13.123`** |
| Film (`1.000`) | `-13.0` | `-89.270` | `-87.958` | **`+1.312`** | `-74.447` | **`+13.511`** |
| Film (`1.000`) | `+0.5` | `-87.924` | `-86.074` | **`+1.849`** | `-74.726` | **`+11.348`** |
| Rough (`0.694`) | `-18.0` | `-87.965` | `-87.208` | **`+0.757`** | `-74.996` | **`+12.212`** |
| Rough (`0.694`) | `-13.0` | `-87.750` | `-86.870` | **`+0.880`** | `-74.996` | **`+11.874`** |
| Rough (`0.694`) | `+0.5` | `-87.441` | `-86.415` | **`+1.027`** | `-76.044` | **`+10.370`** |

- Least room of the 3 places at `F1.03` peak: film **`+11.348 mm`** (`x = +0.5 mm`), rough **`+10.370 mm`** (`x = +0.5 mm`).
- Full-arch scan `[-28, +28] mm` (`0.5 mm` step): film min **`+9.470 mm`** (`x = +8.5 mm`), rough min **`+9.991 mm`** (`x = +8.0 mm`). **No crossing.**

### `D2.10` Hold

| Tier (`w_new`) | `x` (mm) | `loTop` @ `0.50` (mm) | `loTop` @ `w_new` (mm) | Rise vs `0.50` (mm) | `upBot` (mm) | Room `upBot - loTop` (mm) |
|:---|---:|---:|---:|---:|---:|---:|
| Film (`1.000`) | `-18.0` | `-83.164` | `-81.878` | **`+1.287`** | `-74.294` | **`+7.584`** |
| Film (`1.000`) | `-13.0` | `-83.797` | `-82.230` | **`+1.567`** | `-74.447` | **`+7.783`** |
| Film (`1.000`) | `+0.5` | `-83.301` | `-81.455` | **`+1.846`** | `-74.726` | **`+6.730`** |
| Rough (`0.694`) | `-18.0` | `-83.728` | `-82.924` | **`+0.804`** | `-74.996` | **`+7.928`** |
| Rough (`0.694`) | `-13.0` | `-83.622` | `-82.736` | **`+0.886`** | `-74.996` | **`+7.740`** |
| Rough (`0.694`) | `+0.5` | `-83.326` | `-82.299` | **`+1.027`** | `-76.044` | **`+6.255`** |

- Least room of the 3 places at `D2.10` hold: film **`+6.730 mm`** (`x = +0.5 mm`), rough **`+6.255 mm`** (`x = +0.5 mm`).
- Full-arch scan `[-28, +28] mm` (`0.5 mm` step): film min **`+4.619 mm`** (`x = +18.0 mm`), rough min **`+5.789 mm`** (`x = +8.5 mm`). **No crossing.**

## 2. Parts Moved by `> 0.1 mm` by `sal_laughLowerRow` (Film `w = 1.00`, Rough `w_eff = 0.694`)

| `_PART` | Anatomical Part | Film Verts `> 0.1 mm` / Total | Film Max Mag (mm) | Film `dY` / `dZ` Range (mm) | Rough Verts `> 0.1 mm` / Total | Rough Max Mag (mm) | Rough `dY` / `dZ` Range (mm) |
|:---:|:---|---:|---:|:---|---:|---:|:---|
| `0` | Skin / lips / face | `0 / 23855` | `0.000` | `[0, 0]` / `[0, 0]` | `0 / 5942` | `0.000` | `[0, 0]` / `[0, 0]` |
| `1` | Upper teeth | `0 / 804` | `0.000` | `[0, 0]` / `[0, 0]` | `0 / 154` | `0.000` | `[0, 0]` / `[0, 0]` |
| `2` | **Lower teeth** | **`804 / 804`** | **`5.285`** | `[-2.808, +5.055]` / `[-0.263, +2.101]` | **`154 / 154`** | **`5.030`** | `[-0.620, +4.806]` / `[-0.230, +1.614]` |
| `3` | Tongue | `0 / 122` | `0.000` | `[0, 0]` / `[0, 0]` | `0 / 62` | `0.000` | `[0, 0]` / `[0, 0]` |
| `4` | **Lower gum** (half of `_PART 4`) | **`162 / 324`** | **`6.030`** | `[-3.699, +5.617]` / `[0.000, +3.192]` | **`52 / 104`** | **`5.025`** | `[-1.517, +4.837]` / `[0.000, +2.269]` |
| `5` | Inner mouth cavity | `0 / 312` | `0.000` | `[0, 0]` / `[0, 0]` | `0 / 109` | `0.000` | `[0, 0]` / `[0, 0]` |

- Every number fell inside the pre-run forecast (`2cf0bd37a`). Because no crossing occurs on either tier at either pose, proceeding to B6485 (4).
