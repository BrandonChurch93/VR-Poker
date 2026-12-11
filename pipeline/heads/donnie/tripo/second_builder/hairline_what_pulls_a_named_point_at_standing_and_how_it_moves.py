#!/usr/bin/env python3
"""hairline_what_pulls_a_named_point_at_standing_and_how_it_moves.py: A READ, point by point: at standing, what Brandon's file's seen points PULL at a
named moved point of a forecast's record, and how the record MOVES that point. NO head file.
The setup is that of hairline_which_way_his_points_pull_and_the_points_move.py, lines 15 to 110, 112 to 115 and 117 to 119, letter for letter
but the arguments (--points in place of --temples) and the seats' pictures, which are not drawn here (the seat's line alone is taken, from the
FIRST --record: the line from the place to the camera, in the head file's own axes).
For each point of --points (with the points that share its place): the triangles of the head draw with a corner at that place; of his seen
points whose nearest place of ours lies on those triangles, how many lie nearer the seat than that place and how many farther; of those that
stand over 2.5 mm from our surface (the ones rule Q lets pull): how many, nearer and farther, and the mean of their pulls weighted by the
place's weight on that corner (rule Q's pull at the corner in its first round), in the head file's axes, along the seat's line and along the
point's normal; the record's move in the same terms, the cosine between the move and that pull, and the point's normal along the seat's line.
It names no bar, words no rule and says nothing of how a head looks. No file is changed, none written but --out.

    python3 -B hairline_what_pulls_a_named_point_at_standing_and_how_it_moves.py --his HIS.glb --in ROUGH.glb --places RECORD.json --points 1,2,3 --record R.json [--out r.json]
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out'); ap.add_argument('--passes', type=int, default=16); ap.add_argument('--places', required=True); ap.add_argument('--points', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__)); EPS = 1e-6
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('i2', 2)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
LAUGH = dict(jawOpen=0.6, mouthSmileLeft=1, mouthSmileRight=1, cheekSquintLeft=0.75, cheekSquintRight=0.75, mouthLowerDownLeft=1, mouthLowerDownRight=1, mouthUpperUpLeft=0.25, mouthUpperUpRight=0.25, browOuterUpLeft=0.34, browOuterUpRight=0.38, browInnerUp=0.36)
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; c = A['count']; out = np.zeros((c, n))
        if 'bufferView' in A:
            bv = s.g['bufferViews'][A['bufferView']]; o = s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0)
            if st and st != sz * n: out = np.frombuffer(s.f, dtype='u1', count=st * c, offset=o).reshape(c, st)[:, :sz * n].copy().view(dt).reshape(c, n).astype(np.float64)
            else: out = np.frombuffer(s.f, dtype=dt, count=c * n, offset=o).reshape(c, n).astype(np.float64)
        if 'sparse' in A:
            sp = A['sparse']; bi = s.g['bufferViews'][sp['indices']['bufferView']]; dti, _ = CT[sp['indices']['componentType']]; ix = np.frombuffer(s.f, dtype=dti, count=sp['count'], offset=s.b0 + bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
            bw = s.g['bufferViews'][sp['values']['bufferView']]; out = out.copy(); out[ix] = np.frombuffer(s.f, dtype=dt, count=sp['count'] * n, offset=s.b0 + bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n)
        return out
def places(T, step, ids=False):
    """places every step mm or closer on each triangle; with ids: also each place's triangle and its weights on the three corners"""
    e = np.max([np.linalg.norm(T[:, i] - T[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); k = np.clip(np.ceil(e / step), 1, 400).astype(int); out = [T.reshape(-1, 3)]; tid = [np.repeat(np.arange(len(T)), 3)]; wts = [np.tile(np.eye(3), (len(T), 1))]
    for kk in np.unique(k):
        if kk == 1: continue
        ij = np.array([(i, j) for i in range(kk + 1) for j in range(kk + 1 - i)]) / kk; w = np.c_[ij, 1 - ij.sum(1)]; sel = np.where(k == kk)[0]; out.append(np.einsum('sc,tcx->tsx', w, T[sel]).reshape(-1, 3))
        if ids: tid.append(np.repeat(sel, len(w))); wts.append(np.tile(w, (len(sel), 1)))
    return (np.vstack(out), np.concatenate(tid), np.vstack(wts)) if ids else np.vstack(out)
X0, Y0, X1, Y1 = -100.0, 70.0, 100.0, 130.0; CELL = 0.5; GW = int((X1 - X0 + 10) / CELL); GH = int((Y1 - Y0 + 10) / CELL); MIR = np.array([-1.0, 1.0, 1.0])
def inbox(P): return (np.abs(P[:, 0]) <= 100) & (P[:, 1] >= 70) & (P[:, 1] <= 130) & (P[:, 2] >= -60)
his = Glb(a.his); H = np.vstack([his.acc(p['attributes']['POSITION']) for m in his.g['meshes'] for p in m['primitives']]) * 1000.0; HI = []; n0 = 0
for m in his.g['meshes']:
    for p in m['primitives']: HI.append(his.acc(p['indices']).astype(np.int64).reshape(-1, 3) + n0); n0 += his.g['accessors'][p['attributes']['POSITION']]['count']
HI = np.vstack(HI); hc = np.vstack([H[HI[s:s + 500000]].mean(axis=1) for s in range(0, len(HI), 500000)])
tb = (hc[:, 0] >= X0 - 3) & (hc[:, 0] <= X1 + 3) & (hc[:, 1] >= Y0 - 3) & (hc[:, 1] <= Y1 + 3); top = np.full(GW * GH, -1e9); sel = np.where(tb)[0]
for c0 in range(0, len(sel), 30000):
    S = places(H[HI[sel[c0:c0 + 30000]]], 0.25); cx = np.floor((S[:, 0] - X0 + 5) / CELL).astype(np.int64); cy = np.floor((S[:, 1] - Y0 + 5) / CELL).astype(np.int64); ok = (cx >= 0) & (cx < GW) & (cy >= 0) & (cy < GH); np.maximum.at(top, cx[ok] * GH + cy[ok], S[ok, 2])
P = H[inbox(H)]; px_ = np.floor((P[:, 0] - X0 + 5) / CELL).astype(np.int64); py_ = np.floor((P[:, 1] - Y0 + 5) / CELL).astype(np.int64); SEENP = P[P[:, 2] >= top[px_ * GH + py_] - 0.75]; del S, P, top
G = Glb(a.inp); OTHER = []; head = None
for n in G.g['nodes']:
    if 'mesh' not in n: continue
    off = np.array(n.get('translation', [0, 0, 0])) * 1000.0; m = G.g['meshes'][n['mesh']]
    for q in m['primitives']:
        pp_ = G.acc(q['attributes']['POSITION']) * 1000.0 + off; ii = G.acc(q['indices']).astype(np.int64).reshape(-1, 3)
        if m['name'] == 'head': head = pp_; I = ii; NRM = G.acc(q['attributes']['NORMAL']); Q = q; names = m.get('extras', {}).get('targetNames', [])
        else: OTHER.append(pp_[ii])
cnt = len(head); _, place = np.unique(np.round(head * 1000).astype(np.int64), axis=0, return_inverse=True); place = place.ravel(); pnAll = NRM[I].mean(axis=1)
SH = {names[k] if k < len(names) else str(k): G.acc(t['POSITION']) * 1000.0 for k, t in enumerate(Q.get('targets', []))}
CAP = 1.50; HSTATES = [np.zeros((cnt, 3)), sum(SH[k] * v for k, v in LAUGH.items() if k in SH) + np.zeros((cnt, 3))] + list(SH.values())
N0 = [np.cross(head[I[:, 1]] + D_[I[:, 1]] - head[I[:, 0]] - D_[I[:, 0]], head[I[:, 2]] + D_[I[:, 2]] - head[I[:, 0]] - D_[I[:, 0]]) for D_ in HSTATES]; HELD = dict(pointsShortenedTo1p5=0, passes=0, movesSetTo0=0)
def bad_tris(mv):
    P1 = head + mv; t = (np.abs(mv).sum(axis=1) > 0)[I].any(axis=1); TI = I[t]; bad = np.zeros(len(TI), bool); pn = pnAll[t]
    for D_, n0 in zip(HSTATES, N0):
        n1 = np.cross(P1[TI[:, 1]] + D_[TI[:, 1]] - P1[TI[:, 0]] - D_[TI[:, 0]], P1[TI[:, 2]] + D_[TI[:, 2]] - P1[TI[:, 0]] - D_[TI[:, 0]]); n0_ = n0[t]
        bad |= ((n0_ * n1).sum(axis=1) <= 0) | (((n1 * pn).sum(axis=1) < 0) & ((n0_ * pn).sum(axis=1) >= 0))
    return TI[bad]
def hold(mv):
    ln = np.linalg.norm(mv, axis=1); over = ln > CAP; mv = mv.copy(); mv[over] *= (CAP / ln[over])[:, None]; HELD['pointsShortenedTo1p5'] += int(over.sum())
    for p_ in range(60):
        B = bad_tris(mv)
        if len(B) == 0: return mv
        f = np.zeros(place.max() + 1, bool); f[place[np.unique(B)]] = True; HELD['passes'] += 1
        if p_ >= 40: HELD['movesSetTo0'] += int((f[place] & (np.abs(mv).sum(axis=1) > 0)).sum())
        mv[f[place]] *= (0.75 if p_ < 40 else 0.0)
    return mv
def read_part(P1):
    T = np.vstack([P1[I]] + OTHER); tc = T.mean(axis=1); near = np.where((tc[:, 0] >= X0 - 20) & (tc[:, 0] <= X1 + 20) & (tc[:, 1] >= Y0 - 20) & (tc[:, 1] <= Y1 + 20))[0]
    S, tid, w = places(T[near], 0.2, True); d, j = cKDTree(S).query(SEENP); return d, S[j], near[tid[j]], w[j]
def stat(d): return dict(hisSeenPoints=int(len(d)), medianMm=round(float(np.median(d)), 2), p95Mm=round(float(np.percentile(d, 95)), 2), greatestMm=round(float(d.max()), 2), over1mm=int((d > 1).sum()), over2mm=int((d > 2).sum()), over3mm=int((d > 3).sum()))
W, Hh = 1600, 900
def seat_setup(rec, mir):
    R = json.load(open(rec)); fov = R['camera']['fovDeg']; f = (Hh / 2) / math.tan(math.radians(fov) / 2); Cm = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000; fw = (A_ - Cm) / np.linalg.norm(A_ - Cm); rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, fw)
    M = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; Rm = M[:3, :3]; tm = M[:3, 3] * 1000
    def px(S):
        Wd = (S * MIR if mir else S) @ Rm.T + tm - Cm; z = Wd @ fw; u = W / 2 + f * (Wd @ rt) / z; v = Hh / 2 - f * (Wd @ up) / z; iu = np.floor(u).astype(np.int64); iv = np.floor(v).astype(np.int64); ok = (iu >= 0) & (iu < W) & (iv >= 0) & (iv < Hh) & (z > 0); return (iv * W + iu)[ok], z[ok], ok
    HIs = HI[hc[:, 1] >= -175.0]; DH = np.full(W * Hh, np.inf); PT = np.zeros(W * Hh, np.int8)
    for pas in (0, 1):
        for c0 in range(0, len(HIs), 30000):
            S = places(H[HIs[c0:c0 + 30000]], 0.25); k, z, ok = px(S)
            if pas == 0: np.minimum.at(DH, k, z)
            else:
                nearp = z <= DH[k] + 1e-9; PT[k[nearp]] = inbox(S[ok][nearp]).astype(np.int8)
    return '%s at %s%s' % (os.path.basename(rec), fov, ' MIRRORED' if mir else ''), px, DH, PT
def ours(px, Ph, ids=False):
    D = np.full(W * Hh, np.inf)
    for T_ in OTHER + [Ph[I]]:
        for c0 in range(0, len(T_), 1500):
            k, z, ok = px(places(T_[c0:c0 + 1500], 0.25)); np.minimum.at(D, k, z)
    if not ids: return D
    FT = np.full(W * Hh, -1, np.int64); T_ = Ph[I]
    for c0 in range(0, len(T_), 1500):
        S_, tid, _w = places(T_[c0:c0 + 1500], 0.25, True); k, z, ok = px(S_); nearp = z <= D[k] + 1e-9; FT[k[nearp]] = c0 + tid[ok][nearp]
    return D, FT
def cells(D, DH, PT):
    both = np.isfinite(D) & np.isfinite(DH); dz = np.zeros(W * Hh); dz[both] = D[both] - DH[both]; m_ = (PT == 1) & both
    return dict(pxHisCovers=int((PT == 1).sum()), hisNearerOver1mm=int((m_ & (dz > 1)).sum()), hisNearerOver3mm=int((m_ & (dz > 3)).sum()), oursNearerOver1mm=int((m_ & (dz < -1)).sum()), oursNearerOver3mm=int((m_ & (dz < -3)).sum())), m_ & (dz < -3)
R = json.load(open(a.places)); assert sha(a.inp) == R['in']['sha256'], 'the --in file is not the file the record was counted on'
mv = np.zeros((cnt, 3))
for m_ in R['theMovedPointsOfTheHeadDraw']: mv[m_['point']] = m_['moveMm']
mlen = np.linalg.norm(mv, axis=1); print('points moved', int((mlen > 0).sum()), '; greatest move mm', round(float(mlen.max()), 3), '; mean', round(float(mlen[mlen > 0].mean()), 3), flush=True); OUT = {}
RC = json.load(open(a.record[0])); Cm = np.array(RC['camera']['placeM'], float) * 1000; M = np.array(RC['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; Rm = M[:3, :3]; tm = M[:3, 3] * 1000
camH = np.linalg.solve(Rm, Cm - tm)
def toSeat(P): v = camH - P; return v / np.linalg.norm(v, axis=1)[:, None]
POINTS = [int(t_) for t_ in a.points.split(',') if t_.strip()]; MOVED = np.where(mlen > 0)[0]; assert POINTS and set(POINTS) <= set(MOVED.tolist()), 'a --points point is not a moved point'
d, Sn, tid, w = read_part(head); pull = SEENP - Sn; along = (pull * toSeat(Sn)).sum(axis=1); nI = len(I); onHead = tid < nI; tq = np.minimum(tid, nI - 1); r3 = lambda v_: [round(float(x_), 3) for x_ in v_]
rows = []
for p_ in POINTS:
    cm = place[I] == place[p_]; isT = cm.any(axis=1); on = onHead & isT[tq]; wc = w[np.arange(len(w)), np.argmax(cm[tq], axis=1)]; far = on & (d > 2.5)
    s2 = toSeat(head[[p_]])[0]; nl = float(np.linalg.norm(NRM[p_])); n_ = NRM[p_] / nl if nl > 0 else np.zeros(3); m = mv[p_]; ml = float(np.linalg.norm(m))
    row = dict(point=int(p_), placeMm=[round(float(v), 1) for v in head[p_]], pointsThatShareThePlace=[int(q_) for q_ in np.where(place == place[p_])[0]], trianglesWithACornerAtThePlace=int(isT.sum()),
               thePointsNormalAlongTheSeatsLine=round(float(n_ @ s2), 3),
               hisSeenPointsWhoseNearestPlaceIsOnThoseTriangles=dict(points=int(on.sum()), nearerTheSeatThanThatPlace=int((on & (along > 0)).sum()), fartherFromTheSeat=int((on & (along < 0)).sum()), middleAlongTheSeatsLineMm=round(float(np.median(along[on])), 3) if on.any() else None, middleMmFromOurSurface=round(float(np.median(d[on])), 3) if on.any() else None),
               ofThoseOver2p5Mm=dict(points=int(far.sum()), nearerTheSeatThanThatPlace=int((far & (along > 0)).sum()), fartherFromTheSeat=int((far & (along < 0)).sum())),
               theRecordsMove=dict(mm=r3(m), lengthMm=round(ml, 3), alongTheSeatsLineMm=round(float(m @ s2), 3), alongThePointsNormalMm=round(float(m @ n_), 3)))
    if far.any() and wc[far].sum() > 0:
        mp = (pull[far] * wc[far][:, None]).sum(axis=0) / wc[far].sum(); pl_ = float(np.linalg.norm(mp))
        row['ofThoseOver2p5Mm'].update(weightedMeanPullMm=r3(mp), lengthMm=round(pl_, 3), alongTheSeatsLineMm=round(float(mp @ s2), 3), alongThePointsNormalMm=round(float(mp @ n_), 3))
        row['theRecordsMove']['cosineWithTheWeightedMeanPull'] = round(float(m @ mp) / (ml * pl_), 3) if ml > 0 and pl_ > 0 else None
    rows.append(row); print(row, flush=True)
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/hairline_what_pulls_a_named_point_at_standing_and_how_it_moves.py', says=a.says,
                   checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, places=dict(file=os.path.basename(a.places), sha256=sha(a.places)), seatsLineFrom=dict(file=os.path.basename(a.record[0]), sha256=sha(a.record[0])),
                   camerasPlaceInTheHeadFilesAxesMm=[round(float(v), 1) for v in camH], hisSeenPoints=int(len(d)), pointsMoved=int((mlen > 0).sum()), byPoint=rows), open(a.out, 'w'), indent=1)
