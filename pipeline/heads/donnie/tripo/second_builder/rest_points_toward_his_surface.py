#!/usr/bin/env python3
"""rest_points_toward_his_surface.py: a TRIAL tool (B4646: one trial, rough alone, the picture-right mouth corner alone); it
lands nothing and writes no named file. The corner's SKIN points that stand over --off-mm off Brandon's own Tripo surface are
drawn toward his nearest point; their rest normals are made again from the head's own skin surface as moved; every shape's
deltas, every triangle and every other row are written as they were.

    python3 -B second_builder/rest_points_toward_his_surface.py --his TRIPO.glb --place cut.json --glb ROUGH.glb
            --json ROUGH.json --out /dev/shm/t/K.rough.glb [--at 38.0,-90.6,16.2] [--within 10] [--off-mm 1.0] [--part 1.0]
            [--report r.json]

THE POINTS: the points of the skin triangles (the first fit.linings.trianglesThatOwnTexels of the head draw) whose middle lies
within --within mm of --at at rest, that stand over --off-mm from his nearest point (his file placed by his_surface.placed):
the selection of fold_at_a_place_his_and_the_heads.py's print. THE MOVE: each goes --part of the way (1.0: all the way) to his
nearest point. Every other point of the head draw that stands at the PLACE of a moved skin point (within 0.001 mm: a seam's
double, a lining's rim point) goes with it to the same new place, so no gap opens. THE NORMALS: for the moved SKIN points
alone, glbedit.normals over the skin triangles on the new places (the area-weighted mean over the triangles round every point
at its place); a point that goes with a moved one and is not skin keeps its normal; no other point's normal is written.
POSITION's min and max are written anew. His file is only read. numpy, scipy, glbio.py, glbedit.py, his_surface.py.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, glbedit, his_surface
ap = argparse.ArgumentParser()
for k in ('his', 'place', 'glb', 'json', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--at', default='38.0,-90.6,16.2'); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--off-mm', type=float, default=1.0); ap.add_argument('--part', type=float, default=1.0); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); assert '/dev/shm/' in os.path.abspath(a.out) or os.path.abspath(a.out).startswith('/tmp/'), 'a trial file is written outside the tree'
tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.glb), '--json is not of --glb'; n = tj['fit']['linings']['trianglesThatOwnTexels']
J, B = glbio.load(a.glb); B = bytearray(B); mi, pr = glbio.mesh(J, B, 'head'); ip = pr['attributes']['POSITION']; inn = pr['attributes']['NORMAL']
P = np.asarray(glbio.acc(J, B, ip)).astype(np.float64); N = np.asarray(glbio.acc(J, B, inn)).astype(np.float64); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); T = I[:n]; Pm = P * 1000
pts = np.unique(T[np.linalg.norm(Pm[T].mean(1) - at, axis=1) <= a.within]); Ph, Th, how = his_surface.placed(a.his, a.place); tree = cKDTree(Ph); d, i = tree.query(Pm[pts]); sel = pts[d > a.off_mm]; to = Ph[i[d > a.off_mm]]
key = np.round(P / 1e-6).astype(np.int64); at_place = {}
for k, v in enumerate(map(tuple, key.tolist())): at_place.setdefault(v, []).append(k)
new = Pm.copy(); selset = set(sel.tolist()); went = []
for s, q in zip(sel.tolist(), to):
    for k in at_place[tuple(key[s].tolist())]:
        new[k] = Pm[s] + a.part * (q - Pm[s])
        if k not in selset: went.append(k)
went = sorted(set(went)); Pn = new / 1000; Nn = glbedit.normals(Pn, T); N2 = N.copy(); N2[sel] = Nn[sel]
ang = np.degrees(np.arccos(np.clip((N[sel] * N2[sel]).sum(1) / np.maximum(np.linalg.norm(N[sel], axis=1) * np.linalg.norm(N2[sel], axis=1), 1e-20), -1, 1))); mv = np.linalg.norm(new[sel] - Pm[sel], axis=1)
glbio.put(J, B, ip, Pn); glbio.put(J, B, inn, N2); glbio.save(a.out, J, B)
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/rest_points_toward_his_surface.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), his=how, of=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
           atMm=at.tolist(), withinMm=a.within, offMm=a.off_mm, part=a.part, skinPointsWithin=int(len(pts)), skinPointsMoved=int(len(sel)), placesMoved=int(len({tuple(key[s].tolist()) for s in sel.tolist()})), otherPointsThatWentWithThem=len(went), ofThemSkin=int(np.isin(went, np.unique(T)).sum()),
           moveMm=dict(median=round(float(np.median(mv)), 2), greatest=round(float(mv.max()), 2)) if len(sel) else None, movedSkinPointsNormalTurnDeg=dict(median=round(float(np.median(ang)), 1), greatest=round(float(ang.max()), 1), over30=int((ang > 30).sum())) if len(sel) else None, movedSkinPoints=sel.tolist(), wentWith=went)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
print({k: v for k, v in rep.items() if k in ('part', 'skinPointsWithin', 'skinPointsMoved', 'placesMoved', 'otherPointsThatWentWithThem', 'ofThemSkin', 'moveMm', 'movedSkinPointsNormalTurnDeg')}, rep['out']['sha256'][:8], rep['out']['bytes'])
