#!/usr/bin/env python3
"""
The skin's occlusion picture: how much of the light round it each point of the hand's skin is open to, drawn into a
grey picture through the skin's own UVs and set as the skin's occlusion picture in hand files, in place.

  python3 pipeline/blender/hands/skin_shade.py public/models/hands/*-hand.*.glb   (writes; --read only prints)

Why (rulings B2840 (1) and B2858 (6) D: "a shade picture of the hand's own is allowed for the skin as an occlusion
picture alone, not in the colour"). MEASURED Dec 7, 2026 with the watch brought up, from the seat: the skin's box
read 147, 90, 65 with a spread of lightness of 4.0; with a trial picture of one half grey over the whole skin it read
97, 54, 37, so nearly all of the hand's light there is the room's two sky-and-ground lights, which fall alike on
every point whatever stands beside it. An occlusion picture is the one thing a glTF file carries that takes that
light, and only that light, off a point (three: aoMap, the picture's red).

What it holds, for each point of the skin as the hand lies in the file (the bind pose):
  1. the share of the half sky over the point, weighed by the cosine, that is hidden by the hand itself, the cuff,
     the button, the nails and (left) the watch and its strap, within LIMIT_M (60 mm), fading to nothing at that
     distance
     (depth pictures of all those meshes from DIRS directions, STEP_M to a pixel);
  2. how far the point lies under the mean of its neighbours, over three widths (the creases, which are finer than
     the depth pictures).
The film tier's skin takes a picture of its own (clay_shade, 1024 by 1024, grey). The rough tier's hand is one
material on one sheet that both hands share byte for byte (tests/hands.sheets.test.ts), and the two hands' skin lies at
different places on it (MEASURED: 204,091 of 228,251 of the skin's pixels differ), so the shade cannot ride the shared
rough-and-metal sheet: each rough file takes a picture of its own (<side>_skin_shade, 320 by 192, grey, white in every
other part's place), named by its side so the page does not share it (src/hands/built.ts, shareHandSheets).
Nothing is taken from the colour sheet and nothing is written into it. Points, normals, UVs, weights and every other
picture stay byte for byte. A second run gives the same bytes.
"""
import io
import json
import struct
import sys

import numpy as np
from scipy import ndimage


# ---- the file ----
def read(path):
    d = open(path, "rb").read(); assert d[:4] == b"glTF"
    n = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20 + n]); o = 20 + n
    m = struct.unpack("<I", d[o:o + 4])[0]
    return j, d[o + 8:o + 8 + m]
def view_bytes(j, b, i):
    v = j["bufferViews"][i]; o = v.get("byteOffset", 0); return b[o:o + v["byteLength"]]
def write(path, j, views):
    out = bytearray()
    for i, data in enumerate(views):
        while len(out) % 4: out.append(0)
        j["bufferViews"][i]["byteOffset"] = len(out); j["bufferViews"][i]["byteLength"] = len(data); out += data
    while len(out) % 4: out.append(0)
    j["buffers"][0]["byteLength"] = len(out)
    js = json.dumps(j, separators=(",", ":")).encode("utf8")
    while len(js) % 4: js += b" "
    total = 12 + 8 + len(js) + 8 + len(out)
    with open(path, "wb") as f:
        f.write(b"glTF" + struct.pack("<II", 2, total)); f.write(struct.pack("<I", len(js)) + b"JSON" + js); f.write(struct.pack("<I", len(out)) + b"BIN\x00" + bytes(out))
    return total
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
def acc(j, b, i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]
    o = v.get("byteOffset", 0) + a.get("byteOffset", 0); n = NC[a["type"]]; dt = np.dtype(CT[a["componentType"]])
    stride = v.get("byteStride") or dt.itemsize * n
    if stride == dt.itemsize * n:
        return np.frombuffer(b, dt, a["count"] * n, o).reshape(a["count"], n).copy()
    raw = np.frombuffer(b, np.uint8, a["count"] * stride, o).reshape(a["count"], stride)
    return raw[:, :dt.itemsize * n].copy().view(dt).reshape(a["count"], n)
def png(arr):
    from PIL import Image
    f = io.BytesIO(); Image.fromarray(arr).save(f, "PNG", optimize=True); return f.getvalue()

# ---- the reading ----

def meshes_of(j, b):
    out = []
    for m in j['meshes']:
        for p in m['primitives']:
            a = p['attributes']
            out.append({'name': m['name'], 'mat': j['materials'][p['material']]['name'] if 'material' in p else None,
                        'P': acc(j, b, a['POSITION']).astype(np.float64), 'N': acc(j, b, a['NORMAL']).astype(np.float64),
                        'UV': acc(j, b, a['TEXCOORD_0']).astype(np.float64) if 'TEXCOORD_0' in a else None,
                        'PART': acc(j, b, a['_PART'])[:, 0] if '_PART' in a else None,
                        'I': acc(j, b, p['indices']).reshape(-1, 3).astype(np.int64)})
    return out

def samples(P, I, s, rng):
    """Points on the triangles, about one a square of side s."""
    a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
    area = 0.5 * np.linalg.norm(np.cross(b - a, c - a), axis=1)
    n = np.ceil(area / (0.35 * s * s)).astype(np.int64)
    tri = np.repeat(np.arange(len(I)), n)
    u, v = rng.random(len(tri)), rng.random(len(tri))
    f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]
    pts = a[tri] + (b[tri] - a[tri]) * u[:, None] + (c[tri] - a[tri]) * v[:, None]
    return np.vstack([pts, P])

def sphere(n):
    i = np.arange(n) + 0.5
    phi = np.arccos(1 - 2 * i / n); th = np.pi * (1 + 5 ** 0.5) * i
    return np.stack([np.cos(th) * np.sin(phi), np.sin(th) * np.sin(phi), np.cos(phi)], 1)

def visibility(V, N, occ, dirs=192, s=0.0005, limit=0.02, bias=0.0012):
    """For each point V with normal N: the cosine-weighted share of the sky hidden by `occ` points within `limit`."""
    lo, hi = occ.min(0) - 0.002, occ.max(0) + 0.002
    num = np.zeros(len(V)); den = np.zeros(len(V))
    for d in sphere(dirs):
        up = np.array([0, 0, 1.0]) if abs(d[2]) < 0.9 else np.array([1.0, 0, 0])
        ex = np.cross(up, d); ex /= np.linalg.norm(ex); ey = np.cross(d, ex)
        corners = np.array([[x, y, z] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])])
        x0, y0 = (corners @ ex).min(), (corners @ ey).min()
        w = int(((corners @ ex).max() - x0) / s) + 3; h = int(((corners @ ey).max() - y0) / s) + 3
        px = ((occ @ ex - x0) / s).astype(np.int64) + 1; py = ((occ @ ey - y0) / s).astype(np.int64) + 1
        t = occ @ d
        order = np.argsort(t)
        zb = np.full(w * h, -np.inf); zb[(py * w + px)[order]] = t[order]
        zb = ndimage.maximum_filter(zb.reshape(h, w), 3)
        cosv = N @ d
        vis = cosv > 0.08
        vx = ((V[vis] @ ex - x0) / s).astype(np.int64) + 1; vy = ((V[vis] @ ey - y0) / s).astype(np.int64) + 1
        dist = zb[vy, vx] - V[vis] @ d
        # slope bias: a point on a slanted face sees its own face's neighbours in the map
        bs = bias + 1.5 * s * np.sqrt(np.maximum(0, 1 - cosv[vis] ** 2)) / np.maximum(cosv[vis], 0.08)
        o = np.where(dist > bs, np.clip(1 - (dist - bs) / limit, 0, 1), 0.0)
        num[vis] += cosv[vis] * o; den[vis] += cosv[vis]
    return num / np.maximum(den, 1e-9)

def weld(P):
    key = np.round(P * 1e6).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return first, inv.reshape(-1)

def cavity(P, N, I, rounds=(0, 2, 6)):
    """How far each point lies under its neighbours' mean along its normal, over a few widths, in units of the mean edge."""
    first, inv = weld(P)
    n = len(first); Pw = P[first]
    Nw = np.zeros((n, 3)); np.add.at(Nw, inv, N); Nw /= np.maximum(np.linalg.norm(Nw, axis=1, keepdims=True), 1e-9)
    Iw = inv[I]
    e = np.vstack([Iw[:, [0, 1]], Iw[:, [1, 2]], Iw[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]])
    e = np.unique(e, axis=0)
    from scipy.sparse import coo_matrix
    A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)).tocsr()
    deg = np.maximum(np.asarray(A.sum(1)).reshape(-1), 1)
    mean = lambda X: (A @ X) / deg[:, None]
    edge = np.linalg.norm(Pw[e[:, 0]] - Pw[e[:, 1]], axis=1).mean()
    out = []
    S = Pw.copy()
    done = 0
    for r in rounds:
        for _ in range(r - done): S = mean(S)
        done = r
        out.append(((mean(S) - Pw) * Nw).sum(1) / edge)
    return [o[inv] for o in out], edge, inv

def to_picture(UV, I, val, size, pad=6):
    """val a vertex, drawn through the UVs into a picture `size` = (wide, high) (row 0 at v = 0, as glTF), each island grown by `pad`."""
    wide, high = size
    img = np.zeros((high, wide)); wsum = np.zeros((high, wide))
    uv = UV * np.array([wide, high]) - 0.5
    a, b, c = uv[I[:, 0]], uv[I[:, 1]], uv[I[:, 2]]
    mn = np.floor(np.minimum(np.minimum(a, b), c)).astype(np.int64) - 1
    mx = np.ceil(np.maximum(np.maximum(a, b), c)).astype(np.int64) + 1
    span = (mx - mn).max(1)
    den = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1])
    ok = np.abs(den) > 1e-12
    for K in sorted(set(np.minimum(span, 4096))):
        sel = np.where((span == K) & ok)[0]
        if len(sel) == 0: continue
        for part in np.array_split(sel, max(1, len(sel) * (K + 1) ** 2 // 4_000_000 + 1)):
            g = np.arange(K + 1)
            X = mn[part, 0][:, None, None] + g[None, None, :]; Y = mn[part, 1][:, None, None] + g[None, :, None]
            X = np.broadcast_to(X, (len(part), K + 1, K + 1)); Y = np.broadcast_to(Y, (len(part), K + 1, K + 1))
            A_, B_, C_, D_ = a[part][:, None, None, :], b[part][:, None, None, :], c[part][:, None, None, :], den[part][:, None, None]
            w0 = ((B_[..., 1] - C_[..., 1]) * (X - C_[..., 0]) + (C_[..., 0] - B_[..., 0]) * (Y - C_[..., 1])) / D_
            w1 = ((C_[..., 1] - A_[..., 1]) * (X - C_[..., 0]) + (A_[..., 0] - C_[..., 0]) * (Y - C_[..., 1])) / D_
            w2 = 1 - w0 - w1
            e = 0.5 / max(K, 1) + 0.02
            inside = (w0 >= -e) & (w1 >= -e) & (w2 >= -e) & (X >= 0) & (X < wide) & (Y >= 0) & (Y < high)
            v = (np.clip(w0, 0, 1) * val[I[part, 0]][:, None, None] + np.clip(w1, 0, 1) * val[I[part, 1]][:, None, None] + np.clip(w2, 0, 1) * val[I[part, 2]][:, None, None]) / np.maximum(np.clip(w0, 0, 1) + np.clip(w1, 0, 1) + np.clip(w2, 0, 1), 1e-9)
            np.add.at(img, (Y[inside], X[inside]), v[inside]); np.add.at(wsum, (Y[inside], X[inside]), 1)
    have = wsum > 0
    img[have] /= wsum[have]
    # grow the islands
    idx = ndimage.distance_transform_edt(~have, return_distances=True, return_indices=True)
    dist, (iy, ix) = idx[0], idx[1]
    grown = img[iy, ix]
    out = np.where(have | (dist <= pad), grown, 1.0)
    return out, have, dist


# ---- the picture ----
DIRS = 160
STEP_M = 0.0005
LIMIT_M = 0.06
SIZE = 1024
HIDDEN = 1.0          # the hidden share is taken as it is read, not told over
CREASE = 2.2          # a point one mean edge under its neighbours' mean loses this share of its light
FLOOR = 0.1           # no point is darker than this
PAD = 6               # each island is grown by this many pixels
NAME = "clay_shade"   # the film tier's picture
SKIN = "hand_clay"    # the film tier's skin
ROUGH = "hand_rough"  # the rough tier's one material; its skin is the points whose _PART says 0
ROUGH_SIZE = (320, 192)   # the rough tier's picture: a quarter of the one sheet's 1280 by 768 each way
ROUGH_PAD = 2
PART_SKIN = 0


def shade_of(ms, skin):
    """The shade at each point of `skin` (1 open, FLOOR the darkest), every mesh of the file but the watch's glass and the shadow's twin in the way."""
    rng = np.random.default_rng(1987)
    occ = np.vstack([samples(m["P"], m["I"], STEP_M, rng) for m in ms if "dial" not in m["name"] and "shadow" not in m["name"]])
    hidden = visibility(skin["P"], skin["N"], occ, dirs=DIRS, s=STEP_M, limit=LIMIT_M)
    cav, _, _ = cavity(skin["P"], skin["N"], skin["I"])
    crease = np.clip(cav[1] * CREASE, -0.15, 0.6)
    return np.clip((1 - np.clip(hidden * HIDDEN, 0, 0.85)) * (1 - crease), FLOOR, 1)


def said(path, shade, n, total):
    q = np.percentile(shade, [1, 10, 50, 90, 99]).round(3).tolist()
    print(f"{path}: {len(shade)} points of skin, shade at 1, 10, 50, 90, 99 in 100: {q}, picture {n} bytes, file {total} bytes")


def put_film(path, write_it=True):
    j, b = read(path)
    ms = meshes_of(j, b)
    clay = [m for m in ms if m["mat"] == SKIN][0]
    shade = shade_of(ms, clay)
    img, _, _ = to_picture(clay["UV"], clay["I"], shade, (SIZE, SIZE), PAD)
    data = png((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8))
    views = [bytes(view_bytes(j, b, i)) for i in range(len(j["bufferViews"]))]
    at = next((i for i, im in enumerate(j["images"]) if im.get("name") == NAME), None)
    if at is None:
        j["bufferViews"].append({"buffer": 0, "byteLength": len(data)})
        views.append(data)
        j["images"].append({"bufferView": len(views) - 1, "mimeType": "image/png", "name": NAME})
        j["textures"].append({"sampler": 0, "source": len(j["images"]) - 1})
        tex = len(j["textures"]) - 1
    else:
        views[j["images"][at]["bufferView"]] = data
        tex = next(i for i, t in enumerate(j["textures"]) if t["source"] == at)
    next(m for m in j["materials"] if m["name"] == SKIN)["occlusionTexture"] = {"index": tex}
    total = write(path, j, views) if write_it else None
    said(path, shade, len(data), total)


def put_rough(path, write_it=True):
    """The rough tier: the shade of the hand's own skin in a picture of its own, read through the one sheet's UVs; every other part's place is white."""
    j, b = read(path)
    ms = [m for m in meshes_of(j, b) if m["mat"] == ROUGH and "shadow" not in m["name"]]
    hand = ms[0]
    side = hand["name"].split("_")[0]
    tri_part = hand["PART"][hand["I"][:, 0]].round().astype(int)
    skin_tris = hand["I"][tri_part == PART_SKIN]
    used = np.unique(skin_tris)
    back = np.full(len(hand["P"]), -1); back[used] = np.arange(len(used))
    skin = {"name": "skin", "P": hand["P"][used], "N": hand["N"][used], "UV": hand["UV"][used], "I": back[skin_tris]}
    shade = shade_of(ms, skin)
    img, have, dist = to_picture(skin["UV"], skin["I"], shade, ROUGH_SIZE, ROUGH_PAD)
    # the other parts' places stay white: nothing is grown into them
    _, others, _ = to_picture(hand["UV"], hand["I"][tri_part != PART_SKIN], np.ones(len(hand["P"])), ROUGH_SIZE, 0)
    pic = np.full((ROUGH_SIZE[1], ROUGH_SIZE[0]), 255, np.uint8)
    mine = (have | (dist <= ROUGH_PAD)) & ~others
    pic[mine] = (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)[mine]
    data = png(pic)
    name = f"{side}_skin_shade"
    views = [bytes(view_bytes(j, b, i)) for i in range(len(j["bufferViews"]))]
    at = next((i for i, im in enumerate(j["images"]) if im.get("name") == name), None)
    if at is None:
        j["bufferViews"].append({"buffer": 0, "byteLength": len(data)})
        views.append(data)
        j["images"].append({"bufferView": len(views) - 1, "mimeType": "image/png", "name": name})
        j["textures"].append({"sampler": 0, "source": len(j["images"]) - 1})
        tex = len(j["textures"]) - 1
    else:
        views[j["images"][at]["bufferView"]] = data
        tex = next(i for i, t in enumerate(j["textures"]) if t["source"] == at)
    next(m for m in j["materials"] if m["name"] == ROUGH)["occlusionTexture"] = {"index": tex}
    total = write(path, j, views) if write_it else None
    said(path, shade, len(data), total)


if __name__ == "__main__":
    paths = [a for a in sys.argv[1:] if not a.startswith("--")]
    for p in paths:
        (put_rough if ".rough." in p else put_film)(p, "--read" not in sys.argv)
