#!/usr/bin/env python3
"""ear_move_arithmetic_held_to_a_named_move_on_a_tier.py: ear_move_arithmetic_held_on_a_tier.py (not changed: numbers of it are sent) with ONE
thing other: the length a move is shortened to is named by --cap (mm) in place of the 1.50 mm written there (in the words below read --cap for
1.50 mm), and a shortened move that still reads over --cap by the float's last place is multiplied by (1 - 1e-12), so that no move stands over
--cap. Made for rule RHF on the film ears, whose bar 3 is 1.00 mm. Arithmetic alone, IN MEMORY; it writes NO head file; no bar is here.
The words of the tool it is made from:
ear_move_arithmetic_held_on_a_tier.py: a COPY of ear_move_arithmetic_on_a_tier.py (not changed: numbers of it are sent) with
ONE thing other: rule RH in place of rule R. Arithmetic alone, IN MEMORY; it writes NO head file; no bar is here.

RULE RH: rule R (below), and at the end of every round, before the next:
  (a) a point's move longer than 1.50 mm is shortened to 1.50 mm, its direction kept;
  (b) while a triangle of the head draw with a moved corner is turned over (its normal against the standing one) or newly
      against the mean of its points' normals, at rest, at the laugh's peak or at ANY shape of the head draw at 1: the moves
      of its three corners, and of every point that shares a place with one of them, are multiplied by three quarters (a
      place once a pass); after 40 passes such moves are set to 0.
  The rounds end as in R (no seen point of his over 3.00 mm, or 30 rounds) and also when a round does not lower the count of
  his seen points over 3.00 mm at that ear.
RH holds nothing from the seat: the seat's px are read as in the copied tool and said.

What follows is the copied tool's own head, which holds for everything else:
ear_move_arithmetic_on_a_tier.py (B5770 (3), an item of my own list; arithmetic alone; it writes NO head file): Brandon's
file's points of each ear, seen from its side, stand over 3 mm from a head file's triangles in a few places
(his_points_to_a_heads_triangles_laid_close_ears.py). This tool counts IN MEMORY whether a rule worded with its bars in NOT_MET.md
before this tool ran (rule R on the film) brings every one of his seen points within 3 mm, and what that move does to the
triangles and to the seat's read.

    python3 -B ear_move_arithmetic_on_a_tier.py --his HIS.glb --in HEAD.glb --record STILL.record.json [--record ...] [--says TEXT] [--out r.json]

HIS SEEN POINTS and the DISTANCE are those of his_points_to_a_heads_triangles_laid_close_ears.py (its rule; that reader is not
changed): the ears' box |x| >= 95, -75 <= y <= 25, -172 <= z <= -78 (mm, the head's frame; his left x > 0); his points seen from
the side; every triangle of the head file near the box (all draws) laid as places every 0.2 mm or closer; a point's distance is
to the nearest place.
THE RULE (in memory), per ear: rounds, at most 30, until no seen point of his stands over 3.00 mm. In a round each of his seen
points over 2.5 mm pulls the three corners of the triangle that holds its nearest place toward itself, by the place's weights on
the corners; a corner of the head draw inside the ear's box moves by half of the weighted mean of its pulls; a corner outside the
box or of another draw does not move. Points that share a place (to 0.001 mm) move alike (the mean). Nothing else moves; no
shape's move is changed (the shapes ride on the moved rest).
COUNTED, before and after, per ear: his seen points; median, 95th, greatest mm; over 1, 2, 3 mm. Points moved, outside the boxes
(0 by rule), the greatest and mean move. Triangles with a moved corner: turned over (the normal against the standing one), newly
against the mean of their points' normals, of area under 0.000001 mm2: at rest, at the laugh's peak, and at every shape of the
head draw that moves a moved point (at 1); places split.
FROM THE SEAT (each --record, and each again MIRRORED: the head's places set from x to -x before the camera, which is the seat's
camera and aim mirrored through the head's middle plane; pictures 1600 x 900, the rule of
brandons_file_against_a_head_from_the_seat_in_px.py), in the px whose nearest place of his lies in an ear's box (the ear named by
his own place, not by the picture's side): px where his stands nearer by over 1 and 3 mm, px where ours stands nearer by over 1
and 3 mm, before and after.
The moves are counted in float64; a file written in float32 can differ. The tool has no bar of its own and says nothing of how a
head looks. No file is changed, none written but --out.
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out'); ap.add_argument('--cap', type=float, required=True); a = ap.parse_args()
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
        if m['name'] == 'head': head = pp_; I = ii; NRM = G.acc(q['attributes']['NORMAL']); Q = q; names = m.get('extras', {}).get('targetNames', [])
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
mv = np.zeros((cnt, 3)); rounds = {}; before = {}; after = {}
for ear, (_, sgn) in SEEN.items():
    can = inbox(head, sgn); r = 0
    for r in range(31):
        P, d, S, t, w = read_ear(head + mv, ear)
        if r == 0: before[ear] = stat(d)
        n3 = int((d > 3.0).sum())
        if n3 == 0 or r == 30 or (r > 0 and n3 >= last3): break
        last3 = n3
        far = d > 2.5; accv = np.zeros((cnt, 3)); accw = np.zeros(cnt); isHead = t[far] < len(I)
        for c in range(3):
            rows = I[t[far][isHead], c]; ww = w[far][isHead][:, c]; np.add.at(accv, rows, (P[far][isHead] - S[far][isHead]) * ww[:, None]); np.add.at(accw, rows, ww)
        step = np.zeros((cnt, 3)); has = (accw > 0) & can; step[has] = 0.5 * accv[has] / accw[has][:, None]; mv += step
        s_ = np.zeros((place.max() + 1, 3)); c_ = np.zeros(place.max() + 1); np.add.at(s_, place, mv); np.add.at(c_, place, 1.0); anyMoved = np.zeros(place.max() + 1, bool); np.logical_or.at(anyMoved, place, np.abs(mv).sum(axis=1) > 0)
        mv = np.where(anyMoved[place][:, None], (s_ / c_[:, None])[place], mv)
        mv = hold(mv)
    rounds[ear] = r; after[ear] = stat(read_ear(head + mv, ear)[1])
moved = np.linalg.norm(mv, axis=1) > 0; mlen = np.linalg.norm(mv, axis=1); P1 = head + mv; TI = I[moved[I].any(axis=1)]; pn = NRM[TI].mean(axis=1)
states = {'rest': np.zeros((cnt, 3)), "the laugh's peak": sum(SH[k] * v for k, v in LAUGH.items() if k in SH) + np.zeros((cnt, 3))}
for k, D in SH.items():
    if np.abs(D[moved]).max() > 0 if moved.any() else False: states[k] = D
tri = {}
for k, D in states.items():
    n0_ = np.cross(head[TI[:, 1]] + D[TI[:, 1]] - head[TI[:, 0]] - D[TI[:, 0]], head[TI[:, 2]] + D[TI[:, 2]] - head[TI[:, 0]] - D[TI[:, 0]]); n1_ = np.cross(P1[TI[:, 1]] + D[TI[:, 1]] - P1[TI[:, 0]] - D[TI[:, 0]], P1[TI[:, 2]] + D[TI[:, 2]] - P1[TI[:, 0]] - D[TI[:, 0]])
    tri[k] = dict(turnedOver=int(((n0_ * n1_).sum(axis=1) <= 0).sum()), newlyAgainstTheirPointsNormals=int((((n1_ * pn).sum(axis=1) < 0) & ((n0_ * pn).sum(axis=1) >= 0)).sum()), ofArea0=int((np.linalg.norm(n1_, axis=1) / 2 < EPS).sum()), ofArea0Standing=int((np.linalg.norm(n0_, axis=1) / 2 < EPS).sum()))
_, place1 = np.unique(np.round(P1 * 1000).astype(np.int64), axis=0, return_inverse=True); place1 = place1.ravel(); split = int(len(np.unique(np.c_[place, place1], axis=0)) - (place.max() + 1))
d0 = HT.query(head[moved])[0] if moved.any() else np.zeros(1); d1 = HT.query(P1[moved])[0] if moved.any() else np.zeros(1)
mvr = dict(pointsMoved=int(moved.sum()), byEar={e: int((moved & inbox(head, s)).sum()) for e, (_, s) in SEEN.items()}, outsideTheEarsBoxes=int((moved & ~inbox(head, 1) & ~inbox(head, -1)).sum()), greatestMoveMm=round(float(mlen.max()), 3), meanMoveMm=round(float(mlen[moved].mean()), 3) if moved.any() else 0.0, movesOver1Mm=int((mlen > 1).sum()), greatestMoveMmUnrounded=float(mlen.max()), movesOverTheCap=int((mlen > CAP).sum()),
           ourMovedPointsToHisNearestPointMm=dict(greatestBefore=round(float(d0.max()), 2), greatestAfter=round(float(d1.max()), 2), medianBefore=round(float(np.median(d0)), 2), medianAfter=round(float(np.median(d1)), 2)), trianglesWithAMovedCorner=int(len(TI)), placesSplit=split, statesRead=len(states))
print('rounds', rounds); print('held', HELD); print('moves', mvr)
for e in SEEN: print(e, 'before', before[e]); print(e, 'after ', after[e])
print('triangles with a moved corner: states read', len(states), '; turned over in all', sum(v['turnedOver'] for v in tri.values()), '; newly against normals in all', sum(v['newlyAgainstTheirPointsNormals'] for v in tri.values()), 'at rest', tri['rest']['newlyAgainstTheirPointsNormals'], '; of area 0 in all', sum(v['ofArea0'] for v in tri.values()), '(standing', sum(v['ofArea0Standing'] for v in tri.values()), ')')
W, Hh = 1600, 900; seat = {}
MIR = np.array([-1.0, 1.0, 1.0])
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
                nearp = z <= DH[k] + 1e-9; Pn = S[ok][nearp]; PT[k[nearp]] = np.where(inbox(Pn, 1), 1, np.where(inbox(Pn, -1), 2, 0))
    def ours(Ph):
        D = np.full(W * Hh, np.inf)
        for T_ in OTHER + [Ph[I]]:
            for c0 in range(0, len(T_), 1500):
                k, z, ok = px(places(T_[c0:c0 + 1500], 0.25)); np.minimum.at(D, k, z)
        return D
    out = {}
    for nm, Ph in (('before', head), ('after', P1)):
        D = ours(Ph); both = np.isfinite(D) & np.isfinite(DH); dz = np.zeros(W * Hh); dz[both] = D[both] - DH[both]; out[nm] = {}
        for e, i in (('earHisLeft', 1), ('earHisRight', 2)):
            m_ = (PT == i) & both; out[nm][e] = dict(pxHisCovers=int((PT == i).sum()), hisNearerOver1mm=int((m_ & (dz > 1)).sum()), hisNearerOver3mm=int((m_ & (dz > 3)).sum()), oursNearerOver1mm=int((m_ & (dz < -1)).sum()), oursNearerOver3mm=int((m_ & (dz < -3)).sum()))
    key = '%s at %s%s' % (os.path.basename(rec), fov, ' MIRRORED' if mir else ''); seat[key] = out; print('seat', key, json.dumps(out))
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/ear_move_arithmetic_held_to_a_named_move_on_a_tier.py', says=a.says, capMm=a.cap, held=HELD, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, records=[dict(file=os.path.basename(r_), sha256=sha(r_)) for r_ in a.record], heldByRuleRH=HELD, roundsOfTheRuleByEar=rounds, moves=mvr, hisSeenPointsToOurTrianglesBefore=before, hisSeenPointsToOurTrianglesAfter=after, trianglesWithAMovedCornerByState=tri, fromTheSeatPxInTheEarsBoxes=seat), open(a.out, 'w'), indent=1)
