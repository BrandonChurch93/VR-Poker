#!/usr/bin/env python3
"""
The skin's occlusion picture: how much of the light round it each point of the hand's skin is open to, drawn into a
grey picture through the skin's own UVs and set as the skin's occlusion picture in hand files, in place.

  python3 pipeline/blender/hands/skin_shade.py [--posed <rough.json> <film.json>] public/models/hands/*-hand.*.glb
  (writes; --read only prints; --skin makes the skin's picture alone again and leaves the button's, its ring's and
  every UV as the file has them)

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
     the depth pictures);
  3. the palm's three pressed lines, drawn texel by texel where build_hands.py sculpts them (PALM_PRESS, below).
The film tier's skin takes a picture of its own (clay_shade, 1024 by 1024, grey). The rough tier's hand is one
material on one sheet that both hands share byte for byte (tests/hands.sheets.test.ts), and the two hands' skin lies at
different places on it (MEASURED: 204,091 of 228,251 of the skin's pixels differ), so the shade cannot ride the shared
rough-and-metal sheet: each rough file takes a picture of its own (<side>_skin_shade, 320 by 192, grey, white in every
other part's place), named by its side so the page does not share it (src/hands/built.ts, shareHandSheets).

The button and the cloth round it (rulings B2840 (1) "the button's rim told from the cloth", B2858 (6) D "the
button's rim likewise", B2971 (4)): the same reading at a finer step (BTN_STEP_M), of the button by itself and its
cloth, and of the cloth's outer face within BTN_REACH_M of the button by the button. The film button had no UVs:
it takes a fan of its own (the top's middle at the picture's middle, the turned line outward, the skirt under the rim
as an outer band) and a picture of its own (button_shade, 128 by 128); the film cloth takes cuff_shade (1024 by
1024, white but for the ring). The rough button's UVs lay on one flat square of the sheet: they are fanned inside
that square (the colour there is one flat colour, so the colour drawn does not change), and the button's and the
ring's shade go into <side>_skin_shade. With --posed (two files of pipeline/look/bench/hands_tools/cuff_posed.mjs,
the rough tier's then the film tier's) the button and its cloth are read where the page sets them, not where the
file has them: MEASURED in the left files as built, cloth lies over 0.70 (rough) and 0.85 (film) of the button's
top; as the page sets them, over 0.00.

Nothing is taken from the colour sheet and nothing is written into it. Points, normals, weights, the skin's and the
cloth's UVs and every other picture stay byte for byte. A second run gives the same bytes.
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
        inside = (vx >= 0) & (vx < w) & (vy >= 0) & (vy < h)  # a point off the depth picture has nothing over it
        dist = np.where(inside, zb[np.clip(vy, 0, h - 1), np.clip(vx, 0, w - 1)], -np.inf) - V[vis] @ d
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


# ---- the palm's pressed lines ----
# MEASURED Dec 10, 2026 on a copy of the approved open hand, in a disc a fourth of the hand's width at the palm's
# middle: 2 pressed lines a 12th of the hand's width or longer, the longest 0.31 to 0.34 of the width, the darkest
# hundredth of the disc 0.834 to 0.837 of the skin's light round it. Ours with the fan held up to the eyes: 0 to 1,
# 0.06 to 0.11, 0.944 to 0.947. build_hands.py sculpts the palm's life, head and heart lines 0.09 to 0.20 mm deep and
# smooths after; the crease read above takes 0.04 to 0.12 off on the head and heart lines and nothing on the life
# line. So the three lines are drawn here, texel by texel, at the places build_hands.py sculpts them, as a pressed
# line deeper than the file's points hold it. Said plainly: this is a drawn line, in the occlusion picture alone
# (ruling B2858 (6) D: nothing of it in the colour); no point of the file moves.
PALM_PRESS = 0.24      # the share of its light a place on a line's middle loses
PALM_HALF_M = 0.0005   # the line's half width (to 1/e of the press), metres
PALM_TEXELS = 0.75     # ... and never under this many of the picture's texels, so the rough tier's picture holds it


def palm_lines(P, N, side, half_w):
    """How far on one of the palm's three lines each place is, 0 to 1. P and N as the file has them (x across, y up
    out of the back, z toward the wrist); the lines as build_hands.py writes them (x across with the thumb's side
    positive, y toward the fingertips)."""
    t = 1.0 if side == "left" else -1.0
    hx, y, z, nz = P[..., 0] * t, -P[..., 2], P[..., 1], N
    palm = (z < -0.004) & (y > 0.010) & (y < 0.084) & (nz < -0.35)
    prof = lambda d: np.exp(-(d / half_w) ** 2)
    life_d = (np.sqrt(((hx - 0.032) / 0.032) ** 2 + ((y - 0.028) / 0.035) ** 2) - 1.0) * np.sqrt(0.032 * 0.035)
    life = prof(life_d) * np.clip((y - 0.012) / 0.008, 0, 1) * np.clip((0.064 - y) / 0.012, 0, 1) * np.clip((hx + 0.008) / 0.012, 0, 1)
    head = prof(y - (0.052 + 0.14 * hx - 0.0012 * np.cos(hx * 32.0))) * np.clip((hx + 0.034) / 0.010, 0, 1) * np.clip((0.026 - hx) / 0.010, 0, 1)
    heart = prof(y - (0.063 - 0.11 * hx + 0.0014 * np.sin(hx * 28.0))) * np.clip((hx + 0.036) / 0.010, 0, 1) * np.clip((0.020 - hx) / 0.010, 0, 1)
    return np.where(palm, np.maximum(life, np.maximum(head, heart)), 0.0)


def skin_picture(ms, skin, side, size, pad):
    """The skin's shade as a picture: the shade at its points drawn through its UVs, then the palm's three lines."""
    shade = shade_of(ms, skin)
    img, have, dist = to_picture(skin["UV"], skin["I"], shade, size, pad)
    at = [to_picture(skin["UV"], skin["I"], skin["P"][:, k], size, pad)[0] for k in range(3)]
    up = to_picture(skin["UV"], skin["I"], skin["N"][:, 1], size, pad)[0]
    # a texel's width on the palm, metres: from the faces that lie on it
    a, b, c = (skin["P"][skin["I"][:, k]] for k in range(3)); ua, ub, uc = (skin["UV"][skin["I"][:, k]] * np.array(size) for k in range(3))
    area = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2
    area_px = np.abs((ub[:, 0] - ua[:, 0]) * (uc[:, 1] - ua[:, 1]) - (uc[:, 0] - ua[:, 0]) * (ub[:, 1] - ua[:, 1])) / 2
    on = palm_lines((a + b + c) / 3, (skin["N"][skin["I"]][:, :, 1]).mean(1), side, 0.004) > 0.5
    texel = float(np.sqrt(np.median(area[on] / np.maximum(area_px[on], 1e-12))))
    half = max(PALM_HALF_M, PALM_TEXELS * texel)
    line = palm_lines(np.stack(at, -1), up, side, half)
    print(f"  the palm's lines: a texel {texel * 1000:.2f} mm, half width {half * 1000:.2f} mm, texels over a tenth on a line {int(((line > 0.1) & have).sum())}")
    return img * (1 - PALM_PRESS * line), img, have, dist, shade


def said(path, what, shade, n, total=None):
    q = np.percentile(shade, [1, 10, 50, 90, 99]).round(3).tolist()
    print(f"{path}: {what}: {len(shade)} places, shade at 1, 10, 50, 90, 99 in 100: {q}, picture {n} bytes" + (f", file {total} bytes" if total else ""))


def set_picture(j, views, name, data, material):
    """The grey picture `name` into the file (in the place of one of that name, when there is one) as `material`'s occlusion picture."""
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
    next(m for m in j["materials"] if m["name"] == material)["occlusionTexture"] = {"index": tex}


# ---- the cuff's button ----
# Rulings B2840 (1) and (2), B2858 (6) D ("the button's rim likewise") and B2971 (4): the button's rim told from the
# cloth with the watch brought up, where the hand's light is the two sky-and-ground lights alone. The button is a
# turned disc with a raised lip round a sunk face (build_hands.py, BTN_LINE) on a stem over the cloth; a shape alone
# does not show in that light. Its shade is read the way the skin's is, finer (the lip is a quarter of a millimetre):
#   the button: the share of the half sky over each of its points hidden by the button itself and the cloth round it;
#   the cloth round it, as far as BTN_REACH_M from its axis: the share hidden by the button alone (the cloth's own
#   dents are not read here: B2505 (4) and (6) keep them out).
# The film tier's button has no UVs and a material of its own: it takes UVs (its disc opened flat round its top's
# middle like a fan, by the length along its turned line, the underside drawn UNDER as long; its stem at one corner)
# and a picture of its own (button_shade); the film tier's cloth takes one of its own (cuff_shade), white but for the
# ring. On the rough tier the button's points all stood at the middle of the button's flat square of the one sheet:
# they are opened the same way inside that square (every picture of the sheet is one value there, so no colour moves),
# and the button's and the ring's shade go into the hand's own picture beside the skin's.
BTN_STEP_M = 0.00012
BTN_BIAS_M = 0.0003
BTN_LIMIT_M = 0.015
BTN_REACH_M = 0.020
BTN_DIRS = 160
BTN_SIZE = 128
BTN_PAD = 3
BTN_TOLD = 2.0        # the button's hidden share is told over by this (the skin's creases are, by CREASE)
UNSEEN = 0.3          # the stem and the inner closing, which no eye meets
BTN_SPAN = 0.47       # of the picture, from the top's middle to the end of the turned line
CUFF_SIZE = 1024
UNDER = 0.15          # the underside's share of its true length in the fan
DISC_SPAN = 0.78      # of the fan's radius: the disc
SKIRT_FROM = 0.84     # of the fan's radius: where the skirt under the rim begins
BUTTON = "hand_brass"
CLOTH = "hand_denim"
BUTTON_NAME = "button_shade"
CUFF_NAME = "cuff_shade"
PART_CLOTH = 1
PART_BUTTON = 3
ROUGH_FINER = 4       # the rough button and its ring are read this many times as fine each way, then brought down
ROUGH_SQUARE_PX = 26  # the fan's radius inside the button's flat square of the rough sheet (64 by 64 of 1280 by 768)
ROUGH_SHEET = (1280, 768)


def button_frame(P):
    """The button's axis (pointing off the cloth), a point on it, two axes across, and each point's height and distance from the axis."""
    c = P.mean(0)
    ax = np.linalg.svd(P - c)[2][2]
    h = (P - c) @ ax
    r = np.linalg.norm(P - c - np.outer(h, ax), axis=1)
    wide = h[r > 0.98 * r.max()].mean()
    if h.max() - wide > wide - h.min():  # the stem is the long side: the top is the other
        ax = -ax; h = -h
    e1 = np.cross(ax, [1.0, 0, 0] if abs(ax[0]) < 0.9 else [0, 1.0, 0]); e1 /= np.linalg.norm(e1)
    e2 = np.cross(ax, e1)
    return c, ax, e1, e2, h, r


def turned_lines(P, I, h, r):
    """The button's joined pieces, each as its rings in the order they are joined: [(points' mask, ring of each point, order of rings, r and h of each ring)]."""
    first, inv = weld(P)
    piece = np.arange(len(first))
    def root(a):
        while piece[a] != a: piece[a] = piece[piece[a]]; a = piece[a]
        return a
    for t in inv[I]:
        for a, b in ((t[0], t[1]), (t[1], t[2])): piece[root(a)] = root(b)
    piece = np.array([root(a) for a in range(len(first))])[inv]
    out = []
    for k in np.unique(piece):
        on = piece == k
        key = np.stack([r[on], h[on]], 1)
        # rings: points within 3 hundredths of a millimetre of each other in distance from the axis and in height
        rings = []; ring = np.zeros(on.sum(), np.int64)
        for n, q in enumerate(key):
            at = next((m for m, g in enumerate(rings) if abs(g[0] - q[0]) < 3e-5 and abs(g[1] - q[1]) < 3e-5), None)
            if at is None: rings.append(q); at = len(rings) - 1
            ring[n] = at
        rings = np.array(rings)
        ring_of = np.full(len(P), -1); ring_of[on] = ring
        link = {}
        for t in I[on[I].all(1)]:
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                if ring_of[a] != ring_of[b]: link.setdefault(ring_of[a], set()).add(ring_of[b]); link.setdefault(ring_of[b], set()).add(ring_of[a])
        ends = [a for a in range(len(rings)) if len(link.get(a, ())) == 1]
        assert len(ends) == 2 and all(len(link[a]) <= 2 for a in link), "a piece of the button is not one turned line"
        order = [max(ends, key=lambda a: rings[a, 1])]
        while len(order) < len(rings):
            order.append(next(b for b in link[order[-1]] if b not in order))
        out.append((on, ring_of, order, rings[:, 0], rings[:, 1]))
    return out


def button_fan(P, I):
    """For each point of the button: where it lies on the fan (x, y within the unit circle), or NaN for the stem; the fan's triangles; the frame."""
    c, ax, e1, e2, h, r = button_frame(P)
    th = np.arctan2((P - c) @ e2, (P - c) @ e1)
    fan = np.full((len(P), 2), np.nan)
    whose = np.full(len(P), -1)   # each point's ring, numbered over all pieces
    for n, (on, ring_of, order, rr, hh) in enumerate(turned_lines(P, I, h, r)):
        whose[on] = n * 1000 + ring_of[on]
        rr, hh = rr[order], hh[order]
        seg = np.hypot(np.diff(rr), np.diff(hh))
        if rr[0] < 1e-5 and hh[0] > h[r < 1e-5].max() - 3e-5:
            # the disc, from its top's middle: the underside drawn UNDER as long, its closing middle left off
            seg[np.max(np.where(rr > 0.98 * rr.max())[0]):] *= UNDER
            t = DISC_SPAN * np.concatenate([[0], np.cumsum(seg)]) / seg.sum()
            keep = np.array([k == 0 or rr[k] > 1e-5 for k in range(len(rr))])
        elif rr.min() > 1e-5:
            # the skirt under the disc's rim: a band round the disc's
            t = SKIRT_FROM + (1 - SKIRT_FROM) * np.concatenate([[0], np.cumsum(seg)]) / seg.sum()
            keep = np.ones(len(rr), bool)
        else:
            continue  # the stem, under the disc
        t_of = np.full(len(rr), np.nan); t_of[np.array(order)[keep]] = t[keep]
        tt = t_of[ring_of[on]]
        fan[on] = tt[:, None] * np.stack([np.cos(th[on]), np.sin(th[on])], 1)
    # the skirt's two closing lids are triangles within one ring, laid across the whole fan: they are not the fan's
    lid = (whose[I[:, 0]] == whose[I[:, 1]]) & (whose[I[:, 1]] == whose[I[:, 2]])
    tris = I[~np.isnan(fan[I][:, :, 0]).any(1) & ~lid]
    return fan, tris, (c, ax, h, r)


def button_shades(bP, bN, bI, b_uv, b_tris, b_size, cP, cN, cUV, cI, cuff_size):
    """The button's shade as a picture through its fan (with its mask), and the ring on the cloth as a picture
    through the cloth's UVs (with its mask).

    The button is read a pixel, not a point: at each pixel of the fan its place on the triangle and the
    triangle's own flat normal. Read a point with the smoothed normals the flat face took a tenth of shade it
    does not have (MEASURED: face median 0.88 with a rim 0.5 mm high 2.5 mm or more away, where the sum gives
    0.98), because a smoothed normal at the face's edge leans into the slope beside it."""
    rng = np.random.default_rng(1987)
    c, ax, e1, e2, h, r = button_frame(bP)
    tc = cP[cI].mean(1); th = (tc - c) @ ax
    tr = np.linalg.norm(tc - c - np.outer(th, ax), axis=1)
    tn = cN[cI].mean(1) @ ax
    near = (tr < BTN_REACH_M + 0.005) & (np.abs(th) < 0.012)
    b_occ = samples(bP, bI, BTN_STEP_M, rng)
    c_occ = samples(cP, cI[near], BTN_STEP_M, rng)
    flat = np.cross(bP[b_tris[:, 1]] - bP[b_tris[:, 0]], bP[b_tris[:, 2]] - bP[b_tris[:, 0]])
    flat /= np.maximum(np.linalg.norm(flat, axis=1), 1e-12)[:, None]
    flat *= np.where((flat * bN[b_tris].mean(1)).sum(1) < 0, -1.0, 1.0)[:, None]
    corner_uv = b_uv[b_tris].reshape(-1, 2); corner_p = bP[b_tris].reshape(-1, 3); corner_n = np.repeat(flat, 3, axis=0)
    corner_i = np.arange(len(corner_uv)).reshape(-1, 3)
    chans = [to_picture(corner_uv, corner_i, v, b_size, 0) for v in (*corner_p.T, *corner_n.T)]
    b_have = chans[0][1]
    pts = np.stack([chans[k][0][b_have] for k in range(3)], 1)
    nrm = np.stack([chans[k][0][b_have] for k in range(3, 6)], 1); nrm /= np.maximum(np.linalg.norm(nrm, axis=1), 1e-9)[:, None]
    hidden = visibility(pts, nrm, np.vstack([b_occ, c_occ]), dirs=BTN_DIRS, s=BTN_STEP_M, limit=BTN_LIMIT_M, bias=BTN_BIAS_M)
    b_pic = np.ones((b_size[1], b_size[0])); b_pic[b_have] = np.clip(1 - BTN_TOLD * hidden, FLOOR, 1)
    ph = (pts - c) @ ax; pr = np.linalg.norm(pts - c - np.outer(ph, ax), axis=1) / r.max()
    top = ph > h.max() - 0.0008
    said_band = lambda lo, hi: (f"{np.median(1 - hidden[top & (pr >= lo) & (pr < hi)]):.3f}" if (top & (pr >= lo) & (pr < hi)).any() else "none")
    print(f"    the button's open share as read (before BTN_TOLD), middle value: face (to 0.6 of the radius) {said_band(0, 0.6)}, slope (0.66 to 0.8) {said_band(0.66, 0.8)}, crest (0.82 to 0.92) {said_band(0.82, 0.92)}")
    # the ring: each pixel of the cloth's outer face round the button, at its own place and normal
    face = near & (tr < BTN_REACH_M) & (tn > 0.2)
    chans = [to_picture(cUV, cI[face], v, cuff_size, 0) for v in (cP[:, 0], cP[:, 1], cP[:, 2], cN[:, 0], cN[:, 1], cN[:, 2])]
    have = chans[0][1]
    pts = np.stack([chans[k][0][have] for k in range(3)], 1)
    nrm = np.stack([chans[k][0][have] for k in range(3, 6)], 1); nrm /= np.maximum(np.linalg.norm(nrm, axis=1), 1e-9)[:, None]
    ring = np.clip(1 - visibility(pts, nrm, b_occ, dirs=BTN_DIRS, s=BTN_STEP_M, limit=BTN_LIMIT_M, bias=BTN_BIAS_M), FLOOR, 1)
    ph = (pts - c) @ ax
    far = np.linalg.norm(pts - c - np.outer(ph, ax), axis=1) > BTN_REACH_M - 0.004
    print(f"    the ring's least shade in its outermost 4 mm: {ring[far].min() if far.any() else 1:.3f}; under the button's width, mean {ring[~far].mean():.3f}")
    pic = np.ones((cuff_size[1], cuff_size[0])); pic[have] = ring
    return b_pic, b_have, pic, have


def brought_down(pic, have, k):
    """A picture k times as fine each way, brought down by the mean of the places that hold something; with its mask."""
    high, wide = pic.shape[0] // k, pic.shape[1] // k
    n = have.reshape(high, k, wide, k).sum((1, 3))
    total = np.where(have, pic, 0.0).reshape(high, k, wide, k).sum((1, 3))
    return np.where(n > 0, total / np.maximum(n, 1), 1.0), n > 0


def grown(pic, have):
    """Each place of the picture that holds nothing takes the nearest place's value that does; with how far that is."""
    dist, (iy, ix) = ndimage.distance_transform_edt(~have, return_distances=True, return_indices=True)
    return pic[iy, ix], dist


SKIN_ALONE = False  # --skin: the skin's picture alone is made again; the button's, its ring's and every UV stay as the file has them


def picture_of(j, b, name):
    from PIL import Image
    at = next(i for i, im in enumerate(j["images"]) if im.get("name") == name)
    return np.asarray(Image.open(io.BytesIO(bytes(view_bytes(j, b, j["images"][at]["bufferView"])))).convert("L"))


POSED = None  # --posed <file.json>: the cloth's and the button's points as the page sets them (cuff_posed.mjs)


def as_set(path, kind, P):
    """The points of the cloth or of the button as the page sets them in the mesh, in the file's own order.

    The page draws the left cloth's lip forward over the watch and seats each button on its cloth
    (src/hands/clay-pose.ts); in the left file as built the button lies under the cloth. The shade is read from
    what is drawn. Without --posed the file's own points are used."""
    if POSED is None:
        return P
    import json as _json
    tier = "rough" if ".rough." in path else "film"
    rec = _json.load(open(POSED[tier]))
    assert rec["tier"] == tier, f"{POSED[tier]} is of the {rec['tier']} tier"
    side = "left" if "left" in path.rsplit("/", 1)[-1] else "right"
    g = rec["rest"][side][kind]
    ids = np.array(g["ids"]); to = np.array(g["set"], float).reshape(-1, 3)
    keep = ids < len(P)   # the page lays copies of its own after the file's points
    out = P.copy()
    if kind == "button":
        # the page seats the button by one move along the cloth's way out, the same for every point. It is read as
        # the middle value of the points' moves, so a button whose top has been shaped anew since the page was read
        # (fewer than half its points) goes by the same move without a new reading of the page.
        d = to[keep] - P[ids[keep]]
        move = np.median(d, axis=0)
        same = np.linalg.norm(d - move, axis=1) < 2e-6
        assert same.sum() * 2 > len(d), f"{path}: fewer than half the button's points go by one move; read the page anew"
        out[ids[keep]] = P[ids[keep]] + move
        print(f"    {side} button: one move of {np.linalg.norm(move) * 1000:.2f} mm as the page seats it; {int(same.sum())} of {len(d)} points lie where the page was read, the others are of a later shape")
        return out
    out[ids[keep]] = to[keep]
    moved = np.linalg.norm(out - P, axis=1)
    print(f"    {side} {kind}: {int(keep.sum())} points as the page sets them, {int((moved > 1e-6).sum())} moved, the farthest {moved.max() * 1000:.2f} mm")
    return out


def put_film(path, write_it=True):
    j, b = read(path)
    ms = meshes_of(j, b)
    clay = [m for m in ms if m["mat"] == SKIN][0]
    img, plain, _, _, shade = skin_picture(ms, clay, clay["name"].split("_")[0], (SIZE, SIZE), PAD)
    data = png((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8))
    views = [bytes(view_bytes(j, b, i)) for i in range(len(j["bufferViews"]))]
    if SKIN_ALONE:
        was = picture_of(j, b, NAME); null = (np.clip(plain, 0, 1) * 255 + 0.5).astype(np.uint8); new = (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)
        print(f"{path}: the skin's picture alone: the file's picture against the skin without the lines, texels that differ {int((was != null).sum())}; texels the lines change {int((new != null).sum())}")
        assert (was == null).all(), "the file's skin picture is not this script's: make the whole file again"
        set_picture(j, views, NAME, data, SKIN)
        total = write(path, j, views) if write_it else None
        said(path, "skin", shade, len(data), total)
        return
    set_picture(j, views, NAME, data, SKIN)
    said(path, "skin", shade, len(data))
    # the button and the ring on the cloth round it
    btn = [m for m in ms if m["mat"] == BUTTON][0]; cloth = [m for m in ms if m["mat"] == CLOTH][0]
    fan, tris, _ = button_fan(btn["P"], btn["I"])
    corner = np.array([1.5 / BTN_SIZE, 1.5 / BTN_SIZE])
    off = np.isnan(fan[:, 0])
    uv = np.where(np.isnan(fan), corner, 0.5 + BTN_SPAN * fan)
    b_pic, b_have, ring, have = button_shades(as_set(path, "button", btn["P"]), btn["N"], btn["I"], uv, tris, (BTN_SIZE, BTN_SIZE),
                                              as_set(path, "cloth", cloth["P"]), cloth["N"], cloth["UV"], cloth["I"], (CUFF_SIZE, CUFF_SIZE))
    bimg, _ = grown(b_pic, b_have)
    if off.any():
        bimg[:3, :3] = UNSEEN
    bdata = png((np.clip(bimg, 0, 1) * 255 + 0.5).astype(np.uint8))
    prim = next(p for m in j["meshes"] if m["name"] == btn["name"] for p in m["primitives"])
    raw = uv.astype("<f4").tobytes()
    if "TEXCOORD_0" in prim["attributes"]:
        views[j["accessors"][prim["attributes"]["TEXCOORD_0"]]["bufferView"]] = raw
    else:
        j["bufferViews"].append({"buffer": 0, "byteLength": len(raw), "target": 34962}); views.append(raw)
        j["accessors"].append({"bufferView": len(views) - 1, "componentType": 5126, "count": len(uv), "type": "VEC2"})
        prim["attributes"]["TEXCOORD_0"] = len(j["accessors"]) - 1
    set_picture(j, views, BUTTON_NAME, bdata, BUTTON)
    cdata = png((np.clip(ring, 0, 1) * 255 + 0.5).astype(np.uint8))
    set_picture(j, views, CUFF_NAME, cdata, CLOTH)
    total = write(path, j, views) if write_it else None
    said(path, "button", b_pic[b_have], len(bdata))
    said(path, "the ring on the cloth", ring[have], len(cdata), total)


def put_rough(path, write_it=True):
    """The rough tier: the shade of the hand's own skin, of its button and of the cloth round the button in a picture of its own, read through the one sheet's UVs; every other place is white."""
    j, b = read(path)
    ms = [m for m in meshes_of(j, b) if m["mat"] == ROUGH and "shadow" not in m["name"]]
    hand = ms[0]
    side = hand["name"].split("_")[0]
    tri_part = hand["PART"][hand["I"][:, 0]].round().astype(int)
    skin_tris = hand["I"][tri_part == PART_SKIN]
    used = np.unique(skin_tris)
    back = np.full(len(hand["P"]), -1); back[used] = np.arange(len(used))
    skin = {"name": "skin", "P": hand["P"][used], "N": hand["N"][used], "UV": hand["UV"][used], "I": back[skin_tris]}
    img, plain, have, dist, shade = skin_picture(ms, skin, side, ROUGH_SIZE, ROUGH_PAD)
    # the other parts' places stay white: nothing is grown into them
    _, others, _ = to_picture(hand["UV"], hand["I"][tri_part != PART_SKIN], np.ones(len(hand["P"])), ROUGH_SIZE, 0)
    pic = np.full((ROUGH_SIZE[1], ROUGH_SIZE[0]), 255, np.uint8)
    mine = (have | (dist <= ROUGH_PAD)) & ~others
    pic[mine] = (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)[mine]
    if SKIN_ALONE:
        # the skin's places alone, into the picture the file has: a place is the skin's when the file's picture holds
        # there what the skin without the lines gives (the button's and its ring's places were drawn over it)
        name = f"{side}_skin_shade"
        was = picture_of(j, b, name); null = (np.clip(plain, 0, 1) * 255 + 0.5).astype(np.uint8)
        own = mine & (was == null); changed = own & (pic != was)
        print(f"{path}: the skin's picture alone: the skin's places {int(mine.sum())}, of them the file holds the skin without the lines at {int(own.sum())}; places the lines change {int(changed.sum())}; lined places not the skin's in the file {int((mine & ~own & (pic != null)).sum())}")
        out = was.copy(); out[own] = pic[own]
        data = png(out)
        views = [bytes(view_bytes(j, b, i)) for i in range(len(j["bufferViews"]))]
        set_picture(j, views, name, data, ROUGH)
        total = write(path, j, views) if write_it else None
        said(path, "skin", shade, len(data), total)
        return
    # the button, opened inside its flat square of the sheet, and the ring on the cloth round it
    b_tris = hand["I"][tri_part == PART_BUTTON]; b_used = np.unique(b_tris)
    b_back = np.full(len(hand["P"]), -1); b_back[b_used] = np.arange(len(b_used))
    bP, bN, bI = hand["P"][b_used], hand["N"][b_used], b_back[b_tris]
    fan, tris, (c, ax, h, r) = button_fan(bP, bI)
    middle = hand["UV"][b_used][np.argmax(np.where(r < 1e-5, h, -np.inf))]
    span = ROUGH_SQUARE_PX / np.array(ROUGH_SHEET)
    b_uv = np.where(np.isnan(fan), middle + 1.15 * span * np.array([1.0, 1.0]) * 0.7071, middle + span * fan)
    cloth_tris = hand["I"][tri_part == PART_CLOTH]
    set_p = as_set(path, "cloth", as_set(path, "button", hand["P"]))
    # read ROUGH_FINER times as fine each way and brought down by the mean: at the picture's own size the groove's
    # ring is one place wide and fell between places (MEASURED from the seat: 22.4 to 25.7 by quarter, in dots)
    finer = (ROUGH_SIZE[0] * ROUGH_FINER, ROUGH_SIZE[1] * ROUGH_FINER)
    b_pic, b_have, ring, r_have = button_shades(set_p[b_used], bN, bI, b_uv, tris, finer, set_p, hand["N"], hand["UV"], cloth_tris, finer)
    b_pic, b_have = brought_down(b_pic, b_have, ROUGH_FINER)
    ring, r_have = brought_down(ring, r_have, ROUGH_FINER)
    bimg, b_dist = grown(b_pic, b_have)
    b_mine = b_have | (b_dist <= 1)
    pic[b_mine] = (np.clip(bimg, 0, 1) * 255 + 0.5).astype(np.uint8)[b_mine]
    off = np.isnan(fan[:, 0])
    if off.any():
        at = np.floor((middle + 1.15 * span * 0.7071) * np.array(ROUGH_SIZE)).astype(int)
        pic[at[1] - 1:at[1] + 2, at[0] - 1:at[0] + 2] = int(UNSEEN * 255 + 0.5)
    pic[r_have] = (np.clip(ring, 0, 1) * 255 + 0.5).astype(np.uint8)[r_have]
    data = png(pic)
    name = f"{side}_skin_shade"
    views = [bytes(view_bytes(j, b, i)) for i in range(len(j["bufferViews"]))]
    # the button's UVs, in the hand's own accessor, in place
    all_uv = hand["UV"].copy(); all_uv[b_used] = b_uv
    prim = next(p for m in j["meshes"] if m["name"] == hand["name"] for p in m["primitives"])
    a = j["accessors"][prim["attributes"]["TEXCOORD_0"]]; v = j["bufferViews"][a["bufferView"]]
    assert not v.get("byteStride") and a["componentType"] == 5126, "the rough hand's UVs are not plain floats in a view of their own"
    old = bytearray(views[a["bufferView"]]); o = a.get("byteOffset", 0)
    old[o:o + len(all_uv) * 8] = all_uv.astype("<f4").tobytes()
    views[a["bufferView"]] = bytes(old)
    set_picture(j, views, name, data, ROUGH)
    total = write(path, j, views) if write_it else None
    said(path, "skin", shade, len(data))
    said(path, "button", b_pic[b_have], len(data))
    said(path, "the ring on the cloth", ring[r_have], len(data), total)


if __name__ == "__main__":
    argv = sys.argv[1:]
    if "--posed" in argv:   # --posed <rough.json> <film.json>
        at = argv.index("--posed")
        POSED = {"rough": argv[at + 1], "film": argv[at + 2]}
        del argv[at:at + 3]
    SKIN_ALONE = "--skin" in argv
    paths = [a for a in argv if not a.startswith("--")]
    for p in paths:
        (put_rough if ".rough." in p else put_film)(p, "--read" not in sys.argv)
