#!/usr/bin/env python3
"""lining_normals_at_a_mix.py: a TRIAL on a COPY (B3158 (4): the dark band between the upper lip's edge and the upper teeth's tops at the
laugh is the head's own lining, lit, with normals that point down as the lining lies at rest).

THE RIM: the points of the draw `head` that a row owning texels (the skin) and a row owning none (the lining) both use, inside --rim-box
(mm at rest, x0,y0,z0,x1,y1,z1), whose normal's y is under --rim-normal-y (-0.5: the upper lip's edge faces down; the lower lip's faces up).
THE BAND'S ROWS: the lining rows that use a point of the rim. THE FIRST RING: the points of those rows that no skin row uses.
With --mix laid (the shapes' moves; the file carries no normals in its shapes), each point of the first ring takes as its NORMAL the
mean, weighted by area, of the band's rows' face normals at the mix round it (--k blends: 1 = that normal, 0 = as it was).
--rows-the-eye-sees: the draw is one-sided, so a row wound away from --eye (mm, the seat's eye in the head's frame) at the mix is not
drawn there; with this word such rows give nothing to the mean (a point with no other row round it keeps its normal).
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
ap.add_argument('--own-rim', action='store_true'); ap.add_argument('--eye', default='333.7,-46.3,1115.1'); ap.add_argument('--rows-the-eye-sees', action='store_true'); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
assert a.out.startswith('/tmp/'), 'a trial is written under /tmp'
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
eye = np.array([float(v) for v in a.eye.split(',')]); cen = PL[T[rows]].mean(1); seen = ((eye - cen) * fn).sum(1) > 0        # the draw is one-sided: a row wound away from the seat's eye at the mix is not drawn there
if a.rows_the_eye_sees: fn = fn * seen[:, None]                                                         # such a row then gives nothing to the mean
ring = sorted(set(int(v) for v in T[rows].ravel() if not skin[v] and np.linalg.norm(fn[(T[rows] == v).any(1)].sum(0)) > 0))
said = []; N2 = N.copy()
for v in ring:
    use = (T[rows] == v).any(1); n = fn[use].sum(0); n /= np.linalg.norm(n); n2 = (1 - a.k) * N[v] + a.k * n; n2 /= np.linalg.norm(n2); N2[v] = n2
    said.append(dict(point=v, atRestMm=[round(float(q), 1) for q in P[v]], normalBefore=[round(float(q), 3) for q in N[v]], normalAfter=[round(float(q), 3) for q in n2], turnedDeg=round(float(np.degrees(np.arccos(np.clip(N[v] @ n2, -1, 1)))), 1), rowsRoundIt=int(use.sum())))
assert not skin[ring].any()
toEye = lambda v, n: round(float(n @ ((eye - PL[v]) / np.linalg.norm(eye - PL[v]))), 3)   # said only: how far a normal faces the seat's eye at the mix
for s_ in said: s_['normalAfterTowardTheEye'] = toEye(s_['point'], N2[s_['point']])
n0 = len(P); src = sorted(int(v) for v in np.nonzero(rim)[0]) if a.own_rim else []; T2 = T.copy(); copies = []
if src:
    # THE RIM'S OWN COPIES: every array of the draw grows by len(src) at its END (no point changes its number), each copy holding what its
    # point holds (place, picture's place, colour, part, flow, every shape's move); only its NORMAL is new. The band's rows then name the copies.
    used = [i for mm_ in J['meshes'] for p_ in mm_['primitives'] if p_ is not pr for i in list(p_['attributes'].values()) + [p_.get('indices')] + [i2 for t in p_.get('targets', []) for i2 in t.values()]]
    mine = list(pr['attributes'].values()) + [i2 for t in pr.get('targets', []) for i2 in t.values()]; assert not set(mine) & set(used), 'another draw reads an array of the head\'s'
    V = J['bufferViews']; assert all(not v.get('byteStride') for v in V) and all(not J['accessors'][i].get('byteOffset') for i in mine)
    raw = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]
    assert len(set(mine)) == len(mine), 'an array of the head\'s is read twice'
    for i in mine:
        ac = J['accessors'][i]; assert ac['count'] == n0; nc = glbio.NC[ac['type']]; dt = np.dtype(glbio.CT[ac['componentType']])
        if 'bufferView' in ac:
            arr = np.frombuffer(raw[ac['bufferView']], dt, n0 * nc).reshape(n0, nc); raw[ac['bufferView']] = np.concatenate([arr, arr[src]]).tobytes()
        if 'sparse' in ac:
            sp = ac['sparse']; idt = np.dtype(glbio.CT[sp['indices']['componentType']]); assert not sp['indices'].get('byteOffset') and not sp['values'].get('byteOffset')
            idx = np.frombuffer(raw[sp['indices']['bufferView']], idt, sp['count']); val = np.frombuffer(raw[sp['values']['bufferView']], dt, sp['count'] * nc).reshape(-1, nc); at_ = {int(q): j for j, q in enumerate(idx)}
            add = [(n0 + j, at_[r]) for j, r in enumerate(src) if r in at_]; assert n0 + len(src) <= np.iinfo(idt).max
            if add:
                raw[sp['indices']['bufferView']] = np.concatenate([idx, np.array([q[0] for q in add], idt)]).tobytes(); raw[sp['values']['bufferView']] = np.concatenate([val, val[[q[1] for q in add]]]).tobytes(); sp['count'] += len(add)
        ac['count'] = n0 + len(src)
    off = 0; out = []
    for v, r in zip(V, raw):
        v['byteOffset'] = off; v['byteLength'] = len(r); r += b'\x00' * ((-len(r)) % 4); out.append(r); off += len(r)
    B = bytearray(b''.join(out)); to = {r: n0 + j for j, r in enumerate(src)}
    for r_ in rows: T2[r_] = [to.get(int(v), int(v)) for v in T[r_]]
    assert not (np.isin(T2[own:], src)).any(), 'a lining row still names a point of the rim'
    ia = J['accessors'][pr['indices']]; glbio.put(J, B, pr['indices'], T2.reshape(-1).astype(np.dtype(glbio.CT[ia['componentType']])))
    N2 = np.concatenate([N2, N[src]])
    for j, r in enumerate(src):
        use = (T[rows] == r).any(1); n = fn[use].sum(0)
        if np.linalg.norm(n) == 0: copies.append(dict(point=n0 + j, copyOf=r, normal='as the point it copies: no row round it is seen from the eye')); continue
        n /= np.linalg.norm(n); n2 = (1 - a.k) * N[r] + a.k * n; n2 /= np.linalg.norm(n2); N2[n0 + j] = n2
        copies.append(dict(point=n0 + j, copyOf=r, atRestMm=[round(float(q), 1) for q in P[r]], normalOfThePointItCopies=[round(float(q), 3) for q in N[r]], normal=[round(float(q), 3) for q in n2], awayDeg=round(float(np.degrees(np.arccos(np.clip(N[r] @ n2, -1, 1)))), 1), normalTowardTheEye=toEye(r, n2), rowsRoundIt=int(use.sum())))
before = glbio.acc(J, B, pr['attributes']['NORMAL']); glbio.put(J, B, pr['attributes']['NORMAL'], N2.astype(before.dtype))
glbio.save(a.out, J, bytes(B)); J3, B3 = glbio.load(a.out); m3 = glbio.read_mesh(J3, B3, 'head'); J0, B0 = glbio.load(a.glb)
ch = np.nonzero(np.abs(m3['N'][:n0] - m['N']).max(1) > 1e-6)[0]; assert set(ch.tolist()) <= set(ring) and np.array_equal(m3['P'][:n0], m['P']) and np.array_equal(m3['S'][:, :n0], m['S']) and len(m3['P']) == n0 + len(src)
assert np.array_equal(m3['T'][:own], m['T'][:own]) and np.array_equal(m3['P'][m3['T']], m['P'][m['T']]) and np.array_equal(m3['S'][:, m3['T'].ravel()], m['S'][:, m['T'].ravel()]), 'a row stands or moves elsewhere'
for k_ in ('UV', 'C', 'part'):
    if k_ in m: assert np.array_equal(m3[k_][m3['T'].ravel()], m[k_][m['T'].ravel()]), k_
for k_ in ('_FLOW', '_FLOWG'):
    if k_ in pr['attributes']: assert np.array_equal(glbio.acc(J3, B3, pr['attributes'][k_])[m3['T'].ravel()], glbio.acc(J0, B0, pr['attributes'][k_])[m['T'].ravel()]), k_
others = 0                                                                                             # every other draw, array by array
for mm_ in J0['meshes']:
    for p_ in mm_['primitives']:
        if mm_['name'] == 'head': continue
        for i in list(p_['attributes'].values()) + [p_['indices']] + [i2 for t in p_.get('targets', []) for i2 in t.values()]:
            assert np.array_equal(glbio.acc(J0, B0, i), glbio.acc(J3, B3, i)), 'another draw changed'; others += 1
assert len(J3.get('images', [])) == len(J0.get('images', [])) and all(bytes(B3[J3['bufferViews'][i3['bufferView']]['byteOffset']:][:J3['bufferViews'][i3['bufferView']]['byteLength']]) == bytes(B0[J0['bufferViews'][i0['bufferView']].get('byteOffset', 0):][:J0['bufferViews'][i0['bufferView']]['byteLength']]) for i0, i3 in zip(J0.get('images', []), J3.get('images', [])))
rep = dict(tool='pipeline/heads/donnie/tripo/lining_normals_at_a_mix.py', read=dict(sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), written=dict(sha256=sha(a.out), bytes=os.path.getsize(a.out)), mix=mix, rimBoxMm=b, rimNormalYUnder=a.rim_normal_y, k=a.k, eyeMm=eye.tolist(), onlyRowsTheEyeSees=bool(a.rows_the_eye_sees), bandsRowsWoundAwayFromTheEye=[int(r) for r in rows[~seen]],
           rimPoints=int(rim.sum()), rimsXFromToMm=[round(float(P[rim, 0].min()), 1), round(float(P[rim, 0].max()), 1)], bandsRows=[int(r) for r in rows], firstRingPoints=len(ring), pointsWhoseNormalChanged=int(len(ch)),
           pointsOfTheHeadsDrawBefore=n0, pointsAdded=len(src), pointsOfASkinRowChanged=0, pointsMoved=0, skinRowsChanged=0, otherDrawsArraysReadTheSame=others, picturesBytesTheSame=True, points=said, rimsOwnCopies=copies)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: rep[k] for k in ('written', 'rimPoints', 'rimsXFromToMm', 'firstRingPoints', 'pointsWhoseNormalChanged', 'pointsAdded')}), 'rows', len(rows), 'ring toward the eye', [s_['normalAfterTowardTheEye'] for s_ in said], 'copies toward the eye', [c.get('normalTowardTheEye') for c in copies])
