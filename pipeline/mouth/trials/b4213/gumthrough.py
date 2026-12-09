#!/usr/bin/env python3
"""gumthrough.py <head.glb> <face json> [parts, default 4]: B4213 (2). through.py's count (the straight ray along +z from a point crosses the soft surface, skin 0 or
lining 5, an odd number of times) for the points of the parts named (the gum 4 by default, which through.py and the fit's own count leave out), in the face given.
Printed: the count, where those points stand (x, y, z in mm), how far in front of the nearest crossed surface the farthest of them stands, and the count with the
part moved back (-z) by 0.5 mm steps until it reads 0. Reads the file only; no draw."""
import sys, json, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; P = A['POSITION'].astype(float).copy(); F = np.asarray(d['idx']).reshape(-1, 3)
part = np.round(A['_PART'][:, 0]).astype(int); face = json.loads(sys.argv[2]); parts = [int(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else [4]
for k, v in face.items():
    if k in d['names']: P += v * d['targets'][d['names'].index(k)]
soft = F[part[F[:, 0]] == 0]; T = F[np.isin(part[F[:, 0]], parts)]
# the part's points and, beside them, seven places on each of its triangles (its middle, its sides' middles, a place near each corner): a triangle can stand
# before the skin where none of its corners does
BW = np.array([[1, 1, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]], float); BW /= BW.sum(1)[:, None]
P = np.vstack([P, (BW[None, :, :, None] * P[T][:, None, :, :]).sum(2).reshape(-1, 3)]); n0 = len(part); pts = np.r_[np.nonzero(np.isin(part, parts))[0], np.arange(n0, len(P))]
a, b_, c = P[soft[:, 0]], P[soft[:, 1]], P[soft[:, 2]]; area = (b_[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b_[:, 1] - a[:, 1]); ok = area != 0
def count(dz):
    odd = np.zeros(len(pts), bool); deep = np.zeros(len(pts))
    for j, i in enumerate(pts):
        p = P[i]
        w0 = ((b_[:, 0] - p[0]) * (c[:, 1] - p[1]) - (c[:, 0] - p[0]) * (b_[:, 1] - p[1])) / np.where(ok, area, 1)
        w1 = ((c[:, 0] - p[0]) * (a[:, 1] - p[1]) - (a[:, 0] - p[0]) * (c[:, 1] - p[1])) / np.where(ok, area, 1); w2 = 1 - w0 - w1
        m = ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0); z = w0[m] * a[m, 2] + w1[m] * b_[m, 2] + w2[m] * c[m, 2]
        hit = z > p[2] - dz; odd[j] = hit.sum() % 2 == 0 and m.sum() > 0 and (z < p[2] - dz).any()   # no skin before the point, some behind it: the point stands before the skin
        if odd[j]: deep[j] = (p[2] - dz - z[z < p[2] - dz].max())
    return odd, deep
odd, deep = count(0.0); q = P[pts[odd]] * 1000
print(f'{sys.argv[1]}: points of part(s) {parts} and places on their {len(T)} triangles: {len(pts)}; standing before the skin along +z (skin behind, none before): {int(odd.sum())}')
if odd.any():
    print(f'   they stand in x {q[:, 0].min():+.1f} to {q[:, 0].max():+.1f}, y {q[:, 1].min():+.1f} to {q[:, 1].max():+.1f}, z {q[:, 2].min():+.1f} to {q[:, 2].max():+.1f} mm; the farthest {deep.max() * 1000:.2f} mm before the skin behind it, median {np.median(deep[odd]) * 1000:.2f} mm')
    for s in np.arange(0.5, 8.01, 0.5):
        o, _ = count(-s * 0.001) if False else count(s * 0.001)
        print(f'   moved back {s:.1f} mm: {int(o.sum())}', end=';')
        if not o.any(): break
    print()
