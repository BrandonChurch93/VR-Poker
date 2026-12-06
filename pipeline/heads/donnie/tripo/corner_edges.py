#!/usr/bin/env python3
"""corner_edges.py: the open edges of the head's seen skin near one place, in every face, before and after a step (numpy; reads only).

    python3 corner_edges.py --before A.glb --after B.glb --skin 0:7241,7271:7354 --at x,y,z [--within 20] [--report r.json]

WHY (B1484 (3)): corner_shade.py --not-drawn leaves a triangle of the skin at the mouth's far corner with no area. Whether that tears the
skin is counted here, not guessed.
WHAT IS COUNTED, per face (rest, each shape the head's draw carries at 1, and the laugh: jawOpen 0.5, mouthSmile L/R 1, mouthLowerDown L/R 1,
cheekSquint L/R 0.75): the points of the seen skin's rows are welded where they stand at one place in that face (0.02 mm); rows without area
at rest are left out; an edge used by one row only is OPEN. Open edges whose middle lies within --within mm of the place (the point of
--before nearest --at at rest, followed through the face) are counted in both files; an open edge of --after that --before does not have at
the same two places is NEW. The area in that face of the rows that --after no longer draws is the hole's size.
"""
import argparse, json
import numpy as np
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--before', required=True); ap.add_argument('--after', required=True); ap.add_argument('--skin', required=True)
ap.add_argument('--at', required=True); ap.add_argument('--within', type=float, default=20.0); ap.add_argument('--report'); a = ap.parse_args()
at = np.array([float(v) for v in a.at.split(',')]); spans = [tuple(int(v) for v in s.split(':')) for s in a.skin.split(',')]
def read(path):
    J, B = glbedit.load(path); m = glbedit.read(J, B, 'head'); T = np.asarray(m['T']).reshape(-1, 3); rows = np.concatenate([np.arange(s, e) for s, e in spans])
    return dict(T=T[rows], rows=rows, P=np.asarray(m['P'], np.float64) * 1000.0, S=np.asarray(m['S'], np.float64) * 1000.0, names=list(m['names']))
A, Bf = read(a.before), read(a.after); assert A['names'] == Bf['names'] and A['T'].shape == Bf['T'].shape
names = A['names']; k0 = int(np.linalg.norm(A['P'] - at, axis=1).argmin())
LAUGH = dict(jawOpen=0.5, mouthSmileLeft=1, mouthSmileRight=1, mouthLowerDownLeft=1, mouthLowerDownRight=1, cheekSquintLeft=0.75, cheekSquintRight=0.75)
faces = [('rest', {})] + [(n, {n: 1.0}) for n in names] + [('the laugh', LAUGH)]
def area(X, T): return 0.5 * np.linalg.norm(np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]), axis=1)
def open_edges(F, X):
    key = np.round(X / 0.02).astype(np.int64); _, w = np.unique(key, axis=0, return_inverse=True); w = w.ravel()
    T = F['T'][F['live']]; E = np.sort(np.concatenate([w[T[:, [0, 1]]], w[T[:, [1, 2]]], w[T[:, [2, 0]]]]), axis=1); P0 = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])
    E = E[E[:, 0] != E[:, 1]] if False else E; u, inv, cnt = np.unique(E, axis=0, return_inverse=True, return_counts=True); one = cnt[inv.ravel()] == 1
    out = set()
    for (p, q) in P0[one]:
        mid = 0.5 * (X[p] + X[q])
        if np.linalg.norm(mid - X[k0]) <= a.within: out.add(tuple(sorted([tuple(np.round(X[p], 1)), tuple(np.round(X[q], 1))])))
    return out
for F in (A, Bf): F['live'] = area(F['P'], F['T']) > 1e-9
gone = A['live'] & ~Bf['live']; rowsGone = A['rows'][gone].tolist()
table = []; worst = None
for name, w in faces:
    XA = A['P'] + sum(A['S'][names.index(n)] * v for n, v in w.items()) if w else A['P']; XB = Bf['P'] + sum(Bf['S'][names.index(n)] * v for n, v in w.items()) if w else Bf['P']
    ea, eb = open_edges(A, XA), open_edges(Bf, XB); new = eb - ea; hole = float(area(XA, A['T'][gone]).sum())
    table.append(dict(face=name, openBefore=len(ea), openAfter=len(eb), new=len(new), goneFromBefore=len(ea - eb), holeMm2=round(hole, 2)))
rep = dict(tool='pipeline/heads/donnie/tripo/corner_edges.py', before=a.before.split('/')[-1], after=a.after.split('/')[-1], skinRows=a.skin, place=dict(asked=at.tolist(), point=k0, atRestMm=np.round(A['P'][k0], 2).tolist()), withinMm=a.within,
           faces=len(faces), shapesTheHeadsDrawCarries=len(names), rowsWithoutAreaAfter=rowsGone,
           facesWithNewOpenEdges=sum(1 for r in table if r['new']), mostNewOpenEdgesInAFace=max(r['new'] for r in table),
           holeMm2=dict(atRest=table[0]['holeMm2'], atTheLaugh=table[-1]['holeMm2'], most=max(r['holeMm2'] for r in table), mostIn=max(table, key=lambda r: r['holeMm2'])['face'], facesOver2Mm2=[(r['face'], r['holeMm2']) for r in table if r['holeMm2'] > 2.0]),
           rest=table[0], theLaugh=table[-1], table=table)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k != 'table'}))
