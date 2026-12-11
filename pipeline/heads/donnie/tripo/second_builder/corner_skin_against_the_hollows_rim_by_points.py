#!/usr/bin/env python3
"""corner_skin_against_the_hollows_rim_by_points.py (second builder, Dec 11; B6330 (3)): A READ BY ARITHMETIC ON ONE FILE, no draw.
The second mouth's paper b6321 names 13 points of the head's skin beside the mouth corners on a fitted film head and asks: can that
corner skin stand behind the hollow's rim at the hold? This reader says, by points alone, where each named point stands against the rim.

THE RIM (the paper's "lip line"): the points of the draw "head" with _PART 0 that share a rest place with a point of _PART --hollow
(5: the fitted piece's hollow). Its corners: the rim's points of least and greatest rest x. THE LOOP: the skin's own edge (an edge
that belongs to one skin triangle alone; points that share a rest place are one place) walked round from a rim place; the reader
stops if that is not one plain closed loop through every rim place. Places of the loop that are no rim place (the skin's edge
where no point of the hollow shares its rest place) are counted and named.
AT EACH FACE (rest, and each --face NAME=JSON of shape weights) the head's points are moved by the file's own shapes and, for each
named point, written:
  placeMm                         x, y, z (the file's: +x his left, +y up, +z the face's forward)
  underItsCornerMm                the corner's y less the point's y (its side's corner)
  outsideItsCornerMm              how far beyond its corner's x toward the cheek (under 0: inside the corner)
  nearestRimPoint, thereMm        the rim's nearest point in space; z less that point's z (above 0: the named point stands BEFORE
                                  the rim along +z; under 0: BEHIND it), and how far aside in x,y
  rimAtItsPlaceFromTheFront       the rim's loop seen along -z (x,y alone): the nearest place on the loop's line, how far aside, z
                                  less the loop's z there, and whether the point's x,y falls INSIDE the loop (in the opening)
  hopsFromTheRim                  the fewest skin edges to a rim point
  zLeadByShapeMm                  for the nearest rim point at that face: each shape's share of (z less the rim point's z), weight
                                  times (the shape's z move of the named point less its z move of the rim point); and at rest
--beside OTHER.glb: said too, whether the skin (_PART 0) of OTHER's draw "head" is this file's skin: the count of skin points in
both, and the greatest difference in mm at rest and in each shape the faces name (so a reading on this file can be held to be one of
OTHER's skin).
It is arithmetic along the file's own axes; the head's turn in the room is not in it, so "before" and "behind" are the file's +z and
not an eye's ray. It names no bar, judges nothing, changes no file and writes valid JSON.

    python3 -B corner_skin_against_the_hollows_rim_by_points.py --glb FITTED.film.glb --points 1333,1556,... --face hold='{"jawOpen":0.6,..}' [--face peak=..] [--hollow 5] --says WORDS --out r.json
"""
import argparse, collections, hashlib, json, os, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--points', required=True); ap.add_argument('--face', action='append', default=[]); ap.add_argument('--hollow', type=int, default=5)
ap.add_argument('--glbio', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); ap.add_argument('--beside'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sys.path.insert(0, a.glbio); import glbio
J, B = glbio.load(a.glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = m['primitives'][0]
rest = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); names = m['extras']['targetNames']
part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int); F = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3)
key = lambda p: tuple(np.round(p * 1e5).astype(int)); hol = set(key(p) for p in rest[part == a.hollow])
rim = [i for i in range(len(rest)) if part[i] == 0 and key(rest[i]) in hol]; rimset = set(rim)
faces = {'rest': {}}; faces.update({f.split('=', 1)[0]: json.loads(f.split('=', 1)[1]) for f in a.face})
used = sorted(set(k for f in faces.values() for k in f)); T = {k: glbio.acc(J, B, pr['targets'][names.index(k)]['POSITION']).astype(float) for k in used}
skinF = F[(part[F] == 0).all(1)]
# skin points that share a rest place are one place for the hops (a seam's two points)
pid = {}; place = np.array([pid.setdefault(key(p), len(pid)) for p in rest]); adj = collections.defaultdict(set)
for t in skinF:
    for i in range(3):
        u, v = int(place[t[i]]), int(place[t[(i + 1) % 3]])
        if u != v: adj[u].add(v); adj[v].add(u)
hop = {int(place[i]): 0 for i in rim}; q = collections.deque(hop)
while q:
    u = q.popleft()
    for v in adj[u]:
        if v not in hop: hop[v] = hop[u] + 1; q.append(v)
# the loop: the skin's own edge (an edge of one skin triangle alone) between two rim places, walked round; it must be one plain loop
rimPlaces = set(int(place[i]) for i in rim); repOf = {}
for i in rim: repOf.setdefault(int(place[i]), i)
cnt = collections.Counter()
for t in skinF:
    for i in range(3):
        u, v = int(place[t[i]]), int(place[t[(i + 1) % 3]])
        if u != v: cnt[tuple(sorted((u, v)))] += 1
ladj = collections.defaultdict(list)
for (u, v), c in cnt.items():
    if c == 1: ladj[u].append(v); ladj[v].append(u)
st = min(rimPlaces)
if any(len(ladj[u]) != 2 for u in rimPlaces): sys.exit('a rim place does not lie on the skin edge with two neighbours')
walk = [st, ladj[st][0]]
while True:
    if len(ladj[walk[-1]]) != 2 or len(walk) > len(rest): sys.exit('the skin edge through the rim is not one plain closed loop')
    nx = [v for v in ladj[walk[-1]] if v != walk[-2]][0]
    if nx == st: break
    walk.append(nx)
if not rimPlaces <= set(walk): sys.exit('the loop walked holds %d of the %d rim places' % (len(rimPlaces & set(walk)), len(rimPlaces)))
offRim = [u for u in walk if u not in rimPlaces]; edges = walk
for i in range(len(rest)): repOf.setdefault(int(place[i]), i) if part[i] == 0 else None
order = [repOf[u] for u in walk]; N = len(order)
cL = min(rim, key=lambda i: rest[i, 0]); cR = max(rim, key=lambda i: rest[i, 0])
pts = [int(x) for x in a.points.split(',')]; assert all(part[p] == 0 for p in pts), 'a named point is not skin (_PART 0)'
def inside(x, y, P):  # x,y inside the closed line P (n,2)
    n = len(P); c = False
    for i in range(n):
        x1, y1 = P[i]; x2, y2 = P[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1): c = not c
    return c
r3 = lambda v: [round(float(x), 2) for x in v]
doc = dict(tool='pipeline/heads/donnie/tripo/second_builder/corner_skin_against_the_hollows_rim_by_points.py', says=a.says, how=__doc__.split('\n\n    python3')[0],
           checkout=dict(commit=subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip(),
                         filesThatDifferFromTheCommit=len(subprocess.run(['git', 'status', '--short'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.splitlines())),
           glb=dict(path=a.glb, sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), headDrawsPoints=int(len(rest)), headDrawsTriangles=int(len(F)), skinPoints=int((part == 0).sum()), partsCount={str(k): int(v) for k, v in sorted(collections.Counter(part.tolist()).items())}),
           hollowPart=a.hollow, rim=dict(points=len(rim), places=len(set(int(place[i]) for i in rim)), loopsPlaces=N, loopsPlacesThatAreNoRimPlace=[dict(point=int(repOf[u]), restMm=r3(rest[repOf[u]] * 1000)) for u in offRim],
                                         cornerHisRight=dict(point=int(cL), restMm=r3(rest[cL] * 1000)), cornerHisLeft=dict(point=int(cR), restMm=r3(rest[cR] * 1000))),
           faces=faces, points={})
for fn, sh in faces.items():
    P = rest.copy()
    for k, w in sh.items(): P = P + w * T[k]
    P = P * 1000; R = P[order]; R2 = R[:, :2]
    for p in pts:
        side = 'hisRight' if rest[p, 0] < 0 else 'hisLeft'; c = cL if side == 'hisRight' else cR; sgn = -1 if side == 'hisRight' else 1
        d = np.linalg.norm(P[rim] - P[p], axis=1); j = rim[int(d.argmin())]
        # the nearest place on the loop's line, seen from the front
        best = None
        for i in range(N):
            A2, B2 = R2[i], R2[(i + 1) % N]; ab = B2 - A2; t = 0.0 if (ab @ ab) == 0 else float(np.clip((P[p, :2] - A2) @ ab / (ab @ ab), 0, 1)); q2 = A2 + t * ab; dd = float(np.linalg.norm(P[p, :2] - q2))
            if best is None or dd < best[0]: best = (dd, float(R[i, 2] + t * (R[(i + 1) % N, 2] - R[i, 2])), int(order[i]), int(order[(i + 1) % N]))
        lead = {'rest': round(float((rest[p, 2] - rest[j, 2]) * 1000), 2)}
        for k, w in sh.items(): lead[k] = round(float(w * (T[k][p, 2] - T[k][j, 2]) * 1000), 2)
        e = dict(placeMm=r3(P[p]), underItsCornerMm=round(float(P[c, 1] - P[p, 1]), 2), outsideItsCornerMm=round(float(sgn * (P[p, 0] - P[c, 0])), 2),
                 nearestRimPoint=int(j), thereMm=dict(away=round(float(d.min()), 2), zLessTheRims=round(float(P[p, 2] - P[j, 2]), 2), asideInXY=round(float(np.linalg.norm(P[p, :2] - P[j, :2])), 2)),
                 rimAtItsPlaceFromTheFront=dict(betweenRimPoints=[best[2], best[3]], asideMm=round(best[0], 2), zLessTheLoops=round(float(P[p, 2] - best[1]), 2), insideTheLoop=bool(inside(P[p, 0], P[p, 1], R2))),
                 zLeadByShapeMm=lead)
        doc['points'].setdefault(str(p), dict(side=side, restMm=r3(rest[p] * 1000), hopsFromTheRim=int(hop.get(int(place[p]), -1)), faces={}))['faces'][fn] = e
if a.beside:
    J2, B2 = glbio.load(a.beside); m2 = [x for x in J2['meshes'] if x['name'] == 'head'][0]; p2 = m2['primitives'][0]; n2 = m2['extras']['targetNames']
    q2 = glbio.acc(J2, B2, p2['attributes']['_PART']).reshape(-1).round().astype(int); r2 = glbio.acc(J2, B2, p2['attributes']['POSITION']).astype(float); s1 = part == 0; s2 = q2 == 0
    e = dict(path=a.beside, sha256=hashlib.sha256(open(a.beside, 'rb').read()).hexdigest(), skinPoints=int(s2.sum()), thisFilesSkinPoints=int(s1.sum()))
    if s1.sum() == s2.sum():
        e['greatestDifferenceMm'] = {'rest': round(float(np.abs(rest[s1] - r2[s2]).max() * 1000), 4)}
        for k in used: e['greatestDifferenceMm'][k] = round(float(np.abs(T[k][s1] - glbio.acc(J2, B2, p2['targets'][n2.index(k)]['POSITION']).astype(float)[s2]).max() * 1000), 4)
    doc['besideAnotherFilesSkin'] = e; print('beside', e['sha256'][:8], 'skin points', e['skinPoints'], 'this', e['thisFilesSkinPoints'], 'greatest difference mm', json.dumps(e.get('greatestDifferenceMm')))
json.dump(doc, open(a.out, 'w'), indent=1)
print('glb', doc['glb']['sha256'][:8], 'points', len(rest), 'triangles', len(F), 'parts', doc['glb']['partsCount'], '| rim', len(rim), 'points; corners', cL, r3(rest[cL] * 1000), cR, r3(rest[cR] * 1000), '| the loop:', N, 'places, of them no rim place:', [int(repOf[u]) for u in offRim])
for fn in faces:
    print(fn, json.dumps(faces[fn]))
    for p in pts:
        e = doc['points'][str(p)]; f = e['faces'][fn]
        print('  %5d %s hops %d | under corner %6.2f outside %6.2f | nearest rim %5d away %5.2f z less %6.2f aside %5.2f | from front: aside %5.2f z less %6.2f inside %s' % (p, e['side'][3:], e['hopsFromTheRim'], f['underItsCornerMm'], f['outsideItsCornerMm'], f['nearestRimPoint'], f['thereMm']['away'], f['thereMm']['zLessTheRims'], f['thereMm']['asideInXY'], f['rimAtItsPlaceFromTheFront']['asideMm'], f['rimAtItsPlaceFromTheFront']['zLessTheLoops'], f['rimAtItsPlaceFromTheFront']['insideTheLoop']))
