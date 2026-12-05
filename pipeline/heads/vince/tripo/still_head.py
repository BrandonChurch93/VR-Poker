"""Brandon's own head of Vince (a Tripo file, lead's B971), as it is in the file: cut at the roll collar's upper
edge, thinned to the game's two tiers, a fresh unwrapping with his colour drawn onto it, a plain neck under the cut so
no hole shows over the body's collar. No shape moves: the 68 names are carried with no move, so the game's page loads
the file as it loads a head. No eyeballs, no mouth's inside, no normal picture yet.

The file is never in git (146,987,832 bytes): it lies outside the tree and is named on the command line; its sha256 is
in tripo.json and is checked before anything is read.

usage: python3 still_head.py <vince_head_tripo_e754451b.glb> <out folder> [names.json]
Frame of what is written (the game head's): metres, x to his left, y up, z to the front, the origin in the middle
between the eyes one eyeball's radius behind the irises' fronts; the root node carries the old head's step.
Plain numpy, scipy, Pillow, fast_simplification (quadric collapse) and xatlas (unwrapping). No Blender, no paid call.
"""
import hashlib, json, os, struct, sys, time, io
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy import ndimage
import fast_simplification, xatlas

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "tripo.json")))
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
t0 = time.time()
REC = {"source": {"file": os.path.basename(SRC), "bytes": os.path.getsize(SRC)}}


def lap(s):
    print(f"[{time.time() - t0:6.1f}s] {s}", flush=True)


h = hashlib.sha256()
with open(SRC, "rb") as f:
    for blk in iter(lambda: f.read(1 << 24), b""):
        h.update(blk)
assert h.hexdigest() == T["sha256"], "not the file Brandon sent"
REC["source"]["sha256"] = h.hexdigest()

# ------------------------------------------------------------------ the file
f = open(SRC, "rb")
_, _, _ = struct.unpack("<III", f.read(12)); jl, _ = struct.unpack("<II", f.read(8)); J = json.loads(f.read(jl)); f.read(8); off = f.tell()
mm = np.memmap(SRC, dtype=np.uint8, mode="r", offset=off)


def acc(i, dt, n):
    a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(mm[o:o + a["count"] * n * np.dtype(dt).itemsize].tobytes(), dtype=dt).reshape(-1, n)


pr = J["meshes"][0]["primitives"][0]
P0 = acc(pr["attributes"]["POSITION"], "<f4", 3).astype(np.float64); UV0 = acc(pr["attributes"]["TEXCOORD_0"], "<f4", 2)
I0 = acc(pr["indices"], "<u4", 1).reshape(-1, 3).astype(np.int64)
bv = J["bufferViews"][J["images"][J["textures"][J["materials"][0]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]["bufferView"]]
PIC = np.asarray(Image.open(io.BytesIO(mm[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]].tobytes())).convert("RGB")).astype(np.float32)
u = np.clip((UV0[:, 0] * PIC.shape[1]).astype(int), 0, PIC.shape[1] - 1); v = np.clip((UV0[:, 1] * PIC.shape[0]).astype(int), 0, PIC.shape[0] - 1)
C0 = PIC[v, u]
REC["source"].update(points=int(len(P0)), triangles=int(len(I0)), colourPicture=list(PIC.shape[:2]))
lap(f"read {len(P0)} points, {len(I0)} triangles")

# one point a place
_, first, inv = np.unique(P0, axis=0, return_index=True, return_inverse=True)
P, C = P0[first], C0[first]; I = inv.reshape(-1)[I0]
I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
REC["source"]["places"] = int(len(P))


def pieces(n, tris):
    g = coo_matrix((np.ones(len(tris) * 2, dtype=np.int8), (np.r_[tris[:, 0], tris[:, 1]], np.r_[tris[:, 1], tris[:, 2]])), shape=(n, n))
    return connected_components(g, directed=False)[1]


lab = pieces(len(P), I)
cnt = np.bincount(lab)
REC["source"]["pieces"] = {"count": int(len(cnt)), "largestPoints": [int(x) for x in np.sort(cnt)[::-1][:6]]}
lap("pieces of the whole file: " + json.dumps(REC["source"]["pieces"]))

# ------------------------------------------------------------------ the collar's upper edge, by colour
K = T["collar"]
rg = C[:, 0] - C[:, 1]
is_collar = (C[:, 0] > K["redOver"]) & (rg >= K["redLessGreen"][0]) & (rg <= K["redLessGreen"][1]) & (P[:, 1] < K["underY"])
axis = np.array([np.median(P[is_collar, 0]), np.median(P[is_collar, 2])])
ang = np.arctan2(P[:, 0] - axis[0], P[:, 2] - axis[1])
n_s = K["sectors"]
sec = np.minimum(((ang + np.pi) / (2 * np.pi) * n_s).astype(int), n_s - 1)
top = np.full(n_s, np.nan)
for s in range(n_s):
    m = is_collar & (sec == s)
    if m.sum() > 50:
        top[s] = np.percentile(P[m, 1], K["percentile"])
ok = ~np.isnan(top)
top = np.interp(np.arange(n_s), np.where(ok)[0], top[ok], period=n_s)
top = ndimage.median_filter(top, 5, mode="wrap"); top = ndimage.gaussian_filter1d(top, 1.5, mode="wrap")
edge = np.interp((ang + np.pi) / (2 * np.pi) * n_s - 0.5, np.arange(n_s), top, period=n_s) + K["aboveBy"]
keep_p = P[:, 1] > edge
tri = I[keep_p[I].all(1)]
lab = pieces(len(P), tri)
nose = int(np.argmax(P[:, 2]))
tri = tri[lab[tri[:, 0]] == lab[nose]]
used = np.unique(tri); re = -np.ones(len(P), dtype=np.int64); re[used] = np.arange(len(used))
Ph, Ch, Th = P[used], C[used], re[tri]
REC["cut"] = {"axisXZ": [round(float(x), 4) for x in axis], "collarEdgeYLowestHighest": [round(float(top.min()), 4), round(float(top.max()), 4)], "aboveBy": K["aboveBy"],
              "points": int(len(Ph)), "triangles": int(len(Th))}
lap("cut at the collar's upper edge: " + json.dumps(REC["cut"]))
tree = cKDTree(Ph)
# his surface's own facing at each of its points (each triangle's facing, by its area, summed at its corners)
_fn = np.cross(Ph[Th[:, 1]] - Ph[Th[:, 0]], Ph[Th[:, 2]] - Ph[Th[:, 0]])
Nh = np.zeros_like(Ph)
for _c in range(3):
    np.add.at(Nh, Th[:, _c], _fn)
Nh /= np.maximum(np.linalg.norm(Nh, axis=1), 1e-12)[:, None]

# ------------------------------------------------------------------ the game head's frame
F = T["frame"]
eye_y = F["eyeLineY"]; s = F["metresAUnit"]
origin = np.array([F["middleX"], eye_y, F["irisFrontZ"] - F["eyeballRadiusM"] / s])
REC["frame"] = {"originInTheFile": [round(float(x), 5) for x in origin], "metresAUnit": s}


def to_head(Q):
    return (Q - origin) * s


def boundary_loop(tris):
    e = np.sort(np.r_[tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]], axis=1)
    ue, c = np.unique(e, axis=0, return_counts=True)
    return ue[c == 1]


FOLD = {}


def tier(name, spec):
    s_ = F["metresAUnit"]
    V, Fc = fast_simplification.simplify(Ph.astype(np.float32), Th.astype(np.int32), target_count=spec["triangles"])
    V = V.astype(np.float64); Fc = Fc.astype(np.int64)
    # The thinning leaves a few pairs of triangles lying back to back on the same three points (MEASURED on the film
    # tier: 32 edges with four triangles on them, most in the hair) and, on the cut's edge, a point the edge passes
    # twice. The pairs are taken out; at such a point the smaller fan of triangles round it is taken out, so the cut's
    # edge is one plain loop the neck can hang from.
    key = np.sort(Fc, axis=1); _, inv_, cnt_ = np.unique(key, axis=0, return_inverse=True, return_counts=True)
    twins = int((cnt_[inv_.reshape(-1)] > 1).sum()); Fc = Fc[cnt_[inv_.reshape(-1)] == 1]
    pinched = 0
    for _ in range(20):
        be0 = boundary_loop(Fc); dg = np.bincount(be0.ravel(), minlength=len(V)); bad = np.where(dg > 2)[0]
        if not len(bad):
            break
        drop = np.zeros(len(Fc), dtype=bool)
        for v_ in bad:
            ti = np.where((Fc == v_).any(1))[0]
            par = {int(t): int(t) for t in ti}

            def find(x):
                while par[x] != x:
                    par[x] = par[par[x]]; x = par[x]
                return x
            seen_e = {}
            for t in ti:
                for o_ in Fc[t]:
                    if o_ != v_:
                        if int(o_) in seen_e:
                            par[find(int(t))] = find(seen_e[int(o_)])
                        else:
                            seen_e[int(o_)] = int(t)
            roots = np.array([find(int(t)) for t in ti]); ur, uc = np.unique(roots, return_counts=True)
            keep_root = ur[uc.argmax()]
            drop[ti[roots != keep_root]] = True; pinched += 1
        Fc = Fc[~drop]
    lab = pieces(len(V), Fc); big = np.bincount(lab[np.unique(Fc)]).argmax()
    Fc = Fc[lab[Fc[:, 0]] == big]
    used = np.unique(Fc); re = -np.ones(len(V), dtype=np.int64); re[used] = np.arange(len(used)); V, Fc = V[used], re[Fc]
    lap(f"{name}: thinned to {len(V)} points, {len(Fc)} triangles; {twins} back-to-back triangles and {pinched} fans at twice-passed points taken out")
    # the plain neck under the cut: from the cut's own edge down to the old head's ring, where the body's collar was built
    be = boundary_loop(Fc); bp = np.unique(be)
    N = T["neck"]
    ringc = np.array([N["ringMiddleXZM"][0], N["ringMiddleXZM"][1]]); half = np.array(N["ringHalfXZM"])
    Vh = to_head(V)
    a = np.arctan2(Vh[bp, 0] - ringc[0], Vh[bp, 2] - ringc[1])
    # walked along the cut's own loop, the angle round the ring never turns back: where the cut's edge doubles back on
    # itself as seen from the ring's middle (under the chin) two of the neck's strips would cross and fold.
    nxt = {}
    for a_, b_ in be:
        nxt.setdefault(int(a_), []).append(int(b_)); nxt.setdefault(int(b_), []).append(int(a_))
    if all(len(v_) == 2 for v_ in nxt.values()):
        order = [int(bp[0])]; prev = None
        while True:
            c_ = [x_ for x_ in nxt[order[-1]] if x_ != prev]
            prev = order[-1]
            if not c_ or c_[0] == order[0]:
                break
            order.append(c_[0])
        if len(order) == len(bp):
            where = {int(b): k for k, b in enumerate(bp)}
            ao = np.unwrap(a[[where[o] for o in order]])
            if ao[-1] < ao[0]:
                order = order[::-1]; ao = ao[::-1]
            up, dn = np.maximum.accumulate(ao), np.minimum.accumulate(ao[::-1])[::-1]
            am = 0.5 * (up + dn)
            FOLD[name] = int((np.abs(am - ao) > 1e-9).sum())
            a[[where[o] for o in order]] = am
    low = np.c_[ringc[0] + half[0] * np.sin(a), np.full(len(bp), N["ringYM"]), ringc[1] + half[1] * np.cos(a)]
    n0 = len(Vh)
    top_i = {int(b): n0 + k for k, b in enumerate(bp)}; low_i = {int(b): n0 + len(bp) + k for k, b in enumerate(bp)}
    Vh = np.vstack([Vh, Vh[bp], low])
    # each edge of the cut in the way its one triangle walks it, so the neck's faces look outward as the head's do
    walk = {}
    for t in Fc:
        for i in range(3):
            walk[(int(t[i]), int(t[(i + 1) % 3]))] = True
    stub = []
    for a_, b_ in be:
        a_, b_ = int(a_), int(b_)
        if (a_, b_) in walk:
            a_, b_ = b_, a_
        stub += [(top_i[a_], top_i[b_], low_i[b_]), (top_i[a_], low_i[b_], low_i[a_])]
    stub = np.array(stub, dtype=np.int64)
    # the unwrapping
    # The charts are cut on an evened copy of the surface (each point moved half way to its neighbours' middle,
    # unwrapSmoothings times): MEASURED on the surface as it is, the combed hair and the creases cut the film head into
    # 858 charts and their seams' copies took it from 22,032 points to 30,783. The picture is drawn from the surface
    # as it is; only the charts' outlines and the flattening come from the evened copy.
    e_ = np.unique(np.sort(np.r_[Fc[:, [0, 1]], Fc[:, [1, 2]], Fc[:, [2, 0]]], axis=1), axis=0)
    A_ = coo_matrix((np.ones(len(e_) * 2), (np.r_[e_[:, 0], e_[:, 1]], np.r_[e_[:, 1], e_[:, 0]])), shape=(len(V), len(V))).tocsr()
    deg = np.asarray(A_.sum(1)).ravel()
    Vs = V.copy()
    for _ in range(spec["unwrapSmoothings"]):
        Vs = 0.5 * Vs + 0.5 * (A_ @ Vs) / deg[:, None]
    atlas = xatlas.Atlas(); atlas.add_mesh(Vs.astype(np.float32), Fc.astype(np.uint32))
    co = xatlas.ChartOptions(); co.max_cost = spec["chartCost"]; co.normal_deviation_weight = spec["normalWeight"]; po = xatlas.PackOptions(); po.padding = spec["padding"]; po.resolution = spec["picture"]; po.bilinear = True
    atlas.generate(co, po)
    vmap, ind, uv = atlas[0]
    vmap = vmap.astype(np.int64); ind = ind.astype(np.int64).reshape(-1, 3)
    S = spec["picture"]
    uv = uv * (1 - spec["patch"] / S)                              # a corner strip is left free for the neck's one colour
    lap(f"{name}: unwrapped, {atlas.chart_count} charts, {len(vmap)} points with the seams")
    # the colour picture: every texel of a triangle takes the colour of his surface nearest to its place on the thinned surface
    pic = np.zeros((S, S, 3), dtype=np.float32); done = np.zeros((S, S), dtype=bool)
    px = uv * S
    Vf = V[vmap]
    xs_all, ys_all, pos_all = [], [], []
    for t in ind:
        p = px[t]
        x0, x1 = int(np.floor(p[:, 0].min())), int(np.ceil(p[:, 0].max())); y0, y1 = int(np.floor(p[:, 1].min())), int(np.ceil(p[:, 1].max()))
        x0, y0 = max(x0 - 1, 0), max(y0 - 1, 0); x1, y1 = min(x1 + 1, S - 1), min(y1 + 1, S - 1)
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
        if abs(d) < 1e-12:
            continue
        w0 = ((p[1, 1] - p[2, 1]) * (gx - p[2, 0]) + (p[2, 0] - p[1, 0]) * (gy - p[2, 1])) / d
        w1 = ((p[2, 1] - p[0, 1]) * (gx - p[2, 0]) + (p[0, 0] - p[2, 0]) * (gy - p[2, 1])) / d
        w2 = 1 - w0 - w1
        e = -0.6 / max(np.sqrt(abs(d)), 1.0)                          # a little over the triangle's edge, so no texel between two triangles is left out
        m = (w0 >= e) & (w1 >= e) & (w2 >= e)
        if not m.any():
            continue
        w = np.stack([w0[m], w1[m], w2[m]], 1); w = np.clip(w, 0, 1); w /= w.sum(1, keepdims=True)
        xs_all.append(gx[m].astype(int)); ys_all.append(gy[m].astype(int)); pos_all.append(w @ Vf[t])
    xs_all = np.concatenate(xs_all); ys_all = np.concatenate(ys_all); pos_all = np.vstack(pos_all)
    dist, near = tree.query(pos_all, k=3, workers=-1)
    wt = 1.0 / np.maximum(dist, 1e-7); wt /= wt.sum(1, keepdims=True)
    pic[ys_all, xs_all] = (Ch[near] * wt[:, :, None]).sum(1); done[ys_all, xs_all] = True
    _, (iy, ix) = ndimage.distance_transform_edt(~done, return_indices=True)
    pic = pic[iy, ix]
    # the neck's one colour: the middle colour of his skin along the cut
    cut_col = Ch[tree.query(V[bp])[1]]
    skin = cut_col[(cut_col[:, 0] - cut_col[:, 1] > T["collar"]["redLessGreen"][1]) & (cut_col[:, 0] > 150)]
    neck_rgb = np.median(skin if len(skin) > 10 else cut_col, axis=0)
    pa = spec["patch"]
    pic[S - pa:, S - pa:] = neck_rgb
    uv_patch = np.array([1 - 0.5 * pa / S, 1 - 0.5 * pa / S])
    lap(f"{name}: colour drawn on {int(done.sum())} of {S * S} texels; farthest his surface lay from a texel's place {dist[:, 0].max() / 1.0:.5f} units")
    # all points
    nv = len(vmap)
    pos = np.vstack([to_head(Vf), Vh[n0:]])
    uvs = np.vstack([uv, np.repeat(uv_patch[None], 2 * len(bp), axis=0)])
    tris = np.vstack([ind, stub - n0 + nv])
    # normals: of the thinned surface, one a place (the seams' copies share theirs); the neck's its own
    fn = np.cross(Vh[Fc[:, 1]] - Vh[Fc[:, 0]], Vh[Fc[:, 2]] - Vh[Fc[:, 0]])
    nrm = np.zeros((n0 + 2 * len(bp), 3))
    for c in range(3):
        np.add.at(nrm, Fc[:, c], fn)
    sn = np.cross(Vh[stub[:, 1]] - Vh[stub[:, 0]], Vh[stub[:, 2]] - Vh[stub[:, 0]])
    for c in range(3):
        np.add.at(nrm, stub[:, c], sn)
    nrm /= np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]
    # The head's points face as HIS surface faces round them, evened over the tier's own grain. MEASURED in the game's
    # scene from the seat at 3x: with the thinned triangles' own facing the rough head drew as flat patches a triangle
    # wide; with his facing taken within 0.35 of an edge it still did, because his creases turn faster than the tier's
    # points stand apart and each point caught one side of a crease. So each point takes the mean facing of his points
    # (every spec["normalEvery"]th) under a bell spec["normalBell"] of the tier's middle edge wide, out to 2.5 bells.
    # The creases this evens away are for the normal picture to carry. The cut's own edge and the neck keep theirs.
    el = np.median(np.linalg.norm(V[e_[:, 0]] - V[e_[:, 1]], axis=1))
    sub = np.arange(0, len(Ph), spec["normalEvery"]); tsub = cKDTree(Ph[sub]); sig = spec["normalBell"] * el
    his = np.zeros((len(V), 3))
    for c0 in range(0, len(V), 2000):
        near_ = tsub.query_ball_point(V[c0:c0 + 2000], 2.5 * sig, workers=-1)
        for k_, ix in enumerate(near_):
            if len(ix):
                ix = sub[np.array(ix)]
                wk = np.exp(-0.5 * (np.linalg.norm(Ph[ix] - V[c0 + k_], axis=1) / sig) ** 2)
                his[c0 + k_] = (Nh[ix] * wk[:, None]).sum(0)
    nohit = np.linalg.norm(his, axis=1) < 1e-9
    his[nohit] = nrm[:n0][nohit]
    his /= np.maximum(np.linalg.norm(his, axis=1), 1e-12)[:, None]
    if (his * nrm[:n0]).sum(1).mean() < 0:
        his = -his
    inner = np.ones(n0, dtype=bool); inner[bp] = False
    nrm[:n0][inner] = his[inner]
    nrm = np.vstack([nrm[vmap], nrm[n0:]])
    # is the surface wound outward? the nose's tip must look forward
    tip = int(np.argmax(pos[:nv, 2]))
    if nrm[tip, 2] < 0:
        tris = tris[:, ::-1].copy(); nrm = -nrm
    buf = io.BytesIO(); Image.fromarray(np.clip(pic + 0.5, 0, 255).astype(np.uint8)).save(buf, format="JPEG", quality=spec["jpegQuality"])
    path = os.path.join(OUT, f"vince-tripo-still.{name}.glb")
    write_glb(path, pos, nrm, uvs, tris, buf.getvalue())
    r = {"file": os.path.basename(path), "bytes": os.path.getsize(path), "points": int(len(pos)), "triangles": int(len(tris)), "charts": int(atlas.chart_count), "middleEdgeMm": round(float(el * s_ * 1e3), 2), "neckStripsEvened": FOLD.get(name),
         "pointsBeforeSeams": int(len(V)), "neckPoints": int(2 * len(bp)), "neckTriangles": int(len(stub)), "picture": S, "pictureBytes": len(buf.getvalue()),
         "neckRgb": [round(float(x)) for x in neck_rgb], "boxM": [[round(float(x), 4) for x in pos.min(0)], [round(float(x), 4) for x in pos.max(0)]],
         "cutEdgeM": {"lowestY": round(float(Vh[bp, 1].min()), 4), "highestY": round(float(Vh[bp, 1].max()), 4), "x": [round(float(Vh[bp, 0].min()), 4), round(float(Vh[bp, 0].max()), 4)],
                      "z": [round(float(Vh[bp, 2].min()), 4), round(float(Vh[bp, 2].max()), 4)]},
         "sha256": hashlib.sha256(open(path, "rb").read()).hexdigest()}
    lap(f"{name} written: " + json.dumps(r))
    return r


NAMES = json.load(open(sys.argv[3]))["names"] if len(sys.argv) > 3 else T["names"]


def write_glb(path, pos, nrm, uv, tris, jpeg):
    blobs, views = [], []

    def view(b, target=None):
        o = sum(len(x) for x in blobs)
        pad = (-len(b)) % 4
        blobs.append(b + b"\0" * pad)
        views.append({"buffer": 0, "byteOffset": o, "byteLength": len(b)} | ({"target": target} if target else {}))
        return len(views) - 1
    pos32, nrm32, uv32 = pos.astype("<f4"), nrm.astype("<f4"), uv.astype("<f4")
    idx = tris.astype("<u2" if len(pos) < 65536 else "<u4")
    accs = [
        {"bufferView": view(pos32.tobytes(), 34962), "componentType": 5126, "count": len(pos32), "type": "VEC3", "min": [float(x) for x in pos32.min(0)], "max": [float(x) for x in pos32.max(0)]},
        {"bufferView": view(nrm32.tobytes(), 34962), "componentType": 5126, "count": len(nrm32), "type": "VEC3"},
        {"bufferView": view(uv32.tobytes(), 34962), "componentType": 5126, "count": len(uv32), "type": "VEC2"},
        {"bufferView": view(idx.tobytes(), 34963), "componentType": 5123 if idx.dtype.itemsize == 2 else 5125, "count": int(idx.size), "type": "SCALAR"},
        # every shape's move: none (an accessor with no data is all zeros by the glTF rule)
        {"componentType": 5126, "count": len(pos32), "type": "VEC3", "min": [0.0, 0.0, 0.0], "max": [0.0, 0.0, 0.0]},
    ]
    img = view(jpeg)
    g = {"asset": {"version": "2.0", "generator": "pipeline/heads/vince/tripo/still_head.py"}, "scene": 0, "scenes": [{"nodes": [1]}],
         "nodes": [{"name": "head", "mesh": 0}, {"name": "vince_head", "translation": T["rootStepM"], "children": [0]}],
         "meshes": [{"name": "head", "extras": {"targetNames": NAMES}, "weights": [0.0] * len(NAMES),
                     "primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0, "targets": [{"POSITION": 4} for _ in NAMES]}]}],
         "materials": [{"name": "clay_head", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0.0, "roughnessFactor": T["roughness"]}}],
         "textures": [{"source": 0, "sampler": 0}], "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071}],
         "images": [{"bufferView": img, "mimeType": "image/jpeg"}], "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": sum(len(x) for x in blobs)}]}
    js = json.dumps(g, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
    binb = b"".join(blobs)
    with open(path, "wb") as fo:
        fo.write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binb)))
        fo.write(struct.pack("<II", len(js), 0x4E4F534A)); fo.write(js)
        fo.write(struct.pack("<II", len(binb), 0x004E4942)); fo.write(binb)


REC["tiers"] = {name: tier(name, T["tiers"][name]) for name in ("film", "rough")}
json.dump(REC, open(os.path.join(OUT, "still_head.json"), "w"), indent=1)
lap("written")
