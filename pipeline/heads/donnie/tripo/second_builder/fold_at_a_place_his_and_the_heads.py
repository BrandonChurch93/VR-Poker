#!/usr/bin/env python3
"""fold_at_a_place_his_and_the_heads.py: a PRINT, read-only: how far the surface is FOLDED at rest round one place, on Brandon's
own Tripo file and on head files, and how far the heads' points there stand off his surface. It changes nothing, judges nothing;
his file is only read (never in git).

    python3 -B second_builder/fold_at_a_place_his_and_the_heads.py --his TRIPO.glb --place cut.json --at x,y,z --within 6,10
            --head rough=ROUGH.glb,ROUGH.json --head film=FILM.glb,FILM.json [--says ".."] --out r.json

--at is a place in mm in the head's frame at rest (his file is placed in that frame by his_surface.placed, cut.json). FOR EACH
radius of --within and each surface: the triangles whose middle lies within the radius of --at; the EDGES (two of the surface's
triangles sharing two places, points at one place being one, at least one of them within); how many edges fold by more than 30,
60, 90 and 120 deg (the angle between the two flat normals) and the greatest; the edges with one triangle alone (the surface's
rim) and the median edge length in mm. A head's surface is its SKIN triangles at rest (the first
fit.linings.trianglesThatOwnTexels of its TIER.json, which must name the file's sha256). FOR EACH HEAD besides: the distance in
mm from each skin point within the radius to his nearest point (median, greatest) and how many stand over 1 mm off.
numpy, scipy, this folder's glbio.py and his_surface.py (one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, his_surface
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--place', required=True); ap.add_argument('--at', required=True); ap.add_argument('--within', default='6,10'); ap.add_argument('--head', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); Rs = [float(x) for x in a.within.split(',')]
def folds(Pm, T, R):
    mid = Pm[T].mean(1); near = np.linalg.norm(mid - at, axis=1) <= R; cand = np.nonzero(np.linalg.norm(mid - at, axis=1) <= R + 15)[0]
    F = np.cross(Pm[T[:, 1]] - Pm[T[:, 0]], Pm[T[:, 2]] - Pm[T[:, 0]]); F = F / np.maximum(np.linalg.norm(F, axis=1, keepdims=True), 1e-20)
    used = np.unique(T[cand]); _, pl = np.unique(np.round(Pm[used], 4), axis=0, return_inverse=True); place = dict(zip(used.tolist(), pl.reshape(-1).tolist())); by = {}
    for t in cand:
        q = [place[int(v)] for v in T[t]]
        for k in range(3):
            e = tuple(sorted((q[k], q[(k + 1) % 3])))
            if e[0] != e[1]: by.setdefault(e, []).append(int(t))
    E = np.array([ts[:2] for ts in by.values() if len(ts) == 2 and (near[ts[0]] or near[ts[1]])]).reshape(-1, 2); f = np.degrees(np.arccos(np.clip((F[E[:, 0]] * F[E[:, 1]]).sum(1), -1, 1))) if len(E) else np.zeros(0)
    ln = [float(np.linalg.norm(Pm[T[t, k]] - Pm[T[t, (k + 1) % 3]])) for t in np.nonzero(near)[0] for k in range(3)]
    return dict(withinMm=R, triangles=int(near.sum()), edges=int(len(E)), foldOver30=int((f > 30).sum()), foldOver60=int((f > 60).sum()), foldOver90=int((f > 90).sum()), foldOver120=int((f > 120).sum()), greatestFoldDeg=round(float(f.max()), 1) if len(f) else None,
                edgesWithOneTriangleAlone=int(sum(1 for ts in by.values() if len(ts) == 1 and near[ts[0]])), medianEdgeMm=round(float(np.median(ln)), 2) if ln else None)
Ph, Th, how = his_surface.placed(a.his, a.place); tree = cKDTree(Ph); rep = dict(his=dict(how, rounds=[folds(Ph, Th, R) for R in Rs]), heads={})
for h in a.head:
    name, rest = h.split('=', 1); g, j = rest.split(','); J, B = glbio.load(g); mi, pr = glbio.mesh(J, B, 'head'); P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000; I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)
    tj = json.load(open(j)); assert tj['sha256'] == sha(g), j + ' is not of ' + g; TS = I[:tj['fit']['linings']['trianglesThatOwnTexels']]; rounds = []
    for R in Rs:
        r = folds(P, TS, R); pts = np.unique(TS[np.linalg.norm(P[TS].mean(1) - at, axis=1) <= R]); d = tree.query(P[pts])[0]
        r.update(skinPoints=int(len(pts)), mmToHisNearestPoint=dict(median=round(float(np.median(d)), 2), greatest=round(float(d.max()), 2), over1Mm=int((d > 1).sum()))); rounds.append(r)
    rep['heads'][name] = dict(file=os.path.basename(g), sha256=sha(g), rounds=rounds)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/fold_at_a_place_his_and_the_heads.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, atMm=at.tolist(), **rep,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False)
for r in rep['his']['rounds']: print('his  ', {k: v for k, v in r.items()})
for n, h in rep['heads'].items():
    for r in h['rounds']: print(n.ljust(5), {k: v for k, v in r.items()})
