# B6524 (4) — Pre-Run Method & Forecast: One Eye/Cheek-Roll Reader on F1 Copy vs Film & Rough (`0743e0b4`)

Pushed before reading the F1 copy or running the reader. No draw, no make, no weight or file changed, nothing placed, offered, or laid.

## Inputs (All Already Held + Temporary Copy of F1 Under `/dev/shm`, Deleted After)
- Laughing cells:
  - F1 copy (laughing face panel in `references/approved/VR Poker - R4 F1 - 2400x1792.png`, copied temporarily to `/dev/shm/brandon_sal/b6524/` and deleted after).
  - Film `F1.03` peak close (`0743e0b4`): `/dev/shm/brandon_sal/b6485/stills/close13_film_F103_base.png` (`320x240`).
  - Rough `F1.03` peak close (`0743e0b4`): `/dev/shm/brandon_sal/b6485/stills/close13_rough_F103_base.png` (`320x240`).
- Control (rest cells):
  - F1 copy (rest face panel in `VR Poker - R4 F1 - 2400x1792.png`, temporary copy deleted after).
  - Film rest close (`0743e0b4`): `/dev/shm/brandon_sal/b6269/stills/film_before.png` (`640x640`).
  - Rough rest close (`0743e0b4`): `/dev/shm/brandon_sal/b6269/stills/rough_before.png` (`640x640`).

## Single Shared Reader Definition (All 6 Cells, Scaled to `px @ IOD = 94`)
1. **Scale (`IOD_px`)**: Distance between viewer-left and viewer-right pupil/iris centers in image pixels; all lengths scaled by `94.0 / IOD_px`.
2. **Seen eye width (`w_px`)**: Horizontal span `[x0, x1]` between inner and outer canthus of the visible eye slit (bounded by upper and lower lid rims).
3. **Slit heights (`h_q1`, `h_pupil`, `h_q3`)**: Vertical opening height between upper lid rim and lower lid rim at `x = x0 + 0.25*(x1 - x0)` (viewer-left quarter), at the pupil column `x_p`, and at `x = x0 + 0.75*(x1 - x0)` (viewer-right quarter).
4. **Cheek roll height under the lower lid (`roll_crest_from_lid_px`, `roll_band_px`, and `roll_y_from_eye_px`)**: Along a `±2 px@94` strip centered on the pupil column below the lower-lid rim (`y_lid`), measure the distance from `y_lid` to the lit infraorbital cheek-roll crest (`y_crest - y_lid`) and to the infraorbital crease trough below it (`y_trough - y_lid`), plus `y_crest - y_eye` (where `y_eye` is the pupil-center baseline) so rest-to-laugh upward rise of the cheek roll is directly comparable.

## Pre-Run Forecast
- **Rest control**: F1 rest copy, film rest, and rough rest will all measure open eyes (`h_pupil ≈ 10..14 px@94`, `w ≈ 27..35 px@94`), with film and rough within `~2..3 px` of F1 rest.
- **Laughing peak**:
  - F1 laughing copy will read as narrow squeezed slits (`h_pupil ≈ 2..5 px@94`, `h_q1, h_q3 ≈ 1..4 px@94`) with the cheek roll pushed high up under the lower lid.
  - Film and rough `F1.03` peak (`0743e0b4`) will read substantially taller (`h_pupil ≈ 7..10 px@94`, `~3..6 px` taller than F1 copy), with film and rough within `~1..2 px` of each other and the cheek roll lower than on F1 copy.
- **Sum (shapes & weights, no make)**: Reaching the F1 copy's slit height on `0743e0b4` will require raising `eyeSquintLeft/Right` (currently `0.00` at `F1.03`) to `~0.35..0.60` and/or `cheekSquintLeft/Right` (`0.60 -> ~0.85..1.00`) and/or `eyeBlinkLeft/Right` (`0.00 -> ~0.20..0.40`).
- **Standing rows expected to turn**: `tests/faces.laugh-squeeze.test.ts` (`minRatio 0.536`), `tests/scene.sal.b2617-laugh-eye-opening.browser.test.ts` (`mid height in [16.0%, 26.0%] of width`), `tests/scene.sal.b2712-laugh-pupil-hidden.browser.test.ts`, and `tests/faces.sal-laugh-iris.test.ts` / `tests/head.sal-b2814-l75-lid-split.test.ts`.
