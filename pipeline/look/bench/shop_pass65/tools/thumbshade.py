#!/usr/bin/env python3
# The thumb's shade on the held card, read from two pictures of one frame: one drawn with the shade, one without.
#   python3 thumbshade.py WITHOUT.png WITH.png X0 Y0 X1 Y1 [LEVEL=3] [PAPER_ROWS=6]
# X0 Y0 X1 Y1: a band of the picture that holds the thumb on the card and the border's lines beside it.
# Skin is read in the picture WITHOUT the shade. The shade is every px of the band, not skin, that is darker WITH
# than WITHOUT by LEVEL or more in its most-changed channel (of 255).
#   reach away / lamp : beside the thumb's straight part (12 rows below its tip and on), the farthest shaded px
#                       from the thumb's edge on the picture's left / right, px.
#   reach past the tip: over the tip's columns, the farthest shaded px above the tip, px.
#   border            : in a strip 4 px wide, 1 px off the thumb's edge on each side, the darkest row of the
#                       border's lines against the lightest row of paper within PAPER_ROWS rows of it, as a
#                       contrast ratio (sRGB to relative luminance, (L1 + 0.05) / (L2 + 0.05)), WITH and WITHOUT.
import json, sys
import numpy as np
from PIL import Image
wo_p, w_p = sys.argv[1], sys.argv[2]
X0, Y0, X1, Y1 = (int(v) for v in sys.argv[3:7])
LEVEL = int(sys.argv[7]) if len(sys.argv) > 7 else 3
PAPER = int(sys.argv[8]) if len(sys.argv) > 8 else 6
rgb = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)
wo, w = rgb(wo_p), rgb(w_p)
def lum(a):
    c = a / 255.0
    c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
d = (wo - w).max(axis=2)
skin = (wo[..., 0] > 200) & (wo[..., 1] > 150) & (wo[..., 2] > 130)
ys, xs = np.nonzero(skin[Y0:Y1, X0:X1])
top = Y0 + int(ys.min())
shade = (d >= LEVEL) & ~skin
left = right = 0
for y in range(top + 12, Y1):
    s = np.nonzero(skin[y, X0:X1])[0]
    if not len(s): continue
    a, b = X0 + s.min(), X0 + s.max()
    l = np.nonzero(shade[y, X0:a])[0]; r = np.nonzero(shade[y, b + 1:X1])[0]
    if len(l): left = max(left, int(a - (X0 + l.min())))
    if len(r): right = max(right, int(r.max() + 1))
cols = np.nonzero(skin[top:top + 3, X0:X1].any(axis=0))[0]
above = 0
for x in range(X0 + cols.min(), X0 + cols.max() + 1):
    u = np.nonzero(shade[Y0:top, x])[0]
    if len(u): above = max(above, int(top - (Y0 + u.min())))
# the border beside the thumb: the thumb's edges on the rows of the band below the tip
edge_rows = [y for y in range(top + 12, Y1) if skin[y, X0:X1].any()]
a = min(X0 + np.nonzero(skin[y, X0:X1])[0].min() for y in edge_rows)
b = max(X0 + np.nonzero(skin[y, X0:X1])[0].max() for y in edge_rows)
def border(img, x0, x1):
    r = np.median(lum(img.astype(float))[top + 12:Y1, x0:x1], axis=1)
    i = int(np.argmin(r)); lo, hi = max(0, i - PAPER), min(len(r), i + PAPER + 1)
    return round((float(np.max(r[lo:hi])) + 0.05) / (float(r[i]) + 0.05), 2), top + 12 + i
out = {
    "band": [X0, Y0, X1, Y1], "level": LEVEL, "paperRows": PAPER, "thumbTipRow": top, "thumbEdges": [int(a), int(b)],
    "reachPx": {"left": left, "right": right, "pastTheTip": above},
    "shadedPx": int(shade[Y0:Y1, X0:X1].sum()), "mostLevels": int(d[Y0:Y1, X0:X1][~skin[Y0:Y1, X0:X1]].max()),
    "border": {
        "left": {"with": border(w, a - 5, a - 1)[0], "without": border(wo, a - 5, a - 1)[0], "row": border(w, a - 5, a - 1)[1]},
        "right": {"with": border(w, b + 2, b + 6)[0], "without": border(wo, b + 2, b + 6)[0], "row": border(w, b + 2, b + 6)[1]},
    },
}
print(json.dumps(out))
