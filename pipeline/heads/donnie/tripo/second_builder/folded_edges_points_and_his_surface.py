#!/usr/bin/env python3
"""folded_edges_points_and_his_surface.py: a PRINT, read-only: round one place at rest, WHICH skin triangles and points of a head
file make the edges that fold by more than --over deg, and how they lie to Brandon's own Tripo surface. It changes nothing,
judges nothing; his file is only read (never in git).

    python3 -B second_builder/folded_edges_points_and_his_surface.py --his TRIPO.glb --place cut.json --at x,y,z --within 10
            --over 90 --head rough=ROUGH.glb,ROUGH.json [--head film=..] [--says ".."] --out r.json

The edges are counted as fold_at_a_place_his_and_the_heads.py counts them (skin triangles = the first
fit.linings.trianglesThatOwnTexels of the head draw; two triangles sharing two places; one of them within --within mm of --at).
FOR EACH HEAD: the edges folding over --over deg; the triangles on them and, of those, how many are TURNED (their flat normal
over 90 deg from his surface's own normal at his point nearest the triangle's middle) and how many lie over 1 mm off his surface;
the points on those edges (points at one place being one): how many, their distance in mm to his nearest point (median,
greatest, how many over 1 mm) and, for the points over 1 mm off, whether they lie BEHIND his surface (against his normal) or
before it; the area in mm2 of the turned triangles; each edge as a row (its middle in mm, its fold, its two triangles' angles
to his normal, its two ends' mm to his surface). His normals: the area-weighted mean of his triangles' flat normals at each of
his points. numpy, scipy, glbio.py and his_surface.py (one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, his_surface
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--place', required=True); ap.add_argument('--at', required=True); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--over', type=float, default=90.0); ap.add_argument('--head', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); R = a.within
Ph, Th, how = his_surface.placed(a.his, a.place); sel = np.linalg.norm(Ph[Th].mean(1) - at, axis=1) <= R + 40; Tn = Th[sel]; Fh = np.cross(Ph[Tn[:, 1]] - Ph[Tn[:, 0]], Ph[Tn[:, 2]] - Ph[Tn[:, 0]])
ids = np.unique(Tn); back = np.full(len(Ph), -1); back[ids] = np.arange(len(ids)); Nh = np.zeros((len(ids), 3))
for k in range(3): np.add.at(Nh, back[Tn[:, k]], Fh)
Nh = Nh / np.maximum(np.linalg.norm(Nh, axis=1, keepdims=True), 1e-20); Pn = Ph[ids]; tree = cKDTree(Pn); rep = {}
for h in a.head:
    name, rest = h.split('=', 1); g, j = rest.split(','); J, B = glbio.load(g); mi, pr = glbio.mesh(J, B, 'head'); P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000; I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)
    tj = json.load(open(j)); assert tj['sha256'] == sha(g), j + ' is not of ' + g; T = I[:tj['fit']['linings']['trianglesThatOwnTexels']]
    mid = P[T].mean(1); dist = np.linalg.norm(mid - at, axis=1); near = dist <= R; cand = np.nonzero(dist <= R + 15)[0]
    Fa = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); area = np.linalg.norm(Fa, axis=1) / 2; F = Fa / np.maximum(np.linalg.norm(Fa, axis=1, keepdims=True), 1e-20)
    used = np.unique(T[cand]); _, pl = np.unique(np.round(P[used], 4), axis=0, return_inverse=True); place = dict(zip(used.tolist(), pl.reshape(-1).tolist())); by = {}; first = {}
    for v in used.tolist(): first.setdefault(place[v], v)
    for t in cand:
        q = [place[int(v)] for v in T[t]]
        for k in range(3):
            e = tuple(sorted((q[k], q[(k + 1) % 3])))
            if e[0] != e[1]: by.setdefault(e, []).append(int(t))
    def toHis(X):
        d, i = tree.query(X); side = ((X - Pn[i]) * Nh[i]).sum(1); return d, i, side
    rows = []; tris = set(); pts = set()
    for e, ts in by.items():
        if len(ts) != 2 or not (near[ts[0]] or near[ts[1]]): continue
        f = float(np.degrees(np.arccos(np.clip((F[ts[0]] * F[ts[1]]).sum(), -1, 1))))
        if f <= a.over: continue
        ends = np.array([P[first[e[0]]], P[first[e[1]]]]); d, i, side = toHis(ends); dm, im, _ = toHis(mid[ts]); ang = np.degrees(np.arccos(np.clip((F[ts] * Nh[im]).sum(1), -1, 1)))
        rows.append(dict(middleMm=[round(float(x), 1) for x in ends.mean(0)], foldDeg=round(f, 1), trianglesDegFromHisNormal=[round(float(x), 1) for x in ang], endsMmToHis=[round(float(x), 2) for x in d], endPoints=[int(first[e[0]]), int(first[e[1]])], triangles=[int(x) for x in ts])); tris.update(ts); pts.update(e)
    tl = sorted(tris); pv = np.array([first[p] for p in sorted(pts)], int)
    if tl:
        dm, im, _ = toHis(mid[tl]); ang = np.degrees(np.arccos(np.clip((F[tl] * Nh[im]).sum(1), -1, 1))); turned = ang > 90; d, i, side = toHis(P[pv]); off = d > 1
        s = dict(edgesFoldingOver=len(rows), trianglesOnThem=len(tl), ofThemTurnedOver90FromHisNormal=int(turned.sum()), turnedTrianglesAreaMm2=round(float(area[tl][turned].sum()), 1), trianglesOver1MmOffHis=int((dm > 1).sum()),
                 pointsOnThem=int(len(pv)), pointsMmToHis=dict(median=round(float(np.median(d)), 2), greatest=round(float(d.max()), 2), over1Mm=int(off.sum())), pointsOver1MmOff=dict(behindHisSurface=int((side[off] < 0).sum()), beforeHisSurface=int((side[off] >= 0).sum())))
    else: s = dict(edgesFoldingOver=0)
    rep[name] = dict(file=os.path.basename(g), sha256=sha(g), skinTrianglesWithin=int(near.sum()), skinTrianglesAreaWithinMm2=round(float(area[near].sum()), 1), **s, edges=sorted(rows, key=lambda r: -r['foldDeg']))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/folded_edges_points_and_his_surface.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, atMm=at.tolist(), withinMm=R, overDeg=a.over, his=how, heads=rep,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
for n, h in rep.items(): print(n, {k: v for k, v in h.items() if k not in ('edges', 'file', 'sha256')})
