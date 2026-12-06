"""Give the two triangles of a weld-strip pair (one large triangle and its twin) other work: two small triangles that shut the slit the large one stood before
(B1336 (1): the dark sliver in Sal's rough right concha). No triangle and no point more.

    python3 -B ear_refan.py --ears <name>_ears.<tier>.npz --twin a,b,c [--one 1] --as "p,q,r;s,t,u" [--onto "m:a,b:0.2;..."] [--yaws 0,-35,35,...] [--json out.json]

MEASURED cause on Sal's rough piece: the weld's strip is a fan from one rim point at the lobe's foot to the thinned head's edge points behind the ear. The
last triangle of the fan (and its twin) is 1,325 mm2: it runs from behind the ear to a head edge point that lies under the ear's bowl, and so stands up to
4.4 mm before the bowl's floor beside the ear canal as a flat pane with a straight edge. All it shuts is a slit of about 32 mm2 behind the ear, between the
head's edge and the piece's rim.

--twin   the pair's three points (both triangles on them are found; it is an error if there are not exactly two; with --one 1 exactly one, where the
         twin has had other work already, and --as names one triangle)
--as     the two triangles that take their rows. Each is wound so that it faces the eye from the side of its ear (the head's stuff is one-sided); its
         facing at every --yaws view is said (n.v < 0: drawn there)
--onto   m:a,b:d  the piece's point m (not welded) is set on the nearest place of the line a-b and d mm past it, so that an edge of the new triangles
         that passes a rim point leaves no gap there. Its move is said.
"""
import sys, json, numpy as np
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); E = dict(np.load(arg['--ears'], allow_pickle=True)); tri = E['tri'].copy(); co = E['co'].astype(np.float64) * 1000.0
old = sorted(int(v) for v in arg['--twin'].split(',')); idx = [i for i in range(len(tri)) if sorted(tri[i].tolist()) == old]; ONE = arg.get('--one', '0') == '1'; assert len(idx) == (1 if ONE else 2), 'the pair (or, with --one 1, the one triangle) was not found: %r' % idx
new = [[int(v) for v in s.split(',')] for s in arg['--as'].split(';')]; assert len(new) == len(idx); yaws = [float(v) for v in arg.get('--yaws', '0,-35,35,14,44,74,-29.1,29.05').split(',')]
s = int(E['side'][old[0]]); sg = 1.0 if s == 0 else -1.0; p = co[old]; was = round(float(np.linalg.norm(np.cross(p[1] - p[0], p[2] - p[0])) / 2), 1); moved = []
for m in [v for v in arg.get('--onto', '').split(';') if v]:
    q, ab, d = m.split(':'); q = int(q); i, j = [int(v) for v in ab.split(',')]; assert E['weld'][q] < 0; u = co[j] - co[i]; t = float(np.clip((co[q] - co[i]) @ u / (u @ u), 0, 1)); on = co[i] + t * u; w = on - co[q]; L = float(np.linalg.norm(w))
    to = on + w / max(L, 1e-9) * float(d); moved.append(dict(point=q, ontoTheLine=[i, j], pastMm=float(d), was=[round(float(v), 2) for v in co[q]], now=[round(float(v), 2) for v in to], movedMm=round(float(np.linalg.norm(to - co[q])), 2))); co[q] = to
tris = []
for i, t in zip(idx, new):
    def nv(t_):
        q = co[t_]; n = np.cross(q[1] - q[0], q[2] - q[0]); return n, [round(float(n @ np.array([-sg * np.cos(np.radians(y)), 0, -np.sin(np.radians(y))]) / max(np.linalg.norm(n), 1e-12)), 2) for y in yaws]
    n, dots = nv(t)
    if dots[0] > 0: t = t[::-1]; n, dots = nv(t)
    tri[i] = t; tris.append(dict(row=int(i), points=[int(v) for v in t], areaMm2=round(float(np.linalg.norm(n) / 2), 1), facingAtYaws=dict(zip([str(y) for y in yaws], dots)), drawnAtEveryYaw=bool(max(dots) < 0)))
res = dict(tool='ear_refan.py', side='hisLeft' if s == 0 else 'hisRight', thePair=old, itsAreaMm2Each=was, nowTheTriangles=tris, pointsMoved=moved, points=int(len(co)), triangles=int(len(tri)))
E['tri'] = tri; E['co'] = (co / 1000.0).astype(E['co'].dtype); said = json.loads(str(E['said'])); said.setdefault('refan', []).append(res); E['said'] = json.dumps(said); np.savez(arg['--ears'], **E); print(json.dumps(res))
if '--json' in arg: json.dump(res, open(arg['--json'], 'w'), indent=1)
