# B7171 (3) (Donnie's head's second builder, Dec 12, 2026). A RULE OF MINE, not the first builder's ball px
# (no counting copy is made): in two boxes of a 1920x1080 still at the seat's own view, seed 2, tick 21659
# (left eye of the picture x 1602..1628, y 312..332; right x 1660..1705, y 302..328, set on the rough still
# cfb21186), the px whose Lum (0.2126 R + 0.7152 G + 0.0722 B of the png's 8-bit values) is under 50, 70, 90,
# the box of those under 70, the least and the mean. With a second still: px of each box that differ from
# it by over 8 and over 24 in Lum.
#   python3 -B eye_box_dark_px.tool.py <still.png> <out.json> [<other still.png>]
import sys, json, hashlib
from PIL import Image
import numpy as np
# DX (added after start 1 of B7171 (3), item 262): the boxes moved in x by this many px for another tick; set by env DX.
import os
DX = int(os.environ.get("DX", "0"))
BOXES = {"leftOfThePicture": (1602 + DX, 312, 1628 + DX, 332), "rightOfThePicture": (1660 + DX, 302, 1705 + DX, 328)}
def lum(p):
    a = np.asarray(Image.open(p).convert("RGB")).astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()[:8]
L = lum(sys.argv[1])
O = lum(sys.argv[3]) if len(sys.argv) > 3 else None
out = {"tool": "eye_box_dark_px.tool.py", "dx": DX, "still": sys.argv[1].split("/")[-1], "sha256": sha(sys.argv[1]), "size": [L.shape[1], L.shape[0]], "eyes": {}}
if O is not None:
    out["other"] = {"still": sys.argv[3].split("/")[-1], "sha256": sha(sys.argv[3])}
for name, (x0, y0, x1, y1) in BOXES.items():
    b = L[y0:y1 + 1, x0:x1 + 1]
    ys, xs = np.where(b < 70)
    e = {"box": [x0, y0, x1, y1], "px": int(b.size), "under50": int((b < 50).sum()), "under70": int((b < 70).sum()), "under90": int((b < 90).sum()),
         "boxOfUnder70": [int(x0 + xs.min()), int(y0 + ys.min()), int(x0 + xs.max()), int(y0 + ys.max())] if len(xs) else None,
         "least": round(float(b.min()), 1), "mean": round(float(b.mean()), 1)}
    if O is not None:
        d = np.abs(b - O[y0:y1 + 1, x0:x1 + 1])
        e["differFromOther"] = {"over8": int((d > 8).sum()), "over24": int((d > 24).sum()), "greatest": round(float(d.max()), 1)}
    out["eyes"][name] = e
open(sys.argv[2], "w").write(json.dumps(out, indent=1) + "\n")
print(json.dumps(out))
