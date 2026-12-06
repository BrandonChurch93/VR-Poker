"""Points of an ear piece that stand BEFORE Brandon's surface near one place, set just under it (B1397 (6): the outline of Sal's rough right lobe).

    python3 -B ear_under_his.py --ears <piece.npz, written in place> --his <his arrays folder> --frames frames.json --key sal.rough --at x,y,z (head mm)
        [--r 14] [--side 1] [--under 0.03] [--over 0.02] [--json out.json]

Why: a reduced piece's points lie within a few tenths of a mm of his surface, some before it; where such a point is on the outline the camera sees, the
file draws pixels beyond his outline (a pointed corner). Each point of --side within --r mm of --at that is not welded and stands more than --over mm (and
less than 1 mm) before his surface, measured along its own normal, is moved along that normal to --under mm under his surface. Only `co` changes.
His triangles are taken within 30 mm of --at (each of x, y, z).
"""
import sys, json, numpy as np
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); F = json.load(open(arg['--frames']))[arg['--key']]; s = float(F['s']); t = np.array(F['t']); c = np.array([float(v) for v in arg['--at'].split(',')])
R = float(arg.get('--r', 14)); side = int(arg.get('--side', 1)); under = float(arg.get('--under', 0.03)); over = float(arg.get('--over', 0.02)); H = arg['--his']
Ph = np.load(H + '/P.npy', mmap_mode='r'); I = np.load(H + '/I.npy', mmap_mode='r'); m = np.abs(np.asarray(Ph) - (c / 1000 - t) / s).max(1) < 0.03; sel = m[np.asarray(I)].all(1)
A = (np.asarray(Ph)[np.asarray(I)[sel]] * s + t) * 1000.0; e1 = A[:, 1] - A[:, 0]; e2 = A[:, 2] - A[:, 0]
def cast(p, d):
    """signed way along d from p to his nearest surface on that line (mm; minus = his surface is behind the point: the point stands before it)"""
    h = np.cross(d, e2); q0 = (e1 * h).sum(1); ok = np.abs(q0) > 1e-12; fi = 1 / np.where(ok, q0, 1); w = p - A[:, 0]; u = fi * (w * h).sum(1); q = np.cross(w, e1); v = fi * (q @ d); tt = fi * (e2 * q).sum(1)
    tt = tt[ok & (u >= 0) & (v >= 0) & (u + v <= 1)]; return tt[np.argmin(np.abs(tt))] if len(tt) else None
E = dict(np.load(arg['--ears'], allow_pickle=True)); co = E['co'].astype(np.float64) * 1000; no = E['no'].astype(np.float64); near = np.nonzero((np.linalg.norm(co - c, axis=1) < R) & (E['side'] == side) & (E['weld'] < 0))[0]; rec = []
for i in near:
    n = no[i] / np.linalg.norm(no[i]); tt = cast(co[i], n)
    if tt is not None and -1.0 < tt < -over:
        new = co[i] + n * (tt - under); rec.append(dict(point=int(i), stoodBeforeHisSurfaceMm=round(float(-tt), 3), movedMm=round(float(np.linalg.norm(new - co[i])), 3))); co[i] = new
E['co'] = (co / 1000).astype(E['co'].dtype); np.savez(arg['--ears'], **E)
out = dict(tool='ear_under_his.py', atHeadMm=c.tolist(), withinMm=R, side=side, setUnderMm=under, hisTrianglesRead=int(len(A)), pointsLookedAt=int(len(near)), points=rec); print(json.dumps(out))
if '--json' in arg: json.dump(out, open(arg['--json'], 'w'), indent=1)
