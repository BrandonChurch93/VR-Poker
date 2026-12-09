#!/usr/bin/env python3
"""step_points_at_named_triangles.py: ONE print of what a step between two head files does to the points of named triangles of one
draw (B5170 (2): which shape, how many points, how far). Read only; numpy and glbio. It builds nothing and judges nothing.

    python3 -B second_builder/step_points_at_named_triangles.py --a BEFORE.glb --b AFTER.glb [--draw head] --triangles 10224,9868,..
        [--beside 9764,..] [--weights '{"jawOpen":0.6,..}'] [--says "words"] --out PRINT.json
        [--by-points "10224=1705,1704,1845;9868=.."] [--beside-by-points "..."]

--by-points, --beside-by-points: triangles given by their three points of THIS draw, under a name (for triangle numbers that are rows
of another file's index, as the fitted file's, whose points under some number are this file's points of the same number); the print
says for each whether those three points are a triangle of BEFORE and of AFTER.

A triangle n is rows 3n, 3n+1, 3n+2 of the draw's index (the first primitive), read on BEFORE and on AFTER (the print says whether
the two files hold the same three points there). For the points of the named triangles (--triangles, and --beside told apart):
- the rest place in both files (mm, the file's own frame) and whether it differs;
- every shape whose POSITION rows differ between the files ANYWHERE in the draw: how many points of the whole draw differ and by how
  much at most; of the named points how many differ, each one's delta before and after (mm), the change's length, and the change
  along the triangle's own rest normal in BEFORE (+ is outward by the winding);
- with --weights: each named point's laid place rest + sum(weight * delta) in both files, the move between them (mm; its length, its
  x, y, z, and its part along the named triangles' mean rest normal), and which shape gives the most of it.
"""
import argparse, hashlib, json, numpy as np, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
ap = argparse.ArgumentParser()
for k in ('a', 'b', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--triangles', default=''); ap.add_argument('--by-points', default=''); ap.add_argument('--beside-by-points', default='')
ap.add_argument('--draw', default='head'); ap.add_argument('--beside', default=''); ap.add_argument('--weights', default=''); ap.add_argument('--says', default='')
a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def load(p):
    J, B = glbio.load(p); m = [m for m in J['meshes'] if m['name'] == a.draw][0]; q = m['primitives'][0]
    pos = glbio.acc(J, B, q['attributes']['POSITION']).astype(np.float64); idx = glbio.acc(J, B, q['indices']).astype(np.int64).reshape(-1, 3)
    names = m.get('extras', {}).get('targetNames', []); sh = {names[i]: glbio.acc(J, B, t['POSITION']).astype(np.float64) for i, t in enumerate(q.get('targets', [])) if 'POSITION' in t}
    return pos, idx, sh
PA, IA, SA = load(a.a); PB, IB, SB = load(a.b)
T = [int(x) for x in a.triangles.split(',') if x]; Bs = [int(x) for x in a.beside.split(',') if x]
byp = lambda t: [(x.split('=')[0], [int(v) for v in x.split('=')[1].split(',')]) for x in t.split(';') if x]; TP, BP = byp(a.by_points), byp(a.beside_by_points); W = json.loads(a.weights) if a.weights else {}
mm = lambda v: round(float(v) * 1000, 3); v3 = lambda v: [mm(x) for x in v]
def nrm(P, tri):
    n = np.cross(P[tri[1]] - P[tri[0]], P[tri[2]] - P[tri[0]]); l = np.linalg.norm(n); return n / l if l > 0 else n
res = {'tool': 'pipeline/heads/donnie/tripo/second_builder/step_points_at_named_triangles.py', 'toolSha256': sha(os.path.abspath(__file__)), 'says': a.says,
       'before': {'file': os.path.basename(a.a), 'sha256': sha(a.a), 'bytes': os.path.getsize(a.a)}, 'after': {'file': os.path.basename(a.b), 'sha256': sha(a.b), 'bytes': os.path.getsize(a.b)},
       'draw': a.draw, 'points': [len(PA), len(PB)], 'triangles': [len(IA), len(IB)], 'indexEqual': bool(IA.shape == IB.shape and np.array_equal(IA, IB)),
       'restPointsThatDiffer': int((np.abs(PA - PB).max(1) > 0).sum()) if PA.shape == PB.shape else None, 'named': [], 'weights': W}
if PA.shape != PB.shape: sys.exit('the two files hold different numbers of points in the draw; no print')
pts = {}; meanN = np.zeros(3)
for kind, L in (('named', T), ('beside', Bs)):
    for t in L:
        ta, tb = IA[t].tolist(), IB[t].tolist(); n = nrm(PA, ta); res['named'].append({'triangle': t, 'kind': kind, 'pointsBefore': ta, 'pointsAfter': tb, 'samePoints': ta == tb, 'restNormalBefore': [round(float(x), 4) for x in n], 'restMiddleMm': v3(PA[ta].mean(0))})
        if kind == 'named': meanN += n
        for p in ta: pts.setdefault(p, {'kind': kind, 'normal': n})
for kind, L in (('named', TP), ('beside', BP)):
    for name, tp in L:
        if len(tp) != 3 or max(tp) >= len(PA): sys.exit(f'triangle {name}: three points of the draw are asked for')
        n = nrm(PA, tp); res['named'].append({'triangle': name, 'kind': kind, 'givenByItsPoints': tp, 'isATriangleOfBefore': bool((np.sort(IA, 1) == np.sort(np.array(tp))).all(1).any()), 'isATriangleOfAfter': bool((np.sort(IB, 1) == np.sort(np.array(tp))).all(1).any()),
                             'restNormalBefore': [round(float(x), 4) for x in n], 'restMiddleMm': v3(PA[tp].mean(0))})
        if kind == 'named': meanN += n
        for p in tp:
            if p not in pts or (kind == 'named' and pts[p]['kind'] == 'beside'): pts[p] = {'kind': kind, 'normal': n}
meanN = meanN / max(np.linalg.norm(meanN), 1e-12); res['meanRestNormalOfTheNamedTriangles'] = [round(float(x), 4) for x in meanN]
P = sorted(pts); res['namedPoints'] = P; res['namedPointsCount'] = {'all': len(P), 'ofTheNamedTriangles': sum(1 for p in P if pts[p]['kind'] == 'named')}
res['rest'] = [{'point': p, 'kind': pts[p]['kind'], 'beforeMm': v3(PA[p]), 'afterMm': v3(PB[p]), 'movedMm': mm(np.linalg.norm(PB[p] - PA[p]))} for p in P]
res['shapesThatDiffer'] = {}; res['shapesOnlyInOne'] = sorted(set(SA) ^ set(SB))
for s in sorted(set(SA) & set(SB)):
    d = SB[s] - SA[s]; l = np.linalg.norm(d, axis=1)
    if not (l > 0).any(): continue
    rows = [{'point': p, 'kind': pts[p]['kind'], 'deltaBeforeMm': mm(np.linalg.norm(SA[s][p])), 'deltaAfterMm': mm(np.linalg.norm(SB[s][p])), 'changeMm': mm(l[p]), 'changeXYZMm': v3(d[p]),
             'changeAlongItsTrianglesRestNormalMm': mm(d[p] @ pts[p]['normal'])} for p in P]
    ch = [r for r in rows if r['changeMm'] > 0]
    res['shapesThatDiffer'][s] = {'pointsOfTheDrawThatDiffer': int((l > 0).sum()), 'mostMmInTheDraw': mm(l.max()), 'namedPointsThatDiffer': len(ch), 'ofNamedPoints': len(P),
                                  'mostMmAmongTheNamed': max([r['changeMm'] for r in rows] or [0]), 'medianMmAmongTheNamedThatDiffer': mm(np.median([r['changeMm'] for r in ch]) / 1000) if ch else 0, 'rows': rows}
if W:
    lay = lambda Pp, S: Pp + sum(w * S[s] for s, w in W.items() if s in S)
    LA, LB = lay(PA, SA), lay(PB, SB); res['weightsNamedNoShapeOf'] = sorted(s for s in W if s not in SA or s not in SB); rows = []
    for p in P:
        m = LB[p] - LA[p]; by = {s: mm(np.linalg.norm(W[s] * (SB[s][p] - SA[s][p]))) for s in W if s in SA and s in SB}; top = max(by, key=by.get) if by else None
        rows.append({'point': p, 'kind': pts[p]['kind'], 'laidBeforeMm': v3(LA[p]), 'laidAfterMm': v3(LB[p]), 'moveMm': mm(np.linalg.norm(m)), 'moveXYZMm': v3(m), 'moveAlongTheMeanRestNormalMm': mm(m @ meanN),
                     'mostOfItByShape': top if top and by[top] > 0 else None, 'byShapeMm': {s: v for s, v in by.items() if v > 0}})
    mv = [r for r in rows if r['moveMm'] > 0]
    res['laidAtTheWeights'] = {'namedPointsThatMove': len(mv), 'ofNamedPoints': len(P), 'mostMm': max([r['moveMm'] for r in rows] or [0]), 'medianMmOfThoseThatMove': mm(np.median([r['moveMm'] for r in mv]) / 1000) if mv else 0,
                               'meanMoveXYZMm': v3(np.mean([np.array(r['moveXYZMm']) / 1000 for r in rows], axis=0)), 'meanMoveAlongTheMeanRestNormalMm': mm(np.mean([r['moveAlongTheMeanRestNormalMm'] for r in rows]) / 1000), 'rows': rows}
json.dump(res, open(a.out, 'w'), indent=1)
print(f"{a.draw}: before {res['before']['sha256'][:8]} after {res['after']['sha256'][:8]}; index equal {res['indexEqual']}; rest points that differ {res['restPointsThatDiffer']}; named points {len(P)} ({res['namedPointsCount']['ofTheNamedTriangles']} of the named triangles); mean rest normal {res['meanRestNormalOfTheNamedTriangles']}")
for s, r in res['shapesThatDiffer'].items(): print(f"  shape {s}: {r['pointsOfTheDrawThatDiffer']} points of the draw differ, most {r['mostMmInTheDraw']} mm; of the named {r['namedPointsThatDiffer']} of {r['ofNamedPoints']}, most {r['mostMmAmongTheNamed']} mm, median {r['medianMmAmongTheNamedThatDiffer']} mm")
if W:
    r = res['laidAtTheWeights']; print(f"  laid at the weights: {r['namedPointsThatMove']} of {r['ofNamedPoints']} named points move, most {r['mostMm']} mm, median {r['medianMmOfThoseThatMove']} mm; mean move x, y, z {r['meanMoveXYZMm']} mm; along the mean rest normal {r['meanMoveAlongTheMeanRestNormalMm']} mm; no shape of that name: {res['weightsNamedNoShapeOf']}")
