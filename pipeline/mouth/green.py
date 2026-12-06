#!/usr/bin/env python3
"""Counts the probe's green in game stills drawn from a head made by bake.py --probe: the see-through pixels.
  green.py still.png [still.png ...]   prints one line a still and the sum."""
import sys, json
import numpy as np
from PIL import Image


def green(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (g >= 70) & (g >= r + 35) & (g >= b + 35)   # the unlit green after the game's tone curve and grade reads about (156, 221, 86)
    ys, xs = np.nonzero(m)
    return int(m.sum()), ([int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(ys) else None)


if __name__ == "__main__":
    out = {p.split("/")[-1]: green(p) for p in sys.argv[1:]}
    for k, (n, box) in out.items():
        print(k, n, box)
    print(json.dumps({"stills": len(out), "greenPixels": sum(n for n, _ in out.values())}))
