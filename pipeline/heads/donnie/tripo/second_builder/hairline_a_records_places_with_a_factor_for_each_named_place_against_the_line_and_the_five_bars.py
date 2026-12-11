#!/usr/bin/env python3
"""hairline_a_records_places_with_a_factor_for_each_named_place_against_the_line_and_the_five_bars.py: A COUNT IN MEMORY (second builder, Dec 11; B6186 (5): on paper alone).
A COPY of hairline_a_records_places_seat_px_over_1_mm_either_way_beside_the_five_bars.py with TWO changes and no other: (1) in place of --points and
--times it takes --rule NAME=POINT:FACTOR,POINT:FACTOR,... (repeatable): the moves of each named point (and of the points that share its place) are
MULTIPLIED by that point's own factor, the places then held as a float32 file holds them, and counted as before, one count a rule; (2) it prints one
SUMMARY line a rule and writes ONE report (--out FILE) with, for each rule, THE LINE (seat px over 1 mm from his file either way in the hairline box,
each of the four reads beside standing), the bars red by the counts, bar 1 and the over 3 mm cells. It writes no record of moves and NO head file.
What follows is the older tool's own head, word for word:
hairline_a_records_places_seat_px_over_1_mm_either_way_beside_the_five_bars.py: A COUNT IN MEMORY (second builder, Dec 11; my own list).
A COPY of hairline_a_records_places_with_some_points_moves_shortened_against_the_five_bars.py with THREE changes and no other: (1) beside
each seat cell over 3 mm it also prints and writes the seat px where his stands nearer by over 1 mm, where ours stands nearer by over 1 mm,
and their SUM (px over 1 mm from his file either way), each beside the standing count; (2) the bars 4 and 5 are still read on the over 3 mm
cells alone, as before; (3) the name written in the report. The counts over 1 mm are in NO bar of the hairline. What follows is the older
tool's own head, word for word. A COUNT IN MEMORY: a forecast record's moved places
with the moves of some named points (and of the points that share their places) MULTIPLIED by each factor of --times, the places then held as
a float32 file holds them, counted against the five bars of the rough hairline. NO head file.
The setup is that of hairline_px_that_change_from_the_seat_by_a_records_places.py, lines 14 to 114, letter for letter; tri_read and the node's
offset are those of hairline_forecast_qh4_with_places_as_a_float32_file_holds_them.py (lines 97 to 107 and 212 to 214), letter for letter; the
rounding to float32 is that tool's (the place less the node's offset, in metres, as float32). The tool counts the record WHOLE first (a check
on itself: these numbers must be the record's own), then one count a factor: bar 1 (his seen points to our triangles), bars 2 and 3
(triangles, places, the box, the greatest move), bars 4 and 5 (the seat's cells at each --record, and mirrored) beside the standing counts.
It writes for each factor OUT.times_F.json with the moves in the shape the other hairline readers take (theMovedPointsOfTheHeadDraw).
It moves no bar, words no rule and says nothing of how a head looks. No file is changed, none written but the --out files.

    python3 -B hairline_a_records_places_seat_px_over_1_mm_either_way_beside_the_five_bars.py --his HIS.glb --in ROUGH.glb --places RECORD.json --points 1,2,3 --times 0.75,0.5,0.25 --record R.json --record R13.json [--out PREFIX]
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out'); ap.add_argument('--passes', type=int, default=16); ap.add_argument('--places', required=True); ap.add_argument('--rule', action='append', required=True); a = ap.parse_args()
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
SEATS = [seat_setup(r_, mir) for mir in (False, True) for r_ in a.record]
R = json.load(open(a.places)); assert sha(a.inp) == R['in']['sha256'], 'the --in file is not the file the record was counted on'
mv = np.zeros((cnt, 3))
for m_ in R['theMovedPointsOfTheHeadDraw']: mv[m_['point']] = m_['moveMm']
mlen = np.linalg.norm(mv, axis=1); print('points moved', int((mlen > 0).sum()), '; greatest move mm', round(float(mlen.max()), 3), '; mean', round(float(mlen[mlen > 0].mean()), 3), flush=True); OUT = {}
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
    return dict(pointsMoved=int(moved.sum()), placesMoved=int(len(np.unique(place[moved]))), outsideTheBox=int((moved & ~inbox(head)).sum()), greatestMoveMm=round(float(mlen.max()), 3) if moved.any() else 0.0, movesOver1p5Mm=int((mlen > 1.5).sum()), trianglesWithAMovedCorner=int(len(TI)), statesRead=len(states), placesSplit=split, **tot)
offH = None
for n in G.g['nodes']:
    if 'mesh' in n and G.g['meshes'][n['mesh']]['name'] == 'head': offH = np.array(n.get('translation', [0, 0, 0])) * 1000.0
RULES = []
for r_ in a.rule:
    nm_, body_ = r_.split('=', 1); fs_ = {int(x_.split(':')[0]): float(x_.split(':')[1]) for x_ in body_.split(',') if x_.strip()}; assert set(fs_) <= set(np.where(mlen > 0)[0].tolist()), 'a --rule point is not a moved point'; RULES.append((nm_, fs_))
print('rules', len(RULES), flush=True)
def as32(mv_):
    movedPt = np.linalg.norm(mv_, axis=1) > 0; file32 = ((head + mv_ - offH) / 1000.0).astype(np.float32); head32 = file32.astype(np.float64) * 1000.0 + offH; return np.where(movedPt[:, None], head32 - head, 0.0)
STAND = {key: cells(ours(px, head), DH, PT)[0] for key, px, DH, PT in SEATS}; bar1standing = stat(read_part(head)[0]); print('standing bar 1', bar1standing, flush=True)
def count(mv_, name):
    b1 = stat(read_part(head + mv_)[0]); b23 = tri_read(mv_); seats = {}
    for key, px, DH, PT in SEATS:
        c_ = cells(ours(px, head + mv_), DH, PT)[0]; seats[key] = {cell: dict(standing=STAND[key][cell], now=c_[cell], overStanding=bool(c_[cell] > STAND[key][cell])) for cell in ('oursNearerOver3mm', 'hisNearerOver3mm', 'oursNearerOver1mm', 'hisNearerOver1mm')}; e_ = lambda d_: d_['oursNearerOver1mm'] + d_['hisNearerOver1mm']; seats[key]['over1mmEitherWay'] = dict(standing=e_(STAND[key]), now=e_(c_), overStanding=bool(e_(c_) > e_(STAND[key])))
    red = []
    if b1['over3mm'] > 0 or b1['over2mm'] > bar1standing['over2mm'] or b1['greatestMm'] > 3.0: red.append(1)
    if b23['turnedOver'] or b23['newlyAgainstTheirPointsNormals'] or b23['ofArea0'] or b23['placesSplit']: red.append(2)
    if b23['outsideTheBox'] or b23['movesOver1p5Mm']: red.append(3)
    for key in seats:
        if any(v_['overStanding'] for cell, v_ in seats[key].items() if cell.endswith('Over3mm')) and (5 if 'MIRRORED' in key else 4) not in red: red.append(5 if 'MIRRORED' in key else 4)
    print(name, 'bar 1', b1, flush=True); print(name, 'bars 2 and 3', b23, flush=True)
    for key in seats: print(name, 'seat', key.split(' at ')[1], [(cell, v_['now'], 'standing', v_['standing']) for cell, v_ in seats[key].items()], flush=True)
    print(name, 'bars red by the counts:', sorted(red), flush=True)
    return dict(hisSeenPointsToOurTriangles=b1, movesAndTriangles=b23, fromTheSeatPxInTheHairlineBox=seats, barsRedByTheCounts=sorted(red))
whole = count(mv, 'the record WHOLE'); git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
SUMMARY = []
def line_of(r_):
    return {key.split(' at ')[1]: dict(now=v_['over1mmEitherWay']['now'], standing=v_['over1mmEitherWay']['standing'], overStanding=v_['over1mmEitherWay']['overStanding']) for key, v_ in r_['fromTheSeatPxInTheHairlineBox'].items()}
for nm_, fs_ in RULES:
    mvf = mv.copy()
    for p_, f_ in fs_.items(): mvf[place == place[p_]] *= f_
    mvf = as32(mvf); r_ = count(mvf, 'rule %s' % nm_); l_ = np.linalg.norm(mvf, axis=1); left = np.where(l_ > 0)[0]; ln_ = line_of(r_)
    s_ = dict(rule=nm_, factorOfEachNamedPlace={str(k_): v_ for k_, v_ in fs_.items()}, pointsMoved=int(len(left)), theLineSeatPxOver1mmEitherWay=ln_, theLineReadsOverStanding=[k_ for k_, v_ in ln_.items() if v_['overStanding']], barsRedByTheCounts=r_['barsRedByTheCounts'],
              bar1=dict(over3mm=r_['hisSeenPointsToOurTriangles']['over3mm'], over2mm=r_['hisSeenPointsToOurTriangles']['over2mm'], greatestMm=r_['hisSeenPointsToOurTriangles']['greatestMm']), greatestMoveMm=r_['movesAndTriangles']['greatestMoveMm'],
              cellsOver3mm={key.split(' at ')[1]: [v_['oursNearerOver3mm']['now'], v_['hisNearerOver3mm']['now']] for key, v_ in r_['fromTheSeatPxInTheHairlineBox'].items()})
    SUMMARY.append(s_); print('SUMMARY', nm_, [v_['now'] for v_ in ln_.values()], 'over standing at', s_['theLineReadsOverStanding'], '; bars red', s_['barsRedByTheCounts'], '; bar 1', s_['bar1'], flush=True)
    if a.out:
        json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), says=a.says,
                       checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])),
                       his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, places=dict(file=os.path.basename(a.places), sha256=sha(a.places)), records=[dict(file=os.path.basename(x_), sha256=sha(x_)) for x_ in a.record],
                       hisSeenPointsStanding=bar1standing, standingLine={key.split(' at ')[1]: STAND[key]['oursNearerOver1mm'] + STAND[key]['hisNearerOver1mm'] for key in STAND}, theRecordWhole=dict(theLine=line_of(whole), barsRedByTheCounts=whole['barsRedByTheCounts']), rules=SUMMARY), open(a.out, 'w'), indent=1); json.load(open(a.out))
