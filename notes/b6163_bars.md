# B6163: Sal Rough Eyeball v30 Second Placement — Bars & Forecast

Branch: `scratch/sal-rough-eyeball-v30-try2` (cut from `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`; closed trial `scratch/sal-rough-eyeball-v30` left untouched at `18e41089b`).
Build step: `scripts/mend_sal_rough_eyeball_v30_try2.py` (committed beside `public/assets/men/sal-head.rough.glb`) patches ONLY the 48 bytes of vertex `30` (`POSITION` and `NORMAL`) in-place on `eyeball_L.001` to `(-1.80, -10.05, 16.60) mm` (`r = 19.489 mm`, unit radial normal `(-0.0924, -0.5157, 0.8518)`) and on `eyeball_R.001` to `(2.00, -12.45, 17.45) mm` (`r = 21.529 mm`, unit radial normal `(0.0929, -0.5783, 0.8105)`).

## Bars

- **Bar 1 (Winding)**: Both `eyeball_L.001` and `eyeball_R.001` read `428 of 428` outward triangles (`0` inward) by `dot(face_normal, face_center - bbox_mid) > 0`.
- **Bar 2 (Scope)**: Only vertex `30` (`POSITION` and `NORMAL`) on `eyeball_L.001` and `eyeball_R.001` change in `public/assets/men/sal-head.rough.glb` (48 bytes in-place, strictly within existing accessor `min`/`max`); all other bytes of the file stay identical to `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`.
- **Bar 3 (Budget)**: `public/assets/men/sal-head.rough.glb` stays `3,397,200 B` (`+0 B`, `0` new points, `0` new triangles).
- **Bar 4 (Full Blink Guard)**: `0` eyeball leak at `blink_full` (`w = 1.0`).
- **Bar 5 (Pin Rows Untouched)**: Both sha256-pin rows (`tests/scene.sal.collar-cap.test.ts` and `tests/head.sal-b4038-laugh-lower-row.test.ts`) stay untouched; no pin written.
- **Bar 6 (Other Tracked Files)**: Every other tracked file (aside from `notes/b6163_bars.md`, `scripts/mend_sal_rough_eyeball_v30_try2.py`, and `public/assets/men/sal-head.rough.glb`) stays byte-for-byte identical to `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`.
- **Sliver Bar (B6163 (3))**: `|grad_ndcZ| <= 0.00050 / px` on all front-facing triangles among the 9 incident triangles (`[22..26, 46..49]`) on both balls in both seat presets (`night.first` and `hand.before-draw`, `seat_70` `1760x990`).
  - Reason (from the lid gap alone): under `seat_70` (`near = 0.05 m`, `far = 60 m`, eye `~0.90 m`), the geometric depth gap between the front lower-lid skin and the eyeball behind it is `>= 0.000346 ndcZ` across `smile`, `laugh_peak`, `cards`, and `blink_full`; holding every front-facing triangle to `|grad_ndcZ| <= 0.00050 / px` caps a `0.5 px` MSAA depth-plane extrapolation at `<= 0.00025 ndcZ`, strictly below the lid gap.
  - Dropped from B6156 paper: (a) the `0.00060 / px` bound on back-facing triangles (dropped because `FrontSide` back-face culling discards back-facing triangles before rasterization, so they cannot draw or bleed into MSAA subsamples); (b) the `0.25 px` width floor (dropped because width alone does not cause MSAA depth bleed when `|grad_ndcZ|` is bounded by the lid gap).
- **Front-Lid-Skin Bar (B6163 (4))**: `0` cell px over `24` on the front lid skin in all six seat poses (`rest`, `blink_half`, `blink_full`, `smile`, `laugh_peak`, `cards`).

## Forecast (Seat `70°`, `1760x990`, Rough Tier, Six Poses)

- **Front lid skin (`px over 24`, bar `0`)**: `0` samples of the 9 triangles over the front lid skin and `0` cell px over `24` in all six poses (`rest`, `blink_half`, `blink_full`, `smile`, `laugh_peak`, `cards`).
- **Inside the eye's opening (`px over 24`, reported as a count)**:
  - `rest`: `2 to 5` cell px over `24`
  - `blink_half`: `2 to 5` cell px over `24`
  - `blink_full`: `0` cell px over `24`
  - `smile`: `0` cell px over `24`
  - `laugh_peak`: `0` cell px over `24`
  - `cards`: `0` cell px over `24`
