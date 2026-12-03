# Call 217 (M130) Head Benchmark Measurements

All colour rows report **median sRGB** and **CIE L* of that exact median sRGB colour** (Rec.709 D65; Standard view transform matching Call 213 `pose_stills.py`).
Catchlight counts are measured strictly inside the pupil's dark component (flood-fill interior holes enclosed by pupil dark, excluding white sclera and upper eyelid).

## GLB Summary (Call 217)

| Build | SHA-256 | Size (MB) | Verts | Triangles | Draws (prims) | Head Shapes |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Call 217 film | `ad97a8a7b8be1d97ed5160c4becfda41dfcf2752c33af3a7c370829ba9ee0807` | 6.92 | 19485 | 36610 | 10 | 68 |
| Call 217 rough | `276d0815a0a794096f12645d0c8edbfa5bd23688357e51bb09dd828a7d25d5ed` | 2.4 | 9612 | 17625 | 10 | 53 |

## Colour Measurements (Median sRGB & L* of Median Colour)

| Region | Film Median sRGB | Film Hex | Film L* | Rough Median sRGB | Rough Hex | Rough L* |
| --- | --- | --- | ---: | --- | --- | ---: |
| skin_forehead | [224, 167, 150] (4320 px) | #e0a796 | 73.34 | [224, 167, 150] (4320 px) | #e0a796 | 73.34 |
| hair_temple | [100, 85, 76] (1526 px) | #64554c | 37.35 | [101, 85, 77] (1548 px) | #65554d | 37.48 |
| brow | [108, 87, 72] (1419 px) | #6c5748 | 38.68 | [109, 87, 72] (1438 px) | #6d5748 | 38.79 |
| sclera_player | [216, 210, 203] (2104 px) | #d8d2cb | 84.49 | [217, 212, 204] (2086 px) | #d9d4cc | 85.1 |
| iris_player | [105, 83, 70] (30157 px) | #695346 | 37.17 | [106, 83, 71] (29792 px) | #6a5347 | 37.31 |
| tongue_open_laugh | [137, 93, 83] (21405 px) | #895d53 | 43.9 | — | — | — |
| mouth_interior_cavity | [9, 5, 5] (4942 px) | #090505 | 1.6 | — | — | — |
| cigar_ember_lit | [255, 64, 33] (26196 px) | #ff4021 | 57.11 | — | — | — |
| cigar_ember_lamp_out | [246, 52, 14] (18369 px) | #f6340e | 54.11 | — | — | — |
| cigar_ash | [78, 76, 75] (25908 px) | #4e4c4b | 32.47 | — | — | — |

## Eye Catchlight (Strictly Inside Pupil Dark, Player Seat Camera 1.2 m +8 deg)

| Tier | Eye | Pupil Dark (px) | Catchlight px (strictly in pupil) | Median Lum | Max Lum |
| --- | --- | ---: | ---: | ---: | ---: |
| film | viewer_left_eye_Sal_R | 2221 | 49 | 187.6 | 255.0 |
| film | viewer_right_eye_Sal_L | 2588 | 52 | 163.5 | 255.0 |
| rough | viewer_left_eye_Sal_R | 2211 | 49 | 185.9 | 255.0 |
| rough | viewer_right_eye_Sal_L | 2592 | 52 | 163.5 | 255.0 |
