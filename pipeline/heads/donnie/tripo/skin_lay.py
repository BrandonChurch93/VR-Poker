"""skin_lay.py: in one box of the head, the head draw's skin is laid on Brandon's surface: points that stand outside it go onto it, the net is
eased along his surface, edges whose middle stands off it are split with the new point on it, edges are turned where the two triangles
then lie flatter on his surface, the normals are his, triangles that face against his surface are wound his way or cut, the colour picture's
texels of the triangles whose points went elsewhere are read again from his picture, and the normal picture is flat where the normals are
his (numpy, scipy, PIL).

    python3 skin_lay.py --glb TIER.glb --src DIR --own N [--laid a:b] --box x0,y0,z0,x1,y1,z1 --out OUT.glb [--report x.json]
                        [--chord 0.4] [--rounds 3] [--points 300] [--relax 12] [--flips 8] [--paint] [--bake] [--moves 4]
                        [--folds wind|cut|keep]
                        [--marks 6651,6681,...] [--both-sides: the box is given for his left, x as |x|]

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
 1b, 2b. EASE (--relax N rounds, before and after the split). A free point of the skin goes --lam of the way to the mean of its neighbours
    and back onto his surface, no farther than --cap mm from where it stood. Held: the box's edge ring, points on a triangle that is not
    skin, the skin's rims, points that are not on his surface. This is what opens the pleat: its points lie on his surface on top of one
    another.
 2. SPLIT, up to --rounds times and --points new points: an edge of the skin with both ends in the box, longer than --least mm, whose middle
    lies more than --chord mm from his surface, takes a new point at its middle, set on his surface; every triangle of the draw that holds
    the edge (found by the ends' places, so both sides of a seam of the unwrapping split alike) is cut in 2, 3 or 4. The new point's place in
    the unwrapping, its colour, its part and its move in every shape are the mean of the edge's two ends. The farthest edges go first.
    A triangle's children stand where it stood in the draw's order: the rows after it move down (--marks: rows of the old order whose new
    row the report gives).
 2c. TURN (--flips N passes). An edge between two skin triangles of one island of the unwrapping is turned to the other diagonal when the
    worse of the two triangles then faces his normal more squarely.
 2d. A skin triangle with two corners at one place has no area and goes.
 2e. THE MOVES (--moves N). The move in every shape of a point that went elsewhere, and of a new point, is eased N times toward the mean
    of its neighbours' moves along the skin's edges; the points that stayed keep theirs. Without it small triangles between a point that
    went and one that stayed turn over in a shape and are seen from their back.
 2f. THE LININGS UNDER (--linings a:b --under 1.5). A point of a lining in the box that is no point of the skin and stands outside his
    surface, or less than --under mm inside it, goes to --under mm inside it at the nearest place (the mouth's lining behind the cheek). Its moves in the shapes stay its own.
 3. NORMALS. A point is INNER when every skin triangle on it has its three points in the box. An inner point within --on mm of his surface
    takes his normal at its place; so does every point of the laid skin, every new point, every point that was laid, and a point of the
    box's edge ring whose normal stands more than acos(--cos) from his.
 4. THE LAID SKIN'S COLOUR. Each point of the laid skin carries, as nose_shut.py set it, his paint at its place over the one texel it reads.
 4b. THE OWN SKIN'S PAINT (--paint). A point that went elsewhere took its texels with it: every texel of an own triangle with such a point
    is read again from his colour picture at the nearest place on his surface to the texel's place on the triangle.
 5. FOLDS (--folds). A triangle of the skin whose three points lie within --on mm of his surface and that faces against his surface there
    is a leaf of the net folded under its neighbours. wind: it is wound the other way (it then walks its edges as its neighbours do, which
    a one-sided material would cull). cut: it goes; the leaves over it stay (a fold's leaves that face his way cover his surface at least
    once without it). A triangle whose going would leave a three-edged hole stays, wound so
    that it walks each edge against its neighbour (its own facing at rest says nothing where it is a sliver). keep: it stays as it is. The materials are two-sided: a triangle seen from its back is lit with its normal turned
    over, which is the dark or the light bit.
 6. THE NORMAL PICTURE. Without --bake it is set flat (128, 128, 255) on the texels of every own triangle whose three points carry his
    normal: those texels were drawn against the old normals (lost: the relief his surface has between the net's points in the box).
    With --bake every texel of an own triangle with at least one such point is the one that, read as the page reads it (the frame from
    the slopes of the place and of the unwrapping round the point's normal, the picture's y turned over as the loader does for a draw
    without tangents), gives his surface's normal at the nearest place: the triangles of the box's edge ring, whose points carry old and
    new normals side by side, are baked like the rest. His own normal picture is not read: the relief is his surface's, not his picture's.
His surface: the triangles of his file that are skin (src_kp 1, 3, 4, 6), their normals and paint; the nearest place is the nearest place
on the triangles round the five nearest points.

WHAT IT CANNOT DO (MEASURED on the rough tier, 5 Dec): with every pixel's middle ray on a front triangle (seat_probe.mjs: 0 seen from the
back) and with 16 samples a pixel on the processor (seat_back.py: 0), the page still draws single light pixels along the nose's lower
horizon. They go dark when the material is one-sided and when the skin triangles that are turned from the seat are taken out of the box:
they are fragments of the nose's underside, 1 to 4 mm behind front triangles that the seat sees edge-on, drawn in front of them and lit
with their normal turned over. Laying the skin does not remove them; a one-sided skin does.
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
ap.add_argument('--relax', type=int, default=0); ap.add_argument('--lam', type=float, default=0.5); ap.add_argument('--cap', type=float, default=2.5); ap.add_argument('--flips', type=int, default=0)
ap.add_argument('--linings', default=''); ap.add_argument('--under', type=float, default=1.5); ap.add_argument('--bake', action='store_true'); ap.add_argument('--moves', type=int, default=0); ap.add_argument('--folds', default='wind', choices=['wind', 'cut', 'keep']); ap.add_argument('--paint', action='store_true'); ap.add_argument('--laid-edge', type=float, default=0.0); ap.add_argument('--keep-picture', action='store_true'); ap.add_argument('--both-sides', action='store_true')
ap.add_argument('--moves-floor', type=float, default=0.0); ap.add_argument('--field-cliff', type=float, default=0.0); ap.add_argument('--field-cliff-margin', type=float, default=0.3); ap.add_argument('--field-cliff-lean', type=float, default=0.15); ap.add_argument('--field-steep', type=float, default=0.35); ap.add_argument('--field-hair-rows', default=''); ap.add_argument('--field-hair-under', type=float, default=1.5); ap.add_argument('--field-hair-front', type=float, default=0.5)
ap.add_argument('--field', default=''); ap.add_argument('--field-linings', default=''); ap.add_argument('--field-under', type=float, default=2.0); ap.add_argument('--field-stiff', type=float, default=60.0); ap.add_argument('--field-grid', type=float, default=0.2); ap.add_argument('--field-back', default='lay', choices=['lay', 'hold']); ap.add_argument('--field-chart', type=float, default=0.0); ap.add_argument('--field-window', default=''); ap.add_argument('--field-even', type=int, default=0); ap.add_argument('--field-hair', type=float, default=0.3)
a = ap.parse_args()
box = np.array([float(v) for v in a.box.split(',')])
lin_ = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

Ph = np.load(a.src + '/src_P.npy').astype(np.float64); Nh = np.load(a.src + '/src_N.npy').astype(np.float64); kp = np.load(a.src + '/src_kp.npy'); col = np.load(a.src + '/src_col.npy')
fk = np.isin(kp, [1, 3, 4, 6]) & (np.c_[np.abs(Ph[:, 0]) if a.both_sides else Ph[:, 0], Ph[:, 1:]] >= box[:3] - 12).all(1) & (np.c_[np.abs(Ph[:, 0]) if a.both_sides else Ph[:, 0], Ph[:, 1:]] <= box[3:] + 12).all(1); Ph = Ph[fk]; Nh = Nh[fk]; col = col[fk][:, :3].astype(np.float64) / 255.0; tree = cKDTree(Ph)
_re = -np.ones(len(fk), np.int64); _re[fk] = np.arange(int(fk.sum())); Th = _re[np.load(a.src + '/src_T.npy')]; Th = Th[(Th >= 0).all(1)]; del _re
_o = np.argsort(Th.ravel(), kind='stable'); _v = Th.ravel()[_o]; _rank = np.arange(len(_v)) - np.searchsorted(_v, np.arange(len(Ph)))[_v]; MV = 14; inc = -np.ones((len(Ph), MV), np.int64); _k = _rank < MV; inc[_v[_k], _rank[_k]] = (_o // 3)[_k]
UVh = np.load(a.src + '/src_UV.npy').astype(np.float64)[fk]; _hp = [None]
def his_picture(uv):
    if _hp[0] is None: _hp[0] = np.asarray(Image.open(a.src + '/src_colour.jpg').convert('RGB'), np.float64) / 255.0
    pic = _hp[0]; H_, W_ = pic.shape[:2]; x = np.clip(uv[:, 0] * W_ - 0.5, 0, W_ - 1.001); y = np.clip(uv[:, 1] * H_ - 0.5, 0, H_ - 1.001); x0 = x.astype(int); y0 = y.astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (pic[y0, x0] * (1 - fx) + pic[y0, x0 + 1] * fx) * (1 - fy) + (pic[y0 + 1, x0] * (1 - fx) + pic[y0 + 1, x0 + 1] * fx) * fy

def _cpt(p, A, Bq, Cq):
    """the nearest place on each triangle A Bq Cq to p, and its three weights (Ericson's regions, whole arrays at once)"""
    ab = Bq - A; ac = Cq - A; ap_ = p - A; d1 = (ab * ap_).sum(-1); d2 = (ac * ap_).sum(-1); bp = p - Bq; d3 = (ab * bp).sum(-1); d4 = (ac * bp).sum(-1); cq = p - Cq; d5 = (ab * cq).sum(-1); d6 = (ac * cq).sum(-1)
    va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2; den = va + vb + vc; den = np.where(np.abs(den) < 1e-30, 1e-30, den); v = vb / den; w = vc / den
    bary = np.stack([1 - v - w, v, w], -1); z = np.zeros_like(d1); o = np.ones_like(d1); nz = lambda x: np.where(x == 0, 1.0, x)
    def put(mask, x, y, zz): bary[mask] = np.stack([x, y, zz], -1)[mask]
    t = (d4 - d3) / nz((d4 - d3) + (d5 - d6)); put((va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0), z, 1 - t, t)
    t = d2 / nz(d2 - d6); put((vb <= 0) & (d2 >= 0) & (d6 <= 0), 1 - t, z, t)
    put((d6 >= 0) & (d5 <= d6), z, z, o)
    t = d1 / nz(d1 - d3); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), 1 - t, t, z)
    put((d3 >= 0) & (d4 <= d3), z, o, z); put((d1 <= 0) & (d2 <= 0), o, z, z)
    bary = np.clip(bary, 0, 1); bary /= bary.sum(-1, keepdims=True)
    return bary[..., 0:1] * A + bary[..., 1:2] * Bq + bary[..., 2:3] * Cq, bary

def closest(Q, k=5, picture=False):
    """the nearest place on his surface to each row of Q: place, his normal there, distance, his paint there (0..1; from his points' paint,
    or with picture=True read from his colour picture through his own unwrapping, two texels by two)"""
    Q = np.atleast_2d(np.asarray(Q, np.float64))
    if not len(Q): return np.zeros((0, 3)), np.zeros((0, 3)), np.zeros(0), np.zeros((0, 3))
    out = [[], [], [], []]
    for s_ in range(0, len(Q), 4000):
        q = Q[s_:s_ + 4000]; _, vi = tree.query(q, k=k); cand = inc[vi].reshape(len(q), -1); ok = cand >= 0; tri = Th[np.where(ok, cand, 0)]
        cp, bary = _cpt(q[:, None, :], Ph[tri[..., 0]], Ph[tri[..., 1]], Ph[tri[..., 2]]); dd = ((cp - q[:, None, :]) ** 2).sum(-1); dd[~ok] = 1e30; j = dd.argmin(1); r_ = np.arange(len(q))
        tr = tri[r_, j]; w = bary[r_, j]; n = (Nh[tr] * w[..., None]).sum(1); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
        out[0].append(cp[r_, j]); out[1].append(n); out[2].append(np.sqrt(dd[r_, j])); out[3].append(his_picture((UVh[tr] * w[..., None]).sum(1)) if picture else (col[tr] * w[..., None]).sum(1))
    return [np.concatenate(o_) for o_ in out]

J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head')
P = np.asarray(m['P'], np.float64) * 1000.0; N = np.asarray(m['N'], np.float64).copy(); T = np.asarray(m['T']).reshape(-1, 3).astype(np.int64).copy(); UV = np.asarray(m['UV'], np.float64).copy()
C = np.asarray(m['C'], np.float64).copy(); S = np.asarray(m['S'], np.float64) * 1000.0; part = np.asarray(m['part']).reshape(-1).copy() if 'part' in m and m['part'] is not None else None
n0, t0 = len(P), len(T); l0, l1 = ([int(v) for v in a.laid.split(':')] if a.laid else (0, 0))
kind = np.zeros(len(T), np.int8); kind[:a.own] = 1; kind[l0:l1] = 2          # 1 own skin, 2 laid skin, 0 anything else
orig = np.arange(len(T))                                                     # the old row a triangle comes from
P0 = P.copy(); T0 = T[kind > 0].copy(); S0 = S.copy()                       # the old net: its skin triangles, its points' moves in every shape
def inbox(X):
    X = np.c_[np.abs(X[:, 0]), X[:, 1:]] if a.both_sides else X; return (X >= box[:3]).all(1) & (X <= box[3:]).all(1)

# 1. LAY
skin_p = np.zeros(len(P), bool); skin_p[T[kind > 0].ravel()] = True
cd_ = np.nonzero(inbox(P) & skin_p)[0]; cp_, n_, dc_, _ = closest(P[cd_]); d = np.full(len(P), 1e9); d[cd_] = dc_; sd = np.zeros(len(P)); sd[cd_] = ((P[cd_] - cp_) * n_).sum(1)
mv = inbox(P) & skin_p & (sd > a.off) & (d <= a.most); far = inbox(P) & skin_p & (sd > a.off) & (d > a.most)
if a.field: mv[:] = False                                                    # the field lays every free point itself
lay_d = d[mv].copy()
P[mv] = closest(P[mv])[0]; laid_pts = np.nonzero(mv)[0]; his_n = np.zeros(len(P), bool); his_n[mv] = True; went = mv.copy()        # went: the point stands elsewhere than it did

def weld(P):
    _, w = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); return w.ravel()

# 1f. THE FIELD (--field x,y,z, a direction out of his left side; mirrored for his right with --both-sides). In the box the game's skin lies
# in leaves over one another (its own ear's folds, front and back, wrapped onto his ear). The net of the box (the skin's triangles and the
# linings named by --field-linings a:b,c:d, old rows, that fill its holes) is laid flat as seen against the direction: every free point
# (all of its triangles are of the net with three points in the box, and it is no rim of the net) goes to the mean of the points it shares
# an edge with, the points round the box holding theirs (Tutte's map; an edge that only linings hold pulls --field-stiff times as hard, so a
# hole's filling shuts to a seam). Then each free point goes along the direction onto his surface where the direction sees it first (his
# whole surface, hair too, read into a grid of --field-grid mm); where that is his hair, --field-under mm below it. One leaf is left, and
# no triangle of it lies over another as the direction sees it. What his ear has behind its rim is not in it.
field_rep = None; field_pts = np.zeros(len(P), bool); chart_rows = np.zeros(len(T), bool); chart_rects = []; n0_file = n0; _used = [None]
def atlas_size():
    mat_ = J['materials'][[p_ for me in J['meshes'] if me['name'] == 'head' for p_ in me['primitives']][0]['material']]; im = J['images'][J['textures'][mat_['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]
    v_ = J['bufferViews'][im['bufferView']]; o_ = v_.get('byteOffset', 0); return Image.open(io.BytesIO(bytes(B[o_:o_ + v_['byteLength']]))).size
old_uv = []
def left_texels(Wp, Hp):
    """the texels the charted triangles lay in before and no triangle of the draw lies in or within 4 texels of now: they are set flat, which gives their bytes back"""
    from PIL import ImageDraw
    from scipy.ndimage import binary_dilation
    if not old_uv: return np.zeros((Hp, Wp), bool)
    mo = Image.new('L', (Wp, Hp), 0); dr = ImageDraw.Draw(mo)
    for q_ in np.concatenate(old_uv): dr.polygon([(float(x_ * Wp - 0.5), float(y_ * Hp - 0.5)) for x_, y_ in q_], fill=255, outline=255)
    mn = Image.new('L', (Wp, Hp), 0); dr = ImageDraw.Draw(mn)
    for t_ in T: dr.polygon([(float(UV[i_, 0] * Wp - 0.5), float(UV[i_, 1] * Hp - 0.5)) for i_ in t_], fill=255, outline=255)
    return (np.asarray(mo) > 0) & ~binary_dilation(np.asarray(mn) > 0, iterations=4)
def free_place(cw, ch, Wp, Hp):
    """a rectangle of the pictures that no triangle of the draw lies in or within 4 texels of (the first found, rows first); it is then taken"""
    from PIL import ImageDraw
    from scipy.ndimage import binary_dilation
    if _used[0] is None:
        mk = Image.new('L', (Wp, Hp), 0); dr = ImageDraw.Draw(mk)
        for t_ in T: dr.polygon([(float(UV[i_, 0] * Wp - 0.5), float(UV[i_, 1] * Hp - 0.5)) for i_ in t_], fill=255, outline=255)
        _used[0] = binary_dilation(np.asarray(mk) > 0, iterations=4)
    fr = (~_used[0]).astype(np.int64); I = np.zeros((Hp + 1, Wp + 1), np.int64); I[1:, 1:] = fr.cumsum(0).cumsum(1); sm = I[ch:, cw:] - I[:-ch, cw:] - I[ch:, :-cw] + I[:-ch, :-cw]; ok = np.argwhere(sm == cw * ch)
    if not len(ok): raise SystemExit('no free rectangle of %d by %d texels in the pictures' % (cw, ch))
    oy, ox = [int(x) for x in ok[0]]; _used[0][oy:oy + ch, ox:ox + cw] = True; return ox, oy
def field_lay():
    global P, N, UV, C, S, part, T, his_n, went, field_rep, field_pts, n0, P0
    from scipy.sparse import coo_matrix
    from scipy.sparse.linalg import spsolve
    v0 = np.array([float(x) for x in a.field.split(',')]); v0 /= np.linalg.norm(v0)
    lin_t = np.zeros(len(T), bool)
    for r_ in [x for x in a.field_linings.split(',') if x]:
        la_, lb_ = [int(x) for x in r_.split(':')]; lin_t |= (kind == 0) & (orig >= la_) & (orig < lb_)
    net = (kind > 0) | lin_t; Pa = np.load(a.src + '/src_P.npy').astype(np.float64); Ta = np.load(a.src + '/src_T.npy'); ka = np.load(a.src + '/src_kp.npy'); sides = []
    for sgn in ([1.0, -1.0] if a.both_sides else [1.0]):
        v = v0 * [sgn, 1, 1]; e1 = np.cross([0.0, 1.0, 0.0], v); e1 /= np.linalg.norm(e1); e2 = np.cross(v, e1)
        w = weld(P); nw = int(w.max()) + 1; Tw = w[T]; X = np.c_[P[:, 0] * sgn, P[:, 1:]]; ibs = (X >= box[:3]).all(1) & (X <= box[3:]).all(1)
        if a.field_window:                                 # the box's part that the direction sees inside a window of its own plane (mm; across mirrored for his right)
            wa0, wb0, wa1, wb1 = [float(x) for x in a.field_window.split(',')]; pa_ = (P @ e1) * sgn; pb_ = P @ e2; ibs &= (pa_ >= wa0) & (pa_ <= wa1) & (pb_ >= wb0) & (pb_ <= wb1)
        R = net & ibs[T].all(1)
        fixed = np.zeros(nw, bool); fixed[Tw[~R].ravel()] = True
        En = np.sort(np.concatenate([Tw[net][:, [0, 1]], Tw[net][:, [1, 2]], Tw[net][:, [2, 0]]]), 1); En = En[En[:, 0] != En[:, 1]]; eu, ec = np.unique(En, axis=0, return_counts=True); fixed[eu[ec != 2].ravel()] = True
        # the back of his ear stays: a triangle of the box's net that the direction sees from its back, reached from a point that holds through
        # such triangles edge by edge (the ear's back down to the skin's rim under his hair), keeps its three points
        Pw = np.zeros((nw, 3)); Pw[w] = P; ri = np.nonzero(R)[0]; t3 = Pw[Tw[ri]]; fb = (np.cross(t3[:, 1] - t3[:, 0], t3[:, 2] - t3[:, 0]) @ v) <= 0
        stay = fb & fixed[Tw[ri]].any(1) & (a.field_back == 'hold'); e_of = {}
        for q_ in np.nonzero(fb)[0]:
            tt = Tw[ri[q_]]
            for x_, y_ in ((tt[0], tt[1]), (tt[1], tt[2]), (tt[2], tt[0])): e_of.setdefault((min(int(x_), int(y_)), max(int(x_), int(y_))), []).append(int(q_))
        todo = list(np.nonzero(stay)[0])
        while todo:
            tt = Tw[ri[todo.pop()]]
            for x_, y_ in ((tt[0], tt[1]), (tt[1], tt[2]), (tt[2], tt[0])):
                for o_ in e_of.get((min(int(x_), int(y_)), max(int(x_), int(y_))), []):
                    if not stay[o_]: stay[o_] = True; todo.append(o_)
        back_n = int(stay.sum()); ring_n = int(fixed[np.unique(Tw[ri])].sum()); fixed[Tw[ri[stay]].ravel()] = True; Rall = R.copy(); R = R.copy(); R[ri[stay]] = False
        allheld = int((R & fixed[Tw].all(1)).sum()); R &= ~fixed[Tw].all(1)   # a triangle whose three points all hold stays as it is, in its own texels
        inR = np.zeros(nw, bool); inR[Tw[R].ravel()] = True; free = inR & ~fixed; fi = np.nonzero(free)[0]
        # the edges of the box's net, each once, and whether a skin triangle holds it
        tr = Tw[R]; isl = lin_t[R]; ee = np.concatenate([tr[:, [0, 1]], tr[:, [1, 2]], tr[:, [2, 0]]]); el = np.tile(isl, 3); es = np.sort(ee, 1); ok_ = es[:, 0] != es[:, 1]; es = es[ok_]; el = el[ok_]
        key = es[:, 0] * nw + es[:, 1]; uk, inv = np.unique(key, return_inverse=True); only_l = np.ones(len(uk), bool); np.logical_and.at(only_l, inv, el); ea = uk // nw; eb = uk % nw; wt = np.where(only_l & (a.field_chart <= 0), a.field_stiff, 1.0)
        xy = np.c_[Pw @ e1, Pw @ e2]; col_ = -np.ones(nw, np.int64); col_[fi] = np.arange(len(fi)); nf = len(fi)
        def solve(Wab, Wba):
            deg = np.zeros(nw); np.add.at(deg, ea, Wab); np.add.at(deg, eb, Wba); rhs = np.zeros((nf, 2)); rI = [np.arange(nf)]; rJ = [np.arange(nf)]; rV = [deg[fi]]
            for p_, q_, ww in ((ea, eb, Wab), (eb, ea, Wba)):
                fr_ = free[p_]; both = fr_ & free[q_]; rI.append(col_[p_[both]]); rJ.append(col_[q_[both]]); rV.append(-ww[both]); hold = fr_ & ~free[q_]; np.add.at(rhs, col_[p_[hold]], ww[hold, None] * xy[q_[hold]])
            A_ = coo_matrix((np.concatenate(rV), (np.concatenate(rI), np.concatenate(rJ))), shape=(nf, nf)).tocsc(); return np.c_[spsolve(A_, rhs[:, 0]), spsolve(A_, rhs[:, 1])]
        Wab = wt.copy(); Wba = wt.copy(); xy[fi] = solve(Wab, Wba); even = []
        # his surface as the direction sees it first: depth and kind in a grid
        g = a.field_grid; lo = xy[inR].min(0) - 2.0; hi = xy[inR].max(0) + 2.0; W_ = int(np.ceil((hi[0] - lo[0]) / g)) + 1; H_ = int(np.ceil((hi[1] - lo[1]) / g)) + 1
        pa = np.c_[Pa @ e1, Pa @ e2]; da = Pa @ v; dref = float((Pw[inR] @ v).min()) - 25.0
        tin = ((pa[Ta] >= lo - 1.0).all(2) & (pa[Ta] <= hi + 1.0).all(2)).all(1) & (da[Ta].min(1) > dref); Tq = Ta[tin]
        A2, B2, C2 = pa[Tq[:, 0]], pa[Tq[:, 1]], pa[Tq[:, 2]]; kdiv = np.clip(np.ceil(np.maximum(np.maximum(np.abs(B2 - A2).max(1), np.abs(C2 - B2).max(1)), np.abs(A2 - C2).max(1)) / g).astype(int) + 1, 1, 40)
        depth = np.full(W_ * H_, -1e9); kd_ = np.zeros(W_ * H_, np.int8)
        for k_ in np.unique(kdiv):
            tk = Tq[kdiv == k_]; ii, jj = np.meshgrid(np.arange(k_ + 1), np.arange(k_ + 1)); ok2 = (ii + jj) <= k_; b1 = ii[ok2] / k_; b2 = jj[ok2] / k_; b0 = 1 - b1 - b2
            sx = (b0[None] * pa[tk[:, 0], 0:1] + b1[None] * pa[tk[:, 1], 0:1] + b2[None] * pa[tk[:, 2], 0:1]).ravel(); sy = (b0[None] * pa[tk[:, 0], 1:2] + b1[None] * pa[tk[:, 1], 1:2] + b2[None] * pa[tk[:, 2], 1:2]).ravel()
            sd_ = (b0[None] * da[tk[:, 0], None] + b1[None] * da[tk[:, 1], None] + b2[None] * da[tk[:, 2], None]).ravel(); sk_ = np.repeat(ka[tk[:, 0]], len(b0))
            ix = np.round((sx - lo[0]) / g).astype(int); iy = np.round((sy - lo[1]) / g).astype(int); okp = (ix >= 0) & (ix < W_) & (iy >= 0) & (iy < H_); idx = iy[okp] * W_ + ix[okp]; sd_ = sd_[okp]; sk_ = sk_[okp]
            o_ = np.lexsort((sd_, idx)); idx = idx[o_]; last = np.r_[idx[1:] != idx[:-1], True]; ui = idx[last]; ud = sd_[o_][last]; uk_ = sk_[o_][last]; better = ud > depth[ui]; depth[ui[better]] = ud[better]; kd_[ui[better]] = uk_[better]
        depth = depth.reshape(H_, W_); kd_ = kd_.reshape(H_, W_); empty0 = int((depth < -1e8).sum())
        for _ in range(60):                                # a cell no sample fell in takes the deepest... the farthest-out of its filled neighbours
            em = depth < -1e8
            if not em.any(): break
            pd = np.pad(depth, 1, constant_values=-1e9); pk = np.pad(kd_, 1); st = np.stack([pd[:-2, 1:-1], pd[2:, 1:-1], pd[1:-1, :-2], pd[1:-1, 2:]]); sk2 = np.stack([pk[:-2, 1:-1], pk[2:, 1:-1], pk[1:-1, :-2], pk[1:-1, 2:]])
            am = st.argmax(0); best = st.max(0); fill = em & (best > -1e8); depth[fill] = best[fill]; kd_[fill] = np.take_along_axis(sk2, am[None], 0)[0][fill]
        if os.environ.get('FIELD_DBG'): np.savez(os.environ['FIELD_DBG'] + ('L' if sgn > 0 else 'R') + '_grid.npz', depth=depth, kind=kd_, lo=lo, g=g, e1=e1, e2=e2, v=v)
        # 1g. EVEN (--field-even N). Tutte's map crowds the fine part of the net into a corner. N times: every skin triangle of the laid net
        # is weighed by what it should cover (one share each, --field-hair of a share where its middle lies under his hair) against what it
        # covers; a point round which the net covers too little pulls its neighbours less (Yoshizawa's stretch rule), and the map is solved again.
        trR = Tw[R]; skR = ~lin_t[R] | (a.field_chart > 0); only_l = only_l & (a.field_chart <= 0)
        def areas(q): return 0.5 * ((q[trR[:, 1], 0] - q[trR[:, 0], 0]) * (q[trR[:, 2], 1] - q[trR[:, 0], 1]) - (q[trR[:, 1], 1] - q[trR[:, 0], 1]) * (q[trR[:, 2], 0] - q[trR[:, 0], 0]))
        for it_ in range(a.field_even):
            ar2 = areas(xy); cm = xy[trR].mean(1); cx_ = np.clip(np.round((cm[:, 0] - lo[0]) / g).astype(int), 0, W_ - 1); cy_ = np.clip(np.round((cm[:, 1] - lo[1]) / g).astype(int), 0, H_ - 1)
            tg = np.where(skR, np.where(np.isin(kd_[cy_, cx_], [1, 3, 4, 6]), 1.0, a.field_hair), 0.0); tg *= max(float(ar2[skR].sum()), 1e-9) / max(float(tg.sum()), 1e-9)
            Av = np.zeros(nw); Gv = np.zeros(nw)
            for k_ in range(3): np.add.at(Av, trR[skR][:, k_], np.maximum(ar2[skR], 1e-6)); np.add.at(Gv, trR[skR][:, k_], tg[skR])
            sg_ = np.ones(nw); has_ = Av > 0; sg_[has_] = np.clip(np.sqrt(Gv[has_] / Av[has_]), 0.5, 2.0); Wab = Wab / sg_[eb]; Wba = Wba / sg_[ea]
            md_ = np.median(Wab[~only_l]); Wab = Wab / md_; Wba = Wba / md_
            if not only_l.any(): xy[fi] = solve(Wab, Wba); ar3 = areas(xy); even.append(dict(turned=int((ar3 <= 0).sum()), areaMm2Least=round(float(ar3.min()), 3), most=round(float(ar3.max()), 2))); continue
            top_ = max(float(Wab[~only_l].max()), float(Wba[~only_l].max())); Wab = np.where(only_l, a.field_stiff * top_, Wab); Wba = np.where(only_l, a.field_stiff * top_, Wba)
            xy[fi] = solve(Wab, Wba); ar3 = areas(xy); even.append(dict(turned=int((ar3 <= 0).sum()), skinAreaMm2Least=round(float(ar3[skR].min()), 3), most=round(float(ar3[skR].max()), 2)))
        # 1g'. a triangle the map still turns over (the points round the window do not stand in a rounded line): each free point of one goes,
        # to the place farthest inside all its triangles' far edges; 90 sweeps at most
        from scipy.optimize import linprog
        inc_ = {}
        for q_, tt in enumerate(trR):
            for p_ in tt: inc_.setdefault(int(p_), []).append(q_)
        nb_ = {}
        for x_, y_ in zip(ea, eb): nb_.setdefault(int(x_), []).append(int(y_)); nb_.setdefault(int(y_), []).append(int(x_))
        turned0 = int((areas(xy) <= 0).sum()); sweeps = 0
        best_xy = xy.copy(); best_n = turned0
        for sweeps in range(90):                             # sweeps 30..59 never raise the count; 0..29 and 60..89 may (the worst gets less bad), each run from the best so far, and the best stands
            bad = areas(xy) <= 1e-4; nb_bad = int((areas(xy) <= 0).sum()); loose = not (30 <= sweeps < 60)
            if nb_bad < best_n: best_n = nb_bad; best_xy = xy.copy()
            if not bad.any(): break
            if sweeps in (30, 60) or (loose and nb_bad > 3 * best_n + 10): xy = best_xy.copy(); bad = areas(xy) <= 1e-4
            pb_ = np.unique(trR[bad]); pb_ = np.unique(np.r_[pb_, [q_ for p_ in pb_ for q_ in nb_.get(int(p_), [])]]) if sweeps % 2 else pb_   # every other sweep their neighbours too make room
            for p_ in pb_:
                if not free[p_]: continue
                tl = trR[inc_[int(p_)]]; nbp = xy[nb_[int(p_)]]
                # the place farthest inside every one of its triangles' far edges (a small linear programme; the middle of the star's kernel)
                k_ = np.argmax(tl == p_, 1); A_ = xy[tl[np.arange(len(tl)), (k_ + 1) % 3]]; B_ = xy[tl[np.arange(len(tl)), (k_ + 2) % 3]]
                e_ = B_ - A_; ln_ = np.maximum(np.linalg.norm(e_, axis=1), 1e-9); nx_ = -e_[:, 1] / ln_; ny_ = e_[:, 0] / ln_   # the inward side of edge A->B for a triangle that turns the right way
                dn0 = nx_ * (xy[p_, 0] - A_[:, 0]) + ny_ * (xy[p_, 1] - A_[:, 1]); k = len(tl); bnd = [(nbp[:, 0].min(), nbp[:, 0].max()), (nbp[:, 1].min(), nbp[:, 1].max())]
                res = linprog([0, 0, -1], A_ub=np.c_[-nx_, -ny_, np.ones(k)], b_ub=-(nx_ * A_[:, 0] + ny_ * A_[:, 1]), bounds=bnd + [(None, None)], method='highs')
                if res.status == 0 and res.x[2] > 1e-6: xy[p_] = res.x[:2]; continue        # a place where all its triangles turn the right way
                if loose:
                    if res.status == 0 and res.x[2] > dn0.min() + 1e-9: xy[p_] = res.x[:2]
                    continue
                # none such: the place where the least is missing, summed over its triangles, for each to stand eps inside its far edge; taken
                # when no more of its triangles are turned over than before (so the count never rises)
                eps_ = 0.05; res = linprog(np.r_[0, 0, np.ones(k)], A_ub=np.c_[-nx_, -ny_, -np.eye(k)], b_ub=-(eps_ + nx_ * A_[:, 0] + ny_ * A_[:, 1]), bounds=bnd + [(0, None)] * k, method='highs')
                if res.status == 0:
                    dn1 = nx_ * (res.x[0] - A_[:, 0]) + ny_ * (res.x[1] - A_[:, 1]); c0 = int((dn0 <= 0).sum()); c1 = int((dn1 <= 0).sum())
                    if c1 < c0 or (c1 == c0 and np.clip(eps_ - dn1, 0, None).sum() < np.clip(eps_ - dn0, 0, None).sum() - 1e-9): xy[p_] = res.x[:2]
        if int((areas(xy) <= 0).sum()) > best_n: xy = best_xy          # the sweep with the fewest turned over stands
        untangle = dict(turnedBefore=turned0, sweeps=int(sweeps), turnedAfter=int((areas(xy) <= 0).sum()))
        if os.environ.get('FIELD_DRY'):                      # only the flat map is tried (for choosing a window): what stays turned over, and where
            bq = areas(xy) <= 0; print('DRY', 'L' if sgn > 0 else 'R', untangle, [[round(float(x_), 0) for x_ in xy[t_].mean(0)] for t_ in trR[bq]][:12])
            if sgn < 0 or not a.both_sides: raise SystemExit(0)
            continue
        if os.environ.get('FIELD_DBG'): np.savez(os.environ['FIELD_DBG'] + ('L' if sgn > 0 else 'R') + '.npz', xy=xy, Tw=Tw[R], lin=lin_t[R], fixed=fixed, free=free, xy0=np.c_[Pw @ e1, Pw @ e2])
        # 1g+. THE CLIFFS (--field-cliff mm, 0 = off). Where the direction sees his ear's rim in front of what lies behind it, the depth jumps, and
        # an edge of the net that crosses the jump makes a sloping face that his head does not have (from the seat it catches the light as a
        # thin bright line along the ear). Each free point with such an edge goes, in the flat map, to --field-cliff-margin mm before the
        # nearest jump on its edges, on its own side (a point at the foot stays --field-cliff-lean times the jump's height off it, so the
        # wall leans out a little and no wall crosses under his rim): the face then stands near the direction, on his rim. A move that would turn one of
        # the point's triangles over is halved, four times at most, then left.
        cliff_rep = None
        if a.field_cliff > 0:
            def nd_(pts):
                cx_ = np.clip(np.round((pts[:, 0] - lo[0]) / g).astype(int), 0, W_ - 1); cy_ = np.clip(np.round((pts[:, 1] - lo[1]) / g).astype(int), 0, H_ - 1)
                return depth[cy_, cx_] - np.where(np.isin(kd_[cy_, cx_], [1, 3, 4, 6]), 0.0, a.field_under)
            went_c = 0; tried_c = 0
            for round_ in range(2):
                for p_ in fi:
                    best = None
                    for q_ in nb_.get(int(p_), []):
                        ln_e = float(np.linalg.norm(xy[q_] - xy[p_])); n_s = int(ln_e / g) + 2
                        if ln_e < 2 * a.field_cliff_margin: continue
                        tt_ = np.linspace(0, 1, n_s); dl = nd_(xy[p_][None] + tt_[:, None] * (xy[q_] - xy[p_])[None]); jm = np.nonzero(np.abs(np.diff(dl)) > a.field_cliff)[0]
                        if len(jm) and (best is None or tt_[jm[0]] * ln_e < best[0]):
                            rise_ = float(dl[min(jm[0] + 4, n_s - 1)] - dl[jm[0]])   # > 0: this point stands at the cliff's foot, the edge climbs
                            best = (tt_[jm[0]] * ln_e, q_, ln_e, max(a.field_cliff_margin, a.field_cliff_lean * rise_))
                    if best is None or best[0] <= best[3] + 1e-6: continue
                    tried_c += 1; step_ = (best[0] - best[3]) / best[2] * (xy[best[1]] - xy[p_]); tl = trR[inc_[int(p_)]]
                    for _h in range(5):
                        c_ = xy[p_] + step_; xs = np.where((tl == p_)[..., None], c_, xy[tl]); ar_c = 0.5 * ((xs[:, 1, 0] - xs[:, 0, 0]) * (xs[:, 2, 1] - xs[:, 0, 1]) - (xs[:, 1, 1] - xs[:, 0, 1]) * (xs[:, 2, 0] - xs[:, 0, 0]))
                        if ar_c.min() > 1e-3: xy[p_] = c_; went_c += 1; break
                        step_ = step_ * 0.5
            cliff_rep = dict(jumpMm=a.field_cliff, marginMm=a.field_cliff_margin, lean=a.field_cliff_lean, pointMovesTried=tried_c, taken=went_c, turnedOverAfter=int((areas(xy) <= 0).sum()))
        qx = (xy[fi, 0] - lo[0]) / g; qy = (xy[fi, 1] - lo[1]) / g; x0 = np.clip(np.floor(qx).astype(int), 0, W_ - 2); y0 = np.clip(np.floor(qy).astype(int), 0, H_ - 2); fx = np.clip(qx - x0, 0, 1); fy = np.clip(qy - y0, 0, 1)
        d4 = np.stack([depth[y0, x0], depth[y0, x0 + 1], depth[y0 + 1, x0], depth[y0 + 1, x0 + 1]], 1); nx = np.clip(np.round(qx).astype(int), 0, W_ - 1); ny = np.clip(np.round(qy).astype(int), 0, H_ - 1)
        bil = d4[:, 0] * (1 - fx) * (1 - fy) + d4[:, 1] * fx * (1 - fy) + d4[:, 2] * (1 - fx) * fy + d4[:, 3] * fx * fy; dq = np.where(np.ptp(d4, 1) < 1.0, bil, depth[ny, nx]); kq = kd_[ny, nx]; hairy = ~np.isin(kq, [1, 3, 4, 6])
        new = xy[fi, 0:1] * e1 + xy[fi, 1:2] * e2 + (dq - np.where(hairy, a.field_under, 0.0))[:, None] * v
        cq, _, dd_, _ = closest(new[~hairy]); sn = dd_ <= 1.0; tmp = new[~hairy]; tmp[sn] = cq[sn]; new[~hairy] = tmp
        moved = np.linalg.norm(new - Pw[fi], axis=1); Pw[fi] = new; rows_ = np.isin(w, fi); P[rows_] = Pw[w[rows_]]; field_pts |= rows_
        # 1g''. THE HAIR OF THE DRAW IN THE WINDOW (--field-hair-rows a:b, the hair's old rows). A hair point that stands, along the direction, in
        # front of where the direction first sees HIS SKIN goes --field-hair-under mm under that skin (his ear is not behind hair there);
        # one that stands more than --field-hair-front mm in front of where it first sees his hair goes onto his hair. No point moves away from his surface.
        hair_rep = None
        if a.field_hair_rows:
            ha_, hb_ = [int(x) for x in a.field_hair_rows.split(':')]; hp_ = np.unique(T[(orig >= ha_) & (orig < hb_)]); hx = np.c_[P[hp_] @ e1, P[hp_] @ e2]; hd = P[hp_] @ v
            if a.field_window: hin = (hx[:, 0] * sgn >= wa0) & (hx[:, 0] * sgn <= wa1) & (hx[:, 1] >= wb0) & (hx[:, 1] <= wb1)
            else: hin = np.ones(len(hp_), bool)
            cx_h = np.round((hx[:, 0] - lo[0]) / g).astype(int); cy_h = np.round((hx[:, 1] - lo[1]) / g).astype(int); hin &= (cx_h >= 1) & (cx_h < W_ - 1) & (cy_h >= 1) & (cy_h < H_ - 1)
            cx_h = np.clip(cx_h, 0, W_ - 1); cy_h = np.clip(cy_h, 0, H_ - 1); Dh = depth[cy_h, cx_h]; Kh = kd_[cy_h, cx_h]; onskin = np.isin(Kh, [1, 3, 4, 6])
            m1 = hin & onskin & (hd > Dh - a.field_hair_under); m2 = hin & ~onskin & (hd > Dh + a.field_hair_front)
            nd = np.where(m1, Dh - a.field_hair_under, np.where(m2, Dh, hd)); P[hp_] += (nd - hd)[:, None] * v
            ht_ = T[(orig >= ha_) & (orig < hb_)]; fnh = np.cross(P[ht_[:, 1]] - P[ht_[:, 0]], P[ht_[:, 2]] - P[ht_[:, 0]]); acc = np.zeros((nw, 3))
            for c_ in range(3): np.add.at(acc, w[ht_[:, c_]], fnh)
            mvh = hp_[m2]; nn_ = acc[w[mvh]]; ln_h = np.linalg.norm(nn_, axis=1); okh = ln_h > 1e-12; N[mvh[okh]] = nn_[okh] / ln_h[okh, None]   # a hair point put onto his hair takes its triangles' own normal; one put under his skin keeps its normal (what is seen of its triangles is lit as before)
            hair_rep = dict(hairPointsInTheWindow=int(hin.sum()), putUnderHisSkin=int(m1.sum()), putOntoHisHair=int(m2.sum()), moveMm=dict(mean=round(float(np.abs(nd - hd)[m1 | m2].mean()), 3) if (m1 | m2).any() else 0, most=round(float(np.abs(nd - hd).max()), 3)))
        chart_rep = None
        if a.field_chart > 0:
            # 1h. THE CHART (--field-chart texels a mm). The laid net takes an unwrapping of its own: the flat map itself, set into a free
            # rectangle of the pictures. Every point of the laid net gets one row of its own with that place in the pictures (the points
            # round the window are doubled, the seam runs there); the linings in the window own texels like the skin from here on.
            pts = np.unique(Tw[R]); _, first = np.unique(w, return_index=True); rep_ = first[pts]; new_row = -np.ones(nw, np.int64); new_row[pts] = len(P) + np.arange(len(pts))
            Wp, Hp = atlas_size(); tex = a.field_chart; cmin = xy[pts].min(0); cw = int(np.ceil((xy[pts, 0].max() - cmin[0]) * tex)) + 1; ch = int(np.ceil((xy[pts, 1].max() - cmin[1]) * tex)) + 1; pad = 6
            ox, oy = free_place(cw + 2 * pad, ch + 2 * pad, Wp, Hp); uvn = np.c_[(ox + pad + (xy[pts, 0] - cmin[0]) * tex + 0.5) / Wp, (oy + pad + (xy[pts, 1] - cmin[1]) * tex + 0.5) / Hp]
            Cn = C[rep_].copy(); Cn[:, :3] = 1.0; P = np.r_[P, Pw[pts]]; N = np.r_[N, N[rep_]]; UV = np.r_[UV, uvn]; C = np.r_[C, Cn]; S = np.concatenate([S, S[:, rep_]], 1)
            if part is not None: part = np.r_[part, part[rep_]]
            old_uv.append(UV[T[R]].copy())
            his_n = np.r_[his_n, np.zeros(len(pts), bool)]; went = np.r_[went, np.ones(len(pts), bool)]; field_pts = np.r_[field_pts, free[pts]]; T[R] = new_row[Tw[R]]; kind[R & lin_t] = 1; chart_rows[R] = True
            chart_rects.append((ox, oy, cw + 2 * pad, ch + 2 * pad)); chart_rep = dict(texelsAMm=tex, place=[int(ox), int(oy)], size=[cw + 2 * pad, ch + 2 * pad], pointRows=int(len(pts)), ofThemDoublesOfThePointsRoundTheWindow=int(fixed[pts].sum()), liningsThatNowOwnTexels=int((R & lin_t).sum()))
        # what the direction now sees: triangles of the box's net that it sees from the back, or edge on
        tr3 = Pw[Tw[R]]; fnv = np.cross(tr3[:, 1] - tr3[:, 0], tr3[:, 2] - tr3[:, 0]) @ v; ar_ = 0.5 * np.linalg.norm(np.cross(tr3[:, 1] - tr3[:, 0], tr3[:, 2] - tr3[:, 0]), axis=1)
        sides.append(dict(side='hisLeft' if sgn > 0 else 'hisRight', direction=[round(float(x), 4) for x in v], netTriangles=int(Rall.sum()), ofThemTheBackThatStays=back_n, laidTriangles=int(R.sum()), ofThemLinings=int((R & lin_t).sum()), pointsThatHold=int((inR & fixed).sum()), ofThemRoundTheBox=ring_n, pointsLaid=int(nf),
                          ofThemUnderHisHair=int(hairy.sum()), moveMm=dict(mean=round(float(moved.mean()), 3), most=round(float(moved.max()), 3)), gridCells=[W_, H_], cellsNoSampleFellIn=empty0, hisTrianglesRead=int(len(Tq)),
                          seenFromTheBack=dict(skin=int(((fnv <= 0) & ~lin_t[R]).sum()), linings=int(((fnv <= 0) & lin_t[R]).sum())), trianglesWhoseThreePointsHoldLeftOut=allheld, evened=even[-1] if even else None, turnedOverPutRight=untangle, cliffs=cliff_rep, hairOfTheDraw=hair_rep, chart=chart_rep, liningsAreaMm2=round(float(ar_[lin_t[R]].sum()), 2), skinAreaMm2=round(float(ar_[~lin_t[R]].sum()), 1)))
    field_rep = dict(direction=a.field, underHisHairMm=a.field_under, liningsPullTimes=a.field_stiff, gridMm=a.field_grid, liningRows=a.field_linings, sides=sides)
if a.field:
    field_lay(); his_n |= field_pts; went |= field_pts
    keep_ = np.zeros(len(P), bool); keep_[T.ravel()] = True; dropped_rows = int((~keep_).sum())
    if dropped_rows:                                       # the rows no triangle uses any more go
        re_ = np.cumsum(keep_) - 1; T = re_[T]; P0 = P0[keep_[:n0]]; n0k = int(keep_[:n0].sum()); P = P[keep_]; N = N[keep_]; UV = UV[keep_]; C = C[keep_]; S = S[:, keep_]; his_n = his_n[keep_]; went = went[keep_]; field_pts = field_pts[keep_]; n0 = n0k
        if part is not None: part = part[keep_]
    field_rep['pointRowsNoTriangleUsesDropped'] = dropped_rows

def relax(rounds):
    """1b/2b. RELAX: every free point of the skin in the box goes --lam of the way to the mean of the points it shares an edge with and back
    onto his surface, --relax times, and no farther than --cap mm from where it stood. Free: all of its triangles are skin with three points
    in the box, it lies on his surface, and it is no rim of the skin. Points at one place move as one. Returns the moves in mm."""
    global P
    if rounds <= 0: return np.zeros(0)
    w = weld(P); nw = int(w.max()) + 1; sk = kind > 0; Tw = w[T]; ibp = inbox(P); skp = np.zeros(len(P), bool); skp[T[sk].ravel()] = True
    fixed = np.zeros(nw, bool); fixed[w[~(ibp & skp)]] = True; fixed[Tw[sk & ~ibp[T].all(1)].ravel()] = True; fixed[Tw[~sk].ravel()] = True
    E = np.sort(np.concatenate([Tw[sk][:, [0, 1]], Tw[sk][:, [1, 2]], Tw[sk][:, [2, 0]]]), 1); E = E[E[:, 0] != E[:, 1]]; eu, ec = np.unique(E, axis=0, return_counts=True)
    fixed[eu[ec != 2].ravel()] = True
    Pw = np.zeros((nw, 3)); Pw[w] = P; fr = np.nonzero(~fixed)[0]; fr = fr[np.isin(fr, eu.ravel())]
    if not len(fr): return np.zeros(0)
    fr = fr[closest(Pw[fr])[2] <= a.on]; start = Pw.copy(); cnt = np.bincount(eu.ravel(), minlength=nw).astype(np.float64)
    for _ in range(rounds):
        s_ = np.zeros((nw, 3)); np.add.at(s_, eu[:, 0], Pw[eu[:, 1]]); np.add.at(s_, eu[:, 1], Pw[eu[:, 0]])
        new = Pw[fr] + a.lam * (s_[fr] / cnt[fr, None] - Pw[fr]); new = closest(new)[0]; keep = np.linalg.norm(new - start[fr], axis=1) <= a.cap; Pw[fr[keep]] = new[keep]
    mvd = np.isin(w, fr); P[mvd] = Pw[w[mvd]]; his_n[mvd] = True; went[mvd] = True
    return np.linalg.norm(Pw[fr] - start[fr], axis=1)

def flips(passes):
    """2c. FLIP: two skin triangles in the box that share an edge (the same two point rows) change it for the other diagonal of their
    four points when the worse of the two then faces his surface more squarely and is less of a sliver (score: the face's cosine to his
    normal at its middle plus half its shape, 1 for an even triangle, 0 for a line), and the new edge's middle stands no farther off his
    surface than the old one's or --chord. The two rows stay where they are. Returns the count."""
    global T
    done = 0
    for _ in range(passes):
        sel = np.nonzero((kind > 0) & inbox(P)[T].all(1))[0]
        if not len(sel): break
        def score(tri):
            A, B_, C_ = P[tri[:, 0]], P[tri[:, 1]], P[tri[:, 2]]; fn = np.cross(B_ - A, C_ - A); ar2 = np.linalg.norm(fn, axis=1); _, n, _, _ = closest((A + B_ + C_) / 3)
            sh = 2 * np.sqrt(3) * ar2 / np.maximum(((B_ - A) ** 2).sum(1) + ((C_ - B_) ** 2).sum(1) + ((A - C_) ** 2).sum(1), 1e-12)
            return np.where(ar2 > 2e-4, (fn * n).sum(1) / np.maximum(ar2, 1e-12), -1.0) + 0.5 * sh
        # directed edges of the chosen triangles: (i, j) -> triangle, the corner opposite
        Ts = T[sel]; di = np.concatenate([Ts[:, 0], Ts[:, 1], Ts[:, 2]]); dj = np.concatenate([Ts[:, 1], Ts[:, 2], Ts[:, 0]]); dk = np.concatenate([Ts[:, 2], Ts[:, 0], Ts[:, 1]]); dt = np.tile(sel, 3)
        n_ = len(P); key = di * n_ + dj; rkey = dj * n_ + di; o = np.argsort(key); ks = key[o]; uq, c_ = np.unique(ks, return_counts=True); one = set(uq[c_ == 1].tolist())
        pos = np.searchsorted(ks, rkey); pos = np.clip(pos, 0, len(ks) - 1); has = (ks[pos] == rkey) & (di < dj) & np.array([int(k_) in one for k_ in key]) & np.array([int(k_) in one for k_ in rkey])
        e = np.nonzero(has)[0]
        if not len(e): break
        t1 = dt[e]; t2 = dt[o[pos[e]]]; i_, j_, k_, l_ = di[e], dj[e], dk[e], dk[o[pos[e]]]; same = (kind[t1] == kind[t2]) & (k_ != l_)
        allk = set(np.unique(np.concatenate([np.minimum(T[:, x], T[:, y]) * n_ + np.maximum(T[:, x], T[:, y]) for x, y in ((0, 1), (1, 2), (2, 0))])).tolist()); same &= np.array([int(min(x, y) * n_ + max(x, y)) not in allk for x, y in zip(k_, l_)])
        e, t1, t2, i_, j_, k_, l_ = [x[same] for x in (e, t1, t2, i_, j_, k_, l_)]
        if not len(e): break
        n1 = np.c_[i_, l_, k_]; n2 = np.c_[l_, j_, k_]; old = np.minimum(score(T[t1]), score(T[t2])); new = np.minimum(score(n1), score(n2))
        dm_old = closest(0.5 * (P[i_] + P[j_]))[2]; dm_new = closest(0.5 * (P[k_] + P[l_]))[2]; good = (new > old + 0.05) & (dm_new <= np.maximum(dm_old, a.chord) + 0.05)
        if a.field:
            # a flip may not lay a triangle of the field's net over (its face against the field's direction on its side): the walls at
            # his ear's rim stand almost along the direction, and the other diagonal there makes a wall that cuts under his rim
            v0_ = np.array([float(x) for x in a.field.split(',')]); v0_ /= np.linalg.norm(v0_)
            def along(tri):
                A, B_, C_ = P[tri[:, 0]], P[tri[:, 1]], P[tri[:, 2]]; fn = np.cross(B_ - A, C_ - A); sx_ = np.where((A[:, 0] + B_[:, 0] + C_[:, 0]) >= 0, 1.0, -1.0)
                return (fn * (v0_[None] * np.c_[sx_, np.ones(len(sx_)), np.ones(len(sx_))])).sum(1) / np.maximum(np.linalg.norm(fn, axis=1), 1e-12)
            infield = field_pts[i_] & field_pts[j_] & field_pts[k_] & field_pts[l_]
            a_old = np.minimum(along(T[t1]), along(T[t2])); a_new = np.minimum(along(n1), along(n2)); good &= ~infield | (a_new > 0.02) | (a_new >= a_old)
        used = np.zeros(len(T), bool); took = 0
        for q in np.argsort(-(new - old)):
            if not good[q] or used[t1[q]] or used[t2[q]]: continue
            used[t1[q]] = used[t2[q]] = True; T[t1[q]] = n1[q]; T[t2[q]] = n2[q]; took += 1
        done += took
        if not took: break
    return done

rel1 = relax(a.relax)

# 2. SPLIT
rounds = []; budget = a.points
for r in range(a.rounds):
    if budget <= 0: break
    _, w = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); nw = int(w.max()) + 1
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); ek = np.sort(w[E], 1); key = ek[:, 0] * nw + ek[:, 1]; et = np.tile(np.arange(len(T)), 3)
    sk = kind[et] > 0; ib = inbox(P[E[:, 0]]) & inbox(P[E[:, 1]]); mid = 0.5 * (P[E[:, 0]] + P[E[:, 1]]); ln = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1)
    cand = sk & ib & (ln > a.least); ku, first = np.unique(key[cand], return_index=True); ci = np.nonzero(cand)[0][first]
    dm = closest(mid[ci])[2]; want = (dm > a.chord) & (dm <= a.most)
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
            p_ = 0.5 * (P[ia] + P[ib]); cq_, nq_, dq_, _ = closest(p_)
            if dq_[0] <= a.most + 2.0: p_ = cq_[0]
            newi[k_] = len(P) + len(addP); addP.append(p_); addN.append(nq_[0]); addUV.append(0.5 * (UV[ia] + UV[ib])); addC.append(0.5 * (C[ia] + C[ib])); addS.append(0.5 * (S[:, ia] + S[:, ib]))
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
    his_n = np.r_[his_n, np.ones(k_new, bool)]; went = np.r_[went, np.ones(k_new, bool)]; budget -= k_new
    rounds.append(dict(edgesOverTheChord=int(want.sum()), edgesSplit=int(len(take)), newPoints=k_new, trianglesCut=cut, ofThemNotSkin=cut_other, farthestMiddleMm=round(float(dm[want].max()), 3) if want.any() else 0.0))

rel2 = relax(a.relax); flipped = flips(a.flips)
# 2e. THE MOVES (--moves N). A point that went elsewhere, and a new point, stands at another place of the face than the one its moves were
# made for, and a small triangle between it and a point that stayed turns over in a shape. Its move in every shape is eased N times toward
# the mean of its neighbours' moves along the skin's edges (points at one place go as one); the points that stayed keep theirs and hold
# the field. (Reading the moves again from the old net at the point's new place was tried: the old net lies in leaves over one another
# there with unlike moves, and more triangles turned over, 62 against 30 in the smile on rough.)
moves_d = np.zeros(0); moves_n = 0; moves_floor_n = 0
if a.moves:
    _sp = np.zeros(len(P), bool); _sp[T[kind > 0].ravel()] = True; _go = np.ones(len(P), bool); _go[:n0] = np.linalg.norm(P[:n0] - P0, axis=1) > 1e-6
    w_ = weld(P); nw_ = int(w_.max()) + 1; free_w = np.zeros(nw_, bool); free_w[w_[_sp & _go & inbox(P)]] = True; hold_w = np.zeros(nw_, bool); hold_w[w_[~(_sp & _go & inbox(P))]] = True; free_w &= ~hold_w
    Ts = w_[T[kind > 0]]; E_ = np.unique(np.sort(np.concatenate([Ts[:, [0, 1]], Ts[:, [1, 2]], Ts[:, [2, 0]]]), 1), axis=0); E_ = E_[E_[:, 0] != E_[:, 1]]
    Sw = np.zeros((S.shape[0], nw_, 3)); cnt_ = np.zeros(nw_); np.add.at(cnt_, w_, 1); np.add.at(Sw, (slice(None), w_), S); Sw /= np.maximum(cnt_, 1)[None, :, None]; Sw0 = Sw.copy()
    deg = np.zeros(nw_); np.add.at(deg, E_[:, 0], 1); np.add.at(deg, E_[:, 1], 1)
    for _ in range(a.moves):
        acc = np.zeros_like(Sw); np.add.at(acc, (slice(None), E_[:, 0]), Sw[:, E_[:, 1]]); np.add.at(acc, (slice(None), E_[:, 1]), Sw[:, E_[:, 0]])
        Sw[:, free_w] = 0.5 * Sw[:, free_w] + 0.5 * acc[:, free_w] / np.maximum(deg[free_w], 1)[None, :, None]
    fp = free_w[w_]; moves_d = np.linalg.norm(Sw[:, w_[fp]] - S[:, fp], axis=2).max(0); S[:, fp] = Sw[:, w_[fp]]; moves_n = int(fp.sum())
    if a.moves_floor > 0:                                 # an eased move smaller than --moves-floor mm is no move (each costs bytes in every shape)
        sm_ = np.zeros(S.shape[:2], bool); nrm_ = np.linalg.norm(S[:, fp], axis=2); sm_[:, fp] = (nrm_ > 1e-6) & (nrm_ < a.moves_floor); moves_floor_n = int(sm_.sum()); S[sm_] = 0.0
# 2f. THE LININGS UNDER (--linings a:b, old rows; --under mm). A point of a lining in the box that is no point of the skin (nor of a row that
# is neither) and stands less than --under mm inside his surface, or outside it, goes to --under mm inside his surface at the nearest place.
# On film the mouth's lining runs up behind the cheek into the wing's groove and stood up to 3.3 mm outside his surface under the pleat.
under_d = np.zeros(0)
if a.linings and a.under > 0:
    la_, lb_ = [int(v) for v in a.linings.split(':')]; lin_t = (kind == 0) & (orig >= la_) & (orig < lb_); _lp = np.zeros(len(P), bool); _lp[T[lin_t].ravel()] = True
    _sk = np.zeros(len(P), bool); _sk[T[kind > 0].ravel()] = True; _ot = np.zeros(len(P), bool); _ot[T[(kind == 0) & ~lin_t].ravel()] = True
    ui = np.nonzero(_lp & ~_sk & ~_ot & inbox(P))[0]
    if len(ui):
        cp_u, n_u, d_u, _ = closest(P[ui]); sd_u = ((P[ui] - cp_u) * n_u).sum(1); go_u = (sd_u > -a.under) & (d_u <= a.most)
        new_u = cp_u[go_u] - a.under * n_u[go_u]; under_d = np.linalg.norm(new_u - P[ui[go_u]], axis=1); P[ui[go_u]] = new_u
# 2d. a skin triangle in the box with two corners at one place has no area and goes (its row goes with it)
w_ = weld(P); gone = (kind > 0) & inbox(P)[T].all(1) & ((w_[T[:, 0]] == w_[T[:, 1]]) | (w_[T[:, 1]] == w_[T[:, 2]]) | (w_[T[:, 0]] == w_[T[:, 2]]))
T = T[~gone]; kind = kind[~gone]; orig = orig[~gone]

# 3. NORMALS
skin_t = kind > 0; skin_p = np.zeros(len(P), bool); skin_p[T[skin_t].ravel()] = True; laid_p = np.zeros(len(P), bool); laid_p[T[kind == 2].ravel()] = True
ib = inbox(P); allin = ib[T].all(1); edge_ring = np.zeros(len(P), bool); edge_ring[T[skin_t & ~allin].ravel()] = True
_, nA, d2, colA = closest(P); on = d2 <= a.on; cos0 = (N * nA).sum(1)
inner = ib & skin_p & ~edge_ring & on
his_n = (his_n & on) | inner | (ib & laid_p & on) | (ib & skin_p & edge_ring & on & (cos0 < a.cos))
against_before = int((his_n[:n0] & (cos0[:n0] < 0)).sum()); N[his_n] = nA[his_n]
if a.field and (field_pts & ~his_n).any():                                   # a laid point that is not on his skin (under his hair) takes the net's own normal
    _gn = glbedit.normals(P / 1000.0, T[(kind > 0)]); _fp = field_pts & ~his_n & skin_p; N[_fp] = _gn[_fp]

# 4. THE LAID SKIN'S COLOUR
mat = J['materials'][[p_ for me in J['meshes'] if me['name'] == 'head' for p_ in me['primitives']][0]['material']]
def image_of(tex):
    im = J['images'][J['textures'][tex['index']]['source']]; bv = im['bufferView']; v = J['bufferViews'][bv]; o = v.get('byteOffset', 0); return bv, Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']])))
_, cim = image_of(mat['pbrMetallicRoughness']['baseColorTexture']); pic = np.asarray(cim.convert('RGB'), np.float64) / 255.0
lp = np.nonzero(laid_p & ib & on)[0]
if len(lp):
    tx = lin_(pic[np.clip((UV[lp, 1] * pic.shape[0]).astype(int), 0, pic.shape[0] - 1), np.clip((UV[lp, 0] * pic.shape[1]).astype(int), 0, pic.shape[1] - 1)])
    C[lp, :3] = np.clip(lin_(colA[lp]) / np.maximum(tx, 1e-6), 0.0, 1.0)

# 4b. THE OWN SKIN'S PAINT. A point that went elsewhere took its texels with it; every texel of an own triangle with such a point is read again
# from his colour picture at the nearest place on his surface to the texel's place on the triangle (over the points' own colour).
def texels_of(t, W_, H_):
    q = UV[T[t]] * [W_, H_] - 0.5; x0_, y0_ = np.floor(q.min(0) - 1).astype(int); x1_, y1_ = np.ceil(q.max(0) + 1).astype(int); x0_, y0_, x1_, y1_ = max(x0_, 0), max(y0_, 0), min(x1_, W_ - 1), min(y1_, H_ - 1)
    if x1_ < x0_ or y1_ < y0_: return np.zeros((0, 2), int), np.zeros((0, 3)), np.zeros(0, bool)
    gx, gy = np.meshgrid(np.arange(x0_, x1_ + 1), np.arange(y0_, y1_ + 1)); g = np.c_[gx.ravel(), gy.ravel()].astype(np.float64)
    dist = np.full(len(g), 1e9); inside = np.ones(len(g), bool); ar = (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[1, 1] - q[0, 1]) * (q[2, 0] - q[0, 0]); sg = 1.0 if ar >= 0 else -1.0
    for e in range(3):
        p0, p1 = q[e], q[(e + 1) % 3]; ev = p1 - p0; L2 = max(float(ev @ ev), 1e-12); u_ = np.clip(((g - p0) @ ev) / L2, 0, 1); dist = np.minimum(dist, np.linalg.norm(g - (p0 + u_[:, None] * ev), axis=1))
        inside &= sg * (ev[0] * (g[:, 1] - p0[1]) - ev[1] * (g[:, 0] - p0[0])) >= 0
    hit = inside | (dist <= 0.71); g = g[hit]; inside = inside[hit]
    if abs(ar) < 1e-9 or not len(g): return np.zeros((0, 2), int), np.zeros((0, 3)), np.zeros(0, bool)
    w1 = ((g[:, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (g[:, 1] - q[0, 1]) * (q[2, 0] - q[0, 0])) / ar; w2 = ((q[1, 0] - q[0, 0]) * (g[:, 1] - q[0, 1]) - (q[1, 1] - q[0, 1]) * (g[:, 0] - q[0, 0])) / ar
    bw = np.clip(np.c_[1 - w1 - w2, w1, w2], 0, 1); bw /= bw.sum(1, keepdims=True); return g.astype(int), bw, inside
chart_t = chart_rows[orig]
paint_t = np.nonzero((kind == 1) & ((went[T].any(1) & on[T].all(1)) | chart_t))[0] if a.paint else np.zeros(0, int); paint_n = 0; paint_blob = None; paint_d = np.zeros(0); left_n = 0
if len(paint_t):
    cbv, cim0 = image_of(mat['pbrMetallicRoughness']['baseColorTexture']); cfmt = cim0.format; cpx = np.array(cim0.convert('RGB')); H_, W_ = cpx.shape[:2]; seen_ = np.zeros((H_, W_), bool); diffs = []
    for t in paint_t:
        g, bw, _in = texels_of(t, W_, H_)
        if not len(g): continue
        new_ = lin_(closest(bw @ P[T[t]], picture=True)[3]) / np.maximum(bw @ C[T[t], :3], 1e-6); new_ = np.clip(np.where(new_ <= 0.0031308, new_ * 12.92, 1.055 * np.clip(new_, 0, None) ** (1 / 2.4) - 0.055), 0, 1)
        nb = np.round(new_ * 255).astype(np.uint8); diffs.append(np.abs(nb.astype(int) - cpx[g[:, 1], g[:, 0]].astype(int)).max(1)); cpx[g[:, 1], g[:, 0]] = nb; seen_[g[:, 1], g[:, 0]] = True
    for ox_, oy_, cw_, ch_ in chart_rects:               # a chart's rectangle is filled out from its own texels, so the smaller sizes of the picture mix in nothing else
        from scipy.ndimage import distance_transform_edt
        sub = seen_[oy_:oy_ + ch_, ox_:ox_ + cw_]
        if sub.any() and not sub.all(): ix_ = distance_transform_edt(~sub, return_distances=False, return_indices=True); cpx[oy_:oy_ + ch_, ox_:ox_ + cw_] = cpx[oy_:oy_ + ch_, ox_:ox_ + cw_][ix_[0], ix_[1]]
    lt_ = left_texels(W_, H_); left_n = int(lt_.sum())
    if left_n: cpx[lt_] = np.round(cpx[lt_].mean(0)).astype(np.uint8)
    paint_n = int(seen_.sum()); paint_d = np.concatenate(diffs) if diffs else paint_d; buf = io.BytesIO(); oim = Image.fromarray(cpx)
    if cfmt == 'JPEG':
        from PIL import JpegImagePlugin
        oim.save(buf, 'JPEG', qtables=cim0.quantization, subsampling=JpegImagePlugin.get_sampling(cim0))
    else: oim.save(buf, 'PNG', optimize=True)
    paint_blob = (cbv, buf.getvalue(), cfmt)

# 5. WINDING
ce = P[T].mean(1); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); cs_ = np.nonzero(skin_t & inbox(ce) & on[T].all(1))[0]
turn = np.zeros(len(T), bool); turn[cs_] = (fn[cs_] * closest(ce[cs_])[1]).sum(1) < 0
turned = dict(own=int((turn & (kind == 1)).sum()), laid=int((turn & (kind == 2)).sum()), what=a.folds)
if a.folds == 'wind': T[turn] = T[turn][:, [0, 2, 1]]
elif a.folds == 'cut':
    # a triangle whose going would leave a three-edged hole (each of its edges is held by one skin triangle that stays) is no leaf of a fold: it stays
    _, wd_ = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); wd_ = wd_.ravel(); ek_ = lambda tt: np.sort(np.stack([wd_[tt[:, [0, 1]]], wd_[tt[:, [1, 2]]], wd_[tt[:, [2, 0]]]], 1), 2)
    back_n = 0; wound_n = 0
    for _round in range(4):
        keep_e = ek_(T[skin_t & ~turn]).reshape(-1, 2); ue, uc = np.unique(keep_e, axis=0, return_counts=True); held = {(int(x), int(y)): int(c) for (x, y), c in zip(ue, uc)}
        tn = np.nonzero(turn)[0]; hole = np.array([all(held.get((int(x), int(y)), 0) == 1 for x, y in e3) for e3 in ek_(T[tn])], bool) if len(tn) else np.zeros(0, bool)
        if not hole.any(): break
        dir_e = {}                                         # the staying skin's edges as they are walked
        for tt in wd_[T[skin_t & ~turn]]:
            for x, y in ((tt[0], tt[1]), (tt[1], tt[2]), (tt[2], tt[0])): dir_e[(int(x), int(y))] = dir_e.get((int(x), int(y)), 0) + 1
        for t in tn[hole]:                                 # it is wound so that it walks each edge against its neighbour, as a net's triangles do
            tt = wd_[T[t]]; same = sum(dir_e.get((int(x), int(y)), 0) for x, y in ((tt[0], tt[1]), (tt[1], tt[2]), (tt[2], tt[0])))
            if same >= 2: T[t] = T[t][[0, 2, 1]]; wound_n += 1
        turn[tn[hole]] = False; back_n += int(hole.sum())
    turned['stayAsTheirGoingLeavesAHole'] = back_n; turned['ofThemWoundTheOtherWay'] = wound_n; turned['own'] = int((turn & (kind == 1)).sum()); turned['laid'] = int((turn & (kind == 2)).sum())
    T = T[~turn]; kind = kind[~turn]; orig = orig[~turn]; skin_t = kind > 0; ce = P[T].mean(1)

# 6. THE NORMAL PICTURE
chart_t = chart_rows[orig]
flat_t = np.nonzero((kind == 1) & (((his_n[T].any(1) if a.bake else his_n[T].all(1)) & (on[T].all(1) if a.bake else True)) | chart_t))[0]; texels = 0; blobs = None; bake_d = np.zeros(0); steep_s = set()
if 'normalTexture' in mat and len(flat_t) and not a.keep_picture:
    bv, nim = image_of(mat['normalTexture']); fmt = nim.format; px = np.array(nim.convert('RGB')); H_, W_ = px.shape[:2]; mark = np.zeros((H_, W_), bool); px0 = px.copy()
    for inner_pass in (False, True):                       # a texel inside a triangle is that triangle's: the rim texels are written first
        for t in flat_t:
            g, bw, ins_ = texels_of(t, W_, H_); g = g[ins_ == inner_pass]; bw = bw[ins_ == inner_pass]
            if not len(g): continue
            mark[g[:, 1], g[:, 0]] = True
            if not a.bake: px[g[:, 1], g[:, 0]] = (128, 128, 255); continue
            # the texel that, read by the page (three.js: the frame from the place's and the unwrapping's slopes round the point's normal, the
            # picture's y turned over as the loader does without tangents), gives his normal at the nearest place on his surface
            i0_, i1_, i2_ = T[t]; e1 = P[i1_] - P[i0_]; e2 = P[i2_] - P[i0_]; d1 = UV[i1_] - UV[i0_]; d2 = UV[i2_] - UV[i0_]
            # a charted triangle that stands steep to the chart's direction (its texels cover under --field-steep of its own area) has no
            # frame the page can read a normal through: its texels are flat, the page lights it by its points' normals alone
            if chart_t[t] and abs(d1[0] * d2[1] - d1[1] * d2[0]) * W_ * H_ / a.field_chart ** 2 < a.field_steep * np.linalg.norm(np.cross(e1, e2)):
                px[g[:, 1], g[:, 0]] = (128, 128, 255); steep_s.add(int(t)); continue
            nv = bw @ N[T[t]]; nv /= np.maximum(np.linalg.norm(nv, axis=1, keepdims=True), 1e-12); nh = closest(bw @ P[T[t]])[1]
            q1p = np.cross(e2, nv); q0p = np.cross(nv, e1); Tg = q1p * d1[0] + q0p * d2[0]; Bg = q1p * d1[1] + q0p * d2[1]
            sc = 1.0 / np.sqrt(np.maximum(np.maximum((Tg * Tg).sum(1), (Bg * Bg).sum(1)), 1e-30)); Mx = np.stack([Tg * sc[:, None], -Bg * sc[:, None], nv], -1)
            ok_ = np.abs(np.linalg.det(Mx)) > 1e-6; mm = np.tile([0.0, 0.0, 1.0], (len(g), 1))
            if ok_.any(): mm[ok_] = np.linalg.solve(Mx[ok_], nh[ok_][..., None])[..., 0]
            mm[:, 2] = np.maximum(mm[:, 2], 0.05); mm /= np.linalg.norm(mm, axis=1, keepdims=True); px[g[:, 1], g[:, 0]] = np.clip(np.round((mm * 0.5 + 0.5) * 255), 0, 255).astype(np.uint8)
    texels = int(mark.sum()); bake_d = np.abs(px[mark].astype(int) - px0[mark].astype(int)).max(1)
    for ox_, oy_, cw_, ch_ in chart_rects:
        from scipy.ndimage import distance_transform_edt
        sub = mark[oy_:oy_ + ch_, ox_:ox_ + cw_]
        if sub.any() and not sub.all(): ix_ = distance_transform_edt(~sub, return_distances=False, return_indices=True); px[oy_:oy_ + ch_, ox_:ox_ + cw_] = px[oy_:oy_ + ch_, ox_:ox_ + cw_][ix_[0], ix_[1]]
    lt_ = left_texels(px.shape[1], px.shape[0])
    if lt_.any(): px[lt_] = (128, 128, 255) if px.shape[2] == 3 else (128, 128, 255, 255)
    buf = io.BytesIO(); out_im = Image.fromarray(px)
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
if paint_blob is not None:
    im = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; vs = glbedit._views(J, B); vs[im['bufferView']] = paint_blob[1]; B = glbedit._pack(J, vs)
glbedit.save(a.out, J, B)

side = lambda q: dict(hisLeft=int((q & (P[:len(q), 0] > 0)).sum()), hisRight=int((q & (P[:len(q), 0] <= 0)).sum()))
rows_now = lambda r_: int(np.searchsorted(orig, r_))
own_now = int((kind == 1).sum()); lz = np.nonzero(kind == 2)[0]
dA = closest(P[skin_p & ib])[2]; ceA = P[T[skin_t & inbox(ce)]].mean(1); dC = closest(ceA)[2]
rep = dict(tool='skin_lay.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), boxMm=box.tolist(), offMm=a.off, onMm=a.on, mostMm=a.most, cosUnder=a.cos, chordMm=a.chord, leastEdgeMm=a.least,
           headDraw=dict(pointsBefore=n0_file, pointsAfter=int(len(P)), trianglesBefore=t0, trianglesAfter=int(len(T))),
           ownTriangles=dict(before=a.own, after=own_now), laidSkinRows=dict(before=[l0, l1], after=[int(lz.min()), int(lz.max()) + 1] if len(lz) else None),
           rowsNow={str(r_): rows_now(int(r_)) for r_ in a.marks.split(',') if r_},
           laid=dict(points=(side(mv) if not a.field else dict(hisLeft=0, hisRight=0)), moveMm=dict(mean=round(float(lay_d.mean()), 3) if len(lay_d) else 0, most=round(float(lay_d.max()), 3) if len(lay_d) else 0), outsideFartherThanMostLeft=int(far.sum())),
           relax=dict(rounds=a.relax, lam=a.lam, capMm=a.cap, beforeTheSplit=dict(points=int(len(rel1)), moveMm=dict(mean=round(float(rel1.mean()), 3) if len(rel1) else 0, most=round(float(rel1.max()), 3) if len(rel1) else 0)),
                      afterTheSplit=dict(points=int(len(rel2)), moveMm=dict(mean=round(float(rel2.mean()), 3) if len(rel2) else 0, most=round(float(rel2.max()), 3) if len(rel2) else 0))),
           edgesFlipped=int(flipped), liningsUnder=dict(rows=a.linings, underMm=a.under, points=int(len(under_d)), moveMm=dict(mean=round(float(under_d.mean()), 3), most=round(float(under_d.max()), 3)) if len(under_d) else None), movesEased=dict(rounds=a.moves, points=moves_n, floorMm=a.moves_floor, movesUnderTheFloorSetToNone=moves_floor_n, changeMm=dict(mean=round(float(moves_d.mean()), 3), most=round(float(moves_d.max()), 3)) if len(moves_d) else None), trianglesWithNoAreaGone=int(gone.sum()),
           split=dict(rounds=rounds, newPoints=int(sum(r_['newPoints'] for r_ in rounds)), newTriangles=int(len(T) - t0)),
           skinInTheBoxAfter=dict(points=int((skin_p & ib).sum()), pointsOffHisSurfaceMm=dict(mean=round(float(dA.mean()), 3), p95=round(float(np.percentile(dA, 95)), 3), most=round(float(dA.max()), 3)),
                                  triangles=int(len(ceA)), middlesOffHisSurfaceMm=dict(mean=round(float(dC.mean()), 3), p95=round(float(np.percentile(dC, 95)), 3), most=round(float(dC.max()), 3))),
           normalsSetToHis=dict(points=int(his_n.sum()), ofTheOldPointsAgainstHisBefore=against_before, laidSkinPoints=int(len(lp))),
           trianglesAgainstHisSurface=turned,
           field=field_rep,
           colourPicture=dict(trianglesReadAgain=int(len(paint_t)), texelsReadAgain=paint_n, texelsOfTheOldPlacesSetFlat=left_n, changeOf255=dict(mean=round(float(paint_d.mean()), 2), p95=round(float(np.percentile(paint_d, 95)), 1), most=int(paint_d.max())) if len(paint_d) else None, written=(paint_blob[2] if paint_blob else None)),
           normalPicture=dict(how='baked from his surface' if a.bake else 'flat', chartedTrianglesTooSteepLeftFlat=len(steep_s), triangles=int(len(flat_t)), texels=texels, changeOf255=dict(mean=round(float(bake_d.mean()), 2), p95=round(float(np.percentile(bake_d, 95)), 1), most=int(bake_d.max())) if len(bake_d) else None, written=(blobs[2] if blobs else None)),
           bytes=os.path.getsize(a.out), sha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
