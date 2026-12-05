"""Vince's rest eye, measured by one rule on a sheet's tile and on a render framed as that tile.

  python3 pipeline/heads/vince/eye_measure.py <picture> [x0 y0 x1 y1] [--mask <out.png>]

The picture (or the box of it) is a 1200 x 896 frame of the head from the front: F2's rest tile, or the right half of
blind pack A. The same rule is run on both, with no number that belongs to one of them:

  iris      the dark blob (largest channel under 105 of 255) nearest each side's middle inside the eye band
            (rows 0.39 to 0.50 of the frame's height, columns 0.33 to 0.67 of its width), every row and column of it
            filled between its ends (a lit spot on the iris is iris)
  pupils    the middle of each iris blob's box; their distance is the measure every size is a share of
  opening   the iris with the white of the eye joined to it (blue over red above 0.73, largest channel over 100;
            clay skin is under 0.72), less any thread thinner than 5 pixels; then each row of it runs on at both ends
            while blue over red stays above 0.70, at most 9 pixels (the white's shaded ends: on F2's tile the white is 0.84, the skin and
            the lid line beside it 0.40 to 0.66). Both pictures are enlarged by 4 first, so an edge is read to a quarter
            pixel: its box's width, and its height as the middle one of its columns' heights over the middle third of that width
  whites    from the iris's box to the opening's box on the outer side and on the inner side; the mean sRGB of the white
            (the opening less the iris, two pixels in from every edge) and of the iris (two pixels in)
  eye line  the line through the middles of the two openings' boxes
  bag       under each opening's middle (a band 0.16 of the pupils' distance wide), from 0.12 to 0.42 of that
            distance under the opening's middle: the row where the smoothed brightness is least, if it is brighter
            by 4 of 255 or more both over and under that row; none if not
  rim       the mean sRGB of every pixel in a box 0.66 wide and 0.44 high (shares of the pupils' distance) about each
            opening's middle that is not opening and not brow (largest channel 105 or more); and, for the light, the mean
            of a brow-to-hairline box on the forehead (0.30 wide, 0.10 high, 0.62 over the eye line)

Prints one JSON object: sizes as shares of the pupils' distance, the two eyes and their mean (his right eye first:
the picture's left).
"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

args = [a for a in sys.argv[1:]]
mask_out = None
if "--mask" in args:
    i = args.index("--mask"); mask_out = args[i + 1]; del args[i:i + 2]
im = Image.open(args[0]).convert("RGB")
if len(args) >= 5:
    im = im.crop(tuple(int(x) for x in args[1:5]))
UP = 4                                                     # both pictures are enlarged by 4 first, so an edge is read to a quarter pixel
im = im.resize((im.size[0] * UP, im.size[1] * UP), Image.BICUBIC)
A = np.asarray(im).astype(float)
H, W, _ = A.shape
mx, mn = A.max(2), A.min(2)
lum = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
dark = mx < 105
white = (A[:, :, 2] / np.maximum(A[:, :, 0], 1) > 0.73) & (mx > 100)
shaded = (A[:, :, 2] / np.maximum(A[:, :, 0], 1) > 0.70) & (mx > 100)
band = np.zeros((H, W), bool)
band[int(0.39 * H):int(0.50 * H), int(0.33 * W):int(0.67 * W)] = True


def hull(m):
    """the blob with every row and every column of it filled between its ends, twice over (a lit spot on the iris is iris)."""
    m = m.copy()
    for _ in range(2):
        for axis in (1, 0):
            c = np.cumsum(m, axis=axis)
            tot = c.max(axis=axis, keepdims=True)
            m = m | ((c > 0) & (c < tot))
    return m


lab, n = ndi.label(dark & band)
eyes = []
for half in (0, 1):
    best, bd = None, 1e9
    cx0 = (0.43 if half == 0 else 0.57) * W
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(ys) < 60 * UP * UP or (xs.mean() < W / 2) != (half == 0):
            continue
        d = abs(xs.mean() - cx0) + abs(ys.mean() - 0.44 * H) - 0.02 * len(ys) / UP
        if d < bd:
            best, bd = i, d
    iris = hull(lab == best)
    ys, xs = np.nonzero(iris)
    ibox = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    seed = iris | (white & band)
    seed = ndi.binary_closing(seed, iterations=UP)
    l2, _ = ndi.label(seed)
    opening = ndi.binary_fill_holes(l2 == l2[int(ys.mean()), int(xs.mean())])
    opening = ndi.binary_opening(opening, structure=np.ones((3, 3), bool), iterations=2 * UP)      # a thread of pale pixels out of the eye is not eye
    l3, _ = ndi.label(opening)
    opening = l3 == l3[int(ys.mean()), int(xs.mean())]
    reach = int(0.0075 * W)                                # no farther than 0.0075 of the frame's width (9 pixels of the 1200)
    for r in np.nonzero(opening.any(1))[0]:                # the white's shaded ends: each row runs on while it is still more white than skin
        xs_ = np.nonzero(opening[r])[0]
        a_, b_ = xs_[0], xs_[-1]
        while a_ > 0 and shaded[r, a_ - 1] and xs_[0] - a_ < reach:
            a_ -= 1
        while b_ < W - 1 and shaded[r, b_ + 1] and b_ - xs_[-1] < reach:
            b_ += 1
        opening[r, a_:b_ + 1] = True
    opening = ndi.binary_opening(opening, structure=np.ones((3, 3), bool), iterations=UP)
    l3, _ = ndi.label(opening)
    opening = l3 == l3[int(ys.mean()), int(xs.mean())]
    oy, ox = np.nonzero(opening)
    obox = (ox.min(), oy.min(), ox.max() + 1, oy.max() + 1)
    eyes.append(dict(iris=iris, ibox=ibox, opening=opening, obox=obox,
                     pupil=((ibox[0] + ibox[2]) / 2, (ibox[1] + ibox[3]) / 2), mid=((obox[0] + obox[2]) / 2, (obox[1] + obox[3]) / 2)))
ipd = float(np.hypot(eyes[1]["pupil"][0] - eyes[0]["pupil"][0], eyes[1]["pupil"][1] - eyes[0]["pupil"][1]))
out = {"picture": args[0], "box": args[1:5] if len(args) >= 5 else None, "pupilsApartPx": round(ipd / UP, 2), "eyes": []}
paint = np.asarray(im).copy()
for e in eyes:
    cx, cy = e["mid"]
    third = (e["obox"][2] - e["obox"][0]) // 3
    tall = float(np.median(e["opening"][:, e["obox"][0] + third:e["obox"][2] - third].sum(0)))
    # the bag's lower edge
    x0, x1 = int(cx - 0.08 * ipd), int(cx + 0.08 * ipd)
    r0, r1 = int(cy + 0.12 * ipd), int(cy + 0.42 * ipd)
    prof = ndi.gaussian_filter1d(lum[r0:r1, x0:x1].mean(1), 2.0 * UP)
    lo = int(np.argmin(prof))
    bag = r0 + lo if (0 < lo < len(prof) - 1 and prof[lo:].max() - prof[lo] >= 4.0 and prof[:lo].max() - prof[lo] >= 4.0) else None
    # the rim
    bx0, bx1, by0, by1 = int(cx - 0.33 * ipd), int(cx + 0.33 * ipd), int(cy - 0.22 * ipd), int(cy + 0.22 * ipd)
    box = np.zeros((H, W), bool); box[by0:by1, bx0:bx1] = True
    rim = box & ~ndi.binary_dilation(e["opening"], iterations=2 * UP) & ~dark
    row = {"openingWide": round((e["obox"][2] - e["obox"][0]) / ipd, 4), "openingHigh": round(tall / ipd, 4), "irisWide": round((e["ibox"][2] - e["ibox"][0]) / ipd, 4),
           "bagUnderEyeLine": None if bag is None else round((bag - cy) / ipd, 4), "rimMeanSrgb": [round(float(A[:, :, k][rim].mean()), 1) for k in range(3)],
           "px": {"opening": [round(v / UP, 2) for v in e["obox"]], "iris": [round(v / UP, 2) for v in e["ibox"]], "high": round(tall / UP, 2), "bagRow": None if bag is None else round(bag / UP, 2), "rimPixels": int(rim.sum() / UP / UP)}}
    outer_left = cx < W / 2                                 # his right eye is the picture's left: its outer corner is on the left
    wl, wr = (e["ibox"][0] - e["obox"][0]) / ipd, (e["obox"][2] - e["ibox"][2]) / ipd
    row["whiteOutsideIris"], row["whiteInsideIris"] = (round(wl, 4), round(wr, 4)) if outer_left else (round(wr, 4), round(wl, 4))
    wh = e["opening"] & ~ndi.binary_dilation(e["iris"], iterations=2 * UP) & ndi.binary_erosion(e["opening"], iterations=2 * UP)
    row["whiteMeanSrgb"] = [round(float(A[:, :, k][wh].mean()), 1) for k in range(3)]
    row["irisMeanSrgb"] = [round(float(A[:, :, k][ndi.binary_erosion(e["iris"], iterations=2 * UP)].mean()), 1) for k in range(3)]
    out["eyes"].append(row)
    paint[e["opening"] & ~e["iris"]] = (0, 200, 255); paint[e["iris"]] = (255, 0, 200)
    if bag is not None:
        paint[bag, x0:x1] = (0, 255, 0)
    paint[by0, bx0:bx1] = paint[by1, bx0:bx1] = (255, 255, 0); paint[by0:by1, bx0] = paint[by0:by1, bx1] = (255, 255, 0)
ey = (eyes[0]["mid"][1] + eyes[1]["mid"][1]) / 2; exm = (eyes[0]["mid"][0] + eyes[1]["mid"][0]) / 2
f = (slice(int(ey - 0.67 * ipd), int(ey - 0.57 * ipd)), slice(int(exm - 0.15 * ipd), int(exm + 0.15 * ipd)))
fh = [round(float(A[:, :, k][f].mean()), 1) for k in range(3)]
out["foreheadMeanSrgb"] = fh
paint[f] = (paint[f] * 0.7 + np.array([255, 255, 0]) * 0.3).astype(np.uint8)
mean = {}
for k in ("openingWide", "openingHigh", "irisWide", "bagUnderEyeLine", "whiteOutsideIris", "whiteInsideIris"):
    v = [e[k] for e in out["eyes"] if e[k] is not None]
    mean[k] = round(sum(v) / len(v), 4) if len(v) == 2 else None
rimm = [round((out["eyes"][0]["rimMeanSrgb"][k] + out["eyes"][1]["rimMeanSrgb"][k]) / 2, 1) for k in range(3)]
mean["rimMeanSrgb"] = rimm
for k in ("whiteMeanSrgb", "irisMeanSrgb"):
    mean[k] = [round((out["eyes"][0][k][i] + out["eyes"][1][k][i]) / 2, 1) for i in range(3)]
mean["rimOverForehead"] = [round(rimm[k] / fh[k], 4) for k in range(3)]
out["mean"] = mean
if mask_out:
    Image.fromarray(paint).resize((W // UP, H // UP), Image.BILINEAR).save(mask_out)
print(json.dumps(out, indent=1))
