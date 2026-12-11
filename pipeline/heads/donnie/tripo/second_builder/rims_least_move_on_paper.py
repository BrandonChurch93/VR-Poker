#!/usr/bin/env python3
"""rims_least_move_on_paper.py (second builder, B6073 (5)): a sum on paper, by files; no make, no draw, no file but --report.

    python3 -B second_builder/rims_least_move_on_paper.py --glb FITTED.glb --given GIVEN.json [--rounds 3] [--margin-mm 0.2] --report R.json

On a FITTED film file, at each tick of GIVEN (camera, matrix, weights STATED by the second mouth), px by their middles in
the two boxes, counted as piece_before_the_skin_on_the_far_eyes_lines.py counts them (the first facing triangle on the
eye's line is of the piece and a facing skin triangle lies behind it).
(1) The points of the piece triangles that are first on counted px: which are WELDED to the skin (a skin point of the same
    rest place: the lip's loop, the rim's own points) and which are the PIECE'S OWN (not the head's to move); for each, at
    each tick, how many mm it stands before the facing skin on the eye's line through it.
(2) THE SUM: every welded point that stands before the skin is pushed back along the eye's line by that many mm plus
    --margin-mm, at that tick, with every point of its rest place; the piece's own points are held; the px are counted
    again; up to --rounds rounds. It says the px left and on which piece rows, and whether the rows left hang on the
    piece's own points alone.
(3) The pushes as moves of the named shapes: tick 71 holds viseme_E and viseme_I, tick 100 viseme_SS and viseme_I; the
    push of tick 71 is shared level between E and I (each at weight 1: push / (wE + wI)), SS takes the rest of tick 100.
    It prints the greatest FURTHER move of a row at weight 1 by shape, the greatest move of any row of the draw at weight 1
    after it (the file's own shape row plus the further move), the rim rows back to the eye after it, the count at rest
    (shapes alone are moved: rest is the file's), and rows moved outside the named shapes (0 by the sum's make).
The piece is the second mouth's and his fit lays it: how his fit would answer a moved rim is NOT read here; the piece's own
points are held where this file has them. What such a move does to how the lips are seen: not read. With --beside OTHER.glb (the standing head's fitted
file, the same fit, the same rest points) it also says the greatest change of a row from that file, as the file is and after
the sum. It judges nothing.
"""
import argparse, hashlib, json, os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--given', required=True); ap.add_argument('--report', default='')
ap.add_argument('--boxes', default='420,340,500,410;680,340,740,400'); ap.add_argument('--rounds', type=int, default=3); ap.add_argument('--margin-mm', type=float, default=0.2)
ap.add_argument('--edges', type=int, default=2); ap.add_argument('--box-mm', default='-48,-110,-5,48,-75,1000'); ap.add_argument('--behind-mm', type=float, default=40.0); ap.add_argument('--beside', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbio.load(a.glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; q = m['primitives'][0]
P0 = glbio.acc(J, B, q['attributes']['POSITION']).astype(np.float64); I = glbio.acc(J, B, q['indices']).astype(np.int64).reshape(-1, 3)
tn = m['extras']['targetNames']; S = {tn[i]: glbio.acc(J, B, t['POSITION']).astype(np.float64) for i, t in enumerate(q['targets'])}
G = json.load(open(a.given)); EYE = np.array(G['eye'], float); AIM = np.array(G['aim'], float); W, H = G['size']; U = G['skinPointsUnder']
M = np.array(G['matrixWorld'], float).reshape(4, 4).T; R3 = M[:3, :3]; skin = (I < U).all(1)
f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0.]); r /= np.linalg.norm(r); u = np.cross(r, f); t2 = np.tan(np.radians(G['fovDeg']) / 2)
def px(Pw):
    d = Pw - EYE; z = d @ f; return np.stack([(d @ r / (z * t2 * W / H) + 1) * W / 2, (1 - d @ u / (z * t2)) * H / 2], -1)
def way(x, y):
    xx = (x / W * 2 - 1) * t2 * W / H; yy = (1 - y / H * 2) * t2; d = f + xx * r + yy * u; return d / np.linalg.norm(d)
def lay(w):
    Q = P0.copy()
    for nm, x in w.items():
        if nm in S: Q += x * S[nm]
    return Q @ R3.T + M[:3, 3]
top = np.arange(len(P0)); seen = {}
for i, p in enumerate(P0): top[i] = seen.setdefault(tuple(np.round(p, 7)), i)
members = {}
for i in range(len(P0)): members.setdefault(int(top[i]), []).append(i)
welded = np.array([any(j < U for j in members[int(top[i])]) for i in range(len(P0))])
T = top[I]; mm = P0 * 1000; bx = [float(x) for x in a.box_mm.split(',')]; edges = {}
for k in np.nonzero(skin)[0]:
    for x, y in ((0, 1), (1, 2), (2, 0)):
        e = (min(T[k, x], T[k, y]), max(T[k, x], T[k, y])); edges[e] = edges.get(e, 0) + 1
inbox = (mm[:, 0] >= bx[0]) & (mm[:, 0] <= bx[3]) & (mm[:, 1] >= bx[1]) & (mm[:, 1] <= bx[4]) & (mm[:, 2] >= bx[2]) & (mm[:, 2] <= bx[5])
border = {int(v) for e, n in edges.items() if n == 1 for v in e if inbox[v]}; nb = {}
for (x, y) in edges: nb.setdefault(int(x), set()).add(int(y)); nb.setdefault(int(y), set()).add(int(x))
near = set(border); ring = set(border)
for _ in range(a.edges):
    ring = {v for p in ring for v in nb.get(p, ())} - near; near |= ring
nearm = np.zeros(len(P0), bool); nearm[list(near)] = True; rim = skin & nearm[T].all(1)
boxes = [[float(x) for x in b.split(',')] for b in a.boxes.split(';')]
def hits(Pw, sub, d, o=None):
    o = EYE if o is None else o; A = Pw[I[sub, 0]]; e1 = Pw[I[sub, 1]] - A; e2 = Pw[I[sub, 2]] - A; h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-18
    inv = np.where(ok, 1 / np.where(ok, det, 1), 0); s = o - A; uu = (s * h).sum(1) * inv; qv = np.cross(s, e1); vv = (qv @ d) * inv; tt = (e2 * qv).sum(1) * inv
    k = np.nonzero(ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0))[0]; k = k[np.argsort(tt[k])]; return sub[k], tt[k]
def faces(Pw):
    A, Bv, C = Pw[I[:, 0]], Pw[I[:, 1]], Pw[I[:, 2]]; return ((EYE - (A + Bv + C) / 3) * np.cross(Bv - A, C - A)).sum(1) > 0
def count(Pw):
    face = faces(Pw); p2 = px(Pw); lo = p2[I].min(1); hi = p2[I].max(1); ends = []
    for b in boxes:
        sub = np.nonzero((hi[:, 0] >= b[0]) & (lo[:, 0] <= b[2]) & (hi[:, 1] >= b[1]) & (lo[:, 1] <= b[3]))[0]; n = 0; pieces = {}
        for yy in np.arange(int(b[1]) + 0.5, b[3]):
            for xx in np.arange(int(b[0]) + 0.5, b[2]):
                rows, ts = hits(Pw, sub, way(xx, yy)); fr = [j for j in range(len(rows)) if face[rows[j]]]
                if not fr or skin[rows[fr[0]]]: continue
                if not any(skin[rows[j]] and (ts[j] - ts[fr[0]]) * 1000 <= a.behind_mm for j in fr[1:]): continue
                n += 1; pieces[int(rows[fr[0]])] = pieces.get(int(rows[fr[0]]), 0) + 1
        ends.append({'boxPx': b, 'pxCounted': n, 'pieceRowsFirst': dict(sorted(pieces.items()))})
    return ends, face
def before_skin(Pw, face, i):                                                         # mm point i stands before the first facing skin behind it on the eye's line
    d = Pw[i] - EYE; t0 = np.linalg.norm(d); d /= t0; mine = set(members[int(top[i])])
    sub = np.nonzero(skin & face & ~np.isin(I, list(mine)).any(1))[0]; rows, ts = hits(Pw, sub, d)
    g = [(t - t0) * 1000 for t in ts if t >= t0 - 1e-9 and (t - t0) * 1000 <= a.behind_mm]; return (round(float(g[0]), 3) if g else None)
ticks = list(G['ticks']); res = {'tool': 'pipeline/heads/donnie/tripo/second_builder/rims_least_move_on_paper.py', 'toolSha256': sha(os.path.abspath(__file__)),
    'file': {'name': os.path.basename(a.glb), 'sha256': sha(a.glb)}, 'given': {'name': os.path.basename(a.given), 'sha256': sha(a.given)},
    'headDraw': {'points': len(P0), 'triangles': len(I), 'skinTriangles': int(skin.sum()), 'rimRows': int(rim.sum())}, 'marginMm': a.margin_mm, 'rounds': []}
Pw = {tk: lay(G['ticks'][tk]) for tk in ticks}; push = {tk: np.zeros_like(P0) for tk in ticks}       # pushes in the room's frame, m
rest_face = faces(P0 @ R3.T + M[:3, 3]); res['rimRowsBackToTheEyeAtRest'] = int((rim & ~rest_face).sum())
for rnd in range(a.rounds + 1):
    rr = {'round': rnd, 'ticks': {}}; any_push = False
    for tk in ticks:
        Q = Pw[tk] + push[tk]; ends, face = count(Q); pts = sorted({int(v) for e in ends for k in e['pieceRowsFirst'] for v in I[k]}); tab = []
        for i in pts:
            g = before_skin(Q, face, i); tab.append({'row': i, 'weldedToTheSkin': bool(welded[i]), 'restMm': (P0[i] * 1000).round(1).tolist(), 'mmBeforeTheFacingSkin': g})
            if rnd < a.rounds and welded[i] and g is not None and g > 0:
                d = Q[i] - EYE; d /= np.linalg.norm(d)
                for j in members[int(top[i])]: push[tk][j] += d * (g + a.margin_mm) / 1000
                any_push = True
        own = {t['row'] for t in tab if not t['weldedToTheSkin']}
        rr['ticks'][tk] = {'pxCounted': [e['pxCounted'] for e in ends], 'ends': ends, 'rimRowsBackToTheEye': int((rim & ~face).sum()), 'pointsOfThePieceRowsFirst': tab,
            'pieceRowsFirstWhoseWeldedPointsAllStandBehindOrLevel': sorted(int(k) for e in ends for k in e['pieceRowsFirst'] if all((not welded[v]) or (lambda g: g is None or g <= 0)(next(t['mmBeforeTheFacingSkin'] for t in tab if t['row'] == int(v))) for v in I[k]))}
    res['rounds'].append(rr)
    if not any_push: break
# the pushes as moves of the named shapes (the file's frame: the room's push turned back by the matrix; the matrix is a turn and a shift)
w71, w100 = G['ticks'][ticks[0]], G['ticks'][ticks[1]]; wE, wI, wS, wI2 = w71.get('viseme_E', 0), w71.get('viseme_I', 0), w100.get('viseme_SS', 0), w100.get('viseme_I', 0)
sc = np.linalg.norm(R3, axis=0).mean(); back = lambda v: v @ R3 / (sc * sc)
v71, v100 = back(push[ticks[0]]), back(push[ticks[1]]); d = {'viseme_E': v71 / (wE + wI), 'viseme_I': v71 / (wE + wI)}; d['viseme_SS'] = (v100 - wI2 * d['viseme_I']) / wS
moved = np.nonzero((np.abs(v71).sum(1) + np.abs(v100).sum(1)) > 0)[0]
res['asMovesOfTheNamedShapes'] = {'weights': {'71': {'viseme_E': wE, 'viseme_I': wI}, '100': {'viseme_SS': wS, 'viseme_I': wI2}}, 'matrixScale': round(float(sc), 6), 'rowsMoved': int(len(moved)),
    'rowsMovedThatAreSkin': int((moved < U).sum()), 'rowsMovedThatAreThePiecesCopiesOfTheLoop': int((moved >= U).sum()),
    'greatestFurtherMoveMmAtWeight1': {s: round(float(np.linalg.norm(x, axis=1).max() * 1000), 3) for s, x in d.items()},
    'greatestPushMmAtTheTicksWeights': {'71': round(float(np.linalg.norm(v71, axis=1).max() * 1000), 3), '100': round(float(np.linalg.norm(v100, axis=1).max() * 1000), 3)},
    'greatestMoveOfAnyRowMmAtWeight1AfterIt': {s: round(float(np.linalg.norm(S[s] + x, axis=1).max() * 1000), 3) for s, x in d.items()},
    'greatestMoveOfAnyRowMmAtWeight1InTheFileAsItIs': {s: round(float(np.linalg.norm(S[s], axis=1).max() * 1000), 3) for s in d},
    'rowsMovedOutsideTheNamedShapes': 0, 'restIsTheFiles': True}
if a.beside:                                                                          # the same rows of another fitted file (the standing head's, the same fit): the whole change from it
    Jb, Bb = glbio.load(a.beside); mb = [x for x in Jb['meshes'] if x['name'] == 'head'][0]; qb = mb['primitives'][0]; tb = mb['extras']['targetNames']
    Pb = glbio.acc(Jb, Bb, qb['attributes']['POSITION']).astype(np.float64); Sb = {tb[i]: glbio.acc(Jb, Bb, t['POSITION']).astype(np.float64) for i, t in enumerate(qb['targets'])}
    same = bool(Pb.shape == P0.shape and np.array_equal(Pb, P0)); res['beside'] = {'name': os.path.basename(a.beside), 'sha256': sha(a.beside), 'restPointsTheSame': same}
    if same:
        res['beside']['greatestChangeOfARowMmAtWeight1FromItInTheFileAsItIs'] = {s: round(float(np.linalg.norm(S[s] - Sb[s], axis=1).max() * 1000), 3) for s in d}
        res['beside']['greatestChangeOfARowMmAtWeight1FromItAfterTheSum'] = {s: round(float(np.linalg.norm(S[s] + x - Sb[s], axis=1).max() * 1000), 3) for s, x in d.items()}
        res['beside']['shapesOutsideTheNamedThatDifferFromIt'] = sorted(n for n in S if n not in d and not np.array_equal(S[n], Sb.get(n)))
s = json.dumps(res, indent=1)
if a.report: open(a.report, 'w').write(s + '\n')
for rr in res['rounds']:
    for tk, o in rr['ticks'].items():
        t = o['pointsOfThePieceRowsFirst']; print('round', rr['round'], 'tick', tk, 'px', o['pxCounted'], 'rim rows back', o['rimRowsBackToTheEye'], 'piece rows', [list(e['pieceRowsFirst']) for e in o['ends']],
            '| points: welded before the skin', [(x['row'], x['mmBeforeTheFacingSkin']) for x in t if x['weldedToTheSkin'] and (x['mmBeforeTheFacingSkin'] or 0) > 0], 'own', [(x['row'], x['mmBeforeTheFacingSkin']) for x in t if not x['weldedToTheSkin']])
print(res['rimRowsBackToTheEyeAtRest'], res['asMovesOfTheNamedShapes']); print(res.get('beside'))
