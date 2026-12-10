#!/usr/bin/env python3
"""trial_b4_film_brow_points_three_quarters_spread_in_the_boxes.py -- ONE scratch trial (b4), film alone; B5770 (3).
WHAT IT DOES: rule H of brow_move_arithmetic_on_the_points.py (d1912ec2d), written into a copy of the film's raw head file.
The film's brow points (the draw "head", seen from the front, inside a brow's box 12 <= |x| <= 70, 12 <= y <= 34 mm of the head's
frame, over 1 mm behind Brandon's front) go forward along z by three quarters of their gap to his front; each neighbour inside a
brow's box by the lesser of the mean move of the moved points it shares a triangle with and three quarters of its own gap; then,
while in any of seven states (rest, each of the five brow shapes at 1, the laugh's peak) a triangle is turned over or stands
against the mean of its points' normals where it did not before, the moves of its three corners are set to the least of the three
(at most 60 rounds; it stops with an error if a triangle is still so after them); points that share a place take the least move
among them. ONLY the z of those POSITION rows is written (float32); no normal, UV, paint, index or shape row; no other draw.
CHECKS it prints and records, counted from the file it wrote (it has no bar of its own; the bars stand in second_builder/NOT_MET.md,
written and pushed before this build): points moved by side and outside the boxes, the greatest move; bytes that differ and where;
points, draws, bytes; whether NORMAL, TEXCOORD_0, COLOR_0, the indices, every shape's rows and the JSON part are byte-same; places
split; and over the triangles of the draw "head" that hold a moved point, per state: turned over (normal after against before, dot
<= 0), of area under 0.000001 mm2 after and before, against the mean of their points' normals after and before; and over EVERY
triangle of the draw, per state, those of area under 0.000001 mm2 after and before (the standing file holds such triangles; the
move's rule looks only at triangles with a moved corner, which gives the same moves as the arithmetic's rule H).
A scratch trial: the file it writes is laid nowhere and named to no one but the lead. It says nothing of how a head looks.
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--out', required=True); ap.add_argument('--record'); ap.add_argument('--says', default=''); a = ap.parse_args()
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
inbx = box['browHisLeft'] | box['browHisRight']; SC = 0.75; mv = np.zeros(cnt); mv[rows] = gap[rows] * SC
nb, mean = spread(mv, True); nb &= inbx; mv[nb] = np.minimum(mean[nb], g0[nb] * SC); mv = twin_same(mv); pnAll = NRM[I].mean(axis=1); rounds = 0
def bad_now(P1):
    bad = np.zeros(len(I), bool); touched = (mv[I] > 0).any(axis=1)  # a triangle with no moved corner is as it was (the file holds triangles of area 0 that no move touches)
    for st in ADD.values():
        n0_ = np.cross(head[I[:, 1]] + st[I[:, 1]] - head[I[:, 0]] - st[I[:, 0]], head[I[:, 2]] + st[I[:, 2]] - head[I[:, 0]] - st[I[:, 0]]); n1_ = np.cross(P1[I[:, 1]] + st[I[:, 1]] - P1[I[:, 0]] - st[I[:, 0]], P1[I[:, 2]] + st[I[:, 2]] - P1[I[:, 0]] - st[I[:, 0]])
        bad |= (n0_ * n1_).sum(axis=1) <= 0; bad |= ((n1_ * pnAll).sum(axis=1) < 0) & ((n0_ * pnAll).sum(axis=1) >= 0)
    return bad & touched
for _ in range(60):
    P1 = head.copy(); P1[:, 2] += mv; bad = bad_now(P1)
    if not bad.any(): break
    rounds += 1
    for t in I[bad]: mv[t] = mv[t].min()
    m_ = np.full(place.max() + 1, 1e9); np.minimum.at(m_, place, mv); mv = m_[place]
P1 = head.copy(); P1[:, 2] += mv; assert not bad_now(P1).any(), 'a triangle is still turned after 60 rounds: nothing written'
rowsM = np.where(mv > 0)[0]; o, st, dt, sz, nc, cnt2 = G.where(prim['attributes']['POSITION']); assert cnt2 == cnt and dt == 'f4' and nc == 3 and (not st or st == 12), 'POSITION rows are not plain float32 x y z'
out = bytearray(G.f); P32 = np.frombuffer(G.f, dtype='<f4', count=cnt * 3, offset=o).reshape(cnt, 3).copy(); new = P32.copy(); new[rowsM, 2] = ((head[rowsM, 2] + mv[rowsM]) / 1000.0).astype(np.float32)
A = G.g['accessors'][prim['attributes']['POSITION']]; assert np.allclose(new.min(axis=0), A['min'], atol=1e-9) and np.allclose(new.max(axis=0), A['max'], atol=1e-9), 'the accessor min or max would change'
out[o:o + cnt * 12] = new.astype('<f4').tobytes(); out = bytes(out); assert len(out) == len(G.f)
d = np.frombuffer(out, 'u1') != np.frombuffer(G.f, 'u1'); dw = np.where(d)[0]; assert len(dw) == 0 or (dw.min() >= o and dw.max() < o + cnt * 12), 'a byte outside the POSITION rows differs'
rowsFromBytes = np.unique((dw - o) // 12); zOnly = bool(np.all((dw - o) % 12 >= 8)); outside = int((~inbx[rowsFromBytes]).sum())
open(a.out, 'wb').write(out); N = Glb(a.out); same = {}
for k in ('NORMAL', 'TEXCOORD_0', 'COLOR_0'): same[k] = bool(np.array_equal(G.acc(prim['attributes'][k]), N.acc(prim['attributes'][k])))
same['indices'] = bool(np.array_equal(G.acc(prim['indices']), N.acc(prim['indices']))); same['everyShapesRows'] = all(np.array_equal(G.acc(t['POSITION']), N.acc(t['POSITION'])) for t in prim['targets']); same['theJsonPart'] = G.f[:G.b0] == out[:G.b0]
same['everyByteOutsideTheHeadsPositionRows'] = bool(G.f[:o] == out[:o] and G.f[o + cnt * 12:] == out[o + cnt * 12:])
h1 = N.acc(prim['attributes']['POSITION']) * 1000.0; tri = {}; ch = np.zeros(cnt, bool); ch[rowsFromBytes] = True; TI = I[ch[I].any(axis=1)]; pn = NRM[TI].mean(axis=1)
def nrm(P, J=None): J = TI if J is None else J; return np.cross(P[J[:, 1]] - P[J[:, 0]], P[J[:, 2]] - P[J[:, 0]])
for stn, add in ADD.items():
    n0_ = nrm(head + add); n1_ = nrm(h1 + add); l0 = np.linalg.norm(n0_, axis=1); l1 = np.linalg.norm(n1_, axis=1)
    a0b = int((np.linalg.norm(nrm(head + add, I), axis=1) / 2 < 1e-6).sum()); a0a = int((np.linalg.norm(nrm(h1 + add, I), axis=1) / 2 < 1e-6).sum())
    tri[stn] = dict(trianglesHoldingAMovedPoint=int(len(TI)), ofAllTheDrawsTrianglesOfArea0After=a0a, ofAllTheDrawsTrianglesOfArea0Before=a0b, turnedOver=int(((n0_ * n1_).sum(axis=1) <= 0).sum()), ofArea0After=int((l1 / 2 < 1e-6).sum()), ofArea0Before=int((l0 / 2 < 1e-6).sum()), againstTheirPointsNormalsAfter=int(((n1_ * pn).sum(axis=1) < 0).sum()), againstTheirPointsNormalsBefore=int(((n0_ * pn).sum(axis=1) < 0).sum()))
_, p1 = np.unique(np.round(h1 * 1000).astype(np.int64), axis=0, return_inverse=True); p1 = p1.ravel(); split = len(set(zip(place[rowsFromBytes].tolist(), p1[rowsFromBytes].tolist()))) - len(set(place[rowsFromBytes].tolist()))
mm = (new[rowsFromBytes, 2].astype(np.float64) - P32[rowsFromBytes, 2].astype(np.float64)) * 1000.0
rec = dict(tool='pipeline/heads/donnie/tripo/second_builder/trial_b4_film_brow_points_three_quarters_spread_in_the_boxes.py', says=a.says, his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp), bytes=len(G.f))}, out=dict(path=a.out, sha256=sha(a.out), bytes=len(out)),
           roundsOfHoldingATriangleToItsLeastMove=rounds, pointsWhoseBytesDiffer=int(len(rowsFromBytes)), ofThemInHisLeftBrowsBox=int(box['browHisLeft'][rowsFromBytes].sum()), ofThemInHisRightBrowsBox=int(box['browHisRight'][rowsFromBytes].sum()), pointsMovedOutsideTheBrowsBoxes=outside, onlyZBytesDiffer=zOnly, bytesThatDiffer=int(len(dw)),
           moveMm=dict(least=round(float(mm.min()), 3), greatest=round(float(mm.max()), 3), mean=round(float(mm.mean()), 3)), points=sum(G.g['accessors'][q['attributes']['POSITION']]['count'] for m in G.g['meshes'] for q in m['primitives']), draws=sum(len(m['primitives']) for m in G.g['meshes']), byteSame=same, placesSplitByTheMove=int(split),
           statesInOrder=list(ADD.keys()), triangles=tri, rows=[dict(row=int(r), atMm=[round(float(v), 2) for v in head[r]], movedMm=round(float(h1[r, 2] - head[r, 2]), 3)) for r in rowsFromBytes])
print('points whose bytes differ', len(rowsFromBytes), 'left box', rec['ofThemInHisLeftBrowsBox'], 'right box', rec['ofThemInHisRightBrowsBox'], 'outside', outside, '; z alone', zOnly, '; move mm', rec['moveMm'], '; rounds', rounds)
print('bytes', len(G.f), '->', len(out), '; points', rec['points'], 'draws', rec['draws'], '; byte-same', same, '; places split', split)
print('triangles holding a moved point', len(TI), '; of all the draw of area 0 after', [v['ofAllTheDrawsTrianglesOfArea0After'] for v in tri.values()], 'before', [v['ofAllTheDrawsTrianglesOfArea0Before'] for v in tri.values()])
print('turned', [v['turnedOver'] for v in tri.values()], 'area 0 after', [v['ofArea0After'] for v in tri.values()], 'before', [v['ofArea0Before'] for v in tri.values()], 'against normals after', [v['againstTheirPointsNormalsAfter'] for v in tri.values()], 'before', [v['againstTheirPointsNormalsBefore'] for v in tri.values()])
print('states in order:', list(ADD.keys())); print('in', rec['in']['sha256'][:8], 'out', rec['out']['sha256'][:8])
if a.record:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    rec['checkout'] = dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])); json.dump(rec, open(a.record, 'w'), indent=1)
