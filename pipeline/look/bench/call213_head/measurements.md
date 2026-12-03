# Call 213 (M127) Head Benchmark Measurements

All colour rows report **median sRGB** and **CIE L* of that exact median sRGB colour** (Rec.709 D65; never mixing median sRGB with linear-mean L*).
Catchlight counts are measured strictly inside the pupil's dark component (flood-fill interior holes enclosed by pupil dark, excluding white sclera and upper eyelid).

## GLB Comparison (Call 213 vs b1867823 Baseline)

| Build | SHA-256 | Size (MB) | Verts | Triangles | Draws (prims) | Head Shapes |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| b1867823 film | `dfe29544adfbb12b1a01eb3475ae1e66f89c689460210a1e1e6a55b056d3bfa3` | 6.91 | 19202 | 36170 | 10 | 68 |
| Call 213 film | `ebd6fbda9f5a3e4de978c403edb010621c3bc3eddc0dfd089a4ca5aa2442979d` | 6.92 | 19282 | 36330 | 10 | 68 |
| b1867823 rough | `69c0a892b2a21daa4c7d3084bdcbfcbdf7de04732ec9a114c90c0956e24b84d3` | 2.42 | 9327 | 17183 | 10 | 53 |
| Call 213 rough | `e42e0be48e7e4de65436ccf17939a5eef046103468c7ef1beabe478909500118` | 2.42 | 9408 | 17351 | 10 | 53 |

## Colour Measurements (Median sRGB & L* of Median Colour)

| Region | Film Median sRGB | Film Hex | Film L* | Rough Median sRGB | Rough Hex | Rough L* |
| --- | --- | --- | ---: | --- | --- | ---: |
| skin_forehead | [230, 171, 153] (3600 px) | #e6ab99 | 74.98 | [230, 172, 154] (3600 px) | #e6ac9a | 75.24 |
| hair_temple | [94, 82, 75] (1275 px) | #5e524b | 35.83 | [95, 83, 76] (1254 px) | #5f534c | 36.25 |
| brow | [96, 85, 78] (1651 px) | #60554e | 36.99 | [96, 85, 78] (1654 px) | #60554e | 36.99 |
| cigar_body | [84, 64, 52] (2311 px) | #544034 | 28.90 | [83, 64, 52] (2267 px) | #534034 | 28.78 |
| cigar_band_white_gold | [238, 220, 196] (370 px) | #eedcc4 | 88.61 | [237, 220, 195] (371 px) | #eddcc3 | 88.51 |
| cigar_ash | [109, 107, 106] (381 px) | #6d6b6a | 45.37 | [109, 107, 106] (381 px) | #6d6b6a | 45.37 |
| cigar_ember_lit | [248, 110, 41] (182 px) | #f86e29 | 62.73 | [248, 110, 41] (182 px) | #f86e29 | 62.73 |
| mouth_interior_open_laugh | [3, 2, 2] (1815 px) | #030202 | 0.61 | [3, 2, 2] (1724 px) | #030202 | 0.61 |
| sclera_player | [178, 180, 179] (135 px) | #b2b4b3 | 73.13 | [184, 185, 185] (125 px) | #b8b9b9 | 75.07 |
| iris_player | [81, 62, 54] (5444 px) | #513e36 | 28.01 | [83, 62, 55] (5368 px) | #533e37 | 28.27 |
| cigar_ember_lamp_out | [184, 75, 15] (719 px) | #b84b0f | 45.98 | — | — | — |

## Eye Catchlight (Strictly Inside Pupil Dark, Player Seat Camera 1.2 m +8 deg)

| Tier | Eye | Pupil Dark (px) | Catchlight px (strictly in pupil) | Median Lum | Max Lum |
| --- | --- | ---: | ---: | ---: | ---: |
| film | viewer_left_eye_Sal_R | 602 | 61 | 187.1 | 195.0 |
| film | viewer_right_eye_Sal_L | 679 | 62 | 186.9 | 193.6 |
| rough | viewer_left_eye_Sal_R | 595 | 60 | 187.1 | 196.0 |
| rough | viewer_right_eye_Sal_L | 697 | 62 | 186.9 | 193.8 |

## Head Size Measurement (MEASURED — Not Scaled Yet)

| Source | Head Width | Shoulder Width | Head / Shoulder Ratio |
| --- | ---: | ---: | ---: |
| Built Sal GLB (`sal-head.film.glb` vs `body.json` outer sleeves) | 0.2190 m | 0.6000 m | 0.3650 |
| Built Sal GLB (`sal-head.film.glb` vs `body.json` trunk at z=1.13 m) | 0.2190 m | 0.5240 m | 0.4179 |
| Built Sal at seat (`RESULTS.md` `frame_v1.py`, head vs widest sleeves) | 0.0544 W | 0.2007 W | 0.2711 |
| Approved `V1` (`frame_v1.py`, head vs shoulder `a2`) | 212.2 px | 508.6 px | 0.4171 |
| Approved `V1` (`frame_v1.py`, head vs widest sleeves `a`) | 212.2 px | 693.6 px | 0.3059 |
| Approved `P1` (direct at 0.24H, 2400x1792) | 271 px | 545 px | 0.4972 |
| Approved `P1` (`RESULTS.md` `shares.py` outer shoulder) | — | — | 0.5122 |

Proposed uniform head scale factor (pending `/root` approval): **1.18x** (range 1.15x–1.25x: 1.13x–1.14x matches V1 seat framing; 1.20x–1.36x matches P1).
