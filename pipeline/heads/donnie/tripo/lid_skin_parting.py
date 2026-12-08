#!/usr/bin/env python3
"""lid_skin_parting.py: where the head's skin can part about the eyes: doubled points, open edges and points that lie on another
triangle's edge, at rest and under given shapes (numpy).

    python3 lid_skin_parting.py --glb HEAD.glb [--shapes eyeLookDownLeft=0.3504,eyeLookDownRight=0.3504,..] [--reach-mm 30] [--report r.json]

Of the mesh "head", the points within --reach-mm of either eyeball's node, in the file's own frame. Per side (L, R):
  doubles    points that stand in one place at rest (within 0.0001 mm) under two or more numbers: how many places, how far each place's
             points stand apart under --shapes (mm), and the same for their normals at rest (degrees);
  openEdges  edges, the doubles counted as one point, that one triangle alone holds (zero-area triangles left out), and those three or
             more hold;
  onAnEdge   points that lie on the edge of a triangle which does not hold them (within 0.005 mm of the edge, between its ends): at such
             a point the two sides of the edge are sewn only where the point stands on the line. How far the point stands off that edge
             under --shapes (mm, the largest and each).
It judges nothing. Where a place parts under the shapes, a ray between the parted edges meets what lies behind the skin.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--shapes', default=''); ap.add_argument('--reach-mm', type=float, default=30.0); ap.add_argument('--report'); a = ap.parse_args()
J, B = glbio.load(a.glb); m = glbio.read_mesh(J, B, 'head'); P = m['P']; T = m['T']; N = m.get('N'); names = m['names']; w = dict(kv.split('=') for kv in a.shapes.split(',')) if a.shapes else {}
missing = [k for k in w if k not in names]; assert not missing, 'not on the head: %r' % missing
Q = P + sum(float(v) * m['S'][names.index(k)] for k, v in w.items()) if w else P.copy()
unit = 1000.0 if np.ptp(P[:, 1]) < 5 else 1.0   # the file's units to mm (m or mm)
key = np.round(P * unit / 1e-4).astype(np.int64); _, gid = np.unique(key, axis=0, return_inverse=True); gid = gid.reshape(-1)
area = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) * unit * unit / 2; live = T[area > 1e-9]
part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int)
out = dict(tool='pipeline/heads/donnie/tripo/lid_skin_parting.py', glb=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), shapes={k: float(v) for k, v in w.items()}, reachMm=a.reach_mm, points=len(P), triangles=len(T), trianglesWithoutArea=int((area <= 1e-9).sum()), sides={})
for side in ('L', 'R'):
    c = np.array(next(n for n in J['nodes'] if n.get('name') == 'eyeball_' + side).get('translation') or [0, 0, 0], float); near = np.linalg.norm(P - c, axis=1) * unit < a.reach_mm; idx = np.where(near)[0]
    # doubles
    rows = []; by = {}
    for i in idx: by.setdefault(int(gid[i]), []).append(int(i))
    for g, mem in by.items():
        allm = np.where(gid == g)[0]
        if len(allm) < 2: continue
        d = max(float(np.linalg.norm(Q[i] - Q[j])) for i in allm for j in allm) * unit; nd = None
        if N is not None: nd = max(float(np.degrees(np.arccos(np.clip(N[i] @ N[j] / (np.linalg.norm(N[i]) * np.linalg.norm(N[j]) + 1e-30), -1, 1)))) for i in allm for j in allm)
        rows.append(dict(points=[int(v) for v in allm], parts=sorted({int(part[v]) for v in allm}), apartUnderTheShapesMm=round(d, 4), normalsApartAtRestDeg=None if nd is None else round(nd, 1), fromTheBallsMiddleMm=[round(float(v), 1) for v in (P[allm[0]] - c) * unit]))
    parted = [r for r in rows if r['apartUnderTheShapesMm'] > 1e-3]
    # edges, the doubles as one
    G = gid[live]; e = np.sort(np.concatenate([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]]), axis=1); eu, cnt = np.unique(e, axis=0, return_counts=True); gnear = np.zeros(gid.max() + 1, bool); gnear[gid[idx]] = True; rep = np.zeros(gid.max() + 1, np.int64); rep[gid] = np.arange(len(P))
    inr = gnear[eu[:, 0]] & gnear[eu[:, 1]]; opn = eu[inr & (cnt == 1)]; many = eu[inr & (cnt >= 3)]
    # points on another triangle's edge
    E = eu[inr]; A = P[rep[E[:, 0]]]; Bq = P[rep[E[:, 1]]]; AB = Bq - A; L2 = (AB ** 2).sum(1); on = []
    QA = Q[rep[E[:, 0]]]; QB = Q[rep[E[:, 1]]]
    for g in sorted(by):
        p = P[rep[g]]; t = ((p - A) * AB).sum(1) / np.maximum(L2, 1e-30); dist = np.linalg.norm(p - (A + t[:, None] * AB), axis=1) * unit; hit = np.where((t > 1e-4) & (t < 1 - 1e-4) & (dist < 0.005) & (E[:, 0] != g) & (E[:, 1] != g))[0]
        for h in hit:
            qa, qb = QA[h], QB[h]; qp = Q[rep[g]]; ab = qb - qa; tt = np.clip(((qp - qa) @ ab) / max(ab @ ab, 1e-30), 0, 1); off = float(np.linalg.norm(qp - (qa + tt * ab))) * unit
            on.append(dict(point=int(rep[g]), edge=[int(rep[E[h, 0]]), int(rep[E[h, 1]])], along=round(float(t[h]), 3), offTheEdgeUnderTheShapesMm=round(off, 4), fromTheBallsMiddleMm=[round(float(v), 1) for v in (p - c) * unit]))
    out['sides'][side] = dict(pointsInReach=int(len(idx)), doubles=dict(places=len(rows), placesApartUnderTheShapes=len(parted), farthestApartMm=max([r['apartUnderTheShapesMm'] for r in rows] or [0]), partedPlaces=sorted(parted, key=lambda r: -r['apartUnderTheShapesMm'])[:40], placesWithNormalsApartOver1Deg=sum(1 for r in rows if (r['normalsApartAtRestDeg'] or 0) > 1)),
                              openEdges=dict(heldByOneTriangle=len(opn), heldByThreeOrMore=len(many), firstOnes=[[int(rep[u]), int(rep[v])] for u, v in opn[:40]]),
                              onAnEdge=dict(points=len(on), farthestOffUnderTheShapesMm=max([r['offTheEdgeUnderTheShapesMm'] for r in on] or [0]), each=sorted(on, key=lambda r: -r['offTheEdgeUnderTheShapesMm'])[:60]))
s = json.dumps(out, indent=1)
if a.report: open(a.report, 'w').write(s)
for side, v in out['sides'].items(): print(side, 'points', v['pointsInReach'], '| doubles: places', v['doubles']['places'], 'apart under the shapes', v['doubles']['placesApartUnderTheShapes'], 'farthest mm', v['doubles']['farthestApartMm'], 'normals apart over 1 deg', v['doubles']['placesWithNormalsApartOver1Deg'], '| open edges', v['openEdges']['heldByOneTriangle'], 'three or more', v['openEdges']['heldByThreeOrMore'], '| on an edge', v['onAnEdge']['points'], 'farthest off mm', v['onAnEdge']['farthestOffUnderTheShapesMm'])
