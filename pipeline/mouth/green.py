#!/usr/bin/env python3
"""Counts the probe's green in game stills drawn from a head made by bake.py --probe: the see-through pixels.
  green.py still.png [still.png ...]            prints one line a still and the sum.
  green.py --opening painted.png still.png      also says where the green lies against the mouth's opening.

--opening takes the same face from the same view drawn from the same head with the piece painted magenta
(paint_parts.py --parts 1,2,3,4,5 --colour 1,0,1, then bake.py without --probe). The opening is the painted
pixels (magenta there and not in the still read), closed over gaps of up to 12 px, with its holes filled (a hole in the piece shows no paint, and it is the
very thing looked for) and grown by 4 px (the lips' rim). Green inside it is a view through the open mouth. Green
outside it lies over the skin or over a thing of the man's: the probe's shell drawn in front of the head, which is
the probe's fault and no view through the mouth; it is counted apart, with its distance from the opening, and is
never dropped from the print.
"""
import sys, json
import numpy as np
from PIL import Image


def rgb(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(int)


def green_mask(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (g >= 70) & (g >= r + 35) & (g >= b + 35)   # the unlit green after the game's tone curve and grade reads about (156, 221, 86)


def green(path):
    m = green_mask(rgb(path))
    ys, xs = np.nonzero(m)
    return int(m.sum()), ([int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(ys) else None)


def opening(painted, still):
    from scipy import ndimage
    a = rgb(painted); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # painted: magenta in the painted still and not so in the still read (a red curtain of the room is the same in both)
    paint = (r > 1.3 * g) & (b > 1.3 * g) & (r >= 24) & (b >= 24) & (np.abs(a - rgb(still)).sum(2) > 40)
    lab, n = ndimage.label(paint, structure=np.ones((3, 3)))
    if n:   # the paint's largest piece and all within 40 px of it: a stray painted pixel elsewhere is not the mouth
        sizes = ndimage.sum(paint, lab, range(1, n + 1)); big = lab == (1 + int(np.argmax(sizes)))
        near = ndimage.distance_transform_edt(~big) <= 40
        paint &= near
    m = ndimage.binary_closing(paint, structure=np.ones((3, 3)), iterations=6)
    m = ndimage.binary_fill_holes(m)
    return ndimage.binary_dilation(m, structure=np.ones((3, 3)), iterations=4), int(paint.sum())


def against_opening(painted, still):
    from scipy import ndimage
    op, painted_px = opening(painted, still)
    gm = green_mask(rgb(still))
    dist = ndimage.distance_transform_edt(~op)
    ys, xs = np.nonzero(gm & ~op)
    return {"still": still.split("/")[-1], "paintedPx": painted_px, "openingPx": int(op.sum()), "green": int(gm.sum()),
            "greenInTheOpening": int((gm & op).sum()), "greenOutsideTheOpening": int((gm & ~op).sum()),
            "outsidePxFromTheOpening": [round(float(dist[y, x]), 1) for y, x in zip(ys, xs)]}


if __name__ == "__main__":
    if sys.argv[1] == "--opening":
        print(json.dumps(against_opening(sys.argv[2], sys.argv[3])))
        sys.exit(0)
    out = {p.split("/")[-1]: green(p) for p in sys.argv[1:]}
    for k, (n, box) in out.items():
        print(k, n, box)
    print(json.dumps({"stills": len(out), "greenPixels": sum(n for n, _ in out.values())}))
