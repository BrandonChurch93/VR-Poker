#!/usr/bin/env python3
"""THE HANDS' INTAKE (rulings B1012, 6 and B1033, 3): one unrigged GLB of a hand goes in; the film file of that hand,
bound to the built hand's own 25 bones, comes out, and its mirror for the other side.

  python3 pipeline/hands_intake/intake.py --in <file.glb> --out-dir <folder> [--side left] [--mirror-ok 1]
      [--turns 0] [--film-tris 133910] [--film-bytes 10000000] [--report <file.json>]

What it does, in order (no Blender; numpy and scipy):
 1. READ. Every triangle of every mesh of the file, with its node's place; loose shells under 0.5 in 100 of the
    whole area are dropped and counted. Normals are made where the file has none.
 2. SCALE, AXES, PLACE. The 24 turns of the axes, each plain and mirrored, are tried against the built hand's clay in
    its bind pose; the best is settled by a two-way trimmed fit of scale, turn and place. A mirrored fit that is the
    better one means the file is the other hand: refused unless --mirror-ok 1.
 3. THE FINGERS' TURN. One angle for each of the four fingers about its knuckle's joint, about the way out of the back
    of the hand (the spread stills of B1033, 3a), found by turning the BUILT hand's fingers onto the file's; the whole
    fit is then settled again. No bone of the file is moved.
 4. BIND. Each point takes the weights of the built hand's nearest points that face the same way (the built hand
    standing in the pose of 3), the four largest kept.
 5. BACK TO THE BIND POSE. Each point is carried back by the inverse of its own blended matrix, so that the built
    skeleton, posed as in 3, draws the file's shape exactly, and at rest draws it with the fingers as the bones lie.
 6. WRITE. The built film file with its clay mesh replaced (the file's own colour, normal and roughness pictures and
    UVs go with it; the names of the mesh and the material stay), and the same for the other side, mirrored in x with
    the winding turned. Triangles over the budget are taken down (meshoptimizer); the file is held under its bytes.
 7. MEASURE against the bars of B1033 (3e) and print PASS or MISS with each number.
"""
import argparse, copy, io, json, os, subprocess, sys, tempfile
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import Glb, write_glb
from rig import Rig, FINGERS, BACK, blend, apply, dense, top4, mesh_of
import web

HERE = os.path.dirname(os.path.abspath(__file__))
say = lambda *a: print("[intake]", *a, flush=True)
mm = lambda x: round(float(x) * 1000, 3)


# ---------------------------------------------------------------- 1. read
def read_unrigged(path):
    g = Glb(path)
    if any("KHR_draco_mesh_compression" in p.get("extensions", {}) for m in g.json.get("meshes", []) for p in m["primitives"]) or "EXT_meshopt_compression" in g.json.get("extensionsRequired", []):
        raise SystemExit("intake: the file's meshes are packed (Draco or meshopt): export it unpacked")
    world = g.node_world()
    ps, ns, uvs, fs, mats, off, rigged = [], [], [], [], [], 0, 0
    for ni, node in enumerate(g.json.get("nodes", [])):
        if "mesh" not in node:
            continue
        m4 = np.eye(4) if "skin" in node else world[ni]
        rigged += 1 if "skin" in node else 0
        for prim in g.json["meshes"][node["mesh"]]["primitives"]:
            if prim.get("mode", 4) != 4:
                continue
            a = prim["attributes"]
            p = g.acc(a["POSITION"]).astype(np.float64) @ m4[:3, :3].T + m4[:3, 3]
            n = (g.acc(a["NORMAL"]).astype(np.float64) @ np.linalg.inv(m4[:3, :3])) if "NORMAL" in a else np.zeros_like(p)
            uv = g.acc(a["TEXCOORD_0"]).astype(np.float64) if "TEXCOORD_0" in a else np.zeros((len(p), 2))
            f = (g.acc(prim["indices"]).astype(np.int64).reshape(-1, 3) if "indices" in prim else np.arange(len(p)).reshape(-1, 3))
            if np.linalg.det(m4[:3, :3]) < 0:
                f = f[:, ::-1]
            ps.append(p); ns.append(n); uvs.append(uv); fs.append(f + off); mats.append(np.full(len(f), prim.get("material", -1)))
            off += len(p)
    if not ps:
        raise SystemExit("intake: no triangles in the file")
    P, N, UV, F, M = np.vstack(ps), np.vstack(ns), np.vstack(uvs), np.vstack(fs), np.concatenate(mats)
    made = False
    if not np.any(N):
        N, made = vertex_normals(P, F), True
    N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    return g, {"P": P, "N": N, "UV": UV, "F": F, "M": M}, {"meshes": len(ps), "rigged": rigged, "normalsMade": made}


def vertex_normals(P, F):
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    n = np.zeros_like(P)
    for k in range(3):
        np.add.at(n, F[:, k], fn)
    return n


def areas(P, F):
    return 0.5 * np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1)


def drop_shells(mesh, least=0.005):
    P, F = mesh["P"], mesh["F"]
    size = np.ptp(P, axis=0).max()
    _, weld = np.unique(np.round(P / (size * 1e-6)).astype(np.int64), axis=0, return_inverse=True)
    weld = weld.ravel()
    wf = weld[F]
    nw = weld.max() + 1
    g = coo_matrix((np.ones(len(F) * 2), (np.r_[wf[:, 0], wf[:, 1]], np.r_[wf[:, 1], wf[:, 2]])), shape=(nw, nw))
    _, lab = connected_components(g, directed=False)
    fl = lab[wf[:, 0]]
    ar = areas(P, F)
    by = np.bincount(fl, weights=ar)
    keep = by >= least * by.sum()
    shells = sorted(((int((fl == k).sum()), float(by[k] / by.sum())) for k in range(len(by))), key=lambda t: -t[1])
    kf = keep[fl]
    used = np.zeros(len(P), dtype=bool)
    used[F[kf].ravel()] = True
    re = np.cumsum(used) - 1
    out = {"P": P[used], "N": mesh["N"][used], "UV": mesh["UV"][used], "F": re[F[kf]], "M": mesh["M"][kf]}
    return out, {"shells": len(by), "kept": int(keep.sum()), "droppedTriangles": int((~kf).sum()), "largest": shells[:6]}


# ---------------------------------------------------------------- 2. scale, axes, place
def axis_turns():
    out = []
    for perm in [(0, 1, 2), (0, 2, 1), (1, 0, 2), (1, 2, 0), (2, 0, 1), (2, 1, 0)]:
        for s in range(8):
            m = np.zeros((3, 3))
            for r in range(3):
                m[r, perm[r]] = -1.0 if (s >> r) & 1 else 1.0
            if np.linalg.det(m) > 0:
                out.append(m)
    return out


def umeyama(a, b):
    """Scale, turn and place that carry points a onto points b (least squares; no mirror)."""
    ca, cb = a.mean(axis=0), b.mean(axis=0)
    x, y = a - ca, b - cb
    u, d, vt = np.linalg.svd(y.T @ x / len(a))
    s = np.eye(3)
    if np.linalg.det(u) * np.linalg.det(vt) < 0:
        s[2, 2] = -1
    r = u @ s @ vt
    sc = np.trace(np.diag(d) @ s) / (x ** 2).sum() * len(a)
    return sc, r, cb - sc * r @ ca


class Fit:
    """Two-way trimmed fit of scale, turn and place: the file's points onto the built hand's. Each side's sample is
    asked for its nearest point among ALL the other side's points."""

    def __init__(self, src, ref):
        self.src, self.ref = src, ref
        self.src_tree, self.ref_tree = cKDTree(src), cKDTree(ref)

    def run(self, tr, a_idx, b_idx, iters, keep=0.9, tol=1e-10):
        sc, r, t = tr
        a, b = self.src[a_idx], self.ref[b_idx]
        last = err = None
        for _ in range(iters):
            d1, i1 = self.ref_tree.query(sc * a @ r.T + t)
            d2, i2 = self.src_tree.query((b - t) @ r / sc)
            d2 = d2 * sc
            k1, k2 = d1 <= np.quantile(d1, keep), d2 <= np.quantile(d2, keep)
            sc, r, t = umeyama(np.vstack([a[k1], self.src[i2[k2]]]), np.vstack([self.ref[i1[k1]], b[k2]]))
            err = float(np.r_[d1[k1], d2[k2]].mean())
            if last is not None and abs(last - err) < tol:
                break
            last = err
        return (sc, r, t), err


def fit_whole(P, ref, rng):
    ca, cb = P.mean(axis=0), ref.mean(axis=0)
    s0 = np.sqrt(((ref - cb) ** 2).sum(axis=1).mean() / ((P - ca) ** 2).sum(axis=1).mean())
    out = {}
    for mirror in (False, True):
        flip = np.diag([-1.0, 1, 1]) if mirror else np.eye(3)
        fit = Fit(P @ flip.T, ref)
        ai, bi = rng.choice(len(P), min(1500, len(P)), replace=False), rng.choice(len(ref), 1500, replace=False)
        rows = []
        for m in axis_turns():
            tr, err = fit.run((s0, m, cb - s0 * m @ flip @ ca), ai, bi, 12)
            rows.append((err, tr))
        rows.sort(key=lambda t: t[0])
        ai, bi = rng.choice(len(P), min(12000, len(P)), replace=False), rng.choice(len(ref), 12000, replace=False)
        tr2, err2 = fit.run(rows[0][1], ai, bi, 300)
        out[mirror] = (err2, tr2, flip, fit)
    return out


# ---------------------------------------------------------------- 3. the fingers' turn
def finger_points(rig, wd):
    """For each finger: the built hand's points that its own bones hold by half or more."""
    out = []
    for f in FINGERS:
        cols = [k for k, n in enumerate(rig.names) if n.startswith(f + "-phalanx") or n == f + "-tip"]
        out.append(np.nonzero(wd[:, cols].sum(axis=1) >= 0.5)[0])
    return out


def fit_turns(rig, ref, wd4, X, rng, thumb_sign):
    """Angles (toward the thumb, degrees) that carry the built hand's fingers onto the file's (X: the file, fitted)."""
    tree = cKDTree(X)
    own = finger_points(rig, dense(*wd4, len(rig.names)))
    deg = [0.0, 0.0, 0.0, 0.0]

    def cost(k, d):
        trial = list(deg)
        trial[k] = d
        idx = own[k][:: max(1, len(own[k]) // 1500)]
        mats = blend(wd4[0][idx], wd4[1][idx], rig.skin(rig.spread(trial, thumb_sign)))
        dist, _ = tree.query(apply(mats, ref[idx]))
        return float(np.sort(dist)[: int(len(dist) * 0.9)].mean())
    for k in range(4):
        grid = np.arange(-40.0, 40.1, 4.0)
        best = grid[int(np.argmin([cost(k, d) for d in grid]))]
        for step in (1.0, 0.25, 0.05, 0.01):
            cand = best + step * np.arange(-4, 5)
            best = cand[int(np.argmin([cost(k, d) for d in cand]))]
        deg[k] = float(round(best, 2))
    return deg


# ---------------------------------------------------------------- 4. bind
def carry_weights(X, XN, ref, refn, wd, k=8, eps=1e-5, apart=0.3):
    """Each point's weights from the built points nearest it that face its way. The built hand's weights are not
    smooth everywhere: at the thumb's root the wrist's points and the thumb's lie side by side, an edge apart (692
    of the left film hand's 401,730 triangle sides, about 346 of its 204,554 edges, carry a jump over 0.3), and in a grip those edges stretch. A point that blended both
    sides would stand in the middle of the stretch, off both. So a point takes one side: the donors whose weights
    lie within `apart` (half the summed difference) of its nearest same-facing donor's, and no others."""
    d, i = cKDTree(ref).query(X, k=k)
    face = np.einsum("vkj,vj->vk", refn[i], XN) > 0.3
    none = ~face.any(axis=1)
    face[none, 0] = True
    first = np.argmax(face, axis=1)
    lead = wd[i[np.arange(len(X)), first]]
    same = np.abs(wd[i] - lead[:, None, :]).sum(axis=2) / 2 < apart
    a = 1.0 / (d ** 2 + eps ** 2) * (face & same)
    a = a / a.sum(axis=1, keepdims=True)
    w = np.einsum("vk,vkj->vj", a, wd[i])
    return w, {"nearestMmMean": mm(d[:, 0].mean()), "nearestMm95": mm(np.quantile(d[:, 0], 0.95)), "nearestMmMax": mm(d[:, 0].max()), "pointsWithNoSameFacingNeighbour": int(none.sum()),
               "pointsAtAJumpOfTheBuiltWeights": int((face & ~same).any(axis=1).sum()), "apart": apart}


# ---------------------------------------------------------------- 6. write
def template(path):
    g = Glb(path)
    j = copy.deepcopy(g.json)
    as_index = {p["indices"] for m in j["meshes"] for p in m["primitives"] if "indices" in p}
    as_attr = {v for m in j["meshes"] for p in m["primitives"] for v in p["attributes"].values()}
    arrays, blobs = {}, {}
    for i, a in enumerate(j["accessors"]):
        arrays[i] = (g.acc(i).copy() if a["type"] != "SCALAR" else g.acc(i).reshape(-1).copy(), 34963 if i in as_index else 34962 if i in as_attr else None)
        a["_data"] = i
        a.pop("bufferView", None); a.pop("byteOffset", None)
    for i, im in enumerate(j.get("images", [])):
        blobs[i] = g.view(im["bufferView"])
        im["_blob"] = i
        im.pop("bufferView", None)
    return g, j, arrays, blobs


def add_accessor(j, arrays, arr, typ, target, minmax=False):
    key = max(arrays.keys(), default=-1) + 1 if all(isinstance(k, int) for k in arrays) else len(arrays)
    arrays[key] = (arr, target)
    a = {"type": typ, "_data": key}
    if minmax:
        a["_minmax"] = True
    j["accessors"].append(a)
    return len(j["accessors"]) - 1


def carry_material(src_g, src_mat, j, blobs, keep_name, side_fix=None):
    """The file's own material goes into the template under the built material's name; its pictures go with it."""
    mat = copy.deepcopy(src_g.json["materials"][src_mat]) if src_mat is not None and src_mat >= 0 else {"pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": 0.6}}
    mat["name"] = keep_name
    mat["doubleSided"] = True

    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get("index"), int) and "source" in src_g.json["textures"][o["index"]]:
                im = src_g.json["images"][src_g.json["textures"][o["index"]]["source"]]
                key = max(blobs.keys(), default=-1) + 1
                blobs[key] = src_g.view(im["bufferView"])
                j.setdefault("images", []).append({"name": im.get("name", keep_name), "mimeType": im["mimeType"], "_blob": key})
                j.setdefault("textures", []).append({"source": len(j["images"]) - 1, "sampler": 0})
                o["index"] = len(j["textures"]) - 1
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(mat)
    used = set(j.get("extensionsUsed", []))
    for ext in list(mat.get("extensions", {})) + [e for o in (mat.get("normalTexture", {}), mat.get("pbrMetallicRoughness", {}).get("baseColorTexture", {}), mat.get("pbrMetallicRoughness", {}).get("metallicRoughnessTexture", {})) for e in o.get("extensions", {})]:
        used.add(ext)
    j["extensionsUsed"] = sorted(used)
    j["materials"].append(mat)
    return len(j["materials"]) - 1


def prune(j):
    """What nothing names any more leaves the file: accessors, materials, textures, pictures."""
    used_m = sorted({p["material"] for m in j["meshes"] for p in m["primitives"] if "material" in p})
    rm = {o: n for n, o in enumerate(used_m)}
    j["materials"] = [j["materials"][o] for o in used_m]
    for m in j["meshes"]:
        for p in m["primitives"]:
            if "material" in p:
                p["material"] = rm[p["material"]]
    refs = []

    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get("index"), int):
                refs.append(o)
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(j["materials"])
    used_t = sorted({o["index"] for o in refs})
    rt = {o: n for n, o in enumerate(used_t)}
    for o in refs:
        o["index"] = rt[o["index"]]
    j["textures"] = [j["textures"][o] for o in used_t]
    used_i = sorted({t["source"] for t in j["textures"]})
    ri = {o: n for n, o in enumerate(used_i)}
    for t in j["textures"]:
        t["source"] = ri[t["source"]]
    j["images"] = [j["images"][o] for o in used_i]
    used_a = set()
    for m in j["meshes"]:
        for p in m["primitives"]:
            used_a.update(p["attributes"].values())
            if "indices" in p:
                used_a.add(p["indices"])
    for s in j.get("skins", []):
        used_a.add(s["inverseBindMatrices"])
    used_a = sorted(used_a)
    ra = {o: n for n, o in enumerate(used_a)}
    j["accessors"] = [j["accessors"][o] for o in used_a]
    for m in j["meshes"]:
        for p in m["primitives"]:
            p["attributes"] = {k: ra[v] for k, v in p["attributes"].items()}
            if "indices" in p:
                p["indices"] = ra[p["indices"]]
    for s in j.get("skins", []):
        s["inverseBindMatrices"] = ra[s["inverseBindMatrices"]]


def write_hand(template_path, mesh_name, out_path, P, N, UV, F, J, W, src_g, src_mat):
    g, j, arrays, blobs = template(template_path)
    mesh = next(m for m in j["meshes"] if m["name"] == mesh_name)
    old = mesh["primitives"][0]
    mat = carry_material(src_g, src_mat, j, blobs, j["materials"][old["material"]]["name"])
    idx = F.astype(np.uint32 if len(P) > 65535 else np.uint16).reshape(-1)
    prim = {"attributes": {
        "POSITION": add_accessor(j, arrays, P.astype(np.float32), "VEC3", 34962, True),
        "NORMAL": add_accessor(j, arrays, N.astype(np.float32), "VEC3", 34962),
        "TEXCOORD_0": add_accessor(j, arrays, UV.astype(np.float32), "VEC2", 34962),
        "JOINTS_0": add_accessor(j, arrays, J.astype(np.uint8), "VEC4", 34962),
        "WEIGHTS_0": add_accessor(j, arrays, W.astype(np.float32), "VEC4", 34962)},
        "indices": add_accessor(j, arrays, idx, "SCALAR", 34963), "material": mat}
    mesh["primitives"] = [prim]
    prune(j)
    for a in j["accessors"]:
        for k in ("min", "max"):
            if k in a and a.get("_minmax"):
                a.pop(k)
    size = write_glb(out_path, j, arrays, blobs)
    return size


# ---------------------------------------------------------------- the rough file
def transform_of(info):
    t = (info or {}).get("extensions", {}).get("KHR_texture_transform", {})
    if t.get("rotation", 0) != 0:
        raise SystemExit("intake: a turned texture transform is not taken")
    return np.array(t.get("scale", [1.0, 1.0]), dtype=np.float64), np.array(t.get("offset", [0.0, 0.0]), dtype=np.float64)


def picture(src_g, info):
    from PIL import Image
    if not info or "index" not in info:
        return None
    tex = src_g.json["textures"][info["index"]]
    return Image.open(io.BytesIO(src_g.view(src_g.json["images"][tex["source"]]["bufferView"]))).convert("RGB")


def resample(img, info, lo, hi, size, pad=3):
    """The file's picture as the sheet's pixels see it through the clay's place on the sheet (lo..hi in UV)."""
    from PIL import Image
    w, h = size
    x0, x1 = int(np.floor(lo[0] * w)) - pad, int(np.ceil(hi[0] * w)) + pad
    y0, y1 = int(np.floor(lo[1] * h)) - pad, int(np.ceil(hi[1] * h)) + pad
    x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, w), min(y1, h)
    sc, off = transform_of(info)
    u = np.clip((((np.arange(x0, x1) + 0.5) / w) - lo[0]) / (hi[0] - lo[0]), 0, 1) * sc[0] + off[0]
    v = np.clip((((np.arange(y0, y1) + 0.5) / h) - lo[1]) / (hi[1] - lo[1]), 0, 1) * sc[1] + off[1]
    pw, ph = max(1, int(round((hi[0] - lo[0]) * w / sc[0]))), max(1, int(round((hi[1] - lo[1]) * h / sc[1])))
    small = np.asarray(img.resize((pw, ph), Image.LANCZOS), dtype=np.float64)
    xi = np.minimum((np.mod(u, 1.0) * pw).astype(int), pw - 1)
    yi = np.minimum((np.mod(v, 1.0) * ph).astype(int), ph - 1)
    return (x0, y0, x1, y1), small[yi[:, None], xi[None, :]]


def paint_sheet(j, blobs, src_g, src_mat, lo, hi):
    """The clay's place on the rough sheet takes the file's colour, normal and roughness; the rest of the sheet stays."""
    from PIL import Image
    mat = next(m for m in j["materials"] if m["name"] == "hand_rough")
    src = src_g.json["materials"][src_mat] if src_mat is not None and src_mat >= 0 else {}
    pbr = src.get("pbrMetallicRoughness", {})
    rep = {}

    def sheet(info):
        im = j["images"][j["textures"][info["index"]]["source"]]
        return im, Image.open(io.BytesIO(blobs[im["_blob"]])).convert("RGB")

    def put(im, pil, box, px):
        arr = np.asarray(pil, dtype=np.float64).copy()
        arr[box[1]:box[3], box[0]:box[2]] = px
        buf = io.BytesIO()
        Image.fromarray(np.clip(np.round(arr), 0, 255).astype(np.uint8)).save(buf, format="PNG", optimize=True)
        blobs[im["_blob"]] = buf.getvalue()
        im["mimeType"] = "image/png"
        return len(buf.getvalue())
    lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    enc = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - 0.055)
    # colour
    im, pil = sheet(mat["pbrMetallicRoughness"]["baseColorTexture"])
    factor = np.array(pbr.get("baseColorFactor", [1, 1, 1, 1])[:3], dtype=np.float64)
    pic = picture(src_g, pbr.get("baseColorTexture"))
    box, px = resample(pic if pic else Image.new("RGB", (4, 4), (255, 255, 255)), pbr.get("baseColorTexture"), lo, hi, pil.size)
    px = enc(lin(px / 255.0) * factor) * 255.0
    rep["colour"] = {"bytes": put(im, pil, box, px), "fromThePicture": pic is not None, "meanRgb": [round(float(x), 1) for x in px.reshape(-1, 3).mean(axis=0)], "boxPx": list(box)}
    # normal
    im, pil = sheet(mat["normalTexture"])
    pic = picture(src_g, src.get("normalTexture"))
    box, px = resample(pic if pic else Image.new("RGB", (4, 4), (128, 128, 255)), src.get("normalTexture"), lo, hi, pil.size)
    n = px / 127.5 - 1.0
    n[..., :2] *= float(src.get("normalTexture", {}).get("scale", 1.0))
    n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-9)
    rep["normal"] = {"bytes": put(im, pil, box, (n + 1.0) * 127.5), "fromThePicture": pic is not None}
    # roughness (g) and metal (b); the sheet's red stays as it is
    im, pil = sheet(mat["pbrMetallicRoughness"]["metallicRoughnessTexture"])
    pic = picture(src_g, pbr.get("metallicRoughnessTexture"))
    box, px = resample(pic if pic else Image.new("RGB", (4, 4), (255, 255, 255)), pbr.get("metallicRoughnessTexture"), lo, hi, pil.size)
    px[..., 0] = np.asarray(pil, dtype=np.float64)[box[1]:box[3], box[0]:box[2], 0]
    px[..., 1] *= float(pbr.get("roughnessFactor", 1.0))
    px[..., 2] *= float(pbr.get("metallicFactor", 1.0))
    rep["roughness"] = {"bytes": put(im, pil, box, px), "fromThePicture": pic is not None, "meanRoughness": round(float(px[..., 1].mean() / 255.0), 3)}
    return rep


SHEETS = ("rough_sheet_colour", "rough_sheet_normal", "rough_sheet_orm")


def write_rough(template_path, side, out_path, P, N, UV, F, J, W, src_g, src_mat, shared=None):
    """The built rough file with the clay of its one-mesh hand and of its shadow hand replaced, each taken down to the
    triangles the built one has; the points and their normals are the fine surface's own (the simplifier keeps points).
    ONE SET OF SHEETS FOR BOTH HANDS (ruling B1043, 3): the first side's file paints the three sheets; the other side
    is given them as `shared` (the clay's place on the sheet and the three pictures' bytes) and carries the same
    bytes, its clay laid on the same place. The page then holds one set on the card (src/hands/built.ts)."""
    g, j, arrays, blobs = template(template_path)
    rep = {"uvOutside01": int(((UV < 0) | (UV > 1)).any(axis=1).sum())}
    lo = hi = None
    for mesh_name in (f"{side}_hand_mesh", f"{side}_hand_shadow_mesh"):
        old = mesh_of(g, mesh_name)
        fpart = old["PART"][old["F"]].max(axis=1)
        budget = int((fpart == 0).sum())
        Fs = simplify(P, UV, F, budget, skin=(J, W)) if len(F) > budget else F
        Fs, folded = mend_against(P, N, Fs)
        Fs, Ps, Ns, UVs, Js, Ws = compact(Fs, P, N, UV, J, W)
        clay_uv = old["UV"][old["PART"] == 0]
        lo, hi = (np.array(shared["lo"]), np.array(shared["hi"])) if shared else (clay_uv.min(axis=0), clay_uv.max(axis=0))
        others = old["UV"][old["PART"] != 0]
        if int(((others > lo) & (others < hi)).all(axis=1).sum()) > 0:
            raise SystemExit("intake: another part's UVs lie in the clay's place on the rough sheet")
        keep = old["PART"] != 0
        re = np.cumsum(keep) - 1 + len(Ps)
        Fo = re[old["F"][fpart != 0]]
        oj, ow = top4(dense(old["J"], old["W"], 25))
        allP = np.vstack([Ps, old["P"][keep]]); allN = np.vstack([Ns, old["N"][keep]])
        allUV = np.vstack([lo + np.clip(UVs, 0, 1) * (hi - lo), old["UV"][keep]])
        allJ = np.vstack([Js, oj[keep]]); allW = np.vstack([Ws, ow[keep]])
        part = np.r_[np.zeros(len(Ps)), old["PART"][keep]].astype(np.float32)
        allF = np.vstack([Fs, Fo])
        mesh = next(m for m in j["meshes"] if m["name"] == mesh_name)
        prim = {"attributes": {
            "_PART": add_accessor(j, arrays, part, "SCALAR", 34962),
            "POSITION": add_accessor(j, arrays, allP.astype(np.float32), "VEC3", 34962, True),
            "NORMAL": add_accessor(j, arrays, allN.astype(np.float32), "VEC3", 34962),
            "TEXCOORD_0": add_accessor(j, arrays, allUV.astype(np.float32), "VEC2", 34962),
            "JOINTS_0": add_accessor(j, arrays, allJ.astype(np.uint8), "VEC4", 34962),
            "WEIGHTS_0": add_accessor(j, arrays, allW.astype(np.float32), "VEC4", 34962)},
            "indices": add_accessor(j, arrays, allF.astype(np.uint32 if len(allP) > 65535 else np.uint16).reshape(-1), "SCALAR", 34963), "material": mesh["primitives"][0]["material"]}
        mesh["primitives"] = [prim]
        rep[mesh_name] = {"clayTriangles": int(len(Fs)), "builtClayTriangles": budget, "triangles": int(len(allF)), "points": int(len(allP)), "foldedOver": folded}
    if shared:
        for im in j["images"]:
            if im.get("name") in shared["pictures"]:
                blobs[im["_blob"]], im["mimeType"] = shared["pictures"][im["name"]]
        rep["sheet"] = {"sharedWith": shared["side"], "pictures": sorted(shared["pictures"])}
    else:
        rep["sheet"] = paint_sheet(j, blobs, src_g, src_mat, lo, hi)
        rep["_shared"] = {"side": side, "lo": lo.tolist(), "hi": hi.tolist(), "pictures": {im["name"]: (blobs[im["_blob"]], im["mimeType"]) for im in j["images"] if im.get("name") in SHEETS}}
    rep["sheet"]["clayPlaceUv"] = [lo.round(4).tolist(), hi.round(4).tolist()]
    prune(j)
    for a in j["accessors"]:
        if a.get("_minmax"):
            a.pop("min", None); a.pop("max", None)
    rep["bytes"] = write_glb(out_path, j, arrays, blobs)
    rep["meshes"] = len(j["meshes"])
    return rep


SKIN_ATTR = "3"   # ruling B1138, 2: the simplifier holds the skin's weights beside the UVs, each with this weight (0: not held)


def simplify(P, UV, F, target_tris, skin=None):
    """meshoptimizer's simplifier (node_modules), the UVs held as attributes, and the skin's weights too, so that
    points stay where the weights change (across the fingers' joints): without them the rough hand had no point on a
    finger's back between the knuckle and the far side of the middle joint. Returns the kept triangles."""
    with tempfile.TemporaryDirectory() as d:
        P.astype(np.float32).tofile(d + "/p.bin"); UV.astype(np.float32).tofile(d + "/uv.bin"); F.astype(np.uint32).tofile(d + "/f.bin")
        held = os.environ.get("SKIN_ATTR", SKIN_ATTR)
        if skin is not None and float(held) > 0:
            used = np.unique(skin[0][skin[1] > 0.02]); wd = dense(skin[0], skin[1], int(skin[0].max()) + 1)[:, used]
            if wd.shape[1] > 30: raise SystemExit("intake: more than 30 bones carry weight")
            wd.astype(np.float32).tofile(d + "/w.bin")
        subprocess.run(["node", os.path.join(HERE, "simplify.mjs"), d, str(int(target_tris))], check=True, env={**os.environ, "SKIN_ATTR": held})
        return np.fromfile(d + "/out.bin", dtype=np.uint32).reshape(-1, 3).astype(np.int64)


def against(P, N, F):
    """The triangles that face against their own points' normals (seen from outside they show their back), and the
    slivers of next to no area."""
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); area = np.linalg.norm(fn, axis=1) / 2
    fn = fn / np.maximum(2 * area[:, None], 1e-20)
    d = (fn[:, None, :] * N[F]).sum(axis=2).mean(axis=1)
    return (d < 0.15) | (area < 1e-9)


def mend_against(P, N, F):
    """The simplifier leaves a few triangles folded over (their back to the eye: a dark fleck). Each is taken out by
    drawing its shortest edge together, both sides of a sheet's border going along; a pull is kept only if fewer
    triangles face against their points afterwards."""
    _, pos = np.unique(np.round(P * 1e7).astype(np.int64), axis=0, return_inverse=True); pos = pos.reshape(-1)
    F = F.copy(); before = int(against(P, N, F).sum()); pulls = 0
    for _ in range(40):
        bad = np.where(against(P, N, F))[0]
        if not len(bad): break
        done = False
        for t in bad:
            tri = F[t]
            cand = sorted(((np.linalg.norm(P[tri[i]] - P[tri[j]]), int(tri[i]), int(tri[j])) for i in range(3) for j in range(3) if i != j), key=lambda c: c[0])
            for _, u, v in cand:
                # every point on u's place goes to the point on v's place that it shares a triangle with
                re = np.arange(len(P)); ok = True
                for pnt in np.where(pos == pos[u])[0]:
                    around = np.unique(F[(F == pnt).any(axis=1)])
                    q = [x for x in around if pos[x] == pos[v]]
                    if not len(around): continue
                    if len(q) != 1: ok = False; break
                    re[pnt] = q[0]
                if not ok: continue
                F2 = re[F]; pp = pos[F2]
                F2 = F2[(pp[:, 0] != pp[:, 1]) & (pp[:, 1] != pp[:, 2]) & (pp[:, 0] != pp[:, 2])]
                if int(against(P, N, F2).sum()) < len(bad):
                    F = F2; pulls += 1; done = True; break
            if done: break
        if not done: break
    # what no pull mends: a triangle lying folded over its neighbour is turned to face out (it lies on the surface)
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); fn = fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-20)
    back = ((fn[:, None, :] * N[F]).sum(axis=2) < 0).all(axis=1)
    F[back] = F[back][:, ::-1]
    return F, {"facingAgainstTheirPointsBefore": before, "edgesDrawnTogether": pulls, "turnedToFaceOut": int(back.sum()), "after": int(against(P, N, F).sum())}


def compact(F, *arrs):
    used = np.zeros(len(arrs[0]), dtype=bool)
    used[F.ravel()] = True
    re = np.cumsum(used) - 1
    return (re[F],) + tuple(a[used] for a in arrs)


# ---------------------------------------------------------------- 7. measures
def finger_gaps(P, wd, rig):
    """The least gap between neighbouring fingers' skins from the web's end (where it first stays 1.5 mm or more)."""
    own = finger_points(rig, wd)
    out = []
    for a, b in ((0, 1), (1, 2), (2, 3)):
        A, B = P[own[a]], P[own[b]]
        if len(A) == 0 or len(B) == 0:
            out.append(None)
            continue
        d, _ = cKDTree(B).query(A)
        st = np.floor(A[:, 2] * -500).astype(int)  # 2 mm stations along -z
        gaps = {s: d[st == s].min() for s in np.unique(st)}
        ss = sorted(gaps)
        web = next((s for k, s in enumerate(ss) if all(gaps[t] >= 0.0015 for t in ss[k:])), None)
        out.append(None if web is None else mm(min(gaps[t] for t in ss if t >= web)))
    return out


def joints_off_middle(P, wd, rig, world):
    """How far each finger joint lies from the middle of its finger's skin there (a slab 6 mm long across the bone)."""
    out = {}
    for f in FINGERS + ["thumb"]:
        cols = [k for k, n in enumerate(rig.names) if n.startswith(f + "-phalanx") or n == f + "-tip"]
        pts = P[wd[:, cols].sum(axis=1) >= 0.5]
        # the knuckles and the thumb's first joint lie in the palm's flesh, where a finger has no middle line of its own
        for part in ("phalanx-intermediate", "phalanx-distal") if f != "thumb" else ("phalanx-distal",):
            name = f + "-" + part
            j = rig.names.index(name)
            c = world[j][:3, 3]
            kid = next(k for k in range(len(rig.names)) if rig.parent[k] == j)
            ax = world[kid][:3, 3] - c
            ax = ax / np.linalg.norm(ax)
            rel = pts - c
            along = rel @ ax
            slab = rel[np.abs(along) <= 0.003]
            if len(slab) < 12:
                out[name] = None
                continue
            flat = slab - np.outer(slab @ ax, ax)
            mid = (flat.max(axis=0) + flat.min(axis=0)) / 2
            out[name] = mm(np.linalg.norm(mid))
    return out


def cost_of(path):
    """What a file costs the frame (ruling B1043, 4): megabytes, draws (primitives) and triangles."""
    g = Glb(path)
    prims = [p for m in g.json["meshes"] for p in m["primitives"]]
    tris = sum(g.json["accessors"][p["indices"]]["count"] // 3 for p in prims if "indices" in p)
    pics = sum(g.json["bufferViews"][im["bufferView"]]["byteLength"] for im in g.json.get("images", []) if "bufferView" in im)
    return {"MB": round(os.path.getsize(path) / 1e6, 3), "draws": len(prims), "triangles": int(tris), "picturesInTheFileMB": round(pics / 1e6, 3)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--in", dest="src", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--side", default="left")
    ap.add_argument("--mirror-ok", default="0")
    ap.add_argument("--turns", default="1")
    ap.add_argument("--film-tris", type=int, default=133910)
    ap.add_argument("--film-bytes", type=int, default=10_000_000)
    ap.add_argument("--models", default="public/models/hands")
    ap.add_argument("--report", default=None)
    a = ap.parse_args()
    other = "right" if a.side == "left" else "left"
    thumb_sign = 1.0 if a.side == "left" else -1.0
    rng = np.random.default_rng(1987)
    rep = {"file": a.src, "side": a.side}
    os.makedirs(a.out_dir, exist_ok=True)

    src_g, mesh, rep["read"] = read_unrigged(a.src)
    mesh, rep["shells"] = drop_shells(mesh)
    say(f"read: {len(mesh['P'])} points, {len(mesh['F'])} triangles in {rep['read']['meshes']} meshes; shells {rep['shells']['shells']}, kept {rep['shells']['kept']}, {rep['shells']['droppedTriangles']} triangles dropped")
    mats, counts = np.unique(mesh["M"], return_counts=True)
    src_mat = int(mats[np.argmax(counts)])
    rep["materials"] = {"inTheFile": len(mats), "taken": src_mat}

    ref_g = Glb(f"{a.models}/{a.side}-hand.film.glb")
    rig = Rig(ref_g)
    ref = mesh_of(ref_g, f"{a.side}_hand_clay_mesh")
    wd = dense(ref["J"], ref["W"], len(rig.names))

    fits = fit_whole(mesh["P"], ref["P"], rng)
    rep["fitWhole"] = {("mirrored" if k else "plain"): mm(v[0]) for k, v in fits.items()}
    mirrored = fits[True][0] < fits[False][0]
    say(f"scale, axes, place: trimmed two-way mean {rep['fitWhole']['plain']} mm plain, {rep['fitWhole']['mirrored']} mm mirrored")
    if mirrored and a.mirror_ok != "1":
        raise SystemExit(f"intake: REFUSED: the file fits the {a.side} hand better mirrored ({rep['fitWhole']['mirrored']} mm against {rep['fitWhole']['plain']} mm): it is a {other} hand. Run it with --side {other}, or with --mirror-ok 1 to take its mirror.")
    err, tr, flip, _ = fits[mirrored]
    src_pts = mesh["P"] @ flip.T
    src_nrm = mesh["N"] @ flip.T
    F = mesh["F"][:, ::-1] if mirrored else mesh["F"]
    deg = [0.0, 0.0, 0.0, 0.0]
    posed_ref, posed_refn = ref["P"], ref["N"]
    world = rig.bind
    # the palm, the thumb and the stub: the built hand's points that no finger's turn moves
    still_cols = [k for k, n in enumerate(rig.names) if n == "wrist" or n.endswith("-metacarpal") or n.startswith("thumb")]
    still = np.nonzero(wd[:, still_cols].sum(axis=1) >= 0.99)[0]
    is_still = np.zeros(len(wd), dtype=bool)
    is_still[still] = True

    def settle(tr, palm_only):
        fit = Fit(src_pts, posed_ref)
        if palm_only:
            d, i = fit.ref_tree.query(tr[0] * src_pts @ tr[1].T + tr[2])
            ai = np.nonzero(is_still[i] & (d < 0.005))[0]
            bi = still
        else:
            ai, bi = np.arange(len(src_pts)), np.arange(len(posed_ref))
        ai = ai[rng.choice(len(ai), min(12000, len(ai)), replace=False)]
        bi = bi[rng.choice(len(bi), min(12000, len(bi)), replace=False)]
        return fit.run(tr, ai, bi, 300, tol=1e-9)
    for round_ in range(3 if a.turns == "1" else 0):
        tr, err = settle(tr, True)
        X = tr[0] * src_pts @ tr[1].T + tr[2]
        deg = fit_turns(rig, ref["P"], (ref["J"], ref["W"]), X, rng, thumb_sign)
        world = rig.spread(deg, thumb_sign)
        posed_ref, posed_refn = apply(blend(ref["J"], ref["W"], rig.skin(world)), ref["P"], ref["N"])
        say(f"fingers' turn, round {round_ + 1}: toward the thumb {deg} degrees; the palm's trimmed two-way mean {mm(err)} mm")
    tr, err = settle(tr, False)
    say(f"the whole settled on the turned fingers: trimmed two-way mean {mm(err)} mm")
    X = tr[0] * src_pts @ tr[1].T + tr[2]
    XN = src_nrm @ tr[1].T
    rep["scale"] = float(tr[0]); rep["turn"] = np.round(tr[1], 6).tolist(); rep["placeM"] = np.round(tr[2], 6).tolist(); rep["mirrored"] = bool(mirrored)
    rep["fingersTowardTheThumbDeg"] = dict(zip(FINGERS, deg))
    d_all, _ = cKDTree(posed_ref).query(X)
    rep["fit"] = {"meanMm": mm(d_all.mean()), "p95Mm": mm(np.quantile(d_all, 0.95)), "maxMm": mm(d_all.max()), "note": "every point of the file to the nearest POINT of the built hand in the fitted pose"}
    say(f"fit: scale {tr[0]:.6f}; mean {rep['fit']['meanMm']} mm, 95th {rep['fit']['p95Mm']} mm, most {rep['fit']['maxMm']} mm")

    w, rep["weights"] = carry_weights(X, XN, posed_ref, posed_refn, wd)
    # the web between the thumb and the palm (ruling B1088, 2): no jump of the weights across one edge is left there
    w, rep["web"] = web.mend(X, F, w, [k for k, nm in enumerate(rig.names) if nm.startswith("thumb")])
    say(f"the thumb's web: {rep['web']}")
    J4, W4 = top4(w)
    wd_new = dense(J4, W4, len(rig.names))
    m_pose = blend(J4, W4, rig.skin(world))
    inv = np.linalg.inv(m_pose)
    P0, N0 = apply(inv, X, XN)
    back, _ = apply(m_pose, P0, N0)
    rep["backToBind"] = {"roundTripMmMax": mm(np.linalg.norm(back - X, axis=1).max())}
    rep["gapsMm"] = {"asDelivered": finger_gaps(X, wd_new, rig), "atTheBindPose": finger_gaps(P0, wd_new, rig), "builtHandAtBind": finger_gaps(ref["P"], wd, rig)}
    rep["jointsOffTheMiddleLineMm"] = joints_off_middle(P0, wd_new, rig, rig.bind)
    rep["jointsOffTheMiddleLineBuiltMm"] = joints_off_middle(ref["P"], wd, rig, rig.bind)

    UV = mesh["UV"]
    tris = len(F)
    if tris > a.film_tris:
        F = simplify(P0, UV, F, a.film_tris)
        F, P0, N0, UV, J4, W4 = compact(F, P0, N0, UV, J4, W4)
        say(f"triangles: {tris} taken down to {len(F)} (budget {a.film_tris})")
    rep["film"] = {"triangles": int(len(F)), "points": int(len(P0)), "budgetTriangles": a.film_tris}
    out = {}
    for side, sx in ((a.side, 1.0), (other, -1.0)):
        path = os.path.join(a.out_dir, f"{side}-hand.film.glb")
        mirror = np.array([sx, 1.0, 1.0])
        size = write_hand(f"{a.models}/{side}-hand.film.glb", f"{side}_hand_clay_mesh", path, P0 * mirror, N0 * mirror, UV, F if sx > 0 else F[:, ::-1], J4, W4, src_g, src_mat)
        g2 = Glb(path)
        out[side] = {"file": path, "bytes": size, "meshes": len(g2.json["meshes"]), "pictures": len(g2.json.get("images", []))}
        out[side]["cost"] = cost_of(path)
        say(f"wrote {path}: {size} bytes, {len(g2.json['meshes'])} meshes; {out[side]['cost']['MB']} MB, {out[side]['cost']['draws']} draws, {out[side]['cost']['triangles']} triangles")
    rep["out"] = out
    rep["rough"] = {}
    shared = None
    for side, sx in ((a.side, 1.0), (other, -1.0)):
        path = os.path.join(a.out_dir, f"{side}-hand.rough.glb")
        mirror = np.array([sx, 1.0, 1.0])
        rep["rough"][side] = write_rough(f"{a.models}/{side}-hand.rough.glb", side, path, P0 * mirror, N0 * mirror, UV, F if sx > 0 else F[:, ::-1], J4, W4, src_g, src_mat, shared)
        shared = shared or rep["rough"][side].pop("_shared")
        rep["rough"][side]["file"] = path
        rep["rough"][side]["builtBytes"] = os.path.getsize(f"{a.models}/{side}-hand.rough.glb")
        rep["rough"][side]["cost"] = cost_of(path)
        rep["rough"][side]["builtCost"] = cost_of(f"{a.models}/{side}-hand.rough.glb")
        say(f"wrote {path}: {rep['rough'][side]['bytes']} bytes (built: {rep['rough'][side]['builtBytes']}), clay {rep['rough'][side][side + '_hand_mesh']['clayTriangles']} triangles, shadow clay {rep['rough'][side][side + '_hand_shadow_mesh']['clayTriangles']}")
        say(f"  {side} rough: {rep['rough'][side]['cost']['MB']} MB, {rep['rough'][side]['cost']['draws']} draws, {rep['rough'][side]['cost']['triangles']} triangles (built: {rep['rough'][side]['builtCost']['MB']} MB, {rep['rough'][side]['builtCost']['draws']} draws, {rep['rough'][side]['builtCost']['triangles']} triangles)")

    bars = []
    def bar(name, ok, value):
        bars.append({"bar": name, "pass": bool(ok), "value": value})
        say(("PASS " if ok else "MISS ") + name + ": " + str(value))
    bar("the fit's mean under 1.0 mm", rep["fit"]["meanMm"] < 1.0, rep["fit"]["meanMm"])
    bar("the fit's 95th centile under 2.5 mm", rep["fit"]["p95Mm"] < 2.5, rep["fit"]["p95Mm"])
    # ruling B1052, 1: the four fingers' joints within 3 mm of the finger's middle line, the thumb's within 3.5 mm
    for who, limit in (("the four fingers' joints", 3.0), ("the thumb's joints", 3.5)):
        rows = {k: v for k, v in rep["jointsOffTheMiddleLineMm"].items() if k.startswith("thumb") == who.startswith("the thumb")}
        offs = [v for v in rows.values() if v is not None]
        worst = max(rows, key=lambda k: rows[k] or 0)
        bar(f"{who} within {limit} mm of the finger's middle line", len(offs) == len(rows) and max(offs) <= limit, f"{max(offs) if offs else None} at {worst} (the built hand today: {rep['jointsOffTheMiddleLineBuiltMm'][worst]})")
    gaps = rep["gapsMm"]["atTheBindPose"]
    bar("the gaps 2 mm or more (at the bind pose, from the web's end)", all(g is not None and g >= 2.0 for g in gaps), gaps)
    for side in out:
        was = len(Glb(f"{a.models}/{side}-hand.film.glb").json["meshes"])
        bar(f"no more draws than today's ({side} film: {was} meshes)", out[side]["meshes"] <= was, out[side]["meshes"])
        bar(f"the {side} film file {a.film_bytes} bytes or under", out[side]["bytes"] <= a.film_bytes, out[side]["bytes"])
    for side in rep["rough"]:
        r = rep["rough"][side]
        was = len(Glb(f"{a.models}/{side}-hand.rough.glb").json["meshes"])
        bar(f"no more draws than today's ({side} rough: {was} meshes)", r["meshes"] <= was, r["meshes"])
        bar(f"the {side} rough hand's clay no more triangles than the built one's ({r[side + '_hand_mesh']['builtClayTriangles']})", r[side + "_hand_mesh"]["clayTriangles"] <= r[side + "_hand_mesh"]["builtClayTriangles"], r[side + "_hand_mesh"]["clayTriangles"])
    # one set of sheets for both hands (ruling B1043, 3): every picture the other side's rough file carries is, byte
    # for byte, the first side's picture of that name
    import hashlib
    def pictures(path):
        g3 = Glb(path)
        return {im.get("name"): hashlib.sha256(bytes(g3.view(im["bufferView"]))).hexdigest() for im in g3.json.get("images", [])}
    first, second = pictures(rep["rough"][a.side]["file"]), pictures(rep["rough"][other]["file"])
    both = sorted(n for n in second if n in first)   # a picture only one hand has (the watch's dial) is not a sheet
    same = sorted(n for n in both if first[n] == second[n])
    rep["oneSetOfSheets"] = {"picturesOfTheOtherSide": len(second), "theSameBytesAsTheFirstSide": same, "sha256": {n: second[n][:16] for n in sorted(second)}}
    bar(f"one set of sheets: each of the {len(both)} pictures both rough files carry is the same bytes", len(same) == len(both), len(same))
    rep["bars"] = bars
    rep["notMeasuredHere"] = "the three grips' gaps within 2 mm of today's: prove.mts, by the page's own poser"
    if a.report:
        with open(a.report, "w") as f:
            json.dump(rep, f, indent=1)
            f.write("\n")
    return 0 if all(b["pass"] for b in bars) else 2


if __name__ == "__main__":
    sys.exit(main())
