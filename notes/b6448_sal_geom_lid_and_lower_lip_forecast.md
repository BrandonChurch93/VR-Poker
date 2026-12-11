# B6448 (3) — Forecast Before Read-Only Geometry Run (Tip `0743e0b4`)

Forecast pushed BEFORE running any GLB measurement. Read-only, by file and by sum, nothing drawn, no head file changed, scratch writes under `/dev/shm` only.

## (3)(a) Pupil-Column Lid Opening by File Alone (`0743e0b4`, Film & Rough)

- **Inputs**: `0743e0b4:public/assets/men/sal-head.film.glb` and `0743e0b4:public/assets/men/sal-head.rough.glb` (via `git cat-file blob`).
- **Poses**: Rest (all morph weights `0`) and `F1.03`'s hold (`LAUGH_MIX_BY_MAN.Sal.hold`, plus `F1.03` peak `tick=224` beside it for clarity).
- **Method**: Locate each eyeball/pupil center `(x_eye, y_eye, z_eye)` and `iod_mm` from the head file; along the vertical column `x = x_eye` in head coordinates, find the front skin (`_PART == 0`) upper-lid lower rim `y_upper` and lower-lid upper rim `y_lower` along the head's own `+Y`, compute `opening_mm = y_upper - y_lower`, and convert to px at `94 px` IOD on the head's forward line (`opening_mm * 94 / iod_mm`).
- **Forecast**:
  - **Rest**: `11.0–14.0 mm` (`12.5–15.5 px` at `94 px` IOD) on film and `10.5–13.0 mm` (`11.6–14.4 px`) on rough — within roughly `±2.0 mm` of the depth reader (`13.00 mm / 14.79 px` film, `12.00 mm / 13.27 px` rough).
  - **`F1.03` hold / peak**: `6.0–9.0 mm` (`6.8–10.2 px`) on film and `5.5–8.0 mm` (`6.1–8.8 px`) on rough.

## (3)(b) B6447 (1) Lower-Lip Rim Over Lower Teeth Row (`0743e0b4` Film)

- **Input**: `0743e0b4:public/assets/men/sal-head.film.glb` at `F1.03` peak with `sal_laughLowerRow = 0.50` and `0.75` (and at rest for decomposition).
- **Method**: In `0.5 mm` `x`-columns across the lower teeth (`_PART == 2`, `teeth_lower`), measure the top edge `y_teeth(x)` of `teeth_lower` and the crest `y_lip(x)` of the front lower-lip skin (`_PART == 0` in front of the lower teeth), compute `overhang_mm(x) = y_lip(x) - y_teeth(x)` (positive = lip stands over the lower row's top edge), identify the three break zones / peaks, and decompose `y_lip` at those three x-places into `base POSITION` (rest form) plus each active laugh morph target's exact `+Y` contribution in mm.
- **Forecast**:
  - At `sal_laughLowerRow = 0.50`, the lower lip's rim will stand above the lower teeth top edge (`+0.5 to +3.0 mm`) at three x-zones across the row.
  - At `sal_laughLowerRow = 0.75`, turning the lower row further up reduces the overhang by roughly `0.8–1.5 mm` at each of the three places.
  - The decomposition will show exact mm from `base POSITION` (rest lip crest) vs each laugh morph target (`jawOpen`, `mouthLowerDownLeft/Right`, `mouthSmileLeft/Right`, `mouthUpperUpLeft/Right`, `cheekSquintLeft/Right`, `sal_laughUpperLip`). Found, not mended; no trial.
