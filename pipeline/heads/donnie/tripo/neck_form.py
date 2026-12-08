#!/usr/bin/env python3
"""neck_form.py: B1395 (6)(iii)(iv): the tier's own neck under the line where Brandon's file's paint ends is laid fair between his
file's surface and the neck's lowest ring (numpy, scipy). His file's surface does not move: only points of the head's own skin
that have none of his paint within --keep mm of them at rest move, and the lowest ring stays where it is.

  python3 neck_form.py --glb IN.glb --out OUT.glb --own N [--keep 2.5] [--under -118] [--round 120] [--normals 1] [--report r.json]

WHAT (measured on the head of 900b8e93): under his file's ragged end the tier's own neck narrows from radius 78 mm at 158 mm
under the eyes' line to 62 at 198 at his sides, with a wave at 50 to 70 degrees round the neck (59.4 at -166, 65 at -182, 59 at
-190, 62 at -222); the seat reads that as steps in the outline and as a hard crease where the under-jaw meets the neck.
  free points   welded points of the own skin (the first --own triangles) under --under mm, within --round degrees of the front
                about the neck's axis (x 0, z -92 mm), not on the lowest ring, with no PAINT texel (neck_read.py's line) within
                --keep mm at rest. Everything else is fixed.
  the form      the free points take the places that make the surface's bending least between the fixed ones: L M^-1 L x = 0
                with the cotangent weights of the present surface (a weight under 0.02 is raised to 0.02), M each point's
                third of its triangles' areas. So the neck leaves his file's surface in the file's own direction and reaches
                the ring without a wave. No point is added, no triangle, no place in the picture.
  --normals 1   the free points and the fixed points beside them take the area-weighted normal of the new surface (0 keeps
                every fixed point's normal, so his file's own shading stays to its last point).
Shapes: the moved points keep their own shape rows as they are (a shape row is a difference, and none is touched).
"""
import sys, os, json, hashlib, argparse
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spl
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, neck_read as nr

CX, CZ = 0.0, -92.0

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--own', type=int, required=True)
    ap.add_argument('--keep', type=float, default=2.5); ap.add_argument('--under', type=float, default=-118.0); ap.add_argument('--round', type=float, default=120.0)
    ap.add_argument('--normals', type=int, default=1); ap.add_argument('--report'); o = ap.parse_args()
    J, B = glbedit.load(o.glb); m = glbedit.read(J, B, 'head'); P = m['P'].astype(np.float64) * 1000.0; T = m['T'][:o.own]
    L = nr.the_line(o.glb, o.own); paint = L['pos'][L['paint']]; tp = cKDTree(paint)
    _, w = np.unique(np.round(P / 0.01).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); nw = w.max() + 1
    rep = np.zeros((nw, 3)); rep[w] = P; Tw = w[T]; ok = (Tw[:, 0] != Tw[:, 1]) & (Tw[:, 1] != Tw[:, 2]) & (Tw[:, 0] != Tw[:, 2]); Tw = Tw[ok]
    Tw = Tw[np.unique(np.sort(Tw, 1), axis=0, return_index=True)[1]]
    sub = (rep[Tw][:, :, 1] < o.under + 30).any(1); Ts = Tw[sub]; used = np.unique(Ts)
    E = np.sort(np.concatenate([Ts[:, [0, 1]], Ts[:, [1, 2]], Ts[:, [2, 0]]]), 1); u, c = np.unique(E, axis=0, return_counts=True)
    ring = np.zeros(nw, bool); ring[u[c == 1].ravel()] = True                       # any open edge's points (the lowest ring; the cut of this part above)
    dpaint = tp.query(rep)[0]; ang = np.degrees(np.arctan2(rep[:, 0] - CX, rep[:, 2] - CZ))
    isused = np.zeros(nw, bool); isused[used] = True
    free = isused & (rep[:, 1] < o.under) & (np.abs(ang) <= o.round) & ~ring & (dpaint > o.keep)
    inner = np.ones(nw, bool); inner[np.unique(Tw[~sub])] = False; free &= inner | (rep[:, 1] < o.under)   # a point shared with the part left out stays
    # cotangent Laplacian and masses on the part
    A = rep[Ts]; I = []; Jx = []; V = []; mass = np.zeros(nw)
    for k in range(3):
        i, j, l = Ts[:, k], Ts[:, (k + 1) % 3], Ts[:, (k + 2) % 3]
        a = rep[i] - rep[l]; b = rep[j] - rep[l]; cr = np.linalg.norm(np.cross(a, b), axis=1); cot = np.maximum((a * b).sum(1) / np.maximum(cr, 1e-9), 0.02) * 0.5
        I += [i, j, i, j]; Jx += [j, i, i, j]; V += [-cot, -cot, cot, cot]
    ar = 0.5 * np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1)
    for k in range(3): np.add.at(mass, Ts[:, k], ar / 3)
    Lm = sp.csr_matrix((np.concatenate(V), (np.concatenate(I), np.concatenate(Jx))), shape=(nw, nw))
    Mi = sp.diags(1.0 / np.maximum(mass, 1e-6)); Q = (Lm @ Mi @ Lm).tocsr()
    fi = np.nonzero(free)[0]; xi = np.nonzero(isused & ~free)[0]
    X = rep.copy(); rhs = -Q[fi][:, xi] @ rep[xi]; solve = spl.factorized(Q[fi][:, fi].tocsc())
    for k in range(3): X[fi, k] = solve(rhs[:, k])
    move = np.linalg.norm(X - rep, axis=1)
    P2 = P.copy(); moved = free[w]; P2[moved] = X[w[moved]]
    m2 = dict(m); m2['P'] = (P2 / 1000.0).astype(np.float32)
    # normals: area-weighted over the own skin's welded points, taken by the free points (and the fixed beside them with --normals 1)
    fn = np.cross(X[Tw[:, 1]] - X[Tw[:, 0]], X[Tw[:, 2]] - X[Tw[:, 0]]); acc = np.zeros((nw, 3))
    for k in range(3): np.add.at(acc, Tw[:, k], fn)
    Nn = acc / np.maximum(np.linalg.norm(acc, axis=1, keepdims=True), 1e-20)
    take = free.copy()
    if o.normals:
        beside = np.zeros(nw, bool); tf = free[Ts].any(1); beside[np.unique(Ts[tf])] = True; take |= beside
    ownpt = np.zeros(len(P), bool); ownpt[np.unique(T)] = True; tk = take[w] & ownpt
    N2 = m['N'].astype(np.float64).copy(); turn = np.degrees(np.arccos(np.clip((N2[tk] * Nn[w[tk]]).sum(1), -1, 1))); N2[tk] = Nn[w[tk]]; m2['N'] = N2.astype(np.float32)
    J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(o.out, J2, B2)
    r = np.hypot(X[:, 0] - CX, X[:, 2] - CZ); r0 = np.hypot(rep[:, 0] - CX, rep[:, 2] - CZ)
    out = dict(tool='pipeline/heads/donnie/tripo/neck_form.py', glb=os.path.basename(o.glb), sha256Before=hashlib.sha256(open(o.glb, 'rb').read()).hexdigest(),
               sha256After=hashlib.sha256(open(o.out, 'rb').read()).hexdigest(), bytesAfter=os.path.getsize(o.out), own=o.own, keepMm=o.keep, underMm=o.under, roundDeg=o.round, normals=o.normals,
               weldedPointsOfThePart=int(len(used)), freePoints=int(free.sum()), pointRowsMoved=int(moved.sum()), pointRowsWithNewNormals=int(tk.sum()),
               moveMm=dict(median=round(float(np.median(move[fi])), 2), q90=round(float(np.quantile(move[fi], 0.9)), 2), most=round(float(move[fi].max()), 2)),
               normalsTurnDeg=dict(median=round(float(np.median(turn)), 1), most=round(float(turn.max()), 1)) if tk.any() else None,
               nearestPaintOfAMovedPointMm=round(float(dpaint[fi].min()), 2),
               radiusAtHisSidesMm={str(y): [round(float(r0[k].mean()), 1), round(float(r[k].mean()), 1)] for y in range(-150, -221, -10)
                                   for k in [isused & (np.abs(np.abs(ang) - 80) < 15) & (np.abs(X[:, 1] - y) < 5)] if k.any()})
    if o.report: json.dump(out, open(o.report, 'w'), indent=1)
    print(json.dumps(out))

if __name__ == '__main__':
    main()
