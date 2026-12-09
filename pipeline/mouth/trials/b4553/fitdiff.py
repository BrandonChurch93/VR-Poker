#!/usr/bin/env python3
"""fitdiff.py <A.glb> <B.glb> <label A> <label B>: the lead's B4553 (1), B4554 (2): two fitted films of Vince, the draw `head`, row by row and by part
(_PART: 0 and over 5 = the head's; 1 to 5 = the mouth's piece): the rows whose place at rest differs by more than 0.0001 mm, and for each shape the rows whose
delta differs by more than 0.0001 mm. No draw; no file is written; the print is the record."""
import sys, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
def rd(p):
    g, b = glbio.load(p); d = glbio.read_draw(g, b, 'head'); return d['attrs']['POSITION'].astype(float) * 1000.0, np.round(d['attrs']['_PART'][:, 0]).astype(int), d['names'], d['targets'], d
A, ap, an, at, da = rd(sys.argv[1]); B, bp, bn, bt, db = rd(sys.argv[2]); la, lb = sys.argv[3], sys.argv[4]
print(f"{la} against {lb}, row by row, by part; a row differs if any of x, y, z differs by more than 0.0001 mm")
print(f" rows {len(A)} and {len(B)}; parts the same: {len(A) == len(B) and bool((ap == bp).all())}; shapes {len(an)} and {len(bn)}, names the same: {an == bn}")
assert len(A) == len(B) and (ap == bp).all() and an == bn
head = (ap == 0) | (ap > 5)
d = np.abs(A - B).max(1); r = np.nonzero(d > 1e-4)[0]
print(f" rest: rows differing {len(r)}, by part {dict((int(p), int((ap[r] == p).sum())) for p in np.unique(ap[r]))}; of the head's parts {int(head[r].sum())}; greatest {d.max():.4f} mm; rows {r.tolist()[:40]}")
for k in sorted(da['attrs']):
    if k == 'POSITION': continue
    x = np.asarray(da['attrs'][k]).astype(float); y = np.asarray(db['attrs'][k]).astype(float); e = np.abs(x - y).reshape(len(A), -1).max(1)
    print(f" {k}: rows differing (any bit) {int((e > 0).sum())}, greatest {e.max():.6g}" + (f", by part {dict((int(p), int(((e > 0) & (ap == p)).sum())) for p in np.unique(ap[e > 0]))}" if (e > 0).any() else ""))
print(f" triangles the same: {np.array_equal(np.asarray(da['indices']), np.asarray(db['indices'])) if 'indices' in da else 'no key indices: ' + str(sorted(da.keys()))}")
n = 0
for i, name in enumerate(an):
    e = np.abs(np.asarray(at[i]).astype(float) - np.asarray(bt[i]).astype(float)).max(1) * 1000.0; r = np.nonzero(e > 1e-4)[0]
    if len(r):
        n += 1; print(f" shape {name:22s} rows differing {len(r):5d}, by part {dict((int(p), int((ap[r] == p).sum())) for p in np.unique(ap[r]))}; of the head's parts {int(head[r].sum())}; greatest {e.max():.4f} mm (head's parts {e[head].max():.4f})")
print(f" shapes with a row differing: {n} of {len(an)}")
