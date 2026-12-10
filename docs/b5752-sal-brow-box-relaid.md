# B5752 — Re-Laid Brow-to-Lid Box (Pupil-Centered, Both Eyes Alike)

## Status
Words-only specification committed and pushed BEFORE any B5752 read.
No bar is moved (`0.79` to `0.84`). Every record using this box is named as a **re-laid measure** and keeps the **old box** numbers beside it.

## Old Box (Frame-Centered, for comparison only)
- View: Sal at rest, close, `640 x 640`, camera `[0, 1.32, 0.85] -> [0, 1.26, -0.62]`, `fov 14 deg`, `hand.before-draw`, `seed 1987`, `tick 1260`, `temper 0`, `idle`, `dart=0`.
- Box size: `124 x 108` px with a `7 px` outer ring.
- Old viewer-right box: `x = [377..500]`, `y = [146..253]`.
- Old viewer-left mirrored box: `x = [140..263]`, `y = [146..253]`.

## Re-Laid Box (Eye-Pupil-Centered, Both Sides Alike)
- Same view, same `124 x 108` px box size, same `7 px` outer ring, same sRGB luminance (`0.2126 R + 0.7152 G + 0.0722 B`) patch-mean / outer-ring-mean ratio, and same bar (`0.79` to `0.84`).
- For each eye (viewer-left and viewer-right independently):
  1. Locate the eye's pupil center `(cx, cy)` in image pixels (centroid of dark pupil pixels in the eye ROI, `lum < 60`, or dark iris/pupil centroid on Brandon's raw mesh where eyes are baked into the head).
  2. Center the `124 x 108` px box horizontally on `round(cx)`:
     - `x0 = round(cx) - 62`, `x1 = x0 + 123` (width `124` px).
  3. Place the box vertically at the exact same offset above the pupil center as the old box (`274 - 146 = 128` px top, `274 - 253 = 21` px bottom):
     - `y0 = round(cy) - 128`, `y1 = y0 + 107` (height `108` px).
- Both viewer-left and viewer-right use the identical rule relative to their own pupil center `(cx, cy)`.

## Ruling Rule (B5752)
- Read both sides under this re-laid box on `ae31794f1` (base film) and on Brandon's raw film file untouched, alongside the old-box numbers.
- If viewer-right still reads `> 0.84` under this re-laid measure, the row stays **NOT MET** by name, with the cause named as Brandon's file's own brow placement.
