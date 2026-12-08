"""doubles_read.py: which triangles of a head's draw lie twice in one place, and where (numpy).

    python3 doubles_read.py --glb TIER.glb [--mesh head] [--marks own:0,lining0:7519,laid:7549,lining:7632,bag:8721,hair:9163] [--weld-mm 0.001] [--report x.json]

WHY: B1522 (6) asks where the doubled triangles of Donnie's rough skin lie and whether they are by design.
WHAT IT READS, nothing is written to the file:
 - the draw's points are welded by place at rest (rounded to --weld-mm); a triangle's place is its three welded points, order left out;
 - a PLACE HELD TWICE is a place with two or more triangles; of those, TURNED means one winds the other way (a sheet and its turned copy,
   which is what a one-sided material needs to be met from both sides), SAME means both wind one way;
 - a triangle with two corners in one welded place has no area at rest (FOLDED SHUT); for each such row every shape of the file is added
   alone at 1 and read twice: whether its three corners then stand in three places (cornersPartInSomeShape), and whether its area is then
   over 0.000001 mm2 (areaInSomeShape; three corners parted along one line have none), so rows that open are told from rows that never do;
 - each count is given by part: the rows between two marks (--marks NAME:FIRST_ROW, in order; the last part runs to the draw's end), and
   for the hair by where it lies in the head's frame (mm; x his left, y up, z forward).
"""
import argparse, json
import numpy as np
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--marks', default='own:0')
ap.add_argument('--weld-mm', type=float, default=0.001); ap.add_argument('--report'); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, a.mesh); T = np.asarray(m['T']).reshape(-1, 3); P = np.asarray(m['P'], np.float64) * 1000.0
S = np.asarray(m['S'], np.float64) * 1000.0 if 'S' in m else np.zeros((0,) + P.shape); names = list(m.get('names', []))
marks = [(s.split(':')[0], int(s.split(':')[1])) for s in a.marks.split(',')]; ends = [f for _, f in marks[1:]] + [len(T)]
part = np.empty(len(T), object)
for (n, f), e in zip(marks, ends): part[f:e] = n
_, w = np.unique(np.round(P / a.weld_mm).astype(np.int64), axis=0, return_inverse=True); w = w.reshape(-1); W = w[T]
folded = (W[:, 0] == W[:, 1]) | (W[:, 1] == W[:, 2]) | (W[:, 0] == W[:, 2])
def even(t):  # the winding's sign: whether the corners in their order are an even turn of the sorted corners
    s = np.argsort(t, 1, kind='stable'); return ((s[:, 1] - s[:, 0]) % 3) == 1
key = np.sort(W, 1); ev = even(W); places = {}
for r in np.nonzero(~folded)[0]: places.setdefault(tuple(key[r]), []).append(int(r))
twice = {k: v for k, v in places.items() if len(v) > 1}
turned = {k: v for k, v in twice.items() if len(set(bool(ev[r]) for r in v)) == 2}; same = {k: v for k, v in twice.items() if k not in turned}
def by_part(rows):
    out = {}
    for r in rows: out[part[r]] = out.get(part[r], 0) + 1
    return out
def area(Q, rows): return 0.5 * np.linalg.norm(np.cross(Q[T[rows, 1]] - Q[T[rows, 0]], Q[T[rows, 2]] - Q[T[rows, 0]]), axis=1)
copies = [r for v in twice.values() for r in v[1:]]; firsts = [v[0] for v in twice.values()]
fr = np.nonzero(folded)[0]; opens = np.zeros(len(fr), bool); widest = np.zeros(len(fr)); parts_ = np.zeros(len(fr), bool)
for k in range(len(S)):
    Q = P + S[k]; ar = area(Q, fr); opens |= ar > 1e-6; widest = np.maximum(widest, ar); t = Q[T[fr]]
    parts_ |= np.minimum(np.minimum(np.linalg.norm(t[:, 0] - t[:, 1], axis=1), np.linalg.norm(t[:, 1] - t[:, 2], axis=1)), np.linalg.norm(t[:, 0] - t[:, 2], axis=1)) > a.weld_mm
hair = [v[0] for v in twice.values() if part[v[0]] == 'hair']; c = P[T[hair]].mean(1) if hair else np.zeros((0, 3))
out = {
    'is': 'doubles_read.py: triangles of one draw that lie twice in one place at rest, by part; nothing is written', 'glb': a.glb, 'mesh': a.mesh,
    'weldMm': a.weld_mm, 'points': int(len(P)), 'weldedPlaces': int(w.max() + 1), 'triangles': int(len(T)), 'marks': dict(marks),
    'trianglesByPart': by_part(range(len(T))),
    'placesHeldTwice': {'places': len(twice), 'triangles': int(sum(len(v) for v in twice.values())), 'copiesOverTheFirst': len(copies),
                        'turned': {'places': len(turned), 'byPartOfTheFirst': by_part([v[0] for v in turned.values()])},
                        'sameWinding': {'places': len(same), 'byPartOfTheFirst': by_part([v[0] for v in same.values()]), 'rows': [v for v in same.values()][:40]},
                        'copiesByPart': by_part(copies), 'firstsByPart': by_part(firsts), 'heldMoreThanTwice': int(sum(len(v) > 2 for v in twice.values())),
                        'copyInAnotherPartThanItsFirst': int(sum(part[v[0]] != part[r] for v in twice.values() for r in v[1:]))},
    'hairsPlacesHeldTwice': {'places': len(hair), 'atTheBackBelowYMinus60': int(((c[:, 2] < 0) & (c[:, 1] < -60)).sum()), 'inFrontZOver40': int((c[:, 2] > 40).sum()),
                             'theRest': int(len(hair) - ((c[:, 2] < 0) & (c[:, 1] < -60)).sum() - (c[:, 2] > 40).sum()),
                             'box': {'xMm': [round(float(c[:, 0].min()), 1), round(float(c[:, 0].max()), 1)], 'yMm': [round(float(c[:, 1].min()), 1), round(float(c[:, 1].max()), 1)], 'zMm': [round(float(c[:, 2].min()), 1), round(float(c[:, 2].max()), 1)]} if hair else None},
    'foldedShutAtRest': {'triangles': int(folded.sum()), 'byPart': by_part(fr), 'cornersPartInSomeShape': int(parts_.sum()), 'cornersNeverPart': int((~parts_).sum()), 'rowsWhoseCornersNeverPart': [int(r) for r in fr[~parts_]][:40],
                         'areaInSomeShape': int(opens.sum()), 'noAreaInAnyShapeAlone': int((~opens).sum()), 'ofThoseByPart': by_part(fr[~opens]),
                         'mostAreaInAShapeMm2': {'middle': round(float(np.median(widest)), 4), 'most': round(float(widest.max()), 3)}, 'shapesTried': len(S)},
    'ifTheDoubledPartsWereTwoSidedByMaterial': {'trianglesThatComeBack': len(copies), 'byPart': by_part(copies)},
}
print(json.dumps(out, indent=1))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
