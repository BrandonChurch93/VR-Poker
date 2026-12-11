#!/usr/bin/env python3
"""rim_rides_with_the_skin_behind_it.py: a TRIAL tool (B6064 (2), the lead, 11:17 PM MT, Dec 10); it lands nothing.
WHY (B6056, NOT_MET.md): on the far frame at ticks 71 and 100 of line E3.04 rows of the lip's rim at the mouth's two ends
stand with their backs to the seat; the speech shapes viseme_E, viseme_I and viseme_SS turn them.
THE RULE, ONE LEVER: in the named shapes ALONE (--shapes), at the rim's points ALONE, a point's move is made the mean of the
moves of the skin points one edge from it, --passes times over (all points at once each pass), so that the rim rides with
the skin behind it and its rows turn less. THE RIM: the skin is the head draw's triangles whose three points all lie under
--skin-under (or, with --skin-part, all carry that number in the draw's _PART: the rough's way), points that share a rest place taken as one; its border is every such point on an edge that one skin triangle
alone holds and that lies in --box-mm (the mouth); the rim's points are those within --edges edges of the border, by skin
edges, whose rest |x| is at least --ends-from-mm (the mouth's two ends). A RIM ROW: a skin triangle whose three points all lie
within 2 edges of the border (any x). Rest points, normals, triangles, colours, every other shape, every other row of the
named shapes and every other draw are written as they were (glbedit.replace; a shape nobody changed keeps its bytes).

    python3 -B second_builder/rim_rides_with_the_skin_behind_it.py --glb FILM.glb --given GIVEN.json [--out TRIAL.glb] [--report R.json]
        [--no-mend]   (counts of the file as it is, nothing else)

Without --out nothing is written but --report: the counts are a FORECAST, made from the moves rounded to the 32-bit floats the
file would hold. With --out the file is written, read again, and the same counts are made from what it holds.
GIVEN.json: as skin_on_the_seats_line_at_named_triangles.py takes it (eye, matrixWorld, ticks {name: {shape: weight}}).
PRINTED: rim rows; at rest and at each tick how many rim rows stand back to the eye by their winding, and how many of those
face it at rest; after the rule the same; the greatest move of any row in mm (the shape at weight 1; and laid at each tick's
weights); rows changed in each named shape; rows changed outside the named shapes (0). It judges nothing."""
import argparse, collections, hashlib, json, os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--given', required=True); ap.add_argument('--out', default=''); ap.add_argument('--report', default='')
ap.add_argument('--shapes', default='viseme_E,viseme_I,viseme_SS'); ap.add_argument('--edges', type=int, default=2); ap.add_argument('--ends-from-mm', type=float, default=28.0); ap.add_argument('--passes', type=int, default=300)
ap.add_argument('--skin-under', type=int, default=8527); ap.add_argument('--skin-part', type=int, default=-1); ap.add_argument('--box-mm', default='-48,-110,-5,48,-75,1000'); ap.add_argument('--no-mend', action='store_true'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
G = json.load(open(a.given)); J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); P = np.asarray(m['P'], np.float64); I = np.asarray(m['T'], np.int64); S = np.asarray(m['S'], np.float64)
U = a.skin_under; skinpt = (np.arange(len(P)) < U) if a.skin_part < 0 else (np.asarray(m['part']).reshape(-1).round().astype(int) == a.skin_part); skin = skinpt[I].all(1); M = np.array(G['matrixWorld'], float).reshape(4, 4).T; eye = (np.linalg.inv(M) @ np.r_[np.array(G['eye'], float), 1])[:3]   # the eye in the head's own frame
top = np.arange(len(P)); seen = {}
for i, p in enumerate(P): top[i] = seen.setdefault(tuple(np.round(p, 7)), i)
members = collections.defaultdict(list)
for i in range(len(P)): members[int(top[i])].append(i)
bx = [float(x) for x in a.box_mm.split(',')]; mm = P * 1000; inbox = (mm[:, 0] >= bx[0]) & (mm[:, 0] <= bx[3]) & (mm[:, 1] >= bx[1]) & (mm[:, 1] <= bx[4]) & (mm[:, 2] >= bx[2]) & (mm[:, 2] <= bx[5])
ec = collections.Counter(); adj = collections.defaultdict(set)
for t in I[skin]:
    x = [int(top[v]) for v in t]
    for e in ((x[0], x[1]), (x[1], x[2]), (x[2], x[0])): ec[tuple(sorted(e))] += 1; adj[e[0]].add(e[1]); adj[e[1]].add(e[0])
inb = {int(top[p]) for p in np.nonzero(skinpt & inbox)[0]}; border = sorted({v for e, c in ec.items() if c == 1 for v in e if v in inb})
dist = {p: 0 for p in border}; dq = collections.deque(border)
while dq:
    x = dq.popleft()
    for y in sorted(adj[x]):
        if y not in dist and dist[x] < max(a.edges, 2): dist[y] = dist[x] + 1; dq.append(y)
rim = skin & np.array([all(dist.get(int(top[v]), 99) <= 2 for v in t) for t in I])
def dots(Q):
    n = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]]); l = np.linalg.norm(n, axis=1); n = n / np.where(l > 0, l, 1)[:, None]; v = eye - Q[I].mean(1); v /= np.linalg.norm(v, axis=1)[:, None]; return (n * v).sum(1)
def lay(w, SS):
    Q = P.copy()
    for nm, x in w.items():
        if nm in names: Q = Q + x * SS[names.index(nm)]
    return Q
D0 = dots(P)
def counts(SS):
    o = {'rest': {'rimRowsBackToTheEye': int((rim & (D0 <= 0)).sum())}}
    for tk, w in G['ticks'].items():
        D = dots(lay(w, SS)); bk = rim & (D <= 0); x = mm[I].mean(1)[:, 0]
        o[tk] = {'rimRowsBackToTheEye': int(bk.sum()), 'ofThemFacingItAtRest': int((bk & (D0 > 0)).sum()), 'ofThoseAtRestXUnderMinus28Mm': int((bk & (D0 > 0) & (x < -28)).sum()), 'ofThoseAtRestXOver28Mm': int((bk & (D0 > 0) & (x > 28)).sum()),
                 'shapesOfTheTickNotInTheFile': [nm for nm in w if nm not in names]}
    return o
rep = {'tool': 'pipeline/heads/donnie/tripo/second_builder/rim_rides_with_the_skin_behind_it.py', 'toolSha256': sha(os.path.abspath(__file__)), 'in': {'name': os.path.basename(a.glb), 'sha256': sha(a.glb), 'bytes': os.path.getsize(a.glb)},
       'given': {'name': os.path.basename(a.given), 'sha256': sha(a.given)}, 'headDraw': {'points': len(P), 'triangles': len(I), 'shapes': len(names), 'skinPointsUnder': (U if a.skin_part < 0 else None), 'skinPointsOfPart': (a.skin_part if a.skin_part >= 0 else None), 'skinTriangles': int(skin.sum())},
       'rim': {'boxMm': bx, 'borderPoints': len(border), 'rimRows': int(rim.sum())}, 'before': counts(S)}
if not a.no_mend:
    want = [s for s in a.shapes.split(',') if s]; miss = [s for s in want if s not in names]
    if miss: sys.exit('the file does not carry ' + ', '.join(miss))
    free = sorted(p for p, d in dist.items() if d <= a.edges and abs(mm[p, 0]) >= a.ends_from_mm); S2 = S.copy(); per = {}
    for nm in want:
        k = names.index(nm); dw = {p: S[k][p].copy() for p in dist}
        for p in free:
            for y in adj[p]: dw.setdefault(y, S[k][y].copy())
        for _ in range(a.passes):
            new = {p: np.mean([dw[y] for y in sorted(adj[p])], axis=0) for p in free}; dw.update(new)
        for p in free:
            for i in members[p]:
                if skinpt[i]: S2[k][i] = dw[p]
        S2[k] = S2[k].astype(np.float32).astype(np.float64); mv = np.linalg.norm(S2[k] - S[k], axis=1) * 1000
        per[nm] = {'rowsChanged': int((mv > 0).sum()), 'greatestMoveMmAtWeight1': round(float(mv.max()), 3), 'atRow': int(mv.argmax())}
    rep['rule'] = {'shapes': want, 'edges': a.edges, 'endsFromMm': a.ends_from_mm, 'passes': a.passes, 'rimPointsMovedAsOne': len(free), 'rowsOfTheDrawTheyAre': int(sum(1 for p in free for i in members[p] if skinpt[i])), 'byShape': per,
                   'greatestMoveOfAnyRowMmAtWeight1': max(v['greatestMoveMmAtWeight1'] for v in per.values()),
                   'greatestMoveOfAnyRowMmLaidAtTheTicksWeights': {tk: round(float(np.linalg.norm(lay(w, S2) - lay(w, S), axis=1).max() * 1000), 3) for tk, w in G['ticks'].items()},
                   'rowsChangedOutsideTheNamedShapes': int(sum((np.abs(S2[i] - S[i]).max(1) > 0).sum() for i in range(len(names)) if names[i] not in want))}
    rep['after' if a.out else 'forecastAfter'] = counts(S2)
    if a.out:
        m2 = dict(m); m2['S'] = S2.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
        J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); same = lambda k: bytes(np.asarray(m3[k])) == bytes(np.asarray(m[k]))
        rep['out'] = {'name': os.path.basename(a.out), 'sha256': sha(a.out), 'bytes': os.path.getsize(a.out), 'draws': len(J3['meshes']), 'pointsInAllDraws': int(sum(J3['accessors'][x['primitives'][0]['attributes']['POSITION']]['count'] for x in J3['meshes'])),
                      'readAgain': {'restPointsSame': same('P'), 'normalsSame': same('N'), 'trianglesSame': same('T'), 'coloursSame': same('C') if 'C' in m else None, 'uvSame': same('UV') if 'UV' in m else None, 'shapeNamesSame': list(m3['names']) == names,
                                    'rowsDifferingOutsideTheNamedShapes': int(sum((np.abs(S3[i] - S[i]).max(1) > 0).sum() for i in range(len(names)) if names[i] not in want)),
                                    'rowsDifferingInTheNamedShapes': {nm: int((np.abs(S3[names.index(nm)] - S[names.index(nm)]).max(1) > 0).sum()) for nm in want},
                                    'namedShapesHoldWhatWasCounted': bool(all(np.array_equal(S3[names.index(nm)], S2[names.index(nm)]) for nm in want)),
                                    'otherDrawsSame': {x['name']: bool(all(bytes(np.asarray(glbedit.read(J3, B3, x['name'])[k])) == bytes(np.asarray(glbedit.read(J, B, x['name'])[k])) for k in ('P', 'N', 'T', 'S'))) for x in J['meshes'] if x['name'] != 'head'}},
                      'after': counts(S3)}
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k not in ('tool', 'toolSha256')}, indent=None)[:3000])
