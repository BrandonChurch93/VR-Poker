"""Vince's moving head laid onto Brandon's file (lead's B987 (1)).

The built head's points (8d815493's two tiers: sockets, lids, lip seam, the mouth's inside, teeth, tongue, eyeballs,
the 68 shapes, the toothpick) are carried onto the file's surface: a smooth bend of space found from the 478 places of
the face on both heads (landmarks.py) and then from the nearest places of his surface, the points that show pressed
onto his surface, the points that do not show (inside the eye openings, behind the lips, under the hair) carried by
the bend and their neighbours, the shapes carried as offsets through the bend's own local frame. A fresh unwrapping;
the pictures are his file's own (lead's B1185 (3)): each texel takes the place of his surface nearest to its place on
this net, his colour picture through his own UVs there, his roughness and metal picture, and the facing his file shades
with there (his facings turned by his normal picture) written into this net's frame; the material's numbers are his. The brow's own piece of the old
head is left out (his brows are on his skin); the seams' copies come after the old points, whose order is kept.

usage: python3 fit_head.py <vince_head_tripo_e754451b.glb> <old film glb> <old rough glb> <still film glb> <out folder> [cache folder] [--piece <folder>] [--hairnormal <folder>]
With --hairnormal the hair builder's normal picture of his hair, drawn into this head's atlas (tripo.json fit.hairNormal),
is laid over the normal picture's texels he drew.
With --piece the old head's hair shell is left out and the hair builder's piece of his hair (tripo.json fit.hairPiece,
never in git) stands in its place, inside the head's one primitive and one atlas (lead's B1018).
System Python: numpy, scipy, Pillow, xatlas. No Blender, no paid call. The file is never in git.
"""
import copy, hashlib, json, os, struct, sys, time, io
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy import ndimage
from scipy.interpolate import RBFInterpolator
import xatlas
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import neck_column
import pick_seat
import disc_middle
import crease_floor

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "tripo.json")))
K = T["fit"]
if os.environ.get("FIT_TRY"):                                           # a trial's numbers, never a proof's
    for k__, v__ in json.loads(os.environ["FIT_TRY"]).items():
        if isinstance(v__, dict):
            K[k__].update(v__)
        else:
            K[k__] = v__
PIECE = None                                                            # the hair builder's piece, a folder outside the tree
if "--piece" in sys.argv:
    i__ = sys.argv.index("--piece"); PIECE = sys.argv[i__ + 1]; del sys.argv[i__:i__ + 2]
EARS = None                                                             # the hair builder's pieces of his own ears (lead's B1185 (4)), a folder outside the tree
if "--ears" in sys.argv:
    i__ = sys.argv.index("--ears"); EARS = sys.argv[i__ + 1]; del sys.argv[i__:i__ + 2]
HAIRN = None                                                            # the hair builder's normal picture of his hair in this head's atlas, a folder outside the tree
if "--hairnormal" in sys.argv:
    i__ = sys.argv.index("--hairnormal"); HAIRN = sys.argv[i__ + 1]; del sys.argv[i__:i__ + 2]
SRC, OLD_FILM, OLD_ROUGH, STILL, OUT = sys.argv[1:6]
CACHE = sys.argv[6] if len(sys.argv) > 6 else None
os.makedirs(OUT, exist_ok=True)
t0 = time.time()
REC = {"source": {"file": os.path.basename(SRC), "sha256": T["sha256"]}, "kinds": T["fit"]["kinds"]}
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


LID_ONTO = {}                                                           # per tier: the places lidOntoHis moves, before and after


def lap(s):
    print(f"[{time.time() - t0:6.1f}s] {s}", flush=True)


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


# ------------------------------------------------------------------ his surface
def read_his():
    """his head above the collar in the game head's frame: places, facings, colours, kinds, height over the cut; and his
    own net and pictures there: the triangles (by the places' numbers), each corner's number in his file, his file's
    UVs and facings, his three pictures as they decode."""
    assert sha(SRC) == T["sha256"], "not the file Brandon sent"
    f = open(SRC, "rb"); f.read(12); jl, _ = struct.unpack("<II", f.read(8)); J = json.loads(f.read(jl)); f.read(8); off = f.tell()
    mm = np.memmap(SRC, dtype=np.uint8, mode="r", offset=off)

    def acc(i, dt, n):
        a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.frombuffer(mm[o:o + a["count"] * n * np.dtype(dt).itemsize].tobytes(), dtype=dt).reshape(-1, n)

    def picture(tex):
        bv = J["bufferViews"][J["images"][J["textures"][tex["index"]]["source"]]["bufferView"]]
        return np.asarray(Image.open(io.BytesIO(mm[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]].tobytes())).convert("RGB"))
    pr = J["meshes"][0]["primitives"][0]; M0 = J["materials"][0]
    UV0 = acc(pr["attributes"]["TEXCOORD_0"], "<f4", 2)
    his = {"uv": UV0, "n0": acc(pr["attributes"]["NORMAL"], "<f4", 3), "colour": picture(M0["pbrMetallicRoughness"]["baseColorTexture"]),
           "metalRough": picture(M0["pbrMetallicRoughness"]["metallicRoughnessTexture"]), "normal": picture(M0["normalTexture"]),
           "material": {"metallicFactor": M0["pbrMetallicRoughness"].get("metallicFactor", 1.0), "roughnessFactor": M0["pbrMetallicRoughness"].get("roughnessFactor", 1.0),
                        "baseColorFactor": M0["pbrMetallicRoughness"].get("baseColorFactor", [1.0, 1.0, 1.0, 1.0]), "normalScale": M0["normalTexture"].get("scale", 1.0)}}
    if CACHE and os.path.exists(os.path.join(CACHE, "his.npz")) and os.path.exists(os.path.join(CACHE, "his_net.npz")):
        z = np.load(os.path.join(CACHE, "his.npz")); zn = np.load(os.path.join(CACHE, "his_net.npz"))
        his["tri"], his["co"] = zn["tri"].astype(np.int64), zn["co"].astype(np.int64)
        return z["H"], z["N"], z["C"], z["kind"], z["above"], his
    P0 = acc(pr["attributes"]["POSITION"], "<f4", 3).astype(np.float64)
    I0 = acc(pr["indices"], "<u4", 1).reshape(-1, 3).astype(np.int64)
    PIC = his["colour"].astype(np.float32)
    u = np.clip((UV0[:, 0] * PIC.shape[1]).astype(int), 0, PIC.shape[1] - 1); v = np.clip((UV0[:, 1] * PIC.shape[0]).astype(int), 0, PIC.shape[0] - 1)
    C0 = PIC[v, u]
    kind_t = np.load(os.path.join(HERE, K["kinds"]["file"]))["kind"]
    assert len(kind_t) == len(I0), "the kinds are not this file's triangles"
    _, first, inv = np.unique(P0, axis=0, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    P, C = P0[first], C0[first]; I = inv[I0]
    kind = np.ones(len(P), dtype=np.int8)
    for k_ in (3, 6, 7, 2, 5):                                       # the later named win where two kinds meet at a point
        kind[np.unique(I[kind_t == k_])] = k_
    whole = (I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])
    I = I[whole]; I0 = I0[whole]
    Kc = T["collar"]
    rg = C[:, 0] - C[:, 1]
    is_collar = (C[:, 0] > Kc["redOver"]) & (rg >= Kc["redLessGreen"][0]) & (rg <= Kc["redLessGreen"][1]) & (P[:, 1] < Kc["underY"])
    axis = np.array([np.median(P[is_collar, 0]), np.median(P[is_collar, 2])])
    ang = np.arctan2(P[:, 0] - axis[0], P[:, 2] - axis[1])
    n_s = Kc["sectors"]
    sec = np.minimum(((ang + np.pi) / (2 * np.pi) * n_s).astype(int), n_s - 1)
    top = np.full(n_s, np.nan)
    for s in range(n_s):
        m = is_collar & (sec == s)
        if m.sum() > 50:
            top[s] = np.percentile(P[m, 1], Kc["percentile"])
    ok = ~np.isnan(top)
    top = np.interp(np.arange(n_s), np.where(ok)[0], top[ok], period=n_s)
    top = ndimage.median_filter(top, 5, mode="wrap"); top = ndimage.gaussian_filter1d(top, 1.5, mode="wrap")
    edge = np.interp((ang + np.pi) / (2 * np.pi) * n_s - 0.5, np.arange(n_s), top, period=n_s) + Kc["aboveBy"]
    keep_p = P[:, 1] > edge
    over = keep_p[I].all(1)
    tri = I[over]; I0 = I0[over]
    g = coo_matrix((np.ones(len(tri) * 2, dtype=np.int8), (np.r_[tri[:, 0], tri[:, 1]], np.r_[tri[:, 1], tri[:, 2]])), shape=(len(P), len(P)))
    lab = connected_components(g, directed=False)[1]
    one = lab[tri[:, 0]] == lab[int(np.argmax(P[:, 2]))]
    tri = tri[one]; I0 = I0[one]
    used = np.unique(tri); re = -np.ones(len(P), dtype=np.int64); re[used] = np.arange(len(used))
    Ph, Th = P[used], re[tri]
    fn = np.cross(Ph[Th[:, 1]] - Ph[Th[:, 0]], Ph[Th[:, 2]] - Ph[Th[:, 0]])
    Nh = np.zeros_like(Ph)
    for c in range(3):
        np.add.at(Nh, Th[:, c], fn)
    Nh = unit(Nh)
    F = T["frame"]; s = F["metresAUnit"]
    origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s])
    out = ((Ph - origin) * s).astype(np.float32), Nh.astype(np.float32), C[used].astype(np.float32), kind[used], ((P[used, 1] - edge[used]) * s).astype(np.float32)
    if CACHE:
        if os.path.exists(os.path.join(CACHE, "his.npz")):
            assert np.array_equal(np.load(os.path.join(CACHE, "his.npz"))["H"], out[0]), "the cache's places are not these"
        else:
            np.savez(os.path.join(CACHE, "his.npz"), H=out[0], N=out[1], C=out[2], kind=out[3], above=out[4])
        np.savez_compressed(os.path.join(CACHE, "his_net.npz"), tri=Th.astype(np.int32), co=I0.astype(np.int32))
    his["tri"], his["co"] = Th, I0
    return out + (his,)


# ------------------------------------------------------------------ a glb, read whole
def read_glb(path):
    b = open(path, "rb").read(); jl = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + jl]); bin_ = b[20 + jl + 8:]

    def acc(i):
        a = j["accessors"][i]; n = NC[a["type"]]; dt = CT[a["componentType"]]
        if "bufferView" in a:
            bv = j["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
            assert not bv.get("byteStride") or bv["byteStride"] == np.dtype(dt).itemsize * n
            arr = np.frombuffer(bin_, dt, a["count"] * n, o).reshape(a["count"], n).copy()
        else:
            arr = np.zeros((a["count"], n), dt)
        if "sparse" in a:
            sp = a["sparse"]; bi = j["bufferViews"][sp["indices"]["bufferView"]]
            idx = np.frombuffer(bin_, CT[sp["indices"]["componentType"]], sp["count"], bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
            bv = j["bufferViews"][sp["values"]["bufferView"]]
            arr[idx] = np.frombuffer(bin_, dt, sp["count"] * n, bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(sp["count"], n)
        return arr

    def image(i):
        bv = j["bufferViews"][j["images"][i]["bufferView"]]
        return bin_[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]
    return j, acc, image


def old_head(path):
    """the old head's own mesh as one list of points: places, facings, part numbers, colours, triangles, the shapes' moves; the brow's piece left out."""
    j, acc, _ = read_glb(path)
    node = {n["name"]: n for n in j["nodes"]}
    mesh = j["meshes"][node["head"]["mesh"]]
    names = mesh["extras"]["targetNames"]
    P, N, PART, COL, TRI = [], [], [], [], []
    TG = [[] for _ in names]
    off = 0
    for p in mesh["primitives"]:
        if j["materials"][p["material"]]["name"] == "clay_brow":
            continue
        pos = acc(p["attributes"]["POSITION"]).astype(np.float64)
        P.append(pos); N.append(acc(p["attributes"]["NORMAL"]).astype(np.float64)); PART.append(np.round(acc(p["attributes"]["_PART"]).ravel()).astype(int))
        COL.append(acc(p["attributes"]["COLOR_0"])); TRI.append(acc(p["indices"]).reshape(-1, 3).astype(np.int64) + off)
        for k_, tg in enumerate(p["targets"]):
            d = acc(tg["POSITION"]).astype(np.float64)
            ix = np.where(np.abs(d).max(1) > 0)[0]
            TG[k_].append((ix + off, d[ix]))
        off += len(pos)
    P, N, PART, COL, TRI = np.vstack(P), np.vstack(N), np.concatenate(PART), np.vstack(COL), np.vstack(TRI)
    TG = [(np.concatenate([a for a, _ in t]), np.vstack([b for _, b in t])) for t in TG]
    # the brow's piece inside a one-piece head (the rough tier): its triangles and points go
    brow = PART == 7
    if brow.any():
        TRI = TRI[~brow[TRI].any(1)]
        keep = ~brow; re = -np.ones(len(P), dtype=np.int64); re[keep] = np.arange(keep.sum())
        P, N, PART, COL, TRI = P[keep], N[keep], PART[keep], COL[keep], re[TRI]
        TG = [(re[a][re[a] >= 0], b[re[a] >= 0]) for a, b in TG]
    return {"j": j, "acc": acc, "node": node, "names": names, "P": P, "N": N, "part": PART, "col": COL, "tri": TRI, "tg": TG, "mesh": mesh}


# ------------------------------------------------------------------ which old points show
def ray_hits(orig, dirn, V, tri, reach):
    """does the ray from each orig along dirn meet a triangle within reach."""
    a, e1, e2 = V[tri[:, 0]], V[tri[:, 1]] - V[tri[:, 0]], V[tri[:, 2]] - V[tri[:, 0]]
    hit = np.zeros(len(orig), dtype=bool)
    for c0 in range(0, len(orig), 64):
        o = orig[c0:c0 + 64][:, None, :]; d = dirn[c0:c0 + 64][:, None, :]
        pv = np.cross(d, e2[None]); det = (e1[None] * pv).sum(2)
        ok = np.abs(det) > 1e-14; inv = 1.0 / np.where(ok, det, 1.0)
        tv = o - a[None]; u = (tv * pv).sum(2) * inv
        qv = np.cross(tv, e1[None]); v = (d * qv).sum(2) * inv; tt = (e2[None] * qv).sum(2) * inv
        hit[c0:c0 + 64] = (ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (tt > 1e-5) & (tt < reach)).any(1)
    return hit


def shows(H, balls_old, lips_old):
    """per point of the old head: 0 shows; 1 inside an eye opening; 2 behind the lips; 3 skin under the hair; 4 the mouth's own parts. And which showing points are lids."""
    P, N, part, tri = H["P"], H["N"], H["part"], H["tri"]
    st = np.zeros(len(P), dtype=int); st[(part >= 1) & (part <= 5)] = 4
    lid = np.zeros(len(P), dtype=bool)
    skin = part == 0
    for c in balls_old:
        d = P - c; r = np.linalg.norm(d, axis=1)
        near = skin & (r < K["oldEyeballRadiusM"] + K["socketReachM"])
        facing = (unit(N) * d).sum(1) / np.maximum(r, 1e-9)
        st[near & (facing < K["socketFacing"])] = 1
        lid |= near & (facing >= K["socketFacing"])
    box = skin & (np.abs(P[:, 0] - lips_old[0]) < K["mouthBoxM"][0]) & (np.abs(P[:, 1] - lips_old[1]) < K["mouthBoxM"][1]) & (P[:, 2] > lips_old[2] - K["mouthBoxM"][2])
    tb = tri[((np.abs(P[tri][:, :, 0] - lips_old[0]) < 2 * K["mouthBoxM"][0]) & (np.abs(P[tri][:, :, 1] - lips_old[1]) < 2.5 * K["mouthBoxM"][1])).all(1) & (part[tri[:, 0]] <= 5)]
    ix = np.where(box)[0]
    hit = ray_hits(P[ix] + unit(N[ix]) * 3e-4, unit(N[ix]), P, tb, K["lipRayReachM"])
    st[ix[hit]] = 2
    hair = np.where(part == 6)[0]
    if len(hair):
        th = cKDTree(P[hair]); sk = np.where(skin & (st == 0))[0]
        for i, nb in zip(sk, th.query_ball_point(P[sk], K["underHairReachM"])):
            if nb:
                v = P[hair[nb]] - P[i]; l = np.linalg.norm(v, axis=1)
                if ((v @ unit(N[i])) > K["underHairCone"] * l).any():
                    st[i] = 3
    return st, lid


# ------------------------------------------------------------------ run
H_, Nh, Ch, Kh, above, HIS = read_his()
H_ = H_.astype(np.float64); Nh = Nh.astype(np.float64); Ch = Ch.astype(np.float64)
# his triangles round each of his places
_o = np.argsort(HIS["tri"].reshape(-1), kind="stable"); ADJ_T = (_o // 3).astype(np.int32); ADJ_P = np.r_[0, np.cumsum(np.bincount(HIS["tri"].reshape(-1), minlength=len(H_)))]; del _o
lap(f"his surface above the collar: {len(H_)} places; kinds " + json.dumps({str(k_): int((Kh == k_).sum()) for k_ in np.unique(Kh)}))

# the neck under the cut, as still_head.py hangs it: sampled as places with the colour of his own skin over the cut
js, accs, _ = read_glb(STILL)
sp = accs(js["meshes"][0]["primitives"][0]["attributes"]["POSITION"]).astype(np.float64); sn = accs(js["meshes"][0]["primitives"][0]["attributes"]["NORMAL"]).astype(np.float64)
nk = json.load(open(os.path.join(os.path.dirname(STILL), "still_head.json")))["tiers"]["film"]["neckPoints"] // 2
top_r, low_r = sp[-2 * nk:-nk], sp[-nk:]
rows = K["neckRows"]
tt_ = np.linspace(0, 1, rows)[:, None, None]
neck_P = (top_r[None] * (1 - tt_) + low_r[None] * tt_).reshape(-1, 3)
rad = unit(np.c_[low_r[:, 0] - T["neck"]["ringMiddleXZM"][0], np.zeros(nk), low_r[:, 2] - T["neck"]["ringMiddleXZM"][1]])
neck_N = np.repeat(rad[None], rows, axis=0).reshape(-1, 3)
# (6) the neck's colour: from his own skin just above the cut, by the angle round the neck; the band right over the cut takes it too
tree_all = cKDTree(H_)
band = (above > K["neckColourFromM"][0]) & (above < K["neckColourFromM"][1]) & (Kh == 1)
tb_ = cKDTree(H_[band])
_, nb = tb_.query(top_r + np.array([0, 0.5 * sum(K["neckColourFromM"]), 0]), k=K["neckColourNearest"])
col_ring = np.median(Ch[band][nb], axis=1)
col_ring = ndimage.gaussian_filter1d(col_ring, K["neckColourEvenPoints"], axis=0, mode="wrap")
neck_C = np.repeat(col_ring[None], rows, axis=0).reshape(-1, 3)
low_band = np.where(above < K["neckColourFromM"][0])[0]
_, nr = cKDTree(top_r).query(H_[low_band])
w_ = np.clip(above[low_band] / K["neckColourFromM"][0], 0, 1)[:, None] ** 2
C_all = Ch.copy(); C_all[low_band] = Ch[low_band] * w_ + col_ring[nr] * (1 - w_)
# the same for a colour read from his picture at a place inside one of his triangles: his colour times LOW_W plus LOW_ADD, both by the corners
LOW_W = np.ones(len(H_), dtype=np.float32); LOW_W[low_band] = w_[:, 0]; LOW_ADD = np.zeros((len(H_), 3), dtype=np.float32); LOW_ADD[low_band] = col_ring[nr] * (1 - w_)
SKIN_RGB = np.median(col_ring, axis=0)
REC["neck"] = {"how": "the neck's colour is taken from the file's own skin %g to %g mm above the cut, by the angle round the neck (middle colour of the %d nearest places, evened over %g points of the ring); the band under %g mm over the cut is drawn toward it too"
               % (K["neckColourFromM"][0] * 1e3, K["neckColourFromM"][1] * 1e3, K["neckColourNearest"], K["neckColourEvenPoints"], K["neckColourFromM"][0] * 1e3),
               "ringRgbLowestHighest": [[round(float(x)) for x in col_ring.min(0)], [round(float(x)) for x in col_ring.max(0)]], "stillHeadNeckRgb": [203, 120, 111]}
# the same column laid anew, ended inside the body's collar (lead's B1296 (2)): the press still takes the head onto the
# old column, so no point over the cut moves; the points it laid on the column are then carried to the new one by their
# place on the old (row and place round the ring), and the pictures are drawn from the new one's places
NCOL = T["neck"]["column"]; BODY_NECK = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "body_neck.json")))
ring_o = neck_column.ring_order(low_r, T["neck"]["ringMiddleXZM"], T["neck"]["ringHalfXZM"])
top_d, low_d = neck_column.dense_ring(top_r, low_r, ring_o, NCOL["between"])
col_P, col_N, col_C, col_run, col_kind, col_rec = neck_column.column(top_d, H_, Kh, above, Ch, BODY_NECK, NCOL, rows)
ring_d, _ = neck_column.dense_ring(col_ring, col_ring, ring_o, NCOL["between"])
_w = np.clip(col_run / NCOL["colourBlendM"], 0, 1)[:, :, None] ** 2
col_C = ring_d[None] * (1 - _w) + col_C * _w
REC["neck"]["column"] = col_rec | {"body": BODY_NECK["body"], "bodyFromCommit": BODY_NECK["bodyFromCommit"]}
lap("the neck's column laid anew: " + json.dumps(col_rec))


def to_new_column(Q):
    """which points lie on the old column, and where each goes on the new: by its share of the way down its own line of the old
    column and of the next line round the ring"""
    n_ = len(top_d); _, j0 = cKDTree(np.vstack([(top_d * (1 - t_) + low_d * t_) for t_ in np.linspace(0, 1, 2 * rows)])).query(Q); j0 = j0 % n_
    best = None
    for dj in (-1, 0, 1):
        j = (j0 + dj) % n_; ab = low_d[j] - top_d[j]; t_ = np.clip(((Q - top_d[j]) * ab).sum(1) / (ab * ab).sum(1), 0, 1)
        dist = np.linalg.norm(Q - (top_d[j] + ab * t_[:, None]), axis=1)
        best = (dist[None], t_[None], j[None]) if best is None else tuple(np.r_[a_, b_[None]] for a_, b_ in zip(best, (dist, t_, j)))
    dist, t_, j = best                                                  # the line it is nearest, and the nearer of that line's two neighbours
    # on the column: under the cut on its line and no nearer his surface than the line; or past his surface's own edge
    # (off his surface, and what is nearest of it is the cut's own edge): such a point of the old head lay inside his
    # own collar, where his file has nothing, and goes to the cut's edge, the column's first row
    his_d, his_i = tree_all.query(Q)
    # past the edge: from the nearest place of his surface, the point lies away from where his surface goes on
    b_ = H_[his_i]; inward = unit(H_[tree_all.query(b_, k=NCOL["pastTheEdgeNearest"])[1]].mean(1) - b_)
    past = ((Q - b_) * inward).sum(1) < -NCOL["pastTheEdgeByM"]
    on = (dist[1] < NCOL["onColumnWithinM"]) & np.where(t_[1] > 0, dist[1] < his_d + NCOL["onColumnOverHisM"], (his_d > NCOL["floatsOverHisM"]) | ((his_d > NCOL["onColumnOverHisM"]) & (cKDTree(top_d).query(H_[his_i])[0] < NCOL["pastTheEdgeHisWithinM"]) & past))
    side = np.where(dist[0] <= dist[2], 0, 2); ar = np.arange(len(Q))
    d0, d1 = dist[1], dist[side, ar]; f = d0 / np.maximum(d0 + d1, 1e-12)

    def at(jj, tt, first=False):
        # a line whose cut stands outside the wall's line: the edge (row 0), the crossing place (row 1), the tube (the rest)
        ts = NCOL["edgeShare"]; cr = col_kind["cross"][jj]
        g = np.where(cr, np.where(tt <= ts, 0.0, 1.0 if first else 1.0 + (tt - ts) / (1 - ts) * (rows - 2)), tt * (rows - 1))
        i0 = np.minimum(np.floor(g).astype(int), rows - 2); v = (g - i0)[:, None]
        return col_P[i0, jj] * (1 - v) + col_P[i0 + 1, jj] * v
    new = at(j[1], t_[1]) * (1 - f)[:, None] + at(j[side, ar], t_[side, ar]) * f[:, None]
    new1 = at(j[1], t_[1], True) * (1 - f)[:, None] + at(j[side, ar], t_[side, ar], True) * f[:, None]
    low = col_kind["cross"][j[1]] & (t_[1] > NCOL["edgeShare"])           # on the tube of such a line
    if os.environ.get("NECK_T"):
        np.savez(os.environ["NECK_T"], t=t_[1][on], j=j[1][on], Q=Q[on])
    return on, new, new1, low, t_[1] > NCOL["edgeShare"]


A_P2 = np.vstack([H_, col_P.reshape(-1, 3)]); A_N2 = np.vstack([Nh, col_N.reshape(-1, 3)])
# everything his: the surface and the neck
A_P = np.vstack([H_, neck_P]); A_N = np.vstack([Nh, neck_N]); A_C = np.vstack([C_all, neck_C]); A_K = np.r_[Kh, np.ones(len(neck_P), dtype=np.int8)]
tree_A = cKDTree(A_P)
A_C2 = np.vstack([C_all, col_C.reshape(-1, 3)]); tree_A2 = cKDTree(A_P2)   # for the pictures: his surface and the new column
not_eye = np.where(A_K != 5)[0]; tree_ne = cKDTree(A_P[not_eye])
# his skin's places that are not his painted lashes' dark: no darker than eyeOpeningSeen.notDarkerThanShareOfSkin of the neck ring's middle colour
fair_skin = np.where((A_K == 1) & (A_C @ np.array([0.2126, 0.7152, 0.0722]) > K["eyeOpeningSeen"]["notDarkerThanShareOfSkin"] * float(SKIN_RGB @ np.array([0.2126, 0.7152, 0.0722]))))[0]; tree_fair = cKDTree(A_P[fair_skin])
lap("his skin's places not darker than %g of his skin's middle colour: %d of %d" % (K["eyeOpeningSeen"]["notDarkerThanShareOfSkin"], len(fair_skin), int((A_K == 1).sum())))
hair_places = np.where(A_K == 2)[0]; tree_hair = cKDTree(A_P[hair_places])
# his picture's roughness and metal at his skin's places (one corner's UV each): the numbers a place of the neck under the cut takes
_uv = np.zeros((len(H_), 2), dtype=np.float32); _uv[HIS["tri"].reshape(-1)] = HIS["uv"][HIS["co"].reshape(-1)]
_mr = HIS["metalRough"][np.clip((_uv[:, 1] * HIS["metalRough"].shape[0]).astype(int), 0, HIS["metalRough"].shape[0] - 1), np.clip((_uv[:, 0] * HIS["metalRough"].shape[1]).astype(int), 0, HIS["metalRough"].shape[1] - 1)]
HIS_SKIN_ROUGH = float(_mr[Kh == 1, 1].mean() / 255.0) * HIS["material"]["roughnessFactor"]; HIS_SKIN_METAL = float(_mr[Kh == 1, 2].mean() / 255.0) * HIS["material"]["metallicFactor"]; del _uv, _mr
lap("his picture at his skin's places: roughness %.4f, metal %.4f; his material %s" % (HIS_SKIN_ROUGH, HIS_SKIN_METAL, json.dumps(HIS["material"])))
REC["hisMaterial"] = dict(HIS["material"], roughnessAtHisSkinsPlaces=round(HIS_SKIN_ROUGH, 4), metalAtHisSkinsPlaces=round(HIS_SKIN_METAL, 4))


def nearest_on_triangles(p, a, b, c):
    """the nearest place to p on each triangle a b c: its three weights and the distance squared"""
    ab = b - a; ac = c - a; ap = p - a
    d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1)
    bp = p - b; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1)
    cp = p - c; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2
    den = va + vb + vc; den = np.where(np.abs(den) > 1e-300, den, 1.0)
    w = np.stack([va / den, vb / den, vc / den], 1)
    z = np.zeros(len(p))

    def nz(x):
        return np.where(x != 0, x, 1.0)
    m = (vc <= 0) & (d1 >= 0) & (d3 <= 0); t = d1 / nz(d1 - d3); w[m] = np.stack([1 - t, t, z], 1)[m]
    m = (vb <= 0) & (d2 >= 0) & (d6 <= 0); t = d2 / nz(d2 - d6); w[m] = np.stack([1 - t, z, t], 1)[m]
    m = (va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0); t = (d4 - d3) / nz((d4 - d3) + (d5 - d6)); w[m] = np.stack([z, 1 - t, t], 1)[m]
    w[(d1 <= 0) & (d2 <= 0)] = (1, 0, 0); w[(d3 >= 0) & (d4 <= d3)] = (0, 1, 0); w[(d6 >= 0) & (d5 <= d6)] = (0, 0, 1)
    w = np.clip(w, 0, 1); w /= w.sum(1, keepdims=True)
    q = a * w[:, :1] + b * w[:, 1:2] + c * w[:, 2:]
    return w, ((p - q) ** 2).sum(1)


def his_at(place, near, allow=None):
    """the nearest place of his surface to each place, on his triangles round his place `near` (those with every corner
    in `allow`, when given): the triangle, its three weights, the distance. Where no such triangle is, his place itself."""
    n = len(place); best = np.full(n, np.inf); bt = np.full(n, -1, dtype=np.int64); bw = np.zeros((n, 3))
    d0 = ADJ_P[near]; cnt = ADJ_P[near + 1] - d0
    for j in range(int(cnt.max()) if n else 0):
        m = np.where(cnt > j)[0]; t = ADJ_T[d0[m] + j].astype(np.int64); c = HIS["tri"][t]
        if allow is not None:
            ok = allow[c].all(1); m, t, c = m[ok], t[ok], c[ok]
        w, d2 = nearest_on_triangles(place[m], H_[c[:, 0]], H_[c[:, 1]], H_[c[:, 2]])
        up = d2 < best[m]; mm = m[up]; best[mm] = d2[up]; bt[mm] = t[up]; bw[mm] = w[up]
    none = np.where(bt < 0)[0]
    if len(none):
        t = ADJ_T[d0[none]].astype(np.int64); bt[none] = t; bw[none] = (HIS["tri"][t] == near[none][:, None]).astype(float); best[none] = ((place[none] - H_[near[none]]) ** 2).sum(1)
    return bt, bw, np.sqrt(best)


def his_picture(img, uv):
    """his picture between its four texels round a UV (the file's UVs: v runs down the picture)"""
    hh, ww = img.shape[:2]; x = np.clip(uv[:, 0] * ww - 0.5, 0, ww - 1); y = np.clip(uv[:, 1] * hh - 0.5, 0, hh - 1)
    x0 = np.floor(x).astype(np.int64); y0 = np.floor(y).astype(np.int64); x1 = np.minimum(x0 + 1, ww - 1); y1 = np.minimum(y0 + 1, hh - 1)
    fx = (x - x0)[:, None].astype(np.float32); fy = (y - y0)[:, None].astype(np.float32)
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


def his_look(t, w):
    """what his file shows at a place of his triangle t with weights w: colour (0 to 255), roughness, metal, and the
    facing his file shades with there: his own facings between the corners, turned by his normal picture in the frame
    of his own UVs (the picture's red along u, its green against v, as glTF has it)"""
    co = HIS["co"][t]; c = HIS["tri"][t]; uvc = HIS["uv"][co].astype(np.float64); uv = (uvc * w[:, :, None]).sum(1)
    col = his_picture(HIS["colour"], uv); mr = his_picture(HIS["metalRough"], uv) / 255.0
    N = unit((HIS["n0"][co] * w[:, :, None]).sum(1))
    e1 = H_[c[:, 1]] - H_[c[:, 0]]; e2 = H_[c[:, 2]] - H_[c[:, 0]]; a1 = uvc[:, 1] - uvc[:, 0]; a2 = uvc[:, 2] - uvc[:, 0]
    det = a1[:, 0] * a2[:, 1] - a2[:, 0] * a1[:, 1]; ok = np.abs(det) > 1e-14; dd = np.where(ok, det, 1.0)[:, None]
    dpdu = (e1 * a2[:, 1:] - e2 * a1[:, 1:]) / dd; dpdv = (e2 * a1[:, :1] - e1 * a2[:, :1]) / dd
    Tn = dpdu - N * (N * dpdu).sum(1)[:, None]; ok &= np.linalg.norm(Tn, axis=1) > 1e-12; Tn = unit(Tn)
    Bn = np.cross(N, Tn); Bn *= np.where((Bn * dpdv).sum(1) > 0, -1.0, 1.0)[:, None]
    m = his_picture(HIS["normal"], uv) / 255.0 * 2 - 1; m[:, :2] *= HIS["material"]["normalScale"]
    n = unit(Tn * m[:, :1] + Bn * m[:, 1:2] + N * m[:, 2:])
    n[~ok] = N[~ok]
    return col, mr[:, 1] * HIS["material"]["roughnessFactor"], mr[:, 2] * HIS["material"]["metallicFactor"], n, N
lap(f"the neck: {len(neck_P)} places under the cut; " + REC["neck"]["how"])

# ---- the eyeballs: by the lids' openings (the eye kind's patch), each in the middle of its own opening
R_old = K["oldEyeballRadiusM"]
balls_new, eye_rec = [], {}
for name, sgn in (("left", 1), ("right", -1)):
    Q = H_[(Kh == 5) & (np.sign(H_[:, 0]) == sgn)]
    lo, hi = np.percentile(Q, 0.5, axis=0), np.percentile(Q, 99.5, axis=0)
    mid = 0.5 * (lo + hi)
    eye_rec[name] = {"openingMm": {"x": [round(float(lo[0] * 1e3), 1), round(float(hi[0] * 1e3), 1)], "y": [round(float(lo[1] * 1e3), 1), round(float(hi[1] * 1e3), 1)]}, "byRadius": {}}
    skin_near = H_[(Kh != 5) & (np.linalg.norm(H_[:, :2] - mid[:2], axis=1) < 0.03) & (H_[:, 2] > 0)]
    for R in K["eyeballRadiiTriedM"]:
        # the ball of this radius that lies best in the painted eye's own surface (the lids were shaped round it)
        c = Q.mean(0) - np.array([0, 0, R]); use = np.ones(len(Q), dtype=bool)
        for it in range(120):
            d = Q[use] - c; r = np.linalg.norm(d, axis=1); c = c + ((r - R)[:, None] * d / r[:, None]).mean(0)
            if it == 60:
                off_ = np.abs(np.linalg.norm(Q - c, axis=1) - R); use = off_ < np.percentile(off_, K["eyeFitKeepPercent"])
        pen = R - np.linalg.norm(skin_near - c, axis=1)                 # how far his lids' skin lies inside such a ball
        gapq = np.linalg.norm(Q - c, axis=1) - R
        eye_rec[name]["byRadius"]["%g" % (R * 1e3)] = {"middleMm": [round(float(x * 1e3), 2) for x in c], "lidSkinInsideTheBallMm": {"most": round(float(pen.max() * 1e3), 2), "p99": round(float(np.percentile(pen, 99) * 1e3), 2), "placesOver0.3": int((pen > 3e-4).sum())},
                                                    "paintedEyeOffTheBallMm": {"rms": round(float(np.sqrt((gapq ** 2).mean()) * 1e3), 2), "lowest": round(float(gapq.min() * 1e3), 2), "highest": round(float(gapq.max() * 1e3), 2)}}
    eye_rec[name]["openingMiddleMm"] = [round(float(mid[0] * 1e3), 2), round(float(mid[1] * 1e3), 2)]
    balls_new.append(mid)
R_new = K["eyeballRadiusM"]
balls_new = [np.array(eye_rec[n]["byRadius"]["%g" % (R_new * 1e3)]["middleMm"]) * 1e-3 for n in ("left", "right")]
REC["eyeballs"] = {"radiusM": R_new, "oldRadiusM": R_old, "left": eye_rec["left"], "right": eye_rec["right"], "middlesMm": {"left": [round(float(x * 1e3), 2) for x in balls_new[0]], "right": [round(float(x * 1e3), 2) for x in balls_new[1]]}}
lap("eyeballs: " + json.dumps(REC["eyeballs"]))


# ---- his painted lid line (lead's B1185 (1)): the outline of his painted eye in the front view, as the radius from
# the middle of his opening at each of lidLine.angles angles; and a tier's own opening read the same way
LL = K["lidLine"]; LL_ANG = np.arange(LL["angles"]) * (2 * np.pi / LL["angles"]); LL_DIR = np.stack([np.cos(LL_ANG), np.sin(LL_ANG)], 1)


def first_or_last_crossing(c0, A, B, last):
    """the rays from c0 (front view) through the segments A-B: each ray's nearest (or farthest) crossing, inf (0) where none"""
    out = np.full(len(LL_DIR), 0.0 if last else np.inf)
    for i0 in range(0, len(A), 4000):
        a = A[i0:i0 + 4000] - c0; e = B[i0:i0 + 4000] - A[i0:i0 + 4000]
        den = LL_DIR[:, None, 0] * e[None, :, 1] - LL_DIR[:, None, 1] * e[None, :, 0]
        den = np.where(np.abs(den) < 1e-14, 1e-14, den)
        t = (a[None, :, 0] * e[None, :, 1] - a[None, :, 1] * e[None, :, 0]) / den
        u = (a[None, :, 0] * LL_DIR[:, None, 1] - a[None, :, 1] * LL_DIR[:, None, 0]) / den
        hit = (t > 0) & (u >= 0) & (u <= 1)
        out = np.maximum(out, np.where(hit, t, 0.0).max(1)) if last else np.minimum(out, np.where(hit, t, np.inf).min(1))
    return out


def his_lid_line(sgn, c0):
    t = HIS["tri"]; t = t[(Kh[t] == 5).all(1)]; t = t[np.sign(H_[t[:, 0], 0]) == sgn]
    e = np.sort(np.r_[t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]], axis=1); e, n_ = np.unique(e, axis=0, return_counts=True); e = e[n_ == 1]
    return first_or_last_crossing(c0, H_[e[:, 0], :2], H_[e[:, 1], :2], True)


LL_C0 = [np.array(eye_rec[n]["openingMiddleMm"]) * 1e-3 for n in ("left", "right")]
LL_HIS = [his_lid_line(sgn, c0) for sgn, c0 in zip((1, -1), LL_C0)]
lap("his painted lid line: radius from his opening's middle, mm, right / up / left / down: " + json.dumps([[round(float(r_[int(q * LL["angles"] / 4)] * 1e3), 2) for q in range(4)] for r_ in LL_HIS]))

# ---- the ball's own picture (lead's B1265 (2) (a), B1185 (2)): the white and the disc are HIS texels. Each eye of his
# painted eye is drawn into a tile looking down the ball's own +z from the ball's middle; the disc's rim (dark texels
# beside light ones) lies on a circle of the ball whose middle is where the ball's +z is turned to at rest (the node's
# rest turn, which the game keeps: the eye's own forward axis runs through the disc, as its catchlight wants). What his
# upper lid hides of the disc, and the white under the lids, is filled from his own texels at the same distance from
# the disc's middle. Nothing glows.
BK = K["ball"]


def _ball_raster(T, CO, dloc, N, S):
    xy = dloc[..., :2] / S; px = (xy[..., 0] * 0.5 + 0.5) * N - 0.5; py = (0.5 - xy[..., 1] * 0.5) * N - 0.5
    tile = np.zeros((N, N, 3), np.float32); cov = np.zeros((N, N), bool)
    for k in range(len(T)):
        if (dloc[k, :, 2] <= 0).any():
            continue
        x0 = max(int(np.floor(px[k].min())), 0); x1 = min(int(np.ceil(px[k].max())), N - 1); y0 = max(int(np.floor(py[k].min())), 0); y1 = min(int(np.ceil(py[k].max())), N - 1)
        if x1 < x0 or y1 < y0:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); gx = gx.ravel(); gy = gy.ravel()
        a, b, c = (px[k, 0], py[k, 0]), (px[k, 1], py[k, 1]), (px[k, 2], py[k, 2])
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12:
            continue
        w0 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / den; w1 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / den; w2 = 1 - w0 - w1
        ins = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
        if not ins.any():
            continue
        uv = HIS["uv"][CO[k, 0]] * w0[ins, None] + HIS["uv"][CO[k, 1]] * w1[ins, None] + HIS["uv"][CO[k, 2]] * w2[ins, None]
        tile[gy[ins], gx[ins]] = his_picture(HIS["colour"], uv); cov[gy[ins], gx[ins]] = True
    return tile, cov


def _ball_dirs(N, S):
    g = (np.arange(N) + 0.5) / N; x = np.broadcast_to((g[None, :] * 2 - 1) * S, (N, N)); y = np.broadcast_to((1 - g[:, None] * 2) * S, (N, N))
    return np.dstack([x, y, np.sqrt(np.maximum(1 - x * x - y * y, 0))])


def _turn_onto(a):
    """the least turn that takes +z onto the unit direction a, as a matrix and as a quaternion XYZW"""
    z_ = np.array([0.0, 0.0, 1.0]); v_ = np.cross(z_, a); vx = np.array([[0, -v_[2], v_[1]], [v_[2], 0, -v_[0]], [-v_[1], v_[0], 0]])
    half = 0.5 * np.arccos(np.clip(z_ @ a, -1, 1))
    return np.eye(3) + vx + vx @ vx * ((1 - z_ @ a) / (v_ @ v_)), np.r_[unit(v_) * np.sin(half), np.cos(half)]


BALL_S = float(np.sin(np.radians(BK["tileHalfAngleDeg"]))); BALL_EYES = []
for name, sgn, c in (("left", 1, balls_new[0]), ("right", -1, balls_new[1])):
    t_ = HIS["tri"]; ok_ = (Kh[t_] == 5).all(1) & (np.sign(H_[t_[:, 0], 0]) == sgn); T_ = t_[ok_]; CO_ = HIS["co"][ok_]
    d_ = unit(H_[T_] - c)
    tl0, c0 = _ball_raster(T_, CO_, d_, BK["findAtPx"], BALL_S); lum = tl0.mean(2)
    wm = float(np.median(lum[c0 & (lum > BK["lightOver"])])); dm = float(np.median(lum[c0 & (lum < BK["darkUnder"])]))
    dark = c0 & (lum < 0.5 * (wm + dm)); edge = dark & ndimage.binary_dilation(c0 & ~dark, iterations=1)
    e_ = _ball_dirs(BK["findAtPx"], BALL_S)[edge]
    n_ = np.linalg.lstsq(e_, np.ones(len(e_)), rcond=None)[0]; ax = unit(n_); alpha = float(np.degrees(np.arccos(1 / np.linalg.norm(n_))))
    off_ = np.degrees(np.arccos(np.clip(e_ @ ax, -1, 1))) - alpha
    # The disc's own relief (his surface, not a guess): his painted eye is no ball. About the disc's middle his surface
    # is a low dome that falls to a groove just inside the disc's rim and then climbs a near-upright wall to the white
    # (MEASURED on his points' distance from the ball's middle). The wall is what shows as the pale rim beside the
    # disc from the side, and its top is the crisp edge of the disc on the near side. His wall's circle does not lie
    # on his painted disc's circle (it stands to one side of it), so the wall is found on his surface itself:
    # in each slice of angle about the axis, under the disc where no lid covers it, the angle from the axis at which
    # his points step from the groove's level to the white's (the cut that leaves the fewest low points beyond it and
    # high points before it); a circle through those places gives the wall's own axis and half angle. The ball's +z is
    # that axis. The run from the middle to the wall is then read ring by ring, each slice's points first slid along
    # the angle so that its own step lies on the circle, as the middle value of his points' distance.
    # The ball takes that run under its own radius: the white stays the ball's sphere (nothing rises over it, so no
    # lid is touched); the disc and the wall lie under it by what his lie under his white beside the wall.
    RL = BK["relief"]; ip_ = np.unique(T_); vv_ = H_[ip_] - c; rr_ = np.linalg.norm(vv_, axis=1); du_ = vv_ / rr_[:, None]; ax_c = ax; ax_w, alpha_w = ax_c, alpha
    for _pass in range(RL["wallPasses"] + 1):
        Qw, quat = _turn_onto(ax_w); dl_ = du_ @ Qw; rho_ = np.degrees(np.arccos(np.clip(dl_[:, 2], -1, 1))); az_ = np.degrees(np.arctan2(dl_[:, 0], -dl_[:, 1]))
        st_ = RL["wallSliceDeg"]; found = []
        for a0_ in np.arange(-RL["sectorDeg"], RL["sectorDeg"], st_):
            m_ = (az_ >= a0_) & (az_ < a0_ + st_) & (np.abs(rho_ - alpha_w) <= RL["wallWithinDeg"])
            if min((m_ & (rho_ < alpha_w)).sum(), (m_ & (rho_ >= alpha_w)).sum()) < RL["wallLeastPointsASide"]:
                continue
            lo_, hi_ = np.percentile(rr_[m_], [10, 90])
            if hi_ - lo_ < RL["wallLeastRiseM"]:
                continue
            o_ = np.argsort(rho_[m_]); p_o = rho_[m_][o_]; up_o = (rr_[m_] > 0.5 * (lo_ + hi_))[o_]
            wrong_ = np.r_[0, np.cumsum(up_o)] + np.r_[np.cumsum((~up_o)[::-1])[::-1], 0]; k_ = int(np.argmin(wrong_))
            if 0 < k_ < len(p_o):
                found.append((a0_ + 0.5 * st_, 0.5 * (p_o[k_ - 1] + p_o[k_])))
        found = np.array(found); assert len(found) >= RL["wallLeastSlices"], (name, len(found))
        fa_, fr_ = np.radians(found[:, 0]), np.radians(found[:, 1]); w_off = found[:, 1] - alpha_w
        if _pass == RL["wallPasses"]:
            break
        e_w = np.stack([np.sin(fr_) * np.sin(fa_), -np.sin(fr_) * np.cos(fa_), np.cos(fr_)], 1) @ Qw.T
        n_w = np.linalg.lstsq(e_w, np.ones(len(e_w)), rcond=None)[0]; ax_w = unit(n_w); alpha_w = float(np.degrees(np.arccos(1 / np.linalg.norm(n_w))))
    sec_ = (az_ >= found[0, 0] - 0.5 * st_) & (az_ < found[-1, 0] + 0.5 * st_)
    slid_ = rho_ - np.interp(az_, found[:, 0], w_off)
    bn_ = np.arange(0, alpha_w + RL["beyondDeg"], RL["stepDeg"]); md_ = np.full(len(bn_), np.nan)
    for b_, b0_ in enumerate(bn_):
        m_ = sec_ & (slid_ >= b0_) & (slid_ < b0_ + RL["stepDeg"])
        if m_.sum() >= RL["leastPoints"]:
            md_[b_] = np.median(rr_[m_])
    ok_ = ~np.isnan(md_); md_ = np.interp(np.arange(len(bn_)), np.where(ok_)[0], md_[ok_]); bc_ = bn_ + 0.5 * RL["stepDeg"]
    near_ = (bc_ <= alpha_w) & (bc_ >= alpha_w - RL["grooveWithinDeg"]); ig_ = int(np.where(near_)[0][np.argmin(md_[near_])]); white_r = float(md_[ig_:].max()); rise_ = (md_ - md_[ig_]) / (white_r - md_[ig_])
    if_ = ig_ + int(np.argmax(rise_[ig_:] > RL["footShare"])) - 1; if_ = max(if_, ig_); it_ = if_ + 1 + int(np.argmax(rise_[if_ + 1:] >= 1 - RL["footShare"]))
    foot_, top_ = float(bc_[if_]), float(bc_[it_])
    if top_ - foot_ < RL["leastWallDeg"]:
        foot_, top_ = 0.5 * (foot_ + top_ - RL["leastWallDeg"]), 0.5 * (foot_ + top_ + RL["leastWallDeg"])
    under_ = np.minimum(md_ - white_r, 0.0)
    in_ = bc_ < foot_ - 1e-9
    # floorOnHisSurface (lead's B2578 (3), a TRIAL on the ball's depth alone): inside the wall's foot the cap lies where his
    # surface lies from the ball's middle, never over the ball's own radius, in place of lying under the ball's radius by
    # what his surface lies under his white (his white stands about 1 mm over the ball's radius, so the whole disc stood
    # that much behind his). The wall's room in the picture (r_foot, extra_ below) is left as it was: no texel changes.
    cap_under_ = np.minimum(md_ - R_new, 0.0) if RL.get("floorOnHisSurface") else under_
    relief = {"at": np.r_[0.0, bc_[in_], foot_, top_], "under": np.r_[cap_under_[0], cap_under_[in_], cap_under_[if_], 0.0], "footDeg": foot_, "topDeg": top_}
    # The wall's own room in the picture. Seen from the ball's middle the wall is under a degree wide: by direction
    # alone its paint (his disc's dark runs some way up it) would be two texels. So the picture is drawn with the
    # wall unrolled: each of his points keeps its angle about the axis, and its angle FROM the axis grows by the
    # wall's height as an arc on the ball, in the share of the wall's rise that the point has climbed (none on the
    # disc, all of it on the white); near the wall each slice is first slid onto the circle, fading out to
    # slideFadeDeg either side. The cap's rings take their places in the picture by the same rule.
    r_foot = white_r + float(under_[if_]); extra_ = float(np.degrees((white_r - r_foot) / R_new))
    vT_ = H_[T_] - c; rT_ = np.linalg.norm(vT_, axis=2); dT_ = (vT_ / rT_[..., None]) @ Qw
    rhoT_ = np.degrees(np.arccos(np.clip(dT_[..., 2], -1, 1))); offT_ = np.interp(np.degrees(np.arctan2(dT_[..., 0], -dT_[..., 1])), found[:, 0], w_off)
    baseT_ = rhoT_ - offT_ * np.clip(1 - np.abs(rhoT_ - offT_ - alpha_w) / RL["slideFadeDeg"], 0, 1)
    shareT_ = np.where(baseT_ >= alpha_w + RL["wallPaintWithinDeg"], 1.0, np.where(baseT_ <= alpha_w - RL["wallPaintWithinDeg"], 0.0, np.clip((rT_ - r_foot) / (white_r - r_foot), 0, 1)))
    rpT_ = np.radians(baseT_ + extra_ * shareT_); phT_ = np.arctan2(dT_[..., 1], dT_[..., 0])
    dP_ = np.stack([np.sin(rpT_) * np.cos(phT_), np.sin(rpT_) * np.sin(phT_), np.cos(rpT_)], -1); relief["extraDeg"] = extra_
    turn_ = float(np.degrees(np.arccos(np.clip(ax_c @ ax_w, -1, 1)))); side_ = ax_w - ax_c * (ax_c @ ax_w)
    BALL_EYES.append({"T": T_, "CO": CO_, "d": dP_, "alpha": alpha, "axc": ax_c @ Qw, "axp": np.array([0.0, 0.0, 1.0]), "alphaP": alpha_w + extra_, "Q": Qw, "quat": [float(x) for x in quat], "relief": relief,
                      "rec": {"discRimTexels": int(len(e_)), "paintedDiscMiddleFromTheBallsFrontDeg": {"up": round(float(np.degrees(np.arcsin(ax_c[1]))), 2), "toHisLeft": round(float(np.degrees(np.arctan2(ax_c[0], ax_c[2]))), 2)},
                              "paintedDiscHalfAngleDeg": round(alpha, 2), "paintedDiscRadiusMm": round(float(R_new * np.sin(np.radians(alpha)) * 1e3), 2), "paintedRimOffTheCircleDeg": {"rms": round(float(np.sqrt((off_ ** 2).mean())), 2), "most": round(float(np.abs(off_).max()), 2)},
                              "wall": {"middleFromTheBallsFrontDeg": {"up": round(float(np.degrees(np.arcsin(ax_w[1]))), 2), "toHisLeft": round(float(np.degrees(np.arctan2(ax_w[0], ax_w[2]))), 2)}, "halfAngleDeg": round(alpha_w, 2),
                                       "slicesRead": int(len(found)), "slicesFromDegToDeg": [float(found[0, 0] - 0.5 * st_), float(found[-1, 0] + 0.5 * st_)], "stepOffTheCircleDeg": {"rms": round(float(np.sqrt((w_off ** 2).mean())), 2), "most": round(float(np.abs(w_off).max()), 2)},
                                       "middleOffThePaintedDiscsDeg": round(turn_, 2), "ofThatToHisLeftAndUpDeg": [round(float(np.degrees(side_[0])), 2), round(float(np.degrees(side_[1])), 2)]},
                              "relief": {"hisPointsRead": int(sec_.sum()), "footAtDeg": round(foot_, 2), "topAtDeg": round(top_, 2), "hisWhiteBesideTheWallMm": round(white_r * 1e3, 2),
                                         "wallsRoomInThePictureDeg": round(extra_, 2), "discMiddleUnderTheWhiteMm": round(float(-under_[0] * 1e3), 2), "grooveUnderTheWhiteMm": round(float(-under_[ig_] * 1e3), 2), "footUnderTheWhiteMm": round(float(-under_[if_] * 1e3), 2)},
                              "hisWhiteMiddleOf255": round(wm, 1), "hisDiscMiddleOf255": round(dm, 1), "restTurnQuaternionXYZW": [round(float(x), 6) for x in quat]}})
REC["eyeballs"]["painted"] = {"how": BK["note"], "left": BALL_EYES[0]["rec"], "right": BALL_EYES[1]["rec"]}
lap("the painted eye: " + json.dumps({"left": BALL_EYES[0]["rec"], "right": BALL_EYES[1]["rec"]}))


def ball_picture(N):
    """both eyes' tiles side by side (his left eye's first), N px each, as a JPEG; and what was filled"""
    D = _ball_dirs(N, BALL_S); k_ = max(1, int(round(N / 128))); st = BK["profileStepDeg"]; HD = BK.get("hidden")
    sheet = np.zeros((N, 2 * N, 3), np.float32); rec = {}
    for i, (E, nm) in enumerate(zip(BALL_EYES, ("left", "right"))):
        t1, c1 = _ball_raster(E["T"], E["CO"], E["d"], N, BALL_S); a_ = E["alphaP"]
        rho = np.degrees(np.arccos(np.clip(D @ E["axp"], -1, 1)))    # the fill's rings run about the disc's middle AS THE PICTURE HOLDS IT: the wall's axis, the slices slid onto its circle and the wall's room added
        inner = ndimage.binary_erosion(c1, iterations=BK["insetPxAt128"] * k_)   # his lid's skin bleeds into the eye's edge texels
        bins = np.arange(0, a_ + BK["profileBeyondDeg"] + st, st); prof = np.zeros((len(bins), 3)); has = np.zeros(len(bins), bool)
        for b, b0 in enumerate(bins):
            m = inner & (rho >= b0) & (rho < b0 + st)
            if m.sum() >= BK["profileLeastTexels"]:
                prof[b] = np.median(t1[m], axis=0); has[b] = True
        white = np.median(t1[inner & (rho > a_ + BK["whiteFromBeyondDeg"])], axis=0); got = np.where(has)[0]
        for b in np.where(~has)[0]:                                    # a ring with too few of his texels takes the nearest ring's that has them
            prof[b] = prof[got[np.argmin(np.abs(got - b))]]
        prof[bins >= a_ + BK["profileBeyondDeg"]] = white
        fi = np.clip(rho / st - 0.5, 0, len(bins) - 1); i0 = np.floor(fi).astype(int); i1 = np.minimum(i0 + 1, len(bins) - 1); f = (fi - i0)[..., None]
        fill = prof[i0] * (1 - f) + prof[i1] * f
        w = np.clip((ndimage.distance_transform_edt(c1) - BK["insetPxAt128"] * k_) / (BK["featherPxAt128"] * k_), 0, 1)[..., None]
        hid = None
        if HD and HD["on"]:
            # What his lid hides (lead's B2300 (3)): his disc is not one colour all round at each distance from its
            # middle (it runs from lighter toward his right to black toward his left, and its dark stands further out
            # on one side than on the other), so the rings' fill met his texels in a straight step at his lid's line,
            # with a hard arc over a toothed one. The hidden half takes his own texels at the mirrored place instead:
            # the same distance from the disc's middle on the same side, over the line across the middle of the tile.
            lw = np.array([0.2126, 0.7152, 0.0722]); deg_px = float(np.degrees(2 * BALL_S / N)); lum_ = t1 @ lw; innerM = inner[::-1]; mir = t1[::-1].copy()
            mid_ = 0.5 * (float(np.median(lum_[inner & (lum_ > BK["lightOver"])])) + float(np.median(lum_[inner & (lum_ < BK["darkUnder"])])))
            # a fleck of his own paint that the dark of the disc closes round is not laid twice: in the mirrored copy it takes the dark beside it
            dk = innerM & (mir @ lw < mid_); hole = ndimage.binary_fill_holes(dk) & ~dk & innerM; lab, nl = ndimage.label(hole)
            if nl:
                big = np.r_[False, ndimage.sum(hole, lab, np.arange(1, nl + 1)) > HD["fleckMostPxAt128"] * k_ * k_]; hole &= ~big[lab]
            hole = ndimage.binary_dilation(hole, iterations=k_) & innerM; n_fleck = int(hole.sum())
            if n_fleck:
                ix = ndimage.distance_transform_edt(hole | ~dk, return_indices=True)[1]; mir[hole] = mir[ix[0][hole], ix[1][hole]]
            # where neither his texel nor a mirrored one stands (the strip at his lid's edge, the corners beyond his opening): the nearest of them, evened away from them, going over to the rings' fill with the distance
            src = np.where(innerM[..., None], mir, t1); dist, ix = ndimage.distance_transform_edt(~(innerM | inner), return_indices=True); near = src[ix[0], ix[1]]
            even = np.dstack([ndimage.gaussian_filter(near[..., c_], HD["evenPxAt128"] * k_) for c_ in range(3)])
            far = np.clip((dist - 2 * BK["insetPxAt128"] * k_) / (BK["featherPxAt128"] * k_), 0, 1)[..., None]; near = near * (1 - far) + even * far
            fill = np.where(innerM[..., None], mir, fill + (near - fill) * np.exp(-dist * deg_px / HD["fadeDeg"])[..., None])
            # at his lid's line the fill is his own texel nearest under it, and goes over to the mirrored texels with the distance from his texels (inside the disc only)
            in_ = a_ - E["relief"]["extraDeg"]; S_ = inner & (rho < in_ - HD["stepRimDeg"]); ds_, ix = ndimage.distance_transform_edt(~S_, return_indices=True); dl = t1[ix[0], ix[1]] - fill
            dl = np.dstack([ndimage.gaussian_filter(dl[..., c_], HD["evenPxAt128"] * k_) for c_ in range(3)])
            fill = np.clip(fill + dl * (np.exp(-ds_ * deg_px / HD["stepFadeDeg"]) * np.clip((in_ - rho) / HD["stepRimDeg"], 0, 1))[..., None], 0, 255)
            hid = {"texelsMirrored": int((innerM & (w[..., 0] < 1)).sum()), "flecksTexelsNotLaidTwice": n_fleck, "hisLidsLineOverTheTilesMiddleDeg": round(float((N / 2 - np.where(c1 & (rho < in_ - HD["stepRimDeg"]))[0].min()) * deg_px), 2)}
        sheet[:, i * N:(i + 1) * N] = fill * (1 - w) + t1 * w
        rec[nm] = {"texelsOfHisPaintedEye": int(c1.sum()), "texelsTakenWhole": int((w[..., 0] >= 1).sum()), "whiteOfTheFill": [round(float(x), 1) for x in white], "discMiddleOfTheFill": [round(float(x), 1) for x in prof[0]]}
        if hid:
            rec[nm]["whatHisLidHides"] = hid
    b_ = io.BytesIO(); Image.fromarray(np.clip(sheet + 0.5, 0, 255).astype(np.uint8)).save(b_, format="JPEG", quality=BK["jpegQuality"], subsampling=0)
    return b_.getvalue(), rec


def ball_cap(BT, segs, bi):
    """the ball's front as one cap about its own +z: a point at the front, then rings: inside the disc at the tier's
    shares of the wall's foot, at the foot, at the wall's top, at the top once more (the white's own points, so that
    the rim is a hard edge: the wall keeps its own facing and the white its own), then the white's. Each ring lies
    under the ball's radius by the disc's own relief; each point's place in the eyes' picture is where it is seen
    from in front, drawn in towards the tile's rim where the tile ends"""
    RV = BALL_EYES[bi]["relief"]; g_, t_ = RV["footDeg"], RV["topDeg"]
    rings = [f_ * g_ for f_ in BT["discRingsOfTheFoot"]] + [g_, t_, t_] + list(BT["whiteRingsDeg"]); cut = len(BT["discRingsOfTheFoot"]) + 1
    assert all(b_ > a_ for k_, (a_, b_) in enumerate(zip(rings, rings[1:])) if k_ != cut) and rings[-1] == K["ballsBackCutBeyondDeg"]
    th = np.radians(np.asarray(rings, dtype=np.float64)); ph = np.arange(segs) * (2 * np.pi / segs)
    d = [np.array([[0.0, 0.0, 1.0]])] + [np.stack([np.sin(t) * np.cos(ph), np.sin(t) * np.sin(ph), np.full(segs, np.cos(t))], 1) for t in th]
    d = np.vstack(d); tr = []
    for s_ in range(segs):
        tr.append([0, 1 + s_, 1 + (s_ + 1) % segs])
    for r_ in range(len(th) - 1):
        if r_ == cut:
            continue
        a = 1 + r_ * segs; b = a + segs
        for s_ in range(segs):
            s1 = (s_ + 1) % segs; tr.append([a + s_, b + s_, b + s1]); tr.append([a + s_, b + s1, a + s1])
    tr = np.array(tr, dtype=np.int64)
    rad = R_new + np.interp(np.degrees(np.arccos(np.clip(d[:, 2], -1, 1))), RV["at"], RV["under"]); P_ = d * rad[:, None]
    fn = np.cross(P_[tr[:, 1]] - P_[tr[:, 0]], P_[tr[:, 2]] - P_[tr[:, 0]]); nr = np.zeros_like(P_)
    for k_ in range(3):
        np.add.at(nr, tr[:, k_], fn)
    nr = unit(nr); assert ((nr * d).sum(1) > 0).all()
    # each ring's place in the picture: its angle from the axis, and past the wall's foot the wall's own room more
    tp = np.r_[0.0, np.repeat(th + np.radians(RV["extraDeg"]) * (np.arange(len(th)) >= cut), segs)]; pa = np.arctan2(d[:, 1], d[:, 0])
    dp = np.stack([np.sin(tp) * np.cos(pa), np.sin(tp) * np.sin(pa), np.cos(tp)], 1)
    m = np.linalg.norm(dp[:, :2], axis=1) / BALL_S; lim = BK["tileRim"]; over = (m > lim) | (dp[:, 2] < 0)
    xy = dp[:, :2] / np.maximum(np.linalg.norm(dp[:, :2], axis=1), 1e-12)[:, None] * np.minimum(m, lim)[:, None]; xy[over] = xy[over] / np.maximum(np.linalg.norm(xy[over], axis=1), 1e-12)[:, None] * lim
    uv = np.stack([(bi + 0.5 + 0.5 * xy[:, 0]) / 2, 0.5 - 0.5 * xy[:, 1]], 1)
    return P_, nr, tr, uv, [round(float(x), 2) for x in rings], [round(float(x) * 1e3, 2) for x in rad[1::segs]]


film = old_head(OLD_FILM); rough = old_head(OLD_ROUGH)
balls_old = [np.array(film["node"]["eyeball_L"]["translation"]), np.array(film["node"]["eyeball_R"]["translation"])]
LO = json.load(open(os.path.join(HERE, K["landmarks"]["old"]))); LH = json.load(open(os.path.join(HERE, K["landmarks"]["his"])))
pairs = [(i, a, b) for i, (a, b) in enumerate(zip(LO["placesM"], LH["placesM"])) if i < 468 and a is not None and b is not None and i not in set(K["landmarks"]["leftOut"])]
lm_src = np.array([a for _, a, _ in pairs]); lm_dst = np.array([b for _, _, b in pairs])
# The pairs are sieved: a pair that a very even bend through the others misses by much is a place the finder put on two
# different things (the nose's edge on one head, the cheek behind it on the other) and is left out.
lm_keep = np.ones(len(lm_src), dtype=bool)
for _ in range(K["landmarks"]["sieveRounds"]):
    f_ = RBFInterpolator(lm_src[lm_keep] * 10.0, (lm_dst - lm_src)[lm_keep] * 10.0, kernel=K["kernel"], smoothing=K["landmarks"]["sieveSmoothing"], degree=1)
    r_ = np.linalg.norm(f_(lm_src * 10.0) / 10.0 - (lm_dst - lm_src), axis=1)
    lm_keep = r_ < max(K["landmarks"]["sieveAtLeastM"], K["landmarks"]["sieveTimesMiddle"] * np.median(r_[lm_keep]))
REC["landmarks"] = {"pairs": int(len(lm_src)), "kept": int(lm_keep.sum()), "leftOutBySieve": [int(pairs[i][0]) for i in np.where(~lm_keep)[0]]}
lm_src, lm_dst = lm_src[lm_keep], lm_dst[lm_keep]
lips_old = np.mean([LO["placesM"][13], LO["placesM"][14]], axis=0)
for Hd in (film, rough):
    Hd["st"], Hd["lid"] = shows(Hd, balls_old, lips_old)
lap("old film head: %d points; show %d, in the eye openings %d, behind the lips %d, skin under the hair %d, the mouth's parts %d; lids %d" % ((len(film["P"]),) + tuple(int((film["st"] == k_).sum()) for k_ in range(5)) + (int(film["lid"].sum()),)))

# ---- the bend of space
S_ = 10.0                                                                # the bend is solved in tenths of a metre
fP, fN, fst = film["P"], unit(film["N"]), film["st"]
vis = np.where(fst == 0)[0]
# farthest-point choice of the points the bend is asked at
ch = [int(vis[0])]; dmin = np.linalg.norm(fP[vis] - fP[ch[0]], axis=1)
for _ in range(K["askedPoints"] - 1):
    k_ = int(np.argmax(dmin)); ch.append(int(vis[k_])); dmin = np.minimum(dmin, np.linalg.norm(fP[vis] - fP[vis[k_]], axis=1))
ch = np.array(ch)
is_hair = film["part"][ch] == 6
sub = np.arange(0, len(A_P), K["nearestEvery"])
sub = np.unique(np.r_[sub, np.arange(len(H_), len(A_P))])
t_hair = sub[A_K[sub] == 2]; t_skin = sub[(A_K[sub] != 2) & (A_K[sub] != 5) & (A_K[sub] != 7)]
tr_h, tr_s = cKDTree(A_P[t_hair]), cKDTree(A_P[t_skin])
# fixed: the ring at the neck's foot stays; the eyeballs' fronts go to the new eyeballs
ring = np.where((film["part"] == 0) & (fP[:, 1] < K["ringStaysUnderYM"]))[0]
g = np.array([[np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)] for a in np.radians([0, 20, 40, 60]) for b in np.radians(np.arange(0, 360, 45))])
cap_src = np.vstack([c + R_old * g for c in balls_old]); cap_dst = np.vstack([c + R_new * g for c in balls_new])


def bend_of(src, dst, smooth):
    f = RBFInterpolator(src * S_, (dst - src) * S_, kernel=K["kernel"], smoothing=smooth, degree=1)
    return lambda X: np.vstack([f(X[c0:c0 + 4000] * S_) for c0 in range(0, len(X), 4000)]) / S_


base_src = np.vstack([lm_src, cap_src, fP[ring[::K["ringEvery"]]]]); base_dst = np.vstack([lm_dst, cap_dst, fP[ring[::K["ringEvery"]]]])
base_sm = np.r_[np.full(len(lm_src), K["smoothing"]["landmarks"]), np.full(len(cap_src), K["smoothing"]["eyeballs"]), np.full(len(ring[::K["ringEvery"]]), K["smoothing"]["ring"])]
D = bend_of(base_src, base_dst, base_sm)
steps = []
for r_, (sm, reach) in enumerate(zip(K["smoothing"]["nearest"], K["nearestReachM"])):
    X = fP[ch] + D(fP[ch]); tgt = np.zeros_like(X); ok = np.zeros(len(ch), dtype=bool)
    for m_, tr, ti in ((is_hair, tr_h, t_hair), (~is_hair, tr_s, t_skin)):
        ii = np.where(m_)[0]
        d, nb = tr.query(X[ii], k=8, workers=-1)
        fits = ((A_N[ti[nb]] * fN[ch[ii]][:, None, :]).sum(2) > K["facingAgrees"]) & (d < reach)
        firstfit = np.argmax(fits, axis=1); has = fits.any(1)
        q = ti[nb[np.arange(len(ii)), firstfit]]
        # onto the plane through his nearest place, so the points keep their spacing along the surface
        tgt[ii] = X[ii] - ((X[ii] - A_P[q]) * A_N[q]).sum(1)[:, None] * A_N[q]; ok[ii] = has
    ok &= fP[ch][:, 1] >= K["ringStaysUnderYM"]
    off_ = np.linalg.norm(tgt[ok] - X[ok], axis=1)
    steps.append({"asked": int(len(ch)), "found": int(ok.sum()), "offBeforeMm": {"middle": round(float(np.median(off_) * 1e3), 2), "p95": round(float(np.percentile(off_, 95) * 1e3), 2)}, "smoothing": sm, "reachMm": reach * 1e3})
    lap("bend step %d: " % r_ + json.dumps(steps[-1]))
    D = bend_of(np.vstack([base_src, fP[ch[ok]]]), np.vstack([base_dst, tgt[ok]]), np.r_[base_sm, np.full(int(ok.sum()), sm)])
REC["bend"] = {"landmarkPairs": int(len(lm_src)), "eyeballFrontPlaces": int(len(cap_src)), "ringPlaces": int(len(ring[::K["ringEvery"]])), "kernel": K["kernel"], "steps": steps}


def jacobian(X, h=5e-4):
    J = np.zeros((len(X), 3, 3))
    for a in range(3):
        e = np.zeros(3); e[a] = h
        J[:, :, a] = (D(X + e) - D(X - e)) / (2 * h)
    return J + np.eye(3)[None]


def lay(Hd, name):
    """one tier's points onto his surface."""
    P, N, part, st, lid = Hd["P"], unit(Hd["N"]), Hd["part"], Hd["st"], Hd["lid"]
    X = P + D(P)
    Hd["X"] = X.copy()
    J = jacobian(P)
    Nw = unit(np.einsum("nij,nj->ni", np.linalg.inv(J).transpose(0, 2, 1), N))
    out_kind = np.ones(len(P), dtype=np.int8)
    groups = [(np.where((st == 0) & ~lid)[0], tree_A, None), (np.where((st == 0) & lid)[0], tree_ne, not_eye), (np.where(st == 3)[0], tree_A, None)]

    on_line = np.zeros(len(P), dtype=bool)

    def press(Z0, rounds, reach):
        """along each point's own bent facing to his surface: the step toward his nearest place, its part along the facing
        only, taken again from where it lands; so the points keep their places beside each other. Lids only onto what is
        not his painted eye."""
        Z = Z0.copy(); got = np.zeros(len(P), dtype=bool)
        for ii, tr, ti in groups:
            if not len(ii):
                continue
            for it in range(rounds):
                d, nb = tr.query(Z[ii], k=6, workers=-1)
                q0 = nb if ti is None else ti[nb]
                fits = ((A_N[q0] * Nw[ii][:, None, :]).sum(2) > K["facingAgrees"]) & (d < K["pressReachM"])
                firstfit = np.argmax(fits, axis=1); ok_ = fits.any(1) | (d[:, 0] < K["pressReachM"])
                sl_ = on_line[ii]                                           # a point the lid line moved: to his nearest place, along his surface's own facing there
                q = np.where(sl_, q0[:, 0], q0[np.arange(len(ii)), firstfit]); ok_ = ok_ | (sl_ & (d[:, 0] < K["pressReachM"]))
                dirs = np.where(sl_[:, None], A_N[q], Nw[ii])
                cs = (dirs * A_N[q]).sum(1)
                along = ((A_P[q] - Z[ii]) * A_N[q]).sum(1) / np.maximum(np.abs(cs), K["pressSlant"]) * np.where(cs < 0, -1.0, 1.0)
                along = np.clip(along, -reach, reach)
                Z[ii[ok_]] += (dirs * along[:, None])[ok_]
                got[ii[ok_]] = True; out_kind[ii[ok_]] = A_K[q[ok_]]
        return Z, got

    def carried(res, got):
        """the rest (in the eye openings, behind the lips, the mouth's parts, any point with no place found): the mean of the nearest pressed points' steps."""
        src = np.where(got & (st == 0))[0]; rest = np.where(~got | (st == 1) | (st == 2) | (st == 4))[0]
        d, nb = cKDTree(P[src]).query(P[rest], k=K["carriedByNearest"])
        wt = 1.0 / np.maximum(d, 1e-6) ** 2; wt /= wt.sum(1, keepdims=True)
        res = res.copy(); res[rest] = (res[src][nb] * wt[:, :, None]).sum(1) * np.exp(-d[:, :1] / K["carriedFadeM"])
        return res
    # the skin's and hair's own net, one knot a place, to even the press's steps over
    outer = np.isin(part, (0, 6))
    _, winv = np.unique(np.round(P, 6), axis=0, return_inverse=True); winv = winv.reshape(-1); nW = int(winv.max()) + 1
    to_ = Hd["tri"][outer[Hd["tri"][:, 0]]]; ew = np.unique(np.sort(winv[np.r_[to_[:, [0, 1]], to_[:, [1, 2]], to_[:, [2, 0]]]], axis=1), axis=0); ew = ew[ew[:, 0] != ew[:, 1]]
    Aw = coo_matrix((np.ones(len(ew) * 2), (np.r_[ew[:, 0], ew[:, 1]], np.r_[ew[:, 1], ew[:, 0]])), shape=(nW, nW)).tocsr(); degw = np.maximum(np.asarray(Aw.sum(1)).ravel(), 1)
    cntw = np.maximum(np.bincount(winv, minlength=nW), 1)

    def evened(res, n):
        rw = np.stack([np.bincount(winv, weights=res[:, c], minlength=nW) for c in range(3)], 1) / cntw[:, None]
        for _ in range(n):
            rw = 0.5 * rw + 0.5 * (Aw @ rw) / degw[:, None]
        out = res.copy(); out[outer] = rw[winv[outer]]
        return out
    def pressed(X):
        Z, got = press(X, K["pressRounds"], K["pressReachM"])
        res = carried(Z - X, got)
        # The press's steps are evened over the net and the press taken again with a shorter reach. MEASURED on the film tier
        # without this: 1,287 of 30,551 showing triangles turned over by the press (ears, hair, the brows' inner ends).
        for reach in K["pressAgainReachM"]:
            res = evened(res, K["pressEvenings"])
            Z, g2 = press(X + res, 1, reach)
            got = got | g2
            res = carried(Z - X, got)
        return res, got

    # The lids' edges onto his painted lid line (lead's B1185 (1)). The opening of this net, read from the front as the
    # eyeball's part no skin lies before, is drawn onto his painted eye's outline: about the middle of his opening, a
    # point inside this net's opening moves along its ray by his radius over this net's; a point outside by his radius
    # less this net's, fading to nothing lidLine.reachM further out. Across and up only; the press then lays the
    # points on his surface again, and the step is taken lidLine.passes times from where the press left the edge.
    skin_t = Hd["tri"][(part[Hd["tri"]] == 0).all(1)]

    def opening_line(Yc, c, c0):
        Yb = Yc.copy(); v = Yb - c; r = np.linalg.norm(v, axis=1); m_ = (r < R_new + K["lidClearM"]) & (part == 0)
        Yb[m_] = c + v[m_] / r[m_, None] * (R_new + K["lidClearM"])
        cen = Yb[skin_t].mean(1); rho2 = ((cen[:, :2] - c[:2]) ** 2).sum(1)
        t = skin_t[(np.abs(cen[:, :2] - c0).max(1) < 0.05) & (cen[:, 2] > c[2]) & ((rho2 >= R_new ** 2) | (cen[:, 2] > c[2] + np.sqrt(np.maximum(R_new ** 2 - rho2, 0)) - 1e-5))]
        A_ = np.r_[Yb[t[:, 0], :2], Yb[t[:, 1], :2], Yb[t[:, 2], :2]]; B_ = np.r_[Yb[t[:, 1], :2], Yb[t[:, 2], :2], Yb[t[:, 0], :2]]
        return first_or_last_crossing(c0, A_, B_, False)

    def chains(c0, r):
        """an outline (radius at each angle) as its upper and its lower run from the corner of least x to the corner of
        most x, each lidLine.places places evenly along the run's own length"""
        q = c0 + LL_DIR * r[:, None]; a_, b_ = int(np.argmin(q[:, 0])), int(np.argmax(q[:, 0])); n_ = len(q)
        out = []
        for run in (np.arange(b_, b_ + (a_ - b_) % n_ + 1) % n_, np.arange(a_, a_ + (b_ - a_) % n_ + 1) % n_):   # angles rise: from most x over the top to least x; from least x under to most x
            pts = q[run]
            if pts[0, 0] > pts[-1, 0]:
                pts = pts[::-1]
            l_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; t_ = np.linspace(0, l_[-1], LL["places"])
            out.append(np.stack([np.interp(t_, l_, pts[:, 0]), np.interp(t_, l_, pts[:, 1])], 1))
        return out

    def lid_step(Yc, Xc):
        step = np.zeros_like(Xc); off = []; lines = []
        for c, c0, rh in zip(balls_new, LL_C0, LL_HIS):
            ro = opening_line(Yc, c, c0)
            ok_ = np.isfinite(ro) & (ro < 0.05) & (rh > 0)
            ro = np.where(ok_, ro, rh)
            off.append(rh - ro); lines.append(ro)
            mine = np.vstack(chains(c0, ro)); his_ = np.vstack(chains(c0, rh)); d_ = his_ - mine
            v = Yc[:, :2] - c0; r = np.linalg.norm(v, axis=1); near = np.where((r < 0.06) & (Yc[:, 2] > c[2] - LL["behindM"]) & (r > 1e-9))[0]
            a = np.arctan2(v[near, 1], v[near, 0]) % (2 * np.pi) / (2 * np.pi) * LL["angles"]; i0 = np.floor(a).astype(int) % LL["angles"]; i1 = (i0 + 1) % LL["angles"]; f_ = a - np.floor(a)
            ro_p = ro[i0] * (1 - f_) + ro[i1] * f_
            dd = np.linalg.norm(Yc[near, None, :2] - mine[None, :, :], axis=2)
            wt = 1.0 / (dd ** 2 + LL["blendM"] ** 2) ** 2; wt /= wt.sum(1, keepdims=True)
            t_ = np.clip(np.where(r[near] <= ro_p, 0.0, dd.min(1) / LL["reachM"]), 0, 1)
            step[near, :2] = (wt @ d_) * ((1 - t_) ** 2 * (1 + 2 * t_))[:, None]
        return step, off, lines
    Hd["lidLine"] = {"offBeforeMm": [], "pointsMoved": 0}
    res, got = pressed(X)
    for pass_ in range(LL["passes"]):
        step, off, lines = lid_step(X + res, X)
        if pass_ == 0:
            lines_first = lines
        Hd["lidLine"]["offBeforeMm"].append([{"middleOfTheSizes": round(float(np.median(np.abs(o_)) * 1e3), 2), "p95": round(float(np.percentile(np.abs(o_), 95) * 1e3), 2), "most": round(float(np.abs(o_).max() * 1e3), 2)} for o_ in off])
        on_line |= np.linalg.norm(step, axis=1) > LL["slidOverM"]
        X = X + step; Hd["lidLine"]["pointsMoved"] = max(Hd["lidLine"]["pointsMoved"], int((np.linalg.norm(step, axis=1) > 1e-5).sum()))
        res, got = pressed(X)
    off = lid_step(X + res, X)[1]
    Hd["lidLine"]["offAfterMm"] = [{"middleOfTheSizes": round(float(np.median(np.abs(o_)) * 1e3), 2), "p95": round(float(np.percentile(np.abs(o_), 95) * 1e3), 2), "most": round(float(np.abs(o_).max() * 1e3), 2)} for o_ in off]
    res_before_dip = res.copy()
    ii = groups[2][0]
    if len(ii):
        # skin under the hair: under his surface by a little, more the deeper it lies under the hair
        shown = np.where(st == 0)[0]
        dd, _ = cKDTree(P[shown][part[shown] == 0]).query(P[ii])
        res[ii] -= Nw[ii] * (K["underHairDipM"] * np.clip(dd / K["underHairDipOverM"], 0, 1))[:, None]
    # the hair's shell stands a hair over his surface
    hair = (part == 6) & got
    res[hair] += Nw[hair] * K["hairLiftM"]
    # the ring at the neck's foot stays where the body's collar was built round it
    w = np.clip((P[:, 1] - K["ringStaysUnderYM"]) / K["ringBlendM"], 0, 1)
    res *= w[:, None]; X = P + (X - P) * w[:, None]
    Y = X + res
    Ypre = Y.copy()                                                     # before the push out of the eyeballs
    # nothing of the skin inside an eyeball
    pushed = 0
    for c in balls_new:
        v = Y - c; r = np.linalg.norm(v, axis=1); m = (r < R_new + K["lidClearM"]) & (part == 0)
        Y[m] = c + v[m] / r[m, None] * (R_new + K["lidClearM"]); pushed += int(m.sum())
    # no showing triangle above the neck line turned over against the old head's (lead's B1083 B: on a lid a turned
    # triangle is a dark speck at the laugh; on the hair's one-sided shell it is a hole). The press turns them
    # (MEASURED on film: 1 after the bend, 209 after the press and the push out of the eyeballs). Round by round,
    # where one is turned: what the eyeballs' push itself turned slides toward its neighbours' middle and is pushed
    # out again; the rest have the press's steps of their points and of the points round them (unturn.rings rings,
    # one more for every two rounds a triangle stays turned, unturn.ringsMost at most) taken from the steps round
    # those (each the mean of its neighbours'), so the points leave his surface there; and a sliver still turned
    # after unturn.sliverAfterRounds has its point over its longest side take that side's step. Left alone: a
    # triangle the bend itself turned (no step of the press mends it), the triangles under unturn.notUnderYM (the
    # neck: the lead's ruling waits on the collar), and every point the neck's ring holds.
    U = K["unturn"]; tsh_ = Hd["tri"][(st[Hd["tri"]] == 0).all(1)]; f0_ = np.cross(P[tsh_[:, 1]] - P[tsh_[:, 0]], P[tsh_[:, 2]] - P[tsh_[:, 0]])
    turned_ = lambda Q_: (np.cross(Q_[tsh_[:, 1]] - Q_[tsh_[:, 0]], Q_[tsh_[:, 2]] - Q_[tsh_[:, 0]]) * f0_).sum(1) < 0
    knots_ = lambda Q_: np.stack([np.bincount(winv, weights=Q_[:, c], minlength=nW) for c in range(3)], 1) / cntw[:, None]

    def out_of_the_balls(Q_):
        Q_ = Q_.copy()
        for c in balls_new:
            v = Q_ - c; r = np.linalg.norm(v, axis=1); m = (r < R_new + K["lidClearM"]) & (part == 0)
            Q_[m] = c + v[m] / r[m, None] * (R_new + K["lidClearM"])
        return Q_
    wt_ = ~turned_(X) & (P[tsh_].mean(1)[:, 1] > U["notUnderYM"]); held_w = np.bincount(winv, weights=(w < 1), minlength=nW) > 0; Y_was = Y.copy(); res_ = Ypre - X; skin_w = np.bincount(winv, weights=(part == 0), minlength=nW) > 0
    # A point the lid line moved stays where the press laid it on his painted line (lead's B1185 (1), (5)): the unturn
    # holds it, and a triangle with such a point is not unturned by moving points; where it lies turned
    # with its points within unturn.rewindWithinM of his surface its winding is turned instead.
    line_w = np.bincount(winv, weights=on_line, minlength=nW) > 0; held_w |= line_w; of_line = line_w[winv[tsh_]].any(1); wt_all = wt_.copy(); wt_ &= ~of_line
    region = np.zeros(nW, dtype=bool); slid = np.zeros(nW, dtype=bool); stuck = np.zeros(len(tsh_), dtype=np.int64)
    low_ = P[tsh_].mean(1)[:, 1] <= U["notUnderYM"]
    unturned = {"turnedBefore": int((turned_(Y) & wt_).sum()), "rounds": 0, "turnedByTheBendLeftAlone": int(turned_(X).sum()), "turnedUnderTheNeckLineBefore": int((turned_(Y) & low_).sum())}
    for rnd in range(U["rounds"]):
        pre = turned_(X + res_) & wt_; Y = out_of_the_balls(X + res_)
        for _ in range(U["slideRounds"]):
            b_ = turned_(Y) & wt_ & ~pre
            if not b_.any():
                break
            sl = np.zeros(nW, dtype=bool); sl[winv[tsh_[b_]].ravel()] = True; sl &= skin_w & ~line_w; slid |= sl
            Yw = knots_(Y); Yw[sl] = 0.5 * Yw[sl] + 0.5 * ((Aw @ Yw) / degw[:, None])[sl]
            m = sl[winv] & outer; Y[m] = Yw[winv[m]]; Y = out_of_the_balls(Y)
        m = slid[winv] & outer; res_[m] = Y[m] - X[m]
        b_ = turned_(Y) & wt_
        if not b_.any():
            break
        unturned["rounds"] = rnd + 1; stuck[b_] += 1
        for k_ in np.unique(stuck[b_]):
            new = np.zeros(nW, dtype=bool); new[winv[tsh_[b_ & (stuck == k_)]].ravel()] = True
            for _ in range(min(U["rings"] + (int(k_) - 1) // 2, U["ringsMost"])):
                new |= (Aw @ new.astype(np.float64)) > 0
            region |= new
        region &= ~held_w
        rw = knots_(res_)
        for _ in range(U["evenings"]):
            rw[region] = ((Aw @ rw) / degw[:, None])[region]
        m = region[winv] & outer; res_[m] = rw[winv[m]]
        for t_ in np.where(b_ & (stuck >= U["sliverAfterRounds"]))[0]:
            q_ = X[tsh_[t_]]; L_ = [np.linalg.norm(q_[(i_ + 1) % 3] - q_[(i_ + 2) % 3]) for i_ in range(3)]; i_ = int(np.argmax(L_))
            ia, ib, ic = tsh_[t_][(i_ + 1) % 3], tsh_[t_][(i_ + 2) % 3], tsh_[t_][i_]
            tt = np.clip(((X[ic] - X[ia]) @ (X[ib] - X[ia])) / max(L_[i_] ** 2, 1e-18), 0, 1)
            if not line_w[winv[ic]]:
                res_[(winv == winv[ic]) & outer] = (1 - tt) * res_[ia] + tt * res_[ib]
    Y = out_of_the_balls(X + res_); mvd_ = np.linalg.norm(Y - Y_was, axis=1)
    unturned.update({"turnedAfter": int((turned_(Y) & wt_).sum()), "pointsMoved": int((mvd_ > 1e-7).sum()), "movedMostMm": round(float(mvd_.max() * 1e3), 2), "movedMiddleMm": round(float(np.median(mvd_[mvd_ > 1e-7]) * 1e3), 2) if (mvd_ > 1e-7).any() else 0.0})
    unturned["turnedUnderTheNeckLineAfter"] = int((turned_(Y) & low_).sum()); unturned["turnedByTheBendAndStillTurned"] = int((turned_(Y) & turned_(X)).sum())
    lf_ = np.where(turned_(Y) & wt_)[0]; im_ = int(np.argmax(mvd_))
    unturned["stillTurnedAtMmAndItsHairPoints"] = [[round(float(v_ * 1e3), 1) for v_ in Y[tsh_[t_]].mean(0)] + [int((part[tsh_[t_]] == 6).sum())] for t_ in lf_]
    unturned["mostMovedAtMmAndItsPart"] = [round(float(v_ * 1e3), 1) for v_ in Y[im_]] + [int(part[im_])]
    unturned["movedOver3Mm"] = int((mvd_ > 0.003).sum()); unturned["hairMovedOver3Mm"] = int(((mvd_ > 0.003) & (part == 6)).sum())
    rew_rows = np.zeros(len(Hd["tri"]), dtype=bool)
    tl_ = np.where(turned_(Y) & wt_all & of_line)[0]; unturned["turnedWithPointsOnTheLidLine"] = int(len(tl_)); rewound = 0
    if len(tl_):
        # such a triangle lies on his surface along his painted line; what tells whether it shows its back is his
        # surface's own facing there, not the old head's (a lid's rim that faced up may rightly face forward now)
        q_ = Y[tsh_[tl_]]; fn_ = unit(np.cross(q_[:, 1] - q_[:, 0], q_[:, 2] - q_[:, 0])); hn_ = unit(A_N[tree_A.query(q_.reshape(-1, 3))[1]].reshape(-1, 3, 3).sum(1))
        dot_ = (fn_ * hn_).sum(1); back_ = dot_ < 0; rows_ = np.where((st[Hd["tri"]] == 0).all(1))[0][tl_[back_]]
        Hd["tri"][rows_] = Hd["tri"][rows_][:, [0, 2, 1]]; rewound = int(back_.sum()); rew_rows[rows_] = True
        unturned["ofThoseTheirFacingAlongHisSurfaces"] = [round(float(v_), 2) for v_ in dot_]
        unturned["ofThoseAtMm"] = [[round(float(v_ * 1e3), 1) for v_ in c_] for c_ in q_.mean(1)]
    unturned["ofThoseTheWindingTurned"] = rewound; unturned["ofThoseFacingAsHisSurfaceLeftAsTheyAre"] = int(len(tl_)) - rewound
    if os.environ.get("LAY_DUMP"):
        np.savez(os.environ["LAY_DUMP"] + "_" + name + ".npz", P=P, X=X, Ypre=Ypre, Ywas=Y_was, Y=Y, tsh=tsh_, turned=turned_(Y) & wt_, turnedWas=turned_(Y_was) & wt_, st=st, part=part, lid=lid, tri=Hd["tri"], winv=winv, got=got)
    # the mouth's parts and the skin behind the lips stay under his surface
    inn = np.where((st == 4) | (st == 2))[0]
    d, nb = tree_A.query(Y[inn]); sd = ((Y[inn] - A_P[nb]) * A_N[nb]).sum(1)
    need = np.where(st[inn] == 4, K["mouthUnderM"], K["lipBackUnderM"])
    m = (d < 0.02) & (sd > -need)
    Y[inn[m]] -= A_N[nb[m]] * (sd[m] + need[m])[:, None]
    off = np.linalg.norm(res, axis=1)
    tri_ = Hd["tri"]; tsh = tri_[(st[tri_] == 0).all(1)]
    f0 = np.cross(P[tsh[:, 1]] - P[tsh[:, 0]], P[tsh[:, 2]] - P[tsh[:, 0]])
    rw_ = rew_rows[(st[tri_] == 0).all(1)]                              # a triangle whose winding was turned faces as the old head's did when its points' order is against the old order
    turned = {k_: int((((np.cross(Q_[tsh[:, 1]] - Q_[tsh[:, 0]], Q_[tsh[:, 2]] - Q_[tsh[:, 0]]) * f0).sum(1) < 0) ^ (rw_ & r_)).sum()) for k_, Q_, r_ in (("afterTheBend", Hd["X"], False), ("afterThePress", Y, True))}
    rec = {"points": int(len(P)), "showingTriangles": int(len(tsh)), "showingTrianglesTurnedOver": turned, "pressedOntoHisSurface": int((got & ((st == 0) | (st == 3))).sum()), "noPlaceFound": int((~got & ((st == 0) | (st == 3))).sum()),
           "pressStepMm": {"middle": round(float(np.median(off[got]) * 1e3), 2), "p95": round(float(np.percentile(off[got], 95) * 1e3), 2), "most": round(float(off[got].max() * 1e3), 2)},
           "skinPushedOutOfTheEyeballs": pushed, "turnedOverUnturned": unturned, "mouthPointsPushedUnderHisSurface": int(m.sum()),
           "show": int((st == 0).sum()), "inTheEyeOpenings": int((st == 1).sum()), "behindTheLips": int((st == 2).sum()), "skinUnderTheHair": int((st == 3).sum()), "mouthParts": int((st == 4).sum())}
    Hd["lidLine"]["offOfTheLaidEdgeMm"] = [{"middleOfTheSizes": round(float(np.median(np.abs(o_)) * 1e3), 2), "p95": round(float(np.percentile(np.abs(o_), 95) * 1e3), 2), "most": round(float(np.abs(o_).max() * 1e3), 2), "mean": round(float(o_.mean() * 1e3), 2)} for o_ in lid_step(Y, Y)[1]]
    rec["lidLine"] = Hd["lidLine"]
    # the shapes: each move through the bend's local frame; the hair's own shell stays still (skin that lies on his
    # painted hair or cloth moves as the old head's skin did: stilled, it tore from its neighbours)
    still_pts = part == 6
    # the bend's local frame evened over the skin's net (shapeFrameEvenings rounds), so that two neighbours carry one
    # move alike. MEASURED on the film tier without this: 14 skin edges at the chin whose two ends part by over 4 mm in
    # jawOpen where the old head's parted by under 1.5 mm.
    Jw = np.stack([np.bincount(winv, weights=J.reshape(-1, 9)[:, c], minlength=nW) for c in range(9)], 1) / cntw[:, None]
    for _ in range(K["shapeFrameEvenings"]):
        Jw = 0.5 * Jw + 0.5 * (Aw @ Jw) / degw[:, None]
    Js = J.copy(); Js[outer] = Jw[winv[outer]].reshape(-1, 3, 3)
    tg = []; zeroed = 0; most_zeroed = 0.0; left_out = 0; stored = 0
    eo = np.unique(np.sort(np.r_[tri_[:, [0, 1]], tri_[:, [1, 2]], tri_[:, [2, 0]]], axis=1), axis=0); torn = {}; most_move = [0.0, 0.0]
    # the lids at the laugh (lead's B1069 (3), the bar by B1097 (1): F2's own, at the laugh's peak the gap at the ball's
    # middle 0.33 to 0.45 of the iris's width with 0.55 to 0.70 of the closing from the lower lid). eyeSquint and
    # cheekSquint each turn the lower lid up round its eyeball's middle, on the ball's own curve, by the field of
    # eyeSquint's own rise (1 where it rises most; evened lidRise.evenings times over the net so no point lags its
    # neighbours), so the lid rises with the cheek; and they leave the upper lid where it is (held: whole where the
    # blink carries a point down by upperLidHeldOverM or more), the upper lid's drop at the laugh being the player's
    # eyeBlink and eyeLookDown. MEASURED on the film tier without any of this: at the laugh's largest jawOpen the gap
    # is 8.45 mm (0.39 of the iris's 21.73 mm) with 0.40 of the closing from the lower lid.
    lid_rise = {}; lid_held = {}; lid_ang = {}; lid_v = {}; lid_win = {}; lid_c = {}
    for side, c in (("Left", balls_new[0]), ("Right", balls_new[1])):
        ix, d_ = Hd["tg"][Hd["names"].index("eyeSquint" + side)]
        dy = np.zeros(len(P)); dy[ix] = np.einsum("nij,nj->ni", Js[ix], d_)[:, 1]
        v = Y - c
        # only the lid and the bag under it: whole down to underDeg[0] under the ball's level (seen from its middle),
        # none under underDeg[1]; whole within reachM[0] of the middle, none beyond reachM[1]
        el = np.degrees(np.arctan2(v[:, 1], np.maximum(v[:, 2], 1e-6))); r_ = np.linalg.norm(v, axis=1)
        ramp = lambda x_: (lambda t_: t_ * t_ * (3 - 2 * t_))(np.clip(x_, 0, 1))
        win = ramp((el - K["lidRise"]["underDeg"][1]) / (K["lidRise"]["underDeg"][0] - K["lidRise"]["underDeg"][1])) * ramp((K["lidRise"]["reachM"][1] - r_) / (K["lidRise"]["reachM"][1] - K["lidRise"]["reachM"][0]))
        low = (part == 0) & (v[:, 2] > 0) & (v[:, 1] < 0) & (dy > 0)
        w = np.where(low, dy * win, 0.0); w /= w.max()
        ww = np.bincount(winv, weights=w, minlength=nW) / cntw
        for _ in range(K["lidRise"]["evenings"]):
            ww = 0.5 * ww + 0.5 * (Aw @ ww) / degw
        w = ww[winv] / ww.max()
        ix, d_ = Hd["tg"][Hd["names"].index("eyeBlink" + side)]
        held = np.zeros(len(P)); held[ix] = ramp(-np.einsum("nij,nj->ni", Js[ix], d_)[:, 1] / K["lidRise"]["upperLidHeldOverM"])
        for nm_ in ("eyeSquint", "cheekSquint"):
            lid_ang[nm_ + side] = K["lidRise"][nm_ + "M"] * K["lidRise"]["tierGain"][name][side] / R_new * w; lid_held[nm_ + side] = held
        lid_v[side] = v; lid_win[side] = win; lid_c[side] = c

    def lid_turned(k_):                                                # the lid turned up round its eyeball's middle by its angle
        v = lid_v[k_[-4:] if k_.endswith("Left") else k_[-5:]]; ca, sa = np.cos(lid_ang[k_]), np.sin(lid_ang[k_])
        e = np.zeros((len(P), 3)); e[:, 1] = v[:, 1] * ca + v[:, 2] * sa - v[:, 1]; e[:, 2] = -v[:, 1] * sa + v[:, 2] * ca - v[:, 2]
        return e
    # The blink closes the opening as it now lies on his painted line (lead's B1185 (1): "the blink must close the eye at
    # 1"). Every move of eyeBlink is multiplied by a share that goes with its point's place across the eye: the
    # opening's height now over its height before the lids' edges were drawn onto his line, place for place along the
    # two outlines' runs (read where the old height is over blink.heightsOverM, the ends' shares carried outward,
    # evened over blink.evenPlaces places, kept within blink.shareWithin); times one number an eye, by which the
    # shape's two edges (the skin within blink.edgeWithinM of the opening's outline that the shape moves: upper down,
    # lower up) meet with blink.meetOverM to spare over the middle blink.middleShare of the opening's width.
    BL = K["blink"]; blink_share = {}; blink_nd = {}; blink_edges = {}; lower_run = {}; rec["blink"] = {}
    tri_skin_ = Hd["tri"][(part[Hd["tri"]] == 0).all(1)]
    for side, c, c0, ro0 in (("Left", balls_new[0], LL_C0[0], lines_first[0]), ("Right", balls_new[1], LL_C0[1], lines_first[1])):
        ix, d_ = Hd["tg"][Hd["names"].index("eyeBlink" + side)]
        by = np.zeros(len(P)); by[ix] = np.einsum("nij,nj->ni", Js[ix], d_)[:, 1]
        ro = opening_line(Y, c, c0); up_, lo_ = chains(c0, ro); up0_, lo0_ = chains(c0, ro0)
        h1_ = up_[:, 1] - lo_[:, 1]; h0_ = up0_[:, 1] - lo0_[:, 1]; okp = h0_ > BL["heightsOverM"]; i0_, i1_ = np.where(okp)[0][[0, -1]]
        rt_ = np.where(okp, h1_ / np.maximum(h0_, 1e-9), 1.0); rt_[:i0_] = rt_[i0_]; rt_[i1_ + 1:] = rt_[i1_]
        rt_ = ndimage.gaussian_filter1d(rt_, BL["evenPlaces"], mode="nearest"); xp_ = 0.5 * (up_[:, 0] + lo_[:, 0]); o_ = np.argsort(xp_)
        cand = np.where((part == 0) & (np.abs(Y[:, :2] - c0).max(1) < 0.05) & (Y[:, 2] > c[2]))[0]
        xs = np.linspace(max(up_[0, 0], lo_[0, 0]), min(up_[-1, 0], lo_[-1, 0]), BL["columns"]); rx_ = np.interp(xs, xp_[o_], rt_[o_])
        hgt = np.interp(xs, up_[:, 0], up_[:, 1]) - np.interp(xs, lo_[:, 0], lo_[:, 1]); trav = np.zeros(len(xs)); edge_n = []
        for ch_, sg_ in ((up_, -1.0), (lo_, 1.0)):
            dd = np.linalg.norm(Y[cand, None, :2] - ch_[None, :, :], axis=2).min(1); e_ = cand[(dd < BL["edgeWithinM"]) & (by[cand] * sg_ > 0)]
            oe_ = np.argsort(Y[e_, 0]); trav += np.interp(xs, Y[e_[oe_], 0], by[e_[oe_]] * sg_); edge_n.append(int(len(e_)))
            if sg_ < 0:
                e_up_ = e_
            else:
                e_lo_ = e_
        mid_ = np.abs(xs - 0.5 * (xs[0] + xs[-1])) < 0.5 * BL["middleShare"] * (xs[-1] - xs[0])
        one_ = float(np.median(((hgt + BL["meetOverM"]) / np.maximum(trav * rx_, 1e-9))[mid_]))
        sh_ = np.clip(rx_ * one_, *BL["shareWithin"]); blink_share[side] = np.interp(Y[:, 0], xs, sh_); im_ = int(np.argmin(np.abs(xs - c[0])))
        nb_ = np.zeros((len(P), 3)); nb_[ix] = np.einsum("nij,nj->ni", Js[ix], d_) * blink_share[side][ix][:, None]
        blink_nd[side] = nb_; blink_edges[side] = (e_up_[np.argsort(Y[e_up_, 0])], e_lo_[np.argsort(Y[e_lo_, 0])], c)
        lower_run[side] = lo_
        if os.environ.get("LAY_DUMP"):
            np.savez(os.environ["LAY_DUMP"] + "_blink_" + name + side + ".npz", xs=xs, hgt=hgt, trav=trav, sh=sh_, up=up_, lo=lo_, by=by, Y=Y, cand=cand, st=st, part=part, lid=lid)
        rec["blink"][side] = {"edgePointsUpperLower": edge_n, "atTheBallsMiddleOpeningMm": round(float(hgt[im_] * 1e3), 2), "openingBeforeTheLidLineMm": round(float(np.interp(c[0], xp_[o_], h0_[o_]) * 1e3), 2), "theShapeCarriedTheEdgesMm": round(float(trav[im_] * 1e3), 2),
                              "theOneNumber": round(one_, 3), "share": round(float(sh_[im_]), 3), "shareLeastMost": [round(float(sh_.min()), 3), round(float(sh_.max()), 3)],
                              "leftAt1OverTheMiddleColumnsMm": [round(float((hgt - sh_ * trav)[mid_].min() * 1e3), 2), round(float((hgt - sh_ * trav)[mid_].max() * 1e3), 2)]}
    # And the eyes are shut at 1 everywhere across them, not over the middle alone (MEASURED before this on the builds
    # of 5de473cf, the hole left in the skin in front of the ball with both eyeBlinks at 1, column by column: rough up
    # to 2.3 mm (left) and 1.5 (right), film 0.6 and 1.6). The hole is read as it is drawn (the run of places down a
    # column at which the ball is in front of every triangle of the skin) with BOTH shapes worn, as the player wears
    # them (each shape moves a few points at the other eye's inner corner, the old head's own); where one is left,
    # that eye's shape is lengthened in that column by the hole plus meetOverM over its two edges' travel there (taken
    # as closeTravelLeastM at least, the lengthening closeMostARound at most; the columns evened over
    # closeEvenColumns; none outside the columns), closeRounds times at most.
    cols_ = np.arange(-BL["closeHalfWidthM"], BL["closeHalfWidthM"] + 1e-9, BL["closeColumnM"]); closing = {"Left": [], "Right": []}
    for _r in range(BL["closeRounds"] + 1):
        Pb_ = Y + blink_nd["Left"] + blink_nd["Right"]; left_ = 0.0
        for side in ("Left", "Right"):
            up_e, lo_e, c = blink_edges[side]; nb_ = blink_nd[side]
            holes_ = np.array([hole_down_a_column(Pb_, tri_skin_, c, dx_) for dx_ in cols_]); closing[side].append(round(float(holes_.max() * 1e3), 2)); left_ = max(left_, float(holes_.max()))
            if holes_.max() <= 0 or _r == BL["closeRounds"]:
                continue
            need_ = np.where(holes_ > 0, holes_ + BL["meetOverM"], 0.0)
            need_ = ndimage.gaussian_filter1d(ndimage.maximum_filter1d(need_, 3, mode="nearest"), BL["closeEvenColumns"], mode="nearest")
            trav_b = np.interp(c[0] + cols_, Y[up_e, 0], -nb_[up_e, 1]) + np.interp(c[0] + cols_, Y[lo_e, 0], nb_[lo_e, 1])
            more_ = np.interp(Y[:, 0], c[0] + cols_, np.minimum(need_ / np.maximum(trav_b, BL["closeTravelLeastM"]), BL["closeMostARound"]), left=0.0, right=0.0)
            nb_ *= (1.0 + more_)[:, None]
        if left_ <= 0:
            break
    for side in ("Left", "Right"):
        rec["blink"][side]["largestHoleLeftWithBothAt1RoundByRoundMm"] = closing[side]
        if os.environ.get("LAY_DUMP"):
            np.savez(os.environ["LAY_DUMP"] + "_blinknd_" + name + side + ".npz", nb=blink_nd[side], Y=Y, tri=tri_skin_, c=blink_edges[side][2])
    # The lower lid and the bag under it ride the ball as one piece (lead's B1442 (3) (b), restated in B1456 (3): in the
    # smile and in the laugh the lower lid's edge stands no further off the ball than at rest by more than 0.5 mm at
    # the middle and 1.0 mm at the most; the rest stays on his painted line and his surface, B1456 (1): no rest point
    # moves here). MEASURED on the pair of a57983d3 (lid_ball.py, from straight in front of each eye, middle / most):
    # film left 0.81 / 2.07 mm at rest, 2.18 / 4.27 in the smile, 2.90 / 5.71 at the laugh; rough left 0.72 / 1.93,
    # 1.96 / 4.49, 3.86 / 6.31. The cause: the old head's shapes carry the skin under the lid up further than the
    # lid's edge and forward, so skin that at rest lies under the edge and stands further off the ball climbs over the
    # edge and is the edge that is seen (a shelf). Two trials that drew that skin back along z alone met the bar and
    # turned triangles over (film's left eye at the laugh 62 -> 89), because the shelf pressed flat is inside out.
    # Here, in every shape but lidOnBall.leaveShapes, the band (whole from overEdgeM[1] over the rest's lower edge
    # down to wholeUnderM under it, none noneUnderM under it, beyondCornersM past the corners or overEdgeM[0] over
    # the edge) moves as the edge itself moves at its place across the eye, turned round the ball's middle: the
    # turn up is the middle of the edge points' own rise over their depth in front of the ball's middle (the skin
    # from edgeBandM[0] over the edge to edgeBandM[1] under it that the blink does not carry down, in columns of
    # edgeColumnM read columnHalfM to each side and evened over evenColumns), the turn across likewise from their move
    # across. So each point keeps its distance from the ball's middle and its place under the edge. No ride may tear
    # the mesh (B1069): where an edge whole without the ride would be torn by the head's rule with it, the end the
    # ride moves more has its ride brought easeShare of the way to the other end's, easings times at most.
    LB = K.get("lidOnBall"); ride_band = {}; ride_cols = {}
    if LB:
        rec["lidOnBall"] = {"shapes": {}}
        for side in ("Left", "Right"):
            v = lid_v[side]; lo_ = lower_run[side]; under = np.interp(Y[:, 0], lo_[:, 0], lo_[:, 1]) - Y[:, 1]; beyond = np.maximum(lo_[0, 0] - Y[:, 0], Y[:, 0] - lo_[-1, 0])
            front = (part == 0) & (v[:, 2] > 0) & ~still_pts
            band = np.where(front, (1 - ramp((under - LB["wholeUnderM"]) / (LB["noneUnderM"] - LB["wholeUnderM"]))) * (1 - ramp(beyond / LB["beyondCornersM"])) * ramp((under + LB["overEdgeM"][0]) / (LB["overEdgeM"][0] - LB["overEdgeM"][1])), 0.0)
            if LB["cornerM"][name] > 0:                                # no ride at the opening's two corners, where the lower lid meets the held upper one
                band = band * ramp(np.minimum(np.hypot(Y[:, 0] - lo_[0, 0], Y[:, 1] - lo_[0, 1]), np.hypot(Y[:, 0] - lo_[-1, 0], Y[:, 1] - lo_[-1, 1])) / LB["cornerM"][name])
            em = front & (beyond <= 0) & (under > -LB["edgeBandM"][0]) & (under < LB["edgeBandM"][1]) & (lid_held["eyeSquint" + side] <= 0)
            gx = np.arange(lo_[0, 0] - LB["beyondCornersM"], lo_[-1, 0] + LB["beyondCornersM"] + 1e-9, LB["edgeColumnM"])
            ride_band[side] = band; ride_cols[side] = (gx, [np.where(em & (np.abs(Y[:, 0] - x_) < LB["columnHalfM"]))[0] for x_ in gx], np.where(band > 0)[0])
            rec["lidOnBall"][side] = {"pointsInTheBand": int((band > 0.01).sum()), "ofThemWhole": int((band > 0.99).sum()), "edgePoints": int(em.sum()), "columnsWithEdgePoints": int(sum(len(k_) > 0 for k_ in ride_cols[side][1])), "ofColumns": len(gx)}

    def lid_ride(nm_, full, old, count=False):                          # a shape's whole move -> the same with the band riding the ball
        if not LB or nm_.startswith(tuple(LB["leaveShapes"])):
            return full
        new = full
        for side in ("Left", "Right"):
            gx, idx, bi = ride_cols[side]
            if not len(bi) or np.abs(full[bi]).max() < 1e-7:
                continue
            v = lid_v[side]; th = np.full(len(gx), np.nan); ph = np.full(len(gx), np.nan)
            for i_, k_ in enumerate(idx):
                if len(k_):
                    th[i_] = np.median(full[k_, 1] / v[k_, 2]); ph[i_] = np.median(full[k_, 0] / v[k_, 2])
            ok_ = np.isfinite(th)
            if not ok_.any():
                continue
            th = ndimage.gaussian_filter1d(np.interp(gx, gx[ok_], th[ok_]), LB["evenColumns"], mode="nearest"); ph = ndimage.gaussian_filter1d(np.interp(gx, gx[ok_], ph[ok_]), LB["evenColumns"], mode="nearest")
            t = np.interp(Y[bi, 0], gx, th); p = np.interp(Y[bi, 0], gx, ph); vb = v[bi]
            y1 = vb[:, 1] * np.cos(t) + vb[:, 2] * np.sin(t); z1 = -vb[:, 1] * np.sin(t) + vb[:, 2] * np.cos(t)
            x2 = vb[:, 0] * np.cos(p) + z1 * np.sin(p); z2 = -vb[:, 0] * np.sin(p) + z1 * np.cos(p); b = ride_band[side][bi][:, None]
            if new is full:
                new = full.copy()
            new[bi] = b * (np.c_[x2, y1, z2] - vb) + (1 - b) * full[bi]
        if new is full:
            return full
        dl = new - full; dl0 = dl; touch = np.linalg.norm(dl, axis=1) > 0; ed = np.where((touch[eo[:, 0]] | touch[eo[:, 1]]) & ~still_pts[eo].any(1))[0]; e0, e1 = eo[ed, 0], eo[ed, 1]
        lim_ = np.maximum(K["shapeTornOverM"], 2 * np.linalg.norm(old[e0] - old[e1], axis=1) + K["shapeTornOverOldM"]); keep_ = np.linalg.norm(full[e0] - full[e1], axis=1) <= lim_
        e0, e1, lim_ = e0[keep_], e1[keep_], lim_[keep_]; rounds_ = 0
        for _ in range(LB["easings"]):
            cur = full + dl; bad_ = np.where(np.linalg.norm(cur[e0] - cur[e1], axis=1) > LB["tornSpare"] * lim_)[0]
            if not len(bad_):
                break
            ea, eb = e0[bad_], e1[bad_]; big = np.linalg.norm(dl[ea], axis=1) >= np.linalg.norm(dl[eb], axis=1); hi_ = np.where(big, ea, eb); low_ = np.where(big, eb, ea)
            tg_ = dl[hi_] + LB["easeShare"] * (dl[low_] - dl[hi_]); o_ = np.argsort(-np.linalg.norm(tg_, axis=1)); nw_ = dl.copy(); nw_[hi_[o_]] = tg_[o_]; dl = nw_; rounds_ += 1
        if count:
            rec["lidOnBall"]["shapes"][nm_] = {"pointsRidden": int(touch.sum()), "mostMm": round(float(np.linalg.norm(dl, axis=1).max() * 1e3), 2), "easedSoNoEdgeTears_points_rounds": [int((np.linalg.norm(dl - dl0, axis=1) > 1e-6).sum()), rounds_]}
        return full + dl
    # The opening's shape in the laugh and the smile (lead's B1252 (2), B1350 (5), B1412 (8): by the sheets' measurer the
    # greatest height of the ball seen in any column across the eye is at most 1.15 of the height in the column through
    # the ball's middle). eyeSquint's own rise, which the lid's turn above follows, is largest toward the nose, so with
    # the lid up at the ball's middle the outer part of the opening stood taller (MEASURED on the pair of 1118273e by
    # the faces' owner's reader at the laugh's peak: left 1.33 film and 1.25 rough, right 1.27 and 1.27; the smile's
    # left 1.22 and 1.17). Here the opening is read as it is drawn from the front, column by column, in each of
    # openingShape.poses (the faces' owner's own weights), with the shapes as they are laid; where a column's height is
    # over openingShape.aim of the middle column's, the lower lid and the bag under it there turn up round the
    # eyeball's middle by that much more, shared between eyeSquint and cheekSquint as the lid's turn is, so that the
    # first pose gets the whole of it; openingShape.rounds times at most. The upper lid is held as above, and the
    # middle column's own height is left to the lid's turn above (it is the eye's opening's row, not this one's): what
    # the evened turn takes from it is given back round the middle (openingShape.middleHalfM).
    OS = K.get("openingShape")
    if OS:
        def laid_move(nm_):                                            # a shape's move as the loop below lays it
            ix, d_ = Hd["tg"][Hd["names"].index(nm_)]; nd = np.einsum("nij,nj->ni", Js[ix], d_); full = np.zeros((len(P), 3))
            if nm_.startswith("eyeBlink"):
                nd = blink_nd[nm_[len("eyeBlink"):]][ix]
            if nm_.startswith("eyeLookDown"):
                sd_ = nm_[len("eyeLookDown"):]; nd = nd * (1 - lid_held["eyeSquint" + sd_][ix] * (1 - K["lidRise"]["eyeLookDownUpperLid"][sd_]))[:, None]
            if nm_ in lid_ang:
                full = lid_turned(nm_); full[ix] += nd * (1 - lid_held[nm_][ix])[:, None]
            else:
                full[ix] = nd
            if LB:
                old = np.zeros((len(P), 3)); old[ix] = d_; full = lid_ride(nm_, full, old)
            full[still_pts] = 0.0
            return full
        cols_o = np.arange(-OS["halfWidthM"], OS["halfWidthM"] + 1e-9, OS["columnM"]); i0_o = int(np.argmin(np.abs(cols_o))); first_pose = next(iter(OS["poses"]))
        ang0 = {k_: v_.copy() for k_, v_ in lid_ang.items()}; rise_o = {}; vw_o = {}; share_o = {}; rec["openingShape"] = {}
        for side in ("Left", "Right"):
            c = lid_c[side]; e_lo = blink_edges[side][1]; lo_y = np.interp(Y[:, 0], Y[e_lo, 0], Y[e_lo, 1])
            turns_ = lid_ang["eyeSquint" + side] > OS["whereTheLidTurnsOver"] * lid_ang["eyeSquint" + side].max()
            lowm = (part == 0) & (lid_v[side][:, 2] > 0) & ((Y[:, 1] <= lo_y + OS["edgeOverM"]) | turns_) & (np.abs(Y[:, 0] - c[0]) < OS["halfWidthM"] + 0.004)
            ww = np.bincount(winv, weights=np.where(lowm, lid_win[side], 0.0), minlength=nW) / cntw
            for _ in range(OS["evenings"]):
                ww = 0.5 * ww + 0.5 * (Aw @ ww) / degw
            vw_o[side] = ww[winv] * (1 - lid_held["eyeSquint" + side]); rise_o[side] = np.zeros(len(P))
            den_ = sum(OS["poses"][first_pose].get(n_ + side, 0.0) * K["lidRise"][n_ + "M"] for n_ in ("eyeSquint", "cheekSquint"))
            share_o[side] = {n_: K["lidRise"][n_ + "M"] / den_ for n_ in ("eyeSquint", "cheekSquint")}
            rec["openingShape"][side] = {"rounds": 0, "poses": {}}

        def read_o():
            got_ = {}
            for p_, W_ in OS["poses"].items():
                Pp_ = Y + sum(w_ * laid_move(n_) for n_, w_ in W_.items() if n_ in Hd["names"] and w_)
                for side in ("Left", "Right"):
                    h_ = np.array([hole_down_a_column(Pp_, tri_skin_, lid_c[side], dx_) for dx_ in cols_o])
                    got_[p_, side] = (h_, sum(W_.get(n_ + side, 0.0) * share_o[side][n_] for n_ in ("eyeSquint", "cheekSquint")))
            return got_
        said_ = lambda h_: {"atTheBallsMiddleMm": round(float(h_[i0_o] * 1e3), 2), "greatestMm": round(float(h_.max() * 1e3), 2), "greatestOverTheMiddles": round(float(h_.max() / max(h_[i0_o], 1e-9)), 3), "greatestAtMmFromTheMiddle": round(float(cols_o[int(np.argmax(h_))] * 1e3), 1)}
        ref_o = {}; near_o = np.exp(-0.5 * (cols_o / OS["middleHalfM"]) ** 2)

        def even_o():
            for _r in range(OS["rounds"] + OS["holdRounds"] + 1):
                got_ = read_o(); more_ = False; hold_ = _r >= OS["rounds"]   # the last rounds move the middle column alone, to where it is held
                for side in ("Left", "Right"):
                    need_ = np.zeros(len(cols_o)); fell_ = 0.0; off_ = []
                    for p_ in OS["poses"]:
                        h_, f_ = got_[p_, side]; rs_ = rec["openingShape"][side]["poses"].setdefault(p_, {})
                        rs_.setdefault("before", said_(h_))
                        rs_["after"] = said_(h_)
                        ref_o.setdefault((p_, side), float(h_[i0_o]) + OS["middleSpareM"])   # the middle column's height as the lid's turn left it, and the spare
                        over_ = h_ - OS["aim"] * ref_o[p_, side]
                        if f_ > 0 and hold_:
                            off_.append((h_[i0_o] - ref_o[p_, side]) / f_)
                        elif f_ > 0:
                            need_ = np.maximum(need_, np.where(over_ > 0, over_ + OS["spareM"], 0.0) / f_)
                            if h_[i0_o] < ref_o[p_, side] - OS["middleGiveM"]:   # the middle column is not this row's: what it lost goes back
                                fell_ = min(fell_, (h_[i0_o] - ref_o[p_, side]) / f_)
                    if hold_ and off_ and abs(min(off_)) > OS["holdWithinM"]:
                        fell_ = min(off_)                               # the pose with the least to spare is brought to its height: no pose is left under
                    if (need_.max() <= 0 and fell_ == 0) or _r == OS["rounds"] + OS["holdRounds"]:
                        continue
                    more_ = True; rec["openingShape"][side]["rounds"] += 1
                    need_ = OS["gain"] * (ndimage.gaussian_filter1d(ndimage.maximum_filter1d(need_, 3, mode="nearest"), OS["evenColumns"], mode="nearest") + fell_ * near_o)
                    rise_o[side] = np.clip(rise_o[side] + np.interp(Y[:, 0], lid_c[side][0] + cols_o, need_, left=0.0, right=0.0) * vw_o[side], -OS["mostBackM"], OS["mostM"])
                    for n_ in ("eyeSquint", "cheekSquint"):
                        lid_ang[n_ + side] = ang0[n_ + side] + share_o[side][n_] * rise_o[side] / R_new
                if not more_ and (hold_ or not OS["holdRounds"]):
                    break
                if not more_:
                    continue
                ease_o()                                                # each round's turn is eased before the next reads it
        # No turn may tear the mesh (lead's B1069): an edge torn by the rule below in eyeSquint or cheekSquint at 1 has
        # the more-turn of its two ends drawn openingShape.easeShare of their difference together, weld by weld,
        # openingShape.easings times at most; the opening is then read once more. Nor may it turn a triangle over
        # (lead's B1265 (c)): a triangle of the skin in front of the eyeball's middle and within openingShape.turnedWithinM
        # of it across the face that a pose turns over with the more-turn and did not without it is eased the same way; turned over is read
        # openingShape.turnedSpareCos early (the cosine between its facing at rest and in the pose under that, not under 0).
        near_t = {}; turned0_ = {}; base_p = {}
        for p_, W_ in OS["poses"].items():
            base_p[p_] = Y + sum(w_ * laid_move(n_) for n_, w_ in W_.items() if n_ in Hd["names"] and w_ and not n_.startswith(("eyeSquint", "cheekSquint")))
        n0_t = np.cross(Y[tri_skin_[:, 1]] - Y[tri_skin_[:, 0]], Y[tri_skin_[:, 2]] - Y[tri_skin_[:, 0]]); cen_t = Y[tri_skin_].mean(1); len0_t = np.linalg.norm(n0_t, axis=1)

        def turned_o(side, ang_=None):                                  # the skin's triangles by the eye that a pose turns over
            out_ = np.zeros(len(tri_skin_), bool); keep_ = {n_ + side: lid_ang[n_ + side] for n_ in ("eyeSquint", "cheekSquint")}
            if ang_ is not None:
                for n_ in keep_:
                    lid_ang[n_] = ang_[n_]
            for p_, W_ in OS["poses"].items():
                Q_ = base_p[p_] + sum(W_.get(n_, 0.0) * laid_move(n_) for n_ in keep_ if W_.get(n_, 0.0))
                n1_ = np.cross(Q_[tri_skin_[:, 1]] - Q_[tri_skin_[:, 0]], Q_[tri_skin_[:, 2]] - Q_[tri_skin_[:, 0]])
                out_ |= near_t[side] & ((n0_t * n1_).sum(1) < OS["turnedSpareCos"] * len0_t * np.linalg.norm(n1_, axis=1))
            for n_ in keep_:
                lid_ang[n_] = keep_[n_]
            return out_
        for side in ("Left", "Right"):
            near_t[side] = (np.linalg.norm((cen_t - lid_c[side])[:, :2], axis=1) < OS["turnedWithinM"]) & (cen_t[:, 2] > lid_c[side][2]) & (np.linalg.norm(n0_t, axis=1) > 1e-12)
            turned0_[side] = turned_o(side, ang0)

        def torn_o(side):
            bad_ = np.zeros(len(eo), bool)
            for n_ in ("eyeSquint", "cheekSquint"):
                ix, d_ = Hd["tg"][Hd["names"].index(n_ + side)]; a_ = np.zeros((len(P), 3)); a_[ix] = d_; b_ = laid_move(n_ + side)
                jo_ = np.linalg.norm(a_[eo[:, 0]] - a_[eo[:, 1]], axis=1); jn_ = np.linalg.norm(b_[eo[:, 0]] - b_[eo[:, 1]], axis=1)
                bad_ |= (jn_ > K["shapeTornOverM"] - OS["tornSpareM"]) & (jn_ > 2 * jo_ + K["shapeTornOverOldM"] - OS["tornSpareM"]) & ~still_pts[eo].any(1)
            return bad_
        def ease_o():
            for side in ("Left", "Right"):
                eased_ = 0; tries_ = 0; unturned_ = 0
                for tries_ in range(OS["easings"] + 1):
                    bad_ = torn_o(side); new_t = turned_o(side) & ~turned0_[side]
                    if not (bad_.any() or new_t.any()) or tries_ == OS["easings"]:
                        break
                    eased_ = max(eased_, int(bad_.sum())); unturned_ = max(unturned_, int(new_t.sum())); rw_ = np.bincount(winv, weights=rise_o[side], minlength=nW) / cntw
                    t_ = tri_skin_[new_t]; pa_ = np.concatenate([eo[bad_, 0], t_[:, 0], t_[:, 1], t_[:, 2]]); pb_ = np.concatenate([eo[bad_, 1], t_[:, 1], t_[:, 2], t_[:, 0]])
                    wa_, wb_ = winv[pa_], winv[pb_]; df_ = OS["easeShare"] * (rw_[wa_] - rw_[wb_]); add_ = np.zeros(nW); cn_ = np.zeros(nW)
                    np.add.at(add_, wa_, -df_); np.add.at(add_, wb_, df_); np.add.at(cn_, wa_, 1); np.add.at(cn_, wb_, 1)
                    rw_ += add_ / np.maximum(cn_, 1); rise_o[side] = rw_[winv]
                    for n_ in ("eyeSquint", "cheekSquint"):
                        lid_ang[n_ + side] = ang0[n_ + side] + share_o[side][n_] * rise_o[side] / R_new
                was_ = rec["openingShape"][side]
                rec["openingShape"][side].update({"edgesEasedAtMost": max(eased_, was_.get("edgesEasedAtMost", 0)), "easings": tries_ + was_.get("easings", 0), "edgesStillTorn": int(torn_o(side).sum()),
                                                  "trianglesTurnedOverInAPoseBefore": int(turned0_[side].sum()), "trianglesTheMoreTurnTurnedOverEasedAtMost": max(unturned_, was_.get("trianglesTheMoreTurnTurnedOverEasedAtMost", 0)), "trianglesTheMoreTurnStillTurnsOver": int((turned_o(side) & ~turned0_[side]).sum())})
        even_o()
        got_ = read_o()
        for (p_, side), (h_, f_) in got_.items():
            rec["openingShape"][side]["poses"][p_]["after"] = said_(h_)
        if os.environ.get("LAY_DUMP"):
            np.savez(os.environ["LAY_DUMP"] + "_opening_" + name + ".npz", Y=Y, tri=tri_skin_, cL=lid_c["Left"], cR=lid_c["Right"], riseL=rise_o["Left"], riseR=rise_o["Right"], vwL=vw_o["Left"], vwR=vw_o["Right"],
                     heldL=lid_held["eyeSquintLeft"], heldR=lid_held["eyeSquintRight"], ang0L=ang0["eyeSquintLeft"], ang0R=ang0["eyeSquintRight"], part=part, eo=eo,
                     **{"pose_" + p_: Y + sum(w_ * laid_move(n_) for n_, w_ in W_.items() if n_ in Hd["names"] and w_) for p_, W_ in OS["poses"].items()})
        for side in ("Left", "Right"):
            rec["openingShape"][side].update({"pointsTurnedUpMore": int((rise_o[side] > K["leastMoveStoredM"]).sum()), "mostMoreInTheFirstPoseMm": round(float(rise_o[side].max() * 1e3), 2), "mostLessInTheFirstPoseMm": round(float(-rise_o[side].min() * 1e3), 2),
                                              "ofItToEyeSquintAndCheekSquintAt1": [round(float(share_o[side][n_]), 3) for n_ in ("eyeSquint", "cheekSquint")]})
    lid_rise = {k_: lid_turned(k_) for k_ in lid_ang}
    for (ix, d_), nm_ in zip(Hd["tg"], Hd["names"]):
        nd = np.einsum("nij,nj->ni", Js[ix], d_)
        if nm_.startswith("eyeBlink"):
            nd = blink_nd[nm_[len("eyeBlink"):]][ix]
        if nm_.startswith("eyeLookDown"):
            # the upper lid follows the eye down by the iris's own travel and no more (lead's B1132 (1)): the old head's
            # shape carried its edge further at the ball's middle (MEASURED on film at 1: 15.55 / 15.75 mm where the
            # iris goes 12.4), which at the laugh's eyeLookDown closed the eye from above
            sd_ = nm_[len("eyeLookDown"):]
            nd = nd * (1 - lid_held["eyeSquint" + sd_][ix] * (1 - K["lidRise"]["eyeLookDownUpperLid"][sd_]))[:, None]
        if nm_ in lid_rise:
            full = lid_rise[nm_].copy(); full[ix] += nd * (1 - lid_held[nm_][ix])[:, None]; old = np.zeros((len(P), 3)); old[ix] = d_
            ix = np.where(np.linalg.norm(full, axis=1) > 0)[0]; nd = full[ix]; d_ = old[ix]
        if LB:
            full = np.zeros((len(P), 3)); full[ix] = nd; old = np.zeros((len(P), 3)); old[ix] = d_; full = lid_ride(nm_, full, old, True)
            ix = np.union1d(ix, np.where(np.linalg.norm(full, axis=1) > 0)[0]); nd = full[ix]; d_ = old[ix]
        # eyeLookIn and eyeLookOut carry no point away from its eyeball's middle (lead's B2030 (2): at his cards the near
        # upper lid's body stood as a wall over the nose's side). The old head's two shapes slide the lids toward the
        # look AND lift them off the ball (MEASURED on rough, eyeLookInRight at 1, upper lid: 1.6 to 5.2 mm toward the
        # nose and 1.8 to 2.6 mm forward); this ball is a plain sphere with nothing for a lid to climb. Here the part
        # of each point's move that points away from the ball's middle is taken out; the slide and any part toward the
        # ball stay. It is laid here only, not in laid_move, so no other shape's fit reads it.
        if K["lidRise"].get("lookSideNoLift") and nm_.startswith(("eyeLookIn", "eyeLookOut")):
            sd_ = "Left" if nm_.endswith("Left") else "Right"
            u_ = lid_v[sd_][ix] / np.maximum(np.linalg.norm(lid_v[sd_][ix], axis=1), 1e-9)[:, None]
            off_ = np.maximum((nd * u_).sum(1), 0.0)
            # the skin's points alone: the old head's two shapes that look to his left also carry three to nine points
            # of the mouth's lining by up to 0.5 mm, and the first build with this step (79752ce2) took their outward
            # part too, after which the teeth's tuck at the sideEye face gave five of the mouth's shapes other moves
            # of the lining. The lining, the teeth, the gums and the tongue are the mouth's builder's (lead's B1647).
            not_skin_ = part[ix] != 0; left_ = int((not_skin_ & (off_ > 0)).sum()); off_[not_skin_] = 0.0; nd = nd - off_[:, None] * u_
            rec.setdefault("lookSideNoLift", {})[nm_] = {"pointsOverHalfAMm": int((off_ > 5e-4).sum()), "mostTakenOutMm": round(float(off_.max() * 1e3), 2), "pointsNotOfTheSkinLeftAsTheyCame": left_}
        # eyeLookIn and eyeLookOut turn no triangle of the skin over (lead's B2063 (4); look_side_turned.py's row).
        # MEASURED on film with the step above alone: 3 to 13 of the skin's triangles within 42 mm of the ball stood
        # over 90 degrees from their rest facing at the shape's weight 0.5 or 1, slivers at the lids' two corners with
        # a side of 0.08 to 0.4 mm whose three points the old head's shape carries 0.3 to 1 mm apart. Here, round by
        # round, each such triangle that stands over lookSideUnturn.overDeg at one of lookSideUnturn.weights has its
        # three points take the mean of their three moves, so it goes as one piece; the copies of a place go as one;
        # only skin moves, nothing moves at rest, no other shape changes.
        # The upper lid's end is not brought back by it (lead's B2172 (4): lid_nose_end.py's row). MEASURED on film with
        # the mean alone and lookSideNoLift off: the near upper lid's reach at the nose end at his cards 1.60 and
        # 0.93 mm against 1.82 and 1.24 on 559f87b5's pair, whose own eyeLookInRight turns 15 triangles over; one of
        # them (points 639, 652, 646, sides 2.1 to 3.9 mm) lies in the lid's body at its nose end with its points
        # carried 1.72 to 3.78 mm along the lens's right, and the mean brought the leading point and its neighbours
        # back. So a turned triangle with a point of the upper lid's body (the blink of that side carries it down by
        # lookSideUnturn.lidBodyBlinkDownM or more) is unturned from behind: its points go followShare of the way
        # toward the move of its leading point (the one furthest along the three's mean move), round by round; the
        # leading point stays. A turned triangle with no such point takes the mean as before.
        LU = K["lidRise"].get("lookSideUnturn")
        if LU and nm_.startswith(("eyeLookIn", "eyeLookOut")):
            sd_ = "Left" if nm_.endswith("Left") else "Right"; tk_ = Hd["tri"][(part[Hd["tri"]] == 0).all(1)]
            n0_ = np.cross(Y[tk_[:, 1]] - Y[tk_[:, 0]], Y[tk_[:, 2]] - Y[tk_[:, 0]]); a0_ = np.linalg.norm(n0_, axis=1); tm_ = lid_v[sd_][tk_].mean(1)
            nr_ = (np.linalg.norm(tm_, axis=1) < LU["withinM"]) & (tm_[:, 2] > 0) & (a0_ > 0); tk_, n0_, a0_ = tk_[nr_], n0_[nr_], a0_[nr_]
            full = np.zeros((len(P), 3)); full[ix] = nd; was_ = full.copy(); sk_ = part == 0; tw_ = winv[tk_]
            lead_ = np.zeros(nW, dtype=bool); lead_[winv[sk_ & (blink_nd[sd_][:, 1] <= -LU["lidBodyBlinkDownM"])]] = True

            def over_(F_, deg_):
                b_ = np.zeros(len(tk_), dtype=bool)
                for w_ in LU["weights"]:
                    Q_ = Y + w_ * F_; n1_ = np.cross(Q_[tk_[:, 1]] - Q_[tk_[:, 0]], Q_[tk_[:, 2]] - Q_[tk_[:, 0]])
                    b_ |= np.degrees(np.arccos(np.clip((n0_ * n1_).sum(1) / np.maximum(a0_ * np.linalg.norm(n1_, axis=1), 1e-30), -1, 1))) > deg_
                return b_
            before_ = int(over_(full, 90.0).sum()); rounds_ = 0
            for rounds_ in range(LU["rounds"] + 1):
                b_ = over_(full, LU["overDeg"])
                if not b_.any() or rounds_ == LU["rounds"]:
                    break
                Fw_ = np.zeros((nW, 3)); Fw_[winv[sk_]] = full[sk_]
                for t3_ in tw_[b_]:
                    m3_ = Fw_[t3_]
                    if lead_[t3_].any():
                        u3_ = m3_.mean(0); u3_ = u3_ / max(float(np.linalg.norm(u3_)), 1e-12); Fw_[t3_] = m3_ + LU["followShare"] * (m3_[int(np.argmax(m3_ @ u3_))] - m3_)
                    else:
                        Fw_[t3_] = m3_.mean(0)
                full[sk_] = Fw_[winv[sk_]]
            ch_ = np.linalg.norm(full - was_, axis=1)
            rec.setdefault("lookSideUnturn", {})[nm_] = {"trianglesRead": int(len(tk_)), "turnedOverBefore": before_, "turnedOverAfter": int(over_(full, 90.0).sum()), "rounds": int(rounds_),
                                                         "pointsMoved": int((ch_ > 0).sum()), "mostMm": round(float(ch_.max() * 1e3), 2), "ofThoseNotSkin": int(((ch_ > 0) & ~sk_).sum())}
            old = np.zeros((len(P), 3)); old[ix] = d_; ix = np.union1d(ix, np.where(ch_ > 0)[0]); nd = full[ix]; d_ = old[ix]
        # The smile lifts the lips' middle less (lead's B1568 (4): the upper lip's edge stood straight at the laugh
        # where F2's is an arc, its corners over its middle by some 0.07 of the mouth's width, and the edge stood
        # over the upper row's gum line). The old head's mouthSmile carried the lips' middle up nearly as far as
        # the corners (MEASURED on film at the laugh's peak of the heads' merge 22: the upper lip's rim rose 8.5 mm
        # at the middle and 9 to 11 at x 40 mm, 6.0 of the middle's by the two mouthSmile). Here each mouthSmile's
        # lift (y only) keeps smileArc.keep of itself at the face's middle line, rising smoothly to all of itself
        # smileArc.halfWidthM to either side, whole within smileArc.wholeWithinM over and under the lips' line and
        # fading to nothing a further smileArc.fadeM off. Both lips take the same share at the same x, so they
        # part no more and no less than they did in the smile alone. Nothing moves at rest; the mouth is not
        # narrowed (B1083: x is not touched); no other shape changes.
        SA = K.get("smileArc")
        if SA and nm_ in ("mouthSmileLeft", "mouthSmileRight"):
            full = np.zeros((len(P), 3)); full[ix] = nd; y0 = full[:, 1].copy()
            w_a = np.where(still_pts, 0.0, (1 - ramp(np.abs(Y[:, 0]) / SA["halfWidthM"])) * (1 - ramp((np.abs(Y[:, 1] - SA["lineYM"]) - SA["wholeWithinM"]) / SA["fadeM"])) * ramp((Y[:, 2] - SA["frontFromZM"]) / SA["frontOverM"]))
            full[:, 1] = y0 * (1 - (1 - SA["keep"]) * w_a); old = np.zeros((len(P), 3)); old[ix] = d_
            ix = np.where(np.linalg.norm(full, axis=1) > 0)[0]; nd = full[ix]; d_ = old[ix]; ch = np.abs(full[:, 1] - y0)
            rec.setdefault("smileArc", {})[nm_] = {"pointsWhoseLiftChangedOver0.1Mm": int((ch > 1e-4).sum()), "ofThoseNotOfTheSkinOrTheLining": int(((ch > 1e-4) & ~np.isin(part, (0, 5))).sum()), "mostLessLiftMm": round(float(ch.max() * 1e3), 2), "lipsLineYMm": round(SA["lineYM"] * 1e3, 1)}
        # torn: an edge of the head whose two ends part by over shapeTornOverM in this shape and by over twice what
        # the old head's parted by plus shapeTornOverOldM
        a_ = np.zeros((len(P), 3)); b_ = np.zeros((len(P), 3)); a_[ix] = d_; b_[ix] = np.where(still_pts[ix][:, None], 0.0, nd)
        jo_ = np.linalg.norm(a_[eo[:, 0]] - a_[eo[:, 1]], axis=1); jn_ = np.linalg.norm(b_[eo[:, 0]] - b_[eo[:, 1]], axis=1)
        bad_ = (jn_ > K["shapeTornOverM"]) & (jn_ > 2 * jo_ + K["shapeTornOverOldM"]) & ~still_pts[eo].any(1)
        if bad_.any():
            torn[nm_] = [int(bad_.sum()), round(float(jn_[bad_].max() * 1e3), 1)]
        if nm_ == "jawOpen":
            most_move = [round(float(np.linalg.norm(a_, axis=1).max() * 1e3), 2), round(float(np.linalg.norm(b_, axis=1).max() * 1e3), 2)]
        z = still_pts[ix]
        if z.any():
            zeroed += int(z.sum()); most_zeroed = max(most_zeroed, float(np.linalg.norm(nd[z], axis=1).max()))
        small = np.linalg.norm(nd, axis=1) < K["leastMoveStoredM"]
        left_out += int((small & ~z).sum()); stored += int((~small & ~z).sum())
        tg.append((ix[~z & ~small], nd[~z & ~small]))
    # The skin over the upper lids onto his surface (lead's B2578 (3), third: the lid's ragged edge; B1185: a rest point may
    # always move toward his surface). tripo.json's lidOntoHis says what was measured and why here, after every shape is
    # laid: a point of the skin within withinM of a ball's middle and over it by aboveM, that stands over overM before his
    # surface, goes onto it along his surface's own facing at his nearest place. A point whose move turns a triangle of
    # the skin over in eyeLookIn or eyeLookOut (look_side_turned.py's rule, lookSideUnturn's reach and weights), or turns
    # any triangle over at rest, is put back. A point on his painted lid line is left (B1456). No shape's move changes.
    # The unwrap stays that of the net before the move; the places, the stored facings and the pictures are the moved net's.
    LO = K.get("lidOntoHis")
    if LO:
        hk_ = np.where(Kh != 5)[0]; hn_ = np.zeros(len(hk_), dtype=bool)
        for c in balls_new:
            hn_ |= np.linalg.norm(H_[hk_] - c, axis=1) < LO["withinM"] + LO["hisSurfaceBeyondM"]
        hk_ = hk_[hn_]; tr_ = cKDTree(H_[hk_]); Nu_ = unit(Nh[hk_].astype(np.float64))

        def before_(Q_):
            d_, k_ = tr_.query(Q_)
            return ((Q_ - H_[hk_[k_]]) * Nu_[k_]).sum(1), d_, k_
        zone_ = np.zeros(len(P), dtype=bool)
        for c in balls_new:
            zone_ |= (np.linalg.norm(Y - c, axis=1) < LO["withinM"]) & (Y[:, 1] - c[1] >= LO["aboveM"])
        sg_, dn_, k_ = before_(Y); cand_ = zone_ & (part == 0) & (sg_ > LO["overM"]) & (dn_ < LO["reachM"]); on_ = cand_ & on_line; cand_ &= ~on_line
        Y0_ = Y.copy(); Y = Y.copy(); ix_ = np.where(cand_)[0]
        Y[ix_] = Y0_[ix_] - Nu_[k_[ix_]] * (sg_[ix_] - LO["restM"])[:, None]
        for _ in range(LO["rounds"]):
            s2_, _, k2_ = before_(Y[ix_]); Y[ix_] -= Nu_[k2_] * np.maximum(s2_ - LO["restM"], 0)[:, None]
        pushed_ = 0
        for c in balls_new:
            v = Y[ix_] - c; r = np.linalg.norm(v, axis=1); m = r < R_new + K["lidClearM"]
            Y[ix_[m]] = c + v[m] / r[m, None] * (R_new + K["lidClearM"]); pushed_ += int(m.sum())
        LS_ = K["lidRise"]["lookSideUnturn"]; tk_ = Hd["tri"][(part[Hd["tri"]] == 0).all(1)]; ta_ = Hd["tri"]; looks_ = []
        for (ix2_, nd2_), n_ in zip(tg, Hd["names"]):
            if n_.startswith(("eyeLookIn", "eyeLookOut")):
                f_ = np.zeros((len(P), 3)); f_[ix2_] = nd2_; looks_.append((balls_new[0 if n_.endswith("Left") else 1], f_))
        cr_ = lambda Q_, t_: np.cross(Q_[t_[:, 1]] - Q_[t_[:, 0]], Q_[t_[:, 2]] - Q_[t_[:, 0]])

        def turned_in_a_look(Q_):
            n0_ = cr_(Q_, tk_); bad_ = np.zeros(len(tk_), dtype=bool)
            for c, f_ in looks_:
                tm_ = Q_[tk_].mean(1) - c; nr_ = (np.linalg.norm(tm_, axis=1) < LS_["withinM"]) & (tm_[:, 2] > 0)
                for w_ in LS_["weights"]:
                    bad_ |= nr_ & ((n0_ * cr_(Q_ + w_ * f_, tk_)).sum(1) < 0)
            return bad_
        base_ = turned_in_a_look(Y0_); nb_ = cr_(Y0_, ta_); moved_ = cand_.copy(); rounds_ = 0
        for rounds_ in range(LO["putBackRounds"]):
            pts_ = np.unique(np.r_[tk_[turned_in_a_look(Y) & ~base_].ravel(), ta_[(nb_ * cr_(Y, ta_)).sum(1) < 0].ravel()])
            kn_ = np.zeros(nW, dtype=bool); kn_[winv[pts_]] = True; m = kn_[winv] & moved_
            if not m.any():
                break
            Y[m] = Y0_[m]; moved_ &= ~m
        s3_, _, _ = before_(Y); mv_ = np.linalg.norm(Y - Y0_, axis=1)
        rec["lidOntoHis"] = {"pointsStandingOverBefore": int(cand_.sum() + on_.sum()), "ofThoseOnHisPaintedLidLineAndLeft": int(on_.sum()), "moved": int(moved_.sum()), "putBack": int(cand_.sum() - moved_.sum()), "putBackRounds": int(rounds_),
                             "pushedOutOfABall": pushed_, "pointsStandingOverAfter": int((zone_ & (part == 0) & (s3_ > LO["overM"]) & (dn_ < LO["reachM"])).sum()), "movedMostMm": round(float(mv_.max() * 1e3), 2),
                             "movedMiddleMm": round(float(np.median(mv_[mv_ > 0]) * 1e3), 2) if (mv_ > 0).any() else 0.0, "trianglesTurnedInALookStillAfter": int((turned_in_a_look(Y) & ~base_).sum()), "trianglesTurnedAtRestAfter": int(((nb_ * cr_(Y, ta_)).sum(1) < 0).sum())}
        # The move itself is made once the net is unwrapped and before its pictures are drawn (unwrap_and_draw): made here
        # it changes the unwrap (MEASURED: film 28,279 points against 28,273, and lip_sides.json no longer fits).
        LID_ONTO[name] = (Y0_[moved_].copy(), Y[moved_].copy()); Y = Y0_
    # creaseFloor (lead's B2710 (3), B2752 (5), B2800): the skin over the upper lids onto the floor of his crease and its
    # walls; crease_floor.py says how. Worked out here, after every shape is laid, and made once the net is unwrapped,
    # where lidOntoHis's was and for the same reason. A point whose move turns a triangle of the skin over in eyeLookIn
    # or eyeLookOut (look_side_turned.py's rule) is slid along his surface (crease_floor.slide), and put back only if no
    # slide mends it; a point on his painted lid line is left (B1456).
    CFK = K.get("creaseFloor")
    if CFK:
        assert not LO, "lidOntoHis and creaseFloor both move the upper lid's skin: one of them"
        Yn_, cf_ = crease_floor.moves(Y, Hd["tri"], part, balls_new, SRC, CFK, stay=on_line)
        LS_ = K["lidRise"]["lookSideUnturn"]; tk_ = Hd["tri"][(part[Hd["tri"]] == 0).all(1)]; looks_ = []
        for (ix2_, nd2_), n_ in zip(tg, Hd["names"]):
            if n_.startswith(("eyeLookIn", "eyeLookOut")):
                f_ = np.zeros((len(P), 3)); f_[ix2_] = nd2_; looks_.append((balls_new[0 if n_.endswith("Left") else 1], f_))
        cr_ = lambda Q_, t_: np.cross(Q_[t_[:, 1]] - Q_[t_[:, 0]], Q_[t_[:, 2]] - Q_[t_[:, 0]])

        def turned_in_a_look(Q_, t_=None):
            t_ = tk_ if t_ is None else t_; n0_ = cr_(Q_, t_); bad_ = np.zeros(len(t_), dtype=bool)
            for c, f_ in looks_:
                tm_ = Q_[t_].mean(1) - c; nr_ = (np.linalg.norm(tm_, axis=1) < LS_["withinM"]) & (tm_[:, 2] > 0)
                for w_ in LS_["weights"]:
                    bad_ |= nr_ & ((n0_ * cr_(Q_ + w_ * f_, t_)).sum(1) < 0)
            return bad_
        base_ = turned_in_a_look(Y); moved_ = np.linalg.norm(Yn_ - Y, axis=1) > 1e-9; n_moved_ = int(moved_.sum()); first_ = int((turned_in_a_look(Yn_) & ~base_).sum()); rounds_ = 0
        if CFK.get("slideWithinPx"):                                   # slid along his surface before any is put back: a put back point stands as the ledge again
            Yn_, cf_["slidForATriangleTurnedInALook"] = crease_floor.slide(Yn_, Y, tk_, winv, balls_new, turned_in_a_look, SRC, CFK)
        for rounds_ in range(CFK["lookPutBackRounds"]):
            pts_ = np.unique(tk_[turned_in_a_look(Yn_) & ~base_].ravel())
            kn_ = np.zeros(nW, dtype=bool); kn_[winv[pts_]] = True; m = kn_[winv] & moved_
            if not m.any():
                break
            Yn_[m] = Y[m]; moved_ &= ~m
        cf_["putBackForATriangleTurnedInALook"] = {"points": n_moved_ - int(moved_.sum()), "rounds": int(rounds_), "suchTrianglesBeforeThePutBack": first_, "left": int((turned_in_a_look(Yn_) & ~base_).sum()), "turnedInALookBeforeTheStep": int(base_.sum())}
        cf_["pointsOfTheLaidNetMoved"] = int(moved_.sum()); rec["creaseFloor"] = cf_
        LID_ONTO[name] = (Y[moved_].copy(), Yn_[moved_].copy())
    rec["shapes"] = {"names": len(tg), "tornEdges": torn, "tornEdgesOfAllShapes": int(sum(v_[0] for v_ in torn.values())), "jawOpenLargestMoveMmOldAndNew": most_move, "movesOfTheHairsShellStilled": zeroed, "largestStilledMoveMm": round(most_zeroed * 1e3, 2), "movesStored": stored, "movesUnder%gMmLeftOut" % (K["leastMoveStoredM"] * 1e3): left_out}
    lap(f"{name} laid: " + json.dumps(rec))
    if os.environ.get("LAY_ONLY"):
        sys.exit(0)
    return Y, J, out_kind, tg, rec


def put_piece(Hd, Y, out_kind, tg, name):
    """the hair builder's piece of his hair in the place of the old head's hair shell: the shell's points go, the piece's
    come after the rest (no shape moves them); the skin is under his hair, or shows, by his surface's kind where it lies."""
    HP = K["hairPiece"]; f = os.path.join(PIECE, HP[name]["file"])
    assert sha(f) == HP[name]["sha256"], "not the piece named in tripo.json"
    z = np.load(f); F = T["frame"]; s = F["metresAUnit"]
    origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s])
    co = (z["co"].astype(np.float64) - origin) * s; no = unit(z["no"].astype(np.float64)); ptri = z["tri"].astype(np.int64); puv = z["uv"].astype(np.float64)
    part, st, tri = Hd["part"], Hd["st"].copy(), Hd["tri"]
    Y = Y.copy(); out_kind = out_kind.copy()
    sk = np.where((part == 0) & np.isin(st, (0, 3)))[0]
    d, nb = tree_A.query(Y[sk]); n_ = A_N[nb]
    on = Y[sk] + ((A_P[nb] - Y[sk]) * n_).sum(1)[:, None] * n_
    near = d < HP["skinWithinM"]
    under = (A_K[nb] == 2) & near
    not_hair = np.where(A_K != 2)[0]
    dd, _ = cKDTree(A_P[not_hair]).query(on[under])
    dip = HP["skinUnderAtTheEdgeM"] + K["underHairDipM"] * np.clip(dd / K["underHairDipOverM"], 0, 1)
    Y[sk[under]] = on[under] - n_[under] * dip[:, None]
    shows_now = (st[sk] == 3) & ~under & near
    Y[sk[shows_now]] = on[shows_now]
    st[sk[under]] = 3; st[sk[shows_now]] = 0
    out_kind[sk[near]] = A_K[nb[near]]
    # skin deep under his hair (hairPiece.deepFromM in from the hair's edge; the piece's rim turns in 1.4 mm) is never seen under the piece: left out
    deep = np.zeros(len(part), dtype=bool); deep[sk[under]] = dd >= HP["deepFromM"]
    keep = part != 6
    keep_t = keep[tri].all(1) & ~deep[tri].all(1)
    usedp = np.zeros(len(part), dtype=bool); usedp[tri[keep_t]] = True
    keep &= ~deep | usedp
    re = -np.ones(len(part), dtype=np.int64); re[keep] = np.arange(int(keep.sum())); n0 = int(keep.sum())
    tri2 = re[tri[keep_t]]
    H2 = dict(Hd)
    H2["P"] = np.vstack([Hd["P"][keep], co]); H2["N"] = np.vstack([Hd["N"][keep], no]); H2["X"] = np.vstack([Hd["X"][keep], co])
    H2["tri"] = np.vstack([tri2, ptri + n0]); H2["part"] = np.r_[part[keep], np.full(len(co), 6, dtype=part.dtype)]; H2["st"] = np.r_[st[keep], np.zeros(len(co), dtype=st.dtype)]
    white = np.zeros((len(co), Hd["col"].shape[1]), dtype=Hd["col"].dtype); white[:] = np.iinfo(white.dtype).max if white.dtype.kind == "u" else 1.0
    H2["col"] = np.vstack([Hd["col"][keep], white])
    H2["pieceUV"] = np.vstack([np.full((n0, 2), np.nan), puv])
    tg2 = []
    for ix, d_ in tg:
        m = re[ix] >= 0
        tg2.append((re[ix][m], d_[m]))
    rec = {"file": HP[name]["file"], "sha256": HP[name]["sha256"], "points": int(len(co)), "triangles": int(len(ptri)), "shellPointsLeftOut": int((part == 6).sum()), "shellTrianglesLeftOut": int((part[tri] == 6).any(1).sum()),
           "skinPointsDeepUnderHisHairLeftOut": int((deep & ~keep).sum()), "skinTrianglesDeepUnderHisHairLeftOut": int((deep[tri].all(1)).sum()),
           "skinPointsUnderHisHair": int(under.sum()), "skinPointsTheShellHidThatShowNow": int(shows_now.sum())}
    return H2, np.vstack([Y[keep], co]), np.r_[out_kind[keep], np.full(len(co), 2, dtype=out_kind.dtype)], tg2, rec


def _odd(P, tris, hard, dirs):
    """for each hard point: is the count of soft triangles met along (dx, dy, 1) from it odd (tests/faces.head.vince.test.ts's own rule)"""
    out = np.zeros(len(hard), dtype=bool)
    for side in (1, -1):
        dx, dy = dirs(side); hs = np.where((P[hard, 0] >= 0) == (side == 1))[0]
        if not len(hs):
            continue
        S = P.copy(); S[:, 0] -= dx * P[:, 2]; S[:, 1] -= dy * P[:, 2]
        h = S[hard[hs]]; lo = h[:, :2].min(0) - 1e-4; hi = h[:, :2].max(0) + 1e-4
        A, B, C = S[tris[:, 0]], S[tris[:, 1]], S[tris[:, 2]]
        keep = (np.maximum(np.maximum(A[:, :2], B[:, :2]), C[:, :2]) >= lo).all(1) & (np.minimum(np.minimum(A[:, :2], B[:, :2]), C[:, :2]) <= hi).all(1)
        A, B, C = A[keep], B[keep], C[keep]
        area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (B[:, 1] - A[:, 1]); ok = area != 0; A, B, C, area = A[ok], B[ok], C[ok], area[ok]
        cnt = np.zeros(len(hs), dtype=np.int64)
        for a0 in range(0, len(hs), 256):
            p = h[a0:a0 + 256]; px = p[:, 0][:, None]; py = p[:, 1][:, None]
            w0 = ((B[:, 0] - px) * (C[:, 1] - py) - (C[:, 0] - px) * (B[:, 1] - py)) / area
            w1 = ((C[:, 0] - px) * (A[:, 1] - py) - (A[:, 0] - px) * (C[:, 1] - py)) / area
            w2 = 1 - w0 - w1; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            z = w0 * A[:, 2] + w1 * B[:, 2] + w2 * C[:, 2]
            cnt[a0:a0 + 256] = (ins & (z > p[:, 2][:, None])).sum(1)
        out[hs] = cnt % 2 == 1
    return out


def _through(P, tris, hard):
    s = _odd(P, tris, hard, lambda s_: (0.0, 0.0)); one = _odd(P, tris, hard, lambda s_: (0.05 * s_, 0.07)); two = _odd(P, tris, hard, lambda s_: (-0.05 * s_, -0.07))
    return s & (one | two)


def _depth(P, tris, pts):
    """each point's distance to the nearest soft triangle"""
    A, B, C = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]; out = []
    for i in pts:
        p = P[i]; m = (np.abs(A - p).max(1) < 0.03); a, b, c = A[m], B[m], C[m]
        ab = b - a; ac = c - a; ap = p - a; d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); bp = p - b; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = p - c; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
        va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2; den = va + vb + vc; den = np.where(np.abs(den) > 1e-300, den, 1.0)
        w = np.stack([va / den, vb / den, vc / den], 1); z = np.zeros(len(a)); nz = lambda x: np.where(x != 0, x, 1.0)
        mm = (vc <= 0) & (d1 >= 0) & (d3 <= 0); t = d1 / nz(d1 - d3); w[mm] = np.stack([1 - t, t, z], 1)[mm]
        mm = (vb <= 0) & (d2 >= 0) & (d6 <= 0); t = d2 / nz(d2 - d6); w[mm] = np.stack([1 - t, z, t], 1)[mm]
        mm = (va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0); t = (d4 - d3) / nz((d4 - d3) + (d5 - d6)); w[mm] = np.stack([z, 1 - t, t], 1)[mm]
        w[(d1 <= 0) & (d2 <= 0)] = (1, 0, 0); w[(d3 >= 0) & (d4 <= d3)] = (0, 1, 0); w[(d6 >= 0) & (d5 <= d6)] = (0, 0, 1)
        q = a * w[:, :1] + b * w[:, 1:2] + c * w[:, 2:]; out.append(np.linalg.norm(p - q, axis=1).min() if len(a) else 0.0)
    return np.array(out)


def put_ears(Hd, Y, out_kind, tg, name):
    """his own ears, the hair builder's pieces cut from his surface (lead's B1185 (4): 'ears, sides and hairline come as
    pieces of his surface'), in the place of the old head's ears: the head's triangles the piece names go (found BY PLACE:
    the piece was cut against an earlier build of this head), the piece's points come after the rest. A point of the
    piece's rim stands on a point of the head's edge and carries that point's own moves in every shape, row for row, so
    the two never part; the other points follow the rim's moves near them (the ears.rimPoints nearest, weighed by one
    over the distance), whole at the rim and less with the distance into the ear, none from ears.followWithinM on
    (lead's B1254 (4)). The piece keeps its own flat laying (its points are never joined by place, so its seams stay)
    and its facings (his surface's); its texels take his skin as the rest of the skin does. A triangle that the piece
    carries twice, wound both ways, is laid once and written twice."""
    EP = K["ears"]; f = os.path.join(EARS, EP[name]["file"])
    assert sha(f) == EP[name]["sha256"], "not the ears named in tripo.json"
    z = np.load(f, allow_pickle=True); F = T["frame"]; s = F["metresAUnit"]
    origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s])
    to_m = lambda a_: (np.asarray(a_, dtype=np.float64) - origin) * s
    co = to_m(z["co"]); no = unit(z["no"].astype(np.float64)); ptri = z["tri"].astype(np.int64); puv = z["uv"].astype(np.float64) * np.array(EP[name]["tilePx"], dtype=np.float64)
    part, st, tri = Hd["part"], Hd["st"], Hd["tri"]
    skin = np.where(part == 0)[0]; tree = cKDTree(Y[skin])
    _, place_of = np.unique(np.round(Y[skin], 6), axis=0, return_inverse=True); place_of = place_of.reshape(-1)
    pl = -np.ones(len(Y), dtype=np.int64); pl[skin] = place_of
    # the head's triangles that go, by the places of their three corners
    g = to_m(z["goesPlacesHis"]); dg, ig = tree.query(g.reshape(-1, 3)); dg = dg.reshape(-1, 3); gp = np.sort(place_of[ig].reshape(-1, 3), axis=1)
    skin_t = np.where((part[tri] == 0).all(1))[0]; tp = np.sort(pl[tri[skin_t]], axis=1)
    nP = int(place_of.max()) + 1; code = lambda q: (q[:, 0] * nP + q[:, 1]) * nP + q[:, 2]
    ok_g = (dg < EP["byNearestWithinM"]).all(1) & (gp[:, 0] != gp[:, 1]) & (gp[:, 1] != gp[:, 2])
    found = np.isin(code(gp), code(tp)) & ok_g
    gone_t = np.zeros(len(tri), dtype=bool); gone_t[skin_t[np.isin(code(tp), code(gp[found]))]] = True
    exact = (dg < 1e-5).all(1)
    # the rim: each of its points on the head's edge point it was cut to
    rim = np.where(z["weld"] >= 0)[0]; inner = np.where(z["weld"] < 0)[0]
    dw, iw = tree.query(to_m(z["weldPlaceHis"][rim])); assert dw.max() < 1e-5, "a rim point's head point is not where the piece says: %g m" % dw.max()
    hp = skin[iw]; Y = Y.copy(); N_in = Hd["N"].copy(); keep_n_head = Hd["keepN"].copy() if "keepN" in Hd else np.zeros(len(Y), dtype=bool)
    # weldToHis (the hair builder's second cut, B1248): such a rim point stands on Brandon's surface, and the head's
    # edge point under it, with every head point at that point's place, moves THERE (a rest point may always move
    # toward his surface, lead's B1185 (1)); the skin's points among them take the rim point's facing, his surface's,
    # so that the light does not break at the join. A rim point without it moves onto its head point as before.
    w2h = z["weldToHis"][rim].astype(bool) if "weldToHis" in z.files else np.zeros(len(rim), dtype=bool)
    off = np.linalg.norm(co[rim] - Y[hp], axis=1)
    rim_off = float(off[~w2h].max()) if (~w2h).any() else 0.0; co[rim[~w2h]] = Y[hp[~w2h]]
    head_moved = {"headPlaces": 0, "headPoints": 0, "meanMm": 0.0, "mostMm": 0.0}
    if w2h.any():
        _, all_place = np.unique(np.round(Y, 6), axis=0, return_inverse=True); all_place = all_place.reshape(-1)
        order = np.argsort(all_place, kind="stable"); starts = np.searchsorted(all_place[order], np.arange(all_place.max() + 2))
        seen_pl = {}; n_pts = 0
        for r_, h_ in zip(rim[w2h], hp[w2h]):
            pl_ = int(all_place[h_])
            if pl_ in seen_pl:                                          # two rim points on one head place: the first holds it
                co[r_] = co[seen_pl[pl_]]; continue
            seen_pl[pl_] = r_; at = order[starts[pl_]:starts[pl_ + 1]]; n_pts += len(at)
            Y[at] = co[r_]; sk_ = at[part[at] == 0]; N_in[sk_] = no[r_]; keep_n_head[sk_] = True
        mv = off[w2h]; head_moved = {"headPlaces": len(seen_pl), "headPoints": int(n_pts), "meanMm": round(float(mv.mean() * 1e3), 3), "mostMm": round(float(mv.max() * 1e3), 3)}
    # a triangle the piece carries wound both ways: laid once, written twice
    kt = np.sort(ptri, axis=1); _, first_t, inv_t = np.unique(kt, axis=0, return_index=True, return_inverse=True); inv_t = inv_t.reshape(-1)
    is_first = np.zeros(len(ptri), dtype=bool); is_first[first_t] = True; twinned_p = np.bincount(inv_t, minlength=len(first_t))[inv_t] > 1
    used_before = np.zeros(len(part), dtype=bool); used_before[tri] = True
    used_after = np.zeros(len(part), dtype=bool); used_after[tri[~gone_t]] = True
    keep = ~(used_before & ~used_after)
    re = -np.ones(len(part), dtype=np.int64); re[keep] = np.arange(int(keep.sum())); n0 = int(keep.sum())
    # how each point of the piece follows: the rim as its head point, the rest as the rim near it, less with the distance in
    rt = cKDTree(co[rim]); k_ = min(EP["rimPoints"], len(rim)); dr, ir = rt.query(co[inner], k=k_)
    wr = 1.0 / np.maximum(dr, 1e-6); wr /= wr.sum(1, keepdims=True)
    t_ = np.clip(1.0 - dr[:, 0] / EP["followWithinM"], 0, 1); fall = t_ * t_ * (3 - 2 * t_)
    tg2 = []; rows_gone = rows_ears = 0; most = 0.0
    # the ear's own count of torn edges, by the head's rule (an edge whose two ends part by over shapeTornOverM in a
    # shape), and of its points that share a place (its own seams) and part at all
    pe = ptri[is_first]; ee = np.unique(np.sort(np.r_[pe[:, [0, 1]], pe[:, [1, 2]], pe[:, [2, 0]]], axis=1), axis=0)
    _, same = np.unique(np.round(co, 7), axis=0, return_inverse=True); same = same.reshape(-1); torn_e = {}; part_most = 0.0; edge_most = 0.0
    for (ix, d_), nm_ in zip(tg, Hd["names"]):
        m = re[ix] >= 0; rows_gone += int((~m).sum())
        D = np.zeros((len(part), 3)); D[ix] = d_; has = np.zeros(len(part), dtype=bool); has[ix] = True
        E = np.zeros((len(co), 3)); E[rim] = D[hp]
        E[inner] = fall[:, None] * (D[hp][ir] * wr[:, :, None]).sum(1)
        st_ = np.zeros(len(co), dtype=bool); st_[rim] = has[hp]; st_[inner] = np.linalg.norm(E[inner], axis=1) >= K["leastMoveStoredM"]
        E[~st_] = 0.0
        je = np.linalg.norm(E[ee[:, 0]] - E[ee[:, 1]], axis=1); torn_e |= ({nm_: int((je > K["shapeTornOverM"]).sum())} if (je > K["shapeTornOverM"]).any() else {}); edge_most = max(edge_most, float(je.max()))
        lo = np.full((int(same.max()) + 1, 3), np.inf); hi = -lo; np.minimum.at(lo, same, E); np.maximum.at(hi, same, E); part_most = max(part_most, float(np.linalg.norm(hi - lo, axis=1).max()))
        j = np.where(st_)[0]; rows_ears += len(j); most = max(most, float(np.linalg.norm(E[j], axis=1).max()) if len(j) else 0.0)
        tg2.append((np.r_[re[ix][m], n0 + j], np.vstack([d_[m], E[j]])))
    H2 = dict(Hd)
    H2["P"] = np.vstack([Hd["P"][keep], co]); H2["N"] = np.vstack([N_in[keep], no]); H2["X"] = np.vstack([Hd["X"][keep], co])
    H2["tri"] = np.vstack([re[tri[~gone_t]], ptri[is_first] + n0]); H2["part"] = np.r_[part[keep], np.zeros(len(co), dtype=part.dtype)]; H2["st"] = np.r_[st[keep], np.zeros(len(co), dtype=st.dtype)]
    H2["twinned"] = np.r_[Hd["twinned"][~gone_t] if "twinned" in Hd else np.zeros(int((~gone_t).sum()), dtype=bool), twinned_p[is_first]]
    # the points' colour: the rim's from its head point, the rest from the nearest rim point
    near_hp = np.zeros(len(co), dtype=np.int64); near_hp[rim] = hp; near_hp[inner] = hp[ir[:, 0]]
    H2["col"] = np.vstack([Hd["col"][keep], Hd["col"][near_hp]])
    pu0 = Hd.get("pieceUV"); pu0 = pu0[keep] if pu0 is not None else np.full((n0, 2), np.nan)
    H2["pieceUV"] = np.vstack([pu0, puv])
    H2["noWeld"] = np.r_[np.zeros(n0, dtype=np.int64), np.arange(1, len(co) + 1)]
    H2["keepN"] = np.r_[keep_n_head[keep], np.ones(len(co), dtype=bool)]
    rec = {"file": EP[name]["file"], "sha256": EP[name]["sha256"], "points": int(len(co)), "trianglesWithTwins": int(len(ptri)), "trianglesLaid": int(is_first.sum()), "twinsWrittenAgain": int((~is_first).sum()),
           "headTrianglesThePieceNames": int(len(g)), "ofThemFoundByPlaceWithin0.01Mm": int((found & exact).sum()), "foundByTheNearestPointsWithin%gMm" % (EP["byNearestWithinM"] * 1e3): int((found & ~exact).sum()), "notFoundAndLeftInTheHead": int((~found).sum()),
           "headTrianglesGone": int(gone_t.sum()), "headPointsGone": int((~keep).sum()), "rimPoints": int(len(rim)), "headEdgePointsTheyStandOn": int(len(np.unique(hp))), "rimPointsMovedOntoTheirHeadPointAtMostMm": round(rim_off * 1e3, 4), "rimPointsOnHisSurfaceOntoWhichTheHeadsEdgeMoved": int(w2h.sum()), "headEdgeMovedOntoThePiecesRim": head_moved,
           "shapeRowsOfTheGonePoints": rows_gone, "shapeRowsOfTheEars": rows_ears, "anEarPointMovesAtMostMm": round(most * 1e3, 3), "pointsOfTheEarThatFollowAtAll": int((fall > 0).sum() + len(rim)), "pointsOfTheEarThatStayStill": int((fall == 0).sum()),
           "earEdges": int(len(ee)), "earEdgesTornByShape": torn_e, "earEdgesTornOfAllShapes": int(sum(torn_e.values())), "anEarEdgesEndsPartAtMostMm": round(edge_most * 1e3, 3), "pointsOfTheEarAtOnePlacePartAtMostMm": round(part_most * 1e3, 4)}
    return H2, np.vstack([Y[keep], co]), np.r_[out_kind[keep], np.ones(len(co), dtype=out_kind.dtype)], tg2, rec


def hole_down_a_column(Q, tri_s, c, dx):
    """the longest run of places down the column x = c.x + dx at which the eyeball about c is in front of every
    triangle of the skin: the hole in the skin there as it is drawn from the front (m; 0 where there is none)"""
    x = c[0] + dx; ys = c[1] + np.arange(-0.022, 0.022, 0.00005)
    a, b, cc = Q[tri_s[:, 0]], Q[tri_s[:, 1]], Q[tri_s[:, 2]]
    keep = (np.minimum(np.minimum(a[:, 0], b[:, 0]), cc[:, 0]) <= x) & (np.maximum(np.maximum(a[:, 0], b[:, 0]), cc[:, 0]) >= x) & (np.maximum(np.maximum(a[:, 2], b[:, 2]), cc[:, 2]) > c[2])
    a, b, cc = a[keep], b[keep], cc[keep]
    v0 = (b - a)[:, :2]; v1 = (cc - a)[:, :2]; den = v0[:, 0] * v1[:, 1] - v0[:, 1] * v1[:, 0]; den = np.where(den == 0, 1e-30, den)
    q = np.stack([np.full(len(ys), x), ys], 1)[:, None, :] - a[None, :, :2]
    u = (q[:, :, 0] * v1[None, :, 1] - q[:, :, 1] * v1[None, :, 0]) / den; v = (v0[None, :, 0] * q[:, :, 1] - v0[None, :, 1] * q[:, :, 0]) / den
    hit = (u >= 0) & (v >= 0) & (u + v <= 1)
    z = np.where(hit, a[None, :, 2] + u * (b[:, 2] - a[:, 2])[None] + v * (cc[:, 2] - a[:, 2])[None], -np.inf).max(1)
    rho2 = dx * dx + (ys - c[1]) ** 2; zb = np.where(rho2 < R_new * R_new, c[2] + np.sqrt(np.maximum(R_new * R_new - rho2, 0)), -np.inf)
    idx = np.where(zb > z)[0]
    if not len(idx):
        return 0.0
    best = max(np.split(idx, np.where(np.diff(idx) > 1)[0] + 1), key=len)
    return float(ys[best[-1]] - ys[best[0]])


LIP_SIDES = {}


def lip_sides(tier, pos, tris, tg2, names):
    """which lip each point is of, set at rest (lead's B1855 (5)). lip_sides.json beside this file holds, for each tier, the
    points that go with the jaw (every other point is of the upper lip), with the count of the draw's points and the sha256
    of its triangles so that a list of another mesh is not read on this one. The list was written once from jawOpen's step
    as the fit leaves it BEFORE any step that mends a shape (a point goes with the jaw where jawOpen moves it by half its
    greatest step or more); no later mend of jawOpen changes it. With LIP_SIDES_WRITE=1 the list is written anew from the
    shape as it stands at this call (before the corner step); without it a list that does not fit the mesh stops the build."""
    n = len(pos); k = names.index("jawOpen"); jaw = np.zeros((n, 3)); jaw[tg2[k][0]] = tg2[k][1]
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lip_sides.json"); sha = hashlib.sha256(np.ascontiguousarray(tris, "<i4").tobytes()).hexdigest()
    rec = json.load(open(path)) if os.path.exists(path) else {"what": "the points of each tier's head that go with the jaw (every other point is of the upper lip), by their numbers as fit_head.py holds them when it makes the lips' folds; set at rest, written by fit_head.py with LIP_SIDES_WRITE=1"}
    if os.environ.get("LIP_SIDES_WRITE") == "1":
        jm = np.linalg.norm(jaw, axis=1); rec[tier] = {"points": n, "trianglesSha256": sha, "withTheJaw": [int(i) for i in np.where(jm >= 0.5 * jm.max())[0]]}
        with open(path, "w") as f:
            json.dump(rec, f, separators=(",", ":")); f.write("\n")
    t = rec.get(tier)
    if not t or t["points"] != n or t["trianglesSha256"] != sha:
        raise SystemExit(f"lip_sides.json does not fit the {tier} mesh ({n} points, triangles {sha[:12]}): build once with LIP_SIDES_WRITE=1, before any mend of a shape")
    upper = np.ones(n, dtype=bool); upper[np.asarray(t["withTheJaw"], dtype=np.int64)] = False
    jm = np.linalg.norm(jaw, axis=1); now = jm < 0.5 * jm.max()
    LIP_SIDES.clear(); LIP_SIDES.update({"upper": upper, "jaw": jaw})
    lap(f"{tier} the lips' sides from the list: " + json.dumps({"points": n, "withTheJaw": int((~upper).sum()), "pointsJawOpensStepWouldSortOtherwiseBeforeTheCornerStep": int((now != upper).sum())}))


def corner_follow(pos, tris, st_, part_, tg2, names, C):
    """the lower lip beside a mouth corner goes with the corner as the jaw opens (lead's B1804 (2): the laugh's mouth corner).
    MEASURED on the pair of a291090d at the laugh's peak (jawOpen 0.50), from the front: the opening stands 0.079 of its width
    tall at 0.02 of its width from his left corner, 0.105 at 0.04 and 0.146 at 0.076, where F2's laugh reads 0.065 at 0.04 and
    0.112 at 0.076: the lips part at once beside the corner and F2's part as a wedge. MEASURED cause, by each shape's share of
    how far the lower lip's rim stands under the corner in that pose: at 8.3 mm from the corner at rest (5.1 mm in the pose) the
    rim stands 17.0 mm under it, 7.5 mm of that from jawOpen at 0.5, 5.2 from mouthSmile (which lowers the upper lip's rim by
    3.4 there, so parts the lips by 1.8), 1.2 from mouthLowerDown; in jawOpen at 1 the corner goes down 17.6 mm, the lower rim
    2 mm from it 25 mm and 8 mm from it 33 mm, while the upper rim keeps within 2.4 mm of the corner out to 8 mm and within
    10 mm out to 26 mm. So the lower lip leaves the corner within 8 mm and the upper lip over 26 mm and more. Here, in each
    of C["shapes"], every skin point within reachM of a corner at rest that the shape takes DOWN past the corner takes the
    corner's own move and the share (its distance from the corner over reachM, to the power of `power`) of what its own move
    differs from the corner's by; a point the shape takes down past the corner by under lowerOverM takes the change by that
    share, so the change begins without a step at the corner's own height. Then no edge may tear (lead's B1069): where an edge
    of the skin would part by over shapeTornOverM and by over twice what it parted by before this step plus shapeTornOverOldM,
    its two ends are drawn together until it does not (a point this step did not move stays). The corner's own move, and so
    the mouth's width in every face, stays; nothing moves at rest; the smile's own shape is not changed (in a shut smile the
    lips lie together and a lift of the lower lip there would pass it through the upper). Points at one place with one move
    take one share, so a copy stays with its point. The lips' folds and the teeth's tucks are made BEFORE this (lead's B1855 (5)),
    so no other shape's fold is laid by what this does to jawOpen."""
    n = len(pos); sk = part_ == 0; hidden = sk & (st_ == 2); showing = sk & (st_ == 0)
    ts0 = tris[sk[tris].all(1)]; tf = ts0[hidden[ts0].any(1)]; on = np.zeros(n, dtype=bool); on[tf] = True; on &= showing; rim = np.where(on)[0]
    rec = {"reachMm": round(C["reachM"] * 1e3, 2), "power": C["power"], "lowerOverMm": round(C["lowerOverM"] * 1e3, 2), "rimPoints": int(len(rim)), "shapes": {}}
    for nm in C["shapes"]:
        k = names.index(nm); was = np.zeros((n, 3)); was[tg2[k][0]] = tg2[k][1]
        _, pl_ = np.unique(np.c_[np.round(pos, 7), np.round(was, 7)], axis=0, return_inverse=True); pl_ = pl_.ravel()
        rep = np.full(int(pl_.max()) + 1, n, dtype=np.int64); np.minimum.at(rep, pl_, np.arange(n)); rep = rep[pl_]
        ts = rep[ts0]; E = np.unique(np.sort(np.vstack([ts[:, [0, 1]], ts[:, [1, 2]], ts[:, [2, 0]]]), axis=1), axis=0); E = E[E[:, 0] != E[:, 1]]; e0, e1 = E[:, 0], E[:, 1]
        D = was.copy(); srec = {"corners": {}}
        for side, sgn in (("Left", 1.0), ("Right", -1.0)):
            c = int(rim[np.argmax(sgn * pos[rim, 0])]); r = np.linalg.norm(pos - pos[c], axis=1); m = np.where(sk & (r < C["reachM"]))[0]
            Ev = was[m] - was[c]; F = 1 - np.clip(-Ev[:, 1] / C["lowerOverM"], 0.0, 1.0) * (1 - np.clip(r[m] / C["reachM"], 0.0, 1.0) ** C["power"])
            # C["showing"], C["behind"] (1 where not given): the share of that change a place takes where its skin shows and where
            # it is behind the lips (lead's B1886 (3): the showing part cut back, by the px of skin over the pair before's opening)
            shows_ = np.zeros(int(pl_.max()) + 1, dtype=bool); shows_[pl_[showing]] = True
            S = np.where(shows_[pl_[m]], C.get("showing", 1.0), C.get("behind", 1.0))
            D[m] = was[m] + S[:, None] * (was[c] + F[:, None] * Ev - was[m]); assert np.abs(D[c] - was[c]).max() == 0
            srec["corners"][side] = {"cornerAtMm": [round(float(v) * 1e3, 2) for v in pos[c]], "theCornersMoveMm": [round(float(v) * 1e3, 2) for v in was[c]], "skinPointsWithinReach": int(len(m)),
                                     "ofThemChanged": int((np.abs(D[m] - was[m]).max(1) > 0).sum()), "ofThemBehindTheLips": int((hidden[m] & (np.abs(D[m] - was[m]).max(1) > 0)).sum())}
        D = D[rep]; asked = D.copy(); still = np.abs(D - was).max(1) == 0
        j0 = np.linalg.norm(was[e0] - was[e1], axis=1); lim = np.maximum(K["shapeTornOverM"], 2 * j0 + K["shapeTornOverOldM"]) - 2e-5
        torn_asked = int((np.linalg.norm(D[e0] - D[e1], axis=1) > lim + 2e-5).sum()); rounds = 0
        for rounds in range(C["rounds"]):
            d = D[e0] - D[e1]; j = np.linalg.norm(d, axis=1); v = np.where(j > lim)[0]
            if not len(v): break
            cor = d[v] * ((j[v] - lim[v]) / j[v])[:, None]; fa = still[e0[v]]; fb = still[e1[v]]
            wa = np.where(fa, 0.0, np.where(fb, 1.0, 0.5)); wb = np.where(fb, 0.0, np.where(fa, 1.0, 0.5))
            acc = np.zeros((n, 3)); cnt = np.zeros(n); np.add.at(acc, e0[v], -cor * wa[:, None]); np.add.at(acc, e1[v], cor * wb[:, None]); np.add.at(cnt, e0[v], 1); np.add.at(cnt, e1[v], 1)
            mv = cnt > 0; D[mv] += acc[mv] / cnt[mv][:, None]
        D = D[rep]; D[still] = was[still]; j1 = np.linalg.norm(D[e0] - D[e1], axis=1)
        ix2 = np.where(np.abs(D).max(1) > 0)[0]; tg2[k] = (ix2, D[ix2].astype(tg2[k][1].dtype))
        srec.update({"aPointsMoveChangedAtMostMm": round(float(np.linalg.norm(D - was, axis=1).max()) * 1e3, 2), "edgesThatWouldHaveTornAsAsked": torn_asked, "roundsOfDrawingTogether": int(rounds),
                     "aPointKeptShortOfTheAskedMoveByAtMostMm": round(float(np.linalg.norm(D - asked, axis=1).max()) * 1e3, 2),
                     "edgesTornByIt": int(((j1 > K["shapeTornOverM"]) & (j1 > 2 * j0 + K["shapeTornOverOldM"])).sum()), "anEdgesPartingMostMmBeforeAndAfter": [round(float(j0.max() * 1e3), 2), round(float(j1.max() * 1e3), 2)]})
        rec["shapes"][nm] = srec
    return rec


def lip_fold(pos, tris, st_, part_, tg2, names, C, laid=None, lower=False):
    """the upper lip's hidden fold out of the teeth's way once the lips part (lead's B1351 (3): the film's upper row seated under the
    lip with no gap above it; B1394 (3): the bar is read in the laugh's peak pose itself). The fold is the skin behind the lips on the
    upper lip: at rest it tucks behind the lower lip and closes the mouth's line; with the lips parted it hung before the upper teeth
    (MEASURED at the laugh's peak on film: 184 of 211 points more than 0.5 mm under the lip's rim, the deepest 8.33 mm). Each fold
    point's need is how far it lies under the lip's rim at its own x IN THE POSE (C["pose"], the laugh's peak whole), less
    underTheEdgeM, plus riseBehindTheEdge for each unit it stands behind the rim (up to riseOverM). The shapes that part the lips
    (C["flatAt"]: name -> its weight in the pose) carry the need between them, each first by its weight's share and then by what the
    others could not carry; a left or right shape by the lip's own move at that place. No lift may tear the mesh (lead's B1069): after
    it no edge parts in the shape by over shapeTornOverM and by over twice what it parted by before plus shapeTornOverOldM, the rule
    of the shapes' own count against the shape AS IT WAS LAID (laid: each carrier's edges' parting before the first lift, so that a
    second pass is held to the same allowance and not to twice its own first lift). Where an edge at its allowance holds a point
    short, its neighbours may rise past their own need by up to pastTheNeedM at the pose to let it up. mouthSmile is left out because
    it alone does not part the lips (MEASURED). No showing point moves; nothing moves at rest. The teeth's tuck that follows moves
    the hidden fold again in mouthSmile and cheekSquint (MEASURED: up to 1.56 mm at 1 on film), so the caller runs fold and tuck
    C["passes"] times and reads the fold last with no lift (rounds 0)."""
    kj = names.index("jawOpen"); n = len(pos)
    def dense(k_):
        d_ = np.zeros((n, 3)); d_[tg2[k_][0]] = tg2[k_][1]; return d_
    # Which lip a point is of is set at rest, by the list written into the tree (lip_sides.json: the points that go with the jaw,
    # every other point is of the upper lip; lead's B1855 (5)), and not by jawOpen's step as it stands when the fold is made:
    # the corner step before this one takes the lower lip's skin beside a corner with the corner, so under half of jawOpen's
    # greatest step, and that skin then counted as upper lip here (MEASURED on the pair of 0299cc1f against a291090d's: the skin
    # behind the lips moved otherwise in mouthLowerDownLeft/Right and mouthUpperUpLeft/Right, by up to 11.65 mm on film).
    upper = LIP_SIDES["upper"].copy()
    # Points doubled at one place (the seams' copies and, since the unwrapping step, the copies the triangles with no room take)
    # are ONE point to the fold: the lift is reckoned on the first of each place, with every triangle read on those firsts, and
    # handed to its copies. MEASURED on the build of 0e81b2ba, where each copy was read alone (a showing point's copy in a hidden
    # triangle counted as fold and was lifted while its point stood): copies parted from their points by up to 6.75 mm in
    # mouthUpperUpLeft on rough (30 points) and 6.95 mm in mouthLowerDownRight on film (26). Two points at one place that jawOpen
    # moves apart (the two sides of the mouth's slit) stay two.
    # (which points are one place is likewise read on jawOpen as the fit left it, before the corner step: LIP_SIDES["jaw"])
    _, pl_ = np.unique(np.c_[np.round(pos, 7), np.round(LIP_SIDES["jaw"], 7)], axis=0, return_inverse=True); pl_ = pl_.ravel()
    rep = np.full(int(pl_.max()) + 1, n, dtype=np.int64); np.minimum.at(rep, pl_, np.arange(n)); rep = rep[pl_]; own = rep == np.arange(n)
    tris = rep[tris]; st_ = st_[rep]; part_ = part_[rep]
    if lower:                                                          # lower_lip_fold's call: the head is handed over upside down (y turned),
        upper = ~upper                                                 # so "upper" is the lip that goes with the jaw and every rule below reads alike
    sk = part_ == 0; fl = sk & (st_ == 2) & upper & own; sh = sk & (st_ == 0)
    tf = tris[fl[tris].any(1)]; edge = np.zeros(n, dtype=bool); edge[tf[sh[tf]]] = True; e = np.where(edge & upper)[0]; f = np.where(fl)[0]
    # the hang is read in the pose itself (C["pose"], the laugh's peak whole): there mouthSmile and the cheek carry the edge and the
    # fold apart (MEASURED on the build that read it at rest: 107 of 211 points still over 0.5 mm under the edge at the peak on film)
    Q = pos.astype(np.float64).copy()
    for nm, w_ in C["pose"].items():
        Q += w_ * dense(names.index(nm))
    E = np.unique(np.sort(np.vstack([tf[:, [0, 1]], tf[:, [1, 2]], tf[:, [2, 0]]]), axis=1), axis=0); E = E[E[:, 0] != E[:, 1]]
    # the lip's edge is the rim itself: the fold's triangles' edges with both ends showing skin of the upper lip, read at the fold
    # point's x along the edge, the lowest of those that span it (mouth_read.py's rule, so the build and the reader count alike)
    Er = E[(edge & upper)[E].all(1)]; xa, xb = Q[Er[:, 0], 0], Q[Er[:, 1], 0]; ya, yb = Q[Er[:, 0], 1], Q[Er[:, 1], 1]; xq = Q[f, 0]
    t_ = np.clip((xq[:, None] - xa[None]) / np.where(np.abs(xb - xa) < 1e-12, 1e-12, xb - xa)[None], 0, 1); on = (xq[:, None] >= np.minimum(xa, xb)[None] - 5e-5) & (xq[:, None] <= np.maximum(xa, xb)[None] + 5e-5)
    yy = np.where(on, ya[None] + t_ * (yb - ya)[None], np.inf); pick = yy.argmin(1); ye = yy.min(1); rp = np.unique(Er); rp = rp[np.argsort(Q[rp, 0])]
    za, zb = Q[Er[:, 0], 2], Q[Er[:, 1], 2]; ze = (za[None] + t_ * (zb - za)[None])[np.arange(len(xq)), pick]
    off = ~on.any(1); near_ = rp[np.abs(Q[rp, 0][None] - xq[off][:, None]).argmin(1)]; ye[off] = Q[near_, 1]; ze[off] = Q[near_, 2]
    # behind the rim the fold is to rise: by riseBehindTheEdge for each unit it stands behind the rim, so that an eye below the
    # mouth's level (the head pitched in the game's pose) does not see its underside between the lip's edge and the row
    need = np.zeros(n); need[f] = np.maximum(ye - C["underTheEdgeM"] + C.get("riseBehindTheEdge", 0.0) * np.clip(ze - Q[f, 2], 0, C.get("riseOverM", 1.0)) - Q[f, 1], 0)
    W = C["flatAt"]; S = {}
    for nm in W:
        D = dense(names.index(nm)); d0 = D[E[:, 0]] - D[E[:, 1]]; j0 = np.linalg.norm(d0, axis=1) if laid is None else laid[nm]
        R = np.maximum(K["shapeTornOverM"], 2 * j0 + K["shapeTornOverOldM"]) - 1e-5; r = np.sqrt(np.maximum(R * R - d0[:, 0] ** 2 - d0[:, 2] ** 2, 0))
        share = np.zeros(n)
        if nm == "jawOpen" or nm in C.get("whole", ()):               # a shape of the whole mouth carries every fold point's need whole
            share[f] = 1.0
        else:                                                          # a left or right shape: by the lip's own move at that place, of its most
            mv = np.linalg.norm(D[rp], axis=1); share[f] = np.interp(Q[f, 0], Q[rp, 0], mv / max(mv.max(), 1e-12))
        S[nm] = {"D": D, "up0": np.maximum(r - d0[:, 1], 0), "up1": np.maximum(r + d0[:, 1], 0), "share": share, "l": np.zeros(n), "j0": j0, "R": R + 1e-5}
    def held(nm, l):                                                   # the largest lift under l that tears no edge
        s_ = S[nm]
        for _ in range(600):
            was = l.copy(); np.minimum.at(l, E[:, 0], l[E[:, 1]] + s_["up0"]); np.minimum.at(l, E[:, 1], l[E[:, 0]] + s_["up1"])
            if np.abs(was - l).max() < 1e-9:
                break
        return l
    def raised(nm, l):                                                 # the least lift over l that lets every point of l have its own: a
        s_ = S[nm]                                                     # point's neighbours rise with it as far as the edge between them asks
        for _ in range(600):
            was = l.copy(); np.maximum.at(l, E[:, 1], l[E[:, 0]] - s_["up0"]); np.maximum.at(l, E[:, 0], l[E[:, 1]] - s_["up1"]); l[~fl] = 0
            if np.abs(was - l).max() < 1e-9:
                break
        return l
    wsum = np.zeros(n)
    for nm in W:
        wsum += W[nm] * S[nm]["share"]
    past = np.where(wsum > 0, C.get("pastTheNeedM", 0.0) / np.maximum(wsum, 1e-12), 0)
    for _ in range(C["rounds"]):
        short = np.maximum(need - sum(W[nm] * S[nm]["l"] for nm in W), 0)
        for nm in W:
            want = S[nm]["l"] + np.where(wsum > 0, short * S[nm]["share"] / np.maximum(wsum, 1e-12), 0)
            if C.get("pastTheNeedM"):
                want = np.minimum(raised(nm, want.copy()), want + past)
            S[nm]["l"] = held(nm, want)
    at = sum(W[nm] * S[nm]["l"] for nm in W); left = np.maximum(need - at, 0)
    rec = {"placesWithCopies": int((np.bincount(rep, minlength=n) > 1).sum()), "copiesReadWithTheirPoint": int((~own).sum()), "foldPoints": int(len(f)), "edgePoints": int(len(e)), "pointsUnderTheEdge": int((need > 0).sum()), "deepestUnderTheEdgeMm": round(float(need.max() * 1e3), 2),
           "atTheMix": {"needCarried": round(float(at.sum() / max(need.sum(), 1e-12)), 3), "pointsLeftOver0.5MmUnder": int((left > 5e-4).sum()), "deepestLeftMm": round(float(left.max() * 1e3), 2),
                        "pointsLiftedPastTheirNeed": int((at > need + 1e-7).sum()), "mostPastItsNeedMm": round(float((at - need)[fl].max() * 1e3), 2)}, "shapes": {}}
    for nm in W:
        s_ = S[nm]; k = names.index(nm); D = s_["D"].copy(); D[:, 1] += s_["l"][rep]; j1 = np.linalg.norm(D[E[:, 0]] - D[E[:, 1]], axis=1)
        ix2 = np.where(np.abs(D).max(1) > 0)[0]; tg2[k] = (ix2, D[ix2])
        rec["shapes"][nm] = {"weightAtTheMix": W[nm], "pointsLifted": int((s_["l"] > 1e-6).sum()), "mostLiftAt1Mm": round(float(s_["l"].max() * 1e3), 2),
                             "edgesTornByTheLift": int(((j1 > K["shapeTornOverM"]) & (j1 > 2 * s_["j0"] + K["shapeTornOverOldM"])).sum()), "anEdgesPartingMostMmBeforeAndAfter": [round(float(s_["j0"].max() * 1e3), 2), round(float(j1.max() * 1e3), 2)]}
    rec["_laid"] = {nm: S[nm]["j0"] for nm in W}
    return rec


def lower_lip_fold(pos, tris, st_, part_, tg2, names, C, laid=None):
    """the lower lip's hidden fold out of the lower row's way once the lips part (lead's B1607 (4), B1633 (5): the lower row a thin
    strip on the mouth's floor, 0.04 of the opening's height against F2's 0.102). The fold is the skin behind the lips on the lower
    lip: at rest it tucks behind the upper lip; with the lips parted it stood OVER the lower lip's rim before the lower row's front
    (MEASURED at the tip's laugh with jawOpen 0.50 on the pair of ae39935c: film 114 of 233 points over 0.5 mm over the rim at
    their own x, rough 24 of 43). lip_fold's own rule, upside down: the head is handed to it with y turned, so a fold point's need
    is how far it stands over the rim in the pose less underTheEdgeM (plus riseBehindTheEdge for each unit behind the rim), and the
    carriers take it DOWN. The carriers are C["flatAt"]: mouthLowerDown alone, so that jawOpen's range stays (B1069: its largest
    move on film is a point of the lower lip's rim, and a fold point beside it moves 63.6 of its 63.63 mm). No showing point
    moves; nothing moves at rest; no tooth, gum or tongue moves."""
    flip = np.array([1.0, -1.0, 1.0]); posm = pos * flip; tgm = [(ix_, d_ * flip) for ix_, d_ in tg2]
    rec = lip_fold(posm, tris, st_, part_, tgm, names, C, laid, lower=True)
    for nm in C["flatAt"]:
        k = names.index(nm); tg2[k] = (tgm[k][0], tgm[k][1] * flip)
    return rec


def tuck_teeth(pos, tris, partn, hidden, tg2, names):
    """no point of the teeth or the tongue in the flesh in any of his faces (tests/faces.head.vince.test.ts; MEASURED before
    this on film: the smile 58 points over 0.2 mm, the deepest 3.24 mm; the laugh 1; the rest face 1; on rough the smile
    6, 0.86 mm). A face is a mix, and a mix carries the mouth's dark lining over a tooth where none of its shapes alone
    does: for 59 of the film's 61 points in the smile the nearest flesh was the lining, not showing skin. Mix by mix
    (presets.json's faces and more) the HIDDEN flesh gives way first: the lining's points and the skin's behind the lips
    within reachM of a point that is through move away from that tooth's own body, a step a round; none that shares its
    place with a showing point moves, so no edge parts and no showing point moves at all. What is still through is then
    drawn onto the nearest point of its own part that is not. Either move m is shared among the mix's shapes k as
    m * w_k / sum(w^2): the mix as a whole moves by m and each shape by less."""
    T = K["teethTuck"]; pre = json.load(open(os.path.join(HERE, "..", "presets.json")))
    mixes = list(pre["faces"].items()) + list(pre.get("more", {}).items())
    soft_t = tris[np.isin(partn[tris[:, 0]], (0, 5))]
    hard_all = np.where(np.isin(partn, (1, 2, 3)))[0]
    _, winv = np.unique(np.round(pos, 7), axis=0, return_inverse=True); winv = winv.reshape(-1)
    can = hidden.copy(); shows_w = np.bincount(winv, weights=(~hidden & ~np.isin(partn, (1, 2, 3))), minlength=winv.max() + 1) > 0; can &= ~shows_w[winv]
    soft_i = np.where(can)[0]
    used = sorted({k for _, mix in mixes for k, w in mix.items() if k in names and w})
    D = {}
    for k in used:
        ix, d_ = tg2[names.index(k)]; a = np.zeros((len(pos), 3)); a[ix] = d_; D[k] = a
    D0 = {k: v.copy() for k, v in D.items()}

    def count():
        row = {}
        for nm, mix in mixes:
            P = pos + sum(w * D[k] for k, w in mix.items() if k in D)
            t = _through(P, soft_t, hard_all); d = _depth(P, soft_t, hard_all[t])
            _, first = np.unique(np.c_[partn[hard_all[t]], np.round(pos[hard_all[t]], 9)], axis=0, return_index=True)
            row[nm] = [int(len(first)), int((d[first] > 2e-4).sum()), round(float(d.max() * 1e3), 2) if len(d) else 0.0]
        return row
    rec = {"pointsThroughOver0.2MmAndDeepestMmBefore": count(), "hiddenPointsThatMayMove": int(len(soft_i)), "faces": {}}
    for _ in range(T["passes"]):
        dirty = False
        for nm, mix in mixes:
            # shared only among the mix's shapes that themselves move the hidden flesh by over sharedAmongShapesMovingItOverM
            # somewhere (a brow's or an eye's shape takes none of it); among all of the mix's if none does
            ws = {k: w for k, w in mix.items() if k in D and w}; mouth = {k: w for k, w in ws.items() if len(soft_i) and np.linalg.norm(D0[k][soft_i], axis=1).max() > T["sharedAmongShapesMovingItOverM"]}
            ws_all = ws; ws = mouth or ws; s2 = sum(w * w for w in ws.values())
            row = rec["faces"].setdefault(nm, {"mostPointsTheFleshMovedOff": 0, "toothPointsDrawn": 0})

            def bad_now():
                P = pos + sum(w * D[k] for k, w in ws_all.items())
                f = _through(P, soft_t, hard_all); Q, W, I = [], [], []
                for prt in (1, 2, 3):
                    ii = hard_all[partn[hard_all] == prt]; fb = f[partn[hard_all] == prt]
                    if not fb.any():
                        continue
                    safe = P[ii[~fb]]
                    for i in ii[fb]:
                        dd = np.linalg.norm(safe - P[i], axis=1)
                        body = safe[dd < T["bodyWithinM"]].mean(0) if (dd < T["bodyWithinM"]).any() else safe[dd.argmin()]
                        way = P[i] - body
                        Q.append(P[i]); W.append(way / max(np.linalg.norm(way), 1e-9)); I.append((i, safe[dd.argmin()] - P[i]))
                return P, np.array(Q), np.array(W), I
            for _r in range(T["rounds"]):
                P, Q, W, I = bad_now()
                if not len(Q) or not len(soft_i):
                    break
                dirty = True; row["mostPointsTheFleshMovedOff"] = max(row["mostPointsTheFleshMovedOff"], len(Q))
                dist, near = cKDTree(Q).query(P[soft_i])
                t = np.clip((dist - T["fullM"]) / (T["reachM"] - T["fullM"]), 0, 1)
                move = W[near] * ((1.0 - t * t * (3 - 2 * t)) * T["stepM"])[:, None]
                # the copies of one place move as one
                mw = np.zeros((winv.max() + 1, 3)); mw[winv[soft_i]] = move; move = mw[winv[soft_i]]
                if s2:
                    for k, w in ws.items():
                        D[k][soft_i] += move * (w / s2)
                else:
                    pos[soft_i] += move
            for _r in range(T["drawRounds"]):
                P, Q, W, I = bad_now()
                if not len(Q):
                    break
                dirty = True; row["toothPointsDrawn"] += len(I)
                for i, m in I:
                    if s2:
                        for k, w in ws.items():
                            D[k][i] += m * (w / s2)
                    else:
                        pos[i] += m
        if not dirty:
            break
    moved = np.zeros(len(pos)); most = {}
    for k in used:
        dd = np.linalg.norm(D[k] - D0[k], axis=1); moved = np.maximum(moved, dd)
        if dd.max() > 0:
            most[k] = round(float(dd.max() * 1e3), 2)
        ix0 = tg2[names.index(k)][0]; keep = np.zeros(len(pos), dtype=bool); keep[ix0] = True; keep |= dd >= K["leastMoveStoredM"]
        ix = np.where(keep)[0]; tg2[names.index(k)] = (ix, D[k][ix])
    # an edge the tuck itself parted: its two ends part by over shapeTornOverM in a shape and by over twice what they
    # parted by before the tuck plus shapeTornOverOldM (the rule of the shapes' own count, against the shape as it was)
    eo = np.unique(np.sort(np.r_[tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]], axis=1), axis=0); parted = {}
    for k in used:
        jo_ = np.linalg.norm(D0[k][eo[:, 0]] - D0[k][eo[:, 1]], axis=1); jn_ = np.linalg.norm(D[k][eo[:, 0]] - D[k][eo[:, 1]], axis=1)
        bad_ = (jn_ > K["shapeTornOverM"]) & (jn_ > 2 * jo_ + K["shapeTornOverOldM"])
        if bad_.any():
            parted[k] = [int(bad_.sum()), round(float(jn_[bad_].max() * 1e3), 2), int((~hidden[eo[bad_]]).any(1).sum())]
    rec["edgesTheTuckPartedTheirMostMmAndThoseWithAShowingEnd"] = parted
    rec.update({"pointsThroughOver0.2MmAndDeepestMmAfter": count(), "pointsMoved": int((moved > 0).sum()), "ofThoseShowing": int(((moved > 0) & ~hidden & ~np.isin(partn, (1, 2, 3))).sum()),
                "ofThoseOfTheTeethOrTongue": int(((moved > 0) & np.isin(partn, (1, 2, 3))).sum()), "largestChangeToAShapeMm": most})
    return rec


def unwrap_and_draw(Hd, Y, out_kind, tg, name):
    spec = K["tiers"][name]
    part, st, tri = Hd["part"], Hd["st"], Hd["tri"]
    outer_t = np.isin(part[tri[:, 0]], (0, 6))
    # skin wholly out of sight (all three corners in an eye opening, behind the lips or under the hair) takes no room in the pictures
    allhid = np.isin(st[tri], (1, 2, 3)).all(1) & outer_t
    # but skin under the hair keeps its room: the shell does not cover all of it from every place (MEASURED from the
    # seat: on film a strip at the temple, on rough a patch over the ear's top, drew the parked texel, white and
    # stretched along the triangles' edges); with room it takes his hair's colour there
    allhid &= ~(st[tri] == 3).any(1)
    # and skin marked as in an eye opening keeps its room where the front sees it all the same (MEASURED on film at
    # rest: 278 such triangles lay in front of the eyeball at the two inner corners and by the outer ones, 0.52 cm2
    # of the parked texel; on rough none): a triangle that is the first thing met along the front's line of sight,
    # or along one turned to either side, in front of the ball; and the triangles within seenRings of those
    SE = K["eyeOpeningSeen"]; cand_t = np.where(allhid & (st[tri] == 1).any(1))[0]; seen_t = np.zeros(len(tri), dtype=bool)
    if len(cand_t):
        box = np.zeros(len(Y), dtype=bool)
        for c in balls_new:
            box |= np.linalg.norm(Y - c, axis=1) < R_new * SE["withinRadii"]
        loc = np.where(outer_t & box[tri].any(1))[0]; is_c = np.zeros(len(tri), dtype=bool); is_c[cand_t] = True
        for yaw in SE["yawsDeg"][name]:
            ca, sa = np.cos(np.radians(yaw)), np.sin(np.radians(yaw)); Rm = np.array([[ca, 0, -sa], [0, 1, 0], [sa, 0, ca]])
            Q = Y @ Rm.T; cb = [Rm @ c for c in balls_new]; mpp = SE["metresAPixel"]
            x0, y0 = Q[box, 0].min(), Q[box, 1].min(); W_, H_ = int((Q[box, 0].max() - x0) / mpp) + 2, int((Q[box, 1].max() - y0) / mpp) + 2
            zb = np.full((H_, W_), -np.inf); who = np.full((H_, W_), -1, dtype=np.int64)
            for ti in loc:
                q = Q[tri[ti]]
                if np.cross(q[1] - q[0], q[2] - q[0])[2] <= 0:
                    continue
                px, py = (q[:, 0] - x0) / mpp, (q[:, 1] - y0) / mpp
                i0, i1, j0, j1 = max(int(px.min()), 0), min(int(px.max()) + 1, W_ - 1), max(int(py.min()), 0), min(int(py.max()) + 1, H_ - 1)
                d = (py[1] - py[2]) * (px[0] - px[2]) + (px[2] - px[1]) * (py[0] - py[2])
                if i1 < i0 or j1 < j0 or abs(d) < 1e-12:
                    continue
                gx, gy = np.meshgrid(np.arange(i0, i1 + 1) + 0.5, np.arange(j0, j1 + 1) + 0.5)
                w0 = ((py[1] - py[2]) * (gx - px[2]) + (px[2] - px[1]) * (gy - py[2])) / d; w1 = ((py[2] - py[0]) * (gx - px[2]) + (px[0] - px[2]) * (gy - py[2])) / d; w2 = 1 - w0 - w1
                z = w0 * q[0, 2] + w1 * q[1, 2] + w2 * q[2, 2]; sub = zb[j0:j1 + 1, i0:i1 + 1]; upd = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z > sub)
                sub[upd] = z[upd]; who[j0:j1 + 1, i0:i1 + 1][upd] = ti
            gx, gy = np.meshgrid(x0 + (np.arange(W_) + 0.5) * mpp, y0 + (np.arange(H_) + 0.5) * mpp); bz = np.full((H_, W_), -np.inf)
            for c in cb:
                r2 = R_new ** 2 - (gx - c[0]) ** 2 - (gy - c[1]) ** 2; bz = np.maximum(bz, np.where(r2 > 0, c[2] + np.sqrt(np.maximum(r2, 0)), -np.inf))
            hit = who[(who >= 0) & (zb > bz)]; seen_t[np.unique(hit[is_c[hit]])] = True
        first = int(seen_t.sum())
        for _ in range(SE["seenRings"][name]):
            pt = np.zeros(len(Y), dtype=bool); pt[tri[seen_t]] = True; seen_t |= is_c & pt[tri].any(1)
        lap("%s: skin in the eye openings that shows: %d triangles first met from the front or %s degrees to a side, %d with their %d rings, of %d with no room; these keep room in the pictures" % (name, first, SE["yawsDeg"][name], int(seen_t.sum()), SE["seenRings"][name], len(cand_t)))
        allhid &= ~seen_t
    # Laid skin with no laid skin round it (lead's B1726 (2)). MEASURED on rough at 44ac8a81: 20 islands of laid skin
    # (joined to no other laid triangle by an edge) share points with triangles that have no room: inside the lips
    # (1.9 to 82.8 mm2), on the sockets' walls (14.0 and 33.2 mm2) and 2 in the nostrils (91.3 and 135.7 mm2). A point with a place in the picture
    # that a triangle with no room also uses must be copied for that triangle (see below); with all of them copied
    # rough stood at 8,042 points, over its 8,000, 70 of them for these islands. So such an island under
    # islandsWithNoRoomUnderMm2 of this tier takes no room and is drawn in the skin's middle colour, as the skin with
    # no room round it is.
    lay_t = outer_t & ~allhid; isl_rec = None; isl_under = T.get("unwrapping", {}).get("islandsWithNoRoomUnderMm2", {}).get(name, 0)
    if isl_under:
        _, wi_ = np.unique(np.c_[np.round(Hd["P"], 6), Hd.get("noWeld", np.zeros(len(Y), dtype=np.int64))], axis=0, return_inverse=True); wi_ = wi_.reshape(-1)
        tl_ = wi_[tri[lay_t]]; nw_ = int(wi_.max()) + 1; ek_ = np.sort(np.stack([tl_[:, [0, 1]], tl_[:, [1, 2]], tl_[:, [2, 0]]], 1), 2).reshape(-1, 2)
        ko_ = np.argsort(ek_[:, 0] * np.int64(nw_) + ek_[:, 1], kind="stable"); ks_ = (ek_[:, 0] * np.int64(nw_) + ek_[:, 1])[ko_]; ts_ = np.repeat(np.arange(len(tl_)), 3)[ko_]; sm_ = ks_[1:] == ks_[:-1]
        _, ct_ = connected_components(coo_matrix((np.ones(int(sm_.sum())), (ts_[:-1][sm_], ts_[1:][sm_])), shape=(len(tl_), len(tl_))), directed=False); cc_ = ct_
        ar_ = 0.5 * np.linalg.norm(np.cross(Y[tri[lay_t][:, 1]] - Y[tri[lay_t][:, 0]], Y[tri[lay_t][:, 2]] - Y[tri[lay_t][:, 0]]), axis=1) * 1e6
        tot_ = np.bincount(ct_, weights=ar_, minlength=int(cc_.max()) + 1); nr_ = np.zeros(len(Y), dtype=bool); nr_[tri[~lay_t]] = True
        meets_ = np.bincount(ct_, weights=nr_[tri[lay_t]].any(1), minlength=len(tot_)) > 0; out_ = (tot_[ct_] < isl_under) & meets_[ct_]; isl_t = np.zeros(len(tri), dtype=bool); isl_t[np.where(lay_t)[0][out_]] = True
        isl_rec = {"underMm2": isl_under, "islands": int(len(np.unique(ct_[out_]))), "triangles": int(out_.sum()), "areaMm2": round(float(ar_[out_].sum()), 1), "theLargestMm2": round(float(tot_[np.unique(ct_[out_])].max()), 1) if out_.any() else 0.0}
        lay_t &= ~isl_t; lap("%s: islands of laid skin that take no room: %s" % (name, json.dumps(isl_rec)))
    Fo = tri[lay_t]; Fm = tri[~lay_t]
    used = np.unique(Fo); re = -np.ones(len(Y), dtype=np.int64); re[used] = np.arange(len(used))
    V = Y[used]; Fc = re[Fo]
    # The unwrapping. MEASURED: xatlas's own charts cut the old film head's skin and hair (19,858 places) into 745 to
    # 1,181 charts however much the copy was evened, and their seams' copies (5,700 to 7,500) took the file over
    # 30,000 points. So the charts are made here: each triangle goes to the one of the six sides of a box its evened
    # copy faces most, a chart is the triangles of one side joined by their edges, small charts go over to the side
    # round them, each chart is laid flat by looking along its side; xatlas only packs them.
    # (the ears' points are never joined by place: a number of its own each, so the piece's seams stay seams)
    _, wfirst, winv = np.unique(np.c_[np.round(Hd["P"][used], 6), Hd.get("noWeld", np.zeros(len(Y), dtype=np.int64))[used]], axis=0, return_index=True, return_inverse=True); winv = winv.reshape(-1)
    Fw = winv[Fc]
    nW = len(wfirst)
    e_ = np.unique(np.sort(np.r_[Fw[:, [0, 1]], Fw[:, [1, 2]], Fw[:, [2, 0]]], axis=1), axis=0)
    e_ = e_[e_[:, 0] != e_[:, 1]]
    A_ = coo_matrix((np.ones(len(e_) * 2), (np.r_[e_[:, 0], e_[:, 1]], np.r_[e_[:, 1], e_[:, 0]])), shape=(nW, nW)).tocsr()
    deg = np.maximum(np.asarray(A_.sum(1)).ravel(), 1)
    Vs = V[wfirst].copy()
    for _ in range(spec["unwrapSmoothings"]):
        Vs = 0.5 * Vs + 0.5 * (A_ @ Vs) / deg[:, None]
    fnS = unit(np.cross(Vs[Fw[:, 1]] - Vs[Fw[:, 0]], Vs[Fw[:, 2]] - Vs[Fw[:, 0]]))
    AX = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], dtype=float)
    UA = np.array([[0, 0, -1], [0, 0, 1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0]], dtype=float)
    VA = np.array([[0, -1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, -1, 0]], dtype=float)
    label = np.argmax(fnS @ AX.T, axis=1)
    # the hair's piece comes with its own flat laying: one chart of its own, never joined to another
    pu = Hd.get("pieceUV")
    piece_t = ~np.isnan(pu[used[Fc[:, 0]], 0]) if pu is not None else np.zeros(len(Fc), dtype=bool)
    label[piece_t] = 6
    UA = np.vstack([UA, [0, 0, 0], [0, 0, 0]]); VA = np.vstack([VA, [0, 0, 0], [0, 0, 0]])
    # The hairline's rows (tripo.json hairlineRows; lead's B1696 (3), B1718 (4)). MEASURED on rough of pair 69630091: the
    # 40 triangles the hair's builder named at the front hairline (23 of skin, 17 of hair, 2,772.5 mm2) held 0.34 texels
    # a mm2 at the middle and showed the hair's edge as a smear some 5 mm wide, where film's colour at the same places
    # holds 2.59 a mm2. They are named by their number among the laid triangles, and by the place of each one's middle
    # so that a changed net stops the build; they go into charts of their own (the named triangles that meet at an
    # edge), each laid flat by looking along its own mean facing, at texelsAMm2.
    HR = T.get("hairlineRows", {}).get(name); own_t = np.zeros(len(Fc), dtype=bool)
    if HR:
        off_, ix_ = cKDTree(Y[Fo].mean(1) * 1e3).query(np.array(HR["placesMm"]))
        assert off_.max() < HR["withinMm"] and len(np.unique(ix_)) == len(ix_), "%s: the hairline's rows are not where tripo.json names them (furthest %.2f mm): the net changed, name them anew" % (name, off_.max())
        assert (ix_ == np.array(HR["triangles"])).all(), "%s: the hairline's rows lie where tripo.json names them, at other numbers among the laid triangles; tripo.json must number them so: %s" % (name, json.dumps(ix_.tolist()))
        own_t[ix_] = True; label[own_t] = 7
    # which triangles meet at an edge
    ek = np.sort(np.r_[Fw[:, [0, 1]], Fw[:, [1, 2]], Fw[:, [2, 0]]], axis=1); et = np.tile(np.arange(len(Fw)), 3)
    o_ = np.lexsort((ek[:, 1], ek[:, 0])); ek, et = ek[o_], et[o_]
    same = (ek[1:] == ek[:-1]).all(1)
    ta, tb2 = et[:-1][same], et[1:][same]

    def charts_of(label):
        m = label[ta] == label[tb2]
        g = coo_matrix((np.ones(int(m.sum())), (ta[m], tb2[m])), shape=(len(Fw), len(Fw)))
        return connected_components(g, directed=False)[1]
    for _ in range(spec["smallChartRounds"]):
        comp = charts_of(label); size = np.bincount(comp)
        small = (size[comp] < spec["smallChart"]) & ~piece_t & ~own_t
        if not small.any():
            break
        votes = np.zeros((len(Fw), 8))
        for x_, y_ in ((ta, tb2), (tb2, ta)):
            np.add.at(votes, (x_, label[y_]), np.where(small[y_], 0.25, 1.0))
        votes[:, 7] = 0                                                 # no triangle joins the hairline's own charts
        votes[np.arange(len(Fw)), label] *= 0.5
        label = np.where(small & (votes.sum(1) > 0), np.argmax(votes, axis=1), label)
    comp = charts_of(label)
    # each chart's own points, laid flat along its side
    key = comp[:, None] * np.int64(nW) + Fw
    uk, kinv = np.unique(key.reshape(-1), return_inverse=True)
    Fx = kinv.reshape(-1, 3); cx = uk // nW; px_ = uk % nW
    lab_c = np.zeros(int(comp.max()) + 1, dtype=int); lab_c[comp] = label
    uv_in = np.c_[(Vs[px_] * UA[lab_c[cx]]).sum(1), (Vs[px_] * VA[lab_c[cx]]).sum(1)]
    # the old point each corner is: the chart's point takes the old point of the first corner that uses it
    old_of = np.zeros(len(uk), dtype=np.int64); old_of[Fx.reshape(-1)[::-1]] = Fc.reshape(-1)[::-1]
    if piece_t.any():
        pm = lab_c[cx] == 6; uvp = pu[used[old_of[pm]]]
        a3 = 0.5 * np.linalg.norm(np.cross(Vs[Fw[piece_t][:, 1]] - Vs[Fw[piece_t][:, 0]], Vs[Fw[piece_t][:, 2]] - Vs[Fw[piece_t][:, 0]]), axis=1).sum()
        q = pu[used[Fc[piece_t]]]; a2 = 0.5 * np.abs((q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1])).sum()
        uv_in[pm] = uvp * np.sqrt(a3 / a2)
    # xatlas leaves out a triangle whose area is under 1.2e-7 of its unit squared and hands its corners the picture's
    # corner (MEASURED at 89f6474f, in metres: 1,185 triangles of film and 68 of rough, 332 and 3 of them at the eyes,
    # drew the texel at 0, 0, his hair's dark). So the charts go to it in millimetres; the packing does not depend
    # on the unit.
    def pack(uv_in, pos_in):
        atlas = xatlas.Atlas(); atlas.add_mesh((pos_in * 1e3).astype(np.float32), Fx.astype(np.uint32), uvs=(uv_in * 1e3).astype(np.float32))
        co = xatlas.ChartOptions(); co.use_input_mesh_uvs = True
        po = xatlas.PackOptions(); po.padding = spec["padding"]; po.resolution = spec["picture"]; po.bilinear = True; po.rotate_charts = False
        atlas.generate(co, po)
        return atlas
    # The packing gives a chart the room of its area among the points handed to it, and leaves out a triangle with no
    # area there. MEASURED on the pair of 44ac8a81 (lead's B1726 (2)): 9 of rough's 79 charts were left out, their points
    # at 0, 0 (56 triangles, 582 mm2, inside the lips and on the sockets' inner walls; film 117 triangles): islands of
    # laid skin with no laid skin round them, which the evening had drawn together to nothing. So a chart the evened
    # copy holds under evenedAwayShare of its true area (as a share of what the evening leaves of the whole head's) is
    # handed over as its points lie, flat along its own mean facing; and so are the hairline's own charts, their points made larger until the rows hold texelsAMm2.
    UW = T.get("unwrapping", {}); Vt = V[wfirst]; ncomp = int(comp.max()) + 1

    def area_(Q):
        return 0.5 * np.linalg.norm(np.cross(Q[Fw[:, 1]] - Q[Fw[:, 0]], Q[Fw[:, 2]] - Q[Fw[:, 0]]), axis=1)
    aS_ = np.bincount(comp, weights=area_(Vs), minlength=ncomp); aT_ = np.bincount(comp, weights=area_(Vt), minlength=ncomp)
    away_c = np.where((aS_ < UW.get("evenedAwayShare", 0.0) * aT_ * aS_.sum() / aT_.sum()) & (lab_c != 6))[0]; own_c = np.unique(comp[own_t])
    pos_in = Vs[px_].copy(); mine = np.zeros(len(uk), dtype=bool); kept_ = []
    for c_ in np.union1d(away_c, own_c):
        f_ = Fw[comp == c_]; n_ = np.cross(Vt[f_[:, 1]] - Vt[f_[:, 0]], Vt[f_[:, 2]] - Vt[f_[:, 0]]); s_ = n_.sum(0)
        nm_ = unit(s_[None])[0] if np.linalg.norm(s_) > 0.3 * np.linalg.norm(n_, axis=1).sum() else np.eye(3)[int(np.abs(n_).sum(0).argmax())]
        u_ = np.cross([0.0, 1.0, 0.0], nm_); u_ = unit((u_ if np.linalg.norm(u_) > 1e-6 else np.array([1.0, 0.0, 0.0]))[None])[0]; v_ = -np.cross(nm_, u_)
        m_ = cx == c_; uv_in[m_] = np.c_[Vt[px_[m_]] @ u_, Vt[px_[m_]] @ v_]; pos_in[m_] = Vt[px_[m_]]
        if c_ in own_c:
            mine |= m_; kept_.extend(np.abs(unit(n_) @ nm_).tolist())
    hr_rec = None
    if own_t.any():
        a3_ = 0.5 * np.linalg.norm(np.cross(Y[Fo[own_t][:, 1]] - Y[Fo[own_t][:, 0]], Y[Fo[own_t][:, 2]] - Y[Fo[own_t][:, 0]]), axis=1) * 1e6
        f_own = 1.0; passes = []
        for k_ in range(HR["passes"]):
            pos_try = pos_in.copy(); pos_try[mine] *= f_own
            atlas = pack(uv_in, pos_try); vmap, ind, uv = atlas[0]; q_ = uv[ind.astype(np.int64).reshape(-1, 3)[own_t]] * (spec["picture"] - spec["patch"])
            d_ = 0.5 * np.abs((q_[:, 1, 0] - q_[:, 0, 0]) * (q_[:, 2, 1] - q_[:, 0, 1]) - (q_[:, 2, 0] - q_[:, 0, 0]) * (q_[:, 1, 1] - q_[:, 0, 1])) / a3_
            passes.append({"pointsLargerBy": round(float(f_own), 4), "texelsAMm2": {"least": round(float(d_.min()), 2), "middle": round(float(np.median(d_)), 2), "most": round(float(d_.max()), 2)}})
            if HR["texelsAMm2"] <= np.median(d_) <= HR["texelsAMm2"] * HR["over"]:
                break
            f_own *= np.sqrt(HR["texelsAMm2"] * (1 + HR["over"]) / 2 / np.median(d_))
        assert np.median(d_) >= HR["texelsAMm2"], "%s: the hairline's rows hold %.2f texels a mm2 at the middle after %d packings, under %s" % (name, np.median(d_), len(passes), HR["texelsAMm2"])
        hr_rec = {"triangles": int(own_t.sum()), "chartsOfTheirOwn": int(len(own_c)), "chartPoints": int(mine.sum()), "areaMm2": round(float(a3_.sum()), 1), "shareOfATrianglesAreaKeptByItsChartsLaying": {"least": round(float(min(kept_)), 3), "middle": round(float(np.median(kept_)), 3)},
                  "packings": passes, "texels": int(round(float((d_ * a3_).sum())))}
        lap("%s: the hairline's rows: %s" % (name, json.dumps(hr_rec)))
    else:
        atlas = pack(uv_in, pos_in); vmap, ind, uv = atlas[0]
    away_rec = {"chartsHandedOverAsTheirPointsLie": int(len(away_c)), "theirTriangles": int(np.isin(comp, away_c).sum()), "theirAreaMm2": round(float(aT_[away_c].sum() * 1e6), 1), "evenedAwayShare": UW.get("evenedAwayShare", 0.0),
                "trianglesThePackingStillLeftOut": int((np.abs(uv[ind.astype(np.int64).reshape(-1, 3)]).max(2) == 0).all(1).sum())}
    lap("%s: charts the evening drew together: %s" % (name, json.dumps(away_rec)))
    ind = ind.astype(np.int64).reshape(-1, 3)
    # a triangle's corners as the old points they are (two old points at one place stay two)
    corner_old = np.zeros((len(ind), 3), dtype=np.int64)
    # xatlas keeps the triangles' order
    assert len(ind) == len(Fc)
    vm_old = -np.ones(len(vmap), dtype=np.int64)
    vm_old[ind.reshape(-1)] = used[Fc.reshape(-1)]
    clash = (vm_old[ind] != used[Fc]).any(1)
    vmap = vm_old
    S = spec["picture"]; pa = spec["patch"]
    uv = uv * (1 - pa / S)
    # the old points keep their numbers; the seams' copies come after them
    n = len(Y)
    slot = -np.ones(len(vmap), dtype=np.int64); taken = np.zeros(n, dtype=bool); extra_of = []
    for k_, o in enumerate(vmap):
        if not taken[o]:
            taken[o] = True; slot[k_] = o
        else:
            slot[k_] = n + len(extra_of); extra_of.append(int(o))
    # A triangle with no room in the pictures (skin out of sight, the mouth's inside) used a laid point where it met the
    # laid skin: one corner at that point's place in the picture and the others at the parked texel, so its unwrapping
    # ran across the picture (MEASURED on the pair of 44ac8a81, lead's B1726 (2): film 894 triangles, rough 192, up to
    # 0.45 of the picture each, over the hair's texels too). Such a triangle takes a copy of that point, parked with
    # its others; the copy moves with the point in every shape (the seams' copies' road below).
    # A triangle with no room whose three corners are all laid keeps them where it covers under noRoomShareMost of the
    # picture (it lies in one chart, over its neighbours' skin).
    uv_o = np.zeros((n, 2)); uv_o[vmap[::-1]] = uv[::-1]; lk_ = taken[Fm]; qm_ = uv_o[Fm]
    sh_ = 0.5 * np.abs((qm_[:, 1, 0] - qm_[:, 0, 0]) * (qm_[:, 2, 1] - qm_[:, 0, 1]) - (qm_[:, 2, 0] - qm_[:, 0, 0]) * (qm_[:, 1, 1] - qm_[:, 0, 1]))
    # ... and only where the three lie in ONE chart: a sliver between two charts covers little and still runs across
    # the picture (MEASURED on a trial: one of the mouth's right corner, 0.0000175 of the picture, over 8 hair cells).
    ch_o = -np.ones(n, dtype=np.int64); ch_o[vmap[::-1]] = connected_components(coo_matrix((np.ones(ind.size), (ind.reshape(-1), np.roll(ind, 1, 1).reshape(-1))), shape=(len(vmap), len(vmap))), directed=False)[1][::-1]
    one_ = (ch_o[Fm] == ch_o[Fm][:, :1]).all(1)
    go_ = lk_.any(1) & (~lk_.all(1) | ~one_ | (sh_ > UW.get("noRoomShareMost", 0.0)))
    fm_laid = np.unique(Fm[go_][lk_[go_]]); noroom_rec = {"trianglesWithNoRoomThatUsedALaidPoint": int(lk_.any(1).sum()), "ofThoseWhollyOfLaidPoints": int(lk_.all(1).sum()), "ofThoseAcrossCharts": int((lk_.all(1) & ~one_).sum()), "ofThoseLeftAsTheyLie": int((lk_.any(1) & ~go_).sum()), "pointsCopiedForThem": int(len(fm_laid))}
    if len(fm_laid) and UW.get("copyForNoRoom", False):
        cp_ = -np.ones(n, dtype=np.int64); cp_[fm_laid] = n + len(extra_of) + np.arange(len(fm_laid)); extra_of.extend(int(o) for o in fm_laid)
        Fm[go_] = np.where(cp_[Fm[go_]] >= 0, cp_[Fm[go_]], Fm[go_])
    lap("%s: triangles with no room: %s" % (name, json.dumps(noroom_rec)))
    src_of = np.r_[np.arange(n), np.array(extra_of, dtype=np.int64)]
    UV = np.tile(np.array([1 - 0.5 * pa / S, 1 - 0.5 * pa / S]), (len(src_of), 1))
    UV[slot] = uv
    # a triangle the ears' piece carries wound both ways is written again the other way round, on the same points
    tw_ = Hd["twinned"][lay_t] if "twinned" in Hd else np.zeros(len(ind), dtype=bool)
    tris = np.vstack([slot[ind], slot[ind[tw_]][:, ::-1], Fm])
    # lidOntoHis's or creaseFloor's move (worked out in the laying) is made here: the net is unwrapped, so its points and charts stay; the
    # places, the facings and the three pictures drawn below are the moved net's
    lo_ = LID_ONTO.get(name)
    if lo_ is not None and len(lo_[0]):
        d_, k_ = cKDTree(lo_[0]).query(Y); m_ = d_ < 1e-9; Y = Y.copy(); Y[m_] = lo_[1][k_[m_]]
        lap(f"{name}: {'creaseFloor' if K.get('creaseFloor') else 'lidOntoHis'} moved {int(m_.sum())} points of the net at {len(lo_[0])} places of the laid one")
    pos = Y[src_of]
    # facings: of the laid surface, one a place
    fn = np.cross(Y[tri[:, 1]] - Y[tri[:, 0]], Y[tri[:, 2]] - Y[tri[:, 0]])
    nrm = np.zeros_like(Y)
    for c in range(3):
        np.add.at(nrm, tri[:, c], fn)
    old_n = unit(Hd["N"])
    flat = np.linalg.norm(nrm, axis=1) < 1e-14
    nrm[flat] = old_n[flat]; nrm = unit(nrm)
    if "keepN" in Hd:                                                   # the ears keep his surface's facings
        nrm[Hd["keepN"]] = old_n[Hd["keepN"]]
    NRM = nrm[src_of]
    # The file's own frame for the normal picture (tiers.<tier>.tangents; the readers' "flat patches like cut facets"
    # beside the mouth's corner on rough, lead's B1468 (5)). MEASURED on pair f428227a: with no TANGENT in the file the
    # page builds the picture's frame in each triangle from the moved points, so on rough's large triangles the
    # picture's own turn (large there: it carries all of his surface the net does not) is laid along each moved
    # triangle's own sides and the triangles show as facets; with the picture's strength at 0 they are gone. With a
    # TANGENT at every point the page takes the frame from the points (which no shape moves), the same on both sides
    # of every edge inside a chart. Each point's tangent is the way the picture's first axis runs over its triangles,
    # squared to its facing; its fourth number is +1.
    TAN = None
    if spec.get("tangents"):
        ta = slot[ind]; e1_ = pos[ta[:, 1]] - pos[ta[:, 0]]; e2_ = pos[ta[:, 2]] - pos[ta[:, 0]]
        d1_ = UV[ta[:, 1]] - UV[ta[:, 0]]; d2__ = UV[ta[:, 2]] - UV[ta[:, 0]]
        dt_ = d1_[:, 0] * d2__[:, 1] - d2__[:, 0] * d1_[:, 1]
        tu = (e1_ * d2__[:, 1:] - e2_ * d1_[:, 1:]) * np.sign(dt_)[:, None]   # along the first axis, weighted by the triangle's area
        TAN = np.zeros_like(pos)
        for c in range(3):
            np.add.at(TAN, ta[:, c], tu)
        TAN -= NRM * (TAN * NRM).sum(1, keepdims=True)
        bad_ = np.linalg.norm(TAN, axis=1) < 1e-12
        if bad_.any():                                                  # a point in no drawn triangle: any way squared to its facing
            ax_ = np.where(np.abs(NRM[bad_, :1]) < 0.9, np.array([[1.0, 0.0, 0.0]]), np.array([[0.0, 1.0, 0.0]]))
            TAN[bad_] = ax_ - NRM[bad_] * (ax_ * NRM[bad_]).sum(1, keepdims=True)
        TAN = unit(TAN); BIT = unit(np.cross(NRM, TAN))
    # the pictures (lead's B1185 (3)): each is drawn drawnTimes as wide and high as it is stored, and each texel of that
    # drawing that lies in a triangle of the skin or the hair takes what HIS file shows at the place of his surface
    # nearest to the texel's place on this net: the colour from his colour picture through his own UVs, the roughness
    # and the metal from his picture, and the facing his file shades with there (his facings turned by his normal
    # picture), written into this net's frame as the page builds it. Then each stored texel is the mean of its block.
    S2 = spec["normalPicture"]; S3 = spec["roughnessPicture"]; ss = spec["drawnTimes"]; Sr = S * ss
    xs, ys, ws, ts = [], [], [], []
    px = UV[slot] * Sr                                                  # per atlas point
    for t_i, t in enumerate(ind):
        p = px[t]
        x0, x1 = max(int(np.floor(p[:, 0].min())) - 1, 0), min(int(np.ceil(p[:, 0].max())) + 1, Sr - 1); y0, y1 = max(int(np.floor(p[:, 1].min())) - 1, 0), min(int(np.ceil(p[:, 1].max())) + 1, Sr - 1)
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
        if abs(d) < 1e-12:
            continue
        w0 = ((p[1, 1] - p[2, 1]) * (gx - p[2, 0]) + (p[2, 0] - p[1, 0]) * (gy - p[2, 1])) / d
        w1 = ((p[2, 1] - p[0, 1]) * (gx - p[2, 0]) + (p[0, 0] - p[2, 0]) * (gy - p[2, 1])) / d
        w2 = 1 - w0 - w1
        e = -0.6 / max(np.sqrt(abs(d)), 1.0)
        m = (w0 >= e) & (w1 >= e) & (w2 >= e)
        if m.any():
            xs.append(gx[m].astype(np.int32)); ys.append(gy[m].astype(np.int32)); ws.append(np.stack([w0[m], w1[m], w2[m]], 1).astype(np.float32)); ts.append(np.full(int(m.sum()), t_i, dtype=np.int32))
    xs = np.concatenate(xs); ys = np.concatenate(ys); ws = np.vstack(ws); ts = np.concatenate(ts)
    nH = len(Kh); allow = {1: Kh != 5, 2: np.zeros(nH, dtype=bool), 3: Kh == 2}; allow[2][fair_skin[fair_skin < nH]] = True
    trees = {1: (tree_ne, not_eye), 2: (tree_fair, fair_skin), 3: (tree_hair, hair_places)}
    pic = np.zeros((Sr, Sr, 3), dtype=np.float32); done = np.zeros((Sr, Sr), dtype=bool)
    rpic = np.full((Sr, Sr), T["roughness"], dtype=np.float32); mpic = np.zeros((Sr, Sr), dtype=np.float32)
    npic = np.zeros((Sr, Sr, 3), dtype=np.float32); npic[:, :] = (0, 0, 1)
    n_hidden = n_flat = n_neck = 0; far = 0.0; turns = []; skin_r = []; skin_m = []; keep = []
    groove = {"texelsOverTheGroove": 0, "ofThoseTakenStraightIn": 0, "deepestMm": 0.0, "texelsClassedInAnOpeningThatStandOnHisSkinAndTakeHisFacing": 0}
    for a_ in range(0, len(xs), 1 << 20):
        x_, y_, t_ = xs[a_:a_ + (1 << 20)], ys[a_:a_ + (1 << 20)], ts[a_:a_ + (1 << 20)]
        wc = np.clip(ws[a_:a_ + (1 << 20)].astype(np.float64), 0, 1); wc /= wc.sum(1, keepdims=True)
        tv = slot[ind[t_]]                                              # the three points of each texel's triangle
        place = (pos[tv] * wc[:, :, None]).sum(1); n_ = len(place)
        stv = st[src_of[tv]]; hidden = np.isin(stv, (1, 2)).any(1)      # texels in the eye openings or behind the lips
        _, near = tree_A2.query(place, workers=-1)
        cls = np.zeros(n_, dtype=np.int8); cls[(near < nH) & (A_K[np.minimum(near, nH - 1)] == 5) | hidden] = 1
        # Over his groove above the upper lid a texel takes what his file shows STRAIGHT IN along this net's facing, not at
        # his nearest place (tripo.json's grooveStraightIn says why and what was measured).
        GR = K.get("grooveStraightIn"); shown_ = np.zeros(n_, dtype=bool)
        if GR:
            c_ok = np.zeros(n_, dtype=bool)
            for c in balls_new:
                c_ok |= (np.linalg.norm(place - c, axis=1) < GR["withinM"]) & (place[:, 1] - c[1] > GR["aboveM"])
            j_ = np.where(c_ok & ((cls == 0) | (stv == 1).any(1)) & (near < nH) & (part[src_of[tv]] == 0).all(1) & np.isin(stv, (0, 1)).all(1))[0]
            if len(j_):
                v_ = place[j_] - A_P2[near[j_]]; sd_ = (v_ * A_N2[near[j_]]).sum(1); sk_ = A_K[near[j_]] == 1
                j_ = j_[(sd_ > GR["overM"]) & sk_]
            # a texel classed as inside an eye opening by one corner of its triangle, that stands on his skin or before it, shows
            h_ = np.where(c_ok & hidden & (near < nH) & (part[src_of[tv]] == 0).all(1))[0]
            if len(h_):
                v_ = place[h_] - A_P2[near[h_]]; g_ = (A_K[near[h_]] == 1) & ((v_ * A_N2[near[h_]]).sum(1) > -GR["behindM"]) & (np.linalg.norm(v_, axis=1) < GR["reachM"])
                ok_ = g_ & np.isin(stv[h_], (0, 1, 3)).all(1); shown_[h_[ok_]] = True
                groove["texelsClassedInAnOpeningThatStandOnHisSkinAndTakeHisFacing"] += int(ok_.sum())
                for row_ in np.sort(stv[h_[g_ & ~ok_]], axis=1):
                    groove.setdefault("standingOnHisSkinAndLeftFlatByTheirCornersClasses", {}).setdefault(str(row_.tolist()), 0); groove["standingOnHisSkinAndLeftFlatByTheirCornersClasses"][str(row_.tolist())] += 1
            if len(j_):
                Ng_ = unit((NRM[tv[j_]] * wc[j_][:, :, None]).sum(1)); open_ = np.ones(len(j_), dtype=bool); groove["texelsOverTheGroove"] += len(j_)
                for t__ in np.arange(1, int(round(GR["deepM"] / GR["marchM"])) + 1) * GR["marchM"]:
                    o_ = np.where(open_)[0]
                    if not len(o_):
                        break
                    q_ = place[j_[o_]] - Ng_[o_] * t__; _, nq_ = tree_A2.query(q_, workers=-1); in_ = nq_ < nH; nq_c = np.minimum(nq_, nH - 1)
                    at_ = in_ & (((q_ - A_P2[nq_c]) * A_N2[nq_c]).sum(1) <= GR["restM"]); skin_ = at_ & (A_K[nq_c] == 1)
                    place[j_[o_[skin_]]] = q_[skin_]; near[j_[o_[skin_]]] = nq_[skin_]; open_[o_[at_ | ~in_]] = False
                    groove["ofThoseTakenStraightIn"] += int(skin_.sum()); groove["deepestMm"] = max(groove["deepestMm"], round(float(t__ * 1e3), 2)) if skin_.any() else groove["deepestMm"]
        # skin in an eye opening that keeps room takes his skin's places that are not his painted lashes' dark (MEASURED:
        # from all his skin's places it took that dark, a near black patch of 3 by 4 mm at each inner corner)
        cls[(stv == 1).any(1)] = 2
        if pu is not None:                                              # the piece's texels take his hair's places only
            cls[~np.isnan(pu[src_of[tv[:, 0]], 0]) & (part[src_of[tv[:, 0]]] == 6)] = 3
        col = np.zeros((n_, 3), dtype=np.float32); rgh = np.zeros(n_, dtype=np.float32); met = np.zeros(n_, dtype=np.float32); want = np.zeros((n_, 3)); dist = np.zeros(n_); his_skin = np.zeros(n_, dtype=bool)
        todo = {0: np.where(cls == 0)[0]}
        for c_ in (0, 1, 2, 3):
            i_ = todo[c_] if c_ == 0 else np.where(cls == c_)[0]
            if c_ > 0 and len(i_):
                near[i_] = trees[c_][1][trees[c_][0].query(place[i_], workers=-1)[1]]
            nk_ = near[i_] >= nH                                        # the neck under the cut: places with no triangle of his
            if nk_.any():
                j_ = i_[nk_]; d3, n3 = tree_A2.query(place[j_], k=3, workers=-1); w3 = 1.0 / np.maximum(d3, 1e-7); w3 /= w3.sum(1, keepdims=True)
                col[j_] = (A_C2[n3] * w3[:, :, None]).sum(1); want[j_] = unit((A_N2[n3] * w3[:, :, None]).sum(1)); rgh[j_] = HIS_SKIN_ROUGH; met[j_] = HIS_SKIN_METAL; dist[j_] = d3[:, 0]; n_neck += len(j_)
                i_ = i_[~nk_]
            if not len(i_):
                continue
            th, wh, dh = his_at(place[i_], near[i_], allow.get(c_))
            if c_ == 0:                                                 # a triangle of his that touches his painted eye: his skin outside it instead
                eye_ = (Kh[HIS["tri"][th]] == 5).any(1); cls[i_[eye_]] = 1; i_, th, wh, dh = i_[~eye_], th[~eye_], wh[~eye_], dh[~eye_]
            c4, r4, m4, n4, _ = his_look(th, wh); cr = HIS["tri"][th]
            col[i_] = c4 * (LOW_W[cr] * wh).sum(1)[:, None] + (LOW_ADD[cr] * wh[:, :, None]).sum(1)
            rgh[i_] = r4; met[i_] = m4; want[i_] = n4; dist[i_] = dh; his_skin[i_] = (Kh[cr] == 1).all(1)
        pic[y_, x_] = col; done[y_, x_] = True; rpic[y_, x_] = rgh; mpic[y_, x_] = met
        # the facing, in the frame the page builds at each pixel (no tangents in the file; the picture's green flipped)
        No = unit((NRM[tv] * wc[:, :, None]).sum(1))
        e1 = pos[tv[:, 1]] - pos[tv[:, 0]]; e2 = pos[tv[:, 2]] - pos[tv[:, 0]]
        d1 = UV[tv[:, 1]] - UV[tv[:, 0]]; d2_ = UV[tv[:, 2]] - UV[tv[:, 0]]
        q1p = np.cross(e2, No); q0p = np.cross(No, e1)
        Tt = q1p * d1[:, :1] + q0p * d2_[:, :1]; Bt = q1p * d1[:, 1:] + q0p * d2_[:, 1:]
        det = np.maximum((Tt * Tt).sum(1), (Bt * Bt).sum(1)); sdet = np.where(det > 0, 1.0 / np.sqrt(np.where(det > 0, det, 1.0)), 0.0)
        Tt *= sdet[:, None]; Bt *= sdet[:, None]
        if TAN is not None:                                             # the points' own frame, as the page blends it over the triangle
            Tt = unit((TAN[tv] * wc[:, :, None]).sum(1)); Bt = unit((BIT[tv] * wc[:, :, None]).sum(1))
        M = np.stack([Tt, Bt, No], axis=2)
        good = (np.abs(np.linalg.det(M)) > 1e-6) & ~(hidden & ~shown_)
        groove["texelsShownWithNoFrame"] = groove.get("texelsShownWithNoFrame", 0) + int((shown_ & ~good).sum())
        abc = np.zeros((n_, 3)); abc[:, 2] = 1.0
        abc[good] = np.linalg.solve(M[good], want[good][:, :, None])[:, :, 0]
        if TAN is None:
            abc[:, 1] *= -1.0
        over = abc[:, 2] < 0.1
        groove["texelsShownTurnedOverAndLeftFlat"] = groove.get("texelsShownTurnedOverAndLeftFlat", 0) + int((shown_ & over).sum())
        abc[over] = (0.0, 0.0, 1.0); abc = unit(abc)
        npic[y_, x_] = abc
        n_hidden += int(hidden.sum()); n_flat += int((~good).sum() + over.sum()); far = max(far, float(dist.max()))
        shows = good & ~over & (st[src_of[tv]] == 0).all(1) & (part[src_of[tv]] == 0).all(1) & his_skin   # this net's showing skin on his skin
        turns.append(np.degrees(np.arccos(np.clip((No * want).sum(1), -1, 1)))[shows]); skin_r.append(rgh[shows]); skin_m.append(met[shows])
        k_ = np.where(shows)[0][::7]; keep.append((x_[k_], y_[k_], M[k_].astype(np.float32), want[k_].astype(np.float32)))
    del xs, ys, ws, ts
    turn = np.concatenate(turns); skin_rough = float(np.concatenate(skin_r).mean()); skin_metal = float(np.concatenate(skin_m).mean())
    _, (iy, ix) = ndimage.distance_transform_edt(~done, return_indices=True)
    texels_drawn = int(done.sum()); del done
    pas = pa * ss

    def stored(a, size, fill):
        """the drawing with its empty texels filled from the nearest drawn one and the corner patch set, as the mean of each block"""
        a = a[iy, ix]; a[Sr - pas:, Sr - pas:] = fill; k_ = Sr // size
        return a.reshape((size, k_, size, k_) + a.shape[2:]).mean(axis=(1, 3))
    pic = stored(pic, S, 255.0)                                         # the mouth's parts carry their own colours over white
    rb_ = io.BytesIO()
    if S3:                                                              # 0: no roughness picture, one roughness and one metal for the whole head (the rough tier: his picture's mean over the showing skin)
        r8 = np.zeros((S3, S3, 3), dtype=np.uint8); r8[:, :, 0] = 255
        r8[:, :, 1] = np.clip(stored(rpic, S3, T["roughness"]) * 255 + 0.5, 0, 255).astype(np.uint8); r8[:, :, 2] = np.clip(stored(mpic, S3, 0.0) * 255 + 0.5, 0, 255).astype(np.uint8)
        Image.fromarray(r8).save(rb_, format="PNG", optimize=True)
    del rpic, mpic
    npic = unit(stored(npic, S2, (0, 0, 1))) * 0.5 + 0.5
    del iy, ix
    hair_normal = None
    if HAIRN:
        # the hair's strands as the hair builder drew them into this atlas (lead's B1054 (5)): laid over the texels he drew
        f_ = os.path.join(HAIRN, K["hairNormal"]["file"] % name)
        if sha(f_) != K["hairNormal"]["sha256"][name]:
            raise SystemExit("the hair's normal picture is not the one named in tripo.json: " + f_)
        hn = np.asarray(Image.open(f_).convert("RGBA")).astype(np.float32) / 255.0
        if hn.shape[0] != S2 or hn.shape[1] != S2:
            raise SystemExit("the hair's normal picture is not the atlas's size")
        m_ = hn[:, :, 3] > 0.5; npic[m_] = hn[m_][:, :3]; hair_normal = {"file": os.path.basename(f_), "sha256": sha(f_), "texelsLaidOver": int(m_.sum())}
    cb = io.BytesIO(); Image.fromarray(np.clip(pic + 0.5, 0, 255).astype(np.uint8)).save(cb, format="JPEG", quality=spec["jpegQuality"])
    nb_ = io.BytesIO()
    if spec["normalFormat"] == "JPEG":
        Image.fromarray(np.clip(npic * 255 + 0.5, 0, 255).astype(np.uint8)).save(nb_, format="JPEG", quality=spec["normalJpegQuality"], subsampling=0)
    else:
        Image.fromarray(np.clip(npic * 255 + 0.5, 0, 255).astype(np.uint8)).save(nb_, format="PNG", optimize=True)
    # the bar: this net's shaded facing as the page makes it from the stored normal picture, against his, over the showing skin
    back = np.asarray(Image.open(io.BytesIO(nb_.getvalue())).convert("RGB")).astype(np.float32)
    kx = np.concatenate([k_[0] for k_ in keep]); ky = np.concatenate([k_[1] for k_ in keep]); kM = np.concatenate([k_[2] for k_ in keep]).astype(np.float64); kw = np.concatenate([k_[3] for k_ in keep]).astype(np.float64)
    mback = his_picture(back, np.c_[(kx + 0.5) / Sr, (ky + 0.5) / Sr]) / 255.0 * 2 - 1; mback[:, 1] *= -1.0 if TAN is None else 1.0
    shaded = unit(np.einsum("nij,nj->ni", kM, mback.astype(np.float64)))
    turn_shaded = np.degrees(np.arccos(np.clip((shaded * kw).sum(1), -1, 1)))
    del back, keep, kM, kw
    # the shapes with the seams' copies
    where = {}
    for k_, o in enumerate(extra_of):
        where.setdefault(o, []).append(n + k_)
    tg2 = []
    for ix_, d_ in tg:
        add_i = [c for i in ix_ for c in where.get(int(i), [])]; add_d = [d_[k_] for k_, i in enumerate(ix_) for _ in where.get(int(i), [])]
        if add_i:
            ix2 = np.r_[ix_, np.array(add_i, dtype=np.int64)]; dd = np.vstack([d_, np.array(add_d)])
            o_ = np.argsort(ix2); tg2.append((ix2[o_], dd[o_]))
        else:
            tg2.append((ix_, d_))
    partn = part[src_of].astype(np.float32)
    showing = (st[src_of] == 0) & (part[src_of] == 0)
    kk = out_kind[src_of]
    partn[showing & (kk == 2)] = 6; partn[showing & (kk == 3)] = 7
    hid = (part[src_of] == 5) | ((part[src_of] == 0) & (st[src_of] == 2)); nms = list(Hd["names"]); fold = None; laid_ = None
    # The lower row's back teeth (lead's B1568 (4): the pale lump low in the mouth beside the toothpick; F2's laughing face
    # shows of the lower row a level strip of its front teeth's tops over the lower lip and no tooth at a corner).
    # MEASURED by lower_row.py on the pair of 57d1c55d at the laugh's peak: the lower row's back teeth, 75 to 95 mm
    # behind its front, stand 9.7 mm over its front teeth's tops and show through the mouth's near corner over the lip,
    # while the front tops stand under the lip's rim. Here the row is made level at rest: what of it stands over a line
    # keeps the share `keep` of that height; the line is the front tops' (the highest point of the row's front
    # frontDepthM within middleHalfM of its middle) plus overFrontM, and it falls by dropBackM between backFromM and
    # backToM behind the row's front, so the back teeth's tops end under the front's as the jaw's turn lifts them at an
    # open mouth. Only the lower row's own points move, only in y, only at rest: no shape, no gum, no tongue, no lining
    # and no upper tooth moves (the mouth's builder's line of 8:25 AM MT, Dec 6: no reader of his reads these teeth).
    LR = K.get("lowerRowLevel"); lower_row = None
    if LR:
        li = np.where(partn == 2)[0]; behind = pos[li, 2].max() - pos[li, 2]
        fr = li[(behind < LR["frontDepthM"]) & (np.abs(pos[li, 0] - np.median(pos[li, 0])) < LR["middleHalfM"])]; top = float(pos[fr, 1].max())
        t_ = np.clip((behind - LR["backFromM"]) / (LR["backToM"] - LR["backFromM"]), 0, 1)
        line = top + LR["overFrontM"] - LR["dropBackM"] * t_ * t_ * (3 - 2 * t_); over = pos[li, 1] - line; up = over > 0; back = behind > LR["backToM"]
        lower_row = {"pointsOfTheLowerRow": int(len(li)), "pointsLowered": int(up.sum()), "theRowsHighestPointOverItsFrontTopsMmBefore": round(float(pos[li, 1].max() - top) * 1e3, 2),
                     "theBackTeethsTopsOverTheFrontTopsMmBefore": round(float(pos[li[back], 1].max() - top) * 1e3, 2)}
        pos[li[up], 1] = (line + over * LR["keep"])[up]
        lower_row.update({"theRowsHighestPointOverItsFrontTopsMmAfter": round(float(pos[li, 1].max() - top) * 1e3, 2), "theBackTeethsTopsOverTheFrontTopsMmAfter": round(float(pos[li[back], 1].max() - top) * 1e3, 2),
                          "largestMoveMm": round(float((over * (1 - LR["keep"]))[up].max()) * 1e3, 2)})
        lap(f"{name} the lower row made level: " + json.dumps(lower_row))
    lip_sides(name, pos, tris, tg2, nms)
    if K.get("lipFold"):
        fold = lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, K["lipFold"]); laid_ = fold.pop("_laid")
        lap(f"{name} the lips' fold: " + json.dumps(fold))
    teeth = tuck_teeth(pos, tris, partn, hid, tg2, nms) if K.get("teethTuck") else None
    if teeth:
        lap(f"{name} teeth: " + json.dumps(teeth))
    if fold:                                                           # the tuck moved the hidden fold again: fold and tuck again, then read the fold last
        fold = {"first": fold, "again": []}
        for _ in range(K["lipFold"].get("passes", 1) - 1):
            f2 = lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, K["lipFold"], laid_); f2.pop("_laid"); t2 = tuck_teeth(pos, tris, partn, hid, tg2, nms) if teeth else None
            fold["again"].append({"fold": f2, "teethThroughOver0.2MmAndDeepestMmBeforeTheTuckAgain": t2["pointsThroughOver0.2MmAndDeepestMmBefore"] if t2 else None,
                                  "teethThroughAfter": t2.get("pointsThroughOver0.2MmAndDeepestMmAfter") if t2 else None, "pointsTheTuckMovedAgain": t2.get("pointsMoved") if t2 else None})
            lap(f"{name} the lips' fold and the teeth again: " + json.dumps(fold["again"][-1]))
        f3 = lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, dict(K["lipFold"], rounds=0), laid_); f3.pop("_laid")
        fold["readLast"] = {"pointsUnderTheEdge": f3["pointsUnderTheEdge"], "deepestUnderTheEdgeMm": f3["deepestUnderTheEdgeMm"], "pointsLeftOver0.5MmUnder": f3["atTheMix"]["pointsLeftOver0.5MmUnder"],
                            "deepestLeftMm": f3["atTheMix"]["deepestLeftMm"], "edgesTornByAllTheLifts": {k_: v_["edgesTornByTheLift"] for k_, v_ in f3["shapes"].items()},
                            "anEdgesPartingMostMmAsLaidAndNow": {k_: v_["anEdgesPartingMostMmBeforeAndAfter"] for k_, v_ in f3["shapes"].items()}}
        lap(f"{name} the lips' fold read last: " + json.dumps(fold["readLast"]))
    lfold = None
    if K.get("lowerLipFold"):                                          # after the upper lip's: its carriers are not the upper's, and the tuck follows it too
        LF = K["lowerLipFold"]; l1 = lower_lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, LF); laidL = l1.pop("_laid"); lfold = {"first": l1, "again": []}
        lap(f"{name} the lower lip's fold: " + json.dumps(l1))
        for _ in range(LF.get("passes", 1)):
            t2 = tuck_teeth(pos, tris, partn, hid, tg2, nms) if teeth else None
            l2 = lower_lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, LF, laidL); l2.pop("_laid")
            lfold["again"].append({"teethThroughOver0.2MmAndDeepestMmBeforeTheTuck": t2["pointsThroughOver0.2MmAndDeepestMmBefore"] if t2 else None,
                                   "teethThroughAfter": t2.get("pointsThroughOver0.2MmAndDeepestMmAfter") if t2 else None, "pointsTheTuckMoved": t2.get("pointsMoved") if t2 else None, "fold": l2})
            lap(f"{name} the teeth and the lower lip's fold again: " + json.dumps(lfold["again"][-1]))
        t3 = tuck_teeth(pos, tris, partn, hid, tg2, nms) if teeth else None
        l3 = lower_lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, dict(LF, rounds=0), laidL); l3.pop("_laid")
        lfold["readLast"] = {"pointsOverTheRim": l3["pointsUnderTheEdge"], "highestOverTheRimMm": l3["deepestUnderTheEdgeMm"], "pointsLeftOver0.5MmOver": l3["atTheMix"]["pointsLeftOver0.5MmUnder"],
                             "highestLeftMm": l3["atTheMix"]["deepestLeftMm"], "edgesTornByAllTheMoves": {k_: v_["edgesTornByTheLift"] for k_, v_ in l3["shapes"].items()},
                             "anEdgesPartingMostMmAsLaidAndNow": {k_: v_["anEdgesPartingMostMmBeforeAndAfter"] for k_, v_ in l3["shapes"].items()},
                             "teethThroughAtTheLastTuck": t3.get("pointsThroughOver0.2MmAndDeepestMmAfter") if t3 else None}
        if fold:                                                       # and the upper lip's fold read once more, after the tucks that followed the lower's
            f4 = lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, dict(K["lipFold"], rounds=0), laid_); f4.pop("_laid")
            lfold["theUpperFoldReadAfterIt"] = {"pointsUnderTheEdge": f4["pointsUnderTheEdge"], "deepestUnderTheEdgeMm": f4["deepestUnderTheEdgeMm"], "pointsLeftOver0.5MmUnder": f4["atTheMix"]["pointsLeftOver0.5MmUnder"]}
        lap(f"{name} the lower lip's fold read last: " + json.dumps(lfold["readLast"]))
    # The corner step comes AFTER the lips' folds and the teeth's tucks (lead's B1855 (5)). Before them, as d561c55a had it, the
    # folds read jawOpen as the corner step left it and laid themselves otherwise in the shapes that carry them: MEASURED on the
    # pair of 0299cc1f against a291090d's, the skin behind the lips moved otherwise in mouthLowerDownLeft/Right and
    # mouthUpperUpLeft/Right (film up to 11.65 mm, rough 6.36), and with the lips' sides read from the list alone (lip_sides.json)
    # a rest of it stayed (rough: 12, 15, 3 and 7 points, up to 1.92 mm), because the fold's need is read in the laugh's pose,
    # which holds jawOpen. Here every shape but jawOpen leaves the folds as it would with no corner step at all, and in jawOpen
    # the fold beside a corner goes with the corner as the lip before it does.
    corner = None
    if K.get("cornerFollow"):
        corner = corner_follow(pos, tris, st[src_of], part[src_of], tg2, nms, K["cornerFollow"])
        lap(f"{name} the skin round the mouth's corners: " + json.dumps(corner))
    # Speech's shapes (lead's B1859 (2)): they came over from the old head with the fold going with its lip as one piece, so the
    # fold that tucks behind the other lip at rest hangs in the opening once the shape parts the lips (MEASURED in viseme_aa at 1
    # on the pair of a291090d: rough, 59 of the upper lip's fold points under its rim, the deepest 8.2 mm, and 36 of the lower's
    # over its rim, 6.4 mm; film 312, 6.82 mm and 171, 10.5 mm). The lips' folds' own rule, read in the shape itself at 1 and
    # carried by that shape alone: no showing point moves, nothing moves at rest, no other shape moves. Each lip's edges are held
    # to the head's own tear rule against the shape AS IT CAME, read for both lips before either fold is made: a first trial
    # that read the lower lip's after the upper's lift left 36 edges between the two folds over the rule on film and 2 on rough.
    # The teeth's and the tongue's points that stand in the flesh in the shape at 1 are counted before and after and moved by
    # nothing here (they and the lining are the mouth's builder's).
    speech = None
    if K.get("speechFolds"):
        SF = K["speechFolds"]; speech = {}
        soft_ = tris[np.isin(partn[tris[:, 0]], (0, 5))]; hard_ = np.where(np.isin(partn, (1, 2, 3)))[0]
        def in_flesh(nm):
            d_ = np.zeros((len(pos), 3)); d_[tg2[nms.index(nm)][0]] = tg2[nms.index(nm)][1]; P_ = pos + d_
            t_ = _through(P_, soft_, hard_); dd_ = _depth(P_, soft_, hard_[t_])
            return {"points": int(t_.sum()), "over0.2Mm": int((dd_ > 2e-4).sum()), "deepestMm": round(float(dd_.max() * 1e3), 2) if len(dd_) else 0.0}
        for nm in SF["shapes"]:
            one = {"pose": {nm: 1.0}, "flatAt": {nm: 1.0}, "whole": [nm]}; was = in_flesh(nm)
            u0 = lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, dict(SF["upper"], rounds=0, **one)); lu = u0.pop("_laid")
            l0 = lower_lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, dict(SF["lower"], rounds=0, **one)); ll = l0.pop("_laid")
            u = lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, dict(SF["upper"], **one), lu); u.pop("_laid")
            l = lower_lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, dict(SF["lower"], **one), ll); l.pop("_laid")
            u2 = lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, dict(SF["upper"], rounds=0, **one), lu); u2.pop("_laid")
            l2 = lower_lip_fold(pos, tris, st[src_of], part[src_of], tg2, nms, dict(SF["lower"], rounds=0, **one), ll); l2.pop("_laid")
            speech[nm] = {"upper": u, "lower": l,
                          "readLast": {"upperPointsUnderTheRim": u2["pointsUnderTheEdge"], "upperDeepestMm": u2["deepestUnderTheEdgeMm"], "upperPointsOver0.5MmUnder": u2["atTheMix"]["pointsLeftOver0.5MmUnder"],
                                       "upperEdgesTorn": u2["shapes"][nm]["edgesTornByTheLift"], "lowerPointsOverTheRim": l2["pointsUnderTheEdge"], "lowerHighestMm": l2["deepestUnderTheEdgeMm"],
                                       "lowerPointsOver0.5MmOver": l2["atTheMix"]["pointsLeftOver0.5MmUnder"], "lowerEdgesTorn": l2["shapes"][nm]["edgesTornByTheLift"]},
                          "teethAndTonguePointsInTheFleshInTheShapeAt1": {"before": was, "after": in_flesh(nm)}}
        lap(f"{name} speech's folds: " + json.dumps(speech))
    col = Hd["col"][src_of].copy()
    full = np.iinfo(col.dtype).max if col.dtype.kind == "u" else 1.0
    col[np.isin(part[src_of], (0, 6))] = full
    # a hidden point with no place in the pictures: his skin's middle colour over the white patch
    nopic = np.isin(part[src_of], (0, 6)) & ~np.isin(np.arange(len(src_of)), slot)
    lin = np.where(SKIN_RGB / 255 <= 0.04045, SKIN_RGB / 255 / 12.92, ((SKIN_RGB / 255 + 0.055) / 1.055) ** 2.4)
    col[nopic, :3] = (lin * full).astype(col.dtype) if col.dtype.kind == "u" else lin
    # the hair's shell is drawn one-sided: a triangle of it wound against its points' stored facings is a hole from
    # outside (lead's B1083 A). Each such is wound the other way; no point moves and no facing changes. The hair here
    # is what the file calls hair: the shell's points and the skin's that lie on his painted hair.
    fT = np.cross(pos[tris[:, 1]] - pos[tris[:, 0]], pos[tris[:, 2]] - pos[tris[:, 0]]); against = (fT * NRM[tris].sum(1)).sum(1) < 0
    hair_t = (partn[tris] == 6).any(1); rewound = against & hair_t
    tris[rewound] = tris[rewound][:, [0, 2, 1]]
    wound = {"hairTrianglesWoundAgainstTheirFacingsRewound": int(rewound.sum()), "ofThoseWhollyOfTheHair": int((rewound & (partn[tris] == 6).all(1)).sum()), "otherTrianglesOfTheHeadWoundAgainstTheirFacings": int((against & ~hair_t).sum())}
    lap(f"{name} winding: " + json.dumps(wound))
    rec = {**({"hairlineRows": hr_rec} if hr_rec else {}), "unwrapping": {**away_rec, **noroom_rec, "islandsOfLaidSkinThatTakeNoRoom": isl_rec}, "charts": int(atlas.chart_count), "chartsMadeHere": int(comp.max()) + 1, "trianglesWhoseCornersShareAnAtlasPointWithAnotherOldPoint": int(clash.sum()), "seamCopies": int(len(extra_of)), "headPoints": int(len(pos)), "headTriangles": int(len(tris)), "colourPicture": S, "colourBytes": len(cb.getvalue()), "normalPicture": S2, "normalBytes": len(nb_.getvalue()), "roughnessPicture": S3, "roughnessBytes": len(rb_.getvalue()),
           "drawnTimesAsWide": ss, "hairNormal": hair_normal, "texelsDrawn": texels_drawn, "texelsInTheEyeOpeningsOrBehindTheLips": n_hidden, "texelsLeftFlat": n_flat, "grooveStraightIn": groove, "texelsOfTheNeckUnderTheCut": n_neck,
           "showingSkinOnHisSkin": {"how": "texels of the drawing in a triangle of this net's showing skin whose place of his surface lies on his skin; the facings read at every 7th of them through the stored normal picture as the page reads it (no tangents in the file, the frame built at each pixel from the triangle's UVs and the facing between its corners)",
                                    "turnFromThisNetsOwnFacingToHisShadedFacingDegrees": {"middle": round(float(np.median(turn)), 2), "p95": round(float(np.percentile(turn, 95)), 2)},
                                    "turnFromThisNetsShadedFacingToHisShadedFacingDegrees": {"middle": round(float(np.median(turn_shaded)), 2), "p95": round(float(np.percentile(turn_shaded, 95)), 2), "most": round(float(turn_shaded.max()), 2), "read": int(len(turn_shaded))},
                                    "hisRoughnessMean": round(skin_rough, 4), "hisMetalMean": round(skin_metal, 4)},
           "farthestHisSurfaceFromATexelMm": round(far * 1e3, 2)}
    rec["winding"] = wound
    lap(f"{name} unwrapped and drawn: " + json.dumps(rec))
    if fold:
        rec["lipFold"] = fold
    if lfold:
        rec["lowerLipFold"] = lfold
    if teeth:
        rec["teethTuck"] = teeth
    if lower_row:
        rec["lowerRowLevel"] = lower_row
    if corner:
        rec["cornerFollow"] = corner
    if speech:
        rec["speechFolds"] = speech
    if K.get("lipBand"):                                               # last of the lips' steps, after every fold: lip_band.py (lead's B2884 (3)(a), B2908 (4))
        import lip_band
        tg2, rec["lipBand"] = lip_band.tuck(pos, tris, part[src_of], np.where((part[src_of] == 0) & (st[src_of] == 2))[0], tg2, nms, K["lipBand"])
        lap(f"{name} lip's band: " + json.dumps(rec["lipBand"]))
    return {"behind": np.where((part[src_of] == 0) & (st[src_of] == 2))[0], "pos": pos, "nrm": NRM, "tan": TAN, "uv": UV, "tris": tris, "part": partn, "col": col, "tg": tg2, "colour": cb.getvalue(), "normal": nb_.getvalue(), "roughness": rb_.getvalue(), "skinRoughness": skin_rough, "skinMetal": skin_metal, "src_of": src_of}, rec


# ------------------------------------------------------------------ writing
def write(Hd, G, name, toothpick_t, ride, stick=None):
    j, acc = Hd["j"], Hd["acc"]
    blobs, views, accs = [], [], []

    def view(b, target=None):
        o = sum(len(x) for x in blobs)
        blobs.append(b + b"\0" * ((-len(b)) % 4))
        views.append({"buffer": 0, "byteOffset": o, "byteLength": len(b)} | ({"target": target} if target else {}))
        return len(views) - 1

    def put(arr, ctype, typ, target=34962, normalized=False, minmax=False):
        a = {"bufferView": view(np.ascontiguousarray(arr).tobytes(), target), "componentType": ctype, "count": int(len(arr)) if typ != "SCALAR" else int(arr.size), "type": typ}
        if normalized:
            a["normalized"] = True
        if minmax:
            a["min"] = [float(x) for x in arr.min(0)]; a["max"] = [float(x) for x in arr.max(0)]
        accs.append(a); return len(accs) - 1

    def copy_acc(i, scale=None):
        a = j["accessors"][i]; arr = acc(i)
        if scale is not None:
            arr = (arr * scale).astype(arr.dtype)
        is_idx = a["type"] == "SCALAR" and a["componentType"] in (5121, 5123, 5125)
        return put(arr, a["componentType"], a["type"], 34963 if is_idx else 34962, a.get("normalized", False), "min" in a)
    mats = j["materials"]; keep_m = {}; new_mats = []

    def mat(i):
        if i not in keep_m:
            keep_m[i] = len(new_mats); new_mats.append(mats[i])
        return keep_m[i]
    # the head's own material, its numbers his file's (lead's B1185 (3) d): his colour, normal, roughness and metal pictures
    # with his factors; a tier with no roughness picture takes one roughness and one metal, his picture's means over the showing skin
    hm_ = HIS["material"]
    head_m = {"name": "clay_head", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": hm_["metallicFactor"], "roughnessFactor": hm_["roughnessFactor"], "metallicRoughnessTexture": {"index": 2}}, "normalTexture": {"index": 1}}
    if not G["roughness"]:
        head_m["pbrMetallicRoughness"] = {"baseColorTexture": {"index": 0}, "metallicFactor": round(G["skinMetal"], 4), "roughnessFactor": round(G["skinRoughness"], 4)}
    one_ = K["tiers"][name].get("oneRoughnessAsAPictureOnTheSecondUnwrapping", 0); one_png = b""
    if one_ and not G["roughness"]:
        # tests/faces.head.vince.test.ts asks of the rough head: no metal, and its roughness read from a picture under
        # 4096 bytes on the second unwrapping. The one number (his picture's mean over the showing skin) is that
        # picture's every texel; every point's place on the second unwrapping is its middle.
        b_ = io.BytesIO(); a_ = np.zeros((one_, one_, 3), dtype=np.uint8); a_[:, :, 1] = int(round(G["skinRoughness"] * 255)); Image.fromarray(a_).save(b_, format="PNG", optimize=True); one_png = b_.getvalue()
        head_m["pbrMetallicRoughness"] = {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": 1, "metallicRoughnessTexture": {"index": 2, "texCoord": 1}}
    new_mats.append(head_m)
    meshes, nodes = [], []
    # the eyeballs (lead's B1265 (2) (a)): a plain cap of the ball's radius about the ball's own +z, as far round as
    # ballsBackCutBeyondDeg (the back is never seen), one draw, its colour the eyes' picture of his own texels; the old
    # head's eye material with its colour factor taken out; the node carries the rest turn that sets +z on his disc
    BT = BK["tiers"][name]; eyes_jpg, eyes_rec = ball_picture(BT["tilePx"])
    eye_m = copy.deepcopy([m_ for m_ in mats if m_["name"] == "clay_eye"][0]); eye_m["pbrMetallicRoughness"].pop("baseColorFactor", None)
    eye_tex = 3 if (G["roughness"] or one_png) else 2; eye_m["pbrMetallicRoughness"]["baseColorTexture"] = {"index": eye_tex}
    new_mats.append(eye_m); eye_mi = len(new_mats) - 1; ball_rec = {"points": 0, "triangles": 0, "ringsDeg": {}, "ringsRadiusMm": {}, "segments": BT["segments"], "pictureBytes": len(eyes_jpg), "tilePx": BT["tilePx"], "filled": eyes_rec}
    for bi, (nm, c) in enumerate((("eyeball_L", balls_new[0]), ("eyeball_R", balls_new[1]))):
        m = j["meshes"][Hd["node"][nm]["mesh"]]
        d_, nr_, tr_, uv_, rg_, rm_ = ball_cap(BT, BT["segments"], bi); ball_rec["ringsDeg"][nm] = rg_; ball_rec["ringsRadiusMm"][nm] = rm_
        quat_ = BALL_EYES[bi]["quat"]; HDf = BK.get("hidden") or {}
        if HDf.get("on") and HDf.get("forwardOnTheDarkMiddle"):
            # The ball's own forward through the painted disc's dark middle (lead's B2502 (2), a TRIAL). The cap is made
            # about the axis of his surface's wall, and his painted dark stands to one side of that axis; with his own
            # lower half mirrored over the hidden half the whole dark stands there. Nothing of his paint moves (lead's
            # B1456): the node's rest turn is turned further, onto the dark's middle as disc_middle.py reads it on this
            # cap and this picture, and the cap's points and facings are turned back by the same, so that every point
            # stands in the head at rest where it stood. What changes is the line the game aims: +z of the node.
            img_ = np.asarray(Image.open(io.BytesIO(eyes_jpg)).convert("RGB"), float); m0_, r0_ = disc_middle.dark_middle(d_, tr_, uv_, img_)
            S_, sq_ = _turn_onto(m0_); Q0_ = BALL_EYES[bi]["Q"]; w0_ = d_ @ Q0_.T; d_ = d_ @ S_; nr_ = nr_ @ S_
            ax_, ay_, az_, aw_ = quat_; bx_, by_, bz_, bw_ = [float(x) for x in sq_]
            quat_ = [aw_ * bx_ + ax_ * bw_ + ay_ * bz_ - az_ * by_, aw_ * by_ - ax_ * bz_ + ay_ * bw_ + az_ * bx_, aw_ * bz_ + ax_ * by_ - ay_ * bx_ + az_ * bw_, aw_ * bw_ - ax_ * bx_ - ay_ * by_ - az_ * bz_]
            x_, y_, z_, w_ = quat_; Q1_ = np.array([[1 - 2 * (y_ * y_ + z_ * z_), 2 * (x_ * y_ - z_ * w_), 2 * (x_ * z_ + y_ * w_)], [2 * (x_ * y_ + z_ * w_), 1 - 2 * (x_ * x_ + z_ * z_), 2 * (y_ * z_ - x_ * w_)], [2 * (x_ * z_ - y_ * w_), 2 * (y_ * z_ + x_ * w_), 1 - 2 * (x_ * x_ + y_ * y_)]])
            assert np.abs(Q1_ - Q0_ @ S_).max() < 1e-9 and np.abs(d_ @ Q1_.T - w0_).max() < 1e-9, nm
            m1_, r1_ = disc_middle.dark_middle(d_, tr_, uv_, img_)
            ball_rec.setdefault("forwardOnTheDarkMiddle", {})[nm] = {"darkMiddleOffTheWallsAxisDeg": r0_["darkMiddleOffTheBallsOwnForwardDeg"], "ofThatToHisLeftAndUpDeg": [r0_["darkMiddleOnTheBallDeg"]["toHisLeft"], r0_["darkMiddleOnTheBallDeg"]["up"]],
                                                                   "darkMiddleOffTheBallsOwnForwardDegAfter": r1_["darkMiddleOffTheBallsOwnForwardDeg"], "restTurnXYZW": [round(float(x), 6) for x in quat_],
                                                                   "restTurnXYZWOnTheWallsAxis": [round(float(x), 6) for x in BALL_EYES[bi]["quat"]], "noPointMovedInTheHeadAtRestByOverM": float(np.abs(d_ @ Q1_.T - w0_).max())}
        q = {"attributes": {"POSITION": put(d_.astype("<f4"), 5126, "VEC3", minmax=True), "NORMAL": put(nr_.astype("<f4"), 5126, "VEC3"), "TEXCOORD_0": put(uv_.astype("<f4"), 5126, "VEC2")},
             "indices": put(tr_.reshape(-1).astype("<u2"), 5123, "SCALAR", 34963), "material": eye_mi}
        ball_rec["points"] += len(d_); ball_rec["triangles"] += len(tr_)
        meshes.append({k_: v for k_, v in m.items() if k_ != "primitives"} | {"primitives": [q]})
        nodes.append({"name": nm, "mesh": len(meshes) - 1, "translation": [float(x) for x in c], "rotation": [float(x) for x in quat_]})
    m = j["meshes"][Hd["node"]["toothpick"]["mesh"]]
    # the stick: pick_seat.py's own shape (points, normals, triangles) and tripo.json's colour for it when they are given, else the old stick as it came
    if stick is not None:
        tm_ = copy.deepcopy(mats[m["primitives"][0]["material"]]); tm_["pbrMetallicRoughness"]["baseColorFactor"] = [float(x) for x in T["toothpick"]["colour"]] + [1.0]
        tm_["pbrMetallicRoughness"]["roughnessFactor"] = float(T["toothpick"]["roughness"]); new_mats.append(tm_)
        meshes.append({k_: v for k_, v in m.items() if k_ != "primitives"} | {"primitives": [{"attributes": {"POSITION": put(stick[0].astype("<f4"), 5126, "VEC3", minmax=True), "NORMAL": put(stick[1].astype("<f4"), 5126, "VEC3")}, "indices": put(stick[2].reshape(-1).astype("<u2"), 5123, "SCALAR", 34963), "material": len(new_mats) - 1}]})
    else:
        meshes.append({k_: v for k_, v in m.items() if k_ != "primitives"} | {"primitives": [{"attributes": {k_: copy_acc(v) for k_, v in p["attributes"].items()}, "indices": copy_acc(p["indices"]), "material": mat(p["material"])} for p in m["primitives"]]})
    tp = dict(Hd["node"]["toothpick"]); tp["mesh"] = len(meshes) - 1; tp["translation"] = [float(x) for x in toothpick_t]; tp["extras"] = dict(tp["extras"]); tp["extras"]["rideM"] = ride
    nodes.append(tp)
    pos32 = G["pos"].astype("<f4")
    if G["col"].dtype == np.uint16 and K["coloursAt8Bits"]:
        # lead's B1254 (4) (i): the points' colours at 8 bits a channel, each the nearest 255th to its 65535th
        G["col"] = ((G["col"].astype(np.uint32) + 128) // 257).astype(np.uint8)
    idx = G["tris"].astype("<u2" if len(pos32) < 65536 else "<u4")
    att = {"POSITION": put(pos32, 5126, "VEC3", minmax=True), "NORMAL": put(G["nrm"].astype("<f4"), 5126, "VEC3"), "TEXCOORD_0": put(G["uv"].astype("<f4"), 5126, "VEC2"),
           "COLOR_0": put(G["col"], {np.dtype("uint16"): 5123, np.dtype("uint8"): 5121, np.dtype("float32"): 5126}[G["col"].dtype], "VEC4" if G["col"].shape[1] == 4 else "VEC3", normalized=G["col"].dtype.kind == "u"),
           "_PART": put(G["part"].astype("<f4")[:, None], 5126, "SCALAR")}
    if G["tan"] is not None:
        att["TANGENT"] = put(np.c_[G["tan"], np.ones(len(pos32))].astype("<f4"), 5126, "VEC4")
    if one_png:
        att["TEXCOORD_1"] = put(np.full((len(pos32), 2), 0.5, dtype="<f4"), 5126, "VEC2")
    accs[att["_PART"]]["count"] = len(pos32)
    ind_a = put(idx, 5123 if idx.dtype.itemsize == 2 else 5125, "SCALAR", 34963)
    targets = []
    # the packer's B1067 (4) and B1078 (4): a rough head file may leave out these names and no other; the film file keeps every name
    left_out = set(K["tiers"][name].get("shapesLeftOut", []))
    assert left_out <= set(Hd["names"]), sorted(left_out - set(Hd["names"]))
    for (ix, d_), nm_ in zip(G["tg"], Hd["names"]):
        if nm_ in left_out:
            continue
        if not len(ix):
            accs.append({"componentType": 5126, "count": len(pos32), "type": "VEC3", "min": [0.0, 0.0, 0.0], "max": [0.0, 0.0, 0.0]})
        else:
            d32 = d_.astype("<f4"); full_min = np.minimum(d32.min(0), 0); full_max = np.maximum(d32.max(0), 0)
            accs.append({"componentType": 5126, "count": len(pos32), "type": "VEC3", "min": [float(x) for x in full_min], "max": [float(x) for x in full_max],
                         "sparse": {"count": int(len(ix)), "indices": {"bufferView": view(ix.astype("<u2" if len(pos32) < 65536 else "<u4").tobytes()), "componentType": 5123 if len(pos32) < 65536 else 5125}, "values": {"bufferView": view(d32.tobytes())}}})
        targets.append({"POSITION": len(accs) - 1})
    hm = {k_: v for k_, v in Hd["mesh"].items() if k_ != "primitives"}
    if left_out:
        hm["extras"] = dict(hm["extras"]); hm["extras"]["targetNames"] = [nm_ for nm_ in Hd["names"] if nm_ not in left_out]
        assert len(hm["extras"]["targetNames"]) == len(targets)
    hm["primitives"] = [{"attributes": att, "indices": ind_a, "material": 0, "targets": targets}]
    hm["weights"] = [0.0] * len(targets)
    meshes.append(hm)
    hn = dict(Hd["node"]["head"]); hn["mesh"] = len(meshes) - 1; hn["children"] = [0, 1, 2]
    # The weight of eyeBlink at which the lids meet (lead's B1583 (5) (c): "extras.blinkShutAt written 1 and 1"). The old
    # head's export wrote -1 and -1 where it found no weight, which the faces' reader takes as 1 and 1; this build makes
    # the blink meet at 1 (the blink stage above), so the file says so.
    hn["extras"] = dict(hn["extras"]); hn["extras"]["blinkShutAt"] = {"left": 1.0, "right": 1.0}
    # Which of the skin's points stand behind the lips at rest (this build's own standing 2: the folds of the two lips), by their
    # number in the head's draw. The file names them so that a reader of the file alone (tests/faces.head.vince.test.ts, the
    # mouth's builder) can tell the lip's rim from the fold behind it; nothing draws from it.
    hn["extras"]["skinBehindTheLips"] = [int(i) for i in G["behind"]]
    nodes.append(hn)
    root = dict(Hd["node"]["vince_head"]); root["children"] = [3]
    nodes.append(root)
    g = {"asset": {"version": "2.0", "generator": "pipeline/heads/vince/tripo/fit_head.py"}, "scene": 0, "scenes": [{"nodes": [4]}], "nodes": nodes, "meshes": meshes, "materials": new_mats,
         "textures": [{"source": 0, "sampler": 0}, {"source": 1, "sampler": 0}] + ([{"source": 2, "sampler": 0}] if G["roughness"] or one_png else []) + [{"source": eye_tex, "sampler": 0}], "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071}],
         "images": [{"name": "his_colour", "bufferView": view(G["colour"]), "mimeType": "image/jpeg"}, {"name": "his_normal", "bufferView": view(G["normal"]), "mimeType": "image/jpeg" if G["normal"][:2] == b"\xff\xd8" else "image/png"}] + ([{"name": "his_roughness", "bufferView": view(G["roughness"]), "mimeType": "image/png"}] if G["roughness"] else ([{"name": "his_roughness_one_number", "bufferView": view(one_png), "mimeType": "image/png"}] if one_png else [])) + [{"name": "his_eyes", "bufferView": view(eyes_jpg), "mimeType": "image/jpeg"}],
         "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": sum(len(x) for x in blobs)}]}
    for k_ in ("extensionsUsed", "extensionsRequired"):
        if k_ in j:
            g[k_] = j[k_]
    js_ = json.dumps(g, separators=(",", ":")).encode(); js_ += b" " * ((-len(js_)) % 4)
    binb = b"".join(blobs)
    path = os.path.join(OUT, f"vince-head.{name}.glb")
    with open(path, "wb") as fo:
        fo.write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js_) + 8 + len(binb)))
        fo.write(struct.pack("<II", len(js_), 0x4E4F534A)); fo.write(js_)
        fo.write(struct.pack("<II", len(binb), 0x004E4942)); fo.write(binb)
    others = [p for m_ in meshes[:3] for p in m_["primitives"]]                # the two balls and the pick; the head is the fourth
    other = sum(int(accs[p["attributes"]["POSITION"]]["count"]) for p in others)
    return {"file": os.path.basename(path), "bytes": os.path.getsize(path), "sha256": sha(path), "points": int(len(pos32)) + other, "triangles": int(len(idx)) + sum(int(accs[p["indices"]]["count"]) // 3 for p in others),
            "draws": 1 + len(others), "shapes": len(targets), "eyeballs": ball_rec, "coloursBitsAChannel": int(G["col"].dtype.itemsize * 8)} | ({"shapesLeftOut": sorted(left_out)} if left_out else {})

REC["tiers"] = {}
for name, Hd in (("film", film), ("rough", rough)):
    if os.environ.get("ONLY_TIER", name) != name:                       # a trial, never a proof
        continue
    Y, J, out_kind, tg, rec = lay(Hd, name)
    # the points the press laid on the old column go to the new one (no point over the cut is among them)
    # the old head's flat end, the cap that closed its neck at the ring: it goes. Where his cut stands in front of the
    # collar the new column never enters the collar, so a cap from there to the foot inside would pass through the wall;
    # and the foot lies under the collar's own lid, where nothing is seen
    # (the cap is a piece of its own in the old file, joined to the column only by place: the pieces of the skin, by
    # shared points, that lie wholly at the old ring's level)
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    _t = Hd["tri"]; _e = np.concatenate([_t[:, [0, 1]], _t[:, [1, 2]]])
    _, _lab = connected_components(coo_matrix((np.ones(len(_e)), (_e[:, 0], _e[:, 1])), shape=(len(Y), len(Y))), directed=False)
    _high = np.zeros(_lab.max() + 1, bool); _high[_lab[(Y[:, 1] >= K["ringStaysUnderYM"] + K["ringBlendM"]) | (Hd["part"] != 0)]] = True
    capp_ = ~_high[_lab]; cap_ = capp_[_t].all(1)
    on_col = np.where((Hd["part"] == 0) & (Y[:, 1] < top_d[:, 1].max() + 0.005) & ~capp_)[0]
    on_, new_, new1_, low_, under_ = to_new_column(Y[on_col]); on_col, new_, new1_, low_, under_ = on_col[on_], new_[on_], new1_[on_], low_[on_], under_[on_]
    was_ = Y[on_col].copy(); Y[on_col] = new_
    # the first ring: a point on the tube tied by a triangle to a point that is not under the cut (the cut's edge, his
    # surface over it) sits on its line's crossing place, so no triangle runs from outside the wall to under its top edge
    _tube = np.zeros(len(Y), bool); _tube[on_col[low_]] = True; _und = np.zeros(len(Y), bool); _und[on_col[under_]] = True
    _ts = Hd["tri"][~cap_]; _mix = _tube[_ts].any(1) & ~_und[_ts].all(1)
    _first = np.zeros(len(Y), bool); _first[_ts[_mix][_tube[_ts[_mix]]]] = True
    Y[on_col[_first[on_col]]] = new1_[_first[on_col]]
    # and no lower than the straight way over the rim needs from each point of the cut's edge a triangle ties it to
    # (lead's B1350 (3)); points doubled at one place rise together
    _up, _uy = neck_column.over_the_rim(Y, _ts[_mix], _first, BODY_NECK, NCOL); _rose = np.zeros(0)
    if len(_up):
        _, _pl = np.unique(np.round(Y, 6), axis=0, return_inverse=True); _pl = _pl.ravel(); _to = np.full(_pl.max() + 1, -np.inf); np.maximum.at(_to, _pl[_up], _uy)
        _same = np.where(np.isfinite(_to[_pl]) & _first)[0]; _rose = _to[_pl[_same]] - Y[_same, 1]; Y[_same, 1] = _to[_pl[_same]]
    Hd["tri"] = Hd["tri"][~cap_]
    # where the column has no way into the collar its points stay on the cut's edge: their triangles of no area go too
    _t = Hd["tri"]; _oc = np.zeros(len(Y), bool); _oc[on_col] = True
    flat_ = _oc[_t].any(1) & (np.linalg.norm(np.cross(Y[_t[:, 1]] - Y[_t[:, 0]], Y[_t[:, 2]] - Y[_t[:, 0]]), axis=1) < 2 * NCOL["noAreaUnderM2"])
    # counted, not taken out: a triangle of the column that passes through the collar's wall
    thru_ = np.zeros(len(_t), bool); _c = np.where(~flat_ & _oc[_t].any(1))[0]
    thru_[_c] = neck_column.through_wall(Y[_t[_c]], BODY_NECK, give=NCOL["throughGiveM"])
    if os.environ.get("NECK_T"):
        np.savez(os.environ["NECK_T"] + ".thru.npz", tris=Y[_t[thru_]], first=np.where(_first)[0], Y=Y, tri=_t[~flat_])
    Hd["tri"] = _t[~flat_]
    # the sheet from the cut's edge to the crossing places lies near level or rises inward, and is seen from either
    # side as the head turns: its triangles are written wound both ways, on the same points
    Hd["twinned"] = _first[Hd["tri"]].any(1)
    # and those points keep the column's own facing at their place (MEASURED on rough: the facing summed from the
    # triangles about such a point came out pointing INTO the neck, 0.75 against the outward line, and the normal
    # picture read against it drew a near black notch of 32 to 45 px over the rim from the seat at 3x)
    Hd["N"] = Hd["N"].copy(); Hd["N"][_first] = col_N.reshape(-1, 3)[cKDTree(col_P.reshape(-1, 3)).query(Y[_first])[1]]
    Hd["keepN"] = _first.copy()
    left_ = np.setdiff1d(np.where(capp_)[0], np.unique(Hd["tri"])); Y[left_] = col_P[-1].mean(0)   # the cap's own points, no triangle's now
    rec["column"] = {"pointsCarriedToTheNewColumn": int(len(on_col)), "movedMmMost": round(float(np.linalg.norm(Y[on_col] - was_, axis=1).max()) * 1e3, 2), "lowestYMm": round(float(Y[on_col][:, 1].min()) * 1e3, 2),
                     "capTrianglesTakenOut": int(cap_.sum()), "capPointsLeftWithNoTriangle": int(len(left_)), "columnTrianglesOfNoAreaTakenOut": int(flat_.sum()), "columnPointsOnTheCrossingPlaces": int(_first.sum()), "firstRingPointsLiftedOverTheRim": int(len(_rose)), "liftedMmMost": round(float(_rose.max()) * 1e3, 2) if len(_rose) else 0.0, "columnTrianglesWrittenWoundBothWays": int(Hd["twinned"].sum()), "columnTrianglesThroughTheCollarsWall": int(thru_.sum())}
    lap(f"{name} column: " + json.dumps(rec["column"]))
    if CACHE:
        np.savez(os.path.join(CACHE, f"laid_{name}.npz"), X=Hd["X"], Y=Y, tri=Hd["tri"], part=Hd["part"], st=Hd["st"], P=Hd["P"])
    if os.environ.get("ONLY_LAY"):
        continue
    Hd_u, Y_u, kind_u, tg_u, rec3 = put_piece(Hd, Y, out_kind, tg, name) if PIECE else (Hd, Y, out_kind, tg, None)
    rec4 = None
    if EARS:
        Hd_u, Y_u, kind_u, tg_u, rec4 = put_ears(Hd_u, Y_u, kind_u, tg_u, name)
        lap(f"{name} ears: " + json.dumps(rec4))
    G, rec2 = unwrap_and_draw(Hd_u, Y_u, kind_u, tg_u, name)
    if rec3:
        rec2["hairPiece"] = rec3
    if rec4:
        rec2["ears"] = rec4
    # the toothpick's seat (lead's B1653 (2)(d), B1678 (3), B1683 (2)): pick_seat.py lays the stick on this tier's own lower lip
    # in one direction and fits the rides the page lays it by, on the points as they are written
    left_out_ = set(K["tiers"][name].get("shapesLeftOut", []))
    pre_ = json.load(open(os.path.join(HERE, "..", "presets.json"))); pk_faces = {**{"preset " + k_: v for k_, v in pre_["faces"].items()}, **{"preset " + k_: v for k_, v in pre_.get("more", {}).items()}}
    for k_, v in T["toothpick"]["faces"].items():
        for q_ in T["toothpick"]["facesAt"]:
            pk_faces[f"{k_} x{q_}"] = {n_: w_ * q_ for n_, w_ in v.items()}
    ph = pick_seat.Head(G["pos"].astype(np.float64), G["tris"], G["part"], G["behind"], {nm_: (ix, d_.astype(np.float64)) for (ix, d_), nm_ in zip(G["tg"], Hd["names"]) if nm_ not in left_out_}, Hd["node"]["head"]["extras"]["partNumbers"])
    SP_, SN_, ST_, t_new, ride, rec5 = pick_seat.seat(ph, T["toothpick"], pk_faces)
    rec2["toothpick"] = rec5
    lap(f"{name} toothpick: " + json.dumps({k_: v for k_, v in rec5.items() if k_ != "faces"}) + " the laugh at jawOpen 0.50: " + json.dumps(rec5["faces"].get("laughAtJaw050 x1.0")))
    w = write(Hd_u, G, name, t_new, ride, (SP_, SN_, ST_))
    REC["tiers"][name] = {"written": w, "laid": rec, "drawn": rec2, "toothpickM": [round(float(x), 5) for x in t_new]}
    lap(f"{name} written: " + json.dumps(w))
json.dump(REC, open(os.path.join(OUT, "fit_head.json"), "w"), indent=1)
lap("written")
