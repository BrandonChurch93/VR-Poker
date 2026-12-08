"""nose_shut.py: the nostrils' linings laid shut on his surface with his paint, and the mouth's lining points that stood out through the cheek
brought back (numpy, scipy, PIL).

    python3 nose_shut.py --glb TIER.glb --fit TIER.glb.fit.npz --src /tmp/fit --out OUT.glb [--report x.json]

THE CAUSE (MEASURED on the pair of b0d0b97c): fit.py's rule 'no lining of a nostril out through the skin beside it' took a lining point back
along a ray until it stood behind the outer skin the ray had passed. For the rays that run sideways the outer skin behind a point by the nose's
base is the far cheek: on film points of the mouth's and the nostrils' linings went up to 80 mm sideways and stand 2.5 mm OUTSIDE the left cheek
(at [84.7, -69.3, -11.0] and [92.1, -68.2, -15.5] mm), and the triangles between them and the nose's base cross the cheek's skin: the two black
slits on the left cheek at rest and the dark pieces by the nose's wing.

WHAT THIS DOES, nothing else touched:
  1. THE NOSTRILS. His file has no hole there: the nostril is painted on a closed surface. Each nostril's lining (the part of the net not seen
     from outside that hangs from the nostril's rim; --fit says which points are seen) is DROPPED, points and triangles, with the few single
     triangles of skin left standing inside it. The hole that leaves in the skin is closed by ONE skin (fill): the rim's own many-sided shape
     cut into the triangles of least whole area, inner edges longer than --patch-mm halved (never one that stands on a longer rim edge), the new
     points laid at the mean of their neighbours and onto his surface where it lies within --snap-within mm and faces the same way. The new skin
     is wound as the skin beside it. Its rim points are copies of the rim's (place, normal, shapes); an inner point goes in every shape as the
     mean of its neighbours with the rim held; its normal is his. Its colour is his paint at that place: all of a nostril's new points read
     ONE texel of the picture (a seen skin texel near by, light enough, the flattest in the normal picture) and COLOR_0 carries his paint over
     that texel.
  2. THE MOUTH'S LINING. A lining point outside the nostrils that has an edge more than --stretch times its length on the old head and
     --grown mm longer, with the lining points round it (--rings), is laid at the mean of its neighbours with all others held, rest and every
     shape; then any of them that is not --under mm under his surface goes there.
  3. --floor-mm F: a move shorter than F in a shape is no move (the list of that shape loses the entry); for the film file's bound of bytes.
The new triangles stand where the first dropped lining triangle stood (after the triangles that own texels), so the tier's json must say the
new count of linings (the report's liningTriangles).
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from scipy.sparse import coo_matrix, csr_matrix
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--fit', required=True); ap.add_argument('--src', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--report'); ap.add_argument('--stretch', type=float, default=2.5); ap.add_argument('--grown', type=float, default=3.0); ap.add_argument('--rings', type=int, default=1)
ap.add_argument('--under', type=float, default=1.5); ap.add_argument('--sink', type=float, default=0.0); ap.add_argument('--texel-within', type=float, default=30.0); ap.add_argument('--patch-mm', type=float, default=1.5); ap.add_argument('--snap-within', type=float, default=2.5); ap.add_argument('--island-most', type=int, default=40); ap.add_argument('--floor-mm', type=float, default=0.0)
a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = m['P'] * 1000.0; T = np.asarray(m['T']); S = np.asarray(m['S']) * 1000.0; n = len(P)
z = np.load(a.fit); X0 = z['X0']; Xf = z['X']; ext_w = z['ext']
dw, w = cKDTree(Xf).query(P); known = dw < 0.5                                  # file point -> the fit's welded point (the hair laid in later has none)
_, g = np.unique(np.round(P, 3), axis=0, return_inverse=True); g = g.ravel(); ng = int(g.max()) + 1      # points that stand at one place go together
rep_of = np.zeros(ng, np.int64); rep_of[g] = np.arange(n)
ext = np.ones(ng, bool); ext[g[known]] = ext_w[w[known]]; old = np.full((ng, 3), np.nan); old[g[known]] = X0[w[known]]
G = rep_of                                                                     # one file point a place
Tg = g[T]; E = np.unique(np.sort(np.concatenate([Tg[:, [0, 1]], Tg[:, [1, 2]], Tg[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]
Pg = P[G]; Sg = S[:, G]
A = coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(ng, ng)).tocsr(); deg = np.asarray(A.sum(1)).ravel()
def mean_of_neighbours(free, Xg, Sg_):
    """the free points at the mean of their neighbours, the others held: rest and every shape by the one solve"""
    f = np.nonzero(free)[0]; h = np.nonzero(~free)[0]; L = (csr_matrix((deg, (np.arange(ng), np.arange(ng))), shape=(ng, ng)) - A).tocsr()
    lu = splu(L[f][:, f].tocsc()); R = -L[f][:, h]
    Xn = Xg.copy(); Xn[f] = np.stack([lu.solve(np.asarray(R @ Xg[h, k]).ravel()) for k in range(3)], 1)
    Sn = Sg_.copy()
    for s in range(len(Sn)):
        rhs = R @ Sn[s][h]
        if np.abs(rhs).max() > 0: Sn[s][f] = np.stack([lu.solve(np.asarray(rhs[:, k]).ravel()) for k in range(3)], 1)
        else: Sn[s][f] = 0.0
    return Xn, Sn
def fill(R3, h, snap, rounds=3):
    """a hole in the skin, its rim R3 (places in order, not flat), closed by one skin: the rim's many-sided shape cut into the triangles of least
    whole area (every cut between two rim places tried, the least kept, as one fills a hole in a scan), then every inner edge longer than h halved,
    longest first, the new points laid at the mean of their neighbours and handed to snap (onto his surface) a few times.
    Returns the points (the rim's first) and the triangles, wound as the rim runs."""
    n_ = len(R3); ar = lambda i, j, l: 0.5 * float(np.linalg.norm(np.cross(R3[j] - R3[i], R3[l] - R3[i])))
    W = np.zeros((n_, n_)); K = -np.ones((n_, n_), np.int64)
    for gap in range(2, n_):
        for i in range(0, n_ - gap):
            j = i + gap; best = None
            for k in range(i + 1, j):
                w_ = W[i, k] + W[k, j] + ar(i, k, j) + 0.02 * float(np.linalg.norm(R3[i] - R3[j])) ** 2 * (gap < n_ - 1)
                if best is None or w_ < best[0]: best = (w_, k)
            W[i, j], K[i, j] = best
    tris = []; st = [(0, n_ - 1)]
    while st:
        i, j = st.pop()
        if j - i < 2: continue
        k = int(K[i, j]); tris.append([i, k, j]); st += [(i, k), (k, j)]
    pts = [p_ for p_ in R3]; rim = {(i, (i + 1) % n_) for i in range(n_)} | {((i + 1) % n_, i) for i in range(n_)}
    for _ in range(800):
        em = {}
        for ti, t_ in enumerate(tris):
            for k in range(3): em.setdefault(tuple(sorted((t_[k], t_[(k + 1) % 3]))), []).append(ti)
        ln_ = {e_: float(np.linalg.norm(pts[e_[0]] - pts[e_[1]])) for e_ in em}
        # the longest inner edge is halved, but never one that has a longer held edge in one of its two triangles; held are the rim's edges and,
        # after them, every inner edge so barred (a long rim edge is not chased, nor is the cut that stands on it)
        held = {e_: ln_[e_] for e_ in em if e_ in rim}; te = [[tuple(sorted((t_[k], t_[(k + 1) % 3]))) for k in range(3)] for t_ in tris]
        while True:
            more = {e_: ln_[e_] for e_, ts in em.items() if e_ not in held and len(ts) == 2 and any(e2 in held and held[e2] > ln_[e_] for ti in ts for e2 in te[ti])}
            if not more: break
            held.update(more)
        cand = [(ln_[e_], e_, ts) for e_, ts in em.items() if len(ts) == 2 and e_ not in held and ln_[e_] > h]
        if not cand: break
        ln, e_, ts = max(cand, key=lambda c_: c_[0])
        m_ = len(pts); pts.append(0.5 * (pts[e_[0]] + pts[e_[1]])); new = []
        for ti in ts:
            t_ = tris[ti]; k = [v for v in range(3) if t_[v] not in e_][0]; c_, a_, b_ = t_[k], t_[(k + 1) % 3], t_[(k + 2) % 3]; new += [[c_, a_, m_], [c_, m_, b_]]
        tris = [t_ for ti, t_ in enumerate(tris) if ti not in ts] + new
    pts = np.array(pts); tri = np.array(tris, np.int64); ni = len(pts) - n_; snapped = np.zeros(ni, bool)
    if ni:
        E_ = np.unique(np.sort(np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]]), 1), axis=0); A_ = coo_matrix((np.ones(2 * len(E_)), (np.r_[E_[:, 0], E_[:, 1]], np.r_[E_[:, 1], E_[:, 0]])), shape=(len(pts), len(pts))).tocsr(); dg = np.asarray(A_.sum(1)).ravel()
        for r_ in range(rounds):
            for _ in range(20): pts[n_:] = (A_ @ pts)[n_:] / dg[n_:, None]
            fn = np.cross(pts[tri[:, 1]] - pts[tri[:, 0]], pts[tri[:, 2]] - pts[tri[:, 0]]); vn = np.zeros_like(pts); [np.add.at(vn, tri[:, k], fn) for k in range(3)]; vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
            q, ok = snap(pts[n_:], vn[n_:]); pts[n_:][ok] = q[ok]; snapped = ok
    return pts, tri, snapped


# his surface: the face's points with their normals and paint
Ph = np.load(a.src + '/src_P.npy').astype(np.float64); Nh = np.load(a.src + '/src_N.npy').astype(np.float64); kp = np.load(a.src + '/src_kp.npy'); col = np.load(a.src + '/src_col.npy')
fk = np.isin(kp, [1, 3, 4, 6]); Ph = Ph[fk]; Nh = Nh[fk]; col = col[fk]; tree = cKDTree(Ph)
lin_ = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
# the linings' parts
El = E[~ext[E].any(1)]; _, lab = connected_components(coo_matrix((np.ones(len(El)), (El[:, 0], El[:, 1])), shape=(ng, ng)), directed=False)
nostrils = []
for l in np.unique(lab[~ext]):
    q = np.nonzero((lab == l) & ~ext)[0]
    if len(q) < 20 or np.isnan(old[q]).any(): continue
    c0 = old[q].mean(0); b0, b1 = old[q].min(0), old[q].max(0)
    if abs(c0[0]) < 30 and b0[1] > -62 and b1[1] < -30 and b0[2] > 15 and (b1 - b0).max() < 40: nostrils.append(q)
if len(nostrils) != 2: sys.exit('found %d nostril linings, not 2' % len(nostrils))
edges_long = lambda Xg: int((np.linalg.norm(Xg[E[:, 0]] - Xg[E[:, 1]], axis=1) > 20).sum())
rep = dict(tool='nose_shut.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), points=n, places=ng, edgesOver20MmBefore=edges_long(Pg), nostrils=[])
Xg = Pg.copy(); Sn = Sg.copy(); moved = np.zeros(ng, bool); on_his = np.zeros(ng, bool)
# the mouth's lining: points with a stretched edge
has_old = ~np.isnan(old).any(1); ok = has_old[E].all(1); l0 = np.zeros(len(E)); l0[ok] = np.linalg.norm(old[E[ok, 0]] - old[E[ok, 1]], axis=1)
def stretched(Xg_):
    l1 = np.linalg.norm(Xg_[E[:, 0]] - Xg_[E[:, 1]], axis=1); bad = ok & (l1 > a.stretch * np.maximum(l0, 1e-6)) & (l1 - l0 > a.grown); s = np.zeros(ng, bool); s[E[bad].ravel()] = True; return s
in_nostril = np.zeros(ng, bool); in_nostril[np.concatenate(nostrils)] = True
eyes = [np.array(nd['translation']) * 1000.0 for nd in J['nodes'] if nd.get('name') in ('eyeball_L', 'eyeball_R')]
far_from_eyes = np.all([np.linalg.norm(Pg - c, axis=1) > 34 for c in eyes], axis=0)
cand = ~ext & ~in_nostril & far_from_eyes & (np.abs(Pg[:, 0]) < 100) & (Pg[:, 1] < -30) & (Pg[:, 1] > -130) & (Pg[:, 2] > -40)
M = stretched(Xg) & cand; first = int(M.sum())
for _ in range(a.rings):
    nb = np.zeros(ng, bool); nb[E[M[E].any(1)].ravel()] = True; M |= nb & cand
rounds = 0
if M.any():
    for rounds in range(1, 5):
        Xn, Sq = mean_of_neighbours(M, Xg, Sn); Xg[M] = Xn[M]; Sn[:, M] = Sq[:, M]
        more = stretched(Xg) & cand & ~M
        if not more.any(): break
        nb = np.zeros(ng, bool); nb[E[more[E].any(1)].ravel()] = True; M |= (more | nb) & cand
    q = np.nonzero(M)[0]; d_, j_ = tree.query(Xg[q]); sd = ((Xg[q] - Ph[j_]) * Nh[j_]).sum(1); shallow = sd > -a.under
    Xg[q[shallow]] = Ph[j_[shallow]] - Nh[j_[shallow]] * a.under; moved[q] = True
    rep['mouthLining'] = dict(pointsWithAStretchedEdge=first, laidAgainWithThoseRoundThem=int(M.sum()), rounds=rounds, ofThemPutUnderHisSurface=int(shallow.sum()), underMm=a.under,
                              farthestAPointWentMm=round(float(np.linalg.norm(Xg[q] - Pg[q], axis=1).max()), 1), stillWithAStretchedEdge=int((stretched(Xg) & cand).sum()),
                              mostMoveInAShapeMm=dict(before=round(float(np.linalg.norm(Sg[:, q], axis=2).max()), 2), after=round(float(np.linalg.norm(Sn[:, q], axis=2).max()), 2)))
else: rep['mouthLining'] = dict(pointsWithAStretchedEdge=0)
# back to the file's points
ch = moved[g]; P2 = P.copy(); P2[ch] = Xg[g[ch]]; S2 = S.copy(); S2[:, ch] = Sn[:, g[ch]]
N2 = np.asarray(m['N']).copy(); Nn = glbedit.normals(P2, T, 1e-3); N2[ch] = Nn[ch]
C2 = np.asarray(m['C']).copy(); UV2 = np.asarray(m['UV']).copy(); T2 = T.copy(); part2 = np.asarray(m['part']).reshape(-1).copy() if 'part' in m else None
mat = J['materials'][glbio.mesh(J, B, 'head')[1]['material']]
def picture(tex):
    im = J['images'][J['textures'][tex['index']]['source']]; v = J['bufferViews'][im['bufferView']]
    return np.asarray(Image.open(io.BytesIO(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGB')).astype(np.float64) / 255.0
pic = picture(mat['pbrMetallicRoughness']['baseColorTexture']); nrm = picture(mat['normalTexture']) if 'normalTexture' in mat else None
def at(img, uv): return img[np.clip((uv[:, 1] * img.shape[0]).astype(int), 0, img.shape[0] - 1), np.clip((uv[:, 0] * img.shape[1]).astype(int), 0, img.shape[1] - 1)]
# ---- the nostrils: the old lining (a bag hanging inside the nose) goes, points and triangles, and ONE skin is laid across each rim: the rim's
# points as copies (same place, normal and moves; so the paint and the one texel are the skin's own), and points every --patch-mm inside it, each
# on his surface (the rim seen flat from along its own middle normal; the point of his surface that faces that way and lies under the place),
# with his normal and his paint there; in every shape an inner point goes as the mean of its neighbours in the new skin with the rim's copies
# held. One texel a nostril: every corner of the new skin reads the same texel of the tier's colour picture (the seen skin's texel within
# --texel-within mm that is at least as light as his paint anywhere on the new skin and whose normal texel is flattest) and COLOR_0 is his
# paint over that texel.
rep['nostrils'] = []; newP, newN, newS, newC, newUV, newPart, newT = [], [], [], [], [], [], []; drop_t = np.zeros(len(T), bool); k0 = n; Tg_ = g[T]
for q in nostrils:
    inq = np.zeros(ng, bool); inq[q] = True; drop_t |= inq[Tg_].any(1)
# what the linings leave behind: the outer skin (one great piece) and, inside a nostril, single triangles of skin that some ray had found (islands);
# an island goes with the lining
te_ = np.nonzero(~drop_t)[0]; ek = np.sort(np.concatenate([Tg_[te_][:, [0, 1]], Tg_[te_][:, [1, 2]], Tg_[te_][:, [2, 0]]]), 1); key = ek[:, 0] * ng + ek[:, 1]; o_ = np.argsort(key, kind='stable'); ti_ = np.tile(np.arange(len(te_)), 3)[o_]; ks = key[o_]
same = ks[1:] == ks[:-1]; _, tl = connected_components(coo_matrix((np.ones(int(same.sum())), (ti_[:-1][same], ti_[1:][same])), shape=(len(te_), len(te_))), directed=False)
size = np.bincount(tl); island = np.zeros(len(T), bool); near_nose = (np.abs(P[T].mean(1)[:, 0]) < 40) & (P[T].mean(1)[:, 1] > -70) & (P[T].mean(1)[:, 1] < -25) & (P[T].mean(1)[:, 2] > 10)
island[te_[(size[tl] < a.island_most) & near_nose[te_]]] = True; drop_t |= island; rep['islandsOfSkinInsideTheNostrilsDropped'] = dict(triangles=int(island.sum()), at=np.nonzero(island)[0].tolist())
te_ = np.nonzero(~drop_t)[0]; ek = np.sort(np.concatenate([Tg_[te_][:, [0, 1]], Tg_[te_][:, [1, 2]], Tg_[te_][:, [2, 0]]]), 1)
used_kept = np.zeros(n, bool); used_kept[T[~drop_t].ravel()] = True; drop_p = ~used_kept; drop_p[T[~drop_t].ravel()] = False
tt_all = np.nonzero(drop_t)[0]; tg = Tg_[tt_all]; kept_place = np.zeros(ng, bool); kept_place[g[used_kept]] = True
ed = np.sort(np.concatenate([tg[:, [0, 1]], tg[:, [1, 2]], tg[:, [2, 0]]]), 1); dd = set(map(tuple, np.unique(ed, axis=0).tolist()))
ekk, kc = np.unique(ek, axis=0, return_counts=True); be = np.array([e_ for e_ in ekk[kc == 1].tolist() if tuple(e_) in dd])      # the kept skin's open edges that a dropped triangle stood on
adj = {}
for u_, v_ in be: adj.setdefault(int(u_), set()).add(int(v_)); adj.setdefault(int(v_), set()).add(int(u_))
loops = []
for st in list(adj):
    while adj[st]:
        path = [st]
        while True:
            v_ = path[-1]; u_ = adj[v_].pop(); adj[u_].discard(v_)
            if u_ in path:
                i_ = path.index(u_); loops.append(path[i_:]); path = path[:i_ + 1]
                if i_ == 0: break
            else: path.append(u_)
rep['holesLeftInTheSkin'] = [len(l_) for l_ in loops]
for loop in loops:
    if len(loop) < 3: sys.exit('a rim of two places')
    rf = np.array([np.nonzero((g == p_) & used_kept)[0][0] for p_ in loop]); nr = len(loop)
    # the rim runs against the kept skin's own winding along it, so that the new skin faces as the skin beside it does
    vote = 0
    for i_ in range(nr):
        p_, q_ = loop[i_], loop[(i_ + 1) % nr]; tk = Tg_[te_][(Tg_[te_] == p_).any(1) & (Tg_[te_] == q_).any(1)]
        for t_ in tk:
            k_ = int(np.nonzero(t_ == p_)[0][0]); vote += 1 if t_[(k_ + 1) % 3] == q_ else -1
    if vote > 0: rf = rf[::-1].copy()
    rep_vote = int(abs(vote)); R3 = P2[rf]; c3 = R3.mean(0); h = a.patch_mm
    def snap(Q, Nq):
        d_, j_ = tree.query(Q, k=8, distance_upper_bound=a.snap_within); ok_ = np.isfinite(d_) & ((Nh[np.minimum(j_, len(Nh) - 1)] * Nq[:, None]).sum(2) > 0.3)
        first = np.argmax(ok_, axis=1); has_ = ok_.any(1); return Ph[np.minimum(j_[np.arange(len(Q)), first], len(Ph) - 1)], has_
    Pn, tri, snapped = fill(R3, h, snap); ni = len(Pn) - nr; d_, j_ = tree.query(Pn); Nn_ = np.r_[N2[rf], Nh[j_[nr:]]]
    fn = np.cross(Pn[tri[:, 1]] - Pn[tri[:, 0]], Pn[tri[:, 2]] - Pn[tri[:, 0]]); vn = np.zeros_like(Pn); [np.add.at(vn, tri[:, k_], fn) for k_ in range(3)]; vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
    if ni: Nn_[nr:][~snapped] = vn[nr:][~snapped]
    area2 = float(0.5 * np.linalg.norm(fn, axis=1).sum())
    Ee = np.unique(np.sort(np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]]), 1), axis=0); Aq = coo_matrix((np.ones(2 * len(Ee)), (np.r_[Ee[:, 0], Ee[:, 1]], np.r_[Ee[:, 1], Ee[:, 0]])), shape=(nr + ni, nr + ni)).tocsr()
    Sq = np.zeros((len(S2), nr + ni, 3)); Sq[:, :nr] = S2[:, rf]
    if ni:
        Lq = (csr_matrix((np.asarray(Aq.sum(1)).ravel(), (np.arange(nr + ni), np.arange(nr + ni))), shape=(nr + ni, nr + ni)) - Aq).tocsr(); lu = splu(Lq[nr:][:, nr:].tocsc()); Rq = -Lq[nr:][:, :nr]
        for s_ in range(len(Sq)):
            rhs = Rq @ Sq[s_, :nr]
            if np.abs(rhs).max() > 0: Sq[s_, nr:] = np.stack([lu.solve(np.asarray(rhs[:, k_]).ravel()) for k_ in range(3)], 1)
    d_, j_ = tree.query(Pn); paint = lin_(col[j_] / 255.0); need = paint.max(0)
    seen = ext[g] & known & used_kept; cnd = np.nonzero(seen & (np.linalg.norm(P - c3, axis=1) < a.texel_within))[0]
    tx = lin_(at(pic, UV2[cnd])); light = (tx / need).min(1); flat = np.linalg.norm(at(nrm, UV2[cnd]) * 2 - 1 - np.array([0, 0, 1.0]), axis=1) if nrm is not None else np.zeros(len(cnd))
    okc = light >= 1.0; pick = cnd[okc][np.argmin(flat[okc])] if okc.any() else cnd[np.argmax(light)]
    texel = lin_(at(pic, UV2[[pick]]))[0]; ratio = paint / texel; Cn = np.ones((nr + ni, C2.shape[1])); Cn[:, :3] = np.clip(ratio, 0.0, 1.0)
    newP.append(Pn); newN.append(Nn_); newS.append(Sq); newC.append(Cn); newUV.append(np.repeat(UV2[[pick]], nr + ni, 0)); newT.append(tri + k0)
    if part2 is not None: newPart.append(np.r_[part2[rf], np.repeat(part2[rf[:1]], ni)])
    fn = np.cross(Pn[tri[:, 1]] - Pn[tri[:, 0]], Pn[tri[:, 2]] - Pn[tri[:, 0]]); fnn = fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12)
    el = np.linalg.norm(Pn[Ee[:, 0]] - Pn[Ee[:, 1]], axis=1)
    rep['nostrils'].append(dict(rimPlaces=nr, rimBoxMm=[np.round(R3.min(0), 1).tolist(), np.round(R3.max(0), 1).tolist()],
                                rimEdgesThatAgreeOnTheWinding=rep_vote, newSkinAreaMm2=round(abs(area2), 1), pointsInside=ni, ofThemOnHisSurface=int(snapped.sum()), everyMm=h, triangles=int(len(tri)),
                                trianglesFacingAgainstHisSurface=int(((fnn * Nn_[tri].mean(1)).sum(1) < 0).sum()), longestEdgeMm=round(float(el.max()), 2),
                                mostMoveInAShapeMm=dict(rim=round(float(np.linalg.norm(Sq[:, :nr], axis=2).max()), 2), inside=round(float(np.linalg.norm(Sq[:, nr:], axis=2).max()), 2) if ni else 0.0),
                                theOneTexelAtUv=np.round(UV2[pick], 5).tolist(), itsColour255=np.round(at(pic, UV2[[pick]])[0] * 255, 0).tolist(), itsNormalTexel255=(np.round(at(nrm, UV2[[pick]])[0] * 255, 0).tolist() if nrm is not None else None),
                                seenSkinTexelsTried=int(len(cnd)), ofThemLightEnough=int(okc.sum()), pointsWhereHisPaintIsLighterThanTheTexel=int((ratio.max(1) > 1.0).sum()),
                                hisPaintMean255=np.round(col[j_].mean(0), 1).tolist(), hisPaintDarkest255=col[j_][np.argmin(col[j_].sum(1).astype(int))].tolist(), hisPaintLightest255=col[j_][np.argmax(col[j_].sum(1).astype(int))].tolist()))
    k0 += nr + ni
P2 = np.r_[P2, *newP]; N2 = np.r_[N2, *newN]; S2 = np.concatenate([S2] + newS, 1); C2 = np.r_[C2, *newC]; UV2 = np.r_[UV2, *newUV]
if part2 is not None: part2 = np.r_[part2, *newPart]
own_before = int((~drop_t[:int(np.nonzero(drop_t & ~island)[0].min())]).sum()); ins = own_before; Tk = T[~drop_t]; T2 = np.r_[Tk[:ins], np.concatenate(newT), Tk[ins:]]
rep['pointsDropped'] = int(drop_p.sum()); rep['trianglesDroppedAt'] = dict(first=int(np.nonzero(drop_t)[0].min()), last=int(np.nonzero(drop_t)[0].max()), firstThatIsNoIsland=int(np.nonzero(drop_t & ~island)[0].min())); keep = np.r_[~drop_p, np.ones(len(P2) - n, bool)]; remap = np.cumsum(keep) - 1
if not keep[T2].all(): sys.exit('a kept triangle stands on a dropped point')
T2 = remap[T2]; P2 = P2[keep]; N2 = N2[keep]; S2 = S2[:, keep]; C2 = C2[keep]; UV2 = UV2[keep]
if part2 is not None: part2 = part2[keep]
added = int(len(P2) - n); rep['liningTriangles'] = dict(dropped=int(drop_t.sum()), laid=int(sum(len(t_) for t_ in newT)), firstAt=ins)
if a.floor_mm > 0:
    far_ = np.linalg.norm(S2, axis=2); tiny = (far_ > 0) & (far_ < a.floor_mm); S2[tiny] = 0.0
    rep['movesUnderTheFloorDropped'] = dict(floorMm=a.floor_mm, entries=int(tiny.sum()), mostOfThemMm=round(float(far_[tiny].max()), 5) if tiny.any() else 0.0)
m2 = dict(m); m2['P'] = P2 / 1000.0; m2['S'] = S2 / 1000.0; m2['N'] = N2; m2['C'] = C2; m2['UV'] = UV2; m2['T'] = T2
if part2 is not None: m2['part'] = part2
J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
Jr, Br = glbedit.load(a.out); r = glbedit.read(Jr, Br, 'head'); Pr = r['P'] * 1000.0
rep.update(mouthLiningPointsMoved=int(ch.sum()), pointsBefore=n, pointsNow=int(len(Pr)), trianglesBefore=int(len(T)), trianglesNow=int(len(r['T'])),
           bytesBefore=os.path.getsize(a.glb), bytes=os.path.getsize(a.out), sha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
