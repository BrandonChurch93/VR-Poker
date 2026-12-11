#!/usr/bin/env python3
"""hairline_five_bars_on_a_written_rough_against_the_standing.py: THE FIVE BARS of 4:12 AM (the rough hairline; none moved) READ ON A FILE.
It reads two rough head files: the standing rough (--in) and a written one (--trial), and Brandon's file (--his). The moves are the places of the
head draw in --trial less those in --in, as the two files hold them (float32, read back). No rule is counted: the bars are read on what the file
holds. The readers (his seen points to our triangles laid close; the triangles with a moved corner in every state; the seat cells from each
--record and from each again MIRRORED) are those of hairline_held_move_held_from_the_seats_by_passes.py, letter for letter (that file's lines 17 to
85, 101 to 139 and 141 to 156, but one more argument, --trial). It also says whether the indices, the normals, the shapes and every other draw's
places are the same in the two files. With --trial the standing rough itself, it reads the bars on the standing rough (the row before any file).
Each bar is said by value: "met" or "red". The tool names no bar of its own and says nothing of how a head looks. No file is changed, none
written but --out.

    python3 -B hairline_five_bars_on_a_written_rough_against_the_standing.py --his HIS.glb --in STANDING.glb --trial WRITTEN.glb --record R.json --record R13.json [--out r.json]
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out'); ap.add_argument('--passes', type=int, default=16); ap.add_argument('--trial', required=True); a = ap.parse_args()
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
before = stat(read_part(head)[0])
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
def cells2(D, DH, PT):
    both = np.isfinite(D) & np.isfinite(DH); dz = np.zeros(W * Hh); dz[both] = D[both] - DH[both]; m_ = (PT == 1) & both
    return dict(pxHisCovers=int((PT == 1).sum()), hisNearerOver1mm=int((m_ & (dz > 1)).sum()), hisNearerOver3mm=int((m_ & (dz > 3)).sum()), oursNearerOver1mm=int((m_ & (dz < -1)).sum()), oursNearerOver3mm=int((m_ & (dz < -3)).sum())), dict(oursNearerOver3mm=m_ & (dz < -3), hisNearerOver3mm=m_ & (dz > 3))
STAND = {}
for key, px, DH, PT in SEATS:
    D0, F0 = ours(px, head, True); c0_, A0 = cells2(D0, DH, PT); STAND[key] = (c0_, A0, F0)
    print('standing seat', key, 'ours nearer over 3 mm', c0_['oursNearerOver3mm'], '; his nearer over 3 mm', c0_['hisNearerOver3mm'], flush=True)
def seat_read(mv_, ids):
    out = {}
    for key, px, DH, PT in SEATS:
        if ids: D1, F1 = ours(px, head + mv_, True)
        else: D1, F1 = ours(px, head + mv_), None
        c1_, A1 = cells2(D1, DH, PT); out[key] = (c1_, A1, F1)
    return out
def reds(now):
    return [(key, cell, now[key][0][cell], STAND[key][0][cell]) for key in now for cell in ('oursNearerOver3mm', 'hisNearerOver3mm') if now[key][0][cell] > STAND[key][0][cell]]
G2 = Glb(a.trial); head2 = None; OTHER2 = []
for n in G2.g['nodes']:
    if 'mesh' not in n: continue
    off2 = np.array(n.get('translation', [0, 0, 0])) * 1000.0; m = G2.g['meshes'][n['mesh']]
    for q in m['primitives']:
        pp_ = G2.acc(q['attributes']['POSITION']) * 1000.0 + off2; ii = G2.acc(q['indices']).astype(np.int64).reshape(-1, 3)
        if m['name'] == 'head': head2 = pp_; I2 = ii; Q2 = q
        else: OTHER2.append(pp_[ii])
assert head2 is not None and head2.shape == head.shape, 'the head draws do not hold the same count of points'
T1 = Q.get('targets', []); T2 = Q2.get('targets', [])
same = dict(indices=bool(np.array_equal(I2, I)), normals=bool(np.array_equal(NRM, G2.acc(Q2['attributes']['NORMAL']))), shapes=bool(len(T1) == len(T2) and all(np.array_equal(G.acc(t1['POSITION']), G2.acc(t2['POSITION'])) for t1, t2 in zip(T1, T2))),
            everyOtherDrawsPlaces=bool(len(OTHER) == len(OTHER2) and all(np.array_equal(x_, y_) for x_, y_ in zip(OTHER, OTHER2))), bytesTheSameCount=len(G.f) == len(G2.f), theJsonPart=G.f[:G.b0] == G2.f[:G2.b0])
assert same['indices'], 'the indices differ: the bars are not read'
mv = head2 - head; mlen = np.linalg.norm(mv, axis=1); print('files: in', sha(a.inp)[:8], 'trial', sha(a.trial)[:8], '; points whose places differ', int((mlen > 0).sum()), '; the same in both', same, flush=True)
d3 = read_part(head + mv)[0]; bar1 = stat(d3); bar23 = tri_read(mv); now = seat_read(mv, False); red = reds(now); fore = {}
for key in now:
    c_ = now[key][0]; c0_ = STAND[key][0]; fore[key] = dict(standing=c0_, trial=c_)
    print('seat', key, 'ours nearer over 3 mm', c_['oursNearerOver3mm'], '(standing', c0_['oursNearerOver3mm'], '); his nearer over 3 mm', c_['hisNearerOver3mm'], '(standing', c0_['hisNearerOver3mm'], ')')
say = lambda ok: 'met' if ok else 'red'
reads = dict(bar1=say(bar1['over3mm'] == 0 and bar1['over2mm'] <= before['over2mm'] and float(d3.max()) <= 3.0),
             bar2=say(bar23['turnedOver'] == 0 and bar23['newlyAgainstTheirPointsNormals'] == 0 and bar23['ofArea0'] == 0 and bar23['placesSplit'] == 0),
             bar3=say(bar23['outsideTheBox'] == 0 and float(mlen.max()) <= 1.5),
             bar4=say(not [r_ for r_ in red if 'MIRRORED' not in r_[0]]), bar5=say(not [r_ for r_ in red if 'MIRRORED' in r_[0]]))
print('bar 1', bar1, '(standing', before, ')'); print('bars 2 and 3', bar23); print('cells over standing', [(k.split(' at ')[1], c[:4], int(n1), int(n0)) for k, c, n1, n0 in red]); print('the five bars by value', reads)
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/hairline_five_bars_on_a_written_rough_against_the_standing.py', says=a.says,
                   checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, trial=dict(path=a.trial, sha256=sha(a.trial)), records=[dict(file=os.path.basename(r_), sha256=sha(r_)) for r_ in a.record],
                   pointsWhosePlacesDiffer=int((mlen > 0).sum()), theSameInBothFiles=same, hisSeenPointsStanding=before, hisSeenPointsToOurTriangles=bar1, greatestMmUnrounded=float(d3.max()), movesAndTriangles=bar23, greatestMoveMmUnrounded=float(mlen.max()),
                   fromTheSeatPxInTheHairlineBox=fore, cellsOverStanding=[dict(seat=k, cell=c, now=int(n1), standing=int(n0)) for k, c, n1, n0 in red], theFiveBarsByValue=reads), open(a.out, 'w'), indent=1)
