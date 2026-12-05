"""Colours of the same places on the sheet's tile and on the render, read by one rule on both halves of pairs made
by compose_pack.py (pixels of a 600 x 680 half; 2 pixels a millimetre; the eye line on row 250).

    python3 pipeline/heads/donnie/measure_colour.py --rest <rest_front pair> [--laugh <laugh pair>] [--side <rest_side pair>]

Each place is a box. `dark` places (brows, mustache, hair) take the pixels of the box darker than `under` of 255
and at least 2 pixels inside that patch (so no edge pixel, half skin, is counted); `all` places take every pixel;
`light` places (teeth) take pixels lighter than `over`; `between` takes pixels in a band of lightness (the mouth's
inside). For each: the median colour, its lightness (mean of the three), its saturation (HSV, of 100) and how
many pixels were read. Lighter strands: the 90th and 10th percentile of lightness within the patch.
"""
import argparse
import colorsys
import json

import numpy as np
from PIL import Image
from scipy import ndimage

REST = {
    "browPictureLeft": dict(box=(130, 185, 262, 232), kind="dark", under=150),
    "browPictureRight": dict(box=(338, 185, 470, 232), kind="dark", under=150),
    "mustache": dict(box=(185, 385, 415, 460), kind="dark", under=150),
    "hairTop": dict(box=(200, 20, 400, 90), kind="dark", under=150),
    "hairSidePictureRight": dict(box=(470, 120, 560, 330), kind="dark", under=150),
    "noseTip": dict(box=(284, 338, 316, 362), kind="all"),
    "noseBridge": dict(box=(290, 262, 310, 300), kind="all"),
    "cheekPictureLeft": dict(box=(140, 330, 190, 380), kind="all"),
    "cheekPictureRight": dict(box=(410, 330, 460, 380), kind="all"),
    "foreheadMiddle": dict(box=(270, 120, 330, 160), kind="all"),
    "lowerLip": dict(box=(270, 436, 330, 450), kind="all"),
    "pupilPictureLeft": dict(box=(202, 246, 214, 258), kind="all"),
    "irisRingPictureLeft": dict(box=(191, 250, 196, 262), kind="all"),
    "eyeWhitePictureLeft": dict(box=(176, 250, 184, 258), kind="all"),
}
LAUGH = {
    "upperTeeth": dict(box=(240, 395, 360, 440), kind="light", over=170),
    "mouthInside": dict(box=(240, 410, 360, 480), kind="between", over=25, under=110),
}
SIDE = {
    "hairSide": dict(box=(330, 60, 560, 220), kind="dark", under=150),
    "browSide": dict(box=(110, 225, 190, 275), kind="dark", under=150),
}


def read(a, spec):
    x0, y0, x1, y1 = spec["box"]
    b = a[y0:y1, x0:x1].astype(float)
    lum = b.mean(2)
    if spec["kind"] == "dark":
        m = ndimage.binary_erosion(lum < spec["under"], iterations=2)
    elif spec["kind"] == "light":
        m = ndimage.binary_erosion(lum > spec["over"], iterations=1)
    elif spec["kind"] == "between":
        m = ndimage.binary_erosion((lum > spec["over"]) & (lum < spec["under"]) & (b[:, :, 0] > b[:, :, 2] + 8), iterations=1)
    else:
        m = np.ones(lum.shape, bool)
    if m.sum() < 8:
        return dict(pixels=int(m.sum()))
    c = np.median(b[m], axis=0)
    h, s, v = colorsys.rgb_to_hsv(*(c / 255.0))
    return dict(colour=[int(round(t)) for t in c], lightness=round(float(c.mean()), 1), saturation=round(s * 100, 1), hue=round(h * 360, 1),
                lightest10th=round(float(np.percentile(lum[m], 90)), 1), darkest10th=round(float(np.percentile(lum[m], 10)), 1), pixels=int(m.sum()))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rest"); ap.add_argument("--laugh"); ap.add_argument("--side")
    a = ap.parse_args()
    out = {}
    for pair, places, tile in ((a.rest, REST, "F3 rest"), (a.laugh, LAUGH, "F3 laugh"), (a.side, SIDE, "P3")):
        if not pair:
            continue
        im = np.asarray(Image.open(pair).convert("RGB"))
        off = im.shape[1] - 600
        for name, spec in places.items():
            out[name] = dict(sheet=read(im[:, :600], spec), render=read(im[:, off:], spec), tile=tile, box=list(spec["box"]), kind=spec["kind"])
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
