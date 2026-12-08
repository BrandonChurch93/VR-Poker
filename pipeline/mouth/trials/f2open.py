#!/usr/bin/env python3
"""f2open.py [out.png]: B3126 (6): the opening of the laughing mouth on a /tmp copy of F2 (/tmp/apcopy/F2.png, crop x 1650 to 1940, y 480 to 648), read by colour inside
an outline laid by hand along the lips' inner edges (px of the crop). Classes inside it: teeth (Lum over 110 and red less blue under a third of red), the pick (red over 170,
red less blue 60 or more, green over 110), the rest is the inside; of the inside, tongue = red over 90, dark = the others. Prints px, median colour, Lum, shares."""
import sys, numpy as np
from PIL import Image, ImageDraw
im = Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648)); A = np.array(im).astype(float); w = np.array([.299, .587, .114]); L = A @ w
poly4 = [(262, 232), (300, 250), (350, 266), (420, 281), (500, 296), (600, 305), (700, 298), (790, 280), (850, 260), (900, 242), (938, 215), (918, 250), (874, 318), (838, 378), (776, 416), (716, 450), (650, 468), (570, 470), (482, 458), (426, 430), (388, 388), (338, 336), (292, 282)]
m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([(x / 4, y / 4) for x, y in poly4], fill=255); op = np.array(m) > 0
R, G, B = A[..., 0], A[..., 1], A[..., 2]
teeth = op & (L > 110) & ((R - B) / np.maximum(R, 1) < 0.33); pick = op & ~teeth & (R > 170) & (R - B >= 60) & (G > 110); ins = op & ~teeth & ~pick; tongue = ins & (R > 90); dark = ins & ~tongue
def row(n, a, of=None):
    s = f"F2OPEN {n}: {int(a.sum())} px"
    if a.any(): s += f", median {', '.join(str(int(v)) for v in np.median(A[a], 0))}, Lum {np.median(L[a]):.0f}, under Lum 40 {100 * (L[a] < 40).mean():.0f} %"
    if of is not None: s += f", {100 * a.sum() / of.sum():.0f} % of the opening"
    print(s)
row('opening (teeth and pick in)', op); row('opening less the pick', op & ~pick)
for n, a in (('teeth', teeth), ('pick', pick), ('inside (no teeth, no pick)', ins), ('tongue (inside, red over 90)', tongue), ('dark (inside, red 90 or under)', dark)): row(n, a, op)
ys, xs = np.nonzero(tongue); print('F2OPEN tongue box x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), '| opening box x', np.nonzero(op.any(0))[0][[0, -1]], 'y', np.nonzero(op.any(1))[0][[0, -1]])
if len(sys.argv) > 1:
    C = A.copy()
    for a, c in ((teeth, (0, 255, 0)), (pick, (255, 255, 0)), (tongue, (255, 0, 255)), (dark, (0, 0, 255))): C[a] = 0.5 * C[a] + 0.5 * np.array(c)
    bx = (50, 40, 250, 130); a = im.crop(bx).resize((800, 360), Image.LANCZOS); b = Image.fromarray(C.astype('uint8')).crop(bx).resize((800, 360), Image.NEAREST)
    W = Image.new('RGB', (800, 728)); W.paste(a, (0, 0)); W.paste(b, (0, 368)); W.save(sys.argv[1])
