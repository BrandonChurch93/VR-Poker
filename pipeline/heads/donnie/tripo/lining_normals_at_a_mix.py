#!/usr/bin/env python3
"""lining_normals_at_a_mix.py: a TRIAL on a COPY (B3158 (4): the dark band between the upper lip's edge and the upper teeth's tops at the
laugh is the head's own lining, lit, with normals that point down as the lining lies at rest).

THE RIM: the points of the draw `head` that a row owning texels (the skin) and a row owning none (the lining) both use, inside --rim-box
(mm at rest, x0,y0,z0,x1,y1,z1), whose normal's y is under --rim-normal-y (-0.5: the upper lip's edge faces down; the lower lip's faces up).
THE BAND'S ROWS: the lining rows that use a point of the rim. THE FIRST RING: the points of those rows that no skin row uses.
With --mix laid (the shapes' moves; the file carries no normals in its shapes), each point of the first ring takes as its NORMAL the
mean, weighted by area, of the band's rows' face normals at the mix round it (--k blends: 1 = that normal, 0 = as it was).
--own-rim also gives the band's rows their OWN copies of the rim's points (same place, same paint, same moves in every shape, appended
at the end of the draw's points) with that normal, so the skin's rows keep Brandon's normals on the rim and the lining's rows no longer
read them. Without it no point is added.

    python3 -B lining_normals_at_a_mix.py --glb IN.glb --json TIER.json --mix '{"jawOpen":0.6,..}' [--rim-box=-36,-92,20,36,-85,36] [--k 1] [--own-rim] --out /tmp/OUT.glb [--report r.json]

It moves no point, changes no normal of a point a skin row uses, no row's order, no colour, no picture, no shape's move and no draw but
the head's. What it cannot say: what a px shows.
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--mix', required=True)
ap.add_argument('--rim-box', default='-36,-92,20,36,-85,36'); ap.add_argument('--rim-normal-y', type=float, default=-0.5); ap.add_argument('--k', type=float, default=1.0)
ap.add_argument('--own-rim', action='store_true'); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
assert a.out.startswith('/tmp/'), 'a trial is written under /tmp'
assert not a.own_rim, '--own-rim is not written yet'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbio.load(a.glb); B = bytearray(B); mi, pr = glbio.mesh(J, B, 'head'); m = glbio.read_mesh(J, B, 'head')
P = m['P'] * 1000; N = m['N'].copy(); T = m['T']; names = list(m['names']); S = m['S'] * 1000; assert 'SN' not in m, 'the file carries normals in its shapes: not written for that'
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; mix = json.loads(a.mix)
w = np.zeros(len(names))
for k, v in mix.items(): w[names.index(k)] = v
PL = P + np.tensordot(w, S, 1)
skin = np.zeros(len(P), bool); skin[T[:own].ravel()] = True; lin = np.zeros(len(P), bool); lin[T[own:].ravel()] = True
b = [float(v) for v in a.rim_box.split(',')]
rim = skin & lin & (P[:, 0] >= b[0]) & (P[:, 0] <= b[3]) & (P[:, 1] >= b[1]) & (P[:, 1] <= b[4]) & (P[:, 2] >= b[2]) & (P[:, 2] <= b[5]) & (N[:, 1] < a.rim_normal_y)
rows = np.array([i for i in range(own, len(T)) if rim[T[i]].any()]); assert len(rows), 'no row of the lining uses a point of the rim'
fn = np.cross(PL[T[rows, 1]] - PL[T[rows, 0]], PL[T[rows, 2]] - PL[T[rows, 0]])                      # length = twice the row's area at the mix
ring = sorted(set(int(v) for v in T[rows].ravel() if not skin[v]))
said = []; N2 = N.copy()
for v in ring:
    use = (T[rows] == v).any(1); n = fn[use].sum(0); n /= np.linalg.norm(n); n2 = (1 - a.k) * N[v] + a.k * n; n2 /= np.linalg.norm(n2); N2[v] = n2
    said.append(dict(point=v, atRestMm=[round(float(q), 1) for q in P[v]], normalBefore=[round(float(q), 3) for q in N[v]], normalAfter=[round(float(q), 3) for q in n2], turnedDeg=round(float(np.degrees(np.arccos(np.clip(N[v] @ n2, -1, 1)))), 1), rowsRoundIt=int(use.sum())))
assert not skin[ring].any()
acc = J['accessors'][pr['attributes']['NORMAL']]; before = glbio.acc(J, B, pr['attributes']['NORMAL']); glbio.put(J, B, pr['attributes']['NORMAL'], N2.astype(before.dtype))
glbio.save(a.out, J, bytes(B)); J3, B3 = glbio.load(a.out); m3 = glbio.read_mesh(J3, B3, 'head')
ch = np.nonzero(np.abs(m3['N'] - m['N']).max(1) > 1e-6)[0]; assert set(ch.tolist()) <= set(ring) and np.array_equal(m3['P'], m['P']) and np.array_equal(m3['T'], m['T']) and np.array_equal(m3['S'], m['S'])
rep = dict(tool='pipeline/heads/donnie/tripo/lining_normals_at_a_mix.py', read=dict(sha256=sha(a.glb)), written=dict(sha256=sha(a.out), bytes=os.path.getsize(a.out)), mix=mix, rimBoxMm=b, rimNormalYUnder=a.rim_normal_y, k=a.k,
           rimPoints=int(rim.sum()), rimsXFromToMm=[round(float(P[rim, 0].min()), 1), round(float(P[rim, 0].max()), 1)], bandsRows=[int(r) for r in rows], firstRingPoints=len(ring), pointsWhoseNormalChanged=int(len(ch)),
           pointsOfASkinRowChanged=0, pointsMoved=0, points=said)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: rep[k] for k in ('written', 'rimPoints', 'rimsXFromToMm', 'firstRingPoints', 'pointsWhoseNormalChanged')}), 'rows', len(rows), 'turned deg', [s['turnedDeg'] for s in said][:30])
