#!/usr/bin/env python3
"""Two light pictures of the room, texel for texel: which channels differ, on how many texels, by how much.
For the question "does a mix give the bake's picture back" (src/world/HANDOVER.md, the fourth builder's part).
It needs no Blender; it only reads the two files.

  python3 pipeline/blender/room/same_light.py A.png B.png

Prints one line a channel (lamp, neon, fill: red, green, blue), then how the set of held texels differs (a texel
is held when any channel is above 0; bake_light.py smooths every group over that set, so a changed set changes
the lamp's channel near it), and how many held texels lie inside the smoothing's reach of a changed one.
The exit code is 0 when the lamp's channel is the same in both, 1 when it is not.
"""
import math
import sys

import numpy as np
from PIL import Image

SMOOTH_TEXELS = 2.0  # bake_light.py's own number
REACH = int(math.ceil(SMOOTH_TEXELS * 2.5))  # texels each way, as bake_light.spread takes them


def near(mask, reach):
    """Every texel within `reach` texels (a square, as the smoothing runs along rows and then columns) of `mask`."""
    out = mask.copy()
    for axis in (0, 1):
        grown = out.copy()
        for step in range(1, reach + 1):
            grown |= np.roll(out, step, axis=axis) | np.roll(out, -step, axis=axis)
        out = grown
    return out


def main():
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(int)
    b = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(int)
    if a.shape != b.shape:
        raise SystemExit("same_light: the pictures are not the same size: %s and %s" % (a.shape[:2], b.shape[:2]))
    texels = a.shape[0] * a.shape[1]
    lamp_differs = 0
    for k, kind in enumerate(("lamp", "neon", "fill")):
        d = np.abs(a[:, :, k] - b[:, :, k])
        n = int((d > 0).sum())
        if kind == "lamp":
            lamp_differs = n
        print("%s: %d of %d texels differ, the largest step %d of 255" % (kind, n, texels, int(d.max())))
    held_a, held_b = (a > 0).any(-1), (b > 0).any(-1)
    changed = held_a != held_b
    print(
        "held texels (any channel above 0): %d in A, %d in B; held in one only: %d (A only %d, B only %d)"
        % (int(held_a.sum()), int(held_b.sum()), int(changed.sum()), int((held_a & ~held_b).sum()), int((~held_a & held_b).sum()))
    )
    reach = near(changed, REACH) & held_b
    print(
        "held in B and within %d texels of a texel held in one only: %d, of them with the lamp above 0: %d"
        % (REACH, int(reach.sum()), int((reach & (b[:, :, 0] > 0)).sum()))
    )
    lamp = np.abs(a[:, :, 0] - b[:, :, 0]) > 0
    if lamp.any():
        print("of the lamp's texels that differ, %d lie within that reach" % int((lamp & near(changed, REACH)).sum()))
    return 1 if lamp_differs else 0


if __name__ == "__main__":
    sys.exit(main())
