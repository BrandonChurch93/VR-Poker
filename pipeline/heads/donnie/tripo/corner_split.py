"""corner_split.py: the far corner's three rows are split so one face can show the corner's own paint and the others the mouth's dark (numpy, PIL).

    python3 corner_split.py --glb ROUGH.glb --out OUT.glb --rows 2918,2919,2920 --corner 2868 --upper 2869 --lower 6494
                            --lit-in mouthUpperUpLeft --marks own:0,lining0:7519,.. [--dark-normal partner|x,y,z] [--inside 0.008,0.003,0.003] [--report x.json]

WHY (B1511 (1), B1565 (4),(5)): the three rows bridge the lips' seam at the mouth's far corner. They have no area at rest; when the lips part
they are the opening between the corner's point K, the upper lip's point U and the lower lip's points. Drawn dark (corner_shade.py --ride)
they stand as a black triangle at mouthUpperUpLeft, where the lip lifts just beside the corner and the eye expects the lip's paint; drawn
in the picture's paint they stand as a pale wedge inside the laugh. One colour on one triangle cannot be both.
WHAT IT DOES (the file must be one where the rows' own points already ride their partners, corner_shade.py --ride):
 - DARK: the three rows are drawn by NEW points, copies of the rows' five points (place, moves, texel, the dark colour over the picture's).
   With --dark-normal x,y,z these new points carry that one normal (head's frame, made unit) and no move of it; with partner (the default)
   the copied normal and its moves. No point of Brandon's file has its normal changed.
 - LIT: two NEW rows (L, K, M) and (M, K, U) on the rows' own old points K (--corner), U (--upper), L (--lower), which keep their place, moves,
   normal and texel and take the picture's own colour (COLOR_0 1,1,1), and one new point M (K's copy, K's normal and its moves, the texel
   half-way between L's and U's, colour 1,1,1). The dark row (L, K, U) is drawn as (Ld, Md, Ud), Md the dark copy of K.
 - M and Md move as ONE: as K in every shape, except in each shape of --lit-in, where at 1 they stand half-way between L and U as that
   shape alone places them. So in every face the three triangles (Ld, Md, Ud), (L, K, M), (M, K, U) tile the triangle L, K, U edge to edge
   with no overlap: where M stands at K the dark fills it, where M stands on the edge L-U the paint fills it, between them both in part.
 - The two new rows go in as the last rows of the kind `own` (--marks), so every later row's number goes up by 2; the report gives the new
   marks. The two old points of the rows that no row uses any more (the lower lip's two inner ones) stay in the file undrawn.
Nothing else changes: no other point, row, texel or material; draws stay as they were.
"""
import argparse, hashlib, json, os
import numpy as np
import glbedit
ap = argparse.ArgumentParser()
for k in ('glb', 'out', 'rows', 'corner', 'upper', 'lower', 'marks'): ap.add_argument('--' + k, required=True)
ap.add_argument('--lit-in', default='mouthUpperUpLeft'); ap.add_argument('--dark-normal', default='partner'); ap.add_argument('--inside', default='0.008,0.003,0.003'); ap.add_argument('--report'); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); T = np.asarray(m['T']).reshape(-1, 3).copy(); n0 = len(m['P']); names = list(m['names'])
rows = sorted(int(v) for v in a.rows.split(',')); K, U, L = int(a.corner), int(a.upper), int(a.lower); pts = [int(v) for v in np.unique(T[rows])]
users = np.nonzero(np.isin(T, pts).any(1))[0]
if set(users.tolist()) - set(rows): raise SystemExit('points of the named rows are used by rows not named')
if not {K, U, L} <= set(pts): raise SystemExit('--corner, --upper, --lower must be points of the rows')
big = [r for r in rows if set(T[r].tolist()) == {K, U, L}]
if len(big) != 1: raise SystemExit('exactly one of the rows must be the triangle lower, corner, upper')
marks = [(s.split(':')[0], int(s.split(':')[1])) for s in a.marks.split(',')]
if marks[0][0] != 'own' or not all(r < marks[1][1] for r in rows): raise SystemExit('the rows must be of the kind own, the first kind')
lit = [names.index(s) for s in a.lit_in.split(',')]
A = {k: np.asarray(m[k]).copy() for k in ('P', 'N', 'UV', 'C', 'S') if k in m}; SN = np.asarray(m['SN']).copy() if m.get('SN') is not None else None; part = np.asarray(m['part']).copy() if 'part' in m else None
def grow(src):
    """a new point, the copy of point src in every array; its number"""
    global SN, part
    for k in ('P', 'N', 'UV', 'C'): A[k] = np.concatenate([A[k], A[k][src:src + 1]])
    A['S'] = np.concatenate([A['S'], A['S'][:, src:src + 1]], 1)
    if SN is not None: SN = np.concatenate([SN, SN[:, src:src + 1]], 1)
    if part is not None: part = np.concatenate([part.reshape(len(part), -1), part.reshape(len(part), -1)[src:src + 1]])
    return len(A['P']) - 1
dark = {p: grow(p) for p in pts}; M = grow(K)
if a.dark_normal != 'partner':
    nv = np.array(a.dark_normal.split(','), float); nv /= np.linalg.norm(nv)
    for d in dark.values():
        A['N'][d] = nv
        if SN is not None: SN[:, d] = 0
for p in (K, U, L, M): A['C'][p, :3] = 1.0
A['UV'][M] = (A['UV'][L] + A['UV'][U]) / 2
for s in lit:
    step = (A['P'][L] + A['P'][U]) / 2 - A['P'][K] + (A['S'][s, L] + A['S'][s, U]) / 2
    A['S'][s, M] = step; A['S'][s, dark[K]] = step
for r in rows: T[r] = [dark[int(v)] for v in T[r]]
end = marks[1][1]; T = np.concatenate([T[:end], np.array([[L, K, M], [M, K, U]], T.dtype), T[end:]])
newMarks = [(k, v if i == 0 else v + 2) for i, (k, v) in enumerate(marks)]
m2 = dict(m); m2.update(P=A['P'], N=A['N'], UV=A['UV'], C=A['C'].astype(np.asarray(m['C']).dtype), S=A['S'], T=T)
if SN is not None: m2['SN'] = SN
if part is not None: m2['part'] = part
J, B = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J, B); b = open(a.out, 'rb').read()
P = A['P'].astype(np.float64) * 1000; S = A['S'].astype(np.float64) * 1000
def areas(w):
    Q = P.copy()
    for k, v in w.items(): Q += v * S[names.index(k)]
    ar = lambda t: round(float(np.linalg.norm(np.cross(Q[t[1]] - Q[t[0]], Q[t[2]] - Q[t[0]])) / 2), 2)
    return dict(darkRowsMm2=[ar(T[r]) for r in rows], litRowsMm2=[ar(T[end]), ar(T[end + 1])], wholeTriangleMm2=ar([L, K, U]))
faces = {'rest': {}, 'laugh': {'jawOpen': .5, 'mouthSmileLeft': 1, 'mouthSmileRight': 1, 'mouthLowerDownLeft': 1, 'mouthLowerDownRight': 1, 'cheekSquintLeft': .75, 'cheekSquintRight': .75}, 'mouthUpperUpLeft': {'mouthUpperUpLeft': 1}, 'aa': {'viseme_aa': 1, 'jawOpen': .749}, 'mouthUpperUpLeftHalfWithJawOpenHalf': {'mouthUpperUpLeft': .5, 'jawOpen': .5}}
rep = dict(tool='corner_split.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), rows=rows, corner=K, upper=U, lower=L, litIn=a.lit_in.split(','), darkNormal=a.dark_normal, insideLinear=a.inside,
           newDarkPoints={str(k): int(v) for k, v in dark.items()}, newLitPointM=int(M), newRows=[int(end), int(end + 1)], oldPointsNoRowUsesNow=sorted(set(pts) - {K, U, L}), pointsBefore=int(n0), pointsAfter=int(len(A['P'])), trianglesBefore=int(len(m['T'])), trianglesAfter=int(len(T)),
           marksBefore=a.marks, marks=','.join('%s:%d' % kv for kv in newMarks), stepOfMInTheLitShapesMm=[[round(float(v), 2) for v in S[s, M]] for s in lit], lengthOfThatStepMm=[round(float(np.linalg.norm(S[s, M])), 2) for s in lit],
           mostMoveOfAnyPointInTheLitShapesBeforeMm=[round(float(np.linalg.norm(np.asarray(m['S'])[s], axis=1).max() * 1000), 2) for s in lit], areas={k: areas(v) for k, v in faces.items()}, bytes=len(b), sha256=hashlib.sha256(b).hexdigest())
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
