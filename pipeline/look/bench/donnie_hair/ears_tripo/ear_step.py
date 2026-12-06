"""The step at the head's cut edge over an ear piece: how far each point of the head's open edge stands before (+) or behind (-) the piece's surface under it.

    python3 -B ear_step.py <head with the piece>.glb --pieceAt firstPoint,firstRow --pieceRows 4748 [--box x0,y0,z0,x1,y1,z1 mm a side, as SAL_EL] [--within 1.0]
        [--places "L-G:84.9:3.4:-136.3,..." --r 9] [--json out.json]

Why: a still lit by the sky draws a step of 0.1 to 0.3 mm at the head's cut edge as a dark zigzag line (Sal's film places L-G and R-D). The open edge is the
head mesh's edges used by one triangle only (points at one place counted as one), the piece's rows left out. Under each of its points the piece's surface is
found along the head's x; the nearest within --within mm is taken. A point with no piece under it is counted apart. Idle rows (no area) are not counted.
"""
import sys, json, numpy as np, os
from collections import defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); J, B = g.load(sys.argv[1]); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000.0; T = M['T']; nP, nH = [int(v) for v in arg['--pieceAt'].split(',')]; nE = int(arg['--pieceRows']); W = float(arg.get('--within', 1.0))
p = P[T]; live = np.linalg.norm(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), axis=1) > 1e-9; isP = np.zeros(len(T), bool); isP[nH:nH + nE] = True; key = {}; pid = np.zeros(len(P), np.int64)
for i, q in enumerate(np.round(P, 4)): pid[i] = key.setdefault(tuple(q), len(key))
ed = defaultdict(list)
for i in np.nonzero(live)[0]:
    t = pid[T[i]]
    for x, y in ((0, 1), (1, 2), (2, 0)): ed[(min(t[x], t[y]), max(t[x], t[y]))].append(i)
rep = {}
for i, k in enumerate(pid): rep.setdefault(k, i)
edge = sorted({k for (x, y), v in ed.items() if len(v) == 1 and not isP[v[0]] for k in (x, y)}); pt = P[T[nH:nH + nE]][live[nH:nH + nE]]; a0 = pt[:, 0]; e1 = pt[:, 1] - a0; e2 = pt[:, 2] - a0; d = np.array([1.0, 0, 0]); h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = 1.0 / np.where(ok, det, 1)
def under(q):
    s = q - a0; u = (s * h).sum(1) * inv; c = np.cross(s, e1); v = (c @ d) * inv; t = (e2 * c).sum(1) * inv; m = ok & (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (np.abs(t) <= W); return t[m]
def read(sel, sg):
    st = []; none = 0
    for k in sel:
        t = under(P[rep[k]])
        if not len(t): none += 1; continue
        st.append(-sg * float(t[np.argmin(np.abs(t))]))          # + : the head's edge point stands before the piece (further out)
    st = np.array(st); pos = st[st > 0]
    return dict(edgePoints=len(sel), noPieceUnderThem=none, headBeforeThePieceOver0p1mm=int((st > 0.1).sum()), over0p2mm=int((st > 0.2).sum()), meanOfThoseBeforeMm=round(float(pos.mean()), 3) if len(pos) else None, p95Mm=round(float(np.percentile(st, 95)), 3) if len(st) else None, mostMm=round(float(st.max()), 3) if len(st) else None,
                pieceBeforeTheHeadOver0p1mm=int((st < -0.1).sum()))
out = {}
for nm, sg in (('hisLeft', 1.0), ('hisRight', -1.0)):
    if '--box' in arg: b = [float(v) for v in arg['--box'].split(',')]; lo = np.array(b[:3]); hi = np.array(b[3:]); sel = [k for k in edge if (lambda q: (q * [sg, 1, 1] >= lo).all() and (q * [sg, 1, 1] <= hi).all())(P[rep[k]])]
    else: sel = [k for k in edge if sg * P[rep[k]][0] > 40]
    out[nm] = read(sel, sg)
pl = {}
for s in [v for v in arg.get('--places', '').split(',') if v]:
    nm, x, y, z = s.split(':'); c = np.array([float(x), float(y), float(z)]); sg = 1.0 if c[0] > 0 else -1.0; R = float(arg.get('--r', 9)); pl[nm] = read([k for k in edge if sg * P[rep[k]][0] > 40 and np.linalg.norm(P[rep[k]][1:] - c[1:]) < R], sg)
said = dict(tool='ear_step.py', file=os.path.basename(sys.argv[1]), withinMm=W, sides=out, places=pl, placeRadiusMm=float(arg.get('--r', 9))); print(json.dumps(said))
if '--json' in arg: json.dump(said, open(arg['--json'], 'w'), indent=1)
