# B6241 (4) Words & Forecast: Lower-Lid Edge Straightness Over Close `x 96..150` at Laugh Peak

Date: Fri Dec 11 2026 (MT)
Branch: `scratch/sal-film-b6241-lid-curve-paper` (cut from `85817524f`; `scratch/sal-film-b2844-lower-lid` untouched at `85817524f`)
Scope: Pure-Python read in `/dev/shm` (`0 MB` written to `/`, no draw, no build).

## What Is Read
1. **Rendered cells already standing on `/dev/shm`** (`sal_film_5row_20261211.png`, Row 3 laugh peak, close cells for base `0743e0b4e` vs make `aa08566ce`):
   - Extract the lower lid's upper boundary (dark eye / sclera transition to lower-lid skin) column-by-column across close `x = 96..150` (viewer-left eye, `eyeball_R`).
   - Compute the greatest perpendicular/vertical distance (in **px**) from the straight chord joining the edge at `x = 96` to `x = 150`.
2. **Head geometry from the two GLB files** (`0743e0b4e:public/assets/men/sal-head.film.glb` vs `aa08566ce:public/assets/men/sal-head.film.glb`, read via `git cat-file blob`):
   - Evaluate the lower-lid rim vertices on `eyeball_R` (viewer-left, corresponding to close `x 96..150`) and `eyeball_L` at laugh peak (`F1.03` frame 124 weights).
   - Compute each file's greatest distance from the straight chord joining the two ends of the rim (in **mm on the head** and **px** at `L72_PX_PER_MM = 5.42 px/mm`), and list every vertex moved by `aa08566ce` along that span with exact `dy` in mm and px.

## Forecast
1. **Make (`aa08566ce`) IS straighter than base (`0743e0b4e`) over `x 96..150`**:
   - Because `aa08566ce` pulled the `cheekSquint` / `eyeSquint` lower-lid rim vertices toward the straight chord `y_line(x)` between the eye corners (reducing RMS `spreadPx` from `1.42 px` to `0.241 px` on `R`), the make's greatest distance from the straight chord will drop from **`~2.5–3.5 px` (`~0.5–0.7 mm`) on base** down to **`~0.4–1.0 px` (`~0.08–0.20 mm`) on make** — confirming `x2`'s enlarged observation of a flatter/straighter lower edge across close `x 96..150`.
2. **Moved vertices**: only the lower-lid rim and its immediate 1–2 ring neighbors on `cheekSquintRight` / `eyeSquintRight` (and mirrored left) moved, by up to `~0.5–0.8 mm` (`~2.5–4.5 px`), with `0` movement on rest `POSITION` or other morph targets.
3. **Disk forecast**: current `/` `1,256 MB` free; forecast low **`1,255 MB`** (`>= 1,225 MB` floor, `0 MB` run files on `/`).
