"""Vince's head: the fold round each eye (the crease over the upper lid, the crease under the bag), read off a front pair.

  python3 lid_measure.py <pair picture: the sheet's rest tile left, the head's still right, each 1200x896 in the front frame> [overlay.png]

From a middle point in each eye's mound, rays go out every 15 degrees (0 = toward his left, 90 = up). On each ray the
darkest place between NEAR and FAR mm (FAR_UP on the upper rays, short of the brow) is the fold. Written for each ray: where it lies (mm from the middle; x his left,
z over the eye line), its brightness (linear Y) over the brightest skin within BESIDE mm outside it and inside it, and
its colour. "thisLessSheetMm" is how much farther out the head's fold lies than the sheet's on the same ray.
Rays within 30 degrees of the eye line are left out: the opening and the corners lie on them.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw

MM = 0.612                       # mm a pixel in the front frame
CX, CZ = 600 - 0.2 / MM, 448 - 38.666 / MM   # the pixel of x 0, z 0 (the middle of the eye line)
MID = {"L": (52.0, -2.0), "R": (-52.0, -4.0)}
ANGLES = [a for a in range(0, 360, 15) if 30 < a % 180 < 150]
NEAR, FAR, FAR_UP, BESIDE = 14.0, 40.0, 34.0, 7.0


def lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def sample(im, x, z):
    """mean of a 3x3 patch at a place in mm"""
    px, py = int(round(CX + x / MM)), int(round(CZ - z / MM))
    return im[py - 1:py + 2, px - 1:px + 2].reshape(-1, 3).mean(0)


def folds(im):
    out = {}
    for eye, (mx, mz) in MID.items():
        rows = []
        for a in ANGLES:
            ca, sa = np.cos(np.radians(a)), np.sin(np.radians(a))
            rs = np.arange(NEAR, FAR, 0.3)
            rgb = np.array([sample(im, mx + r * ca, mz + r * sa) for r in rs])
            Y = (lin(rgb) * [0.2126, 0.7152, 0.0722]).sum(1)
            ok = (rs < (FAR_UP if a < 180 else FAR)) & (rs >= NEAR + 1.5) & (rs <= FAR - 1.5)
            k = int(np.argmin(np.where(ok, Y, np.inf)))
            o = Y[(rs > rs[k]) & (rs <= rs[k] + BESIDE)].max(); i = Y[(rs < rs[k]) & (rs >= rs[k] - BESIDE)].max()
            rows.append({"deg": a, "atMm": [round(float(mx + rs[k] * ca), 1), round(float(mz + rs[k] * sa), 1)], "outMm": round(float(rs[k]), 1),
                         "overSkinOutside": round(float(Y[k] / o), 3), "overSkinInside": round(float(Y[k] / i), 3), "srgb": [round(float(v), 1) for v in rgb[k]]})
        out[eye] = rows
    return out


if __name__ == "__main__":
    pair = np.asarray(Image.open(sys.argv[1]).convert("RGB"), dtype=float)
    sheet, this = folds(pair[:, :1200]), folds(pair[:, 1200:2400])
    res = {}
    for eye in MID:
        res[eye] = [{"deg": s["deg"], "sheet": s, "this": t, "thisLessSheetMm": round(t["outMm"] - s["outMm"], 1)} for s, t in zip(sheet[eye], this[eye])]
    print(json.dumps(res, indent=1))
    if len(sys.argv) > 2:
        im = Image.open(sys.argv[1]).convert("RGB"); d = ImageDraw.Draw(im)
        for off, f in ((0, sheet), (1200, this)):
            for eye in MID:
                for r in f[eye]:
                    px, py = off + CX + r["atMm"][0] / MM, CZ - r["atMm"][1] / MM
                    d.ellipse([px - 2, py - 2, px + 2, py + 2], outline=(0, 255, 0))
        im.save(sys.argv[2])
