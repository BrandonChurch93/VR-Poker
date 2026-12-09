#!/usr/bin/env python3
"""band_sides.py <rough or film glb> [degrees, 90]: print. Every shape of the head alone at 1 (and the laugh of
scratch/dark_line.onf4a01da7.json) in which two triangles of the skin within 10 mm under the lower lip's line (the band
of the test's row A, as fold_pair.py takes it) meet at over the angle: the sides, their triangles and points, the angle
at rest, and the area of each triangle in the shape. No file is written."""
import json, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def band(g):
    P, part = g["P"], g["part"]; pt = A.parts(g); lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    return inb, pt
def sides(tri, inb, grp):
    ed = {}
    for k in np.nonzero(inb[tri].all(1))[0]:
        G = grp[tri[k]]
        for i, j in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[i], G[j]), max(G[i], G[j])), []).append(int(k))
    return [(e, v) for e, v in ed.items() if len(v) == 2]
fn = lambda X, t: unit(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]]))
ar = lambda X, t: float(np.linalg.norm(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]])) / 2 * 1e6)
g = LT.load(sys.argv[1]); deg = float(sys.argv[2]) if len(sys.argv) > 2 else 90.0; P, T, tri = g["P"], g["T"], g["tri"]; inb, pt = band(g); grp = pt["grp"]; S = sides(tri, inb, grp)
W = json.load(open(HERE + "/scratch/dark_line.onf4a01da7.json")); W = W.get("weights", W.get("shapes", W)) if isinstance(W, dict) else W
def lay(w):
    Q = P.copy()
    for k, v in w.items():
        if k in T and isinstance(v, (int, float)): Q = Q + v * T[k]
    return Q
between = lambda X, a, b: float(np.degrees(np.arccos(np.clip(fn(X, tri[a]) @ fn(X, tri[b]), -1, 1))))
print("band_sides", sys.argv[1], ": %d band points, %d sides; over %.0f degrees:" % (int(inb.sum()), len(S), deg))
for name, w in [("the laugh", W)] + [(k, {k: 1.0}) for k in T]:
    X = lay(w); hits = [(between(X, a, b), e, a, b) for e, (a, b) in S]; hits = [h for h in hits if h[0] > deg]
    for d, e, a, b in sorted(hits, reverse=True):
        mv = lambda i: "(%.2f, %.2f, %.2f)" % tuple((X[i] - P[i]) * 1000)
        print("  %s: %.1f (at rest %.1f) at the side of groups %s, triangles %d %s and %d %s; areas %.2f and %.2f mm2 (at rest %.2f, %.2f); moves mm: %s" % (name, d, between(P, a, b), e, a, tri[a].tolist(), b, tri[b].tolist(), ar(X, tri[a]), ar(X, tri[b]), ar(P, tri[a]), ar(P, tri[b]), "; ".join("%d %s" % (i, mv(i)) for i in sorted(set(tri[a].tolist()) | set(tri[b].tolist())))))
