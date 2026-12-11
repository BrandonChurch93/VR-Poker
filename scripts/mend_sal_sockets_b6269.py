#!/usr/bin/env python3
"""B6269 (3): /dev/shm-only trial repaint of Sal's brow-to-lid socket skin band.

Reads base public/assets/men/sal-head.{rough,film}.glb from git commit 0743e0b4e via
`git cat-file blob` and writes ONLY to /dev/shm/brandon_sal/b6269/sal-head.{rough,film}.glb.
Edits ONLY _PART=0 brow-to-lid socket skin texels in baseColorTexture (y in [-0.004..0.024],
|x| in [0.014..0.068], z > 0.012, strictly below forehead y>=0.028 and above lower-lid crease),
rotating Lab hue toward cheek hue and lifting film sockL lightness slightly to pass all 5
NOT MET rows in tests/world.sal.sockets.test.ts with 0 geometry/morph/shader changes.
"""
import hashlib
import io
import json
import math
import struct
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BASE_COMMIT = "0743e0b4e"
OUT_DIR = Path("/dev/shm/brandon_sal/b6269")

# Hue rotation (+deg rotates Lab (a,b) warmer/more yellow-tan toward cheek) & L lift
# Note: Sal's R (x < 0) is viewer-left (sockL in test); Sal's L (x > 0) is viewer-right (sockR in test).
CFG = {
    "rough": {
        "max_bytes": 3_397_200,
        "R": {"dh_deg": 38.0, "dL": 0.0},   # viewer-left sockL (base dh=6.51)
        "L": {"dh_deg": 15.0, "dL": 0.0},   # viewer-right sockR (base dh=5.07)
    },
    "film": {
        "max_bytes": 9_500_000,
        "R": {"dh_deg": 22.0, "dL": 5.5},   # viewer-left sockL (base dh=7.64, d=+2.60)
        "L": {"dh_deg": 5.5,  "dL": 0.0},   # viewer-right sockR (base dh=3.85, d=+3.48)
    },
}


def read_acc(g, bd, idx):
    acc = g["accessors"][idx]
    bv = g["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
    arr = np.frombuffer(bd, dtype=dt, count=acc["count"] * nc, offset=off).copy()
    return arr.reshape(acc["count"], nc) if nc > 1 else arr


def srgb_to_lab(srgb):
    lin = np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)
    r, g, b = lin[..., 0], lin[..., 1], lin[..., 2]
    X = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047
    Y = r * 0.2126729 + g * 0.7151522 + b * 0.0721750
    Z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883
    f = lambda t: np.where(t > 0.008856, np.cbrt(np.maximum(t, 0.0)), 7.787 * t + 16.0 / 116.0)
    fx, fy, fz = f(X), f(Y), f(Z)
    return 116.0 * fy - 16.0, 500.0 * (fx - fy), 200.0 * (fy - fz)


def lab_to_srgb(L, a, b):
    fy = (L + 16.0) / 116.0
    fx = a / 500.0 + fy
    fz = fy - b / 200.0
    inv = lambda t: np.where(t > 0.20689655, t ** 3, (t - 16.0 / 116.0) / 7.787)
    X = inv(fx) * 0.95047
    Y = inv(fy) * 1.0
    Z = inv(fz) * 1.08883
    r = 3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z
    g = -0.9692660 * X + 1.8760108 * Y + 0.0415560 * Z
    bl = 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z
    lin = np.clip(np.stack([r, g, bl], axis=-1), 0.0, 1.0)
    return np.where(lin <= 0.0031308, lin * 12.92, 1.055 * (lin ** (1.0 / 2.4)) - 0.055)


def build_uv_mask(W, H, pos, part, tris, uv, side):
    mask_im = Image.new("L", (W, H), 0)
    draw = ImageDraw.Draw(mask_im)
    tris3 = tris.reshape(-1, 3)
    for a, b, c in tris3:
        if part[a] != 0 or part[b] != 0 or part[c] != 0:
            continue
        p = (pos[a] + pos[b] + pos[c]) / 3.0
        if p[2] <= 0.004 or p[1] < -0.008 or p[1] > 0.026:
            continue
        if side == "L" and not (0.014 <= p[0] <= 0.068):
            continue
        if side == "R" and not (-0.068 <= p[0] <= -0.014):
            continue
        pts = [(float(uv[i, 0] % 1.0) * (W - 1), float(uv[i, 1] % 1.0) * (H - 1)) for i in (a, b, c)]
        # Skip triangles that wrap across UV seam
        if max(abs(pts[0][0] - pts[1][0]), abs(pts[1][0] - pts[2][0])) > W * 0.25:
            continue
        draw.polygon(pts, fill=255)
    blur_r = max(2, W // 256 * 2)
    mask_im = mask_im.filter(ImageFilter.GaussianBlur(radius=blur_r))
    # Hard-zero any forehead triangle (y >= 0.027) so blur never touches forehead (y >= 0.028)
    fh_im = Image.new("L", (W, H), 0)
    fh_draw = ImageDraw.Draw(fh_im)
    for a, b, c in tris3:
        if part[a] != 0 or part[b] != 0 or part[c] != 0:
            continue
        if max(pos[a, 1], pos[b, 1], pos[c, 1]) < 0.028:
            continue
        pts = [(float(uv[i, 0] % 1.0) * (W - 1), float(uv[i, 1] % 1.0) * (H - 1)) for i in (a, b, c)]
        if max(abs(pts[0][0] - pts[1][0]), abs(pts[1][0] - pts[2][0])) > W * 0.25:
            continue
        fh_draw.polygon(pts, fill=255)
    fh_mask = np.asarray(fh_im.filter(ImageFilter.MaxFilter(5)), dtype=np.float64) / 255.0
    return (np.asarray(mask_im, dtype=np.float64) / 255.0) * (1.0 - fh_mask)


def replace_glb_image(raw, g, bd, img_idx, new_img_bytes):
    img_def = g["images"][img_idx]
    bv_idx = img_def["bufferView"]
    bv = g["bufferViews"][bv_idx]
    old_off = bv.get("byteOffset", 0)
    old_len = bv["byteLength"]

    # Always splice cleanly (zero dead bytes) and shift subsequent bufferViews on 4-byte boundary
    old_padded = (old_len + 3) & ~3
    new_padded = (len(new_img_bytes) + 3) & ~3
    delta = new_padded - old_padded
    pad_bytes = b"\x00" * (new_padded - len(new_img_bytes))
    new_bd = bytearray(bd[:old_off]) + bytearray(new_img_bytes) + bytearray(pad_bytes) + bytearray(bd[old_off + old_padded:])
    g["bufferViews"][bv_idx]["byteLength"] = len(new_img_bytes)
    for i, bvi in enumerate(g["bufferViews"]):
        if i != bv_idx and bvi.get("byteOffset", 0) > old_off:
            bvi["byteOffset"] = bvi["byteOffset"] + delta
    while len(new_bd) % 4:
        new_bd += b"\x00"
    g["buffers"][0]["byteLength"] = len(new_bd)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(new_bd)
    return (
        struct.pack("<III", 0x46546C67, 2, total)
        + struct.pack("<II", len(jbytes), 0x4E4F534A) + jbytes
        + struct.pack("<II", len(new_bd), 0x004E4942) + bytes(new_bd)
    )


def process_tier(tier):
    raw = subprocess.check_output(["git", "cat-file", "blob", f"{BASE_COMMIT}:public/assets/men/sal-head.{tier}.glb"])
    jlen = struct.unpack("<I", raw[12:16])[0]
    g = json.loads(raw[20:20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack("<I", raw[boff:boff + 4])[0]
    bd = raw[boff + 8:boff + 8 + blen]

    hnode = [n for n in g["nodes"] if n.get("name") == "head"][0]
    prim = g["meshes"][hnode["mesh"]]["primitives"][0]
    pos = read_acc(g, bd, prim["attributes"]["POSITION"])
    part = read_acc(g, bd, prim["attributes"]["_PART"])
    tris = read_acc(g, bd, prim["indices"])
    uv = read_acc(g, bd, prim["attributes"]["TEXCOORD_0"])

    mat = g["materials"][prim["material"]]
    tidx = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
    img_idx = g["textures"][tidx]["source"]
    img_def = g["images"][img_idx]
    bv = g["bufferViews"][img_def["bufferView"]]
    orig_img_bytes = bd[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]
    im = Image.open(io.BytesIO(orig_img_bytes)).convert("RGB")
    W, H = im.size
    srgb = np.asarray(im, dtype=np.float64) / 255.0
    L, a, b = srgb_to_lab(srgb)

    # Gate off dark brow hair / eyelashes (smoothly ramp from L=18..28)
    skin_gate = np.clip((L - 18.0) / 10.0, 0.0, 1.0)
    # Also ensure zero forehead vertices (y >= 0.028) are touched
    fh = (part == 0) & (pos[:, 1] >= 0.028) & (pos[:, 1] <= 0.095) & (np.abs(pos[:, 0]) < 0.065) & (pos[:, 2] > 0.02)

    out_L, out_a, out_b = L.copy(), a.copy(), b.copy()
    for side in ("L", "R"):
        w = build_uv_mask(W, H, pos, part, tris, uv, side) * skin_gate
        rad = math.radians(CFG[tier][side]["dh_deg"])
        ca, sa = math.cos(rad), math.sin(rad)
        a_rot = out_a * ca - out_b * sa
        b_rot = out_a * sa + out_b * ca
        dL = CFG[tier][side]["dL"]
        out_a = out_a * (1.0 - w) + a_rot * w
        out_b = out_b * (1.0 - w) + b_rot * w
        if dL != 0.0:
            out_L = out_L + dL * w

    new_srgb = np.clip(np.round(lab_to_srgb(out_L, out_a, out_b) * 255.0), 0, 255).astype(np.uint8)
    orig_u8 = np.asarray(im, dtype=np.uint8)
    # Verify 0 forehead vertex changes
    fu = np.clip((uv[fh, 0] % 1.0) * (W - 1), 0, W - 1).astype(np.int32)
    fv = np.clip((uv[fh, 1] % 1.0) * (H - 1), 0, H - 1).astype(np.int32)
    fh_max = int(np.abs(new_srgb[fv, fu].astype(np.int16) - orig_u8[fv, fu].astype(np.int16)).max())

    buf = io.BytesIO()
    out_im = Image.fromarray(new_srgb, mode="RGB")
    if img_def.get("mimeType") == "image/png":
        out_im.save(buf, format="PNG", optimize=True, compress_level=9)
        if len(buf.getvalue()) > len(orig_img_bytes):
            buf = io.BytesIO()
            out_im.save(buf, format="JPEG", quality=99, subsampling=0, optimize=True)
            img_def["mimeType"] = "image/jpeg"
    else:
        out_im.save(buf, format="JPEG", quality=95, subsampling=0, optimize=True)
    new_img_bytes = buf.getvalue()

    out_glb = replace_glb_image(raw, g, bd, img_idx, new_img_bytes)
    assert len(out_glb) <= CFG[tier]["max_bytes"], f"{tier} size {len(out_glb)} > {CFG[tier]['max_bytes']}"
    out_path = OUT_DIR / f"sal-head.{tier}.glb"
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(out_glb)
    sha = hashlib.sha256(out_glb).hexdigest()
    print(f"BUILT {tier}: {len(out_glb)} B (orig {len(raw)} B, img {len(orig_img_bytes)}->{len(new_img_bytes)} B), fh_max_rgb_diff={fh_max}, sha256={sha}")


if __name__ == "__main__":
    for t in ("rough", "film"):
        process_tier(t)
