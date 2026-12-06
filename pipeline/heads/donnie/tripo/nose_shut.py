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
     from outside that hangs from the nostril's rim; --fit says which points are seen) is laid as a skin across its rim: each lining point at the
     mean of its neighbours with the rim held (one solve), then onto the nearest place of his surface; its normal is his there; in every shape it
     goes as the same mean of the rim's moves; its colour is his paint at that place (COLOR_0 is the paint over the ONE texel the nostril reads).
  2. THE MOUTH'S LINING. A lining point outside the nostrils that has an edge more than --stretch times its length on the old head and
     --grown mm longer, with the lining points round it (--rings), is laid at the mean of its neighbours with all others held, rest and every
     shape; then any of them that is not --under mm under his surface goes there.
  3. --floor-mm F: a move shorter than F in a shape is no move (the list of that shape loses the entry); for the film file's bound of bytes.
Points added: one copy of each rim point a nostril (see below). No triangle is added or dropped and their order stands; a triangle of a nostril's
lining that faced in is turned to face out.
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
ap.add_argument('--under', type=float, default=1.5); ap.add_argument('--sink', type=float, default=0.0); ap.add_argument('--texel-within', type=float, default=30.0); ap.add_argument('--floor-mm', type=float, default=0.0)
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
for q in nostrils:
    free = np.zeros(ng, bool); free[q] = True; nb = np.unique(E[free[E].any(1)]); rim = nb[~free[nb]]
    Xq, Sq = mean_of_neighbours(free, Xg, Sn)
    d_, j_ = tree.query(Xq[q]); was = Xg[q].copy(); Xg[q] = Ph[j_] - Nh[j_] * a.sink; Sn[:, q] = Sq[:, q]; moved[q] = True; on_his[q] = True
    rep['nostrils'].append(dict(liningPoints=int(len(q)), rimPoints=int(len(rim)), rimBoxMm=[np.round(Xg[rim].min(0), 1).tolist(), np.round(Xg[rim].max(0), 1).tolist()],
                                liningBoxBeforeMm=[np.round(was.min(0), 1).tolist(), np.round(was.max(0), 1).tolist()], liningBoxMm=[np.round(Xg[q].min(0), 1).tolist(), np.round(Xg[q].max(0), 1).tolist()],
                                offHisSurfaceAfterTheMeanMm=dict(middle=round(float(np.median(d_)), 2), most=round(float(d_.max()), 2)), farthestAPointWentMm=round(float(np.linalg.norm(Xg[q] - was, axis=1).max()), 1),
                                mostMoveInAShapeMm=dict(rim=round(float(np.linalg.norm(Sn[:, rim], axis=2).max()), 2), lining=round(float(np.linalg.norm(Sn[:, q], axis=2).max()), 2), liningBefore=round(float(np.linalg.norm(Sg[:, q], axis=2).max()), 2))))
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
oh = on_his[g]; d_, j_ = tree.query(P2[oh]); N2[oh] = Nh[j_]
C2 = np.asarray(m['C']).copy(); UV2 = np.asarray(m['UV']).copy(); T2 = T.copy(); part2 = np.asarray(m['part']).reshape(-1).copy() if 'part' in m else None
mat = J['materials'][glbio.mesh(J, B, 'head')[1]['material']]
def picture(tex):
    im = J['images'][J['textures'][tex['index']]['source']]; v = J['bufferViews'][im['bufferView']]
    return np.asarray(Image.open(io.BytesIO(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGB')).astype(np.float64) / 255.0
pic = picture(mat['pbrMetallicRoughness']['baseColorTexture']); nrm = picture(mat['normalTexture']) if 'normalTexture' in mat else None
def at(img, uv): return img[np.clip((uv[:, 1] * img.shape[0]).astype(int), 0, img.shape[0] - 1), np.clip((uv[:, 0] * img.shape[1]).astype(int), 0, img.shape[1] - 1)]
# one texel a nostril: every corner of every triangle of the laid lining reads the same texel (a triangle between points that read texels far apart
# would read whatever lies between them in the picture), and the paint is all in COLOR_0. The triangles between rim and lining take their own
# copies of the rim's points for that (same place, same normal, same moves). The texel: among the seen skin within --texel-within mm, one at least
# as light as his paint anywhere on the lining, and of those the one whose normal texel is flattest.
rep['paint'] = []; added = 0; turned = 0; g2 = g.copy()
for q in nostrils:
    inq = np.zeros(ng, bool); inq[q] = True; lf = inq[g2]; tt = np.nonzero(lf[T2].any(1))[0]; rim_f = np.setdiff1d(np.unique(T2[tt]), np.nonzero(lf)[0])
    k = len(P2); cp = {int(r): k + i for i, r in enumerate(rim_f)}
    P2 = np.r_[P2, P2[rim_f]]; N2 = np.r_[N2, N2[rim_f]]; S2 = np.concatenate([S2, S2[:, rim_f]], 1); C2 = np.r_[C2, C2[rim_f]]; UV2 = np.r_[UV2, UV2[rim_f]]
    if part2 is not None: part2 = np.r_[part2, part2[rim_f]]
    g2 = np.r_[g2, g2[rim_f]]
    sub = T2[tt]; T2[tt] = np.where(np.isin(sub, rim_f), np.vectorize(lambda v: cp.get(int(v), int(v)))(sub), sub)
    mine = np.r_[np.nonzero(lf)[0], np.arange(k, k + len(rim_f))]; added += len(rim_f)
    d_, j_ = tree.query(P2[mine]); paint = lin_(col[j_] / 255.0); need = paint.max(0)
    seen = ext[g] & known; mid = P2[mine].mean(0); cnd = np.nonzero(seen & (np.linalg.norm(P - mid, axis=1) < a.texel_within))[0]
    tx = lin_(at(pic, UV2[cnd])); light = (tx / need).min(1); flat = np.linalg.norm(at(nrm, UV2[cnd]) * 2 - 1 - np.array([0, 0, 1.0]), axis=1) if nrm is not None else np.zeros(len(cnd))
    okc = light >= 1.0; pick = cnd[okc][np.argmin(flat[okc])] if okc.any() else cnd[np.argmax(light)]
    texel = lin_(at(pic, UV2[[pick]]))[0]; ratio = paint / texel
    UV2[mine] = UV2[pick]; C2[mine, :3] = np.clip(ratio, 0.0, 1.0)
    # every triangle of the laid lining faces the way his surface does there (a lining that hung as a bag lies in two layers, one facing in)
    tri = T2[tt]; fn = np.cross(P2[tri[:, 1]] - P2[tri[:, 0]], P2[tri[:, 2]] - P2[tri[:, 0]]); back = (fn * N2[tri].mean(1)).sum(1) < 0
    T2[tt[back]] = tri[back][:, [0, 2, 1]]; turned += int(back.sum())
    rep['paint'].append(dict(points=int(len(mine)), ofThemCopiesOfRimPoints=int(len(rim_f)), theOneTexelAtUv=np.round(UV2[pick], 5).tolist(), itsColour255=np.round(at(pic, UV2[[pick]])[0] * 255, 0).tolist(),
                             itsNormalTexel255=(np.round(at(nrm, UV2[[pick]])[0] * 255, 0).tolist() if nrm is not None else None), seenSkinTexelsTried=int(len(cnd)), ofThemLightEnough=int(okc.sum()),
                             pointsWhereHisPaintIsLighterThanTheTexel=int((ratio.max(1) > 1.0).sum()), hisPaintMean255=np.round(col[j_].mean(0), 1).tolist(),
                             hisPaintDarkest255=col[j_][np.argmin(col[j_].sum(1))].tolist(), hisPaintLightest255=col[j_][np.argmax(col[j_].sum(1))].tolist()))
if a.floor_mm > 0:
    far_ = np.linalg.norm(S2, axis=2); tiny = (far_ > 0) & (far_ < a.floor_mm); S2[tiny] = 0.0
    rep['movesUnderTheFloorDropped'] = dict(floorMm=a.floor_mm, entries=int(tiny.sum()), mostOfThemMm=round(float(far_[tiny].max()), 5) if tiny.any() else 0.0)
m2 = dict(m); m2['P'] = P2 / 1000.0; m2['S'] = S2 / 1000.0; m2['N'] = N2; m2['C'] = C2; m2['UV'] = UV2; m2['T'] = T2
if part2 is not None: m2['part'] = part2
J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
Jr, Br = glbedit.load(a.out); r = glbedit.read(Jr, Br, 'head'); Pr = r['P'] * 1000.0
rep.update(edgesOver20Mm=edges_long(Pr[G]), pointsMoved=int(ch.sum()), pointsAdded=added, pointsNow=int(len(Pr)), liningTrianglesTurnedToFaceOut=turned, shapesWhoseMovesChanged=int((np.abs(np.asarray(r['S'])[:, :n] - np.asarray(m['S'])).max(axis=(1, 2)) > 0).sum()),
           bytesBefore=os.path.getsize(a.glb), bytes=os.path.getsize(a.out), sha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
