#!/usr/bin/env python3
"""The tape on the rail (the lead's B1538, Dec 6, 2026): reads the box about the tape in the draws of draws.mjs.
   python3 pipeline/look/bench/table_tape/read.py <folder of f*.png or d*.png> [x0,y0,x1,y1 at 1280x720]
Prints, over all pairs of draws, how many pixels of the box stand more than 8 levels apart in any channel between
any two draws (per pixel: the channel's highest less its lowest over the draws), and the most any pixel stands apart."""
import glob, sys
import numpy as np
from PIL import Image

BOX = (236, 640, 318, 712)  # at 1280x720: the grey tape on the front-left rail, clear of the money and the sleeve
def read(folder, box=BOX):
    files = sorted(glob.glob(folder + "/f*.png") + glob.glob(folder + "/d*.png"))
    first = Image.open(files[0])
    k = first.size[0] / 1280
    b = tuple(int(round(v * k)) for v in box)
    stack = np.stack([np.asarray(Image.open(f).convert("RGB").crop(b), dtype=np.int16) for f in files])
    apart = (stack.max(0) - stack.min(0)).max(-1)
    return files, b, stack, apart
if __name__ == "__main__":
    box = tuple(int(v) for v in sys.argv[2].split(",")) if len(sys.argv) > 2 else BOX
    files, b, stack, apart = read(sys.argv[1], box)
    ys, xs = np.nonzero(apart > 8)
    print(f"{sys.argv[1]}: {len(files)} draws, box {b} ({apart.size} px): {int((apart > 8).sum())} px more than 8 levels apart between two draws; the most apart {int(apart.max())} levels; {int((apart > 0).sum())} px differ at all")
    for y, x in list(zip(ys, xs))[:12]:
        print(f"  ({b[0] + x}, {b[1] + y}): {int(apart[y, x])} levels; lowest {stack[:, y, x].min(0).tolist()}, highest {stack[:, y, x].max(0).tolist()}")
