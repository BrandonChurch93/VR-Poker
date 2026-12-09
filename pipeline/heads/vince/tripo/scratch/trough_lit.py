#!/usr/bin/env python3
"""trough_lit.py <name>=<still>:<boxes> ... [--look <out jpg>]

A reader for the dark under the lower lids in a lit still (lead's B4793 (6): the trough's trial, its bars first).
It reads pictures only; it changes no file. <boxes> is "game" (the rest still of proofb29.mjs at 1280 by 720, the
eye 0,1.25,0.898 aimed at -0.827,1.26,0, 13.3 degrees) or "copy" (a COPY of F2's rest picture, 1200 by 896).
THE BOXES ARE LAID BY HAND, once per kind of picture, and are the same px for every still of one kind: per eye the
eye-white's two ends on the lower lid [x0, x1] and the row of the lid's lit rim. u is x1 - x0.
THE STRIP: the columns of the middle half of the eye (x0 + u/4 to x1 - u/4), the rows from the rim to 0.9 u under it.
Each row's number is the median over the strip's columns of the stored colour's luma (0.2126 R + 0.7152 G + 0.0722 B
over 255; the stored values, not linear light). In that column of numbers: THE DARKEST row from 0.1 u under the rim;
THE RIM, the lightest row over it; THE RIDGE, the lightest row under it.
PRINTED per eye: (1) the darkest row over the ridge; (2) THE MEAN of the rows between rim and ridge over the ridge;
(3) the share of the rows between rim and ridge that stand under half the ridge; (4) where the darkest row and the
ridge lie under the rim, in u; (5) the greatest step between two neighbouring rows from the rim to the darkest row
(a hard edge inside the dark; the dark's lower edge is not in it). What the reader does not tell: whether a dark is a form's shadow or paint, and it
reads the middle half of each eye alone, not the trough's ends."""
import sys, numpy as np
from PIL import Image, ImageDraw
BOX = {"game": {"the picture's left": [365, 485, 198], "the picture's right": [700, 822, 194]}, "copy": {"the picture's left": [470, 537, 403], "the picture's right": [641, 716, 402]}}
args = [a for a in sys.argv[1:] if "=" in a]; lookout = sys.argv[sys.argv.index("--look") + 1] if "--look" in sys.argv else None; tiles = []
for a in args:
    name, rest = a.split("=", 1); still, kind = rest.rsplit(":", 1); im = Image.open(still).convert("RGB"); px = np.asarray(im).astype(float); L = (0.2126 * px[:, :, 0] + 0.7152 * px[:, :, 1] + 0.0722 * px[:, :, 2]) / 255
    print("%s: %s, %d by %d px, boxes \"%s\"" % (name, still, im.width, im.height, kind)); d_ = ImageDraw.Draw(im)
    for eye, (x0, x1, yl) in BOX[kind].items():
        u = x1 - x0; c0, c1 = int(round(x0 + u / 4)), int(round(x1 - u / 4)); r1 = int(round(yl + 0.9 * u)); col = np.median(L[yl:r1 + 1, c0:c1 + 1], axis=1); k0 = int(round(0.1 * u))
        d = k0 + int(np.argmin(col[k0:])); t = int(np.argmax(col[:d])) if d > 0 else 0; r = d + int(np.argmax(col[d:])); mid = col[t + 1:r]
        print("  %s eye [x0 %d, x1 %d, rim's row %d], u %d px, strip columns %d to %d, rows %d to %d: (1) the darkest row over the ridge %.3f (darkest %.3f, ridge %.3f, rim %.3f); (2) the mean between rim and ridge over the ridge %.3f; (3) the share of those rows under half the ridge %.2f (%d of %d rows); (4) the darkest row lies %.2f u under the rim, the ridge %.2f u; (5) the greatest step between neighbouring rows from the rim to the darkest row %.3f" % (eye, x0, x1, yl, u, c0, c1, yl, r1, col[d] / col[r], col[d], col[r], col[t], mid.mean() / col[r] if len(mid) else float("nan"), (mid < col[r] / 2).mean() if len(mid) else 0, int((mid < col[r] / 2).sum()), len(mid), (d - t) / u, (r - t) / u, float(np.abs(np.diff(col[t:d + 1])).max()) if d > t else 0.0))
        if lookout: d_.rectangle([c0, yl, c1, r1], outline=(0, 255, 255)); d_.line([c0 - 6, yl + d, c1 + 6, yl + d], fill=(255, 255, 0)); d_.line([c0 - 6, yl + r, c1 + 6, yl + r], fill=(0, 255, 0)); d_.line([c0 - 6, yl + t, c1 + 6, yl + t], fill=(255, 0, 255))
    if lookout:
        xs = [v for b in BOX[kind].values() for v in b[:2]]; ys = [b[2] for b in BOX[kind].values()]; uu = max(b[1] - b[0] for b in BOX[kind].values()); cut = im.crop((max(min(xs) - uu // 2, 0), max(min(ys) - uu // 2, 0), min(max(xs) + uu // 2, im.width), min(max(ys) + int(1.2 * uu), im.height))); tiles.append(cut.resize((900, int(cut.height * 900 / cut.width)), Image.LANCZOS))
if lookout and tiles:
    sheet = Image.new("RGB", (900, sum(t.height for t in tiles)), (0, 0, 0)); y = 0
    for t in tiles: sheet.paste(t, (0, y)); y += t.height
    sheet.save(lookout, quality=90)
