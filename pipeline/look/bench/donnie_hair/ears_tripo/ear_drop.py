"""Take named triangles out of a piece, and the points that only they used (B1336 (1): the dark sliver in Sal's rough right concha).

    python3 -B ear_drop.py --ears <name>_ears.<tier>.npz --tris "a,b,c;d,e,f" [--json out.json]

Each triangle is named by its three points (any order); every triangle on those three points goes, its twin too (the same three points the other way round).
A point no triangle uses any more is taken out and the rest are numbered again (every row a point has: co, no, uv, side, chart, under, rim, weld, weldToHis,
skirt). Says the triangles and points taken out, their area, and whether a point taken out stood on a head point (the head point then has no partner).
"""
import sys, json, numpy as np
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); E = dict(np.load(arg['--ears'], allow_pickle=True)); tri = E['tri'].astype(np.int64); co = E['co'].astype(np.float64) * 1000.0; n = len(co)
want = [tuple(sorted(int(v) for v in p.split(','))) for p in arg['--tris'].split(';')]; key = [tuple(sorted(t)) for t in tri.tolist()]; out = np.array([k in want for k in key])
ar = np.linalg.norm(np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]]), axis=1) / 2
keep_t = tri[~out]; used = np.zeros(n, bool); used[keep_t.ravel()] = True; gone = np.nonzero(~used)[0]; new = np.cumsum(used) - 1
res = dict(tool='ear_drop.py', named=[list(w) for w in want], trianglesTakenOut=int(out.sum()), theirAreaMm2=[round(float(v), 1) for v in ar[out]], pointsTakenOut=gone.tolist(),
           thosePointsStoodOnHeadPoints=[int(E['weld'][q]) for q in gone if E['weld'][q] >= 0], pointsBefore=n, pointsAfter=int(used.sum()), trianglesBefore=int(len(tri)), trianglesAfter=int(len(keep_t)))
for k in list(E.keys()):
    if k in ('tri', 'said'): continue
    if hasattr(E[k], 'shape') and E[k].shape[:1] == (n,): E[k] = E[k][used]
E['tri'] = new[keep_t].astype(E['tri'].dtype); said = json.loads(str(E['said'])); said.setdefault('drop', []).append(res); E['said'] = json.dumps(said); np.savez(arg['--ears'], **E); print(json.dumps(res))
if '--json' in arg: json.dump(res, open(arg['--json'], 'w'), indent=1)
