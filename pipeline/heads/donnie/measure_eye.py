"""The eye's opening and iris measured off a picture, as shares of the distance between the pupils.

    python3 pipeline/heads/donnie/measure_eye.py --sheet /tmp/ref/F3.png --panel F3_rest
    python3 pipeline/heads/donnie/measure_eye.py --render out/work/donnie_head/pair_<commit>/preset_neutral.png --view preset_neutral

The same rule reads the sheet's tile (a copy, never references/approved) and a render: in a box round each
eye a pixel belongs to the eye if it is white of the eye (pale, little colour) or dark (iris, pupil); the
largest joined patch that holds the dark disc is the opening. Its width and its height at the iris's
column, and the dark disc's width, are divided by the distance between the two dark discs' middles.
The pink corner by the nose is skin by this rule, on the sheet and on the render alike.
"""
import argparse
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))


def one_eye(rgb, cx, cy, mm):
    """box of 60 x 44 mm round (cx, cy); returns the opening's width and height and the dark disc's width, in pixels, and the disc's middle"""
    hw, hh = int(30 / mm), int(22 / mm)
    x0, y0 = int(cx) - hw, int(cy) - hh
    a = rgb[y0:y0 + 2 * hh, x0:x0 + 2 * hw].astype(float) / 255
    v = a.max(axis=2); s = (v - a.min(axis=2)) / np.maximum(v, 1e-6)
    dark = v < 0.42
    white = (s < 0.17) & (v > 0.5)
    lab, n = ndimage.label(dark)
    # the dark disc: the dark patch nearest the box's middle that is not the brow (the brow lies above)
    best = None
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(ys) < 0.5 / mm ** 2 * 20:
            continue
        d = np.hypot(xs.mean() - hw, ys.mean() - hh)
        if best is None or d < best[0]:
            best = (d, i)
    disc = lab == best[1]
    ys, xs = np.nonzero(disc)
    ix, iy = xs.mean(), ys.mean()
    disc_w = xs.max() - xs.min() + 1
    lab2, _ = ndimage.label(ndimage.binary_closing(dark | white, iterations=1))
    ids = np.unique(lab2[disc]); ids = ids[ids > 0]
    eye = np.isin(lab2, ids)
    ys2, xs2 = np.nonzero(eye)
    colm = eye[:, int(round(ix)) - 1:int(round(ix)) + 2].any(axis=1)
    rows = np.nonzero(colm)[0]
    return dict(widthPx=int(xs2.max() - xs2.min() + 1), heightPx=int(rows.max() - rows.min() + 1), irisPx=int(disc_w), at=[x0 + float(ix), y0 + float(iy)],
                touchesBox=bool(xs2.min() == 0 or xs2.max() == 2 * hw - 1 or ys2.min() == 0 or ys2.max() == 2 * hh - 1))


def measure(path, mid_x, eye_y, mm, half_mm=46.08):
    rgb = np.asarray(Image.open(path).convert("RGB"))
    eyes = [one_eye(rgb, mid_x + sg * half_mm / mm, eye_y, mm) for sg in (-1, 1)]
    ipd = eyes[1]["at"][0] - eyes[0]["at"][0]
    out = dict(betweenThePupilsPx=round(ipd, 1), eyes=eyes)
    for k_, nm in (("widthPx", "openingWidthShare"), ("heightPx", "openingHeightShare"), ("irisPx", "irisWidthShare")):
        out[nm] = round(float(np.mean([e[k_] for e in eyes]) / ipd), 4)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sheet"); ap.add_argument("--panel", default="F3_rest"); ap.add_argument("--render"); ap.add_argument("--view", default="preset_neutral")
    a = ap.parse_args()
    if a.sheet:
        p = json.load(open(os.path.join(HERE, "panels.json")))["panels"][a.panel]
        assert "references/approved" not in os.path.abspath(a.sheet)
        r = measure(a.sheet, p["midX"], p["eyeY"], p["mmPerPx"])
    else:
        sh = json.load(open(os.path.join(HERE, "shots.json")))
        v = sh["views"][a.view]; px = sh["pxPerMm"]
        r = measure(a.render, v["frameMm"][0] * px / 2 - v["centreMm"][0] * px, (v["frameMm"][1] / 2 + v["centreMm"][1]) * px, 1 / px)
    print(json.dumps(r))


if __name__ == "__main__":
    main()
