"""unwrap.py: an unwrapping with few seams for a head, and its own layout in the picture.

The skin's outside is given to xatlas as one sheet laid round the head (one seam down the back, under the hair); xatlas
keeps a sheet where it lies flat without folding and cuts it only where it folds (ears, nostrils, linings). The pieces
are then laid out here, not by xatlas: each piece is sized by how much it matters (`imp`, a share for each point: the
face 1, skin under the hair or a lining less), the largest piece of a mesh marked `main` is stretched along its two
axes so that its parts that matter take most of its box (a stretch along an axis keeps every triangle the right way
round and none over another), and all pieces are packed into the square by their own outlines.
"""
import numpy as np, xatlas
from PIL import Image, ImageDraw
from scipy.signal import fftconvolve
from scipy.ndimage import binary_dilation

def round_the_head(X, T, centre):
    """u the angle round the upright axis (0 at the front), v the height angle; points on the back seam doubled."""
    d = X - centre; r = np.linalg.norm(d, axis=1) + 1e-9
    u = np.arctan2(d[:, 0], d[:, 2]); v = np.arcsin(np.clip(d[:, 1] / r, -1, 1))
    V = list(range(len(X))); U = list(u); extra = {}
    T2 = T.copy()
    for i, t in enumerate(T):
        uu = u[t]
        if uu.max() - uu.min() > np.pi:                       # crosses the seam at the back: its points on the minus side go round
            for k in range(3):
                if uu[k] < 0:
                    key = int(t[k])
                    if key not in extra: extra[key] = len(V); V.append(key); U.append(u[key] + 2 * np.pi)
                    T2[i, k] = extra[key]
    V = np.array(V); U = np.array(U)
    return V, T2, np.c_[U / (2 * np.pi), v[V] / (2 * np.pi)]

def pieces(F, n):
    """which joined piece each point of an unwrapped mesh is in"""
    par = np.arange(n)
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for a, b, c in F:
        ra, rb, rc = find(a), find(b), find(c)
        if ra != rb: par[rb] = ra
        if find(c) != ra: par[find(c)] = ra
    root = np.array([find(i) for i in range(n)]); _, lab = np.unique(root, return_inverse=True)
    return lab

def unwrap(meshes, centre, res, grid=512, main_tall=0.72, most_stretch=1.9):
    """meshes: [dict(X, T, imp (a share for each point), main (bool) | uv (its own unwrapping), most)] welded; returns [(row of the welded point for each
    new point, triangles, uv with v down the picture)], facts. The main piece is made `main_tall` as tall as it is wide
    (no more than `most_stretch` times off its true shape) so that it and the rest fill the square."""
    co = xatlas.ChartOptions(); co.use_input_mesh_uvs = True; co.max_cost = 30.0; co.normal_deviation_weight = 0.5; co.max_iterations = 2
    at = xatlas.Atlas(); Vs = []; mine = [m for m in meshes if 'uv' not in m]
    for m in mine:
        V, T2, uv = round_the_head(m['X'], m['T'], centre); Vs.append(V)
        at.add_mesh(m['X'][V].astype(np.float32), T2.astype(np.uint32), None, uv.astype(np.float32))
    po = xatlas.PackOptions(); po.padding = 2; po.bilinear = True; po.resolution = res
    at.generate(co, po)
    main_facts = None
    out = [None] * len(meshes); ch = []                        # ch: every piece: dict(mesh, rows, uv (local px), F (local rows))
    px2 = 0.0; mm2 = 0.0
    for i, m in enumerate(meshes):
        if 'uv' in m: continue
        k_ = [id(x) for x in mine].index(id(m)); V = Vs[k_]
        vm, F, uvn = at[k_]; F = F.astype(np.int64); uv = uvn.astype(np.float64) * np.array([at.width, at.height])
        d1_ = uv[F[:, 1]] - uv[F[:, 0]]; d2_ = uv[F[:, 2]] - uv[F[:, 0]]; px2 += float(0.5 * np.abs(d1_[:, 0] * d2_[:, 1] - d1_[:, 1] * d2_[:, 0]).sum())
        w = V[vm]; X = m['X'][w]; imp = np.asarray(m['imp'], float)[w]
        lab = pieces(F, len(vm)); tl = lab[F[:, 0]]
        a3 = 0.5 * np.linalg.norm(np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]), axis=1); ti = imp[F].mean(1)
        area = np.bincount(tl, weights=a3); biggest = int(np.argmax(area))
        out[i] = [w, F, np.zeros((len(vm), 2))]; mm2 += float(a3.sum())
        for c in range(lab.max() + 1):
            rows = np.nonzero(lab == c)[0]; ft = tl == c; q = uv[rows].copy()
            if m.get('main') and c == biggest:
                loc = np.full(len(vm), -1); loc[rows] = np.arange(len(rows)); Fc = loc[F[ft]]
                for ax in (0, 1):
                    q[:, ax] = np.interp(q[:, ax], *axis_map(q[Fc][:, :, ax].mean(1), np.sqrt(ti[ft]), a3[ft]))
                e = q.max(0) - q.min(0); k = float(np.clip(main_tall * e[0] / e[1], 1.0 / most_stretch, most_stretch))
                q[:, 1] *= k; main_facts = dict(wideOverTallBefore=round(float(e[0] / e[1]), 3), tallStretchedBy=round(k, 3), points=int(len(rows)), triangles=int(ft.sum()))
                s = 1.0
            else:
                s = float(np.sqrt((ti[ft] * a3[ft]).sum() / max(a3[ft].sum(), 1e-12)))
            q = (q - q.min(0)) * s
            loc = np.full(len(vm), -1); loc[rows] = np.arange(len(rows))
            ch.append(dict(mesh=i, rows=rows, q=q, F=loc[F[ft]], main=bool(m.get('main') and c == biggest)))
    # a mesh that brings its own unwrapping (`uv`, one piece, v down): laid in as it is, not turned, at the others' texels a mm
    # times the root of its share, and no wider than `most` of the main piece's width
    for i, m in enumerate(meshes):
        if 'uv' not in m: continue
        X = m['X']; F = np.asarray(m['T'], np.int64); uv = np.asarray(m['uv'], float)
        a3 = 0.5 * np.linalg.norm(np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]), axis=1).sum()
        d1_ = uv[F[:, 1]] - uv[F[:, 0]]; d2_ = uv[F[:, 2]] - uv[F[:, 0]]; au = 0.5 * np.abs(d1_[:, 0] * d2_[:, 1] - d1_[:, 1] * d2_[:, 0]).sum()
        K = float(np.sqrt(px2 / mm2) * np.sqrt(a3 / au) * np.sqrt(np.mean(m['imp'])))
        out[i] = [np.arange(len(X)), F, np.zeros((len(X), 2))]
        ch.append(dict(mesh=i, rows=np.arange(len(X)), q=(uv - uv.min(0)) * K, F=F, main=False, given=True, most=float(m.get('most', 0.5))))
    # no long thin piece sets the scale of all: a piece longer than half the main piece's width (or, with no main piece,
    # than the side of a square of all the pieces' boxes) is made smaller to that
    mains = [c for c in ch if c['main']]
    ref = 0.5 * max(c['q'][:, 0].max() for c in mains) if mains else float(np.sqrt(sum(np.prod(c['q'].max(0) + 1.0) for c in ch)))
    shrunk = 0
    for c in ch:
        e = float(c['q'].max()); r_ = ref * c['most'] / 0.5 if c.get('given') and mains else ref
        if not c['main'] and e > r_: c['q'] *= r_ / e; shrunk += 1
    # packing by outlines on a grid, largest first; the scale found by halving
    def try_pack(g, N):
        occ = np.zeros((N, N), np.float32); place = []
        order = sorted(range(len(ch)), key=lambda k: -np.prod(ch[k]['q'].max(0) + 1e-9))
        for k in order:
            best = None
            for rot in ((0,) if ch[k].get('given') else (0, 1)):
                q = ch[k]['q'] * g
                if rot: q = np.c_[q[:, 1].max() - q[:, 1], q[:, 0]]
                w_, h_ = int(np.ceil(q[:, 0].max())) + 3, int(np.ceil(q[:, 1].max())) + 3
                if w_ > N or h_ > N: continue
                im = Image.new('L', (w_, h_), 0); dr = ImageDraw.Draw(im)
                for t in ch[k]['F']:
                    dr.polygon([(float(q[v, 0]) + 1, float(q[v, 1]) + 1) for v in t], fill=1, outline=1)
                mk = binary_dilation(np.asarray(im) > 0, iterations=1)
                if w_ * h_ <= 144:                                  # a small piece: its box, by sums
                    ii = np.zeros((N + 1, N + 1), np.float32); ii[1:, 1:] = occ.cumsum(0).cumsum(1)
                    ov = ii[h_:, w_:] - ii[:-h_, w_:] - ii[h_:, :-w_] + ii[:-h_, :-w_]; mk = np.ones_like(mk)
                else:
                    ov = fftconvolve(occ, mk[::-1, ::-1].astype(np.float32), mode='valid')
                free = ov < 0.5
                if not free.any(): continue
                y, x = np.unravel_index(np.argmax(free), free.shape)
                if best is None or y + h_ < best[0]: best = (y + h_, y, x, rot, mk, q)
            if best is None: return None
            _, y, x, rot, mk, q = best
            occ[y:y + mk.shape[0], x:x + mk.shape[1]] = np.maximum(occ[y:y + mk.shape[0], x:x + mk.shape[1]], binary_dilation(mk, iterations=1))
            place.append((k, q + np.array([x + 1.0, y + 1.0])))
        return place, float((occ > 0).mean())
    ext = max(float(c['q'].max()) for c in ch); lo_, hi_ = 0.0, 256.0 / ext
    N = 256
    for _ in range(9):
        mid = 0.5 * (lo_ + hi_)
        if try_pack(mid, N) is None: hi_ = mid
        else: lo_ = mid
    g = lo_ * (grid / N) * 0.985; res_ = try_pack(g, grid)
    while res_ is None: g *= 0.97; res_ = try_pack(g, grid)
    place, fill = res_; given = []
    for k, q in place:
        out[ch[k]['mesh']][2][ch[k]['rows']] = q / grid
        if ch[k].get('given'):                                  # where its own unit square lies in this picture (for its pictures to be laid in)
            m = meshes[ch[k]['mesh']]; uv = np.asarray(m['uv'], float); i0 = int(np.argmin(uv[:, 0])); i1 = int(np.argmax(uv[:, 0]))
            sc = float((q[i1, 0] - q[i0, 0]) / (uv[i1, 0] - uv[i0, 0]) / grid); off = q[i0] / grid - uv[i0] * sc
            given.append(dict(mesh=ch[k]['mesh'], squareSide=round(sc, 6), squareCorner=[round(float(v), 6) for v in off]))
    return [tuple(o) for o in out], dict(pieces=len(ch), filledShare=round(fill, 3), mainPiece=main_facts, longPiecesMadeSmaller=shrunk, given=given)

def axis_map(mid, w, a3, bins=48, lo=0.3):
    """old places and new places along one axis of the main piece (for np.interp)"""
    a, b = mid.min(), mid.max()
    k = np.clip(((mid - a) / max(b - a, 1e-9) * bins).astype(int), 0, bins - 1)
    s = np.bincount(k, weights=w * a3, minlength=bins); m = np.bincount(k, weights=a3, minlength=bins)
    ok = m > 0; rho = np.interp(np.arange(bins), np.nonzero(ok)[0], s[ok] / m[ok])
    rho = np.convolve(np.r_[[rho[0]] * 2, rho, [rho[-1]] * 2], np.array([1, 2, 3, 2, 1]) / 9.0, 'valid')
    rho = np.clip(rho / rho.max(), lo, 1.0)
    edges = np.linspace(a, b, bins + 1); cum = np.r_[0, np.cumsum(rho)] * (b - a) / bins
    return edges, cum
