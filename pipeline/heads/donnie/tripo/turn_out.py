"""turn_out.py: makes the head's draw fit for a one-sided material: what was seen from its back is turned, what is seen from both sides is
doubled, then the named material is marked one-sided (numpy).

    python3 turn_out.py --glb IN.glb --out OUT.glb --rows r1.json,r2.json,... --marks own:0,laid:6651,... [--draw head]
                        [--front-rows q1.json,...] [--material donnie_clay_face] [--report x.json]

--rows: the files backs_seen.py --rows-out wrote for IN.glb, one a face. A triangle is OPEN if in any of them it has a point that is seen
from its back with no facing triangle within that reader's --near-mm behind it; it is SEEN FROM THE FRONT if in any of them it is the
nearest and faces the pinhole at some point. --front-rows: more files of the same reader (more views) that are read for SEEN FROM THE
FRONT only: a triangle is not turned away from a view that is left out of the OPEN reading.

 - OPEN and never seen from the front: the triangle is TURNED (its winding the other way). The two-sided material lit it with its normal
   turned over; now each of its points keeps its normal where the normal agrees with the triangle's new facing and has it turned over
   where it does not. A point that also belongs to a triangle that is not turned and needs the other sign is doubled (every picture
   place, colour and shape move copied), so no other triangle's light changes.
 - OPEN and seen from the front: the triangle is DOUBLED: a second one, wound the other way, on points of its own with the normals turned
   over (what the two-sided material did for its back). It stands in the same kind's rows, after the kind's last row.
 - every other triangle: untouched. A triangle seen from the back within --near-mm of a facing one (a leaf of a fold over the skin) is
   not drawn any more from that side; the facing one behind it is.

--marks as in backs_seen.py; the report gives the marks as they stand after the doubling. Then --material loses its doubleSided word.
No rest point moves, no picture changes, no shape's move changes.
"""
import argparse, json, os, sys, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--marks', required=True)
ap.add_argument('--draw', default='head'); ap.add_argument('--front-rows', default=''); ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--report')
a = ap.parse_args()
J, B = glbedit.load(a.glb); before = hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(); m = glbedit.read(J, B, a.draw)
P = np.asarray(m['P'], float); N = np.asarray(m['N'], float).copy(); T = np.asarray(m['T']).reshape(-1, 3).copy(); S = np.asarray(m['S'], float) if m.get('S') is not None else None
marks = [(s.split(':')[0], int(s.split(':')[1])) for s in a.marks.split(',')]; kinds = [k for k, _ in marks]; kind = np.zeros(len(T), int)
for i, (_, r0) in enumerate(marks): kind[r0:] = i
opn = np.zeros(len(T), bool); frn = np.zeros(len(T), bool); faces = []
for f in a.rows.split(','):
    r = json.load(open(f))
    if r['triangles'] != len(T) or r['file'] != os.path.basename(a.glb): raise SystemExit(f + ' was not read from ' + a.glb)
    faces.append(r['face']); opn[[int(t) for t in r['open']]] = True; frn[[int(t) for t in r['front']]] = True
for f in [x for x in a.front_rows.split(',') if x]:
    r = json.load(open(f))
    if r['triangles'] != len(T) or r['file'] != os.path.basename(a.glb): raise SystemExit(f + ' was not read from ' + a.glb)
    frn[[int(t) for t in r['front']]] = True
turn = opn & ~frn; dbl = opn & frn

# TURNED
T[turn] = T[turn][:, [0, 2, 1]]; fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
neg_want = np.zeros(len(P), int); keep_want = np.zeros(len(P), int); corner_neg = np.zeros(T.shape, bool)
for t in range(len(T)):
    for k in range(3):
        p = T[t, k]
        if turn[t] and (N[p] * fn[t]).sum() < 0: neg_want[p] += 1; corner_neg[t, k] = True
        else: keep_want[p] += 1
in_place = (neg_want > 0) & (keep_want == 0); N[in_place] *= -1; twin = {}; src = []              # src: for every new point, the point it copies
n0 = len(P)


def copy_of(p):
    if p not in twin: twin[p] = n0 + len(src); src.append(p)
    return twin[p]


for t, k in zip(*np.nonzero(corner_neg)):
    if not in_place[T[t, k]]: T[t, k] = copy_of(int(T[t, k]))
n_split = len(src)
kept_normal = int((turn[:, None] & ~corner_neg).sum())

# DOUBLED
twin2 = {}; extra = {i: [] for i in range(len(kinds))}
for t in np.nonzero(dbl)[0]:
    tri = []
    for p in T[t][[0, 2, 1]]:
        p = int(p)
        if p not in twin2: twin2[p] = n0 + len(src); src.append(p)
        tri.append(twin2[p])
    extra[kind[t]].append(tri)
src = np.array(src, int); sign = np.ones(len(src))
if len(src):
    sign[:] = -1.0                                             # both the split points and the doubles' points carry the normal turned over
    P2 = np.concatenate([P, P[src]]); N2 = np.concatenate([N, N[src] * sign[:, None]])
else: P2, N2 = P, N
segs = []; new_marks = []; row = 0
for i, (k, r0) in enumerate(marks):
    r1 = marks[i + 1][1] if i + 1 < len(marks) else len(T); seg = [T[r0:r1]] + ([np.array(extra[i], int)] if extra[i] else []); new_marks.append((k, row)); row += sum(len(s) for s in seg); segs += seg
T2 = np.concatenate(segs)
m2 = dict(m); m2['P'] = P2; m2['N'] = N2; m2['T'] = T2.reshape(-1)
for key in ('UV', 'C', 'part'):
    if m.get(key) is not None and len(src): v = np.asarray(m[key]); m2[key] = np.concatenate([v, v[src]])
if S is not None and len(src): m2['S'] = np.concatenate([S, S[:, src]], axis=1)
J, B = glbedit.replace(J, B, a.draw, m2)
was = None
for mat in J['materials']:
    if mat['name'] == a.material: was = bool(mat.get('doubleSided', False)); mat.pop('doubleSided', None)
if was is None: raise SystemExit('no material ' + a.material)
glbedit.save(a.out, J, B); by = lambda mask: {k: int((mask & (kind == i)).sum()) for i, k in enumerate(kinds) if (mask & (kind == i)).any()}
rep = dict(tool='turn_out.py', file=os.path.basename(a.out), sha256Before=before, facesRead=faces, draw=a.draw,
           open=by(opn), turned=by(turn), doubled=by(dbl),
           turnedTriangles=dict(cornersWhoseNormalIsKept=kept_normal, pointsWhoseNormalIsTurnedOverInPlace=int(in_place.sum()), pointsDoubledWithTheNormalTurnedOver=int(n_split)),
           pointsMadeForTheDoubles=int(len(src) - n_split), points=dict(before=int(n0), after=int(len(P2))), triangles=dict(before=int(len(T)), after=int(len(T2))),
           rowsBefore=dict(marks), rowsNow=dict(new_marks), material={a.material: dict(was='two-sided' if was else 'one-sided', now='one-sided')},
           toUndo=dict(note='rows and points as they stood in the file before: the turned triangles, the doubled ones, the points whose normal was turned over in place, and for every made point the point it copies (the first %d are the turned triangles\' own, the rest the doubles\')' % n_split,
                       turnedRows=[int(t) for t in np.nonzero(turn)[0]], doubledRows=[int(t) for t in np.nonzero(dbl)[0]], normalTurnedInPlace=[int(p) for p in np.nonzero(in_place)[0]], madePointCopies=[int(p) for p in src]),
           bytes=os.path.getsize(a.out), sha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
