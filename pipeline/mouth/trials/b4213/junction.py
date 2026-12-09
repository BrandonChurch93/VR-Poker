#!/usr/bin/env python3
"""junction.py <label=still.png> ... [--paint out.png]: whose px the dark px between the upper lip's edge and the upper teeth's tops are, by the page's own parts
picture (B4388 (4); the head's sliver_row.py restated on the page's paint and not on a second drawing). No draw.
In every column that holds upper row px: the tooth's top = the topmost px of the upper row's flat colour (within 12); the lip's Lum = the median Lum of the px 7 to
12 over that top on the lit still; a junction px = one of the 6 px over the top whose Lum is under 0.4 of the lip's Lum. Each is given to the part whose flat colour
its parts px holds (within 12), else 'a mix at an edge'. 1080 px seat still at 13.3 degrees: a px here is 0.667 of the head's 720 px still's, 0.444 by area."""
import sys, numpy as np
from PIL import Image
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'lining': (239, 219, 219), 'part 6': (245, 192, 61), 'part 7': (217, 0, 221), 'skin from behind': (90, 221, 221)}
NAMES = list(PAL)
for a in [a for a in sys.argv[1:] if '=' in a]:
    lab, p = a.split('=', 1); S = np.asarray(Image.open(p).convert('RGB')).astype(float); Pa = np.asarray(Image.open(p[:-4] + '.parts.png').convert('RGB')).astype(float)
    lum = S @ np.array([0.2126, 0.7152, 0.0722]); d = np.stack([np.sqrt(((Pa - np.array(c)) ** 2).sum(-1)) for c in PAL.values()], -1); k = d.argmin(-1); k[d.min(-1) > 12] = -1
    up = k == 1; cols = np.nonzero(up.any(0))[0]; x0, x1 = cols.min(), cols.max(); by = {}; out = np.zeros(k.shape, bool); least = 255
    for x in cols:
        top = np.nonzero(up[:, x])[0].min(); lip = np.median(lum[top - 12:top - 6, x])
        for y in range(top - 6, top):
            if lum[y, x] < 0.4 * lip: out[y, x] = True; nm = NAMES[k[y, x]] if k[y, x] >= 0 else 'a mix at an edge'; by[nm] = by.get(nm, 0) + 1; least = min(least, lum[y, x])
    cc = np.nonzero(out.any(0))[0]
    print("%s: upper row %d px wide; junction px under 0.4 of the lip's Lum: %d px in %d columns, by part %s; least Lum %.0f; tallest %d px; columns from %.2f to %.2f of the row's width; x 0.444 = %.0f px of a 720 px still" % (lab, x1 - x0 + 1, out.sum(), len(cc), by, least if out.any() else 0, out.sum(0).max(), (cc.min() - x0) / (x1 - x0) if len(cc) else 0, (cc.max() - x0) / (x1 - x0) if len(cc) else 0, out.sum() * 0.444))
    if '--paint' in sys.argv:
        ys = np.nonzero(up.any(1))[0]; bx = (max(x0 - 30, 0), max(ys.min() - 50, 0), x1 + 30, ys.max() + 10); A = Image.fromarray(S.astype(np.uint8)).crop(bx); im = S.astype(np.uint8).copy(); im[out] = (0, 255, 255); B = Image.fromarray(im).crop(bx); C = Image.fromarray(Pa.astype(np.uint8)).crop(bx)
        w, h = A.size; T = Image.new('RGB', (w * 2, h * 2 * 3 + 8), (20, 20, 20))
        for i, q in enumerate((A, B, C)): T.paste(q.resize((w * 2, h * 2), Image.NEAREST), (0, i * (h * 2 + 4)))
        T.save(sys.argv[sys.argv.index('--paint') + 1].replace('.png', '.' + lab + '.png'))
