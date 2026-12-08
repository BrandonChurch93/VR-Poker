#!/usr/bin/env python3
"""lip_edge_hang.py: how far the upper lip's lower edge hangs at the mouth's middle against its two sides, and how tall the lit
lip stands over the upper teeth at the middle, on one still (numpy, PIL; no render, nothing judged). Written for B3990 (2) BEFORE
the readers' own lines of method were held by this builder: the rule below is this builder's, not theirs, and its numbers are
not theirs.

    python3 -B lip_edge_hang.py STILL.png --box x0,y0,x1,y1 (--seed x,y | --corners xl,xr) [--scale 0.8] [--out R.json]

Lum, tooth px, the opening's dark and the mouth's corners (W their distance, the middle half way) are band_edges_by_column.py's,
word for word; --corners gives the two corner columns by hand where the opening has no dark joined to a seed (the copy). Per
column inside --box: the upper tooth run = the topmost run of 4 or more tooth px (its top row); lip peak = the brightest px that
is no tooth px in the 14 px above the tooth top; min = the darkest px from the lip peak down to 1 px below the tooth top; the lit
lip = the lip peak's run of px with Lum >= half way between min and the peak, up and down; its foot = its lowest row + 1.
Two edges are read, rows counted downward: TEETH = the tooth top row; FOOT = the lit lip's foot.
  at(p)        the median of an edge over the 7 columns about the middle + p W (those that have a tooth run).
  hang(q)      (at(0) - (at(-q) + at(+q)) / 2) / W for q = 0.25 and 0.375: above 0 the edge stands lower in the picture at the
               middle than the mean of its two sides.
  lit lip over tooth rows   the median lit-lip rows over the median tooth rows of the middle 7 columns.
--scale S: the still is made S times its size first (PIL, LANCZOS), --box, --seed, --corners given in the still's own px."""
import argparse, json, sys
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('still'); ap.add_argument('--box', required=True); ap.add_argument('--seed'); ap.add_argument('--corners'); ap.add_argument('--out'); ap.add_argument('--scale', type=float, default=1.0)
a = ap.parse_args(); x0, y0, x1, y1 = (int(round(float(v) * a.scale)) for v in a.box.split(','))
assert '/references/' not in a.still
pic = Image.open(a.still).convert('RGB')
if a.scale != 1.0: pic = pic.resize((int(round(pic.size[0] * a.scale)), int(round(pic.size[1] * a.scale))), Image.LANCZOS)
im = np.asarray(pic).astype(float); L = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
tooth = (im[..., 1] / np.maximum(im[..., 0], 1) >= 0.72) & (L >= 60); dark = L < 60
if a.corners:
    cl, cr = (int(round(float(v) * a.scale)) for v in a.corners.split(',')); W = float(cr - cl); by = '--corners'
else:
    sx, sy = (int(round(float(v) * a.scale)) for v in a.seed.split(','))
    if not dark[sy, sx]: sys.exit('--seed is no dark px (Lum %.1f)' % L[sy, sx])
    seen = np.zeros(L.shape, bool); st = [(sx, sy)]; seen[sy, sx] = True
    while st:
        x, y = st.pop()
        for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if x0 <= u <= x1 and y0 <= v <= y1 and dark[v, u] and not seen[v, u]: seen[v, u] = True; st.append((u, v))
    cols = np.nonzero(seen.any(0))[0]; cl, cr = int(cols[0]), int(cols[-1]); by = "the opening's dark joined to --seed"
    yl = float(np.nonzero(seen[:, cl])[0].mean()); yr = float(np.nonzero(seen[:, cr])[0].mean()); W = float(np.hypot(cr - cl, yr - yl))
mid = (cl + cr) / 2.0
def column(x):
    t = tooth[y0:y1 + 1, x]; run = None; y = 0
    while y < len(t):
        if t[y]:
            e = y
            while e + 1 < len(t) and t[e + 1]: e += 1
            if e - y + 1 >= 4: run = (y + y0, e + y0); break
            y = e + 1
        else: y += 1
    if run is None: return None
    top, bot = run; ys = [y for y in range(max(y0, top - 14), top) if not tooth[y, x]]
    if not ys: return None
    yp = max(ys, key=lambda y: L[y, x]); Lp = float(L[yp, x]); ym = yp + int(np.argmin(L[yp:top + 2, x])); lev = (float(L[ym, x]) + Lp) / 2; yt = yb = yp
    while yt - 1 >= y0 and L[yt - 1, x] >= lev and not tooth[yt - 1, x]: yt -= 1
    while yb + 1 < top and L[yb + 1, x] >= lev: yb += 1
    return {'x': x, 'teeth': top, 'toothRows': bot - top + 1, 'foot': yb + 1, 'litLipRows': yb - yt + 1}
C = {x: column(x) for x in range(max(x0, cl), min(x1, cr) + 1)}
def at(p, key):
    c = int(round(mid + p * W)); v = [C[x][key] for x in range(c - 3, c + 4) if C.get(x)]
    return None if not v else float(np.median(v))
def hang(q, key):
    m, l, r = at(0, key), at(-q, key), at(q, key)
    return None if None in (m, l, r) else round((m - (l + r) / 2) / W, 4)
rnd = lambda v: None if v is None else round(v, 2)
rep = {'tool': 'pipeline/heads/donnie/tripo/second_builder/lip_edge_hang.py', 'still': a.still, 'scale': a.scale, 'boxInTheScaledStill': [x0, y0, x1, y1], 'cornersBy': by, 'cornerColumns': [cl, cr], 'W': round(W, 2), 'middle': mid,
       'columnsWithAToothRun': sum(1 for v in C.values() if v), 'ofColumns': len(C),
       'rowsAtPartsOfWFromTheMiddle': {k: {str(p): rnd(at(p, k)) for p in (-0.375, -0.25, -0.125, 0, 0.125, 0.25, 0.375)} for k in ('teeth', 'foot')},
       'hangOverW': {k: {'0.25': hang(0.25, k), '0.375': hang(0.375, k)} for k in ('teeth', 'foot')},
       'atTheMiddle7Columns': {'litLipRows': rnd(at(0, 'litLipRows')), 'toothRows': rnd(at(0, 'toothRows')),
                               'litLipOverToothRows': None if not at(0, 'toothRows') or at(0, 'litLipRows') is None else round(at(0, 'litLipRows') / at(0, 'toothRows'), 3)}}
print(json.dumps(rep))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
