#!/usr/bin/env python3
"""Counts, in a game still drawn with the proof's paints, what stands inside the mouth:

  - the mouth's box: the box round the pixels of the mouth's piece painted magenta (paint_parts.py, parts 1 to 5);
  - body: the pixels of the body's paint (body_probe.py; green, or blue with --body blue) inside that box;
  - seeThrough (with --probe): the green pixels of bake.py's probe anywhere in the still.

A still with no magenta in it (the lips shut over the piece) has no box: the body's paint is then counted in the
box given by --box (the box of the same view's open mouth).

With --apart the still needs no painted piece (the piece is drawn as it is, the body alone is painted): the body's
paint is counted in every patch of it that does not touch the picture's edge. The jacket and the neck under the jaw
run off the picture; the body seen inside the lips is a patch of its own. Each patch is given with its box, so that
a patch cut off from the jacket by a thing in front of it (Vince's toothpick from the seat: 99 px at x 693..703,
y 699..720 beside his jaw) can be told from one inside the lips.

  count_body.py still.png [--body green|blue] [--probe] [--box x0,y0,x1,y1] [--grow 4] [--apart]
"""
import json, argparse
import numpy as np
from PIL import Image


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("still"); ap.add_argument("--body", default="green"); ap.add_argument("--probe", action="store_true")
    ap.add_argument("--box"); ap.add_argument("--grow", type=int, default=4); ap.add_argument("--apart", action="store_true")
    a = ap.parse_args()
    im = np.asarray(Image.open(a.still).convert("RGB")).astype(int)
    r, g, b = im[:, :, 0], im[:, :, 1], im[:, :, 2]
    green = (g > r + 60) & (g > b + 60); blue = (b > r + 60) & (b > g + 60); magenta = (r > g + 50) & (b > g + 50) & (np.abs(r - b) < 90)
    out = {"still": a.still, "piecePixels": int(magenta.sum())}
    if a.box:
        x0, y0, x1, y1 = [int(v) for v in a.box.split(",")]; out["box"] = [x0, y0, x1, y1]; out["boxFrom"] = "given"
    elif magenta.sum() >= 20:
        ys, xs = np.nonzero(magenta)
        x0, y0, x1, y1 = max(int(xs.min()) - a.grow, 0), max(int(ys.min()) - a.grow, 0), int(xs.max()) + a.grow + 1, int(ys.max()) + a.grow + 1
        out["box"] = [x0, y0, x1, y1]; out["boxFrom"] = "the painted piece"
    else:
        x0 = y0 = x1 = y1 = 0; out["box"] = None
    body = (blue if a.body == "blue" else green)[y0:y1, x0:x1]
    out["bodyPixelsInTheBox"] = int(body.sum())
    if a.probe:
        out["seeThrough"] = int(green.sum())
    if a.apart:
        from scipy import ndimage
        paint = blue if a.body == "blue" else green
        lab, n = ndimage.label(paint); h, w = paint.shape; patches = []
        for k in range(1, n + 1):
            ys, xs = np.nonzero(lab == k)
            if ys.min() <= 1 or xs.min() <= 1 or ys.max() >= h - 2 or xs.max() >= w - 2:
                continue
            patches.append({"pixels": int(len(ys)), "box": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]})
        patches.sort(key=lambda q: -q["pixels"])
        out["bodyApartFromTheEdge"] = {"pixels": sum(q["pixels"] for q in patches), "patches": patches}
    print(json.dumps(out))


if __name__ == "__main__":
    main()
