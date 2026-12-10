#!/usr/bin/env python3
"""
A TRIAL (ruling B5811 (2), Dec 10, 2026): the skin's grain in the film hands' normal picture, laid by a map of the
hand's own places and not evenly. Film tier alone. Not a part of build_hands.py: it works on the hand files that
stand, as swap_sheets.py does, and touches one picture (clay_normal) and one line of one material (hand_clay's
normalTexture) in each.

  python3 pipeline/blender/hands/grain_normal.py --into public/models/hands --sum     (the bytes alone; writes nothing)
  python3 pipeline/blender/hands/grain_normal.py --into public/models/hands           (carries it)
  python3 pipeline/blender/hands/grain_normal.py --into DIR --out DIR2 --parts        (the maps as arrays, for a read)

What stands: clay_normal is one stipple over the whole picture, tiled 1.4 times over the hand's own layout, and the
material takes 0.20 of it; its fine lean is 0.009. Nothing in it knows where on the hand it lies.

What this writes:
- The picture is laid on the hand's own layout (the same as clay_shade's: no tiling), so a place in the picture is a
  place on the hand. The normalTexture's KHR_texture_transform is taken off and its scale is set to 1; the standing
  picture's leans are carried over at 0.20 of themselves, read through the old tiling, so what stood still stands.
- The depth map, from the clay mesh itself (each texel reads the mesh's points through its triangle):
    the side: the back of the hand (the mesh's normal toward +y in the wrist's frame) against the palm (-y);
    the rise: 1 at the knuckles and on the fingers, growing toward the wrist (z from RISE_FROM to RISE_TO).
- The back's grain is a value noise of BACK_CELL_MM cells (the earlier trial's, whose reading on the page is
  MEASURED); the palm's is a band of noise near PALM_WAVE_MM. Each is a height's slope, so the picture is a normal
  picture of a surface and not a painted noise.
- Texels no triangle of the clay covers (and GUTTER texels round the islands) are flat.

Every other byte range of each file is copied as it lies and read back (swap_sheets.py's own check).
Needs numpy and Pillow.
"""
import hashlib
import io
import json
import os
import struct
import sys

import numpy as np
from PIL import Image

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from normal_picture import GREEN_SIGN  # noqa: E402
from swap_sheets import read, view_bytes, write  # noqa: E402

RES = 1024
TEXEL_MM = 0.285          # the clay's layout: MEASURED by this tool on each file (printed)
OLD_SCALE = 0.20          # what the material took of the standing picture
BACK_LEAN = 0.097         # the back's fine lean at the knuckles (the spread of the normal's x)
PALM_LEAN = 0.0275        # the palm's
RISE = 1.6                # the depth at the wrist over the depth at the knuckles
RISE_FROM, RISE_TO = -0.075, -0.025   # z in the wrist's frame, m (-z runs to the fingers; the knuckles lie at -0.090)
BACK_CELL_MM = 1.30
PALM_WAVE_MM = 2.0
PALM_BAND = 0.35
GUTTER = 6
SEED = 1987
CT = {5126: "f4", 5123: "u2", 5125: "u4", 5121: "u1"}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def accessor(j, b, i):
    a = j["accessors"][i]
    v = j["bufferViews"][a["bufferView"]]
    c = NC[a["type"]]
    dt = np.dtype("<" + CT[a["componentType"]])
    o = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    st = v.get("byteStride") or dt.itemsize * c
    raw = np.frombuffer(b, dtype=np.uint8, count=(a["count"] - 1) * st + dt.itemsize * c, offset=o)
    idx = (np.arange(a["count"])[:, None] * st + np.arange(dt.itemsize * c)[None, :]).ravel()
    out = raw[idx].view(dt).reshape(a["count"], c).astype(np.float64)
    if a.get("normalized"):
        out /= {5123: 65535.0, 5121: 255.0}[a["componentType"]]
    return out


def smooth(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def rasterise(uv, tris, values):
    """Each texel of the RES picture reads `values` (points by k) through the triangle that covers its middle."""
    k = values.shape[1]
    out = np.zeros((RES, RES, k))
    hit = np.zeros((RES, RES), bool)
    p = uv * RES - 0.5
    a, b, c = p[tris[:, 0]], p[tris[:, 1]], p[tris[:, 2]]
    x0 = np.clip(np.floor(np.minimum(np.minimum(a[:, 0], b[:, 0]), c[:, 0])).astype(int), 0, RES - 1)
    x1 = np.clip(np.ceil(np.maximum(np.maximum(a[:, 0], b[:, 0]), c[:, 0])).astype(int), 0, RES - 1)
    y0 = np.clip(np.floor(np.minimum(np.minimum(a[:, 1], b[:, 1]), c[:, 1])).astype(int), 0, RES - 1)
    y1 = np.clip(np.ceil(np.maximum(np.maximum(a[:, 1], b[:, 1]), c[:, 1])).astype(int), 0, RES - 1)
    den = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1])
    for t in np.nonzero(np.abs(den) > 1e-12)[0]:
        xs = np.arange(x0[t], x1[t] + 1)
        ys = np.arange(y0[t], y1[t] + 1)
        gx, gy = np.meshgrid(xs, ys)
        l0 = ((b[t, 1] - c[t, 1]) * (gx - c[t, 0]) + (c[t, 0] - b[t, 0]) * (gy - c[t, 1])) / den[t]
        l1 = ((c[t, 1] - a[t, 1]) * (gx - c[t, 0]) + (a[t, 0] - c[t, 0]) * (gy - c[t, 1])) / den[t]
        l2 = 1.0 - l0 - l1
        inside = (l0 >= -1e-6) & (l1 >= -1e-6) & (l2 >= -1e-6)
        if not inside.any():
            continue
        v = l0[inside][:, None] * values[tris[t, 0]] + l1[inside][:, None] * values[tris[t, 1]] + l2[inside][:, None] * values[tris[t, 2]]
        out[gy[inside], gx[inside]] = v
        hit[gy[inside], gx[inside]] = True
    return out, hit


def spread_out(values, hit, reach):
    """Texels within `reach` of a covered texel take the nearest covered texel's values (numpy alone: `reach` passes)."""
    out, have = values.copy(), hit.copy()
    for _ in range(reach):
        grown = have.copy()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            src = np.roll(np.roll(have, dy, 0), dx, 1) & ~grown
            if src.any():
                out[src] = np.roll(np.roll(out, dy, 0), dx, 1)[src]
                grown |= src
        have = grown
    return out, have


def value_noise(cells, seed):
    """build_hands.py's tileable_noise_2d without the wrap: `cells` may be any number."""
    rng = np.random.default_rng(seed)
    n = int(np.ceil(cells)) + 2
    grid = rng.random((n, n))
    u = np.arange(RES) * (cells / RES)
    uu, vv = np.meshgrid(u, u)
    i0, j0 = np.floor(uu).astype(int), np.floor(vv).astype(int)
    fu, fv = uu - i0, vv - j0
    su, sv = fu * fu * (3 - 2 * fu), fv * fv * (3 - 2 * fv)
    return (grid[j0, i0] * (1 - su) + grid[j0, i0 + 1] * su) * (1 - sv) + (grid[j0 + 1, i0] * (1 - su) + grid[j0 + 1, i0 + 1] * su) * sv


def band_noise(wave_texels, band, seed):
    rng = np.random.default_rng(seed)
    f = np.fft.fftfreq(RES)
    fx, fy = np.meshgrid(f, f)
    r = np.hypot(fx, fy)
    amp = np.exp(-0.5 * (np.log(np.maximum(r, 1e-9) * wave_texels) / band) ** 2)
    amp[0, 0] = 0
    return np.fft.ifft2(np.fft.fft2(rng.standard_normal((RES, RES))) * amp).real


def slopes(height):
    """normal_picture.py's own: the lean of x and of y a height gives, each brought to a spread of 1."""
    sx = -(np.roll(height, -1, 1) - np.roll(height, 1, 1)) * 0.5
    sy = GREEN_SIGN * (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * 0.5
    s = np.sqrt(0.5 * (sx.var() + sy.var()))
    return sx / s, sy / s


def standing_leans(png, transform):
    """The standing picture's leans (x over z, y over z), read on the hand's own layout through the old tiling."""
    a = np.asarray(Image.open(io.BytesIO(png)).convert("RGB")).astype(np.float64) / 255.0 * 2.0 - 1.0
    z = np.maximum(a[..., 2], 1e-3)
    lx, ly = a[..., 0] / z, a[..., 1] / z
    h, w = lx.shape
    sc = (transform or {}).get("scale", [1, 1])
    of = (transform or {}).get("offset", [0, 0])
    u = (np.arange(RES) + 0.5) / RES
    uu, vv = np.meshgrid(u, u)
    x = (uu * sc[0] + of[0]) * w - 0.5
    y = (vv * sc[1] + of[1]) * h - 0.5
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - x0, y - y0

    def at(p):
        return ((p[y0 % h, x0 % w] * (1 - fx) + p[y0 % h, (x0 + 1) % w] * fx) * (1 - fy)
                + (p[(y0 + 1) % h, x0 % w] * (1 - fx) + p[(y0 + 1) % h, (x0 + 1) % w] * fx) * fy)
    return at(lx), at(ly)


def parts_of(j, b):
    """The clay's mesh, its material, its picture, and the hand's places on the picture."""
    mat_i = next(i for i, m in enumerate(j["materials"]) if m["name"] == "hand_clay")
    prim = next(p for m in j["meshes"] for p in m["primitives"] if p.get("material") == mat_i)
    at = prim["attributes"]
    pos, nor, uv = accessor(j, b, at["POSITION"]), accessor(j, b, at["NORMAL"]), accessor(j, b, at["TEXCOORD_0"])
    tris = accessor(j, b, prim["indices"]).astype(int).reshape(-1, 3)
    e1, e2 = pos[tris[:, 1]] - pos[tris[:, 0]], pos[tris[:, 2]] - pos[tris[:, 0]]
    area3 = 0.5 * np.linalg.norm(np.cross(e1, e2), axis=1)
    d1, d2 = uv[tris[:, 1]] - uv[tris[:, 0]], uv[tris[:, 2]] - uv[tris[:, 0]]
    area2 = 0.5 * np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0])
    ok = area2 > 1e-12
    texel = np.sqrt(area3[ok] / area2[ok]) / RES * 1000.0
    vals, hit = rasterise(uv, tris, np.stack([nor[:, 1], pos[:, 2]], axis=1))
    return mat_i, vals, hit, texel


def picture_of(j, b):
    mat_i, vals, hit, texel = parts_of(j, b)
    mat = j["materials"][mat_i]
    info = mat["normalTexture"]
    image = j["images"][j["textures"][info["index"]]["source"]]
    if image["name"] != "clay_normal":
        raise SystemExit(f"hand_clay's normal picture is {image['name']}, not clay_normal")
    transform = (info.get("extensions") or {}).get("KHR_texture_transform")
    if transform is None or abs(info.get("scale", 1.0) - OLD_SCALE) > 1e-6:
        raise SystemExit("hand_clay's normalTexture is not what stood (tiled, scale 0.20): this file was carried already")
    old_x, old_y = standing_leans(view_bytes(j, b, image["bufferView"]), transform)
    vals, near = spread_out(vals, hit, GUTTER)
    side = smooth((vals[..., 0] + 0.3) / 0.6)                      # 0 on the palm, 1 on the back
    rise = 1.0 + (RISE - 1.0) * smooth((vals[..., 1] - RISE_FROM) / (RISE_TO - RISE_FROM))
    bx, by = slopes(value_noise(RES * TEXEL_MM / BACK_CELL_MM, SEED + 71))
    px, py = slopes(band_noise(PALM_WAVE_MM / TEXEL_MM, PALM_BAND, SEED + 72))
    wb, wp = np.sqrt(side) * BACK_LEAN * rise, np.sqrt(1.0 - side) * PALM_LEAN * rise
    lx = np.where(near, OLD_SCALE * old_x + wb * bx + wp * px, 0.0)
    ly = np.where(near, OLD_SCALE * old_y + wb * by + wp * py, 0.0)
    inv = 1.0 / np.sqrt(lx * lx + ly * ly + 1.0)
    rgb = np.clip(np.round((np.stack([lx * inv, ly * inv, inv], axis=-1) * 0.5 + 0.5) * 255.0), 0, 255).astype(np.uint8)
    out = io.BytesIO()
    Image.fromarray(rgb, "RGB").save(out, format="PNG", optimize=True)
    depth = np.where(near, np.sqrt(wb * wb + wp * wp), 0.0)
    return mat_i, image, out.getvalue(), rgb, {"side": side, "rise": rise, "hit": hit, "near": near, "depth": depth, "texel": texel, "z": vals[..., 1]}


def squares(rgb, hit):
    """The picture's fine lean by squares of 64 texels that lie wholly on the skin: least, middle, largest."""
    x = rgb[..., 0].astype(np.float64) / 255.0 * 2.0 - 1.0
    s = [x[r:r + 64, c:c + 64].std() for r in range(0, RES, 64) for c in range(0, RES, 64) if hit[r:r + 64, c:c + 64].all()]
    return (min(s), float(np.median(s)), max(s), len(s)) if s else (0.0, 0.0, 0.0, 0)


def main():
    a = sys.argv[1:]
    opt = {"sum": "--sum" in a, "parts": "--parts" in a}
    for k, v in zip(a, a[1:]):
        if k in ("--into", "--out"):
            opt[k.lstrip("-")] = v
    for side in ("left", "right"):
        file = f"{side}-hand.film.glb"
        path = os.path.join(opt["into"], file)
        j, b = read(path)
        views = [view_bytes(j, b, i) for i in range(len(j["bufferViews"]))]
        before = [hashlib.sha256(v).hexdigest() for v in views]
        mat_i, image, png, rgb, maps = picture_of(j, b)
        was = len(views[image["bufferView"]])
        was_bytes = os.path.getsize(path)
        least, mid, most, n = squares(rgb, maps["hit"])
        t = maps["texel"]
        print(f"{file}: the clay's layout {np.percentile(t, 10):.3f}, {np.median(t):.3f}, {np.percentile(t, 90):.3f} mm a texel (a 10th under, the middle, a 10th over); "
              f"texels a triangle covers {maps['hit'].mean():.3f}, with the gutter {maps['near'].mean():.3f}; the depth laid {maps['depth'][maps['hit']].min():.4f} to {maps['depth'][maps['hit']].max():.4f}; "
              f"the picture's fine lean by {n} squares of 64 texels on the skin: least {least:.4f}, middle {mid:.4f}, largest {most:.4f}, largest over least {most / max(least, 1e-9):.2f}")
        print(f"{file}: clay_normal {was} to {len(png)} bytes (sha256 {hashlib.sha256(png).hexdigest()[:12]}); the file {was_bytes} to about {was_bytes - was + len(png)} bytes")
        if opt["parts"]:
            np.savez_compressed(os.path.join(opt["out"], f"{side}_parts.npz"), rgb=rgb, **{k: v for k, v in maps.items() if k != "texel"})
            continue
        if opt["sum"]:
            continue
        views[image["bufferView"]] = png
        info = j["materials"][mat_i]["normalTexture"]
        info["scale"] = 1.0
        del info["extensions"]["KHR_texture_transform"]
        if not info["extensions"]:
            del info["extensions"]
        total = write(path, j, views)
        j2, b2 = read(path)
        after = [hashlib.sha256(view_bytes(j2, b2, i)).hexdigest() for i in range(len(j2["bufferViews"]))]
        changed = [i for i in range(len(before)) if before[i] != after[i]]
        if changed != [image["bufferView"]]:
            raise SystemExit(f"{file}: a byte range that is not clay_normal's changed: {changed}")
        manifest = os.path.join(opt["into"], "build.film.json")
        if os.path.exists(manifest):
            m = json.load(open(manifest))
            for hand in m["hands"]:
                if os.path.basename(hand["file"]) == file:
                    hand["bytes"] = total
                    hand["kb"] = round(total / 1024.0, 1)
            with open(manifest, "w") as f:
                json.dump(m, f, indent=2)
                f.write("\n")
        print(f"{file}: written, {total} bytes; {len(before) - 1} of {len(before)} byte ranges as they lay; hand_clay's normalTexture: scale 1, no tiling")


if __name__ == "__main__":
    main()
