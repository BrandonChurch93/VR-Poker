# B6485 (4) — Scratch Trial (`0bf27a401`) Draw Results (`sal_laughLowerRow = 1.00` Override, No `src/faces` Edit)

Forecast pushed first at `874f1deb4`. Scratch pair built cleanly from `0743e0b4` (`scripts/build_sal_lower_row_0694_b6485.py`, commit `0bf27a401` on `scratch/sal-b2735-laugh-iris`, no file placed):
- `sal-head.film.glb`: `5,451,236 B` (byte-identical to `0743e0b4`, sha256 `a461f884...`).
- `sal-head.rough.glb`: `3,397,200 B` (exact same byte count as `0743e0b4`, `6,525` verts, `11,709` tris, `0` new points/tris, `0` protected verts touched, `0` other morph targets touched; `sal_laughLowerRow` scaled by `0.694`, max float error `0.00e+00`).

Stills saved under `/dev/shm/brandon_sal/b6485/stills/` (16 PNGs) and side-by-side sheet `/dev/shm/brandon_sal/b6485/b6485_close13_side_by_side.png`.
Base (`0743e0b4`) ran at its native runtime weight (`sal_laughLowerRow = 0`); trial (`0bf27a401`) ran with `sal_laughLowerRow = 1.00` via in-memory proof override (`0` lines of `src/faces` changed).

## Unforecast Misses vs `874f1deb4`

1. **Rough `F1.03` peak shows `0` changed pixels** in both `close13` and `seat` (forecast expected lower teeth to rise into view). At `w_eff = 0.694`, rough's head-local room at `x = +0.5 mm` is `+0.49 mm` (vs film's `+1.307 mm` at `w = 1.00`), so along the camera's sightline past the front lower lip, rough's lower teeth remain completely behind the lip rim.
2. **Rough `D2.10` hold darkens `2` pixels on the front lower-lip skin** (`close13` `(189,160)` `[167,109,77] -> [137,59,39]` and `(188,166)` `[192,129,91] -> [182,97,67]`, `max_rgb_diff = 50`; `seat` `2 px` at `x=654, y=272..274`, `max_rgb_diff = 53`), consistent with `_PART 4` lower gum (`+Z` up to `+2.269 mm`) touching the lower-lip skin at 2 pixels.

## Pixel Diff Table (Base `0743e0b4` `w=0` vs Trial `0bf27a401` `w=1.00` Override)

| View | Tier & Pose | Changed px | Max RGB Diff | Bounding Box (`x`, `y`) | Pixel Summary |
|:---|:---|---:|---:|:---|:---|
| `close13` (`320x240`) | Film `F1.03` peak | `63` | `197` | `x=[138..177], y=[151..154]` | Thin bright lower-teeth strip along center lower lip (mean RGB `[94.7, 39.6, 28.4] -> [171.4, 123.6, 96.4]`) |
| `close13` (`320x240`) | Rough `F1.03` peak | `0` | `0` | none | Lower teeth hidden behind front lower lip |
| `close13` (`320x240`) | Film `D2.10` hold | `0` | `0` | none | Lower teeth hidden behind front lower lip / cigar |
| `close13` (`320x240`) | Rough `D2.10` hold | `2` | `50` | `x=[188..189], y=[160..166]` | 2 darker reddish-brown pixels on front lower-lip skin |
| `seat` (`1280x720`) | Film `F1.03` peak | `1` | `11` | `x=[643..643], y=[268..268]` | 1 pixel at mouth center |
| `seat` (`1280x720`) | Rough `F1.03` peak | `0` | `0` | none | No change |
| `seat` (`1280x720`) | Film `D2.10` hold | `0` | `0` | none | No change |
| `seat` (`1280x720`) | Rough `D2.10` hold | `2` | `53` | `x=[654..654], y=[272..274]` | Same 2 darker pixels on front lower-lip skin |

- Outside the mouth (eyes, lids, brows, upper teeth, hair, background): **`0` changed pixels** across all 8 pairs.
