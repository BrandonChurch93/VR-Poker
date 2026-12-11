#!/usr/bin/env python3
"""greenwhere_b6326.py <print.json of sheetdraw_b6320.mjs> (the run-down named in Report 380). A read by file, no draw.
(a) For every plain still of the 18 cells: the px that pass the green rule (G over R and over B by 40 or more), their box, how many lie inside the
sheet's crop of the mouth, and the median colour of them.
(b) For each head and view: the px that differ between the plain still at weight 0 and at 0.5, and at 0 and at 1: the count, the box, how many lie
inside the crop, how many outside; and each px outside the crop if there are 12 or fewer."""
import json, sys
import numpy as np
from PIL import Image
d = json.load(open(sys.argv[1])); CROP = {'close': (340, 380, 740, 600), 'seat': (490, 485, 590, 540)}
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
box = lambda m: (lambda ys, xs: (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else None)(*np.where(m))
tot = 0
for key, pg in d['pages'].items():
    for view in ('close', 'seat'):
        x0, y0, x1, y1 = CROP[view]; cs = {c['weight']: ld(c['plain']) for c in pg['cells'] if c['view'] == view}
        for w, M in cs.items():
            g = (M[..., 1] - M[..., 0] >= 40) & (M[..., 1] - M[..., 2] >= 40); n = int(g.sum()); tot += n
            print(f"(a) {key} | {view} | weight {w} | plain px that pass the green rule {n} | box {box(g)} | inside the mouth's crop {int(g[y0:y1, x0:x1].sum())} | their median colour {tuple(int(v) for v in np.median(M[g], axis=0)) if n else None}")
        for w in (0.5, 1):
            df = np.abs(cs[0] - cs[w]).max(axis=2) > 0; inc = int(df[y0:y1, x0:x1].sum()); out = df.copy(); out[y0:y1, x0:x1] = False
            print(f"(b) {key} | {view} | plain at weight 0 against plain at weight {w} | differ {int(df.sum())} | box {box(df)} | inside the crop {inc} | outside {int(out.sum())} | box of those outside {box(out)}")
            if 0 < out.sum() <= 12:
                for y, x in zip(*np.where(out)): print(f"      outside: ({x}, {y}) at weight 0 {tuple(int(v) for v in cs[0][y, x])}, at weight {w} {tuple(int(v) for v in cs[w][y, x])}")
print(f"plain px that pass the green rule, all 18 plain stills: {tot}")
