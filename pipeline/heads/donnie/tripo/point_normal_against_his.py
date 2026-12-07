#!/usr/bin/env python3
"""point_normal_against_his.py: a READER. For named points of a rough head: the stored normal against Brandon's own surface at that place
and against the rough's own rows through the point (numpy, scipy). It changes nothing and judges nothing.

    python3 point_normal_against_his.py --his /tmp/tripo/donnie_head_tripo_5b6fceb5.glb --place cut.json --glb HEAD.rough.glb
            --points 1457,5670 [--out r.json]

Asked by the lead's B2129 (4) (the hair's builder's rows C and SP at point 1457). Per point it says: its place; its stored normal; the
nearest point of his file, how far, and his normal there (his rows' normals summed at his point, by area); the angle between the two; the
mean normal of the rough's own skin rows through the point (by area) and the angles to it; his rows' mean normal within 0.5, 1, 2, 3, 5,
8 mm of the point (by area), each against the stored normal and against the rough rows' mean; and his normals weighted by the point's
own weight over the rough rows it stands for (his row's middle dropped onto the rough row, within 4 mm of its plane). His file is read
from /tmp and never goes into git.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import his_surface, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--place', default=os.path.join(HERE, 'cut.json')); ap.add_argument('--glb', required=True); ap.add_argument('--points', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); un = lambda v: v / max(float(np.linalg.norm(v)), 1e-20); ang = lambda u, v: round(float(np.degrees(np.arccos(np.clip(un(u) @ un(v), -1, 1)))), 1); r3 = lambda v: [round(float(x), 4) for x in v]
Pm, T, how = his_surface.placed(a.his, a.place); fn = np.cross(Pm[T[:, 1]] - Pm[T[:, 0]], Pm[T[:, 2]] - Pm[T[:, 0]]) / 2; vn = np.zeros_like(Pm)
for k in range(3): np.add.at(vn, T[:, k], fn)
cen = Pm[T].mean(1); tp = cKDTree(Pm); tc = cKDTree(cen)
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P'], float) * 1000; N = np.asarray(m['N'], float); I = np.asarray(m['T']).reshape(-1, 3); part = np.asarray(m['part']).reshape(-1).round().astype(int)
mf = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); skinrow = (part[I] != 6).all(1)
rep = dict(tool='pipeline/heads/donnie/tripo/point_normal_against_his.py', his=dict(sha256=sha(a.his), neverInGit=True), head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), unit='mm, degrees', points={})
for pt in [int(p) for p in a.points.split(',')]:
    d, i = tp.query(P[pt]); rows = np.where((I == pt).any(1) & skinrow)[0]; mean = un(mf[rows].sum(0)); rings = {}
    for r in (0.5, 1, 2, 3, 5, 8):
        near = tc.query_ball_point(P[pt], r)
        if near: v = un(fn[near].sum(0)); rings[str(r)] = dict(hisRows=len(near), meanNormal=r3(v), toStored=ang(v, N[pt]), toTheRoughRowsMean=ang(v, mean))
    w = np.zeros(len(T))
    for r in rows:
        p0, p1, p2 = P[I[r]]; n = un(np.cross(p1 - p0, p2 - p0)); k = int(np.where(I[r] == pt)[0][0]); M = np.array([p1 - p0, p2 - p0]).T
        for t in tc.query_ball_point(P[I[r]].mean(0), float(np.linalg.norm(P[I[r]] - P[I[r]].mean(0), axis=1).max()) + 4.0):
            dd = (cen[t] - p0) @ n
            if abs(dd) > 4.0: continue
            uv, *_ = np.linalg.lstsq(M, cen[t] - dd * n - p0, rcond=None); bc = np.array([1 - uv.sum(), uv[0], uv[1]])
            if (bc >= -1e-9).all(): w[t] = max(w[t], bc[k])
    share = un((fn * w[:, None]).sum(0))
    rep['points'][str(pt)] = dict(place=[round(float(v), 2) for v in P[pt]], part=int(part[pt]), stored=r3(N[pt]), hisNearestPoint=dict(off=round(float(d), 2), hisNormal=r3(un(vn[i])), storedToHis=ang(N[pt], vn[i])),
                                  roughSkinRows=[int(r) for r in rows], roughRowsLongestSide=[round(float(max(np.linalg.norm(P[I[r]] - np.roll(P[I[r]], 1, 0), axis=1))), 1) for r in rows], roughRowsMean=r3(mean), storedToTheRoughRowsMean=ang(N[pt], mean), hisToTheRoughRowsMean=ang(vn[i], mean),
                                  hisRowsMeanWithin=rings, hisOverThePointsOwnShareOfItsRoughRows=dict(hisRows=int((w > 0).sum()), meanNormal=r3(share), toStored=ang(share, N[pt]), toTheRoughRowsMean=ang(share, mean)))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
for k, v in rep['points'].items(): print(k, v['place'], 'stored to his', v['hisNearestPoint']['storedToHis'], '(his', v['hisNearestPoint']['off'], 'mm off) | stored to rough rows mean', v['storedToTheRoughRowsMean'], '| his over share: to stored', v['hisOverThePointsOwnShareOfItsRoughRows']['toStored'], 'to rows mean', v['hisOverThePointsOwnShareOfItsRoughRows']['toTheRoughRowsMean'], '| rows longest sides', v['roughRowsLongestSide'])
