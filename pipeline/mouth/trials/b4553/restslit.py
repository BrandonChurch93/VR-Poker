#!/usr/bin/env python3
"""restslit.py <label=rest still.png> ...: the lead's B4553 (1): the rest slit's count on one still by itself (rough's file with the closing off is the file with
it on, so there is no second still to lay beside it). No draw. Read from a rest still of vparts.sh (seat6 = the seat's eye at 13.3 degrees upright, 1,080 px) and
its parts picture (proofP.mjs --parts: the skin flat (208,191,191); the upper row pure red, the lower row green, the tongue yellow, the gum magenta, the lining
white; the lip loop's skin points orange). In the mouth's box (x 440 to 660, y 560 to 640):
  whole px: within 8 of a piece part's flat colour;
  mixed px toward the upper row: G and B both more than 8 under the skin's and within 6 of each other (an orange mix has B far under G), R at or over the skin's;
and those px' Lum in the lit still. The rule is laid on film's closed file (VT69) and closing-off file (VT70) first, where the answer is known by the two stills'
difference (43 px over 40 Lum lighter at x 540 to 558, y 595 to 601)."""
import sys, numpy as np
from PIL import Image
SK = np.array([208, 191, 191]); BOX = (440, 560, 660, 640)
for a in sys.argv[1:]:
    lab, p = a.split('=', 1); S = np.asarray(Image.open(p).convert('RGB')).astype(int); P = np.asarray(Image.open(p.replace('.png', '.parts.png')).convert('RGB')).astype(int)
    x0, y0, x1, y1 = BOX; s = S[y0:y1, x0:x1]; q = P[y0:y1, x0:x1]; lum = 0.2126 * s[..., 0] + 0.7152 * s[..., 1] + 0.0722 * s[..., 2]
    skin = (np.abs(q - SK).max(-1) <= 8)
    whole = {n: int((np.abs(q - np.array(c)).max(-1) <= 8).sum()) for n, c in (("upper row", (255, 0, 0)), ("lower row", (0, 255, 0)), ("tongue", (255, 255, 0)), ("gum", (255, 0, 255)), ("lining", (255, 255, 255)))}
    red = (q[..., 1] < SK[1] - 8) & (q[..., 2] < SK[2] - 8) & (np.abs(q[..., 1] - q[..., 2]) <= 6) & (q[..., 0] >= SK[0])
    ys, xs = np.nonzero(red)
    print("%s (%s): box %d px; skin's flat colour %d px; whole px of the piece: %s" % (lab, p.split('/')[-1], q.shape[0] * q.shape[1], skin.sum(), ", ".join("%s %d" % kv for kv in whole.items())))
    if red.any():
        cols = np.unique(xs); share = (SK[1] - q[..., 1][red]) / float(SK[1])
        print("   px mixed toward the upper row: %d, x %d to %d, y %d to %d, in %d columns; the upper row's share of such a px median %.2f, most %.2f; their Lum in the lit still median %.0f, most %.0f; of them over Lum 100: %d"
              % (red.sum(), xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0, len(cols), np.median(share), share.max(), np.median(lum[red]), lum[red].max(), (lum[red] > 100).sum()))
    else: print("   px mixed toward the upper row: 0")
