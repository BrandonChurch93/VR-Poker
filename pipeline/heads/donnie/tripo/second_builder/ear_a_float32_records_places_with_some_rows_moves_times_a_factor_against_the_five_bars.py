#!/usr/bin/env python3
"""ear_a_float32_records_places_with_some_rows_moves_times_a_factor_against_the_five_bars.py: COUNTS IN MEMORY on the film ears; it writes NO head file.
It takes a record of a forecast on float32 places (--places: its list theMovedPointsOfTheHeadDraw holds each moved row and its move; it stops if
--in is not the file the record was counted on), multiplies by --times the moves of the rows named by --points and of the rows that share their
places, rounds each moved row's place to float32 as the file holds it, and reads the five bars of the film ears from those moves with the code of
ear_forecast_rhf5_with_places_as_a_float32_file_holds_them.py (bar 1: his seen points to our triangles at each ear; bars 2 and 3: triangles and
moves; bars 4 and 5: the sixteen cells of the four seat reads against standing). No rule is run and no pass (--passes 0): the moves are the
record's but for the factor. Before the float32 step it prints, for a cell that stands over standing, the px that came. The record written
(--out) holds each moved row's float32 place, so the seat readers can read it.
The tool has no bar of its own and says nothing of how a head looks. No file is changed, none written but --out.

    python3 -B ear_a_float32_records_places_with_some_rows_moves_times_a_factor_against_the_five_bars.py --cap 1.00 --his HIS.glb --in HEAD.glb --places REC.json --points 14730,14789 --times 0.5 --record R.json --record R13.json --passes 0 [--out r.json]
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out'); ap.add_argument('--cap', type=float, required=True); ap.add_argument('--passes', type=int, default=0); ap.add_argument('--places', required=True); ap.add_argument('--points', default=''); ap.add_argument('--times', type=float, default=1.0); a = ap.parse_args()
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
Y0, Y1, Z0, Z1 = -75.0, 25.0, -172.0, -78.0; CELL = 0.5; GZ = int((Z1 - Z0 + 10) / CELL); GY = int((Y1 - Y0 + 10) / CELL)
def inbox(P, sgn): return (P[:, 0] * sgn >= 95) & (P[:, 1] >= Y0) & (P[:, 1] <= Y1) & (P[:, 2] >= Z0) & (P[:, 2] <= Z1)
his = Glb(a.his); H = np.vstack([his.acc(p['attributes']['POSITION']) for m in his.g['meshes'] for p in m['primitives']]) * 1000.0; HI = []; n0 = 0
for m in his.g['meshes']:
    for p in m['primitives']: HI.append(his.acc(p['indices']).astype(np.int64).reshape(-1, 3) + n0); n0 += his.g['accessors'][p['attributes']['POSITION']]['count']
HI = np.vstack(HI); hc = np.vstack([H[HI[s:s + 500000]].mean(axis=1) for s in range(0, len(HI), 500000)]); SEEN = {}
for ear, sgn in (('earHisLeft', 1), ('earHisRight', -1)):
    tb = (hc[:, 0] * sgn >= 60) & (hc[:, 1] >= Y0 - 3) & (hc[:, 1] <= Y1 + 3) & (hc[:, 2] >= Z0 - 3) & (hc[:, 2] <= Z1 + 3); S = places(H[HI[tb]], 0.25)
    cz = np.floor((S[:, 2] - Z0 + 5) / CELL).astype(np.int64); cy = np.floor((S[:, 1] - Y0 + 5) / CELL).astype(np.int64); ok = (cz >= 0) & (cz < GZ) & (cy >= 0) & (cy < GY); top = np.full(GZ * GY, -1e9); np.maximum.at(top, cz[ok] * GY + cy[ok], S[ok, 0] * sgn)
    P = H[inbox(H, sgn)]; pz = np.floor((P[:, 2] - Z0 + 5) / CELL).astype(np.int64); py = np.floor((P[:, 1] - Y0 + 5) / CELL).astype(np.int64); SEEN[ear] = (P[P[:, 0] * sgn >= top[pz * GY + py] - 0.75], sgn)
hsel = (np.abs(H[:, 0]) >= 60) & (H[:, 1] >= Y0 - 30) & (H[:, 1] <= Y1 + 30) & (H[:, 2] >= Z0 - 30) & (H[:, 2] <= Z1 + 30); HT = cKDTree(H[hsel])
G = Glb(a.inp); OTHER = []; head = None
for n in G.g['nodes']:
    if 'mesh' not in n: continue
    off = np.array(n.get('translation', [0, 0, 0])) * 1000.0; m = G.g['meshes'][n['mesh']]
    for q in m['primitives']:
        pp_ = G.acc(q['attributes']['POSITION']) * 1000.0 + off; ii = G.acc(q['indices']).astype(np.int64).reshape(-1, 3)
        if m['name'] == 'head': head = pp_; HOFF = off; I = ii; NRM = G.acc(q['attributes']['NORMAL']); Q = q; names = m.get('extras', {}).get('targetNames', [])
        else: OTHER.append(pp_[ii])
cnt = len(head); _, place = np.unique(np.round(head * 1000).astype(np.int64), axis=0, return_inverse=True); place = place.ravel(); pnAll = NRM[I].mean(axis=1)
SH = {names[k] if k < len(names) else str(k): G.acc(t['POSITION']) * 1000.0 for k, t in enumerate(Q.get('targets', []))}
def read_ear(P1, ear):
    P, sgn = SEEN[ear]; T = np.vstack([P1[I]] + OTHER); tc = T.mean(axis=1); near = np.where((tc[:, 0] * sgn >= 75) & (tc[:, 1] >= Y0 - 20) & (tc[:, 1] <= Y1 + 20) & (tc[:, 2] >= Z0 - 20) & (tc[:, 2] <= Z1 + 20))[0]
    S, tid, w = places(T[near], 0.2, True); d, j = cKDTree(S).query(P); return P, d, S[j], near[tid[j]], w[j]
def stat(d): return dict(hisSeenPoints=int(len(d)), medianMm=round(float(np.median(d)), 2), p95Mm=round(float(np.percentile(d, 95)), 2), greatestMm=round(float(d.max()), 2), over1mm=int((d > 1).sum()), over2mm=int((d > 2).sum()), over3mm=int((d > 3).sum()))
CAP = a.cap; HSTATES = [np.zeros((cnt, 3)), sum(SH[k] * v for k, v in LAUGH.items() if k in SH) + np.zeros((cnt, 3))] + list(SH.values())
N0 = [np.cross(head[I[:, 1]] + D_[I[:, 1]] - head[I[:, 0]] - D_[I[:, 0]], head[I[:, 2]] + D_[I[:, 2]] - head[I[:, 0]] - D_[I[:, 0]]) for D_ in HSTATES]; HELD = dict(pointsShortenedToTheCap=0, passes=0, movesSetTo0=0)
def bad_tris(mv):
    P1 = head + mv; t = (np.abs(mv).sum(axis=1) > 0)[I].any(axis=1); TI = I[t]; bad = np.zeros(len(TI), bool); pn = pnAll[t]
    for D_, n0 in zip(HSTATES, N0):
        n1 = np.cross(P1[TI[:, 1]] + D_[TI[:, 1]] - P1[TI[:, 0]] - D_[TI[:, 0]], P1[TI[:, 2]] + D_[TI[:, 2]] - P1[TI[:, 0]] - D_[TI[:, 0]]); n0_ = n0[t]
        bad |= ((n0_ * n1).sum(axis=1) <= 0) | (((n1 * pn).sum(axis=1) < 0) & ((n0_ * pn).sum(axis=1) >= 0))
    return TI[bad]
def hold(mv):
    ln = np.linalg.norm(mv, axis=1); over = ln > CAP; mv = mv.copy(); mv[over] *= (CAP / ln[over])[:, None]; o2 = np.linalg.norm(mv, axis=1) > CAP; mv[o2] *= (1 - 1e-12); HELD['pointsShortenedToTheCap'] += int(over.sum())
    for p_ in range(60):
        B = bad_tris(mv)
        if len(B) == 0: return mv
        f = np.zeros(place.max() + 1, bool); f[place[np.unique(B)]] = True; HELD['passes'] += 1
        if p_ >= 40: HELD['movesSetTo0'] += int((f[place] & (np.abs(mv).sum(axis=1) > 0)).sum())
        mv[f[place]] *= (0.75 if p_ < 40 else 0.0)
    return mv
R_ = json.load(open(a.places)); assert sha(a.inp) == R_['in']['sha256'], 'the --in file is not the file the record was counted on'
mv = np.zeros((cnt, 3))
for m_ in R_['theMovedPointsOfTheHeadDraw']: mv[m_['point']] = m_['moveMm']
NAMED = [int(x_) for x_ in a.points.split(',') if x_.strip()]; SHORT = np.zeros(cnt, bool)
for p_ in NAMED:
    assert np.linalg.norm(mv[p_]) > 0, 'a named row is not moved in the record'; SHORT |= (place == place[p_]) & (np.linalg.norm(mv, axis=1) > 0)
mv[SHORT] *= a.times; print('the record', os.path.basename(a.places), sha(a.places)[:8], '; rows moved in it', len(R_['theMovedPointsOfTheHeadDraw']), '; rows named', NAMED, '; rows multiplied by', a.times, ':', [int(x_) for x_ in np.where(SHORT)[0]], flush=True)
rounds = {e: 0 for e in SEEN}; before = {e: stat(read_ear(head, e)[1]) for e in SEEN}; after = {e: stat(read_ear(head + mv, e)[1]) for e in SEEN}
NP = int(place.max()) + 1; HELD_R = dict(HELD); mvR = mv.copy(); EARS = (('earHisLeft', 1), ('earHisRight', 2)); print('the rule before the passes: rounds', rounds, '; held', HELD_R, flush=True)
for e in SEEN: print(e, 'standing', before[e]); print(e, 'after the rule', after[e], flush=True)
def tri_read(mv):
    moved = np.linalg.norm(mv, axis=1) > 0; mlen = np.linalg.norm(mv, axis=1); P1 = head + mv; TI = I[moved[I].any(axis=1)]; pn = NRM[TI].mean(axis=1)
    states = {'rest': np.zeros((cnt, 3)), "the laugh's peak": sum(SH[k] * v for k, v in LAUGH.items() if k in SH) + np.zeros((cnt, 3))}
    for k, D in SH.items():
        if moved.any() and np.abs(D[moved]).max() > 0: states[k] = D
    tot = dict(turnedOver=0, newlyAgainstTheirPointsNormals=0, ofArea0=0, ofArea0Standing=0)
    for k, D in states.items():
        n0_ = np.cross(head[TI[:, 1]] + D[TI[:, 1]] - head[TI[:, 0]] - D[TI[:, 0]], head[TI[:, 2]] + D[TI[:, 2]] - head[TI[:, 0]] - D[TI[:, 0]]); n1_ = np.cross(P1[TI[:, 1]] + D[TI[:, 1]] - P1[TI[:, 0]] - D[TI[:, 0]], P1[TI[:, 2]] + D[TI[:, 2]] - P1[TI[:, 0]] - D[TI[:, 0]])
        tot['turnedOver'] += int(((n0_ * n1_).sum(axis=1) <= 0).sum()); tot['newlyAgainstTheirPointsNormals'] += int((((n1_ * pn).sum(axis=1) < 0) & ((n0_ * pn).sum(axis=1) >= 0)).sum()); tot['ofArea0'] += int((np.linalg.norm(n1_, axis=1) / 2 < EPS).sum()); tot['ofArea0Standing'] += int((np.linalg.norm(n0_, axis=1) / 2 < EPS).sum())
    _, place1 = np.unique(np.round(P1 * 1000).astype(np.int64), axis=0, return_inverse=True); place1 = place1.ravel(); split = int(len(np.unique(np.c_[place, place1], axis=0)) - (place.max() + 1))
    return dict(pointsMoved=int(moved.sum()), byEar={e: int((moved & inbox(head, s)).sum()) for e, (_, s) in SEEN.items()}, placesMoved=int(len(np.unique(place[moved]))), outsideTheEarsBoxes=int((moved & ~inbox(head, 1) & ~inbox(head, -1)).sum()), greatestMoveMm=round(float(mlen.max()), 3) if moved.any() else 0.0,
                greatestMoveMmUnrounded=float(mlen.max()) if moved.any() else 0.0, movesOverTheCap=int((mlen > CAP).sum()), meanMoveMm=round(float(mlen[moved].mean()), 3) if moved.any() else 0.0, trianglesWithAMovedCorner=int(len(TI)), statesRead=len(states), placesSplit=split, **tot)
W, Hh = 1600, 900; MIR = np.array([-1.0, 1.0, 1.0])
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
                nearp = z <= DH[k] + 1e-9; Pn = S[ok][nearp]; PT[k[nearp]] = np.where(inbox(Pn, 1), 1, np.where(inbox(Pn, -1), 2, 0))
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
def cells2(D, DH, PT):
    both = np.isfinite(D) & np.isfinite(DH); dz = np.zeros(W * Hh); dz[both] = D[both] - DH[both]; c = {}; A = {}
    for e, i in EARS:
        m_ = (PT == i) & both; c[e] = dict(pxHisCovers=int((PT == i).sum()), hisNearerOver1mm=int((m_ & (dz > 1)).sum()), hisNearerOver3mm=int((m_ & (dz > 3)).sum()), oursNearerOver1mm=int((m_ & (dz < -1)).sum()), oursNearerOver3mm=int((m_ & (dz < -3)).sum()))
        A[e] = dict(oursNearerOver3mm=m_ & (dz < -3), hisNearerOver3mm=m_ & (dz > 3))
    return c, A
SEATS = [seat_setup(r_, mir) for mir in (False, True) for r_ in a.record]; STAND = {}
for key, px, DH, PT in SEATS:
    D0, F0 = ours(px, head, True); c0_, A0 = cells2(D0, DH, PT); STAND[key] = (c0_, A0, F0, D0); print('standing seat', key, json.dumps({e: {k: v for k, v in c0_[e].items() if k.endswith('3mm')} for e in c0_}), flush=True)
def seat_read(mv_):
    out = {}
    for key, px, DH, PT in SEATS:
        D1, F1 = ours(px, head + mv_, True); c1_, A1 = cells2(D1, DH, PT); out[key] = (c1_, A1, F1, D1)
    return out
def reds(now):
    return [(key, e, cell, now[key][0][e][cell], STAND[key][0][e][cell]) for key in now for e, _i in EARS for cell in ('oursNearerOver3mm', 'hisNearerOver3mm') if now[key][0][e][cell] > STAND[key][0][e][cell]]
short = lambda r_: [(k.split(' at ')[1], e[3:], c[:4], int(n1), int(n0)) for k, e, c, n1, n0 in r_]
PASSES = []; LEFT = []; now = seat_read(mv); red = reds(now)
for key in now: print('seat before the passes', key, json.dumps({e: {k: v for k, v in now[key][0][e].items() if k.endswith('3mm')} for e in now[key][0]}), flush=True)
CAME = []; mlen0 = np.linalg.norm(mv, axis=1); DHS = {key: DH for key, px, DH, PT in SEATS}
def tri_says(t_):
    if t_ < 0: return None
    return dict(triangle=int(t_), corners=[dict(row=int(r_), place=int(place[r_]), moveMm=round(float(mlen0[r_]), 3)) for r_ in I[t_]])
for key, e, cell, n1, n0 in red:
    A1 = now[key][1][e][cell]; A0 = STAND[key][1][e][cell]
    for q_ in np.where(A1 & ~A0)[0]:
        CAME.append(dict(seat=key, ear=e, cell=cell, px=[int(q_ % W), int(q_ // W)], oursAtStandingMm=round(float(STAND[key][3][q_]), 2), oursWithTheMovesMm=round(float(now[key][3][q_]), 2), hisMm=round(float(DHS[key][q_]), 2), inFrontNow=tri_says(now[key][2][q_]), inFrontAtStanding=tri_says(STAND[key][2][q_])))
for c_ in CAME[:24]:
    f = lambda t_: 'none' if t_ is None else '%d %s' % (t_['triangle'], ' '.join('%d:%s' % (k_['place'], k_['moveMm']) for k_ in t_['corners']))
    print('px that came', c_['seat'].split(' at ')[1], c_['ear'][3:], c_['cell'][:4], c_['px'], 'ours', c_['oursAtStandingMm'], 'to', c_['oursWithTheMovesMm'], 'his', c_['hisMm'], '; in front now', f(c_['inFrontNow']), '; at standing', f(c_['inFrontAtStanding']), flush=True)
print('px that came into cells over standing before the first pass', len(CAME), flush=True)
for p_ in range(a.passes):
    if not red: break
    movedPlace = np.zeros(NP, bool); movedPlace[place[np.linalg.norm(mv, axis=1) > 0]] = True; gain = np.zeros(NP, np.int64); none = 0; byStanding = 0
    for key, e, cell, n1, n0 in red:
        A1 = now[key][1][e][cell]; F1 = now[key][2]; A0 = STAND[key][1][e][cell]; F0 = STAND[key][2]
        for pxs, FT, sgn in ((np.where(A1 & ~A0)[0], F1, 1), (np.where(A0 & ~A1)[0], F0, -1)):
            for q_ in pxs:
                t_ = FT[q_]; pl = np.unique(place[I[t_]]) if t_ >= 0 else np.array([], np.int64); pl = pl[movedPlace[pl]] if len(pl) else pl
                if sgn == 1:
                    t0_ = F0[q_]; p0 = np.unique(place[I[t0_]]) if t0_ >= 0 else np.array([], np.int64); p0 = p0[movedPlace[p0]] if len(p0) else p0
                    if len(pl) == 0 and len(p0) > 0: byStanding += 1
                    pl = np.unique(np.concatenate([pl, p0]).astype(np.int64))
                if len(pl) == 0: none += 1
                else: gain[pl] += sgn
    hit = (gain > 0) & movedPlace; mv = mv.copy(); ln_ = np.linalg.norm(mv, axis=1); lr_ = np.linalg.norm(mvR, axis=1); small = hit[place] & (ln_ > 0) & (ln_ < 0.1 * lr_); out_ = [int(x_) for x_ in np.unique(place[small])]; LEFT.extend(out_); mv[hit[place] & ~small] *= 0.75; mv[small] = 0.0; mv = hold(mv)
    row = dict(passNo=p_ + 1, cellsOverStanding=[dict(seat=k, ear=e, cell=c, now=int(n1), standing=int(n0)) for k, e, c, n1, n0 in red], placesMoved=int(movedPlace.sum()), placesWithGainOver0=int(hit.sum()), pxWithNoMovedCornerInFrontNowOrAtStanding=int(none), pxGivenByTheTriangleInFrontAtStandingAlone=int(byStanding), placesShortened=[int(x_) for x_ in np.where(hit)[0]], placesLeftOut=out_); PASSES.append(row)
    print('pass', p_ + 1, 'cells over standing', short(red), '; places moved', row['placesMoved'], '; with gain over 0 (moves x 0.75)', row['placesWithGainOver0'], '; px with no moved corner in front now or at standing', none, '; px given by the triangle at standing alone', byStanding, '; places', [int(x_) for x_ in np.where(hit)[0]][:12], '; left out', out_, flush=True)
    if not hit.any(): print('no moved place has a gain over 0: the passes end'); break
    now = seat_read(mv); red = reds(now)
mv64 = mv.copy(); l64 = np.linalg.norm(mv64, axis=1); movedRows = (l64 > 0) | SHORT; cellsFloat64 = {key: now[key][0] for key in now}; redFloat64 = short(red)
near_ = l64 > 0.9999; mvh = mv64.copy(); mvh[near_] *= (0.9999 / l64[near_])[:, None]
F32 = ((head + mvh - HOFF) / 1000.0).astype(np.float32); KEPT = 0
for m_ in R_['theMovedPointsOfTheHeadDraw']:
    if not SHORT[m_['point']]: F32[m_['point']] = np.array(m_['movedPlaceAsTheFileHoldsItM'], np.float64).astype(np.float32); KEPT += 1
print('rows that keep the float32 place of the record bit for bit', KEPT, flush=True)
mv = np.where(movedRows[:, None], F32.astype(np.float64) * 1000.0 + HOFF - head, 0.0); l32 = np.linalg.norm(mv, axis=1)
F32S = dict(rowsMoved=int(movedRows.sum()), rowsHeldTo0p9999Mm=int(near_.sum()), greatestMoveMmUnrounded=float(l32.max()), rowsOverTheCap=int((l32 > CAP).sum()), rowsWhoseFloat32PlaceIsTheStandingPlace=int((movedRows & (l32 == 0)).sum()), greatestDifferenceFromTheFloat64MoveMm=float(np.linalg.norm(mv - mv64, axis=1).max()), headNodeTranslationMm=[float(x_) for x_ in HOFF])
print('float32 places:', F32S, flush=True)
now = seat_read(mv); red = reds(now); print('cells over standing in float64', redFloat64, '; from the float32 places', short(red), flush=True)
POINTS = [dict(point=int(r_), place=int(place[r_]), movedPlaceAsTheFileHoldsItM=[float(x_) for x_ in F32[r_]], moveMm=[float(x_) for x_ in mv[r_]]) for r_ in np.where(movedRows)[0]]
bar1 = {e: stat(read_ear(head + mv, e)[1]) for e in SEEN}; bar23 = tri_read(mv); bar23R = tri_read(mvR); fore = {}; mlen = np.linalg.norm(mv, axis=1); mq = np.linalg.norm(mvR, axis=1)
for key in now:
    c_ = now[key][0]; c0_ = STAND[key][0]; fore[key] = dict(before=c0_, afterTheForecast=c_)
    print('forecast seat', key, '; '.join('%s ours nearer over 3 mm %d (standing %d), his nearer over 3 mm %d (standing %d)' % (e, c_[e]['oursNearerOver3mm'], c0_[e]['oursNearerOver3mm'], c_[e]['hisNearerOver3mm'], c0_[e]['hisNearerOver3mm']) for e, _i in EARS))
print('passes run', len(PASSES), '; cells over standing at the end', short(red)); print('held before the passes', HELD_R, '; held in all', HELD)
for e in SEEN: print('forecast bar 1', e, bar1[e], '(standing', before[e], ')')
print('forecast bars 2 and 3', bar23); print('the rule before the passes, moves and triangles', bar23R)
moves = dict(pointsMovedByTheRuleBeforeThePasses=int((mq > 0).sum()), pointsMoved=int((mlen > 0).sum()), meanMoveMm=round(float(mlen[mlen > 0].mean()), 3) if (mlen > 0).any() else 0.0, meanMoveBeforeThePassesMm=round(float(mq[mq > 0].mean()), 3) if (mq > 0).any() else 0.0, pointsWhoseMoveIsUnderATenthOfTheRules=int(((mq > 0) & (mlen < 0.1 * mq)).sum()), placesLeftOutInThePasses=LEFT, movesByPlaceMm={int(place[r_]): [round(float(mq[r_]), 3), round(float(mlen[r_]), 3)] for r_ in np.where(mq > 0)[0]})
print('moves', moves)
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/ear_a_float32_records_places_with_some_rows_moves_times_a_factor_against_the_five_bars.py', says=a.says, capMm=a.cap, heldBeforeThePasses=HELD_R, heldInAll=HELD, roundsOfTheRuleByEar=rounds, places=dict(file=os.path.basename(a.places), sha256=sha(a.places)), rowsNamed=NAMED, times=a.times, rowsMultiplied=[int(x_) for x_ in np.where(SHORT)[0]],
                   checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, records=[dict(file=os.path.basename(r_), sha256=sha(r_)) for r_ in a.record], hisSeenPointsStanding=before, hisSeenPointsAfterTheRuleBeforeThePasses=after,
                   theRuleBeforeThePassesMovesAndTriangles=bar23R, passesAtMost=a.passes, float32Places=F32S, cellsOverStandingInFloat64AtTheEndOfThePasses=[list(x_) for x_ in redFloat64], theMovedPointsOfTheHeadDraw=POINTS, pxThatCameIntoCellsOverStandingBeforeTheFirstPass=CAME, passes=PASSES, cellsOverStandingAtTheEnd=[dict(seat=k, ear=e, cell=c, now=int(n1), standing=int(n0)) for k, e, c, n1, n0 in red],
                   forecast=dict(hisSeenPointsToOurTriangles=bar1, movesAndTriangles=bar23, moves=moves, fromTheSeatPxInTheEarsBoxes=fore)), open(a.out, 'w'), indent=1)
