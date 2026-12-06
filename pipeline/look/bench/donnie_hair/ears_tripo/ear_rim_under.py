"""Free rim points of an ear piece set UNDER the head's own surface: each named point moved along x (towards the head's middle) until it stands the named
millimetres under the head mesh's nearest pane on that line.

    python3 -B ear_rim_under.py --ears <piece.npz, written in place> --head <the builder's bound head.glb> --bound <the piece as he bound it .npz> --points "65:0.3,75:0.3,86:0.3,98:0.8,101:0.8" [--json out.json]

For a rim the head's builder moved his panes under AFTER the piece was made (B1372 (3)/(4): Sal's left lobe in 6514a388, where the tongue's rim stood up
to 2.55 mm before his lowered panes and its baked collar texels showed as a pale streak). The head's panes are the head mesh's rows that do not stand wholly
at places of the piece's own points (the piece's run is found as in ear_trial_copy.py; rows his unwrapping gave duplicate points are the piece's too). A point with a weld is refused. Only `co` changes: no triangle, uv or normal.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); E = dict(np.load(arg['--ears'], allow_pickle=True)); A = np.load(arg['--bound'], allow_pickle=True); J, B = g.load(arg['--head']); M = g.read_mesh(J, B, 'head')
P = M['P'].astype(np.float64); T = M['T']; ne = len(A['co']); n0 = [int(h) for h in np.nonzero(np.abs(M['P'] - A['co'][0]).max(1) == 0)[0] if h + ne <= len(P) and np.abs(M['P'][h:h + ne] - A['co']).max() == 0]; assert len(n0) == 1, n0
n0 = n0[0]; own = set(map(bytes, M['P'][n0:n0 + ne])); atOwn = np.array([bytes(q) in own for q in M['P']]); H = T[~atOwn[T].all(1)]; a0, a1, a2 = P[H[:, 0]], P[H[:, 1]], P[H[:, 2]]; co = E['co'].astype(np.float64).copy(); out = []
def panes(p):
    """x of every head pane on the line through p along x"""
    e1 = a1 - a0; e2 = a2 - a0; d = np.array([1.0, 0, 0]); h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-14; s = p - a0; u = (s * h).sum(1) / np.where(ok, det, 1); q = np.cross(s, e1); v = (q @ d) / np.where(ok, det, 1); t = (e2 * q).sum(1) / np.where(ok, det, 1)
    return p[0] + t[ok & (u >= 0) & (v >= 0) & (u + v <= 1)]
for it in arg['--points'].split(','):
    v, under = it.split(':'); v = int(v); under = float(under) / 1000; assert E['weld'][v] < 0, 'point %d is welded' % v; sg = 1.0 if co[v, 0] > 0 else -1.0; x = panes(co[v]); x = x[np.abs(x - co[v, 0]) < 0.02]; assert len(x), 'no pane of the head on the line through point %d' % v
    xs = x[np.argmin(np.abs(x - co[v, 0]))]; before = sg * (co[v, 0] - xs); co[v, 0] = xs - sg * under; out.append(dict(point=v, stoodBeforeHisPaneMm=round(before * 1000, 2), movedMm=round((before + under) * 1000, 2), nowUnderMm=round(under * 1000, 2)))
E['co'] = co.astype(E['co'].dtype); np.savez(arg['--ears'], **E); said = dict(tool='ear_rim_under.py', head=os.path.basename(arg['--head']), pieceFirstPoint=n0, headPanes=int(len(H)), points=out); print(json.dumps(said))
if '--json' in arg: json.dump(said, open(arg['--json'], 'w'), indent=1)
