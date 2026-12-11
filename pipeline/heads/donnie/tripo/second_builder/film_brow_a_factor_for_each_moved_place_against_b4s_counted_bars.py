#!/usr/bin/env python3
"""film_brow_a_factor_for_each_moved_place_against_b4s_counted_bars.py: a COPY of
brow_a_factor_for_each_moved_place_against_bars_2_3_4_6_and_the_line_over_1_mm.py (not changed: numbers of it are sent), for the
FILM's brows (B6233 (4)). FOUR THINGS ARE OTHER, nothing else:
 (1) the bars a rule is laid beside are b4's (NOT_MET.md, 3:05 AM MT Dec 10; none moved, none reworded), not the rough's b5's:
     bar 3 cells where his front stands before ours by over 3 mm: not more than --bar3 (357 and 70);
     bar 4 greatest move not over --bar4 (3.25) mm, read on the UNROUNDED greatest move (the copied tool reads it rounded to four
     places: a weakness found at 6:48 AM Dec 11), printed to nine places beside the rounded one;
     bar 6 by its counted lines: px where his stands nearer by over 3 mm FEWER THAN STANDING in each brow at 26.3 AND at 13.3
     (standing by this tool's own count); px where ours stands nearer by over 3 mm not more than standing (0);
     bars 1 and 2 as in the copied tool.
 (2) no line over 1 mm is worded for the film's brows: the px over 1 mm either way are printed beside each rule and are in NO
     verdict of this tool.
 (3) the last line prints the rules with no bar red by the count, each with its bar 3 cells.
 (4) the tool's name in its record, and the bars in its record.
Arithmetic alone, IN MEMORY; it writes NO head file; no film byte changes; it moves no bar; a count is not a file. NOT read here:
bar 5, bar 7, bar 6's px over 8. THE COPIED TOOL'S WORDS FOLLOW (its bars, in the list below, are the rough's and are NOT read here):

brow_a_factor_for_each_moved_place_against_bars_2_3_4_6_and_the_line_over_1_mm.py: a COPY of
brow_move_arithmetic_one_corner_at_other_shares_of_the_gap.py (not changed: numbers of it are sent) with one thing other.
Arithmetic alone, IN MEMORY; it writes NO head file; it moves no bar; a count is not a file.

    python3 -B brow_a_factor_for_each_moved_place_against_bars_2_3_4_6_and_the_line_over_1_mm.py --his HIS.glb --in HEAD.glb
        --record STILL.record.json --record STILL.13.record.json [--base N:1.0] [--cap 3.0] [--each-at 0,0.5]
        [--rule NAME=place:factor,place:factor,rest:factor ...] [--says TEXT] [--out r.json]

WHY: every share of rules H and N counted before (jobs 1231, 1232) misses the line over 1 mm at his right; each of them gives
ONE share to every brow point. What each moved PLACE carries stood uncounted. This tool takes one of those rules as its BASE
(--base KIND:SHARE, KIND H or N, moves held to --cap mm, made by the copied tool's own rule_h and rule_n), and then counts
rules that multiply the base's move at NAMED PLACES by a factor (a place is named by its least row in the draw head; rows that
share a place take one factor; "rest" names every place not named; a place not named and no rest: factor 1). After the
factors each move is held to --cap again and the copied tool's held() holds places and turned triangles (a move only grows
smaller there). --each-at F counts, for each moved place, the rule "that place at F, the rest as the base".
It first counts "standing" (no move) and "base" (every factor 1): base must print the copied tool's numbers for that rule,
or this is not a copy. Each rule is laid beside b5's bars that a count in memory can read, none moved or reworded:
  bar 1 turned 0 in the seven states; of area 0 among the moved 0; places split 0; against normals not more than before
  bar 2 cells where the rough stands before his front by over 3 mm: 0 and 0
  bar 3 cells where his front stands before the rough's by over 3 mm: not more than 790 and 448
  bar 4 points moved outside the boxes 0; greatest move not over 3.00 mm
  bar 6 by its counted lines alone: seat 26.3 his nearer over 3 mm fewer than 986 and 603; ours nearer over 3 mm 0, 26.3 and 13.3
and beside THE LINE OVER 1 MM (worded 4:22 AM Dec 11; the lead's to make a bar): px over 1 mm either way, each brow, at 26.3
and at 13.3, not more than this tool's own count of standing (the page says 1,750 and 1,219; 6,789 and 4,771).
NOT read here: bar 5 (the other parts' values), bar 7 (rows), bar 6's px over 8. Moves are float64; a float32 file can differ by a px.
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', required=True); ap.add_argument('--out'); ap.add_argument('--says', default=''); ap.add_argument('--base', default='N:1.0'); ap.add_argument('--cap', type=float, default=3.0); ap.add_argument('--each-at', dest='each', default=''); ap.add_argument('--rule', action='append', default=[]); ap.add_argument('--bar3', default='357,70'); ap.add_argument('--bar4', type=float, default=3.25); a = ap.parse_args()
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
KIND, SHARE = a.base.split(':'); SHARE = float(SHARE); assert KIND in ('H', 'N'); MVH = rule_h(SHARE, a.cap); EVER = MVH > 0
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
MVN, RN, LN = rule_n(); res = {}; RULES = [('standing', np.zeros(cnt), None, None), ('H', MVH, None, None), ('N', MVN, RN, LN)]
if KIND == 'N': MVB, RN, LN = rule_n(base=MVH)
else: MVB, RN, LN = MVH.copy(), None, None
NAME = {}
for p in np.unique(place[MVB > 0]): NAME[int(np.where(place == p)[0].min())] = int(p)
PLACES = [dict(place=n, rows=[int(r) for r in np.where(place == p)[0]], brow='browHisLeft' if head[n, 0] > 0 else 'browHisRight', xyzMm=[round(float(v), 3) for v in head[n]], baseMoveMm=round(float(MVB[n]), 4), gapToHisFrontMm=round(float(gap[n]), 3), seenFromTheFront=bool(seen[n])) for n, p in sorted(NAME.items())]
BK = ('browHisLeft', 'browHisRight'); BAR3 = dict(zip(BK, [int(v) for v in a.bar3.split(',')])); assert len(BAR3) == 2
def fov_key(s): return '26.3' if abs(s.fov - 26.3) < 1e-6 else '13.3' if abs(s.fov - 13.3) < 1e-6 else str(s.fov)
assert sorted(fov_key(s) for s in SEATS) == ['13.3', '26.3'], 'the two seat records at 26.3 and 13.3 are asked'
def count(fac):
    f = np.full(cnt, float(fac.get('rest', 1.0)))
    for n_, v in fac.items():
        if n_ != 'rest': f[place == NAME[int(n_)]] = float(v)
    mv = held(np.minimum(MVB * f, a.cap)); seat = {fov_key(s): s.read(mv)[0] for s in SEATS}; fc = front_cells(mv); tv = turned(mv); mo = more(mv); moved = mv > 0
    line = {k: {b: seat[k][b]['hisNearerOver1mm'] + seat[k][b]['oursNearerOver1mm'] for b in BK} for k in ('26.3', '13.3')}
    return dict(factors={str(k): float(v) for k, v in fac.items()}, pointsMoved=int(moved.sum()), pointsMovedOutsideTheBrowsBoxes=int((moved & ~inbx).sum()), greatestMoveMm=round(float(mv.max()), 4), greatestMoveMmUnrounded=float(mv.max()), meanMoveMm=round(float(mv[moved].mean()), 3) if moved.any() else 0.0,
                pointsWhoseMoveHeldMadeSmallerThanBaseTimesFactor=int((mv < np.minimum(MVB * f, a.cap) - 1e-12).sum()), turnedOverInTheSevenStates=tv, bar1More=mo, fromTheFrontCells=fc, fromTheSeatPx=seat, theLinePxOver1mmEitherWay=line)
STAND = count({'rest': 0.0}); LINE = STAND['theLinePxOver1mmEitherWay']
def beside(r):
    m = r['bar1More']; ag = m['againstTheMeanOfTheirPointsNormalsPerState']; fc = r['fromTheFrontCells']; st = r['fromTheSeatPx']; red = []
    if any(r['turnedOverInTheSevenStates']) or m['ofAreaUnder1eMinus9Mm2AtRestAfter'] > 0 or m['placesWhosePointsTakeUnlikeMoves'] > 0 or any(v['after'] > v['before'] for v in ag.values()): red.append('bar 1')
    if any(fc[b]['oursBeforeHisOver3mm'] > 0 for b in BK): red.append('bar 2')
    if any(fc[b]['hisBeforeOursOver3mm'] > BAR3[b] for b in BK): red.append('bar 3')
    if r['pointsMovedOutsideTheBrowsBoxes'] > 0 or r['greatestMoveMmUnrounded'] > a.bar4: red.append('bar 4')
    if any(st[k][b]['hisNearerOver3mm'] >= STAND['fromTheSeatPx'][k][b]['hisNearerOver3mm'] for k in ('26.3', '13.3') for b in BK) or any(st[k][b]['oursNearerOver3mm'] > STAND['fromTheSeatPx'][k][b]['oursNearerOver3mm'] for k in ('26.3', '13.3') for b in BK): red.append('bar 6 (counted lines)')
    ln = r['theLinePxOver1mmEitherWay']; over = ['%s %s' % (k, b) for k in ('26.3', '13.3') for b in BK if ln[k][b] > LINE[k][b]]
    r['barsRedByTheCount'] = red; r['theLineCellsOverStanding'] = over; r['theLineMinusStanding'] = {k: {b: ln[k][b] - LINE[k][b] for b in BK} for k in ('26.3', '13.3')}; r['noBarRedByTheCount'] = not red; return r
def say(nm, r):
    fc = r['fromTheFrontCells']; st = r['fromTheSeatPx']; ln = r['theLinePxOver1mmEitherWay']
    print('SUMMARY %s | line 26.3 L,R; 13.3 L,R: %d, %d; %d, %d | minus standing %+d, %+d; %+d, %+d | bar 3 %d, %d | bar 2 %d, %d | bar 6 his nearer over 3 at 26.3 %d, %d; at 13.3 %d, %d; ours nearer over 3 at 26.3 %d, %d; at 13.3 %d, %d | greatest %.4f (unrounded %.9f) | bars red %s' % (
        nm, ln['26.3'][BK[0]], ln['26.3'][BK[1]], ln['13.3'][BK[0]], ln['13.3'][BK[1]], *[ln[k][b] - LINE[k][b] for k in ('26.3', '13.3') for b in BK], fc[BK[0]]['hisBeforeOursOver3mm'], fc[BK[1]]['hisBeforeOursOver3mm'], fc[BK[0]]['oursBeforeHisOver3mm'], fc[BK[1]]['oursBeforeHisOver3mm'],
        st['26.3'][BK[0]]['hisNearerOver3mm'], st['26.3'][BK[1]]['hisNearerOver3mm'], st['13.3'][BK[0]]['hisNearerOver3mm'], st['13.3'][BK[1]]['hisNearerOver3mm'], st['26.3'][BK[0]]['oursNearerOver3mm'], st['26.3'][BK[1]]['oursNearerOver3mm'], st['13.3'][BK[0]]['oursNearerOver3mm'], st['13.3'][BK[1]]['oursNearerOver3mm'], r['greatestMoveMm'], r['greatestMoveMmUnrounded'], r['barsRedByTheCount']), flush=True)
res = {}; res['standing'] = dict(STAND, barsRedByTheCount=['standing: laid beside no bar'], noBarRedByTheCount=False); say('standing', res['standing']); res['base'] = beside(count({})); res['base']['rounds'] = RN; res['base']['cornersStillNamedAtItsEnd'] = LN; say('base %s' % a.base, res['base'])
print('places moved by the base: %d (rows %d); his left %d, his right %d' % (len(PLACES), int((MVB > 0).sum()), sum(p['brow'] == 'browHisLeft' for p in PLACES), sum(p['brow'] == 'browHisRight' for p in PLACES)), flush=True)
for F in [float(v) for v in a.each.split(',') if v]:
    for p in PLACES:
        nm = 'place %d at %s' % (p['place'], F); res[nm] = beside(count({str(p['place']): F})); say(nm, res[nm])
for spec in a.rule:
    nm, body = spec.split('=', 1); fac = {}
    for part in body.split(','):
        k_, v_ = part.split(':'); assert k_ == 'rest' or int(k_) in NAME, 'no moved place is named %s' % k_; fac[k_] = float(v_)
    res[nm] = beside(count(fac)); say(nm, res[nm])
print('rules with no bar red by the count, each with its bar 3 cells (his left, his right):', [(k, r['fromTheFrontCells'][BK[0]]['hisBeforeOursOver3mm'], r['fromTheFrontCells'][BK[1]]['hisBeforeOursOver3mm']) for k, r in res.items() if k != 'standing' and r['noBarRedByTheCount']])
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/film_brow_a_factor_for_each_moved_place_against_b4s_counted_bars.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, records=[dict(file=os.path.basename(r), sha256=sha(r)) for r in a.record], statesInOrder=list(ADD.keys()), base=a.base, capMm=a.cap,
                   theBarsReadHere=dict(bar3NotMoreThan=BAR3, bar6HisNearerOver3mmFewerThanStandingAt26p3And13p3={k: {b: STAND['fromTheSeatPx'][k][b]['hisNearerOver3mm'] for b in BK} for k in ('26.3', '13.3')}, bar6OursNearerOver3mmNotMoreThanStanding={k: {b: STAND['fromTheSeatPx'][k][b]['oursNearerOver3mm'] for b in BK} for k in ('26.3', '13.3')}, bar4GreatestMoveUnroundedNotOverMm=a.bar4, notReadHere=['bar 5', 'bar 7', 'bar 6 px over 8']), pxOver1mmEitherWayAsStandingCounts_inNoVerdict=LINE, placesMovedByTheBase=PLACES, rules=res), open(a.out, 'w'), indent=1)
