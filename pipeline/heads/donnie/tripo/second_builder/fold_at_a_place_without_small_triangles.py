#!/usr/bin/env python3
"""fold_at_a_place_without_small_triangles.py: a PRINT, read-only: whether the edges of a head's skin that fold far at rest round
a place are made by SMALL triangles. It changes nothing, judges nothing and builds no file.

    python3 -B second_builder/fold_at_a_place_without_small_triangles.py --glb HEAD.glb --json TIER.json --at right=x,y,z
            [--at left=..] [--within 10] [--least-mm2 0,0.25,0.5,1.0,1.5] [--says ".."] --out r.json

The edges are counted as fold_at_a_place_his_and_the_heads.py counts them (skin = the first
fit.linings.trianglesThatOwnTexels triangles of the head draw; two skin triangles sharing two places; one of them with its
middle within --within mm of the place), ONCE FOR EACH least area of --least-mm2 with the skin triangles of a smaller area at
rest LEFT OUT OF THE COUNT (0: none left out). Said for each: the triangles within, how many of them are left out and their
area in all, the edges, how many fold over 60, 90 and 120 deg, the edges with one triangle alone. Said besides for each place:
the triangles on the edges folding over 90 deg (none left out), each with its area in mm2, its three edges in mm and whether its
three points lie in a piece of the picture of their own (no point of it shared with another triangle: TEXCOORD_0 rows of its
own). numpy, glbio.py (one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--at', action='append', required=True); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--least-mm2', default='0,0.25,0.5,1.0,1.5'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); R = a.within; tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.glb), '--json is not of --glb'
J, B = glbio.load(a.glb); mi, pr = glbio.mesh(J, B, 'head'); P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000; I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); T0 = I[:tj['fit']['linings']['trianglesThatOwnTexels']]
A = np.linalg.norm(np.cross(P[T0[:, 1]] - P[T0[:, 0]], P[T0[:, 2]] - P[T0[:, 0]]), axis=1) / 2; uses = np.bincount(I.reshape(-1), minlength=len(P))
def count(ids, at, rows=False):
    T = T0[ids]; mid = P[T].mean(1); dist = np.linalg.norm(mid - at, axis=1); near = dist <= R; cand = np.nonzero(dist <= R + 15)[0]
    F = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); F = F / np.maximum(np.linalg.norm(F, axis=1, keepdims=True), 1e-20)
    used = np.unique(T[cand]); _, pl = np.unique(np.round(P[used], 4), axis=0, return_inverse=True); place = dict(zip(used.tolist(), pl.reshape(-1).tolist())); by = {}
    for t in cand:
        q = [place[int(v)] for v in T[t]]
        for k in range(3):
            e = tuple(sorted((q[k], q[(k + 1) % 3])))
            if e[0] != e[1]: by.setdefault(e, []).append(int(t))
    E = np.array([ts[:2] for ts in by.values() if len(ts) == 2 and (near[ts[0]] or near[ts[1]])]).reshape(-1, 2); f = np.degrees(np.arccos(np.clip((F[E[:, 0]] * F[E[:, 1]]).sum(1), -1, 1))) if len(E) else np.zeros(0)
    r = dict(trianglesWithin=int(near.sum()), edges=int(len(E)), foldOver60=int((f > 60).sum()), foldOver90=int((f > 90).sum()), foldOver120=int((f > 120).sum()), edgesWithOneTriangleAlone=int(sum(1 for ts in by.values() if len(ts) == 1 and near[ts[0]])))
    return (r, sorted({int(ids[t]) for e in E[f > 90] for t in e})) if rows else r
rep = {}
for s in a.at:
    name, xyz = s.split('='); at = np.array(xyz.split(','), float); allids = np.arange(len(T0)); nearAll = np.linalg.norm(P[T0].mean(1) - at, axis=1) <= R; base, tris = count(allids, at, True); steps = []
    for m in [float(x) for x in a.least_mm2.split(',')]:
        keep = A >= m; r = count(allids[keep], at); out = nearAll & ~keep; steps.append(dict(leastAreaMm2=m, trianglesLeftOutWithin=int(out.sum()), theirAreaMm2=round(float(A[out].sum()), 2), **r))
    rep[name] = dict(atMm=at.tolist(), skinTrianglesWithin=int(nearAll.sum()), theirAreaMm2=round(float(A[nearAll].sum()), 1), counts=steps,
                     trianglesOnTheEdgesFoldingOver90=[dict(triangle=t, areaMm2=round(float(A[t]), 2), edgesMm=[round(float(np.linalg.norm(P[T0[t, k]] - P[T0[t, (k + 1) % 3]])), 2) for k in range(3)], pointsOfItsOwn=bool((uses[T0[t]] == 1).all())) for t in tris])
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/fold_at_a_place_without_small_triangles.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), withinMm=R, places=rep,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
for n, p in rep.items():
    for c in p['counts']: print(n, 'least', c['leastAreaMm2'], 'out', c['trianglesLeftOutWithin'], 'of', p['skinTrianglesWithin'], '(%s mm2)' % c['theirAreaMm2'], 'edges', c['edges'], 'over 60/90/120', c['foldOver60'], c['foldOver90'], c['foldOver120'])
    t = p['trianglesOnTheEdgesFoldingOver90']; print(n, 'triangles on the edges over 90:', len(t), 'under 1 mm2:', sum(1 for x in t if x['areaMm2'] < 1), 'with points of their own:', sum(1 for x in t if x['pointsOfItsOwn']))
