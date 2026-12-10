#!/usr/bin/env python3
"""hairline_move_arithmetic_held_on_the_rough.py: RULE QH. As hairline_move_arithmetic_on_the_rough.py (whose words follow), with the holds of the ears' rule RH
(ear_move_arithmetic_held_on_a_tier.py): after each round a point's whole move is shortened to 1.50 mm if longer; then each triangle with a moved corner is
read at rest, at the laugh's peak and at every shape of the head draw (at 1), and if it is turned over or stands newly against the mean of its points'
normals the moves of its corners' places are multiplied by 0.75 (up to 40 passes, then set to 0) until none stands; the rounds also end when a round
leaves no fewer of his seen points over 3 mm than the round before. Words and bars in NOT_MET.md before this tool ran. It writes NO head file.
The words of the tool it is made from:
hairline_move_arithmetic_on_the_rough.py (B5770 (3), the next item of my own list; arithmetic alone; it writes NO head file):
of Brandon's file's seen points in the hairline box 29 stand over 3 mm from the rough's triangles laid close (greatest 3.44 mm;
his_points_to_a_heads_triangles_laid_close.py). This tool counts IN MEMORY whether rule Q, worded with its bars in NOT_MET.md
before this tool ran, brings every one of them within 3 mm, and what the move does to the triangles and to the seat's read.

    python3 -B hairline_move_arithmetic_on_the_rough.py --his HIS.glb --in ROUGH.glb --record STILL.record.json [--record ...] [--says TEXT] [--out r.json]

HIS SEEN POINTS and the DISTANCE are those of his_points_to_a_heads_triangles_laid_close.py (its rule; that reader is not
changed): the hairline box |x| <= 100, 70 <= y <= 130, z >= -60 (mm, the head's frame; x to his left, y up, z to the front); his
triangles laid on a grid of 0.5 mm in x and y, the frontmost z of each cell kept; a point of his is seen if it stands within
0.75 mm of it; every triangle of the head file whose middle lies within 20 mm of the box in x and y (all draws) laid as places
every 0.2 mm or closer; a point's distance is to the nearest place.
RULE Q (in memory): rounds, at most 30, until no seen point of his stands over 3.00 mm. In a round each of his seen points over
2.5 mm pulls the three corners of the triangle that holds its nearest place toward itself, by the place's weights on the corners;
a corner of the head draw inside the box moves by half of the weighted mean of its pulls; a corner outside the box or of another
draw does not move. Points that share a place (to 0.001 mm) move alike (the mean). Nothing else moves; no shape's move is changed
(the shapes ride on the moved rest).
COUNTED, before and after: his seen points; median, 95th, greatest mm; over 1, 2, 3 mm. Points moved, outside the box (0 by
rule), the greatest and mean move. Triangles with a moved corner: turned over (the normal against the standing one), newly against
the mean of their points' normals, of area under 0.000001 mm2: at rest, at the laugh's peak, and at every shape of the head draw
that moves a moved point (at 1); places split.
FROM THE SEAT (each --record, and each again MIRRORED: the head's places set from x to -x before the camera, which is the seat's
camera and aim mirrored through the head's middle plane; pictures 1600 x 900, the rule of
brandons_file_against_a_head_from_the_seat_in_px.py), in the px whose nearest place of his lies in the hairline box: px where his
stands nearer by over 1 and 3 mm, px where ours stands nearer by over 1 and 3 mm, before and after.
The moves are counted in float64; a file written in float32 can differ. The tool has no bar of its own and says nothing of how a
head looks. No file is changed, none written but --out.
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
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
mv = np.zeros((cnt, 3)); can = inbox(head); r = 0
for r in range(31):
    d, S, t, w = read_part(head + mv)
    if r == 0: before = stat(d)
    n3 = int((d > 3.0).sum())
    if n3 == 0 or r == 30 or (r > 0 and n3 >= last3): break
    last3 = n3
    far = d > 2.5; accv = np.zeros((cnt, 3)); accw = np.zeros(cnt); isHead = t[far] < len(I)
    for c in range(3):
        rows = I[t[far][isHead], c]; ww = w[far][isHead][:, c]; np.add.at(accv, rows, (SEENP[far][isHead] - S[far][isHead]) * ww[:, None]); np.add.at(accw, rows, ww)
    step = np.zeros((cnt, 3)); has = (accw > 0) & can; step[has] = 0.5 * accv[has] / accw[has][:, None]; mv += step
    s_ = np.zeros((place.max() + 1, 3)); c_ = np.zeros(place.max() + 1); np.add.at(s_, place, mv); np.add.at(c_, place, 1.0); anyMoved = np.zeros(place.max() + 1, bool); np.logical_or.at(anyMoved, place, np.abs(mv).sum(axis=1) > 0)
    mv = np.where(anyMoved[place][:, None], (s_ / c_[:, None])[place], mv)
    mv = hold(mv)
rounds = r; after = stat(d); del S, t, w
moved = np.linalg.norm(mv, axis=1) > 0; mlen = np.linalg.norm(mv, axis=1); P1 = head + mv; TI = I[moved[I].any(axis=1)]; pn = NRM[TI].mean(axis=1)
states = {'rest': np.zeros((cnt, 3)), "the laugh's peak": sum(SH[k] * v for k, v in LAUGH.items() if k in SH) + np.zeros((cnt, 3))}
for k, D in SH.items():
    if moved.any() and np.abs(D[moved]).max() > 0: states[k] = D
tri = {}
for k, D in states.items():
    n0_ = np.cross(head[TI[:, 1]] + D[TI[:, 1]] - head[TI[:, 0]] - D[TI[:, 0]], head[TI[:, 2]] + D[TI[:, 2]] - head[TI[:, 0]] - D[TI[:, 0]]); n1_ = np.cross(P1[TI[:, 1]] + D[TI[:, 1]] - P1[TI[:, 0]] - D[TI[:, 0]], P1[TI[:, 2]] + D[TI[:, 2]] - P1[TI[:, 0]] - D[TI[:, 0]])
    tri[k] = dict(turnedOver=int(((n0_ * n1_).sum(axis=1) <= 0).sum()), newlyAgainstTheirPointsNormals=int((((n1_ * pn).sum(axis=1) < 0) & ((n0_ * pn).sum(axis=1) >= 0)).sum()), ofArea0=int((np.linalg.norm(n1_, axis=1) / 2 < EPS).sum()), ofArea0Standing=int((np.linalg.norm(n0_, axis=1) / 2 < EPS).sum()))
_, place1 = np.unique(np.round(P1 * 1000).astype(np.int64), axis=0, return_inverse=True); place1 = place1.ravel(); split = int(len(np.unique(np.c_[place, place1], axis=0)) - (place.max() + 1))
mvr = dict(pointsMoved=int(moved.sum()), outsideTheBox=int((moved & ~inbox(head)).sum()), greatestMoveMm=round(float(mlen.max()), 3), meanMoveMm=round(float(mlen[moved].mean()), 3) if moved.any() else 0.0, movesOver1Mm=int((mlen > 1).sum()), movesOver1p5Mm=int((mlen > 1.5).sum()), trianglesWithAMovedCorner=int(len(TI)), placesSplit=split, statesRead=len(states))
tot = lambda key: sum(v[key] for v in tri.values())
print('rounds', rounds); print('held', HELD); print('moves', mvr); print('before', before); print('after ', after)
print('triangles with a moved corner: states read', len(states), '; turned over in all', tot('turnedOver'), '; newly against normals in all', tot('newlyAgainstTheirPointsNormals'), '; of area 0 in all', tot('ofArea0'), '(standing', tot('ofArea0Standing'), ')')
W, Hh = 1600, 900; seat = {}
for rec, mir in [(r_, False) for r_ in a.record] + [(r_, True) for r_ in a.record]:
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
    def ours(Ph):
        D = np.full(W * Hh, np.inf)
        for T_ in OTHER + [Ph[I]]:
            for c0 in range(0, len(T_), 1500):
                k, z, ok = px(places(T_[c0:c0 + 1500], 0.25)); np.minimum.at(D, k, z)
        return D
    out = {}
    for nm, Ph in (('before', head), ('after', P1)):
        D = ours(Ph); both = np.isfinite(D) & np.isfinite(DH); dz = np.zeros(W * Hh); dz[both] = D[both] - DH[both]; m_ = (PT == 1) & both
        out[nm] = dict(pxHisCovers=int((PT == 1).sum()), hisNearerOver1mm=int((m_ & (dz > 1)).sum()), hisNearerOver3mm=int((m_ & (dz > 3)).sum()), oursNearerOver1mm=int((m_ & (dz < -1)).sum()), oursNearerOver3mm=int((m_ & (dz < -3)).sum()))
    key = '%s at %s%s' % (os.path.basename(rec), fov, ' MIRRORED' if mir else ''); seat[key] = out; print('seat', key, json.dumps(out))
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/hairline_move_arithmetic_held_on_the_rough.py', says=a.says, heldByRuleQH=HELD, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, records=[dict(file=os.path.basename(r_), sha256=sha(r_)) for r_ in a.record], roundsOfRuleQ=rounds, moves=mvr, hisSeenPointsToOurTrianglesBefore=before, hisSeenPointsToOurTrianglesAfter=after, trianglesWithAMovedCornerByState=tri, fromTheSeatPxInTheHairlineBox=seat), open(a.out, 'w'), indent=1)
