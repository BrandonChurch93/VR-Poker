"""rest_out.py: seen triangles of the skin that face AGAINST Brandon's surface at rest are laid right (numpy, scipy). No move of any shape changes.

    python3 rest_out.py --glb TIER.glb --src /tmp/fit --seen 0:OWN[,A:B] --box x0,y0,z0,x1,y1,z1[;...] --out OUT.glb [--report x.json]

THE CAUSE this mends (MEASURED on the film head of b0d0b97c): behind each wing of the nose his surface has a narrow groove. The old net's points
went each to the nearest place of his surface; in the groove neighbours landed on opposite walls, and the seen triangles between them stand as
a blade out of the groove, their backs to the eye (127 seen triangles, 159 mm2, in the wings' boxes on film; 28, 54 mm2, on rough). With a
two-sided skin the blade's back is lit: the pale ragged line at the wing.

WHAT IT DOES. A seen triangle (--seen, the head draw's triangle ranges) whose middle lies in a --box, within --near mm of his surface, and whose
facing is against his normal at the nearest place of his surface, is wrong. The points of the wrong triangles with --rings rings round them
are (1) laid as a stretched skin between the points round them (each at the mean of its neighbours, to rest), which has no fold; if a
triangle of it still faces against his surface's EVENED normal (the mean of his normals within --even mm) the rings grow by one, to --rounds;
(2) then drawn back to his surface, point by point, --sweeps times: a point goes to the nearest place of his surface, or half way, only if
every seen triangle on it then still faces within --cos of his evened normal and keeps --least-area; else it stays. So the skin ends on his
surface where it can lie there without a fold and spans the groove where it cannot. Only points of the seen skin are laid and only the seen
skin's edges count as neighbours. Points at one place (the copies along a seam, a lining's rim) stay together. A laid point takes his normal
at the nearest place when that faces as the triangles on it do, else the triangles' own.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--src', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report')
ap.add_argument('--seen', required=True); ap.add_argument('--box', required=True); ap.add_argument('--rings', type=int, default=1); ap.add_argument('--rounds', type=int, default=4); ap.add_argument('--steps', type=int, default=4)
ap.add_argument('--even', type=float, default=4.0); ap.add_argument('--ref', default='even'); ap.add_argument('--cos', type=float, default=0.25); ap.add_argument('--sweeps', type=int, default=6); ap.add_argument('--near', type=float, default=5.0); ap.add_argument('--least-area', type=float, default=0.02)
a = ap.parse_args()

J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P'], np.float64) * 1000.0; T = np.asarray(m['T']).reshape(-1, 3); N = np.asarray(m['N'], np.float64)
rep = dict(tool='rest_out.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), seen=a.seen, boxesMm=a.box, rings=a.rings, rounds=a.rounds, evenMm=a.even, cos=a.cos, sweeps=a.sweeps)
Ph = np.load(os.path.join(a.src, 'src_P.npy')); Nh = np.load(os.path.join(a.src, 'src_N.npy')); kp = np.load(os.path.join(a.src, 'src_kp.npy')); fk = np.isin(kp, [1, 3, 4, 6]); Ph = Ph[fk]; Nh = Nh[fk]
boxes = [np.array(b_.split(','), float) for b_ in a.box.split(';') if b_]
inb = lambda Q, pad=0.0: np.any([((Q >= b_[:3] - pad) & (Q <= b_[3:] + pad)).all(1) for b_ in boxes], axis=0)
hb = inb(Ph, 12.0); Ph = Ph[hb]; Nh = Nh[hb]; tree = cKDTree(Ph)
_, g = np.unique(np.round(P, 3), axis=0, return_inverse=True); g = g.ravel(); ng = int(g.max()) + 1; Pg = np.zeros((ng, 3)); Pg[g] = P
seen = np.zeros(len(T), bool)
for r_ in a.seen.split(','):
    x0, x1 = r_.split(':'); seen[int(x0):int(x1)] = True
Tg = g[T]; Ts = Tg[seen]; in_seen = np.zeros(ng, bool); in_seen[Ts.ravel()] = True; E = np.unique(np.sort(np.concatenate([Ts[:, [0, 1]], Ts[:, [1, 2]], Ts[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]      # the seen skin's own edges: a lining pulls no point
A = coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(ng, ng)).tocsr(); deg = np.maximum(np.asarray(A.sum(1)).ravel(), 1.0)


def wrong(Q):
    c = Q[Tg].mean(1); fn = np.cross(Q[Tg[:, 1]] - Q[Tg[:, 0]], Q[Tg[:, 2]] - Q[Tg[:, 0]]); ar = 0.5 * np.linalg.norm(fn, axis=1); cand = np.nonzero(seen & inb(c) & (ar > a.least_area))[0]
    d_, j_ = tree.query(c[cand]); bad = (d_ < a.near) & ((fn[cand] * Nh[j_]).sum(1) < 0); w_ = np.zeros(len(T), bool); w_[cand[bad]] = True; return w_, ar


def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def evened(c):      # his normals' mean within --even mm of each place
    out = np.zeros((len(c), 3))
    for i, ix in enumerate(tree.query_ball_point(c, a.even)):
        out[i] = Nh[ix].sum(0) if len(ix) else Nh[tree.query(c[i])[1]]
    return unit(out)


Q = Pg.copy(); w0, ar0 = wrong(Q); rep['wrongBefore'] = dict(triangles=int(w0.sum()), areaMm2=round(float(ar0[w0].sum()), 1)); log = []
sel = np.zeros(ng, bool); sel[Tg[w0].ravel()] = True
for _ in range(a.rings): sel = sel | ((A @ sel.astype(np.float64)) > 0)
sel &= in_seen
for rnd in range(a.rounds):
    Q = Pg.copy()
    for _ in range(400): Q[sel] = 0.5 * Q[sel] + 0.5 * (A @ Q)[sel] / deg[sel, None]      # the stretched skin
    ts = np.nonzero(seen & sel[Tg].any(1))[0]; ref = evened(Q[Tg[ts]].mean(1)); fn = np.cross(Q[Tg[ts, 1]] - Q[Tg[ts, 0]], Q[Tg[ts, 2]] - Q[Tg[ts, 0]])
    bad = (unit(fn) * ref).sum(1) < a.cos; log.append(dict(pointsLaid=int(sel.sum()), trianglesOfTheStretchedSkinOffHisEvenedNormal=int(bad.sum())))
    if not bad.any() or rnd == a.rounds - 1: break
    s2 = np.zeros(ng, bool); s2[Tg[ts[bad]].ravel()] = True; s2 = s2 | ((A @ s2.astype(np.float64)) > 0); sel = (sel | s2) & in_seen
wm, arm = wrong(Q); rep['wrongAsTheStretchedSkin'] = dict(triangles=int(wm.sum()), areaMm2=round(float(arm[wm].sum()), 1))
refT = np.zeros((len(T), 3)); refT[ts] = unit(fn) if a.ref == 'skin' else ref; tri_of = {}
for t_ in ts:
    for p_ in Tg[t_]: tri_of.setdefault(int(p_), []).append(int(t_))
d0, _ = tree.query(Q[sel]); rep['theStretchedSkinOffHisSurfaceMm'] = dict(mean=round(float(d0.mean()), 2), most=round(float(d0.max()), 2))


def holds(p_):
    tt = np.array(tri_of[p_]); fn = np.cross(Q[Tg[tt, 1]] - Q[Tg[tt, 0]], Q[Tg[tt, 2]] - Q[Tg[tt, 0]]); l_ = np.linalg.norm(fn, axis=1)
    return bool((l_ * 0.5 > a.least_area).all() and ((fn * refT[tt]).sum(1) > a.cos * l_).all())


pts = np.nonzero(sel)[0]; went = []
for sw in range(a.sweeps):
    n_ = 0; d_, j_ = tree.query(Q[pts])
    for p_, dd, jj in sorted(zip(pts.tolist(), d_.tolist(), j_.tolist()), key=lambda x: -x[1]):
        if dd < 0.02 or p_ not in tri_of: continue
        keep = Q[p_].copy()
        for f_ in (1.0, 0.5, 0.25):
            Q[p_] = keep + f_ * (Ph[jj] - keep)
            if holds(p_): n_ += 1; break
            Q[p_] = keep
    went.append(n_)
    if not n_: break
rep['pointsThatWentTowardHisSurfaceInEachSweep'] = went; moved_ = sel.copy()
w1, ar1 = wrong(Q); rep['wrongAfter'] = dict(triangles=int(w1.sum()), areaMm2=round(float(ar1[w1].sum()), 1)); rep['rounds_'] = log
far = np.linalg.norm(Q - Pg, axis=1); rep['placesMoved'] = int((far > 1e-6).sum()); rep['farthestMm'] = round(float(far.max()), 2); rep['meanOfTheMovedMm'] = round(float(far[far > 1e-6].mean()), 2) if (far > 1e-6).any() else 0.0
d_, j_ = tree.query(Q[moved_]); rep['theLaidOffHisSurfaceMm'] = dict(mean=round(float(d_.mean()), 2), most=round(float(d_.max()), 2), over1mm=int((d_ > 1).sum()), points=int(moved_.sum())) if moved_.any() else {}
el0 = np.linalg.norm(Pg[E[:, 0]] - Pg[E[:, 1]], axis=1); el1 = np.linalg.norm(Q[E[:, 0]] - Q[E[:, 1]], axis=1); me = moved_[E].any(1)
rep['edgesAtTheMoved'] = dict(edges=int(me.sum()), longestBeforeMm=round(float(el0[me].max()), 2), longestAfterMm=round(float(el1[me].max()), 2), shortestAfterMm=round(float(el1[me].min()), 3)) if me.any() else {}
fnA = np.cross(Q[Tg[:, 1]] - Q[Tg[:, 0]], Q[Tg[:, 2]] - Q[Tg[:, 0]]); fnA[~seen] = 0; Ng = np.zeros((ng, 3))
for k_ in range(3): np.add.at(Ng, Tg[:, k_], fnA)
Ng = unit(Ng); P2 = P.copy(); N2 = N.copy(); pm = moved_[g]; P2[pm] = Q[g[pm]]; d_, j_ = tree.query(P2[pm]); own_ = Ng[g[pm]]; his_ = Nh[j_]; use = (his_ * own_).sum(1) > 0.3
N2[pm] = np.where(use[:, None], his_, own_); rep['pointsMoved'] = int(pm.sum()); rep['pointsThatTookHisNormal'] = int(use.sum())
m2 = dict(m); m2['P'] = (P2 / 1000.0).astype(np.float32); m2['N'] = N2.astype(np.float32)
J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
rep['bytes'] = os.path.getsize(a.out); rep['sha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest()
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
