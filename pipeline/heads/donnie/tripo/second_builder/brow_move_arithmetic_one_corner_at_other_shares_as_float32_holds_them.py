#!/usr/bin/env python3
"""brow_move_arithmetic_one_corner_at_other_shares_as_float32_holds_them.py: a COPY of
brow_move_arithmetic_one_corner_at_other_shares_of_the_gap.py (not changed: numbers of it are sent) with one thing other.
Arithmetic alone, IN MEMORY; it writes NO head file; no bar is here.

    python3 -B brow_move_arithmetic_one_corner_at_other_shares_as_float32_holds_them.py --his HIS.glb --in HEAD.glb --record STILL.record.json [--record ...]
        [--shares 0.78,0.79,0.8] [--cap 2.99] [--says TEXT] [--out r.json]

THE ONE THING: after "N at s" it counts the same rule again as "N at s, as float32 holds it": each moved point's z (the file holds
metres as float32) is its rest z plus the move, rounded to the nearest float32 in metres, and the move is taken again from that
rounded place; a point that is not moved is not touched. Every count (cells, seat px, the seven states, bar 1's further counts,
the greatest move) is then made from those rounded moves, as a written file would hold them. It also prints the greatest
difference between a float64 move and its float32 one, and how many moved points share a place with a point whose rounded
move differs from theirs (a place split by the rounding).
It first prints that tool's numbers for standing, H and N, or it is not a copy. A count is not a file: no writer is run here.
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', required=True); ap.add_argument('--out'); ap.add_argument('--says', default=''); ap.add_argument('--shares', default='0.78,0.79,0.8'); ap.add_argument('--cap', type=float, default=2.99); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
BROWS = ['browDownLeft', 'browDownRight', 'browInnerUp', 'browOuterUpLeft', 'browOuterUpRight']
LAUGH = {"jawOpen": 0.6, "mouthSmileLeft": 1.0, "mouthSmileRight": 1.0, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75, "mouthLowerDownLeft": 1.0, "mouthLowerDownRight": 1.0, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25, "browOuterUpLeft": 0.34, "browOuterUpRight": 0.38, "browInnerUp": 0.36}
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.jl = jl; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def where(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; bv = s.g['bufferViews'][A['bufferView']]; return s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0), bv.get('byteStride', 0), dt, sz, n, A['count']
    def acc(s, i):
        A = s.g['accessors'][i]
        if 'bufferView' not in A:  # a sparse row set (a shape that moves few points): zeros, then the rows it names
            dt, sz = CT[A['componentType']]; n = NC[A['type']]; out = np.zeros((A['count'], n)); sp = A['sparse']; bi = s.g['bufferViews'][sp['indices']['bufferView']]; bv = s.g['bufferViews'][sp['values']['bufferView']]
            ix = np.frombuffer(s.f, dtype=CT[sp['indices']['componentType']][0], count=sp['count'], offset=s.b0 + bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
            out[ix.astype(np.int64)] = np.frombuffer(s.f, dtype=dt, count=sp['count'] * n, offset=s.b0 + bv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n); return out
        o, st, dt, sz, n, c = s.where(i)
        if st and st != sz * n: return np.frombuffer(s.f, dtype='u1', count=st * c, offset=o).reshape(c, st)[:, :sz * n].copy().view(dt).reshape(c, n).astype(np.float64)
        return np.frombuffer(s.f, dtype=dt, count=c * n, offset=o).reshape(c, n).astype(np.float64)
his = Glb(a.his); H = np.vstack([his.acc(p['attributes']['POSITION']) for m in his.g['meshes'] for p in m['primitives']]) * 1000.0; HI = []; n0 = 0
for m in his.g['meshes']:
    for p in m['primitives']: HI.append(his.acc(p['indices']).astype(np.int64).reshape(-1, 3) + n0); n0 += his.g['accessors'][p['attributes']['POSITION']]['count']
HI = np.vstack(HI); CELL = 0.5; X0, X1, Y0, Y1 = -80.0, 80.0, -155.0, 40.0; GW = int((X1 - X0) / CELL); GH = int((Y1 - Y0) / CELL)
def places(T):
    e = np.max([np.linalg.norm(T[:, i] - T[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); k = np.clip(np.ceil(e / 0.25), 1, 200).astype(int); out = [T.reshape(-1, 3)]
    for kk in np.unique(k):
        if kk == 1: continue
        ij = np.array([(i, j) for i in range(kk + 1) for j in range(kk + 1 - i)]) / kk; w = np.c_[ij, 1 - ij.sum(1)]; out.append(np.einsum('sc,tcx->tsx', w, T[k == kk]).reshape(-1, 3))
    return np.vstack(out)
def grid(S):
    cx = np.floor((S[:, 0] - X0) / CELL).astype(np.int64); cy = np.floor((S[:, 1] - Y0) / CELL).astype(np.int64); ok = (cx >= 0) & (cx < GW) & (cy >= 0) & (cy < GH); top = np.full(GW * GH, -1e9); np.maximum.at(top, cx[ok] * GH + cy[ok], S[ok, 2]); return top
def at(top, P):
    cx = np.floor((P[:, 0] - X0) / CELL).astype(np.int64); cy = np.floor((P[:, 1] - Y0) / CELL).astype(np.int64); ok = (cx >= 0) & (cx < GW) & (cy >= 0) & (cy < GH); out = np.full(len(P), -1e9); out[ok] = top[cx[ok] * GH + cy[ok]]; return out
c = H[HI].mean(axis=1); inb = (c[:, 0] >= X0 - 2) & (c[:, 0] <= X1 + 2) & (c[:, 1] >= Y0 - 2) & (c[:, 1] <= Y1 + 2); topHis = grid(places(H[HI[inb]]))
G = Glb(a.inp); T = []; OTHER = []; head = None
for n in G.g['nodes']:
    if 'mesh' not in n: continue
    off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
    for q in G.g['meshes'][n['mesh']]['primitives']:
        pp = G.acc(q['attributes']['POSITION']) * 1000.0 + off; T.append(pp[G.acc(q['indices']).astype(np.int64).reshape(-1, 3)])
        if G.g['meshes'][n['mesh']]['name'] != 'head': OTHER.append(T[-1])
        if G.g['meshes'][n['mesh']]['name'] == 'head': head = pp; prim = q; mesh = G.g['meshes'][n['mesh']]; assert not np.any(off), 'the draw head hangs off its node'
topOurs = grid(places(np.vstack(T))); seen = head[:, 2] >= at(topOurs, head) - 0.75; th = at(topHis, head); x, y = head[:, 0], head[:, 1]
box = dict(browHisLeft=(x >= 12) & (x <= 70) & (y >= 12) & (y <= 34), browHisRight=(x <= -12) & (x >= -70) & (y >= 12) & (y <= 34)); gap = th - head[:, 2]
move = {k: np.where(s & seen & (th > -1e8) & (gap > 1.0))[0] for k, s in box.items()}; rows = np.concatenate(list(move.values())); assert len(set(rows)) == len(rows)
cnt = len(head); I = G.acc(prim['indices']).astype(np.int64).reshape(-1, 3); NRM = G.acc(prim['attributes']['NORMAL']); names = mesh['extras']['targetNames']; D = {nm: G.acc(t['POSITION']) * 1000.0 for nm, t in zip(names, prim['targets'])}
STATES = [('rest', {})] + [(b + ' at 1', {b: 1.0}) for b in BROWS] + [('the laugh\'s peak', LAUGH)]; ADD = {nm: sum((D[k] * v for k, v in w.items()), np.zeros_like(head)) for nm, w in STATES}
_, place = np.unique(np.round(head * 1000).astype(np.int64), axis=0, return_inverse=True); place = place.ravel(); topOther = grid(places(np.vstack(OTHER))); g0 = np.maximum(gap, 0.0); g0[th < -1e8] = 0.0
def twins(sel):
    """the points that share a place with a chosen point are chosen too"""
    p = np.zeros(place.max() + 1, bool); p[place[sel]] = True; return p[place]
def spread(mv, cap):
    """one ring: the neighbours of the points with a move; seenOnly None: every neighbour, capped by its gap if cap"""
    has = mv > 0; tri = I[has[I].any(axis=1)]; s_ = np.zeros(cnt); c_ = np.zeros(cnt)
    for a_ in range(3):
        for b_ in range(3):
            if a_ == b_: continue
            src = tri[:, b_]; dst = tri[:, a_]; ok = has[src]; np.add.at(s_, dst[ok], mv[src[ok]]); np.add.at(c_, dst[ok], 1.0)
    nb = (c_ > 0) & ~has; mean = np.where(c_ > 0, s_ / np.maximum(c_, 1), 0.0); return nb, mean
def twin_same(mv):
    """points that share a place take the greatest move among them, so no place splits"""
    m = np.zeros(place.max() + 1); np.maximum.at(m, place, mv); return m[place]
inbx = box['browHisLeft'] | box['browHisRight']; pnAll = NRM[I].mean(axis=1); W, Hh = 1600, 900
def bad_now(mv):
    P1 = head.copy(); P1[:, 2] += mv; bad = np.zeros(len(I), bool); touched = (mv[I] > 0).any(axis=1)
    for st in ADD.values():
        n0_ = np.cross(head[I[:, 1]] + st[I[:, 1]] - head[I[:, 0]] - st[I[:, 0]], head[I[:, 2]] + st[I[:, 2]] - head[I[:, 0]] - st[I[:, 0]]); n1_ = np.cross(P1[I[:, 1]] + st[I[:, 1]] - P1[I[:, 0]] - st[I[:, 0]], P1[I[:, 2]] + st[I[:, 2]] - P1[I[:, 0]] - st[I[:, 0]])
        bad |= (n0_ * n1_).sum(axis=1) <= 0; bad |= ((n1_ * pnAll).sum(axis=1) < 0) & ((n0_ * pnAll).sum(axis=1) >= 0)
    return bad & touched
def held(mv):
    """places and turned triangles held as in H; a move only grows smaller"""
    for _ in range(60):
        m_ = np.full(place.max() + 1, 1e9); np.minimum.at(m_, place, mv); mv = m_[place]; bad = bad_now(mv)
        if not bad.any(): return mv
        for t in I[bad]: mv[t] = mv[t].min()
    raise SystemExit('a triangle is still turned after 60 rounds')
def rule_h(SC=0.75, CAP=1e9):
    mv = np.zeros(cnt); mv[rows] = np.minimum(gap[rows] * SC, CAP); nb, mean = spread(mv, True); nb &= inbx; mv[nb] = np.minimum(np.minimum(mean[nb], g0[nb] * SC), CAP); mv = twin_same(mv)
    for _ in range(60):
        bad = bad_now(mv)
        if not bad.any(): break
        for t in I[bad]: mv[t] = mv[t].min()
        m_ = np.full(place.max() + 1, 1e9); np.minimum.at(m_, place, mv); mv = m_[place]
    assert not bad_now(mv).any(); return mv
MVH = rule_h(); SHARES = [float(v) for v in a.shares.split(',') if v]; MVHS = {s_: rule_h(s_, a.cap) for s_ in SHARES}; EVER = MVH > 0
for s_ in SHARES: EVER = EVER | (MVHS[s_] > 0)
TM = np.where(EVER[I].any(axis=1))[0]; TF = np.where(~EVER[I].any(axis=1))[0]
class Seat:
    def __init__(s, rec):
        R = json.load(open(rec)); s.rec = rec; s.fov = R['camera']['fovDeg']; s.f = (Hh / 2) / math.tan(math.radians(s.fov) / 2); s.C = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000
        s.fw = (A_ - s.C) / np.linalg.norm(A_ - s.C); s.rt = np.cross(s.fw, [0, 1, 0]); s.rt /= np.linalg.norm(s.rt); s.up = np.cross(s.rt, s.fw); M = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; s.Rm = M[:3, :3]; s.tm = M[:3, 3] * 1000
        HIs = HI[H[HI][:, :, 1].mean(axis=1) >= -175.0]; D = np.full(W * Hh, np.inf); Pt = np.zeros(W * Hh, np.int8)
        for pas in (0, 1):
            for c0 in range(0, len(HIs), 30000):
                S = places(H[HIs[c0:c0 + 30000]]); k, z, ok = s.px(S)
                if pas == 0: np.minimum.at(D, k, z[ok])
                else:
                    near = z[ok] <= D[k] + 1e-9; P = S[ok][near]; o = np.zeros(len(P), np.int8); o[(P[:, 0] <= -12) & (P[:, 0] >= -70) & (P[:, 1] >= 12) & (P[:, 1] <= 34) & (P[:, 2] >= -30)] = 2; o[(P[:, 0] >= 12) & (P[:, 0] <= 70) & (P[:, 1] >= 12) & (P[:, 1] <= 34) & (P[:, 2] >= -30)] = 1
                    oth = (np.abs(P[:, 0]) >= 95) & (P[:, 1] >= -75) & (P[:, 1] <= 25) & (P[:, 2] >= -172) & (P[:, 2] <= -78); Pt[k[near]] = np.where(oth & (o == 0), 0, o)
        s.DH = D; s.PT = Pt; F = np.full(W * Hh, np.inf)
        for T_ in OTHER + [head[I[TF]]]:
            for c0 in range(0, len(T_), 1500):
                k, z, ok = s.px(places(T_[c0:c0 + 1500])); np.minimum.at(F, k, z[ok])
        s.DF = F
    def px(s, S):
        Wd = S @ s.Rm.T + s.tm - s.C; z = Wd @ s.fw; u = W / 2 + s.f * (Wd @ s.rt) / z; v = Hh / 2 - s.f * (Wd @ s.up) / z; iu = np.floor(u).astype(np.int64); iv = np.floor(v).astype(np.int64); ok = (iu >= 0) & (iu < W) & (iv >= 0) & (iv < Hh) & (z > 0); return iv[ok] * W + iu[ok], z, ok
    def read(s, mv):
        """the counts per brow, and the moved triangles that make our front in a px where ours stands nearer than his by over 3 mm"""
        P1 = head.copy(); P1[:, 2] += mv; T_ = P1[I[TM]]; e = np.max([np.linalg.norm(T_[:, i] - T_[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); kk = np.clip(np.ceil(e / 0.25), 1, 400).astype(int); S = [T_.reshape(-1, 3)]; ids = [np.repeat(np.arange(len(TM)), 3)]; cor = [np.tile(np.arange(3), len(TM))]
        for q in np.unique(kk):
            if q == 1: continue
            ij = np.array([(i, j) for i in range(q + 1) for j in range(q + 1 - i)]) / q; w = np.c_[ij, 1 - ij.sum(1)]; sel = np.where(kk == q)[0]; S.append(np.einsum('sc,tcx->tsx', w, T_[sel]).reshape(-1, 3)); ids.append(np.repeat(sel, len(w))); cor.append(np.tile(np.argmax(w, axis=1), len(sel)))
        S = np.vstack(S); ids = np.concatenate(ids); cor = np.concatenate(cor); k, z, ok = s.px(S); D = s.DF.copy(); np.minimum.at(D, k, z[ok]); both = np.isfinite(D) & np.isfinite(s.DH); dz = np.zeros(W * Hh); dz[both] = D[both] - s.DH[both]; out = {}
        for nm, i in (('browHisLeft', 1), ('browHisRight', 2)):
            m = (s.PT == i) & both; out[nm] = dict(hisNearerOver1mm=int((m & (dz > 1)).sum()), hisNearerOver3mm=int((m & (dz > 3)).sum()), oursNearerOver1mm=int((m & (dz < -1)).sum()), oursNearerOver3mm=int((m & (dz < -3)).sum()))
        red = (s.PT > 0) & both & (dz < -3); front = red[k] & (z[ok] <= D[k] + 1e-6); return out, np.unique(ids[ok][front]), np.unique(I[TM[ids[ok][front]], cor[ok][front]])
SEATS = [Seat(r) for r in a.record]
def rule_k(mult=0.75, most=40):
    mv = MVH.copy(); rounds = 0
    for _ in range(most):
        tr = np.unique(np.concatenate([s.read(mv)[1] for s in SEATS]))
        if len(tr) == 0: break
        rounds += 1; pts = np.unique(I[TM[tr]]); mv[pts] *= mult; mv = held(mv)
    return mv, rounds
def front_cells(mv):
    P1 = head.copy(); P1[:, 2] += mv; topO = np.maximum(topOther, grid(places(P1[I]))); gh = topHis.reshape(GW, GH); go = topO.reshape(GW, GH); both = (gh > -1e8) & (go > -1e8); cg = np.where(both, gh - go, 0.0); xs = X0 + (np.arange(GW) + 0.5) * CELL; ys = Y0 + (np.arange(GH) + 0.5) * CELL; XX, YY = np.meshgrid(xs, ys, indexing='ij'); out = {}
    for k, sgn in (('browHisLeft', 1), ('browHisRight', -1)):
        s_ = both & (XX * sgn >= 12) & (XX * sgn <= 70) & (YY >= 12) & (YY <= 34); out[k] = dict(hisBeforeOursOver1mm=int((s_ & (cg > 1)).sum()), hisBeforeOursOver3mm=int((s_ & (cg > 3)).sum()), oursBeforeHisOver1mm=int((s_ & (cg < -1)).sum()), oursBeforeHisOver3mm=int((s_ & (cg < -3)).sum()))
    return out
def turned(mv):
    P1 = head.copy(); P1[:, 2] += mv; TI = I[(mv[I] > 0).any(axis=1)]; out = []
    for st in ADD.values():
        n0_ = np.cross(head[TI[:, 1]] + st[TI[:, 1]] - head[TI[:, 0]] - st[TI[:, 0]], head[TI[:, 2]] + st[TI[:, 2]] - head[TI[:, 0]] - st[TI[:, 0]]); n1_ = np.cross(P1[TI[:, 1]] + st[TI[:, 1]] - P1[TI[:, 0]] - st[TI[:, 0]], P1[TI[:, 2]] + st[TI[:, 2]] - P1[TI[:, 0]] - st[TI[:, 0]]); out.append(int(((n0_ * n1_).sum(axis=1) <= 0).sum()))
    return out
def rule_n(mult=0.97, most=400, base=None):
    mv = (MVH if base is None else base).copy(); rounds = 0; left = 0
    for _ in range(most):
        pts = np.unique(np.concatenate([s.read(mv)[2] for s in SEATS])); left = len(pts); pts = pts[mv[pts] > 0]
        if len(pts) == 0: break
        rounds += 1; mv[pts] *= mult; mv = held(mv)
    return mv, rounds, left
def more(mv):
    P1 = head.copy(); P1[:, 2] += mv; t = (mv[I] > 0).any(axis=1); TI = I[t]; pn = pnAll[t]; fn = lambda P: np.cross(P[TI[:, 1]] - P[TI[:, 0]], P[TI[:, 2]] - P[TI[:, 0]])
    mx = np.full(place.max() + 1, -1e9); mn_ = np.full(place.max() + 1, 1e9); np.maximum.at(mx, place, mv); np.minimum.at(mn_, place, mv)
    ag = {nm: dict(before=int(((fn(head + st) * pn).sum(axis=1) < 0).sum()), after=int(((fn(P1 + st) * pn).sum(axis=1) < 0).sum())) for nm, st in ADD.items()}
    return dict(trianglesWithAMovedCorner=int(t.sum()), ofAreaUnder1eMinus9Mm2AtRestBefore=int((0.5 * np.linalg.norm(fn(head), axis=1) < 1e-9).sum()), ofAreaUnder1eMinus9Mm2AtRestAfter=int((0.5 * np.linalg.norm(fn(P1), axis=1) < 1e-9).sum()),
                placesWhosePointsTakeUnlikeMoves=int((mx - mn_ > 0).sum()), againstTheMeanOfTheirPointsNormalsPerState=ag)
MVN, RN, LN = rule_n(); res = {}; F32 = {}; RULES = [('standing', np.zeros(cnt), None, None), ('H', MVH, None, None), ('N', MVN, RN, LN)]
for s_ in SHARES:
    mvn, rn, ln = rule_n(base=MVHS[s_]); z32 = np.float32((head[:, 2] + mvn) / 1000.0).astype(np.float64) * 1000.0; mv32 = np.where(mvn > 0, z32 - head[:, 2], 0.0); F32[s_] = dict(greatestDifferenceOfAMoveMm=float(np.abs(mv32 - mvn).max()), movedPointsWhoseRoundedMoveIsNotOver0=int(((mvn > 0) & ~(mv32 > 0)).sum()))
    RULES += [('H at %s' % s_, MVHS[s_], None, None), ('N at %s' % s_, mvn, rn, ln), ('N at %s, as float32 holds it' % s_, mv32, None, None)]
for nm, mv, rn, ln in RULES:
    seat = {('%s at %s' % (os.path.basename(s.rec), s.fov)): s.read(mv)[0] for s in SEATS}; fc = front_cells(mv); moved = mv > 0; base = MVHS.get(float(nm.split(' at ')[1].split(',')[0])) if ' at ' in nm else MVH
    res[nm] = dict(pointsMoved=int(moved.sum()), pointsMovedOutsideTheBrowsBoxes=int((moved & ~inbx).sum()), greatestMoveMm=round(float(mv.max()), 3), meanMoveMm=round(float(mv[moved].mean()), 3) if moved.any() else 0.0, turnedOverInTheSevenStates=turned(mv), bar1More=more(mv), fromTheFrontCells=fc, fromTheSeatPx=seat,
                   rounds=rn, cornersStillNamedAtItsEnd=ln, pointsMadeSmallerThanItsH=int((mv < base - 1e-12).sum()) if nm.startswith('N') else None)
    print(nm, 'moved', int(moved.sum()), 'outside', res[nm]['pointsMovedOutsideTheBrowsBoxes'], 'greatest', res[nm]['greatestMoveMm'], 'mean', res[nm]['meanMoveMm'], 'turned', res[nm]['turnedOverInTheSevenStates'], 'rounds', rn, 'still named', ln, 'made smaller', res[nm]['pointsMadeSmallerThanItsH'])
    print('   front cells (his before ours over 1, over 3; ours before his over 1, over 3):', ' ; '.join('%s %d, %d; %d, %d' % (k, c['hisBeforeOursOver1mm'], c['hisBeforeOursOver3mm'], c['oursBeforeHisOver1mm'], c['oursBeforeHisOver3mm']) for k, c in fc.items()))
    for sn, sv in seat.items(): print('   seat', sn, '(his nearer over 1, over 3; ours nearer over 1, over 3):', ' ; '.join('%s %d, %d; %d, %d' % (k, c['hisNearerOver1mm'], c['hisNearerOver3mm'], c['oursNearerOver1mm'], c['oursNearerOver3mm']) for k, c in sv.items()))
    m_ = res[nm]['bar1More']; print('   bar 1 more: triangles with a moved corner', m_['trianglesWithAMovedCorner'], '; area under 1e-9 before, after', m_['ofAreaUnder1eMinus9Mm2AtRestBefore'], m_['ofAreaUnder1eMinus9Mm2AtRestAfter'], '; places split', m_['placesWhosePointsTakeUnlikeMoves'], '; against normals before>after', ' '.join('%d>%d' % (v['before'], v['after']) for v in m_['againstTheMeanOfTheirPointsNormalsPerState'].values()))
print('float32:', F32)
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/brow_move_arithmetic_one_corner_at_other_shares_as_float32_holds_them.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, records=[dict(file=os.path.basename(r), sha256=sha(r)) for r in a.record], statesInOrder=list(ADD.keys()), shares=SHARES, capMm=a.cap, float32=F32, rules=res), open(a.out, 'w'), indent=1)
