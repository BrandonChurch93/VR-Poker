"""The rough head's normal picture: the film head's shaded normal, written in the rough head's own tangent space.

Runs inside Blender's Python (mathutils' BVHTree casts the rays); export_head.py calls bake() between two exports of the
rough file: the first carries a flat picture and gives the rough head's points, normals and second unwrapping exactly as
the file holds them, the second carries the baked picture.

The page (three's GLTFLoader, no tangents in the file) builds the tangent frame per pixel from the triangle's own edges
and the picture's unwrapping, and flips the picture's green: frame() and the two lines that use it repeat that
arithmetic, once to read the film head's normal with its own detail picture, once backwards to find the texel that makes
the rough head's pixel show that normal. Tangent space, so the picture bends with the face's shapes.
"""
import json, struct
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def read(path, material="clay_head"):
    f = open(path, "rb").read()
    jl = struct.unpack("<I", f[12:16])[0]
    J = json.loads(f[20:20 + jl]); B = f[20 + jl + 8:]

    def acc(i):
        a = J["accessors"][i]
        n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        dt = np.dtype({5121: "<u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]])
        bv = J["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride")
        if st and st != dt.itemsize * n:
            raw = np.frombuffer(B, dtype=np.uint8, count=st * a["count"], offset=off).reshape(a["count"], st)[:, :dt.itemsize * n]
            return np.frombuffer(raw.tobytes(), dtype=dt).reshape(a["count"], n)
        return np.frombuffer(B, dtype=dt, count=a["count"] * n, offset=off).reshape(a["count"], n)

    for m in J["meshes"]:
        for p in m["primitives"]:
            A = p["attributes"]
            if J["materials"][p["material"]]["name"] == material and "TEXCOORD_0" in A:
                nt = J["materials"][p["material"]].get("normalTexture") or {}
                return dict(P=acc(A["POSITION"]).astype(float), N=acc(A["NORMAL"]).astype(float), UV0=acc(A["TEXCOORD_0"]).astype(float),
                            UV1=acc(A["TEXCOORD_1"]).astype(float) if "TEXCOORD_1" in A else None,
                            T=acc(p["indices"]).reshape(-1, 3).astype(np.int64), part=acc(A["_PART"])[:, 0].astype(int),
                            normalTexCoord=int(nt.get("texCoord", 0)), normalScale=float(nt.get("scale", 1.0)))
    raise SystemExit("no primitive of " + material + " in " + path)


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def frame(e1, e2, d1, d2, N):
    """three's getTangentFrame with the screen's two steps replaced by the triangle's two edges (the same up to the one
    scale the shader divides out, for a triangle that faces the eye)."""
    q1p = np.cross(e2, N); q0p = np.cross(N, e1)
    T = q1p * d1[:, :1] + q0p * d2[:, :1]
    B = q1p * d1[:, 1:] + q0p * d2[:, 1:]
    det = np.maximum((T * T).sum(1), (B * B).sum(1))
    s = np.where(det > 0, 1.0 / np.sqrt(np.where(det > 0, det, 1.0)), 0.0)
    return T * s[:, None], B * s[:, None]


def shaded(T, B, N, texel, scale_y=-1.0):
    m = texel * 2.0 - 1.0
    return unit(T * m[:, :1] + B * (m[:, 1:2] * scale_y) + N * m[:, 2:3])


def bilinear(pic, uv):
    h, w = pic.shape[:2]
    x = np.clip(uv[:, 0] * w - 0.5, 0, w - 1.001); y = np.clip(uv[:, 1] * h - 0.5, 0, h - 1.001)
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (pic[y0, x0] * (1 - fx) + pic[y0, x0 + 1] * fx) * (1 - fy) + (pic[y0 + 1, x0] * (1 - fx) + pic[y0 + 1, x0 + 1] * fx) * fy


def raster(uv, tris, key, size):
    """Per texel the triangle with the largest key that covers its middle, with the three weights."""
    own = np.full((size, size), -1, dtype=np.int64); best = np.full((size, size), -np.inf); W = np.zeros((size, size, 3))
    cover = np.zeros(len(tris), dtype=np.int64)
    px = uv * size
    for t, (a, b, c) in enumerate(tris):
        A, Bq, C = px[a], px[b], px[c]
        x0 = max(int(np.floor(min(A[0], Bq[0], C[0]) - 0.5)), 0); x1 = min(int(np.ceil(max(A[0], Bq[0], C[0]) + 0.5)), size)
        y0 = max(int(np.floor(min(A[1], Bq[1], C[1]) - 0.5)), 0); y1 = min(int(np.ceil(max(A[1], Bq[1], C[1]) + 0.5)), size)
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
        cover[t] = int(inside.sum())
        win = inside & (key[t] > best[y0:y1, x0:x1])
        if win.any():
            best[y0:y1, x0:x1][win] = key[t]; own[y0:y1, x0:x1][win] = t
            sub = W[y0:y1, x0:x1]; sub[win] = np.stack([w0, w1, w2], axis=-1)[win]
    return own, W, cover


def under_the_jaw(want, hp, Nf, FP, FN, FT, S):
    """Below the jaw's line the film head's triangles are 6 to 10 mm long and its normal turns up to 30 degrees across
    one edge: read straight, that normal is a fan of flat pieces and the dark's edge under the jaw is a fringe of
    streaks. There the picture takes the film points' normals through a round weight of sigmaMm instead (each point by
    its share of area, only points that face the same way), faded in over softMm at the line. The line is the jaw's
    lower edge as file z (front) against file y (up)."""
    line = np.array(S["line"]); sig = S["sigmaMm"] / 1000.0; soft = S["softMm"] / 1000.0
    yl = np.interp(hp[:, 2], line[:, 0], line[:, 1])
    x = np.clip((yl + soft / 2 - hp[:, 1]) / soft, 0, 1); m = x * x * (3 - 2 * x)
    sel = np.nonzero(m > 0)[0]
    area = np.zeros(len(FP)); a3 = 0.5 * np.linalg.norm(np.cross(FP[FT[:, 1]] - FP[FT[:, 0]], FP[FT[:, 2]] - FP[FT[:, 0]]), axis=1)
    for k in range(3):
        np.add.at(area, FT[:, k], a3 / 3)
    near = np.nonzero((area > 0) & (FP[:, 1] < line[:, 1].max() + soft + 3 * sig))[0]
    Q = FP[near]; QN = FN[near] * area[near][:, None]
    out = want.copy()
    for a in range(0, len(sel), 1500):
        i = sel[a:a + 1500]
        d2 = ((hp[i][:, None, :] - Q[None, :, :]) ** 2).sum(2)
        wgt = np.exp(-d2 / (2 * sig * sig)) * np.maximum(Nf[i] @ FN[near].T, 0.0)
        sm = unit(wgt @ QN)
        out[i] = unit(want[i] * (1 - m[i])[:, None] + sm * m[i][:, None])
    return out, m, int(len(sel))


def bake(film_path, rough_path, detail, S):
    """detail: the film skin's own normal picture as rows from the top, values 0..1 (h, w, 3), or None.
    Returns the picture as rows from the top (size, size, 3) in 0..1 and what was counted."""
    size = int(S["size"]); reach = S["reachMm"] / 1000.0
    R = read(rough_path); F = read(film_path)
    if R["UV1"] is None or R["normalTexCoord"] != 1:
        raise SystemExit("the rough file has no second unwrapping under its normal picture")
    uv = R["UV1"]; P = R["P"]; N = unit(R["N"])
    tp = R["part"][R["T"]]
    skin = tp[:, 0] == 0
    soft = skin | (tp[:, 0] == 5)                               # the mouth's inside hangs on the lips' points: flat, and last
    tris = R["T"][soft]; is_skin = skin[soft]
    e1 = P[tris[:, 1]] - P[tris[:, 0]]; e2 = P[tris[:, 2]] - P[tris[:, 0]]
    d1 = uv[tris[:, 1]] - uv[tris[:, 0]]; d2 = uv[tris[:, 2]] - uv[tris[:, 0]]
    area_uv = 0.5 * (d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0])
    # the file's v runs down, so a triangle that lies the right way round in the picture has a negative area here
    right_way = area_uv < 0
    long_edge = np.maximum(np.abs(d1).max(1), np.maximum(np.abs(d2).max(1), np.abs(d2 - d1).max(1)))
    swept = long_edge > S["longestEdgeUv"]
    c = np.array(S["centreFileM"]); out = np.linalg.norm(P[tris].mean(1) - c, axis=1)
    key = np.where(is_skin, np.where(right_way, 10.0, 5.0), 0.0) + out
    use = ~swept
    own, W, cover = raster(uv, tris[use], key[use], size)
    idx = np.nonzero(use)[0]
    ys, xs = np.nonzero(own >= 0)
    t = idx[own[ys, xs]]; w = W[ys, xs]
    won = np.bincount(t, minlength=len(tris))
    covered = np.zeros(len(tris)); covered[idx] = cover
    a3 = 0.5 * np.linalg.norm(np.cross(e1, e2), axis=1)
    seen = is_skin & right_way & use
    lost_share = float((a3[seen] * (1 - np.minimum(won[seen] / np.maximum(covered[seen], 1), 1.0))).sum() / a3[seen].sum())
    keep = is_skin[t]
    pic = np.zeros((size, size, 3)); pic[:, :] = (0.5, 0.5, 1.0)
    filled = np.zeros((size, size), dtype=bool); filled[ys[~keep], xs[~keep]] = True
    ys, xs, t, w = ys[keep], xs[keep], t[keep], w[keep]
    Pt = (P[tris[t]] * w[:, :, None]).sum(1); Nt = unit((N[tris[t]] * w[:, :, None]).sum(1))

    # the film head's skin, and the ray from each texel's place to it
    fs = (F["part"][F["T"]] == 0).all(1)
    FT = F["T"][fs]; FP = F["P"]; FN = unit(F["N"])
    tree = BVHTree.FromPolygons([tuple(p) for p in FP], [tuple(int(i) for i in tr) for tr in FT])
    fface = unit(np.cross(FP[FT[:, 1]] - FP[FT[:, 0]], FP[FT[:, 2]] - FP[FT[:, 0]]))
    hit_t = np.full(len(Pt), -1, dtype=np.int64); hit_p = np.zeros((len(Pt), 3)); how = np.zeros(len(Pt), dtype=np.int8)
    for i in range(len(Pt)):
        p = Vector(Pt[i]); n = Vector(Nt[i]); bestd = None
        for sgn, code in ((1.0, 1), (-1.0, 2)):
            loc, _nrm, fi, dist = tree.ray_cast(p, n * sgn, reach)
            if fi is not None and float(np.dot(fface[fi], Nt[i])) > S["minAgree"] and (bestd is None or dist < bestd):
                bestd = dist; hit_t[i] = fi; hit_p[i] = loc; how[i] = code
        if bestd is None:
            loc, _nrm, fi, dist = tree.find_nearest(p, reach)
            if fi is not None and float(np.dot(fface[fi], Nt[i])) > S["minAgree"]:
                hit_t[i] = fi; hit_p[i] = loc; how[i] = 3
    ok = hit_t >= 0
    ft = FT[hit_t[ok]]; hp = hit_p[ok]
    A, Bp, C = FP[ft[:, 0]], FP[ft[:, 1]], FP[ft[:, 2]]
    v0, v1, v2 = Bp - A, C - A, hp - A
    d00 = (v0 * v0).sum(1); d01 = (v0 * v1).sum(1); d11 = (v1 * v1).sum(1); d20 = (v2 * v0).sum(1); d21 = (v2 * v1).sum(1)
    den = np.where(np.abs(d00 * d11 - d01 * d01) > 1e-30, d00 * d11 - d01 * d01, 1e-30)
    b1 = np.clip((d11 * d20 - d01 * d21) / den, 0, 1); b2 = np.clip((d00 * d21 - d01 * d20) / den, 0, 1); b0 = 1 - b1 - b2
    fw = np.stack([b0, b1, b2], axis=1)
    Nf = unit((FN[ft] * fw[:, :, None]).sum(1))
    if detail is not None:
        fuv = F["UV0"]
        Tf, Bf = frame(v0, v1, fuv[ft[:, 1]] - fuv[ft[:, 0]], fuv[ft[:, 2]] - fuv[ft[:, 0]], Nf)
        want = shaded(Tf, Bf, Nf, bilinear(detail, (fuv[ft] * fw[:, :, None]).sum(1)))
    else:
        want = Nf

    smooth = S.get("smoothUnderTheJaw")
    under = np.zeros(len(hp)); n_smooth = 0
    if smooth:
        want, under, n_smooth = under_the_jaw(want, hp, Nf, FP, FN, FT, smooth)

    # backwards through the rough head's own frame
    tt = t[ok]; No = Nt[ok]
    Tr, Br = frame(e1[tt], e2[tt], d1[tt], d2[tt], No)
    M = np.stack([Tr, Br, No], axis=2)
    det = np.linalg.det(M)
    good = np.abs(det) > 1e-6
    abc = np.zeros((len(tt), 3)); abc[:, 2] = 1.0
    abc[good] = np.linalg.solve(M[good], want[good][:, :, None])[:, :, 0]
    abc[:, 1] *= -1.0                                           # the page flips the picture's green when the file has no tangents
    over = abc[:, 2] < 0.1
    abc[over] = (0.0, 0.0, 1.0)
    abc = unit(abc)
    yy, xx = ys[ok], xs[ok]
    pic[yy, xx] = abc * 0.5 + 0.5
    filled[yy, xx] = True
    # what the picture does at 8 bits, read back the page's way
    back = shaded(Tr, Br, No, np.round(pic[yy, xx] * 255) / 255)
    err = np.degrees(np.arccos(np.clip((back * want).sum(1), -1, 1)))
    turn = np.degrees(np.arccos(np.clip((No * want).sum(1), -1, 1)))
    # the border: a texel nobody owns takes the mean of its owned neighbours, a few rings out
    for _ in range(int(S["borderPx"])):
        nb = np.zeros_like(pic); cnt = np.zeros((size, size))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sh = np.roll(filled, (dy, dx), axis=(0, 1)); nb += np.roll(pic, (dy, dx), axis=(0, 1)) * sh[:, :, None]; cnt += sh
        grow = (~filled) & (cnt > 0)
        pic[grow] = nb[grow] / cnt[grow][:, None]; filled |= grow
    info = {
        "size": size, "texelsOfSkin": int(len(t)), "texelsBaked": int(ok.sum()),
        "texelsLeftFlat": {"noFilmSkinWithin%gMm" % S["reachMm"]: int((~ok).sum()), "frameWithoutArea": int((~good).sum()), "over84Degrees": int(over.sum())},
        "found": {"rayOutward": int((how == 1).sum()), "rayInward": int((how == 2).sum()), "nearestPlace": int((how == 3).sum())},
        "trianglesOfSkin": int(is_skin.sum()), "trianglesLeftOutAsSwept": int((swept & is_skin).sum()),
        "trianglesTheWrongWayRound": int((is_skin & ~right_way).sum()),
        "shareOfOutwardSkinAreaWhoseTexelsAnotherTriangleOwns": round(lost_share, 4),
        "turnFromRoughsOwnNormalDeg": {"median": round(float(np.median(turn)), 2), "p90": round(float(np.percentile(turn, 90)), 2), "p99": round(float(np.percentile(turn, 99)), 2)},
        "errorAfter8BitsDeg": {"median": round(float(np.median(err)), 3), "p99": round(float(np.percentile(err, 99)), 3)},
        "filmDetailPictureRead": detail is not None,
        "texelsSmoothedUnderTheJaw": {"texels": n_smooth, "ofThoseWholly": int((under >= 1).sum()), "sigmaMm": smooth["sigmaMm"], "softMm": smooth["softMm"]} if smooth else None,
    }
    return pic, info
