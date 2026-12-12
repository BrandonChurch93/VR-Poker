# B7127 (2): BY SUMS, THE PX THAT DIFFER BETWEEN TWO STILLS, WITH THEIR BOX (Donnie's head's second builder).
#   python3 <this file> <first.png> <twin.png> <out.json>
# No start: two files read. A px "differs" where any of R, G, B differs; counted again at more than 2, 8 and 24
# of 255 (the largest of the three channels). The box is the smallest upright box that holds every such px
# (x0, y0, x1, y1, both ends in). Also by 120 px squares, the squares that hold px over 8, so the place is said.
import json, sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(np.int16)
b = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(np.int16)
out = {"first": sys.argv[1], "twin": sys.argv[2], "sizeFirst": [a.shape[1], a.shape[0]], "sizeTwin": [b.shape[1], b.shape[0]]}
if a.shape != b.shape:
    out["stopped"] = "the two stills are not of one size"
else:
    d = np.abs(a - b).max(axis=2)
    out["px"] = int(d.size)
    out["largest"] = int(d.max())
    out["sumOfAbs"] = int(np.abs(a - b).sum())
    for name, t in (("over0", 0), ("over2", 2), ("over8", 8), ("over24", 24)):
        m = d > t
        n = int(m.sum())
        row = {"px": n, "in100": round(100.0 * n / d.size, 4)}
        if n:
            ys, xs = np.nonzero(m)
            row["box"] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
            row["boxSize"] = [int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]
        out[name] = row
    sq = []
    m = d > 8
    for y in range(0, d.shape[0], 120):
        for x in range(0, d.shape[1], 120):
            n = int(m[y:y + 120, x:x + 120].sum())
            if n:
                sq.append({"x": x, "y": y, "px": n, "largest": int(d[y:y + 120, x:x + 120].max())})
    out["squares120Over8"] = sq
json.dump(out, open(sys.argv[3], "w"), indent=1)
print(json.dumps({k: out[k] for k in out if k != "squares120Over8"}))
print("squares over 8:", len(out.get("squares120Over8", [])))
