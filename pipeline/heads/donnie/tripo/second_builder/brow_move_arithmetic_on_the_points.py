#!/usr/bin/env python3
"""brow_move_arithmetic_on_the_points.py (B5770 (3)): ARITHMETIC ALONE, before any second brow trial: what several rules of moving
the film's brow points along z would give, counted on the points in memory. It writes NO head file.

    python3 -B brow_move_arithmetic_on_the_points.py --his HIS.glb --in FILM.glb [--out r.json] [--says TEXT]

The points b3 moved (trial_b3_film_brow_points_onto_brandons_front.py, whose loading and finding this file repeats unchanged): the
seen points of the draw "head" in a brow's box that stand over 1 mm behind his frontmost surface in their own cell of 0.5 mm; each
went forward by its gap. NEIGHBOURS here: the other points of the draw "head" that share a triangle with a moved point, and the
points that share a place (to 0.001 mm) with such a point. THE RULES counted:
  A  b3 as built: the found points by their gap; no other point.
  B  A, and each neighbour that is NOT seen from the front goes forward by the mean move of the moved points it shares a triangle
     with; seen neighbours stay.
  C  A, and each neighbour goes forward by the lesser of that mean and its own gap to his front (a gap under 0 counts 0); so no
     neighbour goes past his front.
  D  C, and then the neighbours of all points moved so far once more by the same rule (two rings).
  E  A with each move halved (a smaller move), no other point.
  F  C, and then, while a triangle is turned over in any state, the moves of that triangle's corners are set to the mean of the
     three (at most 60 rounds); a point that shares a place with one of them takes the same move.
  G  A, and each neighbour THAT LIES IN A BROW'S BOX goes forward by the lesser of the mean move of the moved points it shares a
     triangle with and its own gap; then, while in any state a triangle is turned over OR stands against the mean of its points'
     normals where it did not before, the moves of that triangle's corners are set to the LEAST of the three (so a move only grows
     smaller; at most 60 rounds); points that share a place take the least move among them.
  H  G with every move and every gap taken at three quarters.   J  G with every move and every gap taken at one half.
PER RULE: points moved, the greatest move in mm; of the triangles of the draw "head" holding a moved point: those turned over
(normal after against before, dot <= 0), those of area under 0.000001 mm2, and those against the mean of their points' normals
(dot < 0) before and after, at rest, with each brow shape at 1 and at the laugh's peak (the shapes' rows are not changed: each
state is the rest places plus the shape's rows); places that points share before and split by the move; and on the grid of
his_front_before_a_heads_front_by_cells.py (the film's other draws as they are), per brow box: cells where his front stands over
1 mm and over 3 mm before ours, and ours over 1 mm and over 3 mm before his; and the seen points over 1 mm behind his front.
The tool has no bar and says nothing of how a head looks. No file is changed and none is written but --out.
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--out'); ap.add_argument('--says', default=''); a = ap.parse_args()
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
def rule(nm):
    mv = np.zeros(cnt); mv[rows] = gap[rows]
    if nm == 'E': mv *= 0.5
    if nm == 'B':
        nb, mean = spread(mv, False); nb &= ~seen; mv[nb] = mean[nb]
    if nm in ('C', 'D', 'F'):
        for _ in range(2 if nm == 'D' else 1):
            nb, mean = spread(mv, True); mv[nb] = np.minimum(mean[nb], g0[nb])
    if nm in ('B', 'C', 'D', 'F'): mv = twin_same(mv)
    if nm[0] in 'FGHJ':
        inbx = box['browHisLeft'] | box['browHisRight']; sc = {'F': 1.0, 'G': 1.0, 'H': 0.75, 'J': 0.5}[nm[0]]; mv = np.zeros(cnt); mv[rows] = gap[rows] * sc
        nb, mean = spread(mv, True); nb &= inbx if nm != 'F' else True; mv[nb] = np.minimum(mean[nb], g0[nb] * sc); mv = twin_same(mv); pnAll = NRM[I].mean(axis=1)
        for _ in range(60):
            P1 = head.copy(); P1[:, 2] += mv; bad = np.zeros(len(I), bool)
            for st in ADD.values():
                n0_ = np.cross(head[I[:, 1]] + st[I[:, 1]] - head[I[:, 0]] - st[I[:, 0]], head[I[:, 2]] + st[I[:, 2]] - head[I[:, 0]] - st[I[:, 0]]); n1_ = np.cross(P1[I[:, 1]] + st[I[:, 1]] - P1[I[:, 0]] - st[I[:, 0]], P1[I[:, 2]] + st[I[:, 2]] - P1[I[:, 0]] - st[I[:, 0]]); bad |= (n0_ * n1_).sum(axis=1) <= 0
                if nm != 'F': bad |= ((n1_ * pnAll).sum(axis=1) < 0) & ((n0_ * pnAll).sum(axis=1) >= 0)
            if not bad.any(): break
            for t in I[bad]: mv[t] = mv[t].mean() if nm == 'F' else mv[t].min()
            if nm == 'F': mv = twin_same(mv)
            else:
                m_ = np.full(place.max() + 1, 1e9); np.minimum.at(m_, place, mv); mv = m_[place]
    return mv
res = {}
for nm in 'ABCDEFGHJ':
    mv = rule(nm); P1 = head.copy(); P1[:, 2] += mv; moved = mv > 0; TI = I[moved[I].any(axis=1)]; tri = {}
    def nrm(P): return np.cross(P[TI[:, 1]] - P[TI[:, 0]], P[TI[:, 2]] - P[TI[:, 0]])
    pn = NRM[TI].mean(axis=1); pn /= np.maximum(np.linalg.norm(pn, axis=1), 1e-30)[:, None]
    for st, add in ADD.items():
        n0_ = nrm(head + add); n1_ = nrm(P1 + add); l0 = np.linalg.norm(n0_, axis=1); l1 = np.linalg.norm(n1_, axis=1); cs = (n0_ * n1_).sum(axis=1) / np.maximum(l0 * l1, 1e-30)
        tri[st] = dict(turnedOver=int((cs <= 0).sum()), ofArea0After=int((l1 / 2 < 1e-6).sum()), againstTheirPointsNormalsBefore=int(((n0_ * pn).sum(axis=1) < 0).sum()), againstTheirPointsNormalsAfter=int(((n1_ * pn).sum(axis=1) < 0).sum()), greatestAngleDeg=round(float(np.degrees(np.arccos(np.clip(cs, -1, 1))).max()), 1))
    _, p1 = np.unique(np.round(P1 * 1000).astype(np.int64), axis=0, return_inverse=True); p1 = p1.ravel(); split = len(set(place[moved])) - len(set(zip(place[moved].tolist(), p1[moved].tolist()))); split = -split
    topO = np.maximum(topOther, grid(places(P1[I]))); gh = topHis.reshape(GW, GH); go = topO.reshape(GW, GH); both = (gh > -1e8) & (go > -1e8); cg = np.where(both, gh - go, 0.0); xs = X0 + (np.arange(GW) + 0.5) * CELL; ys = Y0 + (np.arange(GH) + 0.5) * CELL; XX, YY = np.meshgrid(xs, ys, indexing='ij'); cells = {}
    seen1 = P1[:, 2] >= at(topO, P1) - 0.75; gp = th - P1[:, 2]
    for k, sgn in (('browHisLeft', 1), ('browHisRight', -1)):
        s_ = both & (XX * sgn >= 12) & (XX * sgn <= 70) & (YY >= 12) & (YY <= 34); bp = box[k] & seen1 & (th > -1e8)
        cells[k] = dict(hisBeforeOursOver1mm=int((s_ & (cg > 1)).sum()), hisBeforeOursOver3mm=int((s_ & (cg > 3)).sum()), oursBeforeHisOver1mm=int((s_ & (cg < -1)).sum()), oursBeforeHisOver3mm=int((s_ & (cg < -3)).sum()), seenPoints=int(bp.sum()), seenPointsOver1mmBehind=int((bp & (gp > 1)).sum()), seenPointsOver1mmBefore=int((bp & (gp < -1)).sum()))
    res[nm] = dict(pointsMoved=int(moved.sum()), pointsMovedOutsideTheBrowsBoxes=int((moved & ~(box['browHisLeft'] | box['browHisRight'])).sum()), ofThemTheFoundPoints=int(moved[rows].sum()), greatestMoveMm=round(float(mv.max()), 3), trianglesHoldingAMovedPoint=int(len(TI)), triangles=tri, placesSplit=int(split), cells=cells)
    print(nm, 'moved', int(moved.sum()), 'outside', res[nm]['pointsMovedOutsideTheBrowsBoxes'], 'greatest', res[nm]['greatestMoveMm'], 'triangles', len(TI), 'turned', [v['turnedOver'] for v in tri.values()], 'against normals before', [v['againstTheirPointsNormalsBefore'] for v in tri.values()], 'after', [v['againstTheirPointsNormalsAfter'] for v in tri.values()], 'area 0', sum(v['ofArea0After'] for v in tri.values()), 'split', split)
    print('  cells (his before ours over 1, over 3; ours before his over 1, over 3; seen points over 1 mm behind, before):', ' ; '.join('%s %d, %d; %d, %d; %d, %d' % (k, c['hisBeforeOursOver1mm'], c['hisBeforeOursOver3mm'], c['oursBeforeHisOver1mm'], c['oursBeforeHisOver3mm'], c['seenPointsOver1mmBehind'], c['seenPointsOver1mmBefore']) for k, c in cells.items()))
print('states in order:', [s_[0] for s_ in STATES])
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/brow_move_arithmetic_on_the_points.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), **{'in': dict(path=a.inp, sha256=sha(a.inp))}, statesInOrder=[s_[0] for s_ in STATES], rules=res), open(a.out, 'w'), indent=1)
