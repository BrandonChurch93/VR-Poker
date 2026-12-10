#!/usr/bin/env python3
"""trial_b3_film_brow_points_onto_brandons_front.py (B5763: ONE scratch build of the brow trial b3, film alone): each point of the
film's draw "head" that is seen from the front, lies in a brow's box and stands BEHIND Brandon's file's frontmost surface at its own
x and y by over 1 mm is moved along z onto that surface. Nothing else: no point added, no shape, no normal, no UV, no paint, no index.

    python3 -B trial_b3_film_brow_points_onto_brandons_front.py --his HIS.glb --in FILM.glb --out TRIAL.glb [--record r.json] [--says TEXT]

THE POINTS are found by the rule of head_points_behind_brandons_front_by_part.py, unchanged: his triangles in |x| <= 80,
-155 <= y <= 40 laid on a grid of 0.5 mm keeping the frontmost z of each cell; a point of the head file is seen when it lies within
0.75 mm of the frontmost z of the head file's own triangles (all draws) in its cell; gap = his frontmost z in the point's own cell
minus the point's z. Boxes (mm; x to his left, y up): browHisLeft 12 <= x <= 70, 12 <= y <= 34; browHisRight the same at -x.
THE MOVE: z of the point := his frontmost z of its cell (the point goes forward by its gap); x and y stay. Written as float32 into
the same bytes of the draw's POSITION rows; every other byte of the file stays (the tool stops if the accessor's min or max would
change, or if a byte outside those rows differs).
CHECKS it prints and records (it has no bar of its own; the bars stand in second_builder/NOT_MET.md, written before this build):
points moved by side, the greatest and least move in mm; points moved outside the brows' boxes (must be 0 by the rule; counted from
the bytes); bytes of the file, bytes that differ, where; points, draws; whether NORMAL, TEXCOORD_0, COLOR_0, the indices and every
shape's rows are byte-same; places that two or more points share (to 0.001 mm) before and after and such places split by the move;
triangles of the draw "head" that hold a moved point: of them turned over (the triangle's normal after against before, dot <= 0)
or of area 0 (under 0.000001 mm2), and those whose normal points away from the front (its z under 0) after and before, at rest, with each brow shape at 1 (browDownLeft, browDownRight, browInnerUp, browOuterUpLeft,
browOuterUpRight) and at the laugh's peak (jawOpen 0.6, mouthSmileLeft 1, mouthSmileRight 1, cheekSquintLeft 0.75, cheekSquintRight
0.75, mouthLowerDownLeft 1, mouthLowerDownRight 1, mouthUpperUpLeft 0.25, mouthUpperUpRight 0.25, browOuterUpLeft 0.34,
browOuterUpRight 0.38, browInnerUp 0.36); and the least angle in degrees between a moved triangle's normal after and before.
A scratch trial: the file it writes is laid nowhere and named to no one but the lead.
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
G = Glb(a.inp); T = []; head = None
for n in G.g['nodes']:
    if 'mesh' not in n: continue
    off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
    for q in G.g['meshes'][n['mesh']]['primitives']:
        pp = G.acc(q['attributes']['POSITION']) * 1000.0 + off; T.append(pp[G.acc(q['indices']).astype(np.int64).reshape(-1, 3)])
        if G.g['meshes'][n['mesh']]['name'] == 'head': head = pp; prim = q; mesh = G.g['meshes'][n['mesh']]; assert not np.any(off), 'the draw head hangs off its node'
topOurs = grid(places(np.vstack(T))); seen = head[:, 2] >= at(topOurs, head) - 0.75; th = at(topHis, head); x, y = head[:, 0], head[:, 1]
box = dict(browHisLeft=(x >= 12) & (x <= 70) & (y >= 12) & (y <= 34), browHisRight=(x <= -12) & (x >= -70) & (y >= 12) & (y <= 34)); gap = th - head[:, 2]
move = {k: np.where(s & seen & (th > -1e8) & (gap > 1.0))[0] for k, s in box.items()}; rows = np.concatenate(list(move.values())); assert len(set(rows)) == len(rows)
o, st, dt, sz, nc, cnt = G.where(prim['attributes']['POSITION']); assert dt == 'f4' and nc == 3 and (not st or st == 12), 'POSITION rows are not plain float32 x y z'
out = bytearray(G.f); P32 = np.frombuffer(G.f, dtype='<f4', count=cnt * 3, offset=o).reshape(cnt, 3).copy(); new = P32.copy(); new[rows, 2] = (th[rows] / 1000.0).astype(np.float32)
A = G.g['accessors'][prim['attributes']['POSITION']]; assert np.allclose(new.min(axis=0), A['min'], atol=1e-9) and np.allclose(new.max(axis=0), A['max'], atol=1e-9), 'the accessor min or max would change'
out[o:o + cnt * 12] = new.astype('<f4').tobytes(); out = bytes(out); assert len(out) == len(G.f)
d = np.frombuffer(out, 'u1') != np.frombuffer(G.f, 'u1'); dw = np.where(d)[0]; assert len(dw) == 0 or (dw.min() >= o and dw.max() < o + cnt * 12), 'a byte outside the POSITION rows differs'
rowsFromBytes = np.unique((dw - o) // 12); zOnly = bool(np.all((dw - o) % 12 >= 8)); outside = int((~(box['browHisLeft'] | box['browHisRight'])[rowsFromBytes]).sum())
open(a.out, 'wb').write(out); N = Glb(a.out); same = {}
for k in ('NORMAL', 'TEXCOORD_0', 'COLOR_0'): same[k] = bool(np.array_equal(G.acc(prim['attributes'][k]), N.acc(prim['attributes'][k])))
same['indices'] = bool(np.array_equal(G.acc(prim['indices']), N.acc(prim['indices']))); same['everyShapesRows'] = all(np.array_equal(G.acc(t['POSITION']), N.acc(t['POSITION'])) for t in prim['targets']); same['theJsonPart'] = G.f[:G.b0] == out[:G.b0]
names = mesh['extras']['targetNames']; D = {nm: G.acc(t['POSITION']) * 1000.0 for nm, t in zip(names, prim['targets'])}; I = G.acc(prim['indices']).astype(np.int64).reshape(-1, 3); mv = np.zeros(cnt, bool); mv[rows] = True; TI = I[mv[I].any(axis=1)]
b0 = head.copy(); b1 = head.copy(); b1[rows, 2] = new[rows, 2].astype(np.float64) * 1000.0
def nrm(P): return np.cross(P[TI[:, 1]] - P[TI[:, 0]], P[TI[:, 2]] - P[TI[:, 0]])
tri = {}
for nm, w in [('rest', {})] + [(b + ' at 1', {b: 1.0}) for b in BROWS] + [('the laugh\'s peak', LAUGH)]:
    add = sum((D[k] * v for k, v in w.items()), np.zeros_like(head)); n0_ = nrm(b0 + add); n1_ = nrm(b1 + add); l0 = np.linalg.norm(n0_, axis=1); l1 = np.linalg.norm(n1_, axis=1); cs = (n0_ * n1_).sum(axis=1) / np.maximum(l0 * l1, 1e-30)
    tri[nm] = dict(trianglesWithAMovedPoint=int(len(TI)), turnedOver=int((cs <= 0).sum()), backToTheFrontAfter=int((n1_[:, 2] < 0).sum()), backToTheFrontBefore=int((n0_[:, 2] < 0).sum()), ofArea0After=int((l1 / 2 < 1e-6).sum()), ofArea0Before=int((l0 / 2 < 1e-6).sum()), greatestAngleDegBetweenNormalAfterAndBefore=round(float(np.degrees(np.arccos(np.clip(cs, -1, 1))).max()), 1), leastAreaAfterMm2=round(float((l1 / 2).min()), 4), leastAreaBeforeMm2=round(float((l0 / 2).min()), 4))
def shared(P):
    _, inv, c_ = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True, return_counts=True); return inv.ravel(), int((c_ > 1).sum())
i0, s0 = shared(b0); i1, s1 = shared(b1); split = 0
for r in rows:
    tw = np.where(i0 == i0[r])[0]
    if len(set(i1[tw])) > 1: split += 1
mm = (new[rows, 2].astype(np.float64) - P32[rows, 2].astype(np.float64)) * 1000.0
rec = dict(tool='pipeline/heads/donnie/tripo/second_builder/trial_b3_film_brow_points_onto_brandons_front.py', says=a.says, his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp), bytes=len(G.f))}, out=dict(path=a.out, sha256=sha(a.out), bytes=len(out)),
           pointsMoved={k: int(len(v)) for k, v in move.items()}, pointsMovedInAll=int(len(rows)), pointsWhoseBytesDiffer=int(len(rowsFromBytes)), pointsMovedOutsideTheBrowsBoxes=outside, onlyZBytesDiffer=zOnly, bytesThatDiffer=int(len(dw)), moveMm=dict(least=round(float(mm.min()), 3), greatest=round(float(mm.max()), 3), mean=round(float(mm.mean()), 3)),
           points=sum(G.g['accessors'][q['attributes']['POSITION']]['count'] for m in G.g['meshes'] for q in m['primitives']), draws=sum(len(m['primitives']) for m in G.g['meshes']), byteSame=same, placesSharedByPoints=dict(before=s0, after=s1, movedPointsWhosePlaceSplit=split), triangles=tri,
           rows={k: [dict(row=int(r), atMm=[round(float(v), 2) for v in head[r]], movedMm=round(float(th[r] - head[r, 2]), 3)) for r in v] for k, v in move.items()})
print('moved', rec['pointsMoved'], 'in all', len(rows), '; bytes differ at', len(rowsFromBytes), 'points, outside the boxes', outside, ', z alone', zOnly, '; move mm', rec['moveMm'])
print('bytes', len(G.f), '->', len(out), '; points', rec['points'], 'draws', rec['draws'], '; byte-same', same, '; shared places', s0, s1, 'split', split)
for k, v in tri.items(): print(k, v['trianglesWithAMovedPoint'], 'turned', v['turnedOver'], 'back to the front after', v['backToTheFrontAfter'], 'before', v['backToTheFrontBefore'], 'area 0 after', v['ofArea0After'], 'before', v['ofArea0Before'], 'greatest angle', v['greatestAngleDegBetweenNormalAfterAndBefore'], 'least area after', v['leastAreaAfterMm2'], 'before', v['leastAreaBeforeMm2'])
print('in', rec['in']['sha256'][:8], 'out', rec['out']['sha256'][:8])
if a.record:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    rec['checkout'] = dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])); json.dump(rec, open(a.record, 'w'), indent=1)
