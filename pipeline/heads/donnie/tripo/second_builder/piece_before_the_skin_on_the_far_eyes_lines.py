#!/usr/bin/env python3
"""piece_before_the_skin_on_the_far_eyes_lines.py (second builder, B6073 (5)): a read by files; no draw, no make.

    python3 -B second_builder/piece_before_the_skin_on_the_far_eyes_lines.py --glb FITTED.glb --given GIVEN.json
        [--boxes 420,340,500,410;680,340,740,400] [--skin-rows 10160,9893,9873] [--shapes viseme_E,viseme_I,viseme_SS] [--report R.json]

On a FITTED film file (the mouth's piece laid in; skin = triangles of the head draw whose three points lie under
skinPointsUnder of GIVEN, the piece = the head draw's other triangles), at each tick of GIVEN (the far frame's camera, the
head node's matrix and the weights, STATED by the second mouth), through the MIDDLE of each px of the boxes:
the line from the eye; the triangles it crosses in order; those that face the eye by their winding (the head's material is
not double sided, so a triangle with its back to the eye is not drawn). A px is COUNTED when the first facing triangle on its
line is of the piece and a facing skin triangle lies behind it on the line. For the counted px it says: the piece rows, the
skin rows behind and the mm between (least, most), and the skin triangles that stand with their BACK to the eye on the same
line (before or behind the piece), by row, and which of them are rim rows (rim_rides_with_the_skin_behind_it.py's rule: all
three points within --edges edges of the skin's open border in the mouth box). It also lists the rim rows back to the eye
that share a point with the --skin-rows. THE LEAST MOVE it prints is a sum on paper and no forecast of a draw: the greatest
mm between piece and skin at a tick, over the sum of the tick's weights of --shapes, is the move at weight 1 that would
bring that skin level with the piece IF the piece stood still. The piece hangs on the lip's loop and the fit moves it with
the rim: what the piece does is not read here. It judges nothing and changes nothing; it writes valid JSON.
"""
import argparse, hashlib, json, os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--given', required=True); ap.add_argument('--report', default='')
ap.add_argument('--boxes', default='420,340,500,410;680,340,740,400'); ap.add_argument('--skin-rows', default='10160,9893,9873'); ap.add_argument('--shapes', default='viseme_E,viseme_I,viseme_SS')
ap.add_argument('--edges', type=int, default=2); ap.add_argument('--box-mm', default='-48,-110,-5,48,-75,1000'); ap.add_argument('--behind-mm', type=float, default=40.0); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbio.load(a.glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; q = m['primitives'][0]
P0 = glbio.acc(J, B, q['attributes']['POSITION']).astype(np.float64); I = glbio.acc(J, B, q['indices']).astype(np.int64).reshape(-1, 3)
tn = m['extras']['targetNames']; S = {tn[i]: glbio.acc(J, B, t['POSITION']).astype(np.float64) for i, t in enumerate(q['targets'])}
G = json.load(open(a.given)); EYE = np.array(G['eye'], float); AIM = np.array(G['aim'], float); W, H = G['size']; U = G['skinPointsUnder']
M = np.array(G['matrixWorld'], float).reshape(4, 4).T; skin = (I < U).all(1); NAMED = [int(x) for x in a.skin_rows.split(',')]; SH = a.shapes.split(',')
f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0.]); r /= np.linalg.norm(r); u = np.cross(r, f); t2 = np.tan(np.radians(G['fovDeg']) / 2)
def px(Pw):
    d = Pw - EYE; z = d @ f; return np.stack([(d @ r / (z * t2 * W / H) + 1) * W / 2, (1 - d @ u / (z * t2)) * H / 2], -1)
def way(x, y):
    xx = (x / W * 2 - 1) * t2 * W / H; yy = (1 - y / H * 2) * t2; d = f + xx * r + yy * u; return d / np.linalg.norm(d)
def lay(w):
    Q = P0.copy()
    for nm, x in w.items():
        if nm in S: Q += x * S[nm]
    return Q @ M[:3, :3].T + M[:3, 3]
# the rim rows, by the trial tool's rule, at rest
mm = P0 * 1000; bx = [float(x) for x in a.box_mm.split(',')]; top = np.arange(len(P0)); seen = {}
for i, p in enumerate(P0): top[i] = seen.setdefault(tuple(np.round(p, 7)), i)
T = top[I]; edges = {}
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
res = {'tool': 'pipeline/heads/donnie/tripo/second_builder/piece_before_the_skin_on_the_far_eyes_lines.py', 'toolSha256': sha(os.path.abspath(__file__)),
       'file': {'name': os.path.basename(a.glb), 'sha256': sha(a.glb)}, 'given': {'name': os.path.basename(a.given), 'sha256': sha(a.given)},
       'headDraw': {'points': len(P0), 'triangles': len(I), 'skinTriangles': int(skin.sum()), 'pieceTriangles': int((~skin).sum()), 'borderPoints': len(border), 'rimRows': int(rim.sum())},
       'boxesPx': a.boxes, 'namedSkinRows': NAMED, 'ticks': {}}
boxes = [[float(x) for x in b.split(',')] for b in a.boxes.split(';')]
for tk, w in G['ticks'].items():
    Pw = lay(w); A, Bv, C = Pw[I[:, 0]], Pw[I[:, 1]], Pw[I[:, 2]]; N = np.cross(Bv - A, C - A); face = ((EYE - (A + Bv + C) / 3) * N).sum(1) > 0
    p2 = px(Pw); lo = p2[I].min(1); hi = p2[I].max(1); out = {'weightsOfTheNamedShapes': {s: w.get(s, 0.0) for s in SH}, 'rimRowsBackToTheEye': int((rim & ~face).sum()), 'ends': []}
    namedpts = set(int(v) for k in NAMED for v in T[k]); by = [int(k) for k in np.nonzero(rim & ~face)[0] if namedpts & set(int(v) for v in T[k])]
    out['rimRowsBackToTheEyeThatShareAPointWithTheNamedSkinRows'] = by
    for b in boxes:
        sub = np.nonzero((hi[:, 0] >= b[0]) & (lo[:, 0] <= b[2]) & (hi[:, 1] >= b[1]) & (lo[:, 1] <= b[3]))[0]
        As, e1, e2 = A[sub], Bv[sub] - A[sub], C[sub] - A[sub]; n = 0; pieces = {}; behind = {}; gaps = []; backs = {}; pxs = []
        for yy in np.arange(int(b[1]) + 0.5, b[3]):
            for xx in np.arange(int(b[0]) + 0.5, b[2]):
                d = way(xx, yy); h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
                s = EYE - As; uu = (s * h).sum(1) * inv; qv = np.cross(s, e1); vv = (qv @ d) * inv; tt = (e2 * qv).sum(1) * inv
                hit = np.nonzero(ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0))[0]
                if not len(hit): continue
                hit = hit[np.argsort(tt[hit])]; rows = sub[hit]; ts = tt[hit]; fr = [j for j in range(len(rows)) if face[rows[j]]]
                if not fr or skin[rows[fr[0]]]: continue
                j0 = fr[0]; sk = [j for j in fr[1:] if skin[rows[j]] and (ts[j] - ts[j0]) * 1000 <= a.behind_mm]
                if not sk: continue
                n += 1; g = float((ts[sk[0]] - ts[j0]) * 1000); gaps.append(g); pieces[int(rows[j0])] = pieces.get(int(rows[j0]), 0) + 1; behind[int(rows[sk[0]])] = behind.get(int(rows[sk[0]]), 0) + 1
                pxs.append([float(xx), float(yy), int(rows[j0]), int(rows[sk[0]]), round(g, 2)])
                for j in range(len(rows)):
                    if skin[rows[j]] and not face[rows[j]] and abs(ts[j] - ts[j0]) * 1000 <= a.behind_mm: backs[int(rows[j])] = backs.get(int(rows[j]), 0) + 1
        wsum = sum(w.get(s, 0.0) for s in SH); gm = max(gaps) if gaps else None
        out['ends'].append({'boxPx': b, 'pxCounted': n, 'pieceRowsFirst': dict(sorted(pieces.items())), 'facingSkinRowsBehind': dict(sorted(behind.items())),
            'mmBetween': ([round(min(gaps), 2), round(max(gaps), 2)] if gaps else None), 'skinRowsBackToTheEyeOnThoseLines': dict(sorted(backs.items())),
            'ofThemRimRows': sorted(k for k in backs if rim[k]), 'onPaperTheGreatestMmOverTheSumOfTheTicksWeightsOfTheNamedShapes': (round(gm / wsum, 2) if gaps and wsum > 0 else None),
            'sumOfThoseWeights': round(wsum, 4), 'px': pxs})
    res['ticks'][tk] = out
s = json.dumps(res, indent=1)
if a.report: open(a.report, 'w').write(s + '\n')
for tk, o in res['ticks'].items():
    print(tk, 'rim rows back', o['rimRowsBackToTheEye'], 'sharing a point with the named', o['rimRowsBackToTheEyeThatShareAPointWithTheNamedSkinRows'])
    for e in o['ends']: print('  ', {k: v for k, v in e.items() if k != 'px'})
