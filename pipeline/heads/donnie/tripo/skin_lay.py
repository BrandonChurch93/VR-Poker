"""skin_lay.py: in one box of the head, the head draw's skin is laid on Brandon's surface: points that stand outside it go onto it, edges whose
middle stands off it are split with the new point on it, the normals are his, the triangles are wound his way and the normal picture is flat
where the normals are his (numpy, scipy, PIL). No colour texel is touched; no point or triangle goes.

    python3 skin_lay.py --glb TIER.glb --src DIR --own N [--laid a:b] --box x0,y0,z0,x1,y1,z1 --out OUT.glb [--report x.json]
                        [--chord 0.4] [--rounds 3] [--points 300] [--marks 6651,6681,...] [--both-sides: the box is given for his left, x as |x|]

WHY (B1285 (4), B1300 (3), B1231 (8)): from the seat at 3x the nose's wings carry a pale crescent with torn dark bits, and a line of light
specks runs under the nose. MEASURED with seat_probe.mjs on the rough tier at rest: the crescent's pixels are triangles of the head draw's OWN
skin seen from their back (a pleat of the game's net in the wing's groove whose points stand 1.2 to 1.9 mm outside his surface with normals
that point into the head); the specks are (i) the skin nose_shut.py laid in the nostrils, whose rim points copy the old rim's normals (they
point up, down and sideways from one point to the next) while every texel they read is one flat texel of the normal picture, and (ii) large
own triangles of the net that cut 1 to 1.8 mm under his surface through the wing and show between the others along the nose's lower edge.

WHAT IT DOES, inside --box only (mm, the head's frame):
 1. LAY. A point of the skin (a corner of a triangle under --own, or of the laid skin --laid) that stands more than --off mm OUTSIDE his
    surface and no more than --most mm from it goes to the nearest place on his surface (a rest point may move toward his surface). A point
    inside his surface stays.
 2. SPLIT, up to --rounds times and --points new points: an edge of the skin with both ends in the box, longer than --least mm, whose middle
    lies more than --chord mm from his surface, takes a new point at its middle, set on his surface; every triangle of the draw that holds
    the edge (found by the ends' places, so both sides of a seam of the unwrapping split alike) is cut in 2, 3 or 4. The new point's place in
    the unwrapping, its colour, its part and its move in every shape are the mean of the edge's two ends. The farthest edges go first.
    A triangle's children stand where it stood in the draw's order: the rows after it move down (--marks: rows of the old order whose new
    row the report gives).
 3. NORMALS. A point is INNER when every skin triangle on it has its three points in the box. An inner point within --on mm of his surface
    takes his normal at its place; so does every point of the laid skin, every new point, every point that was laid, and a point of the
    box's edge ring whose normal stands more than acos(--cos) from his.
 4. THE LAID SKIN'S COLOUR. Each point of the laid skin carries, as nose_shut.py set it, his paint at its place over the one texel it reads.
 5. WINDING. A triangle of the skin whose three points lie within --on mm of his surface and that faces against his surface there is wound
    the other way (the materials are two-sided: a triangle seen from its back is lit with its normal turned over, which is the dark bit).
 6. THE NORMAL PICTURE is set flat (128, 128, 255) on the texels of every own triangle whose three points carry his normal: those texels
    were drawn against the old normals. What is lost: the fine relief his surface has between the net's points inside the box.
His surface: the points of his file that are skin (src_kp 1, 3, 4, 6), their normals and paint; the nearest POINT stands for the nearest place
(his points lie about 0.2 mm apart).
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--src', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report')
ap.add_argument('--own', type=int, required=True); ap.add_argument('--laid', default=''); ap.add_argument('--box', required=True); ap.add_argument('--marks', default='')
ap.add_argument('--off', type=float, default=0.3); ap.add_argument('--on', type=float, default=0.5); ap.add_argument('--most', type=float, default=3.5); ap.add_argument('--cos', type=float, default=0.5)
ap.add_argument('--chord', type=float, default=0.4); ap.add_argument('--least', type=float, default=1.2); ap.add_argument('--rounds', type=int, default=3); ap.add_argument('--points', type=int, default=300)
ap.add_argument('--laid-edge', type=float, default=0.0); ap.add_argument('--keep-picture', action='store_true'); ap.add_argument('--both-sides', action='store_true')
a = ap.parse_args()
box = np.array([float(v) for v in a.box.split(',')])
lin_ = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

Ph = np.load(a.src + '/src_P.npy').astype(np.float64); Nh = np.load(a.src + '/src_N.npy').astype(np.float64); kp = np.load(a.src + '/src_kp.npy'); col = np.load(a.src + '/src_col.npy')
fk = np.isin(kp, [1, 3, 4, 6]) & (np.c_[np.abs(Ph[:, 0]) if a.both_sides else Ph[:, 0], Ph[:, 1:]] >= box[:3] - 12).all(1) & (np.c_[np.abs(Ph[:, 0]) if a.both_sides else Ph[:, 0], Ph[:, 1:]] <= box[3:] + 12).all(1); Ph = Ph[fk]; Nh = Nh[fk]; col = col[fk][:, :3].astype(np.float64) / 255.0; tree = cKDTree(Ph)

J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head')
P = np.asarray(m['P'], np.float64) * 1000.0; N = np.asarray(m['N'], np.float64).copy(); T = np.asarray(m['T']).reshape(-1, 3).astype(np.int64).copy(); UV = np.asarray(m['UV'], np.float64).copy()
C = np.asarray(m['C'], np.float64).copy(); S = np.asarray(m['S'], np.float64) * 1000.0; part = np.asarray(m['part']).reshape(-1).copy() if 'part' in m and m['part'] is not None else None
n0, t0 = len(P), len(T); l0, l1 = ([int(v) for v in a.laid.split(':')] if a.laid else (0, 0))
kind = np.zeros(len(T), np.int8); kind[:a.own] = 1; kind[l0:l1] = 2          # 1 own skin, 2 laid skin, 0 anything else
orig = np.arange(len(T))                                                     # the old row a triangle comes from
def inbox(X):
    X = np.c_[np.abs(X[:, 0]), X[:, 1:]] if a.both_sides else X; return (X >= box[:3]).all(1) & (X <= box[3:]).all(1)

# 1. LAY
skin_p = np.zeros(len(P), bool); skin_p[T[kind > 0].ravel()] = True
d, i = tree.query(P); sd = ((P - Ph[i]) * Nh[i]).sum(1)
mv = inbox(P) & skin_p & (sd > a.off) & (d <= a.most); far = inbox(P) & skin_p & (sd > a.off) & (d > a.most); lay_d = d[mv].copy()
P[mv] = Ph[i[mv]]; laid_pts = np.nonzero(mv)[0]; his_n = np.zeros(len(P), bool); his_n[mv] = True

# 2. SPLIT
rounds = []; budget = a.points
for r in range(a.rounds):
    if budget <= 0: break
    _, w = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); nw = int(w.max()) + 1
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); ek = np.sort(w[E], 1); key = ek[:, 0] * nw + ek[:, 1]; et = np.tile(np.arange(len(T)), 3)
    sk = kind[et] > 0; ib = inbox(P[E[:, 0]]) & inbox(P[E[:, 1]]); mid = 0.5 * (P[E[:, 0]] + P[E[:, 1]]); ln = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1)
    cand = sk & ib & (ln > a.least); ku, first = np.unique(key[cand], return_index=True); ci = np.nonzero(cand)[0][first]
    dm, _ = tree.query(mid[ci]); want = dm > a.chord
    if a.laid_edge > 0:
        laid_key = np.unique(key[cand & (kind[et] == 2)]); want |= np.isin(ku, laid_key) & (ln[ci] > a.laid_edge)
    o = np.argsort(-dm); o = o[want[o]]
    # the new points a split costs: one for each pair of point rows that holds the edge
    take = []; cost = 0; pairs_of = {}
    pk = np.sort(E, 1); pkey = pk[:, 0] * len(P) + pk[:, 1]
    order = np.argsort(key, kind='stable'); ks = key[order]
    for q in o:
        lo, hi = np.searchsorted(ks, ku[q]), np.searchsorted(ks, ku[q], 'right'); c_ = len(np.unique(pkey[order[lo:hi]]))
        if cost + c_ > budget: continue
        take.append(ku[q]); cost += c_
    if not take: break
    take = np.array(take); split_e = np.isin(key, take).reshape(3, -1).T                    # a triangle's edges 01, 12, 20
    newi = {}; addP, addN, addUV, addC, addS, addPart = [], [], [], [], [], []
    def midpoint(ia, ib):
        k_ = (min(ia, ib), max(ia, ib))
        if k_ not in newi:
            p_ = 0.5 * (P[ia] + P[ib]); dq, iq = tree.query(p_)
            if dq <= a.most + 2.0: p_ = Ph[iq]
            newi[k_] = len(P) + len(addP); addP.append(p_); addN.append(Nh[iq]); addUV.append(0.5 * (UV[ia] + UV[ib])); addC.append(0.5 * (C[ia] + C[ib])); addS.append(0.5 * (S[:, ia] + S[:, ib]))
            if part is not None: addPart.append(part[ia])
        return newi[k_]
    out_t, out_k, out_o = [], [], []; cut = 0; cut_other = 0
    for t in range(len(T)):
        s = split_e[t]; v = T[t]
        if not s.any(): out_t.append([v]); out_k.append([kind[t]]); out_o.append([orig[t]]); continue
        cut += 1; cut_other += int(kind[t] == 0)
        mm_ = [midpoint(v[e], v[(e + 1) % 3]) if s[e] else -1 for e in range(3)]; ns = int(s.sum())
        if ns == 3: ch = [[v[0], mm_[0], mm_[2]], [mm_[0], v[1], mm_[1]], [mm_[2], mm_[1], v[2]], [mm_[0], mm_[1], mm_[2]]]
        elif ns == 1:
            e = int(np.nonzero(s)[0][0]); a_, b_, c_ = v[e], v[(e + 1) % 3], v[(e + 2) % 3]; ch = [[a_, mm_[e], c_], [mm_[e], b_, c_]]
        else:
            e = int(np.nonzero(~s)[0][0]); a_, b_, c_ = v[e], v[(e + 1) % 3], v[(e + 2) % 3]; mb, mc = mm_[(e + 1) % 3], mm_[(e + 2) % 3]   # edge ab whole; bc and ca split
            ch = [[c_, mc, mb], [a_, b_, mb], [a_, mb, mc]]
        out_t.append(ch); out_k.append([kind[t]] * len(ch)); out_o.append([orig[t]] * len(ch))
    T = np.array([c_ for g in out_t for c_ in g], np.int64); kind = np.array([c_ for g in out_k for c_ in g], np.int8); orig = np.array([c_ for g in out_o for c_ in g])
    k_new = len(addP); P = np.r_[P, np.array(addP)]; N = np.r_[N, np.array(addN)]; UV = np.r_[UV, np.array(addUV)]; C = np.r_[C, np.array(addC)]; S = np.concatenate([S, np.array(addS).transpose(1, 0, 2)], 1)
    if part is not None: part = np.r_[part, np.array(addPart)]
    his_n = np.r_[his_n, np.ones(k_new, bool)]; budget -= k_new
    rounds.append(dict(edgesOverTheChord=int(want.sum()), edgesSplit=int(len(take)), newPoints=k_new, trianglesCut=cut, ofThemNotSkin=cut_other, farthestMiddleMm=round(float(dm[want].max()), 3) if want.any() else 0.0))

# 3. NORMALS
skin_t = kind > 0; skin_p = np.zeros(len(P), bool); skin_p[T[skin_t].ravel()] = True; laid_p = np.zeros(len(P), bool); laid_p[T[kind == 2].ravel()] = True
ib = inbox(P); allin = ib[T].all(1); edge_ring = np.zeros(len(P), bool); edge_ring[T[skin_t & ~allin].ravel()] = True
d2, i2 = tree.query(P); on = d2 <= a.on; cos0 = (N * Nh[i2]).sum(1)
inner = ib & skin_p & ~edge_ring & on
his_n = (his_n & on) | inner | (ib & laid_p & on) | (ib & skin_p & edge_ring & on & (cos0 < a.cos))
against_before = int((his_n[:n0] & (cos0[:n0] < 0)).sum()); N[his_n] = Nh[i2[his_n]]

# 4. THE LAID SKIN'S COLOUR
mat = J['materials'][[p_ for me in J['meshes'] if me['name'] == 'head' for p_ in me['primitives']][0]['material']]
def image_of(tex):
    im = J['images'][J['textures'][tex['index']]['source']]; bv = im['bufferView']; v = J['bufferViews'][bv]; o = v.get('byteOffset', 0); return bv, Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']])))
_, cim = image_of(mat['pbrMetallicRoughness']['baseColorTexture']); pic = np.asarray(cim.convert('RGB'), np.float64) / 255.0
lp = np.nonzero(laid_p & ib & on)[0]
if len(lp):
    tx = lin_(pic[np.clip((UV[lp, 1] * pic.shape[0]).astype(int), 0, pic.shape[0] - 1), np.clip((UV[lp, 0] * pic.shape[1]).astype(int), 0, pic.shape[1] - 1)])
    C[lp, :3] = np.clip(lin_(col[i2[lp]]) / np.maximum(tx, 1e-6), 0.0, 1.0)

# 5. WINDING
ce = P[T].mean(1); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); _, ic = tree.query(ce)
turn = skin_t & inbox(ce) & on[T].all(1) & ((fn * Nh[ic]).sum(1) < 0); T[turn] = T[turn][:, [0, 2, 1]]

# 6. THE NORMAL PICTURE
flat_t = np.nonzero((kind == 1) & his_n[T].all(1))[0]; texels = 0; blobs = None
if 'normalTexture' in mat and len(flat_t) and not a.keep_picture:
    bv, nim = image_of(mat['normalTexture']); fmt = nim.format; px = np.array(nim.convert('RGB')); H_, W_ = px.shape[:2]; mark = np.zeros((H_, W_), bool)
    for t in flat_t:
        q = UV[T[t]] * [W_, H_] - 0.5; x0_, y0_ = np.floor(q.min(0) - 1).astype(int); x1_, y1_ = np.ceil(q.max(0) + 1).astype(int)
        x0_, y0_, x1_, y1_ = max(x0_, 0), max(y0_, 0), min(x1_, W_ - 1), min(y1_, H_ - 1)
        if x1_ < x0_ or y1_ < y0_: continue
        gx, gy = np.meshgrid(np.arange(x0_, x1_ + 1), np.arange(y0_, y1_ + 1)); g = np.c_[gx.ravel(), gy.ravel()].astype(np.float64)
        dist = np.full(len(g), 1e9); inside = np.ones(len(g), bool); ar = (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[1, 1] - q[0, 1]) * (q[2, 0] - q[0, 0]); sg = 1.0 if ar >= 0 else -1.0
        for e in range(3):
            p0, p1 = q[e], q[(e + 1) % 3]; ev = p1 - p0; L2 = max(float(ev @ ev), 1e-12); u_ = np.clip(((g - p0) @ ev) / L2, 0, 1); dist = np.minimum(dist, np.linalg.norm(g - (p0 + u_[:, None] * ev), axis=1))
            inside &= sg * (ev[0] * (g[:, 1] - p0[1]) - ev[1] * (g[:, 0] - p0[0])) >= 0
        hit = inside | (dist <= 0.71); mark[g[hit, 1].astype(int), g[hit, 0].astype(int)] = True
    texels = int(mark.sum()); px[mark] = (128, 128, 255); buf = io.BytesIO(); out_im = Image.fromarray(px)
    if fmt == 'JPEG':
        from PIL import JpegImagePlugin
        out_im.save(buf, 'JPEG', qtables=nim.quantization, subsampling=JpegImagePlugin.get_sampling(nim))
    else: out_im.save(buf, 'PNG', optimize=True)
    blobs = (bv, buf.getvalue(), fmt)

m2 = dict(m); m2['P'] = (P / 1000.0); m2['N'] = N; m2['T'] = T.reshape(-1); m2['UV'] = UV; m2['C'] = C; m2['S'] = S / 1000.0
if part is not None: m2['part'] = part
J, B = glbedit.replace(J, B, 'head', m2)
if blobs is not None:
    # the picture's bytes go back into its own range (found again by the image, the ranges were renumbered)
    im = J['images'][J['textures'][mat['normalTexture']['index']]['source']]; vs = glbedit._views(J, B); vs[im['bufferView']] = blobs[1]; B = glbedit._pack(J, vs)
glbedit.save(a.out, J, B)

side = lambda q: dict(hisLeft=int((q & (P[:len(q), 0] > 0)).sum()), hisRight=int((q & (P[:len(q), 0] <= 0)).sum()))
rows_now = lambda r_: int(np.searchsorted(orig, r_))
own_now = int((kind == 1).sum()); lz = np.nonzero(kind == 2)[0]
dA, _ = tree.query(P[skin_p & ib]); ceA = P[T[skin_t & inbox(ce)]].mean(1); dC, _ = tree.query(ceA)
rep = dict(tool='skin_lay.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), boxMm=box.tolist(), offMm=a.off, onMm=a.on, mostMm=a.most, cosUnder=a.cos, chordMm=a.chord, leastEdgeMm=a.least,
           headDraw=dict(pointsBefore=n0, pointsAfter=int(len(P)), trianglesBefore=t0, trianglesAfter=int(len(T))),
           ownTriangles=dict(before=a.own, after=own_now), laidSkinRows=dict(before=[l0, l1], after=[int(lz.min()), int(lz.max()) + 1] if len(lz) else None),
           rowsNow={str(r_): rows_now(int(r_)) for r_ in a.marks.split(',') if r_},
           laid=dict(points=side(mv), moveMm=dict(mean=round(float(lay_d.mean()), 3) if len(lay_d) else 0, most=round(float(lay_d.max()), 3) if len(lay_d) else 0), outsideFartherThanMostLeft=int(far.sum())),
           split=dict(rounds=rounds, newPoints=int(len(P) - n0), newTriangles=int(len(T) - t0)),
           skinInTheBoxAfter=dict(points=int((skin_p & ib).sum()), pointsOffHisSurfaceMm=dict(mean=round(float(dA.mean()), 3), p95=round(float(np.percentile(dA, 95)), 3), most=round(float(dA.max()), 3)),
                                  triangles=int(len(ceA)), middlesOffHisSurfaceMm=dict(mean=round(float(dC.mean()), 3), p95=round(float(np.percentile(dC, 95)), 3), most=round(float(dC.max()), 3))),
           normalsSetToHis=dict(points=int(his_n.sum()), ofTheOldPointsAgainstHisBefore=against_before, laidSkinPoints=int(len(lp))),
           trianglesWoundTheOtherWay=dict(own=int((turn & (kind == 1)).sum()), laid=int((turn & (kind == 2)).sum())),
           normalPicture=dict(trianglesSetFlat=int(len(flat_t)), texelsSetFlat=texels, written=(blobs[2] if blobs else None)),
           bytes=os.path.getsize(a.out), sha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
