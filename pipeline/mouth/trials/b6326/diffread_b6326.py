#!/usr/bin/env python3
"""diffread_b6326.py <print.json of sheetdraw_b6320.mjs> (B6326 (5); WORDS_b6326.md pushed first). A read by file, no draw.
For every cell: the px that differ between the plain and the painted still; of them those that pass the words' rule (G over R and over B by 40
or more in the painted still and not in the plain one), those inside the sheet's crop of the mouth, those moved toward green (the least of G-R and
G-B greater in the painted still than in the plain one). For the cells at weight 0: every such px, its place, both colours, the least of G-R and
G-B in each, whether it lies in the crop, and how far (px, the greater of dx and dy) from the nearest px that passes the rule in the same head and
view at weight 1."""
import json, sys
import numpy as np
from PIL import Image
d = json.load(open(sys.argv[1])); CROP = {'close': (340, 380, 740, 600), 'seat': (490, 485, 590, 540)}
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
tot0 = 0
for key, pg in d['pages'].items():
    for view in ('close', 'seat'):
        cs = [c for c in pg['cells'] if c['view'] == view]; x0, y0, x1, y1 = CROP[view]
        w1 = [c for c in cs if c['weight'] == 1][0]; g1 = (gm(ld(w1['paint'])) >= 40) & ~(gm(ld(w1['plain'])) >= 40); ys1, xs1 = np.where(g1)
        for c in cs:
            A, B = ld(c['plain']), ld(c['paint']); df = np.abs(A - B).max(axis=2) > 0; rule = (gm(B) >= 40) & ~(gm(A) >= 40)
            ys, xs = np.where(df); inc = int(((xs >= x0) & (xs < x1) & (ys >= y0) & (ys < y1)).sum()); tg = int((gm(B)[df] > gm(A)[df]).sum())
            print(f"{key} | {view} | weight {c['weight']} | differ {int(df.sum())} | pass the rule {int(rule.sum())} | differ and do not pass {int((df & ~rule).sum())} | pass and do not differ {int((rule & ~df).sum())} | differ inside the crop {inc} | moved toward green {tg} | greatest change of a channel among those that do not pass {int(np.abs(A - B).max(axis=2)[df & ~rule].max()) if (df & ~rule).any() else 0}")
            if c['weight'] == 0:
                tot0 += int(df.sum())
                for y, x in zip(ys, xs):
                    near = int(np.maximum(np.abs(xs1 - x), np.abs(ys1 - y)).min()) if len(xs1) else None
                    print(f"    x {x} y {y} | plain {tuple(int(v) for v in A[y, x])} least {int(gm(A)[y, x])} | painted {tuple(int(v) for v in B[y, x])} least {int(gm(B)[y, x])} | in the crop {bool(x0 <= x < x1 and y0 <= y < y1)} | from the row's px at weight 1: {near} px")
print(f"the px that differ at weight 0, all 6 cells: {tot0}")
