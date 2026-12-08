"""bake_normal.py: a normal picture for a rough head, baked from the film head of the same man (lead's B918).

    blender --background --python bake_normal.py -- --film F.glb --rough R.glb --out R2.glb [--size 1024]
            [--material donnie_clay_face] [--skin-part 0] [--reach-mm 4] [--report out.json]

Works on any pair of head files that hold the same surface in the same place: nothing of Donnie's build is read. What it
needs of the files: in each, one primitive whose material is named `--material` and has a normal picture (the film's is
read as its fine detail; the rough's is the one that is written anew); in the rough file the unwrapping that picture is
laid on (the normal picture's texCoord). If the rough primitive carries `_PART`, only triangles of part `--skin-part`
are baked; the others keep what the picture held (strands, rolls), drawn out to the new size.

What it writes: for every texel that a rough skin triangle covers, the film head's shaded normal at the place the texel
lies over (a ray along the rough head's own normal, both ways, `--reach-mm` at most; failing that the nearest place),
turned into the rough triangle's own frame. The frame is the page's (three's GLTFLoader for a file with no tangents:
the frame is made per pixel from the triangle's own edges and the unwrapping, and the picture's green is flipped), so
the picture bends with the face's shapes as any tangent-space picture does. The arithmetic of frame(), shaded(),
raster() and the ray's order is Vince's builder's (agent/head-vince, pipeline/heads/vince/bake_normal.py at 2a01806d),
taken over with his leave; what is new here: the picture is the rough file's own first unwrapping when that is where its
normal picture lies, a texel that two skins far apart both cover is baked for the outer one, the material's normal scale is carried,
and the file is rewritten here (the picture goes in as a PNG; a JPEG turns normals, MEASURED by him: median 0.64
degrees, 1 in 10 over 3.0 at quality 88).

Runs in Blender's Python (mathutils casts the rays, bpy reads the pictures).
"""
import json, os, struct, sys, tempfile, zlib
import numpy as np


# ---------------------------------------------------------------------------------------------------------------- file
def glb_open(path):
    f = open(path, "rb").read()
    jl = struct.unpack("<I", f[12:16])[0]
    return json.loads(f[20:20 + jl]), f[20 + jl + 8:]


def accessor(J, B, i):
    a = J["accessors"][i]
    n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = np.dtype({5120: "<i1", 5121: "<u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]])
    bv = J["bufferViews"][a["bufferView"]]
    off = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride")
    if st and st != dt.itemsize * n:
        raw = np.frombuffer(B, dtype=np.uint8, count=st * a["count"], offset=off).reshape(a["count"], st)[:, :dt.itemsize * n]
        out = np.frombuffer(raw.tobytes(), dtype=dt).reshape(a["count"], n)
    else:
        out = np.frombuffer(B, dtype=dt, count=a["count"] * n, offset=off).reshape(a["count"], n)
    if a.get("normalized"):
        out = out.astype(float) / {1: 255.0, 2: 65535.0}[dt.itemsize]
    return out


def skin_of(path, material, part=None):
    """the primitive of `material`, in the file's own axes and units; with the node's place added (the head files carry
    their step at the root, the same in both tiers, and no turn)."""
    J, B = glb_open(path)
    for mi, m in enumerate(J["meshes"]):
        for p in m["primitives"]:
            mat = J["materials"][p["material"]]
            A = p["attributes"]
            if mat["name"] != material or "normalTexture" not in mat:
                continue
            nt = mat["normalTexture"]
            tc = int(nt.get("texCoord", 0))
            T = accessor(J, B, p["indices"]).reshape(-1, 3).astype(np.int64)
            out = dict(J=J, B=B, P=accessor(J, B, A["POSITION"]).astype(float), N=accessor(J, B, A["NORMAL"]).astype(float),
                       UV=accessor(J, B, A["TEXCOORD_%d" % tc]).astype(float), T=T, scale=float(nt.get("scale", 1.0)),
                       texture=int(nt["index"]), image=int(J["textures"][nt["index"]]["source"]), texCoord=tc,
                       tangents="TANGENT" in A, material=material)
            if "_PART" in A:
                out["part"] = accessor(J, B, A["_PART"])[:, 0].astype(int)
            if part is not None and "part" in out:
                out["skin"] = (out["part"][T] == part).all(1)
            else:
                out["skin"] = np.ones(len(T), dtype=bool)
            return out
    raise SystemExit("no primitive of material %s with a normal picture in %s" % (material, path))


def picture_rows(J, B, image):
    """an image of the file as rows from the top, (h, w, 3) in 0..1, read as data (no colour change)."""
    import bpy
    im = J["images"][image]; bv = J["bufferViews"][im["bufferView"]]
    raw = bytes(B[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])
    ext = ".png" if im.get("mimeType") == "image/png" else ".jpg"
    with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as t:
        t.write(raw); name = t.name
    img = bpy.data.images.load(name)
    img.colorspace_settings.name = "Non-Color"
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32); img.pixels.foreach_get(px)
    bpy.data.images.remove(img); os.unlink(name)
    return px.reshape(h, w, 4)[::-1, :, :3].astype(float)


def png_bytes(rows8):
    """rows from the top, (h, w, 3) uint8 -> a PNG (each row filtered by its left neighbour; packed by zlib at 9)."""
    h, w, _ = rows8.shape
    sub = rows8.astype(np.int16)
    sub[:, 1:] -= rows8[:, :-1].astype(np.int16)
    body = np.concatenate([np.ones((h, 1), np.uint8), (sub % 256).astype(np.uint8).reshape(h, w * 3)], axis=1).tobytes()

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(body, 9)) + chunk(b"IEND", b"")


def glb_with_image(J, B, image, data, mime, path):
    """the same file with one image's bytes replaced; every other view byte for byte, in the same order."""
    J = json.loads(json.dumps(J))
    order = sorted(range(len(J["bufferViews"])), key=lambda i: J["bufferViews"][i].get("byteOffset", 0))
    target = J["images"][image]["bufferView"]
    out = bytearray()
    for i in order:
        bv = J["bufferViews"][i]
        raw = data if i == target else bytes(B[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])
        while len(out) % 4:
            out += b"\x00"
        bv["byteOffset"] = len(out); bv["byteLength"] = len(raw)
        out += raw
    while len(out) % 4:
        out += b"\x00"
    J["images"][image]["mimeType"] = mime
    J["buffers"][0]["byteLength"] = len(out)
    js = json.dumps(J, separators=(",", ":")).encode()
    while len(js) % 4:
        js += b" "
    total = 12 + 8 + len(js) + 8 + len(out)
    with open(path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, total) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(out), 0x004E4942) + bytes(out))
    return total


# ------------------------------------------------------------------------------------------------------------ the bake
def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def frame(e1, e2, d1, d2, N):
    """three's getTangentFrame with the screen's two steps replaced by the triangle's two edges (the same up to the one
    scale the shader divides out, for a triangle that faces the eye)."""
    q1p = np.cross(e2, N); q0p = np.cross(N, e1)
    T = q1p * d1[:, :1] + q0p * d2[:, :1]
    Bt = q1p * d1[:, 1:] + q0p * d2[:, 1:]
    det = np.maximum((T * T).sum(1), (Bt * Bt).sum(1))
    s = np.where(det > 0, 1.0 / np.sqrt(np.where(det > 0, det, 1.0)), 0.0)
    return T * s[:, None], Bt * s[:, None]


def shaded(T, Bt, N, texel, scale, tangents=False):
    """the page's normal from a texel: xy times the material's scale, green flipped when the file has no tangents."""
    m = texel * 2.0 - 1.0
    return unit(T * (m[:, :1] * scale) + Bt * (m[:, 1:2] * scale * (1.0 if tangents else -1.0)) + N * m[:, 2:3])


def bilinear(pic, uv):
    h, w = pic.shape[:2]
    x = np.clip((uv[:, 0] % 1.0) * w - 0.5, 0, w - 1.001); y = np.clip((uv[:, 1] % 1.0) * h - 0.5, 0, h - 1.001)
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (pic[y0, x0] * (1 - fx) + pic[y0, x0 + 1] * fx) * (1 - fy) + (pic[y0 + 1, x0] * (1 - fx) + pic[y0 + 1, x0 + 1] * fx) * fy


def raster(uv, tris, key, depth, w, h):
    """per texel the triangle with the largest key that covers its middle, with its three weights; and the least and
    the most `depth` (one number a point, read at the texel) of all the triangles that cover it."""
    own = np.full((h, w), -1, dtype=np.int64); best = np.full((h, w), -np.inf); W = np.zeros((h, w, 3))
    lo = np.full((h, w), np.inf); hi = np.full((h, w), -np.inf)
    px = uv * np.array([w, h])
    for t, (a, b, c) in enumerate(tris):
        A, Bq, C = px[a], px[b], px[c]
        x0 = max(int(np.floor(min(A[0], Bq[0], C[0]) - 0.5)), 0); x1 = min(int(np.ceil(max(A[0], Bq[0], C[0]) + 0.5)), w)
        y0 = max(int(np.floor(min(A[1], Bq[1], C[1]) - 0.5)), 0); y1 = min(int(np.ceil(max(A[1], Bq[1], C[1]) + 0.5)), h)
        if x1 <= x0 or y1 <= y0:
            continue
        den = (Bq[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Bq[1] - A[1])
        if abs(den) < 1e-9:
            continue
        X, Y = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5)
        w1 = ((X - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Y - A[1])) / den
        w2 = ((Bq[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (Bq[1] - A[1])) / den
        w0 = 1.0 - w1 - w2
        inside = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
        if not inside.any():
            continue
        dep = w0 * depth[a] + w1 * depth[b] + w2 * depth[c]
        s_lo = lo[y0:y1, x0:x1]; s_hi = hi[y0:y1, x0:x1]
        s_lo[inside] = np.minimum(s_lo[inside], dep[inside]); s_hi[inside] = np.maximum(s_hi[inside], dep[inside])
        win = inside & (key[t] > best[y0:y1, x0:x1])
        if win.any():
            best[y0:y1, x0:x1][win] = key[t]; own[y0:y1, x0:x1][win] = t
            sub = W[y0:y1, x0:x1]; sub[win] = np.stack([w0, w1, w2], axis=-1)[win]
    return own, W, lo, hi


def resized(pic, w, h):
    """a picture drawn out to another size, each new texel from the four old ones about its middle."""
    H0, W0 = pic.shape[:2]
    if (W0, H0) == (w, h):
        return pic.copy()
    X, Y = np.meshgrid((np.arange(w) + 0.5) / w, (np.arange(h) + 0.5) / h)
    return bilinear(pic, np.c_[X.ravel(), Y.ravel()]).reshape(h, w, 3)


def bake(film_path, rough_path, out_path, S):
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    R = skin_of(rough_path, S["material"], S["skinPart"]); F = skin_of(film_path, S.get("filmMaterial") or S["material"])
    old = picture_rows(R["J"], R["B"], R["image"])
    H0, W0 = old.shape[:2]
    k = min(S["size"] / W0, S["size"] / H0)
    w, h = (int(round(W0 * k)), int(round(H0 * k))) if S.get("grow", True) or k < 1 else (W0, H0)
    pic = resized(old, w, h)
    detail = picture_rows(F["J"], F["B"], F["image"]) if S.get("filmDetail", True) else None

    # the files' units: the reach is said in mm; a head is about 0.25 of the file's units tall when the unit is a metre
    span = float(np.ptp(R["P"][:, 1]))
    mm = 0.001 if span < 5 else 1.0
    reach = S["reachMm"] * mm
    uv = R["UV"]; P = R["P"]; N = unit(R["N"])
    own_ = R["skin"]
    if S.get("ownFirst"):                   # only the first so many triangles of the primitive own texels (fit.py's unwrapped ones)
        own_ = own_ & (np.arange(len(R["T"])) < int(S["ownFirst"]))
    tris = R["T"][own_]
    e1 = P[tris[:, 1]] - P[tris[:, 0]]; e2 = P[tris[:, 2]] - P[tris[:, 0]]
    d1 = uv[tris[:, 1]] - uv[tris[:, 0]]; d2 = uv[tris[:, 2]] - uv[tris[:, 0]]
    area_uv = 0.5 * (d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0])
    right_way = area_uv < 0                 # the file's v runs down: a triangle that lies the right way round has a negative area here
    if right_way.mean() < 0.5:
        right_way = ~right_way
    long_edge = np.maximum(np.abs(d1).max(1), np.maximum(np.abs(d2).max(1), np.abs(d2 - d1).max(1)))
    swept = long_edge > S["longestEdgeUv"]
    centre = P[np.unique(tris)].mean(0)
    out_ = np.linalg.norm(P[tris].mean(1) - centre, axis=1)
    key = np.where(right_way, 10.0 * span, 0.0) + out_
    use = ~swept
    own, Wt, lo, hi = raster(uv, tris[use], key[use], np.linalg.norm(P - centre, axis=1), w, h)
    idx = np.nonzero(use)[0]
    ys, xs = np.nonzero(own >= 0)
    contested = (hi[ys, xs] - lo[ys, xs]) > S["contestedMm"] * mm
    t_all = idx[own[ys, xs]]
    a3 = 0.5 * np.linalg.norm(np.cross(e1, e2), axis=1)
    ys_c, xs_c = ys[contested], xs[contested]
    if S.get("sharedBakedForTheOuter", True):                   # the outer skin is the one seen (a lid over its socket, a lip over its inside)
        ys_c, xs_c = ys[:0], xs[:0]
        t, wt = t_all, Wt[ys, xs]
    else:
        ys, xs, t, wt = ys[~contested], xs[~contested], t_all[~contested], Wt[ys, xs][~contested]
    Pt = (P[tris[t]] * wt[:, :, None]).sum(1); Nt = unit((N[tris[t]] * wt[:, :, None]).sum(1))

    FT = F["T"]; FP = F["P"]; FN = unit(F["N"])
    # which of the film's triangles a texel may be drawn from: `filmKeep` alone, or `filmFirst` and, where that finds nothing in
    # reach, `filmSecond` (a yes or no for each of the film's triangles, in the file's order); `secondNotBelow` (the file's y)
    # keeps the second from texels under that height
    sets = []
    if S.get("filmFirst"):
        sets.append(np.load(S["filmFirst"]).astype(bool))
        if S.get("filmSecond"):
            sets.append(np.load(S["filmSecond"]).astype(bool))
    elif S.get("filmKeep"):
        sets.append(np.load(S["filmKeep"]).astype(bool))
    else:
        sets.append(np.ones(len(FT), dtype=bool))
    verts = [tuple(p) for p in FP]
    trees = []
    for keep_ in sets:
        rows = np.nonzero(keep_)[0]
        trees.append((BVHTree.FromPolygons(verts, [tuple(int(i) for i in FT[r]) for r in rows]), rows))
    fface = unit(np.cross(FP[FT[:, 1]] - FP[FT[:, 0]], FP[FT[:, 2]] - FP[FT[:, 0]]))
    not_below = S.get("secondNotBelow")
    hit_t = np.full(len(Pt), -1, dtype=np.int64); hit_p = np.zeros((len(Pt), 3)); how = np.zeros(len(Pt), dtype=np.int8); from_second = 0
    for i in range(len(Pt)):
        p = Vector(Pt[i]); n = Vector(Nt[i])
        for which, (tree, rows) in enumerate(trees):
            if which == 1 and not_below is not None and Pt[i][1] < not_below:
                break
            bestd = None
            for sgn, code in ((1.0, 1), (-1.0, 2)):
                loc, _nrm, fi, dist = tree.ray_cast(p, n * sgn, reach)
                if fi is not None and float(np.dot(fface[rows[fi]], Nt[i])) > S["minAgree"] and (bestd is None or dist < bestd):
                    bestd = dist; hit_t[i] = rows[fi]; hit_p[i] = loc; how[i] = code
            if bestd is None:
                loc, _nrm, fi, dist = tree.find_nearest(p, reach)
                if fi is not None and float(np.dot(fface[rows[fi]], Nt[i])) > S["minAgree"]:
                    # `nearestAlong`: the nearest place counts only if it lies along the texel's normal (or right at it); a
                    # place off to the side is the edge of the set, and its one colour would be drawn out in a stripe
                    along = S.get("nearestAlong")
                    if along is None or dist < 0.25 * mm or abs(float((loc - p).normalized().dot(n))) > along:
                        hit_t[i] = rows[fi]; hit_p[i] = loc; how[i] = 3
            if hit_t[i] >= 0:
                from_second += which
                break
    ok = hit_t >= 0
    ft = FT[hit_t[ok]]; hp = hit_p[ok]
    A, Bp, C = FP[ft[:, 0]], FP[ft[:, 1]], FP[ft[:, 2]]
    v0, v1, v2 = Bp - A, C - A, hp - A
    d00 = (v0 * v0).sum(1); d01 = (v0 * v1).sum(1); d11 = (v1 * v1).sum(1); d20 = (v2 * v0).sum(1); d21 = (v2 * v1).sum(1)
    den = np.where(np.abs(d00 * d11 - d01 * d01) > 1e-30, d00 * d11 - d01 * d01, 1e-30)
    b1 = np.clip((d11 * d20 - d01 * d21) / den, 0, 1); b2 = np.clip((d00 * d21 - d01 * d20) / den, 0, 1); b0 = 1 - b1 - b2
    fw = np.stack([b0, b1, b2], axis=1)
    Nf = unit((FN[ft] * fw[:, :, None]).sum(1))
    fuv = F["UV"]
    if detail is not None:
        Tf, Bf = frame(v0, v1, fuv[ft[:, 1]] - fuv[ft[:, 0]], fuv[ft[:, 2]] - fuv[ft[:, 0]], Nf)
        want = shaded(Tf, Bf, Nf, bilinear(detail, (fuv[ft] * fw[:, :, None]).sum(1)), F["scale"], F["tangents"])
        flat_frame = ((Tf * Tf).sum(1) < 1e-12)
        want[flat_frame] = Nf[flat_frame]
    else:
        want = Nf

    # backwards through the rough head's own frame
    tt = t[ok]; No = Nt[ok]
    Tr, Br = frame(e1[tt], e2[tt], d1[tt], d2[tt], No)
    M = np.stack([Tr, Br, No], axis=2)
    good = np.abs(np.linalg.det(M)) > 1e-6
    abc = np.zeros((len(tt), 3)); abc[:, 2] = 1.0
    abc[good] = np.linalg.solve(M[good], want[good][:, :, None])[:, :, 0]
    abc[:, 1] *= 1.0 if R["tangents"] else -1.0
    over = abc[:, 2] < 0.1
    abc[over] = (0.0, 0.0, 1.0)
    abc[:, :2] /= R["scale"]                                    # the page multiplies xy by the material's scale again
    abc = unit(abc)
    yy, xx = ys[ok], xs[ok]
    filled = np.zeros((h, w), dtype=bool)
    pic[ys, xs] = (0.5, 0.5, 1.0)                               # a skin texel with no film skin in reach: flat
    pic[ys_c, xs_c] = (0.5, 0.5, 1.0)                           # a texel two skins far apart share: flat, each keeps its own normals
    pic[yy, xx] = abc * 0.5 + 0.5
    filled[yy, xx] = True
    back = shaded(Tr, Br, No, np.round(pic[yy, xx] * 255) / 255, R["scale"], R["tangents"])
    err = np.degrees(np.arccos(np.clip((back * want).sum(1), -1, 1)))
    turn = np.degrees(np.arccos(np.clip((No * want).sum(1), -1, 1)))
    # the border: a skin's free texel beside an owned one takes the mean of its owned neighbours, a few rings out; only
    # texels no triangle of any part covers (so the strands' and the rolls' bands are not written over)
    all_tris = R["T"]
    cover_any, _w, _l, _h = raster(uv, all_tris, np.zeros(len(all_tris)), np.zeros(len(P)), w, h)
    free = cover_any < 0
    for _ in range(int(S["borderPx"])):
        nb = np.zeros_like(pic); cnt = np.zeros((h, w))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sh = np.roll(filled, (dy, dx), axis=(0, 1)); nb += np.roll(pic, (dy, dx), axis=(0, 1)) * sh[:, :, None]; cnt += sh
        grow = (~filled) & free & (cnt > 0)
        pic[grow] = nb[grow] / cnt[grow][:, None]; filled |= grow
    rows8 = np.clip(np.round(pic * 255), 0, 255).astype(np.uint8)
    data = png_bytes(rows8)
    total = glb_with_image(R["J"], R["B"], R["image"], data, "image/png", out_path)
    colour_info = None
    if S.get("colour"):
        # the film's colour at the same places, into the rough file's colour picture (as a PNG; values as the file has them)
        def colour_image(X):
            m = next(m for m in X["J"]["materials"] if m["name"] == X["material"])
            return int(X["J"]["textures"][m["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"])
        fcol = picture_rows(F["J"], F["B"], colour_image(F))
        cpic = np.zeros((h, w, 3)); cfill = np.zeros((h, w), dtype=bool)
        if S.get("colourKeepOld"):                              # a second part drawn into the same picture: the first part's texels stay
            cold = picture_rows(R["J"], R["B"], colour_image(R))
            if cold.shape[:2] == (h, w):
                keep_old = np.ones((h, w), dtype=bool); keep_old[ys, xs] = False
                cpic[keep_old] = cold[keep_old]; cfill[keep_old] = True
        cval = bilinear(fcol, (fuv[ft] * fw[:, :, None]).sum(1))
        if S.get("colourFillFirst") and S.get("colourFill") is not None:   # the part's own texels with nothing in reach take the fill
            cpic[ys, xs] = np.array(S["colourFill"], dtype=float); cfill[ys, xs] = True   # before the border grows, so no drawn colour runs into them
        cpic[yy, xx] = cval; cfill[yy, xx] = True
        mean = cval.mean(0)
        for _ in range(int(S.get("colourBorderPx", 12))):
            nb = np.zeros_like(cpic); cnt = np.zeros((h, w))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                sh = np.roll(cfill, (dy, dx), axis=(0, 1)); nb += np.roll(cpic, (dy, dx), axis=(0, 1)) * sh[:, :, None]; cnt += sh
            grow = (~cfill) & (cnt > 0)
            cpic[grow] = nb[grow] / cnt[grow][:, None]; cfill |= grow
        cpic[~cfill] = np.array(S["colourFill"], dtype=float) if S.get("colourFill") is not None else mean   # texels with no film skin in reach
        cdata = png_bytes(np.clip(np.round(cpic * 255), 0, 255).astype(np.uint8))
        J2, B2 = glb_open(out_path)
        total = glb_with_image(J2, B2, colour_image(R), cdata, "image/png", out_path)
        colour_info = {"isPx": [w, h], "bytesAsPng": len(cdata), "texelsDrawn": int(len(yy)), "meanOfTheDrawn": [round(float(v), 4) for v in mean]}
    seen = right_way & use
    won = np.bincount(t_all, minlength=len(tris))
    info = {
        "tool": "bake_normal.py", "film": os.path.basename(film_path), "rough": os.path.basename(rough_path),
        "picture": {"wasPx": [W0, H0], "isPx": [w, h], "bytes": len(data), "format": "PNG", "wasBytes": int(R["J"]["bufferViews"][R["J"]["images"][R["image"]]["bufferView"]]["byteLength"]),
                    "onTheCardMB": round(w * h * 4 * 4 / 3 / 1e6, 2), "onTheCardWasMB": round(W0 * H0 * 4 * 4 / 3 / 1e6, 2)},
        "fileBytes": {"was": os.path.getsize(rough_path) if rough_path != out_path else None, "is": total},
        "normalScaleOfTheMaterial": {"rough": R["scale"], "film": F["scale"]}, "unwrapping": "TEXCOORD_%d" % R["texCoord"],
        "trianglesOfSkin": int(len(tris)), "trianglesLeftOutAsSweptAcrossTheSeam": int(swept.sum()), "trianglesTheWrongWayRound": int((~right_way).sum()),
        "texelsOfSkin": int(len(t_all)), "texelsBaked": int(ok.sum()),
        "texelsTwoSkinsOver%gMmApartShare" % S["contestedMm"]: dict(texels=int(contested.sum()), baked="for the outer skin" if S.get("sharedBakedForTheOuter", True) else "left flat"),
        "texelsLeftFlat": { "noFilmSkinWithin%gMm" % S["reachMm"]: int((~ok).sum()),
                           "frameWithoutArea": int((~good).sum()), "over84DegreesOffTheRoughNormal": int(over.sum())},
        "found": {"rayOutward": int((how == 1).sum()), "rayInward": int((how == 2).sum()), "nearestPlace": int((how == 3).sum())},
        "turnFromRoughsOwnNormalDeg": {"median": round(float(np.median(turn)), 2), "p90": round(float(np.percentile(turn, 90)), 2), "p99": round(float(np.percentile(turn, 99)), 2)},
        "errorAfter8BitsDeg": {"median": round(float(np.median(err)), 3), "p99": round(float(np.percentile(err, 99)), 3)},
        "filmDetailPictureRead": detail is not None, "settings": dict(S),
    }
    if colour_info:
        info["colourPicture"] = colour_info
        info["fileBytes"]["is"] = total
    return info


DEFAULT = {"material": "donnie_clay_face", "skinPart": 0, "size": 1024, "reachMm": 4.0, "minAgree": 0.2, "longestEdgeUv": 0.2,
           "contestedMm": 3.0, "sharedBakedForTheOuter": True, "borderPx": 6, "filmDetail": True, "grow": True}


def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    opt = {a[i][2:]: a[i + 1] for i in range(0, len(a), 2)}
    S = dict(DEFAULT)
    for k_, name, cast in (("material", "material", str), ("film-material", "filmMaterial", str), ("skin-part", "skinPart", int), ("size", "size", int),
                           ("reach-mm", "reachMm", float), ("contested-mm", "contestedMm", float), ("border-px", "borderPx", int)):
        if k_ in opt:
            S[name] = cast(opt[k_])
    if opt.get("film-detail") == "0":
        S["filmDetail"] = False
    info = bake(opt["film"], opt["rough"], opt["out"], S)
    if "report" in opt:
        json.dump(info, open(opt["report"], "w"), indent=1)
    print("BAKED " + json.dumps(info))


if __name__ == "__main__":
    main()
