#!/usr/bin/env python3
"""The eye in profile, read off a picture of the head seen from its left side (the face looks to the picture's left) on
the proofs' light grey ground. Fixed rule, the same for a sheet's tile and for a render.

  python3 profile_measure.py <picture> [x0 y0 x1 y1] [--mask out.png]

  outline    in each row the first pixel from the left that is not the ground (the ground: within 14 of the mean of the
             picture's top-left 40 x 40 pixels in every channel)
  tip        the outline's leftmost point in rows 0.50 to 0.75 of the picture's height
  nose root  going up the outline from the tip, its rightmost point before it has turned forward again by 4 pixels
             (the brow): its column is the measure's zero
  eye        in a box from 4 to 150 pixels behind the root's column and from 60 pixels over to 70 under the root's row:
             white where blue over red is above 0.73 and the brightest channel above 100 (threads removed, the rows run
             on to 0.70 as eye_measure.py does); iris where the brightest channel is under 80 and the pixel lies within
             3 pixels of the white. The eye is the white's largest piece with the iris pieces that touch it.
  front      the eye's leftmost column, counted from the root's column
  opening    the eye's box: long, high
  irisBand   the iris's longest run along a row
Sizes are printed in pixels and as shares of unit (default 167 pixels, the pupils' distance of the same pack's front view).
"""
import json
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

args = [a for a in sys.argv[1:] if not a.startswith("--")]
mask_out = sys.argv[sys.argv.index("--mask") + 1] if "--mask" in sys.argv else None
if mask_out:
    args.remove(mask_out)
unit = float(sys.argv[sys.argv.index("--unit") + 1]) if "--unit" in sys.argv else 167.0
if "--unit" in sys.argv:
    args.remove(sys.argv[sys.argv.index("--unit") + 1])
im = Image.open(args[0]).convert("RGB")
if len(args) >= 5:
    im = im.crop(tuple(int(v) for v in args[1:5]))
A = np.asarray(im).astype(float)
H, W = A.shape[:2]
g = A[:40, :40].reshape(-1, 3).mean(0)
ground = (np.abs(A - g) < 14).all(-1)
first = np.where((~ground).any(1), (~ground).argmax(1), W)
r0, r1, r2, r3 = int(0.28 * H), int(0.48 * H), int(0.50 * H), int(0.75 * H)
tip_row = r2 + int(first[r2:r3].argmin())
root_row = tip_row
for y in range(tip_row, r0, -1):                    # up the nose from its tip until the outline has turned forward again by 4 pixels
    if first[y] > first[root_row]:
        root_row = y
    if first[y] < first[root_row] - 4:
        break
root = int(first[root_row])
brow_row = r0 + int(first[r0:root_row].argmin())
x0, x1, y0, y1 = root + 4, root + 150, root_row - 60, root_row + 70
B = A[y0:y1, x0:x1]
mx = B.max(-1); br = B[..., 2] / np.maximum(B[..., 0], 1)
white = ndi.binary_opening((br > 0.73) & (mx > 100), np.ones((3, 3)))
lab, n = ndi.label(white)
if n == 0:
    sys.exit("no white found")
sizes = ndi.sum(white, lab, range(1, n + 1))
white = lab == 1 + int(np.argmax(sizes))
for y in np.where(white.any(1))[0]:                 # each row runs on at both ends while still nearly white
    xs = np.where(white[y])[0]
    for x, d in ((xs[0], -1), (xs[-1], 1)):
        k = 0
        while 0 <= x + d < white.shape[1] and br[y, x + d] > 0.70 and mx[y, x + d] > 100 and k < 9:
            x += d; white[y, x] = True; k += 1
near = ndi.binary_dilation(white, iterations=3)
dark = mx < 80
lab, n = ndi.label(dark)
iris = np.zeros_like(dark)
for i in range(1, n + 1):
    if (near & (lab == i)).any():
        iris |= lab == i
iris &= ndi.binary_dilation(white, iterations=30)   # a lash line running off along the lid is not the iris
eye = white | iris
ys, xs = np.where(eye)
runs = 0
for y in np.where(iris.any(1))[0]:
    row = iris[y]; d = np.diff(np.r_[0, row.astype(int), 0]); runs = max(runs, int((np.where(d == -1)[0] - np.where(d == 1)[0]).max()))
out = {"picture": args[0], "box": args[1:5] if len(args) >= 5 else None, "unitPx": unit,
       "rootColumn": root, "rootRow": root_row, "browRow": brow_row, "tipRow": tip_row,
       "noseOutFromRootPx": int(root - first[tip_row]),
       "px": {"eyeFrontBehindRoot": int(xs.min() + x0 - root), "openingLong": int(xs.max() - xs.min() + 1), "openingHigh": int(ys.max() - ys.min() + 1), "irisBand": runs},
       "whiteMeanSrgb": [round(float(v), 1) for v in B[white].mean(0)]}
out["share"] = {k: round(v / unit, 4) for k, v in out["px"].items()}
print(json.dumps(out))
if mask_out:
    M = np.asarray(im).copy()
    M[y0:y1, x0:x1][white] = (0, 200, 255); M[y0:y1, x0:x1][iris] = (255, 0, 200)
    M[:, root] = (0, 255, 0)
    for y in range(H):
        if first[y] < W:
            M[y, first[y]] = (255, 255, 0)
    Image.fromarray(M).save(mask_out)
