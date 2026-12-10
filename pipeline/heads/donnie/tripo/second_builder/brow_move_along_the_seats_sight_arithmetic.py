#!/usr/bin/env python3
"""brow_move_along_the_seats_sight_arithmetic.py (B5792 (3), a count in memory alone; it writes NO head file): whether a move of a
head file's brow points ALONG THE SEAT'S SIGHT can meet the bars as they stand and one bar more on a view the move is not led by.
The words and the bars were pushed before this file (NOT_MET.md, 4:01 AM MT, Dec 10).

    python3 -B brow_move_along_the_seats_sight_arithmetic.py --his HIS.glb --in HEAD.glb --lead STILL13.record.json --cap MM
        --record STILL.record.json [--record ...] [--says TEXT] [--out r.json]

THE SEAT: each record gives camera.placeM, camera.aimM, camera.fovDeg and eyeballsInTheRoom.eyeball_L.hangsOnWorld; pictures
1600 x 900; depth pictures of his file and of the head file laid as places every 0.25 mm or closer, the nearest in each px kept
(the rule of brandons_file_against_a_head_from_the_seat_in_px.py). THE SIGHT of a point: the straight line from it to the
camera of --lead. THE GAP of a point: how far Brandon's file stands nearer to that camera than the point, along the sight, in
the px of --lead's picture the point falls in.
RULES counted (all in memory):
  standing  no move.
  S  the leaders: points of the head draw in the brows' boxes (12 <= |x| <= 70, 12 <= y <= 34) that --lead's seat sees at rest
     (no farther than 0.75 mm behind our front in their px) with a gap over 1.0 mm; a leader moves toward the camera along its
     sight by three quarters of its gap. Their neighbours inside the boxes move along their own sight by the lesser of the mean
     of their leading neighbours' moves and three quarters of their own gap (0 where his file does not stand before them). No
     move is over --cap mm. A triangle with a moved corner that is turned over, or newly against its points' normals, in any of
     seven states (rest, the five brow shapes at 1, the laugh's peak) has its corners' moves set to the least of the three;
     points that share a place take the least move among them.
  T  S, and then, while a cell from the front in a brow's box shows our surface before his by over 3 mm: the moved triangles
     that make our front in such a cell have their corners' moves multiplied by three quarters (a point once a round); places
     and turned triangles held as in S; at most 40 rounds.
PER RULE: points moved, outside the boxes, the greatest and the mean move; of the triangles with a moved corner in each of the
seven states: turned over, against their points' normals before and after, of area under 0.000001 mm2; places split; from the
front (cells of 0.5 mm in each brow's box): his before ours over 1 and 3 mm, ours before his over 1 and 3 mm; from each
--record's seat and from THE SAME SEAT MIRRORED through the head's middle plane (x to -x in the head's frame; the one bar
more), per brow (a px is of a brow if his nearest place in it lies in that brow's box, z >= -30): px where his stands nearer by
over 1 and 3 mm, px where ours stands nearer by over 1 and 3 mm.
The moves are counted in float64; a file written in float32 can differ by a px. The tool holds no bar. No file is changed, none
written but --out.
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', required=True); ap.add_argument('--lead', required=True); ap.add_argument('--cap', type=float, required=True); ap.add_argument('--out'); ap.add_argument('--says', default=''); a = ap.parse_args()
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
inbx = box['browHisLeft'] | box['browHisRight']; pnAll = NRM[I].mean(axis=1); W, Hh = 1600, 900; EPS = 1e-6; MIR = np.array([-1.0, 1.0, 1.0])
class Seat:
    def __init__(s, rec, mirrored=False):
        R = json.load(open(rec)); s.rec = rec; s.mir = mirrored; s.fov = R['camera']['fovDeg']; s.f = (Hh / 2) / math.tan(math.radians(s.fov) / 2); s.C = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000
        s.fw = (A_ - s.C) / np.linalg.norm(A_ - s.C); s.rt = np.cross(s.fw, [0, 1, 0]); s.rt /= np.linalg.norm(s.rt); s.up = np.cross(s.rt, s.fw); M = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; s.Rm = M[:3, :3]; s.tm = M[:3, 3] * 1000
        assert abs(np.linalg.det(s.Rm) - 1) < 1e-6; s.camHead = (s.C - s.tm) @ s.Rm
        HIs = HI[H[HI][:, :, 1].mean(axis=1) >= -175.0]; D = np.full(W * Hh, np.inf); Pt = np.zeros(W * Hh, np.int8)
        for pas in (0, 1):
            for c0 in range(0, len(HIs), 30000):
                S = places(H[HIs[c0:c0 + 30000]]); k, z, ok = s.px(S)
                if pas == 0: np.minimum.at(D, k, z[ok])
                else:
                    near = z[ok] <= D[k] + 1e-9; P = S[ok][near]; o = np.zeros(len(P), np.int8); o[(P[:, 0] <= -12) & (P[:, 0] >= -70) & (P[:, 1] >= 12) & (P[:, 1] <= 34) & (P[:, 2] >= -30)] = 2; o[(P[:, 0] >= 12) & (P[:, 0] <= 70) & (P[:, 1] >= 12) & (P[:, 1] <= 34) & (P[:, 2] >= -30)] = 1; Pt[k[near]] = o
        s.DH = D; s.PT = Pt; F = np.full(W * Hh, np.inf)
        for T_ in OTHER + [head[I[TF]]]:
            for c0 in range(0, len(T_), 1500):
                k, z, ok = s.px(places(T_[c0:c0 + 1500])); np.minimum.at(F, k, z[ok])
        s.DF = F
    def world(s, S): return (S * MIR if s.mir else S) @ s.Rm.T + s.tm - s.C
    def px(s, S):
        Wd = s.world(S); z = Wd @ s.fw; u = W / 2 + s.f * (Wd @ s.rt) / z; v = Hh / 2 - s.f * (Wd @ s.up) / z; iu = np.floor(u).astype(np.int64); iv = np.floor(v).astype(np.int64); ok = (iu >= 0) & (iu < W) & (iv >= 0) & (iv < Hh) & (z > 0); return iv[ok] * W + iu[ok], z, ok
    def ours(s, P1):
        D = s.DF.copy(); T_ = P1[I[TM]]
        for c0 in range(0, len(T_), 1500):
            k, z, ok = s.px(places(T_[c0:c0 + 1500])); np.minimum.at(D, k, z[ok])
        return D
    def read(s, P1):
        D = s.ours(P1); both = np.isfinite(D) & np.isfinite(s.DH); dz = np.zeros(W * Hh); dz[both] = D[both] - s.DH[both]; out = {}
        for nm, i in (('browHisLeft', 1), ('browHisRight', 2)):
            m = (s.PT == i) & both; out[nm] = dict(hisNearerOver1mm=int((m & (dz > 1)).sum()), hisNearerOver3mm=int((m & (dz > 3)).sum()), oursNearerOver1mm=int((m & (dz < -1)).sum()), oursNearerOver3mm=int((m & (dz < -3)).sum()))
        return out
# the sight and the gap of every point of the head draw, by --lead's seat (not mirrored)
R_ = json.load(open(a.lead)); Cw = np.array(R_['camera']['placeM'], float) * 1000; Aw = np.array(R_['camera']['aimM'], float) * 1000; fwL = (Aw - Cw) / np.linalg.norm(Aw - Cw); rtL = np.cross(fwL, [0, 1, 0]); rtL /= np.linalg.norm(rtL); upL = np.cross(rtL, fwL); ML = np.array(R_['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; RmL = ML[:3, :3]; tmL = ML[:3, 3] * 1000; fL = (Hh / 2) / math.tan(math.radians(R_['camera']['fovDeg']) / 2)
camHead = (Cw - tmL) @ RmL; U = camHead - head; U /= np.linalg.norm(U, axis=1)[:, None]
def pxL(S):
    Wd = S @ RmL.T + tmL - Cw; z = Wd @ fwL; u = W / 2 + fL * (Wd @ rtL) / z; v = Hh / 2 - fL * (Wd @ upL) / z; iu = np.floor(u).astype(np.int64); iv = np.floor(v).astype(np.int64); ok = (iu >= 0) & (iu < W) & (iv >= 0) & (iv < Hh) & (z > 0); return np.where(ok, iv * W + iu, 0), z, ok, (Wd @ fwL) / np.linalg.norm(Wd, axis=1)
DHL = np.full(W * Hh, np.inf); HIs_ = HI[H[HI][:, :, 1].mean(axis=1) >= -175.0]
for c0 in range(0, len(HIs_), 30000):
    k, z, ok, _ = pxL(places(H[HIs_[c0:c0 + 30000]])); np.minimum.at(DHL, k[ok], z[ok])
DOL = np.full(W * Hh, np.inf)
for T_ in T:
    for c0 in range(0, len(T_), 1500):
        k, z, ok, _ = pxL(places(T_[c0:c0 + 1500])); np.minimum.at(DOL, k[ok], z[ok])
kP, zP, okP, cosP = pxL(head); seenS = okP & (zP <= DOL[kP] + 0.75); hisThere = okP & np.isfinite(DHL[kP]); sgap = np.where(hisThere, (zP - np.where(hisThere, DHL[kP], 0.0)) / cosP, -1e9); sg0 = np.maximum(sgap, 0.0)
def moved_to(mv): return head + mv[:, None] * U
def bad_now(mv):
    P1 = moved_to(mv); bad = np.zeros(len(I), bool); touched = (mv[I] > 0).any(axis=1)
    for st in ADD.values():
        n0_ = np.cross(head[I[:, 1]] + st[I[:, 1]] - head[I[:, 0]] - st[I[:, 0]], head[I[:, 2]] + st[I[:, 2]] - head[I[:, 0]] - st[I[:, 0]]); n1_ = np.cross(P1[I[:, 1]] + st[I[:, 1]] - P1[I[:, 0]] - st[I[:, 0]], P1[I[:, 2]] + st[I[:, 2]] - P1[I[:, 0]] - st[I[:, 0]])
        bad |= (n0_ * n1_).sum(axis=1) <= 0; bad |= ((n1_ * pnAll).sum(axis=1) < 0) & ((n0_ * pnAll).sum(axis=1) >= 0)
    return bad & touched
def held(mv):
    for _ in range(80):
        m_ = np.full(place.max() + 1, 1e9); np.minimum.at(m_, place, mv); mv = m_[place]; bad = bad_now(mv)
        if not bad.any(): return mv
        for t in I[bad]: mv[t] = mv[t].min()
    raise SystemExit('a triangle is still turned after 80 rounds')
def rule_s():
    SC = 0.75; lead = inbx & seenS & (sgap > 1.0); mv = np.zeros(cnt); mv[lead] = sgap[lead] * SC; nb, mean = spread(mv, True); nb &= inbx; mv[nb] = np.minimum(mean[nb], sg0[nb] * SC); mv = np.minimum(mv, a.cap); return held(mv), int(lead.sum()), int((nb & (mv > 0)).sum())
MVS, nLead, nNb = rule_s(); EVER = MVS > 0; TM = np.where(EVER[I].any(axis=1))[0]; TF = np.where(~EVER[I].any(axis=1))[0]; topFixed = np.maximum(topOther, grid(places(head[I[TF]])))
xs = X0 + (np.arange(GW) + 0.5) * CELL; ys = Y0 + (np.arange(GH) + 0.5) * CELL; XX, YY = np.meshgrid(xs, ys, indexing='ij'); CB = {k: ((XX * sgn >= 12) & (XX * sgn <= 70) & (YY >= 12) & (YY <= 34)).ravel() for k, sgn in (('browHisLeft', 1), ('browHisRight', -1))}
def front(mv, want_tris=False):
    T_ = moved_to(mv)[I[TM]]; e = np.max([np.linalg.norm(T_[:, i] - T_[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); kk = np.clip(np.ceil(e / 0.25), 1, 200).astype(int); S = [T_.reshape(-1, 3)]; ids = [np.repeat(np.arange(len(TM)), 3)]
    for q in np.unique(kk):
        if q == 1: continue
        ij = np.array([(i, j) for i in range(q + 1) for j in range(q + 1 - i)]) / q; w = np.c_[ij, 1 - ij.sum(1)]; sel = np.where(kk == q)[0]; S.append(np.einsum('sc,tcx->tsx', w, T_[sel]).reshape(-1, 3)); ids.append(np.repeat(sel, len(w)))
    S = np.vstack(S); ids = np.concatenate(ids); cx = np.floor((S[:, 0] - X0) / CELL).astype(np.int64); cy = np.floor((S[:, 1] - Y0) / CELL).astype(np.int64); ok = (cx >= 0) & (cx < GW) & (cy >= 0) & (cy < GH); cell = cx[ok] * GH + cy[ok]; top = topFixed.copy(); np.maximum.at(top, cell, S[ok, 2])
    both = (topHis > -1e8) & (top > -1e8); cg = np.where(both, topHis - top, 0.0); out = {k: dict(hisBeforeOursOver1mm=int((m & both & (cg > 1)).sum()), hisBeforeOursOver3mm=int((m & both & (cg > 3)).sum()), oursBeforeHisOver1mm=int((m & both & (cg < -1)).sum()), oursBeforeHisOver3mm=int((m & both & (cg < -3)).sum())) for k, m in CB.items()}
    if not want_tris: return out
    red = (CB['browHisLeft'] | CB['browHisRight']) & both & (cg < -3); fr = red[cell] & (S[ok, 2] >= top[cell] - 1e-6); return out, np.unique(ids[ok][fr])
def rule_t():
    mv = MVS.copy(); rounds = 0
    for _ in range(40):
        tr = front(mv, True)[1]
        if len(tr) == 0: break
        rounds += 1; pts = np.unique(I[TM[tr]]); mv[pts] *= 0.75; mv = held(mv)
    return mv, rounds
def tris(mv):
    P1 = moved_to(mv); TI = I[(mv[I] > 0).any(axis=1)]; pn = NRM[TI].mean(axis=1); out = {}
    for nm, st in ADD.items():
        n0_ = np.cross(head[TI[:, 1]] + st[TI[:, 1]] - head[TI[:, 0]] - st[TI[:, 0]], head[TI[:, 2]] + st[TI[:, 2]] - head[TI[:, 0]] - st[TI[:, 0]]); n1_ = np.cross(P1[TI[:, 1]] + st[TI[:, 1]] - P1[TI[:, 0]] - st[TI[:, 0]], P1[TI[:, 2]] + st[TI[:, 2]] - P1[TI[:, 0]] - st[TI[:, 0]])
        out[nm] = dict(turnedOver=int(((n0_ * n1_).sum(axis=1) <= 0).sum()), againstTheirPointsNormalsBefore=int(((n0_ * pn).sum(axis=1) < 0).sum()), againstTheirPointsNormalsAfter=int(((n1_ * pn).sum(axis=1) < 0).sum()), ofArea0=int((np.linalg.norm(n1_, axis=1) / 2 < EPS).sum()), ofArea0Before=int((np.linalg.norm(n0_, axis=1) / 2 < EPS).sum()))
    _, p1 = np.unique(np.round(P1 * 1000).astype(np.int64), axis=0, return_inverse=True); split = int(len(np.unique(np.c_[place, p1.ravel()], axis=0)) - (place.max() + 1)); return out, int(len(TI)), split
SEATS = [Seat(r) for r in a.record] + [Seat(r, True) for r in a.record]; MVT, RT = rule_t(); res = {}
print('camera of --lead in the head frame mm', np.round(camHead, 1).tolist(), '; leaders', nLead, '; neighbours moved', nNb, '; cap', a.cap)
for nm, mv in (('standing', np.zeros(cnt)), ('S', MVS), ('T', MVT)):
    P1 = moved_to(mv); seat = {('%s at %s%s' % (os.path.basename(s.rec), s.fov, ' MIRRORED' if s.mir else '')): s.read(P1) for s in SEATS}; fc = front(mv); moved = mv > 0; tr, nTI, split = tris(mv)
    res[nm] = dict(pointsMoved=int(moved.sum()), pointsMovedOutsideTheBrowsBoxes=int((moved & ~inbx).sum()), greatestMoveMm=round(float(mv.max()), 3), meanMoveMm=round(float(mv[moved].mean()), 3) if moved.any() else 0.0, trianglesWithAMovedCorner=nTI, placesSplit=split, trianglesByState=tr, fromTheFrontCells=fc, fromTheSeatPx=seat)
    print(nm, 'moved', int(moved.sum()), 'outside', res[nm]['pointsMovedOutsideTheBrowsBoxes'], 'greatest', res[nm]['greatestMoveMm'], 'mean', res[nm]['meanMoveMm'], 'split', split, '; turned', [v['turnedOver'] for v in tr.values()], 'against normals before', [v['againstTheirPointsNormalsBefore'] for v in tr.values()], 'after', [v['againstTheirPointsNormalsAfter'] for v in tr.values()], 'area 0', [v['ofArea0'] for v in tr.values()], 'area 0 before', [v['ofArea0Before'] for v in tr.values()])
    print('   front cells (his before ours over 1, over 3; ours before his over 1, over 3):', ' ; '.join('%s %d, %d; %d, %d' % (k, c['hisBeforeOursOver1mm'], c['hisBeforeOursOver3mm'], c['oursBeforeHisOver1mm'], c['oursBeforeHisOver3mm']) for k, c in fc.items()))
    for sn, sv in seat.items(): print('   seat', sn, '(his nearer over 1, over 3; ours nearer over 1, over 3):', ' ; '.join('%s %d, %d; %d, %d' % (k, c['hisNearerOver1mm'], c['hisNearerOver3mm'], c['oursNearerOver1mm'], c['oursNearerOver3mm']) for k, c in sv.items()))
print('rule T rounds', RT, '; points whose move T made smaller than S', int((MVT < MVS - 1e-12).sum()))
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/brow_move_along_the_seats_sight_arithmetic.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, lead=dict(file=os.path.basename(a.lead), sha256=sha(a.lead), cameraInTheHeadsFrameMm=np.round(camHead, 1).tolist()), capMm=a.cap, records=[dict(file=os.path.basename(r), sha256=sha(r)) for r in a.record],
                   statesInOrder=list(ADD.keys()), leaders=nLead, neighboursMoved=nNb, roundsOfRuleT=RT, pointsWhoseMoveTMadeSmallerThanS=int((MVT < MVS - 1e-12).sum()), rules=res), open(a.out, 'w'), indent=1)
