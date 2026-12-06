"""fit.py: the game head's own points laid onto the surface of Brandon's file at rest (lead's B970 (5), B986).

    python3 fit.py --tier film|rough --old <the built head's file of that tier> --src <folder of tripo_cut's source arrays>
                   --marks-old lm106_old.npy --marks-new lm106_new.npy --out <file.glb> [--report x.json]

The skin's points keep their order (a seam of the new unwrapping doubles a point; each double carries its shapes).
"""
import argparse, json, sys, os, hashlib
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags, identity
from scipy.sparse.linalg import splu
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio

ap = argparse.ArgumentParser()
for k in ('tier', 'old', 'src', 'marks-old', 'marks-new', 'out'):
    ap.add_argument('--' + k, required=True)
ap.add_argument('--report', default=''); ap.add_argument('--hair-triangles', type=int, default=0); ap.add_argument('--settings', default=''); ap.add_argument('--hair-piece', default=''); ap.add_argument('--hair-glb', default=''); ap.add_argument('--leave-out', default=''); ap.add_argument('--balls-laid', default=''); ap.add_argument('--eyes-report', default='')
a = ap.parse_args()
S = dict(pxPerMm=2.0, eyeRow=440.0, midCol=420.0, marksFrom=33, sinkMm=5.0, sinkSlope=0.8, neckFreeUnderMm=-196.0,
         alphas=[30, 10, 4, 1.5, 0.6, 0.25, 0.1, 0.05], reachMm=[25, 20, 15, 12, 10, 8, 8, 8], hairDropUnderMm=-162.4,
         hairTriangles=dict(film=14000, rough=2250), unwrapCentreMm=[0, -30, -80], lidClearMm=0.35, bulgeWiderDeg=6.0, bulgeWiderLaidDeg=2.0, liningInBallMm=1.0, liningStaysInMm=0.3, liningIntoBallWithinMm=8.0, liningBehindRimOutMm=0.3, rimStayWeight=0.01, lidEndWarpMm=2.5, lidOverlapMm=1.0, stretchMost=2.0, extIslandWithinMm=8.0, liningDeepMostMm=4.0, lidsOwnLayMm=[32.0, 48.0], lidEndWithinMm=[float(v) for v in os.environ.get('LID_WITHIN', '22,34').split(',')], lidEndFromMm=[float(v) for v in os.environ.get('LID_FROM', '0.5,2.0').split(',')], liningOnBallMm=1.5, liningFacesInUnder=-0.2, rimInMm=1.5, rimMarkApartMm=6.0, darkDiscUnder=200, shapeFloorMm=dict(film=0.1, rough=0.05), noseLiningBoxMm=[42, 30, 14], liningTexel=0.992, noseLiningBackMm=25.0, noseLiningBehindMm=2.5, atlasPx=dict(film=2048, rough=1024),
         pictureShare=dict(behindDeg=105.0, behind=0.12, lowUnderMm=-150.0, low=0.35, underHair=0.08, lining=0.25, hairRough=0.5, hairMost=0.4, mainTall=dict(film=0.95, rough=0.6)),
         fileFrame=dict(mmAUnit=529.262, origin=[-0.0012, 0.51888, 0.2155], rollDeg=-0.089, yawDeg=-0.041, irisFrontMm=6.0))
if a.settings: S.update(json.load(open(a.settings)))
tier = a.tier
J, B = glbio.load(a.old)
old = {n['name']: glbio.read_mesh(J, B, n['name']) for n in J['nodes'] if 'mesh' in n}
node_of = {n['name']: n for n in J['nodes']}
head = old['head']
mm = 1000.0
skin_pts = np.ones(len(head['P']), bool) if 'part' not in head else (head['part'].ravel() == 0)
sidx = np.nonzero(skin_pts)[0]; re = np.full(len(head['P']), -1); re[sidx] = np.arange(len(sidx))
T0 = head['T']; T0 = re[T0[skin_pts[T0].all(1)]]
P0 = head['P'][sidx] * mm; C0 = head['C'][sidx]; S0 = head['S'][:, sidx] * mm; names = head['names']
# weld by place
_, first, w = np.unique(np.round(P0, 3), axis=0, return_index=True, return_inverse=True); w = w.ravel(); n = len(first)
X0 = P0[first]; Tw = w[T0]; Tw = Tw[(Tw[:, 0] != Tw[:, 1]) & (Tw[:, 1] != Tw[:, 2]) & (Tw[:, 0] != Tw[:, 2])]
Sw = S0[:, first]; Cw = C0[first]
e = np.concatenate([Tw[:, [0, 1]], Tw[:, [1, 2]], Tw[:, [2, 0]]]); es = np.unique(np.sort(e, 1), axis=0)
A = coo_matrix((np.ones(len(es) * 2), (np.r_[es[:, 0], es[:, 1]], np.r_[es[:, 1], es[:, 0]])), shape=(n, n)).tocsr()
deg = np.asarray(A.sum(1)).ravel(); L = diags(deg) - A
eu, ec = np.unique(np.sort(e, 1), axis=0, return_counts=True); border = np.unique(eu[ec == 1])
ring = border[X0[border, 1] < -200]

def normals(X, T):
    fn = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); N = np.zeros_like(X)
    for k in range(3): np.add.at(N, T[:, k], fn)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)

def dense(X, T, k=8, seed=1):
    r = np.random.default_rng(seed); u = r.random((len(T), k, 2)); f = u.sum(2) > 1; u[f] = 1 - u[f]
    return (X[T[:, 0]][:, None] * (1 - u.sum(2))[:, :, None] + X[T[:, 1]][:, None] * u[:, :, :1] + X[T[:, 2]][:, None] * u[:, :, 1:]).reshape(-1, 3)

# ---- what of the old skin is seen from outside (the rest is lining: sockets, the mouth's inside)
occ = [dense(X0, Tw)]
for nm in ('eyeball_L', 'eyeball_R'):
    occ.append(dense(old[nm]['P'] * mm + np.array(node_of[nm].get('translation', [0, 0, 0])) * mm, old[nm]['T']))
occ = np.concatenate(occ); N0 = normals(X0, Tw)
dirs = np.array([[x, y, z] for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1) if (x, y, z) != (0, 0, 0)], float); dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
seen = np.zeros(n, bool)
for d in dirs:
    u_ = np.cross(d, [0.0, 1.0, 0.1]); u_ /= np.linalg.norm(u_); v_ = np.cross(d, u_)
    px = 2.0
    def pix(Q): return np.floor(Q @ u_ / px).astype(np.int64) + 400, np.floor(Q @ v_ / px).astype(np.int64) + 400
    iu, iv = pix(occ); zb = np.full((800, 800), -1e9); np.maximum.at(zb, (iu, iv), occ @ d)
    iu, iv = pix(X0); seen |= ((X0 @ d) >= zb[iu, iv] - 2.5) & ((N0 @ d) > 0.25)
# a point that lies on an old eyeball and faces into it is the socket's lining, however near the ball's face a ray finds it
lining_by_ball = 0
seen_by_rays = seen.copy()                                       # the warp below keeps this first reading, so nothing far from the eyes moves with the second
if os.environ.get('LINING_BY_BALL', '1') == '1':
    for nm in ('eyeball_L', 'eyeball_R'):
        Pb = old[nm]['P'] * mm + np.array(node_of[nm].get('translation', [0, 0, 0])) * mm; cb = (Pb.max(0) + Pb.min(0)) / 2; rb = float(np.median(np.linalg.norm(Pb - cb, axis=1)))
        vb = X0 - cb; db = np.linalg.norm(vb, axis=1); lb = seen & (db < rb + S['liningOnBallMm']) & ((N0 * vb).sum(1) / np.maximum(db, 1e-9) < S['liningFacesInUnder'])
        lining_by_ball += int(lb.sum()); seen &= ~lb
ext = seen.copy()
# seen skin that is no corner of the one great piece of triangles seen at all three corners, and lies within extIslandWithinMm of an old ball's face, is
# lining too (points the old lid kept folded on the back of its ball that some ray found: on the rough tier three of them rested at the lid's edge and went
# 39 mm back into the head at the blink)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
Te_ = Tw[ext[Tw].all(1)]; e_ = np.sort(np.r_[Te_[:, [0, 1]], Te_[:, [1, 2]], Te_[:, [2, 0]]], 1); key_ = e_[:, 0] * n + e_[:, 1]; ti_ = np.tile(np.arange(len(Te_)), 3); o_ = np.argsort(key_); key_ = key_[o_]; ti_ = ti_[o_]
sm_ = key_[1:] == key_[:-1]; _, lab_ = connected_components(coo_matrix((np.ones(int(sm_.sum())), (ti_[:-1][sm_], ti_[1:][sm_])), shape=(len(Te_), len(Te_))), directed=False)
main_ = np.zeros(n, bool); main_[np.unique(Te_[lab_ == np.argmax(np.bincount(lab_))])] = True; islands = 0
for nm in ('eyeball_L', 'eyeball_R'):
    Pb = old[nm]['P'] * mm + np.array(node_of[nm].get('translation', [0, 0, 0])) * mm; cb = (Pb.max(0) + Pb.min(0)) / 2; rb = float(np.median(np.linalg.norm(Pb - cb, axis=1)))
    isl = ext & ~main_ & (np.linalg.norm(X0 - cb, axis=1) < rb + S['extIslandWithinMm']); islands += int(isl.sum()); ext &= ~isl

# ---- his surface
P = np.load(a.src + '/src_P.npy').astype(np.float64); Nh = np.load(a.src + '/src_N.npy').astype(np.float64); kp = np.load(a.src + '/src_kp.npy')
Th = np.load(a.src + '/src_T.npy'); kt = np.load(a.src + '/src_kt.npy')
face_k = np.isin(kp, [1, 3, 4, 6]); hair_k = kp == 2
tree_face = cKDTree(P[face_k])
d_edge = np.zeros(len(P)); d_edge[hair_k] = tree_face.query(P[hair_k])[0]
sink = np.where(hair_k, np.clip(S['sinkSlope'] * d_edge - 0.5, 0.0, S['sinkMm']), 0.0)
tgt_ok = face_k | hair_k
Pt = P[tgt_ok]; Nt = Nh[tgt_ok]; sinkt = sink[tgt_ok]; tree = cKDTree(Pt)

# ---- the marks: 106 points found in the two front pictures, set on each surface from the front
def front_z(pts_xy, cloud, r=1.2):
    t2 = cKDTree(cloud[:, :2]); out = []
    for q in pts_xy:
        i = t2.query_ball_point(q, r); out.append(cloud[i, 2].max() if i else np.nan)
    return np.array(out)
def marks(path):
    Lm = np.load(path)[S['marksFrom']:]
    return np.stack([(Lm[:, 0] - S['midCol']) / S['pxPerMm'], (S['eyeRow'] - Lm[:, 1]) / S['pxPerMm']], 1)
mo, mn = marks(getattr(a, 'marks_old')), marks(getattr(a, 'marks_new'))
skin_front = dense(X0[:, :], Tw[seen_by_rays[Tw].all(1)], 12)
zo = front_z(mo, skin_front); zn = front_z(mn, P[(Nh[:, 2] > 0.1) & tgt_ok])
good = ~np.isnan(zo) & ~np.isnan(zn) & (zo > -60) & (zn > -60)          # a mark over the eyeball finds no skin in front: left out
Mo = np.c_[mo, zo][good]; Mn = np.c_[mn, zn][good]
# still places far from the face keep the warp tame: the back of the skull and the neck's ring
r_ = np.random.default_rng(3); backs = np.nonzero(X0[:, 2] < -60)[0]; backs = r_.choice(backs, 50, replace=False)
anch = np.r_[backs, ring]
Co = np.r_[Mo, X0[anch]]; Cn = np.r_[Mn, X0[anch]]
def tps(src, dst, ridge=1.0):
    K = np.linalg.norm(src[:, None] - src[None], axis=2); m = len(src); Q = np.c_[np.ones(m), src]
    M = np.zeros((m + 4, m + 4)); M[:m, :m] = K + ridge * np.eye(m); M[:m, m:] = Q; M[m:, :m] = Q.T
    rhs = np.zeros((m + 4, 3)); rhs[:m] = dst; sol = np.linalg.solve(M, rhs)
    return lambda X: np.linalg.norm(X[:, None] - src[None], axis=2) @ sol[:m] + np.c_[np.ones(len(X)), X] @ sol[m:]
# ---- the lids' edge: the old opening's rim (skin seen from outside that touches lining, by the eyeball) laid on the edge of his
# painted eye (where his eye triangles meet his skin), corner to corner, upper arc on upper, lower on lower
_, f5, w5 = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); w5 = w5.ravel()
is5 = np.zeros(len(f5), bool); is5[np.unique(w5[Th[kt == 5]])] = True; not5 = np.zeros(len(f5), bool); not5[np.unique(w5[Th[kt != 5]])] = True
his_rim = P[f5][is5 & not5]; eye_patch = P[f5][is5]
col5 = np.load(a.src + '/src_col.npy')[f5][is5]
ee = np.r_[Tw[:, [0, 1]], Tw[:, [1, 2]], Tw[:, [2, 0]]]
by_lining = np.zeros(n, bool); by_lining[ee[~ext[ee[:, 1]], 0]] = True; by_lining[ee[~ext[ee[:, 0]], 1]] = True
by_lining_w = np.zeros(n, bool); by_lining_w[ee[~seen_by_rays[ee[:, 1]], 0]] = True; by_lining_w[ee[~seen_by_rays[ee[:, 0]], 1]] = True
rim_i = []; rim_t = []; rim_iw = []; rim_tw = []; eye_c = {}; rim_facts = {}
def arcs(Q):
    """corners (least and most x), and for a point its share of the way between them and whether it is on the upper arc"""
    a_, b_ = Q[np.argmin(Q[:, 0])], Q[np.argmax(Q[:, 0])]
    t = (Q[:, 0] - a_[0]) / (b_[0] - a_[0]); up = Q[:, 1] > a_[1] + t * (b_[1] - a_[1])
    return t, up
def cycles(E):
    """the closed walks of a set of edges (each [a, b]), longest first, as ordered lists of points"""
    adj = {}
    for a_, b_ in E: adj.setdefault(int(a_), []).append(int(b_)); adj.setdefault(int(b_), []).append(int(a_))
    done = set(); out = []
    for s_ in adj:
        if s_ in done: continue
        walk = [s_]; done.add(s_); cur = s_
        while True:
            nx = [q for q in adj[cur] if q not in done]
            if not nx: break
            cur = nx[0]; done.add(cur); walk.append(cur)
        out.append(walk)
    return sorted(out, key=len, reverse=True)
def border_edges(Tq):
    e_ = np.r_[Tq[:, [0, 1]], Tq[:, [1, 2]], Tq[:, [2, 0]]]; u_, c_ = np.unique(np.sort(e_, 1), axis=0, return_counts=True); return u_[c_ == 1]
def two_arcs(Q):
    """an ordered closed line's two arcs between its corners (least and most x): (upper, lower), each a list of places in Q from the corner of least x
    to the corner of most x, both corners in both"""
    i0, i1 = int(np.argmin(Q[:, 0])), int(np.argmax(Q[:, 0])); m_ = len(Q)
    a_ = [(i0 + k) % m_ for k in range((i1 - i0) % m_ + 1)]; b_ = [(i0 - k) % m_ for k in range((i0 - i1) % m_ + 1)]
    return (a_, b_) if Q[a_, 1].mean() > Q[b_, 1].mean() else (b_, a_)
def along(Q):
    d_ = np.r_[0.0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; return d_ / d_[-1]
def best_places(Q, k, own):
    """k places along an open line Q[m, 2] (both ends among them, in order) for a rim arc's k points whose own shares of the way along their arc are own[k]
    ACROSS, corner to corner (0 at the first, 1 at the last): the sum is made as small as it can be (every choice tried, dynamic programme) of, over the
    straight runs from place to place, the square of the greatest distance (mm) of the line's points from the run, and of, over the points, rimStayWeight
    times the square of how far across (mm) a point's place is from its own share of the way across his eye. A rest point of the rim may slide along his
    lid line; laid by its share of its arc's length a run cut his line by up to 1.3 mm on the rough tier and the old opening's blunt outer end (6 mm of
    arc, five points, one above another) was spread along 9 mm of his lower lid; spaced evenly a point slid up to 16 mm from the skin it belongs to"""
    m_ = len(Q); k = min(k, m_); cost = np.full((m_, m_), np.inf); d_ = np.r_[0.0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]
    for i_ in range(m_ - 1):
        for j_ in range(i_ + 1, m_):
            ab = Q[j_] - Q[i_]; dev = 0.0
            if j_ > i_ + 1: t_ = np.clip(((Q[i_ + 1:j_] - Q[i_]) @ ab) / max(ab @ ab, 1e-12), 0, 1); dev = np.linalg.norm(Q[i_ + 1:j_] - (Q[i_] + t_[:, None] * ab), axis=1).max()
            cost[i_, j_] = dev * dev
    stay = S['rimStayWeight'] * (Q[None, :, 0] - (Q[0, 0] + np.asarray(own)[:k, None] * (Q[-1, 0] - Q[0, 0]))) ** 2
    best = np.full((k, m_), np.inf); back = np.zeros((k, m_), int); best[0, 0] = 0.0
    for q_ in range(1, k):
        tot = best[q_ - 1][:, None] + cost; back[q_] = np.argmin(tot, axis=0); best[q_] = tot[back[q_], np.arange(m_)] + stay[q_]
    out = [m_ - 1]
    for q_ in range(k - 1, 0, -1): out.append(int(back[q_, out[-1]]))
    return np.array(out[::-1])
def eased(Q, w=2):
    """a line's points each the mean of itself and up to w neighbours either side (fewer near its ends, the ends themselves kept): his eye patch ends
    along triangle edges, a zigzag of about 0.2 mm"""
    out = Q.copy()
    for i_ in range(1, len(Q) - 1):
        h_ = min(w, i_, len(Q) - 1 - i_); out[i_] = Q[i_ - h_:i_ + h_ + 1].mean(0)
    return out
Pw5 = P[f5]; Te5 = w5[Th[kt == 5]]
def ball_shape(nm):
    """the ball's own radius by the angle from its forward axis (its bulge over the iris included), from its mesh"""
    Pb = old[nm]['P'] * mm; rr_ = np.linalg.norm(Pb, axis=1); th_ = np.round(np.degrees(np.arccos(np.clip(Pb[:, 2] / rr_, -1, 1))), 1); ut = np.unique(th_)
    return ut, np.array([rr_[th_ == t_].max() for t_ in ut])
def ball_r(ec, Q):
    """the ball's radius towards each of Q, its bulge widened by bulgeWiderDeg (eyes_from_his.py turns the ball's axis a few degrees after this)"""
    v_ = Q - ec['c']; d_ = np.maximum(np.linalg.norm(v_, axis=1), 1e-9); th_ = np.degrees(np.arccos(np.clip(v_ @ ec['axis'] / d_, -1, 1)))
    return np.interp(np.maximum(th_ - (S['bulgeWiderLaidDeg'] if ec.get('laid') else S['bulgeWiderDeg']), 0.0), ec['ut'], ec['ur'])
def ball_front(ec, xy):
    """the ball's surface (z) seen from the front at each xy; behind everything where the ball is not"""
    c_ = ec['c']; rho2 = ((xy - c_[:2]) ** 2).sum(1); z_ = c_[2] + np.sqrt(np.maximum(ec['r'] ** 2 - rho2, 0.0))
    for _ in range(4):
        r_ = ball_r(ec, np.c_[xy, z_]); z_ = c_[2] + np.sqrt(np.maximum(r_ * r_ - rho2, 0.0))
    return np.where(rho2 < ec['r'] ** 2, z_, -1e9)
for nm, sgn in (('eyeball_L', 1.0), ('eyeball_R', -1.0)):
    c_old = np.array(node_of[nm].get('translation', [0, 0, 0])) * mm
    B_ = his_rim[his_rim[:, 0] * sgn > 0]; tB, upB = arcs(B_)
    def rim_of(seen_, by_):
        ri = np.nonzero(seen_ & by_ & (np.linalg.norm(X0[:, :2] - c_old[:2], axis=1) < 24) & (X0[:, 2] > -40))[0]; tR, upR = arcs(X0[ri])
        tgt = np.zeros((len(ri), 3))
        for up in (True, False):
            o_ = np.argsort(tB[upB == up]); tb = tB[upB == up][o_]; Bb = B_[upB == up][o_]
            grid = np.linspace(0, 1, 41); sm = np.stack([np.interp(grid, tb, np.convolve(np.r_[[Bb[0, k]] * 4, Bb[:, k], [Bb[-1, k]] * 4], np.ones(9) / 9, 'valid')) for k in range(3)], 1)
            m_ = upR == up
            tgt[m_] = np.stack([np.interp(np.clip(tR[m_], 0, 1), grid, sm[:, k]) for k in range(3)], 1)
        return ri, tgt
    ri, tgt = rim_of(seen_by_rays, by_lining_w); rim_iw.append(ri); rim_tw.append(tgt)
    # the ball's middle as the far skin is laid by (the first reading keeps it, so nothing far from the eyes moves): behind the middle of his painted dark
    # disc, its depth fitted under his painted eye
    ep = eye_patch[eye_patch[:, 0] * sgn > 0]; r_far = float(np.percentile(np.linalg.norm((old[nm]['P'] * mm)[:, :2], axis=1), 100))
    from scipy.optimize import least_squares
    ec = col5[eye_patch[:, 0] * sgn > 0].astype(float).sum(1); dk = ep[ec < S['darkDiscUnder']].mean(0)
    solz = least_squares(lambda z: np.linalg.norm(ep - np.array([dk[0], dk[1], z[0]]), axis=1) - r_far, [ep[:, 2].max() - r_far])
    c_far = np.array([dk[0], dk[1], solz.x[0]])
    # HIS LID LINE: the edge of his painted eye (where his eye triangles end), as one closed ordered line
    te_ = Te5[Pw5[Te5[:, 0], 0] * sgn > 0]; Hl = Pw5[cycles(border_edges(te_))[0]]
    # THE BALL: its own radius (the bulge over its iris left out) laid under his lid line by least squares, across, up and in depth; its forward axis
    # passes through the middle of his dark disc. (Behind the disc's middle with its depth alone fitted, as before, it stood up to 4.7 mm ahead of his
    # lid line at the outer corner and its bulge came through the lower lid.)
    ut, ur = ball_shape(nm); r_ball = float(np.median(ur[ut >= 30.0]))
    solc = least_squares(lambda p: np.linalg.norm(Hl - p, axis=1) - r_ball, c_far, loss='soft_l1', f_scale=0.5); c_new = solc.x
    o_ = dk[:2] - c_new[:2]; axis = np.array([o_[0], o_[1], np.sqrt(max(r_ball ** 2 - o_ @ o_, 1e-9))]) / r_ball
    eye_c[nm] = dict(c=c_new, r=r_ball, was=c_old, cFar=c_far, rFar=r_far, axis=axis, ut=ut, ur=ur, offHisEyeMmMiddle=float(np.median(np.abs(solc.fun))), offHisEyeMmMost=float(np.abs(solc.fun).max()))
    if a.balls_laid:
        # THE BALL AS IT WILL STAND: eyes_from_his.py turns the ball's axis through the middle of his disc read by its edge and lays the ball's rings
        # out to his iris's own width, so the bulge is fuller and sits elsewhere than on the ball as it came. (MEASURED with the bulge only widened by
        # 6 degrees: the laid ball showed 0.5 to 0.8 mm above his lid line at two of five places on his left upper lid.) --balls-laid is a tier
        # file whose balls eyes_from_his.py has laid at these same middles, --eyes-report its report: the bulge is read from that ball.
        Jl_, Bl_ = glbio.load(a.balls_laid); nl_ = next(n_ for n_ in Jl_['nodes'] if n_.get('name') == nm); er_ = json.load(open(a.eyes_report))['eyes'][nm]
        if np.abs(np.array(er_['ballsMiddleMm']) - c_new).max() > 0.02 or np.abs(np.array(nl_['translation']) * mm - c_new).max() > 0.02: sys.exit('--balls-laid: its balls do not stand at these middles')
        Pl_ = np.array(glbio.acc(Jl_, Bl_, Jl_['meshes'][nl_['mesh']]['primitives'][0]['attributes']['POSITION']), float) * mm; rl_ = np.linalg.norm(Pl_, axis=1)
        o2_ = np.array(er_['hisDiscsMiddleByItsEdgeMm']) - c_new[:2]; ax2_ = np.array([o2_[0], o2_[1], np.sqrt(max(r_ball ** 2 - o2_ @ o2_, 1e-9))]) / r_ball
        tl_ = np.round(np.degrees(np.arccos(np.clip(Pl_ @ ax2_ / rl_, -1, 1))), 1); ut2_ = np.unique(tl_); ur2_ = np.array([rl_[tl_ == t_].max() for t_ in ut2_])
        eye_c[nm].update(axis=ax2_, ut=ut2_, ur=ur2_, laid=True, axisTurnedFromTheDarkDiscsDeg=float(np.degrees(np.arccos(np.clip(ax2_ @ axis, -1, 1)))))
    # THE OPENING'S RIM: the longest closed walk along the border of the skin seen from outside, about the old ball; laid on his lid line corner to corner,
    # the upper arc on his upper line and the lower on his lower, at the places along it that best_places() finds (his line eased of its zigzag over 5 points). Where the ball stands ahead of his line the rim goes forward (z alone) to clear it, so that from the front it stays on his line
    be_ = border_edges(Tw[ext[Tw].all(1)]); near_ = (np.linalg.norm(X0[be_[:, 0], :2] - c_old[:2], axis=1) < 30) & (np.abs(X0[be_[:, 0], 2] - c_old[2]) < 40)
    lp = np.array(cycles(be_[near_])[0]); tgt = np.zeros((len(lp), 3))
    for arc_t, arc_h in zip(two_arcs(X0[lp]), two_arcs(Hl)):
        He = eased(Hl[arc_h]); tgt[arc_t] = He[best_places(He[:, :2], len(arc_t), (X0[lp][arc_t][:, 0] - X0[lp][arc_t][0, 0]) / (X0[lp][arc_t][-1, 0] - X0[lp][arc_t][0, 0]))]
    bz = ball_front(eye_c[nm], tgt[:, :2]) + S['lidClearMm']; lift = np.maximum(bz - tgt[:, 2], 0.0); tgt[:, 2] += lift
    rim_i.append(lp); rim_t.append(tgt)
    rim_facts[nm] = dict(rimPoints=int(len(lp)), hisLidLinePoints=int(len(Hl)), hisLidLineLongMm=round(float(np.linalg.norm(np.diff(np.r_[Hl, Hl[:1]], axis=0), axis=1).sum()), 1),
                         ballsMiddleMm=[round(float(v), 2) for v in c_new], ballsMiddleByTheOldWayMm=[round(float(v), 2) for v in c_far], ballsRadiusMm=round(r_ball, 3),
                         hisLidLineOffTheBallMm=dict(middle=round(float(np.median(np.abs(solc.fun))), 3), mostAheadOfTheBall=round(float(solc.fun.max()), 3), mostBehindItsFace=round(float(-solc.fun.min()), 3)),
                         rimPointsTakenForwardToClearTheBall=int((lift > 0).sum()), farthestForwardMm=round(float(lift.max()), 3))
rim_of_eye = dict(zip(('eyeball_L', 'eyeball_R'), [(i_, t_) for i_, t_ in zip(rim_i, rim_t)]))
rim_i = np.concatenate(rim_i); rim_t = np.concatenate(rim_t); rim_iw = np.concatenate(rim_iw); rim_tw = np.concatenate(rim_tw)
# into the warp go only rim points a few mm apart (two marks nearly on one place with different goals throw the warp far)
pick_ = []
for i_ in range(len(rim_iw)):
    if all(np.linalg.norm(X0[rim_iw[i_]] - X0[rim_iw[q]]) > S['rimMarkApartMm'] for q in pick_): pick_.append(i_)
Co = np.r_[Co, X0[rim_iw[pick_]]]; Cn = np.r_[Cn, rim_tw[pick_]]
warp = tps(Co, Cn)
X = warp(X0)

# ---- onto his surface, a few rounds, the move smoothed over the net less each round
Xw = X.copy()
def lay(seen_, rim_i_, rim_t_):
    X = Xw.copy(); hist = []
    for alpha, reach in zip(S['alphas'], S['reachMm']):
        Nx = normals(X, Tw)
        dist, idx = tree.query(X, k=8)
        agree = (Nt[idx] * Nx[:, None]).sum(2) > 0.3
        okk = agree & (dist < reach)
        pick = np.argmax(okk, axis=1); has = okk.any(1) & seen_
        j = idx[np.arange(n), pick]
        tg = Pt[j] - Nt[j] * sinkt[j][:, None]
        free = X0[:, 1] < S['neckFreeUnderMm']                       # the neck under his cut runs on down to the old ring
        has &= ~free
        Wd = np.where(has, 1.0, 0.0); D = np.where(has[:, None], tg - X, 0.0)
        Wd[ring] = 10.0; D[ring] = X0[ring] - X[ring]
        Wd[rim_i_] = 10.0; D[rim_i_] = rim_t_ - X[rim_i_]
        lu = splu((diags(Wd) + alpha * L).tocsc())
        Ds = np.stack([lu.solve(Wd * D[:, k]) for k in range(3)], 1)
        X = X + Ds
        hist.append(dict(alpha=alpha, reachMm=reach, withATarget=int(has.sum()), leftMmMiddle=round(float(np.median(np.linalg.norm(tg[has] - X[has], axis=1))), 3),
                         leftMm9in10=round(float(np.quantile(np.linalg.norm(tg[has] - X[has], axis=1), 0.9)), 3)))
    return X, hist, has, j
# the second reading of the lining changes where the lids' edges are laid; so that nothing far from the eyes moves with it, the points are laid twice,
# once by each reading, and the second is taken only round the eyes (all within lidsOwnLayMm[0] of a ball's middle, none beyond [1])
X, hist, has, j = lay(ext, rim_i, rim_t)
if lining_by_ball:
    Xa, _, hasa, ja = lay(seen_by_rays, rim_iw, rim_tw)
    wq = np.zeros(n)
    for nm in ('eyeball_L', 'eyeball_R'):
        wq = np.maximum(wq, np.clip((S['lidsOwnLayMm'][1] - np.linalg.norm(Xa - eye_c[nm]['cFar'], axis=1)) / (S['lidsOwnLayMm'][1] - S['lidsOwnLayMm'][0]), 0, 1))
    wq = wq * wq * (3 - 2 * wq); X = wq[:, None] * X + (1 - wq[:, None]) * Xa; has = np.where(wq > 0, has, hasa); j = np.where(wq > 0, j, ja)
    laid_twice = dict(pointsWhollyByTheSecondReading=int((wq >= 1).sum()), pointsBetween=int(((wq > 0) & (wq < 1)).sum()), pointsAsTheFirstReadingLaidThem=int((wq == 0).sum()), mostApartBetweenTheTwoLayingsMm=round(float(np.linalg.norm(X - Xa, axis=1).max()), 3))
else: laid_twice = None
# the rim stands on his lid line exactly (the laying leaves it a little off: the smoothing over the net); then no skin inside an eyeball: a point nearer a
# ball's middle than the ball's own radius towards it (its bulge too) and a clearance goes out along the radius; then the socket's lining goes INTO the
# ball behind the rim, so that none of it lies in front of the ball inside the opening
push = []; lin_eye = np.zeros(n, bool); is_rim = np.zeros(n, bool); is_rim[rim_i] = True
for nm in ('eyeball_L', 'eyeball_R'):
    ec_ = eye_c[nm]; c_ = ec_['c']; ri_, rt_ = rim_of_eye[nm]; off_ = np.linalg.norm(X[ri_] - rt_, axis=1); X[ri_] = rt_
    v_ = X - c_; dd = np.linalg.norm(v_, axis=1); rb = ball_r(ec_, X) + S['lidClearMm']; m_ = (dd < rb) & ext & ~is_rim
    X[m_] = c_ + v_[m_] / np.maximum(dd[m_], 1e-9)[:, None] * rb[m_][:, None]
    if lining_by_ball:                                           # the first reading's laying keeps the ball it had (it is taken only far from the eyes), for the turn and stretch read off it below
        cf_ = ec_['cFar']; rf_ = ec_['rFar'] + S['lidClearMm']; va_ = Xa - cf_; da_ = np.linalg.norm(va_, axis=1); ma_ = (da_ < rf_) & seen_by_rays
        Xa[ma_] = cf_ + va_[ma_] / np.maximum(da_[ma_], 1e-9)[:, None] * rf_
    # the lining of the socket's front hangs straight back from the rim into the ball, like a curtain: each lining point goes behind the rim point nearest it
    # (as the old head had them), liningBehindRimOutMm outside the rim's line as seen from the front, and inside the ball by liningInBallMm and half its old
    # distance from that rim point (no more than liningDeepMostMm). Seen from the front a rim-to-lining triangle is then edge-on and covers none of the opening
    v2 = X - c_; d2 = np.linalg.norm(v2, axis=1); li_ = ~ext & (d2 < ec_['r'] + S['liningIntoBallWithinMm']) & (v2 @ ec_['axis'] > 0); mv_ = li_
    dr_, nr_ = cKDTree(X0[ri_]).query(X0[li_]); out_ = rt_[:, :2] - rt_[:, :2].mean(0); out_ /= np.maximum(np.linalg.norm(out_, axis=1, keepdims=True), 1e-9)
    xy_ = rt_[nr_, :2] + out_[nr_] * S['liningBehindRimOutMm']; zb_ = c_[2] + np.sqrt(np.maximum(ec_['r'] ** 2 - ((xy_ - c_[:2]) ** 2).sum(1), 0.0))
    was_ = X[li_].copy(); X[li_] = np.c_[xy_, np.minimum(zb_, rt_[nr_, 2]) - S['liningInBallMm'] - np.minimum(0.5 * dr_, S['liningDeepMostMm'])]; lin_eye |= li_; d2 = np.zeros(n); d2[li_] = np.linalg.norm(X[li_] - was_, axis=1); rin = 0.0
    rim_facts[nm].update(rimOffItsGoalAfterTheLayingMm=dict(middle=round(float(np.median(off_)), 3), most=round(float(off_.max()), 3)), liningPointsHungBehindTheRim=int(li_.sum()), farthestMovedMm=round(float(d2[li_].max()) if li_.any() else 0.0, 3))
    push.append(dict(eye=nm, ballRadiusMm=round(ec_['r'], 3), ballsBulgeMm=round(float(ec_['ur'].max() - ec_['r']), 3), middleWasMm=[round(float(v), 2) for v in ec_['was']], middleIsMm=[round(float(v), 2) for v in c_],
                     hisLidLineOffTheBallMm=dict(middle=round(ec_['offHisEyeMmMiddle'], 3), most=round(ec_['offHisEyeMmMost'], 3)),
                     pointsPushedOut=int(m_.sum()), mostMm=round(float((rb - dd)[m_].max()) if m_.any() else 0.0, 3)))
# no lining of a nostril out through the skin beside it: a lining point of the nose that a ray forward, sideways or upward
# from it finds no outer skin in front of is taken back along that ray to behind the outer skin it passed through
def rays(O, D, A, B, C):
    """nearest hit along each ray (inf where none): origins [n,3], one direction, triangles A,B,C [m,3]"""
    e1 = B - A; e2 = C - A; pv = np.cross(D, e2); det = (e1 * pv).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1.0 / np.where(ok, det, 1.0), 0.0)
    tv = O[:, None, :] - A[None]; u = (tv * pv[None]).sum(2) * inv; qv = np.cross(tv, e1[None]); v = (qv * D).sum(2) * inv; t = (qv * e2[None]).sum(2) * inv
    hit = ok[None] & (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (t > 0.05)
    return np.where(hit, t, np.inf).min(1)
tip = X[ext][np.argmax(X[ext, 2] - 0.02 * np.abs(X[ext, 0]) * 50)]; Bx = S['noseLiningBoxMm']
nose_l = np.nonzero(~ext & (np.abs(X[:, 0] - tip[0]) < Bx[0]) & (X[:, 1] > tip[1] - Bx[1]) & (X[:, 1] < tip[1] + Bx[2]))[0]
te = Tw[ext[Tw].all(1)]; ce = X[te].mean(1); te = te[(np.abs(ce[:, 0] - tip[0]) < Bx[0] + 40) & (ce[:, 1] > tip[1] - Bx[1] - 40) & (ce[:, 1] < tip[1] + Bx[2] + 40)]
isl = np.zeros(n, bool); isl[nose_l] = True; tl_ = Tw[isl[Tw].any(1)]
lin_moved = np.zeros(n, bool); lin_most = 0.0
for _ in range(3):
    for d_ in ((0, 0, 1), (0.7, 0, 0.7), (-0.7, 0, 0.7), (0.92, 0.1, 0.38), (-0.92, 0.1, 0.38), (0, 0.5, 0.86), (0.5, 0.4, 0.77), (-0.5, 0.4, 0.77), (0.35, -0.25, 0.9), (-0.35, -0.25, 0.9)):
        d_ = np.array(d_, float); d_ /= np.linalg.norm(d_); A_, B_, C_ = X[te[:, 0]], X[te[:, 1]], X[te[:, 2]]
        bare = np.isinf(rays(X[nose_l], d_, A_, B_, C_)); back = rays(X[nose_l], -d_, A_, B_, C_); mv = bare & (back < S['noseLiningBackMm'])
        X[nose_l[mv]] -= d_ * (back[mv] + S['noseLiningBehindMm'])[:, None]; lin_moved[nose_l[mv]] = True
        if mv.any(): lin_most = max(lin_most, float(back[mv].max()))
        # and the middles of the linings' triangles: a triangle whose middle stands bare takes its lining points back too
        cm = X[tl_].mean(1); bare = np.isinf(rays(cm, d_, A_, B_, C_)); back = rays(cm, -d_, A_, B_, C_); mv = bare & (back < S['noseLiningBackMm'])
        step = np.zeros(n); np.maximum.at(step, tl_[mv].ravel(), np.repeat(back[mv] + S['noseLiningBehindMm'], 3)); step[ext] = 0.0
        X -= d_ * step[:, None]; lin_moved |= step > 0
        if mv.any(): lin_most = max(lin_most, float(back[mv].max()))
info_nose = dict(liningPointsOfTheNose=int(len(nose_l)), takenBackBehindTheSkin=int(lin_moved.sum()), farthestThroughMm=round(lin_most, 2), behindMm=S['noseLiningBehindMm'])
under_hair = has & (sinkt[j] > 0.5)
on_face = has & ~under_hair

# ---- the shapes: each point's offsets go through the turn and stretch its neighbourhood took
A2 = (A @ A + A).tocoo()
i_, j_ = A2.row, A2.col; keep = i_ != j_; i_, j_ = i_[keep], j_[keep]
def turn_and_stretch(Xq):
    eo = X0[j_] - X0[i_]; en = Xq[j_] - Xq[i_]
    Mm = np.zeros((n, 3, 3)); Cm = np.zeros((n, 3, 3))
    np.add.at(Mm, i_, en[:, :, None] * eo[:, None, :]); np.add.at(Cm, i_, eo[:, :, None] * eo[:, None, :])
    N1 = normals(Xq, Tw); sc = np.sqrt(np.einsum('nii->n', Mm @ np.transpose(Mm, (0, 2, 1))) / np.maximum(np.einsum('nii->n', Cm @ np.transpose(Cm, (0, 2, 1))), 1e-12)) ** 0.5
    lam = 0.3 * np.einsum('nii->n', Cm) / 3
    Mm += (lam * sc)[:, None, None] * (N1[:, :, None] * N0[:, None, :]); Cm += lam[:, None, None] * (N0[:, :, None] * N0[:, None, :])
    Af_ = Mm @ np.linalg.inv(Cm)
    for _ in range(2):                                              # a little smoothing over the net
        Af_ = 0.5 * Af_ + 0.5 * (A @ Af_.reshape(n, 9)).reshape(n, 3, 3) / deg[:, None, None]
    return Af_
def bounded(Af_):
    """no direction stretched over stretchMost times (singular values clipped from above alone): beside the nose's wing on the film tier the net
    read a stretch of 5 off the nostril's lining taken back behind the skin, and cheekPuff moved 16 points 58 mm"""
    u_, s_, vt_ = np.linalg.svd(Af_); over = (s_ > S['stretchMost']).any(1)
    return (u_ * np.minimum(s_, S['stretchMost'])[:, None, :]) @ vt_, int(over.sum()), float(s_.max())
Af, stretch_over, stretch_most = bounded(turn_and_stretch(X))
N1 = normals(X, Tw)
if lining_by_ball:                                              # the turn and stretch too is the first reading's wherever the laying is (the smoothing would else carry the second reading four rings out)
    Xa = np.where((wq > 0)[:, None], Xa, X); Af = wq[:, None, None] * Af + (1 - wq)[:, None, None] * bounded(turn_and_stretch(Xa))[0]
Sn = np.einsum('nij,knj->kni', Af, Sw)
# the blink: the lining squashed behind each lid spoils the turn and stretch read off the net there, and the points the old lid kept folded under the
# brow have no place of their own on his surface, so a blink carried as a move leaves the ball seen and the lid crumpled. Round each eye the blink
# therefore ENDS where the old head's closed lid lay over its ball, carried to where the ball is now; the share goes by how far the old move took a
# point (none under lidEndFromMm[0], all from lidEndFromMm[1]) and falls to nothing between lidEndWithinMm[0] and [1] from the ball's middle.
ends = []
for bn, nm in (('eyeBlinkLeft', 'eyeball_L'), ('eyeBlinkRight', 'eyeball_R')):
    if bn not in names: continue
    k_ = names.index(bn); c_ = eye_c[nm]['c']; dc = c_ - np.asarray(eye_c[nm]['was'], float)
    wl = np.clip((S['lidEndWithinMm'][1] - np.linalg.norm(X[:, :2] - c_[:2], axis=1)) / (S['lidEndWithinMm'][1] - S['lidEndWithinMm'][0]), 0, 1); wl = wl * wl * (3 - 2 * wl)
    ms = np.clip((np.linalg.norm(Sw[k_], axis=1) - S['lidEndFromMm'][0]) / (S['lidEndFromMm'][1] - S['lidEndFromMm'][0]), 0, 1); ms = ms * ms * (3 - 2 * ms)
    # the old closed lid, carried with the ball, then taken as the laying took the seen skin about where it ends (the mean of what the nearest 12 seen points
    # of the old net, carried, went through on their way to his surface, each weighed by its nearness across and up: exp(-(d / lidEndWarpMm)^2)); so a
    # point ends as far along the lid as it rests, and the two lids' edges, which met in the old head, still meet
    E_ = X0 + Sw[k_] + dc; nb_ = np.nonzero(ext & (np.linalg.norm(X0[:, :2] + dc[:2] - c_[:2], axis=1) < S['lidEndWithinMm'][1] + 12.0))[0]
    dq_, iq_ = cKDTree(X0[nb_, :2] + dc[:2]).query(E_[:, :2], k=12); wq_ = np.exp(-(dq_ / np.maximum(S['lidEndWarpMm'], dq_[:, 2:3])) ** 2) + 1e-12
    E_ = E_ + (wq_[:, :, None] * (X[nb_] - X0[nb_] - dc)[iq_]).sum(1) / wq_.sum(1)[:, None]
    wm = (wl * ms)[:, None]; Sn[k_] = (1 - wm) * Sn[k_] + wm * (E_ - X)
    # the upper lid (points the old blink took downward) ends lidOverlapMm further down and a little forward, by its share: the two edges are straight runs
    # between few points and, ending on one line, left the ball seen between them in a slit up to 0.8 mm high on the rough tier
    ov_ = S['lidOverlapMm'] * wm[:, 0] * (Sw[k_][:, 1] < 0); Sn[k_][:, 1] -= ov_; Sn[k_][:, 2] += 0.3 * ov_
    r_to = np.minimum(np.linalg.norm(X - c_, axis=1), ball_r(eye_c[nm], X + Sn[k_]) + S['lidClearMm'])       # and no seen skin nearer the ball at the end than the clearance (its bulge too), or than it lies at rest
    v_ = X + Sn[k_] - c_; dd = np.linalg.norm(v_, axis=1); m_ = (dd < r_to - 1e-6) & ext & (np.abs(Sn[k_]).max(1) > 0)
    if m_.any(): Sn[k_][m_] = c_ + v_[m_] / np.maximum(dd[m_], 1e-9)[:, None] * r_to[m_][:, None] - X[m_]
    ends.append(dict(shape=bn, eye=nm, ballCarriedMm=[round(float(v), 2) for v in dc], pointsWithAShare=int((wm > 0).sum()), pointsWhollyAtTheOldEnd=int((wm >= 1).sum()), pointsPushedOffTheBallAtTheEnd=int(m_.sum()), mostMm=round(float((r_to - dd)[m_].max()) if m_.any() else 0.0, 3)))
# the socket's lining that now lies in the ball goes, in every shape, as the rim point nearest it goes (no farther than its own old move was long, so
# lining that stood still stands still), and in no shape comes nearer the ball's face from inside than liningStaysInMm
li_all = np.nonzero(lin_eye)[0]; lin_out = 0
if len(li_all):
    _, nr_ = cKDTree(X0[rim_i]).query(X0[li_all]); nr_ = rim_i[nr_]
    m_r = np.linalg.norm(Sw[:, nr_], axis=2); m_l = np.linalg.norm(Sw[:, li_all], axis=2); f_ = np.minimum(1.0, m_l / np.maximum(m_r, 1e-6)); Sn[:, li_all] = Sn[:, nr_] * f_[:, :, None]
    for nm in ('eyeball_L', 'eyeball_R'):
        ec_ = eye_c[nm]; q_ = li_all[np.linalg.norm(X[li_all] - ec_['c'], axis=1) < ec_['r'] + 1.0]; rin = ec_['r'] - S['liningStaysInMm']
        for k_ in range(len(Sn)):
            v_ = X[q_] + Sn[k_][q_] - ec_['c']; dd = np.linalg.norm(v_, axis=1); o_ = dd > rin
            if o_.any(): Sn[k_][q_[o_]] = ec_['c'] + v_[o_] / dd[o_][:, None] * rin - X[q_[o_]]; lin_out += int(o_.sum())
# the file's bytes: each shape's move shortened by a floor (no step where it ends), and none at all for skin wholly under his hair
fl = S['shapeFloorMm'][tier]; mg = np.linalg.norm(Sn, axis=2, keepdims=True); Sn = Sn * np.maximum(0.0, mg - fl) / np.maximum(mg, 1e-9)
deep = under_hair.copy(); e_ = np.r_[Tw[:, [0, 1]], Tw[:, [1, 2]], Tw[:, [2, 0]]]
for _ in range(2):
    out_ = ~deep; touch = np.zeros(n, bool); touch[e_[out_[e_[:, 1]], 0]] = True; touch[e_[out_[e_[:, 0]], 1]] = True; deep = deep & ~touch
Sn[:, deep] = 0.0
info_shapes = dict(floorMm=fl, pointsWhoseStretchWasBounded=stretch_over, stretchMostRead=round(stretch_most, 2), stretchMost=S['stretchMost'], seenIslandsByTheBallsTakenAsLining=islands, pointsWhollyUnderHisHairWithNoMove=int(deep.sum()), movesKept=int((np.abs(Sn).max(2) > 0).sum()))

# ---- the mouth's own parts and the eyes: one turn, size and move for all of them, from the lips' skin
def similarity(Xa, Xb):
    ca, cb = Xa.mean(0), Xb.mean(0); H = (Xa - ca).T @ (Xb - cb); U, s_, Vt = np.linalg.svd(H); d_ = np.sign(np.linalg.det(Vt.T @ U.T))
    R = Vt.T @ np.diag([1, 1, d_]) @ U.T; k = (s_ * [1, 1, d_]).sum() / ((Xa - ca) ** 2).sum()
    return k, R, cb - k * R @ ca
i60 = 60 - S['marksFrom']; mouth_c = np.c_[mo, zo][i60]
lips = ext & (np.linalg.norm(X0 - mouth_c, axis=1) < 32)
k_m, R_m, t_m = similarity(X0[lips], X[lips])
info = dict(tool='fit.py', tier=tier, skin=dict(points=int(len(P0)), welded=int(n), triangles=int(len(Tw)), seenFromOutside=int(ext.sum()), lining=int((~ext).sum()),
            onHisFace=int(on_face.sum()), underHisHair=int(under_hair.sum()), ringPoints=int(len(ring))),
            marks=dict(used=int(good.sum()), movedMmMiddle=round(float(np.median(np.linalg.norm(Mn - Mo, axis=1))), 2), movedMmMost=round(float(np.linalg.norm(Mn - Mo, axis=1).max()), 2)),
            rounds=hist, mouthParts=dict(size=round(float(k_m), 4), turnDeg=round(float(np.degrees(np.arccos(np.clip((np.trace(R_m) - 1) / 2, -1, 1)))), 2), moveMm=[round(float(v), 2) for v in (k_m * R_m @ mouth_c + t_m - mouth_c)]),
            settings=S, shapes=info_shapes, lids=dict(rimPoints=int(len(rim_i)), theRimOnHisLidLine=rim_facts, liningMovesHeldInsideTheBall=lin_out, hisRimPoints=int(len(his_rim)), hisEyeTrianglesShareEveryRimPointWithHisSkin=True if len(his_rim) else False, pushedOffTheBalls=push, theBlinksEnd=ends, liningByItsBall=lining_by_ball, laidTwice=laid_twice))
np.savez(a.out + '.fit.npz', X0=X0, X=X, Tw=Tw, ext=ext, under_hair=under_hair, on_face=on_face, Mo=Mo, Mn=Mn)

# ---- his hair as a still piece of its own
hair_given = None
if a.hair_piece:
    # the hair builder's piece (pipeline/look/bench/donnie_hair/tripo on agent/head-donnie-hair): points, normals, tangents, its own
    # unwrapping in one piece (v down) and triangles, in the file's own units; brought into this head's frame, nothing else changed
    hp = np.load(a.hair_piece); fr = S['fileFrame']
    ro, ya = np.radians(fr['rollDeg']), np.radians(fr['yawDeg'])    # the same turn, size and move tripo_cut.py gave his surface (cut.json)
    Rz_ = np.array([[np.cos(-ro), -np.sin(-ro), 0], [np.sin(-ro), np.cos(-ro), 0], [0, 0, 1]]); Ry_ = np.array([[np.cos(ya), 0, np.sin(ya)], [0, 1, 0], [-np.sin(ya), 0, np.cos(ya)]]); Rf = Ry_ @ Rz_
    Vh = ((hp['co'].astype(np.float64) - np.array(fr['origin'])) @ Rf.T) * fr['mmAUnit']; Vh[:, 2] += fr['irisFrontMm']
    Fh = hp['tri'].astype(np.int64); Nhh = hp['no'].astype(np.float64) @ Rf.T
    ta_ = hp['ta'].astype(np.float64); ta_ = np.c_[ta_[:, :3] @ Rf.T, ta_[:, 3]]
    hair_given = dict(uv=hp['uv'].astype(np.float64), ta=ta_)
    used_ = np.zeros(len(Vh), bool); used_[Fh] = True     # points no triangle uses (the rim he left out) are not written; the others keep his order
    if not used_.all():
        rn_ = np.cumsum(used_) - 1; Vh = Vh[used_]; Nhh = Nhh[used_]; Fh = rn_[Fh]; hair_given['uv'] = hair_given['uv'][used_]; hair_given['ta'] = ta_[used_]
    hair_given['left'] = dict(pointsOfHisNoTriangleUsesLeftOut=int((~used_).sum()), pointsKeptInHisOrder=int(used_.sum()), triangles=int(len(Fh)))
    d_h = cKDTree(P[kp == 2]).query(Vh)[0]; hair_given['off'] = dict(toHisHairPointsMmMean=round(float(d_h.mean()), 3), most=round(float(d_h.max()), 3))
else:
    import fast_simplification, xatlas
    # the whole surface reduced, then its triangles that lie on his hair (so the reducer has a closed surface to work on)
    _, f2, w2 = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); w2 = w2.ravel(); Pw_ = P[f2]; Tw_ = w2[Th]
    Tw_ = Tw_[(Tw_[:, 0] != Tw_[:, 1]) & (Tw_[:, 1] != Tw_[:, 2]) & (Tw_[:, 0] != Tw_[:, 2])]
    nh = a.hair_triangles or S['hairTriangles'][tier]
    tree_all = cKDTree(P)
    target = int(nh * 1.25)
    def reduce(V_, F_, count):
        """in steps: the reducer stops short of a small count in one go on a surface this fine"""
        V_ = V_.astype(np.float32); F_ = F_.astype(np.int32)
        for agg in (5, 7, 8, 9):
            if len(F_) <= count * 1.02: break
            V_, F_ = fast_simplification.simplify(V_, F_, target_count=int(count), agg=agg)
            F_ = F_[(F_[:, 0] != F_[:, 1]) & (F_[:, 1] != F_[:, 2]) & (F_[:, 0] != F_[:, 2])]
        return V_.astype(np.float64), F_
    Vmid, Fmid = reduce(Pw_, Tw_, 120000)
    for _ in range(4):
        Va, Fa = reduce(Vmid, Fmid, target)
        cen = Va[Fa].mean(1); is_hair = (kp[tree_all.query(cen)[1]] == 2) & (cen[:, 1] > S['hairDropUnderMm'])
        if abs(is_hair.sum() - nh) < 0.05 * nh and is_hair.sum() <= nh * 1.01: break
        target = int(target * nh * 0.98 / max(1, is_hair.sum()))
    Fh = Fa[is_hair]; usedh = np.unique(Fh); rmh = np.full(len(Va), -1); rmh[usedh] = np.arange(len(usedh)); Vh = Va[usedh]; Fh = rmh[Fh]
    Nhh = normals(Vh, Fh)

# ---- the new unwrapping
import unwrap
centre = np.array(S['unwrapCentreMm'], float)
med = np.median(Cw[ext, :3], axis=0)
Cs = np.ones((n, 4)); Cs[~ext, :3] = np.clip(Cw[~ext, :3] / med, 0, 1)
# how much of the picture each point of the skin asks for: the face 1; the back of the head, the neck's lower end, skin
# under his hair and the linings of the sockets, nostrils and mouth a share of it
imp = np.ones(n); ang_ = np.degrees(np.abs(np.arctan2(X[:, 0] - centre[0], X[:, 2] - centre[2]))); Wt = S['pictureShare']
imp[ang_ > Wt['behindDeg']] = Wt['behind']; low_ = X[:, 1] < Wt['lowUnderMm']; imp[low_] = np.minimum(imp[low_], Wt['low']); imp[under_hair] = Wt['underHair']; imp[~ext] = Wt['lining']
# only the triangles whose three points are seen from outside at rest are unwrapped and own texels. Every other triangle
# (rims, linings, the skin a shape uncovers) is given the texels of the skin beside it, below; there is no fill texel
lin_t = ~ext[Tw].all(1); T_out = Tw[~lin_t]; T_lin = Tw[lin_t]
if hair_given and tier == 'rough':
    (o_s, o_h), at = unwrap.unwrap([dict(X=X, T=T_out, imp=imp, main=True), dict(X=Vh, T=Fh, imp=np.full(len(Vh), Wt['hairRough']), uv=hair_given['uv'], most=Wt['hairMost'])], centre, S['atlasPx'][tier], main_tall=Wt['mainTall'][tier])
elif hair_given:
    (o_s,), at = unwrap.unwrap([dict(X=X, T=T_out, imp=imp, main=True)], centre, S['atlasPx'][tier], main_tall=Wt['mainTall'][tier])
    o_h = (np.arange(len(Vh)), Fh, hair_given['uv'])
elif tier == 'rough':
    (o_s, o_h), at = unwrap.unwrap([dict(X=X, T=T_out, imp=imp, main=True), dict(X=Vh, T=Fh, imp=np.full(len(Vh), Wt['hairRough']))], centre, S['atlasPx'][tier], main_tall=Wt['mainTall'][tier])
else:
    (o_s,), at = unwrap.unwrap([dict(X=X, T=T_out, imp=imp, main=True)], centre, S['atlasPx'][tier], main_tall=Wt['mainTall'][tier])
    (o_h,), at2 = unwrap.unwrap([dict(X=Vh, T=Fh, imp=np.ones(len(Vh)))], centre, 1024); info['hairPieces'] = at2['pieces']
vm, Fs, uv = o_s; vm2, F2, uv2 = o_h
# ---- the skin beside: each point that is in no unwrapped triangle takes the uv of the unwrapped point nearest to it along
# the edges among those that lie rimInMm or more in from the rim (so a rim triangle reads the skin just inside the rim, turned
# over, and a triangle further in reads the skin next to that). A point is doubled only where its triangles need the uv of
# different pieces of the unwrapping; a corner whose source has no copy on its triangle's piece takes another corner's uv.
import scipy.sparse as _sp, scipy.sparse.csgraph as _cg
from collections import Counter
nO = len(vm); in_vm = np.zeros(n, bool); in_vm[vm] = True
_e = np.r_[Fs[:, [0, 1]], Fs[:, [1, 2]]]; isl = _cg.connected_components(_sp.coo_matrix((np.ones(len(_e)), (_e[:, 0], _e[:, 1])), shape=(nO, nO)), directed=False)[1]
copies = [[] for _ in range(n)]
for g_, p_ in enumerate(vm): copies[p_].append(g_)
E_ = np.r_[Tw[:, [0, 1]], Tw[:, [1, 2]], Tw[:, [2, 0]]]; G_ = _sp.coo_matrix((np.maximum(np.linalg.norm(X[E_[:, 0]] - X[E_[:, 1]], axis=1), 1e-6), (E_[:, 0], E_[:, 1])), shape=(n, n)).tocsr()
from_rim = _cg.dijkstra(G_, directed=False, indices=np.nonzero(~in_vm)[0], min_only=True)
src_ok = in_vm & (from_rim >= S['rimInMm'])
far2, _p2, near2 = _cg.dijkstra(G_, directed=False, indices=np.nonzero(src_ok)[0], min_only=True, return_predecessors=True)
lost = ~np.isfinite(far2); si_ = np.nonzero(src_ok)[0]
if lost.any(): near2[lost] = si_[cKDTree(X[si_]).query(X[lost])[1]]
near2[src_ok] = np.nonzero(src_ok)[0]
# one piece for each hidden point: among the copies of its source, the one on the piece that most of the seen corners of its
# triangles also lie on; a triangle then lies on the piece most of its corners name, and a corner is doubled only when its
# own piece is another
vote = [Counter() for _ in range(n)]
for t_ in T_lin:
    for p_ in t_:
        if in_vm[p_]: continue
        for q_ in t_:
            if in_vm[q_]:
                for c_ in copies[q_]: vote[p_][int(isl[c_])] += 1
d0 = np.full(n, -1)
for p_ in np.unique(T_lin):
    if in_vm[p_]: continue
    cs_ = copies[int(near2[p_])]; d0[p_] = max(cs_, key=lambda c_: vote[p_][int(isl[c_])])
# the triangles' pieces and the hidden points' pieces are settled together in a few rounds (a hidden point goes to the piece most
# of its triangles lie on), so that as few points as can be are doubled
T_lin = np.asarray(T_lin); hid_pts = np.unique(T_lin[~in_vm[T_lin]]); lab = {int(p_): int(isl[d0[p_]]) for p_ in hid_pts}
seen_pc = {int(p_): set(int(isl[c_]) for c_ in copies[p_]) for p_ in np.unique(T_lin[in_vm[T_lin]])}
def tri_piece(t_):
    cnt = Counter()
    for p_ in t_:
        if in_vm[p_]:
            for q_ in seen_pc[int(p_)]: cnt[q_] += 1
        else: cnt[lab[int(p_)]] += 1.01
    return max(sorted(cnt), key=lambda q_: cnt[q_])
for _round in range(6):
    tp = [tri_piece(t_) for t_ in T_lin]; pv = {}
    for t_, I_ in zip(T_lin, tp):
        for p_ in t_:
            if not in_vm[p_]: pv.setdefault(int(p_), Counter())[I_] += 1
    ch = 0
    for p_, c_ in pv.items():
        b_ = max(sorted(c_), key=lambda q_: (c_[q_], q_ == lab[p_]))
        if b_ != lab[p_]: lab[p_] = b_; ch += 1
    if not ch: break
tp = [tri_piece(t_) for t_ in T_lin]
# the source of a point on a piece: its own copy there; else its nearest source's copy there; else the nearest source point of
# that piece (in space), one for the point on that piece whichever triangle asks
_trees = {}; out_src = np.nonzero(src_ok[vm])[0]
def on_piece(p_, I_):
    k_ = (int(p_), int(I_))
    if k_ in _don: return _don[k_]
    c_ = next((c_ for c_ in copies[p_] if isl[c_] == I_), None) if in_vm[p_] else None
    if c_ is None: c_ = next((c_ for c_ in copies[int(near2[p_])] if isl[c_] == I_), None)
    if c_ is None:
        if I_ not in _trees:
            g_ = out_src[isl[out_src] == I_]
            if len(g_) == 0: g_ = np.nonzero(isl == I_)[0]
            _trees[I_] = (cKDTree(X[vm[g_]]), g_)
        c_ = int(_trees[I_][1][_trees[I_][0].query(X[p_])[1]]); _off.add(k_)
    _don[k_] = int(c_); return _don[k_]
_don = {}; _off = set(); made = {}; made_p = []; made_d = []; F_lin = []; off_piece = 0; no_common = 0
for t_, I_ in zip(T_lin, tp):
    tri_ = []; off_ = False
    for p_ in t_:
        d_ = on_piece(p_, I_); off_ |= (int(p_), int(I_)) in _off
        if in_vm[p_] and vm[d_] == p_: tri_.append(d_); continue
        k_ = (int(p_), int(d_))
        if k_ not in made: made[k_] = nO + len(made_p); made_p.append(int(p_)); made_d.append(int(d_))
        tri_.append(made[k_])
    off_piece += off_; F_lin.append(tri_)
made_p = np.array(made_p, int); made_d = np.array(made_d, int); F_lin = np.array(F_lin, int).reshape(-1, 3)
info['linings'] = dict(trianglesWithAPointNotSeenAtRest=int(len(T_lin)), theirPointsOutsideTheUnwrapping=int((~in_vm[np.unique(T_lin)]).sum()), pointsMadeForThem=int(len(made_p)),
                       ofThemDoubles=int(len(made_p) - len(np.unique(made_p))), sourcesInFromTheRimMm=S['rimInMm'], pointsWithNoSourceAlongTheEdges=int((lost & ~in_vm).sum()),
                       trianglesWithACornerOffTheirPiece=int(off_piece), trianglesWhoseSeenCornersShareNoPiece=int(no_common), fillTexel=None, outerPointsWithTheSeams=int(nO), trianglesThatOwnTexels=int(len(Fs)))
vm = np.r_[vm, made_p]; Fs = np.r_[Fs, F_lin]; uv = np.r_[uv, uv[made_d]]
skin = dict(P=X[vm] / mm, N=N1[vm], UV=uv, C=Cs[vm], T=Fs, S=Sn[:, vm] / mm, names=names)
info['noseLinings'] = info_nose; info['skin']['pointsWithTheNewSeams'] = int(len(vm)); info['unwrapping'] = dict(at, pictureShare=Wt)
hair = dict(P=Vh[vm2] / mm, N=Nhh[vm2], UV=uv2, T=F2)
if hair_given and tier == 'film': hair['TAN'] = hair_given['ta'][vm2]
if hair_given: info['hairPiece'] = dict(file=os.path.basename(a.hair_piece), sha256=hashlib.sha256(open(a.hair_piece, 'rb').read()).hexdigest(), frame=S['fileFrame'], **hair_given['off'], **hair_given['left'])
info['hair'] = dict(points=int(len(hair['P'])), triangles=int(len(hair['T'])), pointsBeforeTheSeams=int(len(Vh)))

# ---- the file
W = glbio.Writer()
import bake_png
blank_n = bake_png.png(np.tile(np.array([128, 128, 255], np.uint8), (4, 4, 1))); blank_c = bake_png.png(np.tile(np.array([200, 130, 125], np.uint8), (4, 4, 1)))
mats = []; mat_i = {}; images = []; textures = []
def tex(name, raw, mime='image/png'):
    images.append(dict(bufferView=W.view(raw), mimeType=mime, name=name)); textures.append(dict(source=len(images) - 1, sampler=0)); return len(textures) - 1
hair_pics = None
if a.hair_glb and tier == 'film':
    Jh, Bh = glbio.load(a.hair_glb); mh = next(m for m in Jh['materials'] if m['name'] == 'donnie_clay_hair')
    def pic_of(ti):
        im = Jh['images'][Jh['textures'][ti]['source']]; v = Jh['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0)
        return bytes(Bh[o:o + v['byteLength']]), im['mimeType']
    hair_pics = dict(colour=pic_of(mh['pbrMetallicRoughness']['baseColorTexture']['index']), normal=pic_of(mh['normalTexture']['index']), material=mh)
    info['hairPiece']['picturesFrom'] = dict(file=os.path.basename(a.hair_glb), sha256=hashlib.sha256(open(a.hair_glb, 'rb').read()).hexdigest(), roughness=mh['pbrMetallicRoughness'].get('roughnessFactor'),
                                             colourBytes=len(hair_pics['colour'][0]), normalBytes=len(hair_pics['normal'][0]))
def mat(name):
    if name in mat_i: return mat_i[name]
    m = json.loads(json.dumps(next(m for m in J['materials'] if m['name'] == name)))
    m.pop('normalTexture', None); m['pbrMetallicRoughness'].pop('baseColorTexture', None)
    if name in ('donnie_clay_face', 'donnie_clay_hair'):
        m['pbrMetallicRoughness']['baseColorTexture'] = dict(index=tex(name + '-colour.' + tier, blank_c)); m['normalTexture'] = dict(index=tex(name + '-normal.' + tier, blank_n))
        m['pbrMetallicRoughness']['roughnessFactor'] = 0.72
    if name == 'donnie_clay_hair' and hair_pics:                # the piece's own pictures and its own roughness, as its builder made them
        textures.pop(); textures.pop(); images.pop(); images.pop()
        m['pbrMetallicRoughness']['baseColorTexture'] = dict(index=tex(name + '-colour.' + tier, *hair_pics['colour'])); m['normalTexture'] = dict(index=tex(name + '-normal.' + tier, *hair_pics['normal']))
        if 'scale' in hair_pics['material'].get('normalTexture', {}): m['normalTexture']['scale'] = hair_pics['material']['normalTexture']['scale']
        m['pbrMetallicRoughness']['roughnessFactor'] = hair_pics['material']['pbrMetallicRoughness'].get('roughnessFactor', 0.72)
    mats.append(m); mat_i[name] = len(mats) - 1; return mat_i[name]
def moved(m, shapes_too=True):
    """a part of the mouth: the lips' one turn, size and move"""
    o = dict(m); o['P'] = (k_m * (m['P'] * mm) @ R_m.T + t_m) / mm; o['N'] = m['N'] @ R_m.T
    if len(m['S']): o['S'] = k_m * m['S'] @ R_m.T
    return o
nodes = []; meshes = []
def add(name, m, material, extras=None, translation=None):
    ex = dict(extras or {})
    if m.get('names'): ex['targetNames'] = list(m['names'])
    me = dict(name=name, primitives=[W.prim(m, mat(material))])
    if ex: me['extras'] = ex
    if m.get('names'): me['weights'] = [0] * len(m['names'])
    meshes.append(me); nd = dict(name=name, mesh=len(meshes) - 1)
    if translation: nd['translation'] = translation
    nodes.append(nd)
for nm in ('eyeball_L', 'eyeball_R'):
    add(nm, old[nm], old[nm]['material'], {k: v for k, v in old[nm]['extras'].items() if k != 'targetNames'}, [float(v) / mm for v in eye_c[nm]['c']])
left_out = [x for x in a.leave_out.split(',') if x]
def less(m):
    """a mesh without the shapes named by --leave-out"""
    if not left_out or not m.get('names'): return m
    keep = [i for i, x in enumerate(m['names']) if x not in left_out]; o = dict(m); o['names'] = [m['names'][i] for i in keep]; o['S'] = m['S'][keep]; return o
if left_out: info['shapesLeftOut'] = dict(asked=left_out, ofTheHead=[x for x in names if x in left_out], headKeeps=len([x for x in names if x not in left_out]))
ex_head = {k: v for k, v in head['extras'].items() if k != 'targetNames'}
if tier == 'rough':
    nS = len(skin['P']); nH = len(hair['P'])
    both = dict(P=np.r_[skin['P'], hair['P']], N=np.r_[skin['N'], hair['N']], UV=np.r_[skin['UV'], hair['UV']], C=np.r_[skin['C'], np.ones((nH, 4))],
                part=np.r_[np.zeros(nS), np.full(nH, 6.0)], T=np.r_[skin['T'], hair['T'] + nS], S=np.concatenate([skin['S'], np.zeros((len(names), nH, 3))], 1), names=names)
    add('head', less(both), 'donnie_clay_face', ex_head)
    add('mouth', less(moved(old['mouth'])), old['mouth']['material'], {k: v for k, v in old['mouth']['extras'].items() if k != 'targetNames'})
else:
    add('hair', hair, 'donnie_clay_hair')
    add('head', skin, 'donnie_clay_face', ex_head)
    for nm in ('gums', 'teeth_lower', 'teeth_upper'):
        add(nm, moved(old[nm]), old[nm]['material'], {k: v for k, v in old[nm]['extras'].items() if k != 'targetNames'})
root = next(nd for nd in J['nodes'] if nd['name'] == 'donnie_head')
nodes.append(dict(name='donnie_head', children=list(range(len(nodes))), translation=root['translation']))
Jo = dict(asset=dict(version='2.0', generator='pipeline/heads/donnie/tripo/fit.py'), scene=0, scenes=[dict(name='Scene', nodes=[len(nodes) - 1])], nodes=nodes, meshes=meshes, materials=mats,
          textures=textures, images=images, samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)])
if J.get('extensionsUsed'): Jo['extensionsUsed'] = J['extensionsUsed']
info['fileBytesBeforeThePictures'] = W.write(a.out, Jo)
info['file'] = dict(points=int(sum(len(old[k]['P']) for k in old if k.startswith('eyeball')) + len(skin['P']) + len(hair['P']) + sum(len(old[k]['P']) for k in ('gums', 'teeth_lower', 'teeth_upper', 'mouth') if k in old)),
                    triangles=int(sum(len(old[k]['T']) for k in old if k.startswith('eyeball')) + len(skin['T']) + len(hair['T']) + sum(len(old[k]['T']) for k in ('gums', 'teeth_lower', 'teeth_upper', 'mouth') if k in old)), draws=len(meshes))
if a.report: json.dump(info, open(a.report, 'w'), indent=1)
print(json.dumps(info))
