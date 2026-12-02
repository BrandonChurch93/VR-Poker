#!/usr/bin/env python3
"""The point of light in an eye's box, apart from the lit white of the eye (the seventh look builder, M70).

  python3 pipeline/look/bench/m70/point.py STILL.png NAME x,y,w,h [NAME x,y,w,h ...]

src/world/bench/eyes.py `box` gives the box's counts; its "largest spot of L* 90 and more" is the white of a built
eye when the white is that light. This gives the POINT's own spot: the largest joined spot of pixels at 255 (any
channel), then the joined spot of L* 90 and more that holds it, each as count and width x height, and the point's
share of the eye's width (the L* 90 spot's width over the box's width, as the sixth builder's share). A row with no
pixel at 255 gives the box's lightest pixel and its place instead. It opens stills for reading only.
"""
import os
import sys

import numpy as np
from PIL import Image

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "src", "world", "bench"))
from eyes import lightness  # noqa: E402


def groups(mask):
    """Every group of true pixels joined by an edge or a corner, as lists of (y, x)."""
    seen = np.zeros(mask.shape, dtype=bool)
    out = []
    for y0, x0 in zip(*np.nonzero(mask)):
        if seen[y0, x0]:
            continue
        stack, cells = [(y0, x0)], []
        seen[y0, x0] = True
        while stack:
            y, x = stack.pop()
            cells.append((y, x))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < mask.shape[0] and 0 <= xx < mask.shape[1] and mask[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True
                        stack.append((yy, xx))
        out.append(cells)
    return out


def size(cells):
    ys, xs = [c[0] for c in cells], [c[1] for c in cells]
    return len(cells), max(xs) - min(xs) + 1, max(ys) - min(ys) + 1


def main():
    still = sys.argv[1]
    pixels = np.asarray(Image.open(still).convert("RGB"))
    print("| still | eye | box | at 255, any channel | the point's spot at 255 | its spot of L* 90 and more | share of the eye's width | the point's middle, px | lightest L* |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- | --- |")
    for name, box in zip(sys.argv[2::2], sys.argv[3::2]):
        x, y, w, h = (int(n) for n in box.split(","))
        part = pixels[y : y + h, x : x + w, :3]
        ls = lightness(part)
        at255 = (part == 255).any(axis=2)
        if not at255.any():
            py, px = np.unravel_index(int(np.argmax(ls)), ls.shape)
            print(f"| {still} | {name} | {w}x{h} at {x},{y} | 0 | none | none | 0 | lightest at {px + x},{py + y} | {ls.max():.1f} |")
            continue
        spot = max(groups(at255), key=len)
        held = set(spot)
        halo = next(g for g in groups(ls >= 90) if held & set(g)) if (ls >= 90)[spot[0]] else spot
        n, sw, sh = size(spot)
        m, hw, hh = size(halo)
        my, mx = np.mean([c[0] for c in spot]) + y, np.mean([c[1] for c in spot]) + x
        print(f"| {still} | {name} | {w}x{h} at {x},{y} | {int(at255.sum())} | {n} ({sw}x{sh}) | {m} ({hw}x{hh}) | {hw / w:.3f} | {mx:.1f},{my:.1f} | {ls.max():.1f} |")


if __name__ == "__main__":
    main()
