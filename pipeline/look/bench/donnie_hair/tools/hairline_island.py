"""A patch for a head whose rows on the hair's front wall hold too few texels (B1571 (4), Vince): those rows get a place of their own in the picture's free room,
and its texels are filled from Brandon's file. No row or point of the head moves; no triangle more. A TRIAL: the output glb is a trial copy, not a bound file.

  python3 -B hairline_island.py --head head.glb --his ARRAYS --frames frames.json --key vince.film --box x0,y0,z0,x1,y1,z1 [--times 4] [--texelsAMm 1.5]
        [--margin 4] [--pieces 12] [--ratio 0] [--soft 0] [--out trial.glb] [--patch patch.npz] [--json out.json]

The rows: those of picture_stretch.py (in --box, least texels a mm under the middle of all rows divided by --times), of any kind.
With --ratio R the rows of the box whose most texels a mm are R times their least or more are taken too. With --soft W each piece, once filled, is smoothed by a
bell W texels wide (the stepped line where his hair's points and his skin's points meet becomes a soft one about 2 W texels across).
Their new places: the rows are flattened group by group (rows joined by a shared side; least squares conformal map, then scaled to hold the area the rows hold on the head), each
group cut along its length into pieces of whole rows, and the pieces laid into texels that lie under no other row of the head and at least --margin texels from any
(the first room found, scanning the picture row by row), at --texelsAMm or, if that does not fit, the largest of 0.9, 0.8 ... of it that does.
The texels: each texel whose middle lies under a row at its new place takes Brandon's colour at the texel's place on the head: his 4 points nearest that place (his
arrays taken into the head's frame by frames[key]: place x s + t), his colour picture read at each point's own unwrapping, weighted by 1 / (distance + 0.1 mm).
This is the rule the head's picture already keeps (streak_colour.py: it holds his nearest colours). Texels within --margin of a piece take the nearest filled value.
The normal picture's texels at the same places are laid flat (128, 128, 255): the wall's strand relief is NOT baked here. A roughness picture read by TEXCOORD_0
takes, at the same places (scaled to its size), the mean of the texels the rows held before.
The patch (--patch): rows (the head's row numbers), row_points (their three points), row_places (mm), row_uv (the three corners' new unwrapping, 0..1), row_piece;
colour_row, colour_col, colour_rgb (texels of the colour picture); the binder gives every (piece, point) pair a point of its own where the point is also used by a row
outside the piece (`pointsMore` in the json), copies that point's every other value and shape to it, and for a head with TANGENT makes the tangents of those points anew.
--vacated: in the normal picture the texels the rows leave behind (those whose middle lay under them, and every exactly flat texel within 2 texels of those) take
the nearest texel that is neither of them nor exactly flat. The patch then also holds normal_row,
normal_col, normal_rgb, normal_was: every normal texel to write (the flat ones at the new place and the vacated ones).
--rows r,r,.. names the rows outright. --colour own fills the new texels from the picture as it is, read at the same place of the row (no file of his needed).
--bake (B1584 (1)): the normal texels at the new places are not laid flat: each takes the facing Brandon's file shades with at the texel's place on the row (his
point normals turned by his own normal picture, --hisNormal; his --bakeNear points nearest the row's normal line through the place, weighted by a bell --bakeSigma
texels wide, those turned away from the row left out), written in the frame the page will read it in: on a head with TANGENT the split points' own tangents made
anew by the head builder's rule (fit_head.py: the way the picture's first axis runs over the piece's rows, squared to the point's normal, fourth number +1; no turn of y);
on a head without, the frame three.js makes in each row from the row's sides and the new unwrapping, y turned. A normal lower than 0.1 over the row is lifted to 0.1.
The check `bakeRuleCheck`: the picture as it stands under the box's hair rows that are NOT moved, decoded by the same rule against his facing there, beside a flat
picture and beside y turned the other way: if the rule is right the first is the smallest.
--kinds his.kinds.tri.npz (the head builder's kind of each triangle of his file, 2 hair, 1 skin): a row whose three points are all hair (_PART 6) reads his hair's
points only, a row whose three are all skin (_PART 0) his skin's only (the rule the head's own pictures keep), other rows his nearest of any kind. --fair L: the skin rows read only his skin's points whose own colour is paler than L (the head builder's fair skin).
--out: the head with the patch laid, the head mesh's shapes LEFT OUT unless --keepShapes (a bench copy), the old pictures' bytes still in it unused."""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
import scipy.ndimage as nd
import scipy.sparse as sp
import scipy.sparse.linalg as spl
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)

def split_tangents(P, N, T, rows, row_uv, row_piece):
    """the head builder's rule (fit_head.py) for the split points: each (piece, point) pair's tangent is the way the picture's first axis runs over the pair's rows
    (each row weighted by its area), squared to the point's normal, unit -> {(piece, point): [3]}"""
    acc = {}
    for i, r in enumerate(rows):
        p = P[T[r]]; e1 = p[1] - p[0]; e2 = p[2] - p[0]; d1 = row_uv[i, 1] - row_uv[i, 0]; d2 = row_uv[i, 2] - row_uv[i, 0]; tu = (e1 * d2[1] - e2 * d1[1]) * np.sign(d1[0] * d2[1] - d2[0] * d1[1])
        for pt in T[r]: k = (int(row_piece[i]), int(pt)); acc[k] = acc.get(k, 0) + tu
    out = {}
    for (pc, pt), t in acc.items():
        n = N[pt]; t = t - n * (t @ n)
        if np.linalg.norm(t) < 1e-12: ax = np.array([1.0, 0, 0]) if abs(n[0]) < 0.9 else np.array([0, 1.0, 0]); t = ax - n * (ax @ n)
        out[(pc, pt)] = t / np.linalg.norm(t)
    return out

def his_shaded(Ph, Nh, UVh, Th, pic):
    """his point normals turned by his own normal picture (the frame three.js makes from his rows, y turned) -> [points of his file, 3], zero where a point is in none of Th"""
    from hair_normal_bake import row_frames, frame
    Pu, Pv, d, ok = row_frames(Ph, UVh, Th); n = len(Ph); w = np.linalg.norm(np.cross(Ph[Th[:, 1]] - Ph[Th[:, 0]], Ph[Th[:, 2]] - Ph[Th[:, 0]]), axis=1) * ok; aPu = np.zeros((n, 3)); aPv = np.zeros((n, 3)); aD = np.zeros(n); uPu = unit(Pu); uPv = unit(Pv)
    for k in range(3):
        for c in range(3): aPu[:, c] += np.bincount(Th[:, k], uPu[:, c] * w, n); aPv[:, c] += np.bincount(Th[:, k], uPv[:, c] * w, n)
        aD += np.bincount(Th[:, k], d * w, n)
    ids = np.unique(Th); Np = unit(Nh[ids]); Tn, Bn = frame(aPu[ids], aPv[ids], np.where(aD[ids] >= 0, 1.0, -1.0), Np); S = pic.shape[0]; uv = UVh[ids]
    m = pic[np.clip((uv[:, 1] * S).astype(int), 0, S - 1), np.clip((uv[:, 0] * S).astype(int), 0, S - 1)] / 127.5 - 1; out = np.zeros((n, 3)); out[ids] = unit(Tn * m[:, 0:1] - Bn * m[:, 1:2] + Np * m[:, 2:3]); return out

def row_frame(w, p3, n3, uv3, tan3):
    """the frame the page reads the normal picture in at each texel of a row (w: the texels' weights): (T, B, N, whether y is turned)"""
    No = unit(w @ n3)
    if tan3 is not None: return unit(w @ tan3), unit(w @ np.cross(n3, tan3)), No, False
    e1 = p3[1] - p3[0]; e2 = p3[2] - p3[0]; d1 = uv3[1] - uv3[0]; d2 = uv3[2] - uv3[0]; q1 = np.cross(e2[None], No); q0 = np.cross(No, e1[None]); Tt = q1 * d1[0] + q0 * d2[0]; Bt = q1 * d1[1] + q0 * d2[1]
    s = 1 / np.sqrt(np.maximum(np.maximum((Tt * Tt).sum(1), (Bt * Bt).sum(1)), 1e-30))[:, None]; return Tt * s, Bt * s, No, True

def his_facing(place, No, tree, Hc, HSc, sig, near):
    """Brandon's facing at each place (mm) of a row whose normal there is No: (want [n,3], none [n])"""
    d0, i0 = tree.query(place); foot = place + ((Hc[i0] - place) * No).sum(1, keepdims=True) * No; dk, ik = tree.query(foot, k=min(near, len(Hc))); q = Hc[ik] - place[:, None, :]
    lat = q - (q * No[:, None, :]).sum(2, keepdims=True) * No[:, None, :]; facing = np.clip(((HSc[ik] * No[:, None, :]).sum(2) - 0.1) / 0.2, 0, 1); wt = (np.exp(-(lat * lat).sum(2) / (2 * sig * sig)) + 1e-12) * facing
    none = wt.sum(1) < 1e-9; wt[none] = 1e-12; want = unit((HSc[ik] * wt[:, :, None]).sum(1)); want[none] = No[none]; return want, none

def encode(want, Tt, Bt, No, turned, lo=0.1):
    c = np.linalg.solve(np.stack([Tt, Bt, No], 2), want[:, :, None])[:, :, 0]
    if turned: c[:, 1] *= -1
    c = unit(c); low = c[:, 2] < lo; c[low, 2] = lo; c[low, :2] = unit(c[low, :2]) * np.sqrt(1 - lo * lo); return np.clip(np.round((c + 1) * 127.5), 0, 255).astype(np.uint8), low

def decode(px, Tt, Bt, No, turned):
    m = px.astype(float) / 127.5 - 1; return unit(Tt * m[:, 0:1] + (-1 if turned else 1) * Bt * m[:, 1:2] + No * m[:, 2:3])

def stretch(P, T, UV, S):
    """least and most texels a mm of each row, and whether the row has an area"""
    p0, p1, p2 = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; e1 = p1 - p0; e2 = p2 - p0; n = np.cross(e1, e2); ok = 0.5 * np.linalg.norm(n, axis=1) > 1e-9
    x = e1 / np.maximum(np.linalg.norm(e1, axis=1), 1e-12)[:, None]; nn = n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; y = np.cross(nn, x)
    Q = np.stack([np.stack([(e1 * x).sum(1), (e2 * x).sum(1)], 1), np.stack([(e1 * y).sum(1), (e2 * y).sum(1)], 1)], 1)
    u = UV[T] * S; D = np.stack([u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]], 2); Jm = np.zeros((len(T), 2, 2)); Jm[ok] = D[ok] @ np.linalg.inv(Q[ok]); sv = np.linalg.svd(Jm, compute_uv=False)
    return sv[:, 1], sv[:, 0], ok

def groups(T, rows):
    """rows joined by a shared side -> a group number a row"""
    par = {int(r): int(r) for r in rows}
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    side = {}
    for r in rows:
        for i in range(3):
            k = tuple(sorted((int(T[r, i]), int(T[r, (i + 1) % 3]))))
            if k in side: par[find(int(r))] = find(side[k])
            else: side[k] = int(r)
    roots = sorted({find(int(r)) for r in rows}); return np.array([roots.index(find(int(r))) for r in rows])

def flatten(P, tris):
    """least squares conformal map of a group of rows (tris: [n,3] point numbers) -> {point: (x, y) mm}"""
    pts = np.unique(tris); loc = {int(p): i for i, p in enumerate(pts)}; n = len(pts)
    d = np.linalg.norm(P[pts][:, None] - P[pts][None], axis=2); a, b = np.unravel_index(d.argmax(), d.shape)
    Ar = []; Ac = []; Av = []; k = 0
    for t in tris:
        p = P[t]; e1 = p[1] - p[0]; e2 = p[2] - p[0]; x = e1 / np.linalg.norm(e1); nn = np.cross(e1, e2); nn /= np.linalg.norm(nn); y = np.cross(nn, x)
        q = np.array([[0, 0], [e1 @ x, 0], [e2 @ x, e2 @ y]]); W = [q[2] - q[1], q[0] - q[2], q[1] - q[0]]      # the row's sides opposite each corner, in its plane
        for j in range(3):
            c = loc[int(t[j])]; Ar += [k, k, k + 1, k + 1]; Ac += [c, n + c, c, n + c]; Av += [W[j][0], -W[j][1], W[j][1], W[j][0]]
        k += 2
    A = sp.csr_matrix((Av, (Ar, Ac)), shape=(k, 2 * n)); pin = [a, b, n + a, n + b]; val = np.array([0.0, d[a, b], 0.0, 0.0]); free = np.setdiff1d(np.arange(2 * n), pin)
    sol = spl.lsqr(A[:, free], -A[:, pin] @ val, atol=1e-12, btol=1e-12, iter_lim=20000)[0]; z = np.zeros(2 * n); z[pin] = val; z[free] = sol; xy = np.stack([z[:n], z[n:]], 1)
    t0 = tris[0]; q = xy[[loc[int(v)] for v in t0]]; e_ = q[1] - q[0]; f_ = q[2] - q[0]; turn = e_[0] * f_[1] - e_[1] * f_[0]
    if turn < 0: xy[:, 1] = -xy[:, 1]                                                                         # the rows keep their winding in the picture as on the head
    a3 = sum(0.5 * np.linalg.norm(np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]])) for t in tris); a2 = 0.0
    for t in tris: q = xy[[loc[int(v)] for v in t]]; e_ = q[1] - q[0]; f_ = q[2] - q[0]; a2 += 0.5 * abs(e_[0] * f_[1] - e_[1] * f_[0])
    xy = xy * np.sqrt(a3 / max(a2, 1e-12))                                                                    # the flattened group holds the area the rows hold on the head
    c = xy - xy.mean(0); w, v = np.linalg.eigh(c.T @ c); ax = v[:, 1]; R = np.array([[ax[0], ax[1]], [-ax[1], ax[0]]]); xy = c @ R.T      # the long way along x
    return {int(p): xy[i] for i, p in enumerate(pts)}

def raster(u):
    """texel middles under a triangle u [3,2] (texels): xs, ys, weights"""
    x0, y0 = np.floor(u.min(0)).astype(int); x1, y1 = np.ceil(u.max(0)).astype(int); xs, ys = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); xs = xs.ravel(); ys = ys.ravel()
    A = np.array([[u[1, 0] - u[0, 0], u[2, 0] - u[0, 0]], [u[1, 1] - u[0, 1], u[2, 1] - u[0, 1]]])
    if abs(np.linalg.det(A)) < 1e-12: return xs[:0], ys[:0], np.zeros((0, 3))
    w1, w2 = np.linalg.solve(A, np.stack([xs + 0.5 - u[0, 0], ys + 0.5 - u[0, 1]])); w0 = 1 - w1 - w2; ins = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9)
    return xs[ins], ys[ins], np.stack([w0, w1, w2], 1)[ins]

def image(J, B, idx):
    bv = J['bufferViews'][J['images'][idx]['bufferView']]; o = bv.get('byteOffset', 0); return Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).convert('RGB')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--bakeLeanCap', type=float, default=0, help='B1987 (1): a baked texel leans no more than this many degrees off its row (0, 0, 1 of the row\'s frame); a texel that would lean more keeps its direction and is set at the cap. 0: the old rule (lifted to 0.1 over the row, 84.3 degrees)'); ap.add_argument('--head', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--his'); ap.add_argument('--frames'); ap.add_argument('--key')
    ap.add_argument('--box'); ap.add_argument('--rows', help='row numbers r,r,.. taken as they are (then --box, --times, --ratio are not used)'); ap.add_argument('--colour', default='his', choices=['his', 'own'], help='his: his nearest points; own: the picture as it is, read at the same place of the row'); ap.add_argument('--vacated', action='store_true', help='normal picture: the texels the rows leave (under no other row) take the nearest texel that stays, so the rows beside them no longer read the old values at their borders'); ap.add_argument('--keepShapes', action='store_true', help='the trial keeps the shapes (each split point takes its first point\'s)'); ap.add_argument('--times', type=float, default=4.0); ap.add_argument('--texelsAMm', type=float, default=1.5); ap.add_argument('--margin', type=int, default=4); ap.add_argument('--pieces', type=int, default=12); ap.add_argument('--ratio', type=float, default=0.0, help='rows of the box whose most texels a mm are this many times their least are taken too (0 = not)'); ap.add_argument('--soft', type=float, default=0.0, help='texels: each piece is smoothed by a bell of this width after it is filled (0 = not)')
    ap.add_argument('--out'); ap.add_argument('--patch'); ap.add_argument('--json')
    ap.add_argument('--mixed', default='any', help='corner: in a row of hair and skin points each texel reads his hair where the hair points weigh half or more, else his skin'); ap.add_argument('--hairNotSkin', action='store_true', help='with --kinds: his hair points whose own colour is skin colour (lum over 105 and red over 150) are left out of his hair'); ap.add_argument('--bake', action='store_true', help='the normal texels at the new places take his facing there (else flat)'); ap.add_argument('--hisNormal'); ap.add_argument('--bakeSigma', type=float, default=0.5); ap.add_argument('--bakeNear', type=int, default=16); ap.add_argument('--fair', type=float, default=0.0, help='with --kinds: the all-skin rows read only his skin points whose own colour (mean of r, g, b) is over this (0 = any skin point)'); ap.add_argument('--kinds', help='npz with `kind` a triangle of his file: all-hair rows read his hair only, all-skin rows his skin only')
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); at = pr['attributes']; M = g.read_mesh(J, B, a.mesh); P = M['P'].astype(float) * 1000; T = M['T']; UV = M['UV'].astype(float)
    mat = J['materials'][pr['material']]; tex = lambda t: J['textures'][t['index']]['source']; ci = tex(mat['pbrMetallicRoughness']['baseColorTexture']); col = np.asarray(image(J, B, ci)).copy(); S = col.shape[0]
    least, most, ok = stretch(P, T, UV, S); med = float(np.median(least[ok])); b = [float(v) for v in (a.box or '-1e9,-1e9,-1e9,1e9,1e9,1e9').split(',')]; mid = P[T].mean(1); inb = (mid >= b[:3]).all(1) & (mid <= b[3:]).all(1)
    rows = np.array([int(v) for v in a.rows.split(',')]) if a.rows else np.where(ok & inb & ((least < med / a.times) | ((a.ratio > 0) & (most >= a.ratio * np.maximum(least, 1e-9)))))[0]; 
    grp = groups(T, rows); flat = [flatten(P, T[rows[grp == k]]) for k in range(grp.max() + 1)]
    # the room: texels under no other row, --margin off any
    cov = Image.new('L', (S, S), 0); d = ImageDraw.Draw(cov); isl = np.zeros(len(T), bool); isl[rows] = True
    for r in np.where(~isl)[0]: d.polygon([tuple(v) for v in UV[T[r]] * S], fill=255, outline=255)
    room = ~nd.binary_dilation(np.asarray(cov) > 0, iterations=a.margin); room[:a.margin] = False; room[-a.margin:] = False; room[:, :a.margin] = False; room[:, -a.margin:] = False
    def pack(q, npieces):
        """pieces of every group at q texels a mm into the room: [(group, rows of the group (local), x0, y0, turned, min xy)] or None"""
        used = ~room.copy(); placed = []
        for k, f in enumerate(flat):
            gr = rows[grp == k]; cx = np.array([np.mean([f[int(p)][0] for p in T[r]]) for r in gr]); length = cx.max() - cx.min() + 1e-9; n = max(1, int(round(npieces * length / max(max(np.ptp([v[0] for v in ff.values()]) for ff in flat), 1e-9))))
            cut = np.minimum(((cx - cx.min()) / length * n).astype(int), n - 1)
            for c in range(n):
                rr = gr[cut == c]
                if not len(rr): continue
                xy = np.array([f[int(p)] for r in rr for p in T[r]]) * q; lo = xy.min(0); w, h = np.ceil(xy.max(0) - lo).astype(int) + 2 * a.margin + 1; done = False
                for turned in (False, True):
                    ww, hh = (h, w) if turned else (w, h)
                    if ww >= S or hh >= S: continue
                    I = np.zeros((S + 1, S + 1), np.int64); I[1:, 1:] = used.cumsum(0).cumsum(1); tot = I[hh:, ww:] - I[:-hh, ww:] - I[hh:, :-ww] + I[:-hh, :-ww]; ys, xs = np.where(tot == 0)
                    if len(ys): y0, x0 = int(ys[0]), int(xs[0]); used[y0:y0 + hh, x0:x0 + ww] = True; placed.append((k, rr, x0, y0, turned, lo, (int(ww), int(hh)))); done = True; break
                if not done: return None
        return placed
    placed = None
    for f_ in (1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3):
        for npieces in range(1, a.pieces + 1):
            placed = pack(a.texelsAMm * f_, npieces)
            if placed: q = a.texelsAMm * f_; break
        if placed: break
    if not placed: raise SystemExit('no room found for the rows at 0.3 of --texelsAMm')
    # the new unwrapping, a corner a row
    row_uv = np.zeros((len(rows), 3, 2)); row_piece = np.zeros(len(rows), np.int32); where = {int(r): i for i, r in enumerate(rows)}
    for pi, (k, rr, x0, y0, turned, lo, wh) in enumerate(placed):
        for r in rr:
            xy = np.array([flat[k][int(p)] for p in T[r]]) * q - lo + a.margin + 0.5
            if turned: xy = np.stack([wh[0] - xy[:, 1], xy[:, 0]], 1)                                         # a quarter turn that keeps the winding
            row_uv[where[int(r)]] = (xy + [x0, y0]) / S; row_piece[where[int(r)]] = pi
    # Brandon's colours at the texels' places
    own = a.colour == 'own'
    if not own:
      F = json.load(open(a.frames))[a.key]; Ph = np.load(a.his + '/P.npy'); UVh = np.load(a.his + '/UV.npy'); H = (Ph * F['s'] + np.array(F['t'])) * 1000
      lo3 = P[T[rows]].reshape(-1, 3).min(0) - 15; hi3 = P[T[rows]].reshape(-1, 3).max(0) + 15; near = np.where(((H >= lo3) & (H <= hi3)).all(1))[0]; tree = cKDTree(H[near])
      hp = np.asarray(Image.open(a.his + '/image0.jpg').convert('RGB')).astype(float); Sh = hp.shape[0]
      Nv = unit(M['N'].astype(float)); part = M['part'].ravel(); inNear = np.zeros(len(H), bool); inNear[near] = True; trees = {'any': (tree, near)}; Ih = None
      if a.kinds or a.bake: Ih = np.load(a.his + '/I.npy').astype(np.int64)
      if a.kinds:
          Kt = np.load(a.kinds)['kind']; hairPt = np.zeros(len(H), bool); hairPt[Ih[Kt == 2].ravel()] = True; skinPt = np.zeros(len(H), bool); skinPt[Ih[Kt == 1].ravel()] = True
          if a.hairNotSkin:                                                                                     # his hair's points whose own colour is skin by the reader mo2's rule (lum over 105 and red over 150) are left out: his hair's front blends into his skin there
              cn = hp[np.clip((UVh[near][:, 1] * Sh).astype(int), 0, Sh - 1), np.clip((UVh[near][:, 0] * Sh).astype(int), 0, Sh - 1)]; pale = np.zeros(len(H), bool); pale[near] = ((cn @ np.array([0.2126, 0.7152, 0.0722])) > 105) & (cn[:, 0] > 150)
              leftOut = [int((hairPt & pale).sum()), int((hairPt & inNear).sum())]; hairPt &= ~pale
          if a.fair > 0: uvn = UVh[near]; fairPt = np.zeros(len(H), bool); fairPt[near] = hp[np.clip((uvn[:, 1] * Sh).astype(int), 0, Sh - 1), np.clip((uvn[:, 0] * Sh).astype(int), 0, Sh - 1)].mean(1) > a.fair; skinPt &= fairPt
          for nm, m_ in (('hair', hairPt), ('skin', skinPt)): nn = np.where(inNear & m_)[0]; trees[nm] = (cKDTree(H[nn]), nn)
      if a.bake:
          Th = Ih[inNear[Ih].any(1)]; HS = his_shaded(Ph.astype(float), np.load(a.his + '/N.npy').astype(float), UVh.astype(float), Th, np.asarray(Image.open(a.hisNormal).convert('RGB')).astype(float)) @ np.array(F.get('R', np.eye(3))).T
          tanpair = split_tangents(P, Nv, T, rows, row_uv, row_piece) if 'TANGENT' in at else None; bakepx = np.zeros((S, S, 3), np.uint8); bakepx[:] = (128, 128, 255); bstat = {'none': 0, 'low': 0, 'n': 0, 'err': []}
      cls_of = lambda r: 'any' if not a.kinds else ('hair' if (part[T[r]] == 6).all() else ('skin' if (part[T[r]] == 0).all() else 'any')); clsCount = {'hair': 0, 'skin': 0, 'any': 0}; mixedTexels = {'hair': 0, 'skin': 0}
    colf = col.astype(float)
    filled = np.zeros((S, S), bool); new = col.astype(float).copy(); dist_all = []; held = np.zeros((S, S), np.int32) - 1
    for i, r in enumerate(rows):
        xs, ys, w = raster(row_uv[i] * S)
        if not len(xs): continue
        if own:                                                                                               # the picture as it is, read at the same place of the row (linear between its four texels)
            o = w @ (UV[T[r]] * S) - 0.5; ox = np.clip(np.floor(o[:, 0]).astype(int), 0, S - 2); oy = np.clip(np.floor(o[:, 1]).astype(int), 0, S - 2); fx = np.clip(o[:, 0] - ox, 0, 1)[:, None]; fy = np.clip(o[:, 1] - oy, 0, 1)[:, None]
            new[ys, xs] = (colf[oy, ox] * (1 - fx) + colf[oy, ox + 1] * fx) * (1 - fy) + (colf[oy + 1, ox] * (1 - fx) + colf[oy + 1, ox + 1] * fx) * fy; filled[ys, xs] = True; held[ys, xs] = i; dist_all.append(np.zeros(len(xs))); continue
        clsCount[cls_of(r)] += 1; place = w @ P[T[r]]; filled[ys, xs] = True; held[ys, xs] = i; dd0 = np.zeros(len(xs))
        if a.bake: Tt, Bt, No, turned = row_frame(w, P[T[r]], Nv[T[r]], row_uv[i], None if tanpair is None else np.array([tanpair[(int(row_piece[i]), int(p_))] for p_ in T[r]]))
        if cls_of(r) == 'any' and a.kinds and a.mixed == 'corner':                                              # a row of hair and skin points: each texel reads his hair if the row's hair points weigh half or more there, else his skin
            hw = w @ (part[T[r]] == 6).astype(float); sets = [('hair', hw >= 0.5), ('skin', hw < 0.5)]; mixedTexels['hair'] += int((hw >= 0.5).sum()); mixedTexels['skin'] += int((hw < 0.5).sum())
        else: sets = [(cls_of(r), np.ones(len(xs), bool))]
        for cl, mk in sets:
            if not mk.any(): continue
            tree_, near_ = trees[cl]; dd, ii = tree_.query(place[mk], k=4); wt = 1 / (dd + 0.1); uh = UVh[near_[ii]]; c = hp[np.clip((uh[..., 1] * Sh).astype(int), 0, Sh - 1), np.clip((uh[..., 0] * Sh).astype(int), 0, Sh - 1)]
            new[ys[mk], xs[mk]] = (c * wt[..., None]).sum(1) / wt.sum(1)[:, None]; dd0[mk] = dd[:, 0]
            if a.bake:
                want, none = his_facing(place[mk], No[mk], tree_, H[near_], HS[near_], a.bakeSigma / q, a.bakeNear); px, low = encode(want, Tt[mk], Bt[mk], No[mk], turned, lo=(float(np.cos(np.radians(a.bakeLeanCap))) if a.bakeLeanCap > 0 else 0.1)); bakepx[ys[mk], xs[mk]] = px
                bstat['none'] += int(none.sum()); bstat['low'] += int(low.sum()); bstat['n'] += int(mk.sum()); bstat['err'].append(np.degrees(np.arccos(np.clip((decode(px, Tt[mk], Bt[mk], No[mk], turned) * want).sum(1), -1, 1))))
        dist_all.append(dd0)
    edge = np.zeros((S, S), bool)
    for (k, rr, x0, y0, turned, lo, wh) in placed:
        sub = filled[y0:y0 + wh[1], x0:x0 + wh[0]]
        if not sub.any(): continue
        _, (iy, ix) = nd.distance_transform_edt(~sub, return_indices=True); blk = new[y0:y0 + wh[1], x0:x0 + wh[0]]; blk[:] = blk[iy, ix]; edge[y0:y0 + wh[1], x0:x0 + wh[0]] = ~sub
        if a.bake and not own: bb = bakepx[y0:y0 + wh[1], x0:x0 + wh[0]]; bb[:] = bb[iy, ix]
        if a.soft > 0: blk[:] = nd.gaussian_filter(blk, (a.soft, a.soft, 0), mode='nearest')
    new8 = np.clip(np.round(new), 0, 255).astype(np.uint8); ch = filled | edge
    # how the rows stand after
    P2 = P; l2, m2, ok2 = stretch(P2[T[rows]].reshape(-1, 3), np.arange(len(rows) * 3).reshape(-1, 3), row_uv.reshape(-1, 2), S)
    use = {}                                                                                                    # (piece, point) pairs and whether the point is used elsewhere
    for i, r in enumerate(rows):
        for p in T[r]: use.setdefault((int(row_piece[i]), int(p)), 0)
    cnt_isl = {}; 
    for i, r in enumerate(rows):
        for p in T[r]: cnt_isl.setdefault(int(p), set()).add(int(row_piece[i]))
    outside = set(np.unique(T[~isl]).tolist()); more = sum(1 for (pc, p) in use if p in outside) + sum(len(s) - 1 for p, s in cnt_isl.items() if p not in outside)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_island.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'picture': S, 'box': a.box, 'times': a.times,
           'leastTexelsAMm_middleOfAllRows': round(med, 3), 'rows': int(len(rows)), 'rowsAreaMm2': round(float(0.5 * np.linalg.norm(np.cross(P[T[rows, 1]] - P[T[rows, 0]], P[T[rows, 2]] - P[T[rows, 0]]), axis=1).sum()), 1), 'groups': int(grp.max() + 1),
           'pieces': len(placed), 'piecesAt': [[int(x0), int(y0), wh[0], wh[1], bool(turned)] for (k, rr, x0, y0, turned, lo, wh) in placed], 'texelsAMmAsked': a.texelsAMm, 'ratioAsked': a.ratio, 'softTexels': a.soft, 'timesAsked': a.times, 'texelsAMmLaid': round(q, 3), 'marginTexels': a.margin,
           'rowsLeastTexelsAMm_before_middle_least': [round(float(np.median(least[rows])), 3), round(float(least[rows].min()), 3)], 'rowsLeastTexelsAMm_after_middle_least': [round(float(np.median(l2)), 3), round(float(l2.min()), 3)],
           'rowsMostTexelsAMm_after_middle_most': [round(float(np.median(m2)), 3), round(float(m2.max()), 3)], 'texelsUnderTheRowsBefore': None, 'texelsUnderTheRowsAfter': int(filled.sum()), 'texelsOfTheEdgesFilled': int(edge.sum()),
           'mmToHisNearestPoint_middle_p95': [round(float(np.median(np.concatenate(dist_all))), 2), round(float(np.percentile(np.concatenate(dist_all), 95)), 2)], 'points': int(len(P)), 'pointsMore': int(more), 'trianglesMore': 0}
    old = np.zeros((S, S), bool)
    for r in rows:
        xs, ys, w = raster(UV[T[r]] * S); old[np.clip(ys, 0, S - 1), np.clip(xs, 0, S - 1)] = True
    out['texelsUnderTheRowsBefore'] = int(old.sum())
    if getattr(a, 'hairNotSkin', False) and a.kinds and not own: out['hisHairPointsLeftOutAsSkinColour_of'] = leftOut
    nrm = None; nch = None
    if 'normalTexture' in mat:
        ni = tex(mat['normalTexture']); nrm0 = np.asarray(image(J, B, ni)).copy()
        if nrm0.shape[0] == S:
            nrm = nrm0.copy(); nrm[ch] = (128, 128, 255); nch = ch.copy(); out['normalTexelsLaidFlat'] = int(ch.sum())
            if a.bake and not own:
                nrm[ch] = bakepx[ch]; st = lambda x: [round(float(x.mean()), 2), round(float(np.percentile(x, 50)), 2), round(float(np.percentile(x, 95)), 2)]; out['normalTexelsLaidFlat'] = 0
                out['bake'] = {'leanCapDeg': a.bakeLeanCap, 'texelsSetAtTheCap': bstat['low'], 'texels': bstat['n'], 'sigmaTexels': a.bakeSigma, 'near': a.bakeNear, 'frame': 'the split points\' tangents made anew, y not turned' if tanpair is not None else 'three.js\' frame of each row from the new unwrapping, y turned',
                               'texelsWhereNoneOfHisPointsFacesTheRow_laidFlat': bstat['none'], 'liftedTo0.1': bstat['low'], 'bakedAgainstHis_deg_mean_mid_p95': st(np.concatenate(bstat['err'])), 'rowsReadingHis': clsCount, 'fairOver': a.fair, 'mixedRows': a.mixed, 'mixedRowsTexelsReadingHis': mixedTexels}
                # the rule's check on the box's hair rows that are not moved
                tan0 = g.acc(J, B, at['TANGENT'])[:, :3].astype(float) if 'TANGENT' in at else None; chk = np.where(ok & inb & ~isl & (part[T] == 6).all(1))[0][:400]; e = {'asThePageDecodes': [], 'yTheOtherWay': [], 'aFlatPicture': []}
                for r in chk:
                    xs, ys, w = raster(UV[T[r]] * S)
                    if not len(xs): continue
                    kk = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S); xs, ys, w = xs[kk], ys[kk], w[kk]
                    if not len(xs): continue
                    Tt, Bt, No, turned = row_frame(w, P[T[r]], Nv[T[r]], UV[T[r]], None if tan0 is None else tan0[T[r]]); tree_, near_ = trees[cls_of(r)]; want, none = his_facing(w @ P[T[r]], No, tree_, H[near_], HS[near_], a.bakeSigma / max(float(least[r]), 0.2), a.bakeNear)
                    ang = lambda u: np.degrees(np.arccos(np.clip((u * want).sum(1), -1, 1))); e['asThePageDecodes'].append(ang(decode(nrm0[ys, xs], Tt, Bt, No, turned))); e['yTheOtherWay'].append(ang(decode(nrm0[ys, xs], Tt, Bt, No, not turned))); e['aFlatPicture'].append(ang(No))
                out['bakeRuleCheck'] = {'rows': int(len(chk)), 'texels': int(sum(len(x) for x in e['aFlatPicture'])), **{k_: st(np.concatenate(v_)) for k_, v_ in e.items()}}
            if a.vacated:
                flatnow = (nrm0 == np.array([128, 128, 255])).all(2); vac = (old | (nd.binary_dilation(old, iterations=2, structure=np.ones((3, 3), bool)) & flatnow)) & ~ch   # the rows' own texels and the flat ones within 2 texels of them
                _, (iy, ix) = nd.distance_transform_edt(vac | flatnow, return_indices=True); nrm[vac] = nrm[iy[vac], ix[vac]]; nch |= vac; out['normalTexelsVacatedFilled'] = int(vac.sum())
                out['normalTexelsVacatedChanged'] = int((nrm[vac] != nrm0[vac]).any(1).sum())
        else: out['normalPictureOfAnotherSize_leftAsItWas'] = int(nrm0.shape[0])
    if a.patch:
        extra = {}
        if nrm is not None: ny, nx = np.where(nch); extra = dict(normal_row=ny.astype(np.int32), normal_col=nx.astype(np.int32), normal_rgb=nrm[nch], normal_was=nrm0[nch])
        cy, cx = np.where(ch); np.savez_compressed(a.patch, rows=rows.astype(np.int32), row_points=T[rows].astype(np.int32), row_places=P[T[rows]].astype(np.float32), row_uv=row_uv.astype(np.float32), row_piece=row_piece,
                                                    colour_row=cy.astype(np.int32), colour_col=cx.astype(np.int32), colour_rgb=new8[ch], colour_was=col[ch], picture=np.int32(S), margin=np.int32(a.margin), **extra)
        out['patch'] = os.path.basename(a.patch)
    if a.out:
        # points: every (piece, point) pair gets a point of its own at the end; the rows of the pieces point to them
        pair = {kp: len(P) + i for i, kp in enumerate(sorted(use))}; src = np.array([kp[1] for kp in sorted(use)], np.int64); T2 = T.copy()
        for i, r in enumerate(rows): T2[r] = [pair[(int(row_piece[i]), int(p))] for p in T[r]]
        UV2 = np.concatenate([UV, np.zeros((len(src), 2))])
        for i, r in enumerate(rows): UV2[T2[r]] = row_uv[i]
        B2 = bytearray(B) + b'\x00' * ((-len(B)) % 4)
        def add_view(raw, target=None):
            v = {'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(raw)}
            if target: v['target'] = target
            B2.extend(raw + b'\x00' * ((-len(raw)) % 4)); J['bufferViews'].append(v); return len(J['bufferViews']) - 1
        for name, ai in list(at.items()):
            A = J['accessors'][ai]; arr = g.acc(J, B, ai); arr2 = np.concatenate([arr, arr[src]]) if name != 'TEXCOORD_0' else UV2.astype(arr.dtype)
            A2 = {'bufferView': add_view(np.ascontiguousarray(arr2).tobytes(), 34962), 'componentType': A['componentType'], 'count': int(len(arr2)), 'type': A['type']}
            if A.get('normalized'): A2['normalized'] = True
            if name == 'POSITION': A2['min'] = arr2.min(0).tolist(); A2['max'] = arr2.max(0).tolist()
            J['accessors'].append(A2); at[name] = len(J['accessors']) - 1
        idx = T2.reshape(-1).astype('<u4'); J['accessors'].append({'bufferView': add_view(idx.tobytes(), 34963), 'componentType': 5125, 'count': int(len(idx)), 'type': 'SCALAR'}); pr['indices'] = len(J['accessors']) - 1
        if a.keepShapes and pr.get('targets'):
            for tg in pr['targets']:
                for name, ai in list(tg.items()):
                    A = J['accessors'][ai]; arr = g.acc(J, B, ai); arr2 = np.concatenate([arr, arr[src]]); A2 = {'bufferView': add_view(np.ascontiguousarray(arr2).tobytes()), 'componentType': A['componentType'], 'count': int(len(arr2)), 'type': A['type']}
                    if name == 'POSITION': A2['min'] = arr2.min(0).tolist(); A2['max'] = arr2.max(0).tolist()
                    J['accessors'].append(A2); tg[name] = len(J['accessors']) - 1
            out['trialShapesKept'] = len(pr['targets'])
        else: pr.pop('targets', None); J['meshes'][mi].get('extras', {}).pop('targetNames', None); J['meshes'][mi].pop('weights', None)
        def put_image(ii, arr, like):
            bio = io.BytesIO(); Image.fromarray(arr).save(bio, 'PNG'); J['images'][ii] = {'name': J['images'][ii].get('name'), 'mimeType': 'image/png', 'bufferView': add_view(bio.getvalue())}; return len(bio.getvalue())
        out['trialColourPngBytes'] = put_image(ci, new8, None)
        if nrm is not None: put_image(ni, nrm, None)
        mr = mat['pbrMetallicRoughness'].get('metallicRoughnessTexture')
        if mr and mr.get('texCoord', 0) == 0:
            ri = tex(mr); rp = np.asarray(image(J, B, ri)).copy(); k = rp.shape[0] / S
            if rp.shape[0] > 8:
                oy, ox = np.where(old); mean = rp[np.clip((oy * k).astype(int), 0, rp.shape[0] - 1), np.clip((ox * k).astype(int), 0, rp.shape[0] - 1)].mean(0); cy, cx = np.where(ch)
                rp[np.clip((cy * k).astype(int), 0, rp.shape[0] - 1), np.clip((cx * k).astype(int), 0, rp.shape[0] - 1)] = np.round(mean).astype(np.uint8); put_image(ri, rp, None); out['roughnessPictureMeanLaid'] = [round(float(v), 1) for v in mean]
        g.save(a.out, J, B2); out['trial'] = os.path.basename(a.out); out['trialSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['trialBytes'] = os.path.getsize(a.out); out['trialPoints'] = int(len(P) + len(src)); out['trialNote'] = 'a bench copy: the head mesh carries no shapes unless trialShapesKept is here; every (piece, point) pair has its own point; the old pictures\' bytes are still in it unused'
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
