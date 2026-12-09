#!/usr/bin/env python3
"""points_shared_across_a_fold.py: a PRINT, read-only: the SKIN POINTS of a head file that are shared across a fold: one row,
one rest normal, held by skin triangles whose flat normals stand far apart. It changes nothing, judges nothing.

    python3 -B second_builder/points_shared_across_a_fold.py --glb RAW.glb --json TIER.json --at right=x,y,z [--at left=..]
            [--within 10] [--traced FITTED.glb --trace T.json --fold F.json] [--says ".."] --out r.json

The skin: the first fit.linings.trianglesThatOwnTexels triangles of the head draw (--json must name the file's sha256). A
point's SPREAD: the greatest angle in deg between the flat normals of two of the skin triangles that hold that row (a point at
the same place with another row is another point). SAID for all the skin and for the points within --within mm of each --at at
rest: the points; those with a spread over 30, 60, 90 and 120 deg; of those over 60, how many carry a rest normal over 30 deg
from the flat of one of their triangles (0-long normals not counted), and how many of the triangles round them are narrower
than 1 mm (twice the area over the longest edge). THE COUNTS OF THE FILE: the points of every draw in all, beside which a
reader may set a bar. WITH --trace: of the line px that --fold (corner_fold_at_the_hold.py's reading of --trace, a trace of a
still of --traced) names, how many are drawn from a skin triangle (found in --glb by its three points' places in --traced, to
0.001 mm) that holds a point with a spread over 60 deg, and the same over all the box's skin px. numpy, glbio.py (one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--at', action='append', required=True); ap.add_argument('--within', type=float, default=10.0)
for k in ('traced', 'trace', 'fold'): ap.add_argument('--' + k, default='')
ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); s = sha(a.glb); tj = json.load(open(a.json)); assert tj['sha256'] == s, '--json is not of --glb'
def head(g):
    J, B = glbio.load(g); mi, pr = glbio.mesh(J, B, 'head'); return J, np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), np.float64) * 1000, np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), np.float64), np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)
J, P, N, I = head(a.glb); n = tj['fit']['linings']['trianglesThatOwnTexels']; T = I[:n]
Fa = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); area = np.linalg.norm(Fa, axis=1) / 2; F = Fa / np.maximum(np.linalg.norm(Fa, axis=1, keepdims=True), 1e-20)
L = np.stack([np.linalg.norm(P[T[:, k]] - P[T[:, (k + 1) % 3]], axis=1) for k in range(3)], 1).max(1); narrow = 2 * area / np.maximum(L, 1e-20) < 1.0
hold = {}
for t in range(n):
    for v in T[t]: hold.setdefault(int(v), []).append(t)
pts = np.array(sorted(hold)); spread = np.zeros(len(P)); offN = np.zeros(len(P)); nNarrow = np.zeros(len(P), int); nTri = np.zeros(len(P), int)
for p, ts in hold.items():
    f = F[ts]; spread[p] = float(np.degrees(np.arccos(np.clip((f @ f.T).min(), -1, 1)))); ln = np.linalg.norm(N[p]); nNarrow[p] = int(narrow[ts].sum()); nTri[p] = len(ts)
    offN[p] = float(np.degrees(np.arccos(np.clip((f @ (N[p] / ln)).min(), -1, 1)))) if ln > 0.5 else 0.0
def said(sel):
    q = pts[sel]; o60 = q[spread[q] > 60]
    return dict(skinPoints=int(len(q)), spreadOver30=int((spread[q] > 30).sum()), spreadOver60=int(len(o60)), spreadOver90=int((spread[q] > 90).sum()), spreadOver120=int((spread[q] > 120).sum()),
                ofThoseOver60WithARestNormalOver30FromOneOfTheirFlats=int((offN[o60] > 30).sum()), trianglesRoundThoseOver60=int(nTri[o60].sum()), ofThemNarrowerThan1Mm=int(nNarrow[o60].sum()))
rep = dict(allTheSkin=said(np.ones(len(pts), bool)), places={})
for spec in a.at:
    name, xyz = spec.split('=', 1); at = np.array(xyz.split(','), float); rep['places'][name] = dict(atMm=at.tolist(), withinMm=a.within, **said(np.linalg.norm(P[pts] - at, axis=1) <= a.within))
counts = {}
for m in J['meshes']:
    for pr in m['primitives']: counts[m.get('name', '?')] = counts.get(m.get('name', '?'), 0) + J['accessors'][pr['attributes']['POSITION']]['count']
rep['pointsOfTheFile'] = dict(byDraw=counts, inAll=int(sum(counts.values())))
if a.trace:
    Jf, Pf, Nf, If = head(a.traced); tr = json.load(open(a.trace)); fo = json.load(open(a.fold)); assert tr['head']['sha256'] == sha(a.traced) and fo['still']['sha256'] == tr['still']['sha256']
    key = lambda p: tuple(np.round(p, 3).tolist()); by = {frozenset(key(P[v]) for v in T[t]): t for t in range(n)}; line = {tuple(r['px']) for r in fo['linePx']['rows']}; c = dict(linePx=0, linePxOnATriangleHoldingSuchAPoint=0, linePxWhoseTriangleIsNotInTheFilesSkin=0, skinPxOfTheBox=0, skinPxOnATriangleHoldingSuchAPoint=0)
    for p in tr['px']:
        q = p.get('drawnByThatRule') or {}; isl = tuple(p['at']) in line; c['linePx'] += isl
        if q.get('draw') != 'head' or 'points' not in q: continue
        t = by.get(frozenset(key(Pf[v]) for v in q['points']))
        if t is None: c['linePxWhoseTriangleIsNotInTheFilesSkin'] += isl; continue
        h = bool((spread[T[t]] > 60).any()); c['skinPxOfTheBox'] += 1; c['skinPxOnATriangleHoldingSuchAPoint'] += h; c['linePxOnATriangleHoldingSuchAPoint'] += (isl and h)
    rep['trace'] = dict(trace=os.path.basename(a.trace), still=tr['still'], traced=tr['head'], **{k: int(v) for k, v in c.items()})
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/points_shared_across_a_fold.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, head=dict(file=os.path.basename(a.glb), sha256=s), skinTriangles=int(n), **rep,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False); print('all', rep['allTheSkin'])
for k, v in rep['places'].items(): print(k, {x: y for x, y in v.items() if x not in ('atMm', 'withinMm')})
print(rep['pointsOfTheFile']); print({k: v for k, v in rep.get('trace', {}).items() if k not in ('still', 'traced')})
