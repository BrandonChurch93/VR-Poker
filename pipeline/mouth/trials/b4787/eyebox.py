#!/usr/bin/env python3
"""eyebox.py <before.glb> <after.glb> <tier> [out.png]: B4802 (2). Between two head files: (a) in the LEFT EYE'S BOX (x 10 to 75 mm, y -30 to 25 mm,
z over -10 mm) the skin points whose shape deltas differ, by shape, count and greatest move, and the same weighted as at the laugh of
tests/scene.sal.laugh-flap (mouthSmile 0.78, cheekSquint 0.6); (b) the albedo picture's texels in the left and the right brow's box of
tests/scene.sal.b2518-brow-fold-nostril (film u 395..565 / 459..629 mirrored is not assumed: the left box alone, as the test names it, and the whole
picture): how many differ and by how much; (c) with out.png: the left brow's box of both pictures side by side, 4 times enlarged, nearest px."""
import sys, io, json, struct, numpy as np
from PIL import Image
src = open(__file__.replace('eyebox.py', 'pairdiff.py')).read().split("a, b = head(sys.argv[1]), head(sys.argv[2])")[0]; exec(src)
def albedo(p):
    g, raw = load(p)
    for im in g['images']:
        if 'albedo' in im.get('name', ''):
            bv = g['bufferViews'][im['bufferView']]; return np.asarray(Image.open(io.BytesIO(raw[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')).astype(int)
a, b = head(sys.argv[1]), head(sys.argv[2]); tier = sys.argv[3]
ia = np.nonzero(a['part'] == 0)[0]; ib = np.nonzero(b['part'] == 0)[0]
from collections import defaultdict
key = lambda d, i: (tuple(np.round(d['P'][i] * 1e6).astype(int)), tuple(np.round(d['UV'][i] * 1e6).astype(int)))
ma = {}; [ma.setdefault(key(a, i), i) for i in ia]
pairs = [(ma[key(b, j)], j) for j in ib if key(b, j) in ma]; I = np.array([p[0] for p in pairs]); J = np.array([p[1] for p in pairs]); P = b['P'][J] * 1000
box = (P[:, 0] > 10) & (P[:, 0] < 75) & (P[:, 1] > -30) & (P[:, 1] < 25) & (P[:, 2] > -10)
print(f"{tier}: skin points matched by place and uv {len(J)}; in the left eye's box {int(box.sum())}")
tb = {n: i for i, n in enumerate(b['names'])}; tot = np.zeros((len(J), 3))
LW = {'mouthSmileLeft': 0.78, 'cheekSquintLeft': 0.6, 'jawOpen': 0.45, 'browOuterUpLeft': 0.52, 'browInnerUp': 0.12, 'noseSneerLeft': 0.14, 'mouthLowerDownLeft': 0.16, 'mouthUpperUpLeft': 0.12}
for t, n in enumerate(a['names']):
    d = (b['T'][tb[n]][J].astype(float) - a['T'][t][I]) * 1000; L = np.linalg.norm(d, axis=1); m = box & (L > 1e-4)
    if n in LW: tot += LW[n] * d
    if m.any(): print(f"   {n}: delta differs on {int(m.sum())} points of the box, greatest {L[m].max():.3f} mm (x {np.abs(d[m, 0]).max():.3f}, y {np.abs(d[m, 1]).max():.3f}, z {np.abs(d[m, 2]).max():.3f}); y's change {d[m, 1].min():.3f} to {d[m, 1].max():.3f} mm, median {np.median(d[m, 1]):.3f}; their box x {P[m, 0].min():.1f}..{P[m, 0].max():.1f} y {P[m, 1].min():.1f}..{P[m, 1].max():.1f} z {P[m, 2].min():.1f}..{P[m, 2].max():.1f} mm")
L = np.linalg.norm(tot, axis=1); m = box & (L > 1e-4)
if m.any(): print(f"   at the laugh's weights: {int(m.sum())} points of the box stand elsewhere, greatest {L[m].max():.3f} mm (y {tot[m, 1].min():.3f} to {tot[m, 1].max():.3f} mm): {L[m].max() * 4.2:.1f} px at 13.3 degrees, {L[m].max() * 2.1:.1f} px at 26.3 (4.2 and 2.1 px a mm)")
else: print("   at the laugh's weights: 0 points of the box stand elsewhere")
A, Bm = albedo(sys.argv[1]), albedo(sys.argv[2]); u0, u1, v0, v1 = (395, 565, 290, 410) if tier == 'film' else (98, 150, 95, 138)
D = np.abs(A - Bm).max(axis=2) if A.shape == Bm.shape else None
if D is None: print(f"   albedo: sizes differ {A.shape} against {Bm.shape}")
else:
    ys, xs = np.nonzero(D > 0); bx = D[v0:v1 + 1, u0:u1 + 1]
    print(f"   albedo {A.shape[1]} by {A.shape[0]}: texels differing {int((D > 0).sum())} (by over 8: {int((D > 8).sum())}), greatest {int(D.max())} of 255, box u {xs.min()}..{xs.max()} v {ys.min()}..{ys.max()}; in the test's left brow box u {u0}..{u1} v {v0}..{v1} ({bx.size} texels): differing {int((bx > 0).sum())}, by over 8: {int((bx > 8).sum())}, by over 40: {int((bx > 40).sum())}, greatest {int(bx.max())}" if len(xs) else f"   albedo: 0 texels differ")
    if len(sys.argv) > 4:
        k = 4 if tier == 'film' else 12; pa = A[v0 - 10:v1 + 11, u0 - 10:u1 + 11].astype(np.uint8); pb = Bm[v0 - 10:v1 + 11, u0 - 10:u1 + 11].astype(np.uint8)
        gap = np.full((pa.shape[0], 6, 3), 255, np.uint8); Image.fromarray(np.concatenate([pa, gap, pb], axis=1)).resize(((pa.shape[1] * 2 + 6) * k, pa.shape[0] * k), Image.NEAREST).save(sys.argv[4])
