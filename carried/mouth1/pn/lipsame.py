#!/usr/bin/env python3
"""lipsame.py <head file before> <head file after>: B4932 (b). Whether a lip point the mouth's fit reads changed between two unfitted head files (the files
alone, no draw). THE LIPS' EDGE = the skin's (part 0) points of the file before whose rest place a point of mouth parts 1 to 5 shares, or that stand in a triangle
holding a point of parts 1 to 5 (the loop the fit cuts at). THE LIPS = the skin's points within 6 mm of a point of that edge. Printed: the rows whose POSITION or NORMAL differ, by part, with their box; how many
of them are of the edge and of the lips; the least way from a point of the edge to a differing row; whether uv, colour, _PART, the triangles and every
shape's deltas (place and normal) are the same; and for each picture whose bytes differ, the texels that differ (decoded), their uv box, and how many
triangles that hold a point of the edge, and of the lips, cover a differing texel (by the triangle's uv box, then texel centres inside it)."""
import sys, io, json, numpy as np
from PIL import Image
src = open('/home/user/workspace/VR-Poker/pipeline/mouth/trials/b4787/pairdiff.py').read().split("a, b = head(sys.argv[1]), head(sys.argv[2])")[0]; exec(src)
def pics(p):
    g, raw = load(p); o = {}
    for im in g.get('images', []):
        v = g['bufferViews'][im['bufferView']]; o[im.get('name')] = np.array(Image.open(io.BytesIO(raw[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGBA')).astype(int)
    return o
a, b = head(sys.argv[1]), head(sys.argv[2]); n = len(a['P'])
print(f"before {sys.argv[1]}: points {n}; after {sys.argv[2]}: points {len(b['P'])}")
same = lambda k: a[k].shape == b[k].shape and bool((a[k] == b[k]).all())
print(f"   the same row for row: uv {same('UV')}, colour {same('C')}, _PART {same('part')}, triangles {same('F')}; shapes {len(a['T'])} and {len(b['T'])}, names the same {a['names'] == b['names']}; shapes whose place deltas differ {sum(not np.array_equal(x, y) for x, y in zip(a['T'], b['T']))}; whose normal deltas differ {sum((x is None) != (y is None) or (x is not None and not np.array_equal(x, y)) for x, y in zip(a['TN'], b['TN']))}")
dp = (a['P'] != b['P']).any(1); dn = (a['N'] != b['N']).any(1); d = dp | dn; mm = a['P'] * 1000
box = lambda m: 'none' if not m.any() else 'x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f mm' % tuple(np.ravel(np.stack([mm[m].min(0), mm[m].max(0)]).T))
print(f"   rows whose POSITION differs {int(dp.sum())} (by part {dict(zip(*np.unique(a['part'][dp], return_counts=True)))}; box {box(dp)}; greatest move {1000 * np.linalg.norm(a['P'] - b['P'], axis=1).max():.3f} mm)")
ang = np.degrees(np.arccos(np.clip((a['N'] * b['N']).sum(1) / np.maximum(1e-12, np.linalg.norm(a['N'], axis=1) * np.linalg.norm(b['N'], axis=1)), -1, 1)))
print(f"   rows whose NORMAL differs {int(dn.sum())} (by part {dict(zip(*np.unique(a['part'][dn], return_counts=True)))}; box {box(dn)}; greatest turn {ang.max():.2f} degrees)")
key = lambda P: [tuple(r) for r in np.round(P * 1e6).astype(np.int64)]
inside = set(k for k, p in zip(key(a['P']), a['part']) if 1 <= p <= 5)
edge = np.array([p == 0 and k in inside for k, p in zip(key(a['P']), a['part'])])
fp = a['part'][a['F']]; join = a['F'][((fp >= 1) & (fp <= 5)).any(1) & (fp == 0).any(1)]; byidx = np.zeros(n, bool); byidx[join.ravel()] = True; byidx &= a['part'] == 0
print(f"   skin points at a place a point of parts 1 to 5 shares: {int(edge.sum())}; skin points in a triangle that holds a point of parts 1 to 5: {int(byidx.sum())} ({len(join)} such triangles)"); edge |= byidx
E = mm[edge]; skin = a['part'] == 0
near = np.zeros(n, bool)
for i in np.nonzero(skin)[0]: near[i] = np.linalg.norm(E - mm[i], axis=1).min() <= 6.0
print(f"THE LIPS' EDGE: {int(edge.sum())} skin points at {len(set(key(a['P'][edge])))} places, box {box(edge)}; of them with POSITION differing {int((dp & edge).sum())}, with NORMAL differing {int((dn & edge).sum())}")
print(f"THE LIPS (skin within 6 mm of the edge): {int(near.sum())} points, box {box(near)}; of them with POSITION differing {int((dp & near).sum())}, with NORMAL differing {int((dn & near).sum())}")
if d.any():
    w = np.array([np.linalg.norm(mm[d] - e, axis=1).min() for e in E]); print(f"   the least way from a point of the edge to a differing row: {w.min():.2f} mm (the differing row nearest: y {mm[d][np.argmin(np.linalg.norm(mm[d] - E[np.argmin(w)], axis=1))][1]:.1f} mm; the edge's lowest y {E[:, 1].min():.1f} mm)")
pa, pb = pics(sys.argv[1]), pics(sys.argv[2])
for name in pa:
    if name not in pb or pa[name].shape != pb[name].shape: print(f"PICTURE {name}: sizes {pa[name].shape} and {pb.get(name, np.zeros(0)).shape}"); continue
    df = (pa[name] != pb[name]).any(2)
    if not df.any(): continue
    H, W = df.shape; ys, xs = np.nonzero(df); print(f"PICTURE {name} ({W} x {H}): texels differing {int(df.sum())}; their box u {xs.min() / W:.4f}..{(xs.max() + 1) / W:.4f}, v {ys.min() / H:.4f}..{(ys.max() + 1) / H:.4f}; greatest step {int(np.abs(pa[name] - pb[name]).max())} of 255")
    def covered(mask):
        c = 0; tri = a['F'][(mask[a['F']].any(1)) & (a['part'][a['F']] == 0).all(1)]
        for t in tri:
            uv = a['UV'][t]; x0, x1 = int(np.floor(uv[:, 0].min() * W)), int(np.ceil(uv[:, 0].max() * W)); y0, y1 = int(np.floor(uv[:, 1].min() * H)), int(np.ceil(uv[:, 1].max() * H))
            sub = df[max(0, y0 - 1):y1 + 1, max(0, x0 - 1):x1 + 1]; c += bool(sub.any())
        return c, len(tri)
    c, t = covered(edge); print(f"   skin triangles holding a point of the edge: {t}; of them whose uv box (grown 1 texel) holds a differing texel: {c}")
    c, t = covered(near); print(f"   skin triangles holding a point of the lips: {t}; of them whose uv box (grown 1 texel) holds a differing texel: {c}")
for i in np.nonzero((dp | dn) & near)[0]:
    print(f"   a differing row of the lips: row {i}, rest place ({mm[i][0]:.1f}, {mm[i][1]:.1f}, {mm[i][2]:.1f}) mm, moved {1000 * np.linalg.norm(a['P'][i] - b['P'][i]):.3f} mm, normal turned {ang[i]:.2f} degrees, {np.linalg.norm(E - mm[i], axis=1).min():.2f} mm from the edge")
