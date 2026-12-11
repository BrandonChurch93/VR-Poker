#!/usr/bin/env python3
"""B6169 / B6171: Patch ONLY clay_head baseColorTexture (images[2], sal_mended_albedo_rough, 1024x1024 PNG)
in public/assets/men/sal-head.rough.glb to resolve:
  - B2474 (3)(a): clear dark lash-line bleed texels (lum < 120) inside the two outer upper-lid boxes
    (R: u=56..69, v=138..142; L: u=120..133, v=138..142) by interpolating local upper-lid skin.
  - B2474 (3)(b): paint the missing R upper-lid meeting rim lash-line crease at u=69..74, v=144
    (|x| = 34.2..46.9 mm, strictly inside |x| < 52 mm) to rgb=(124, 78, 71) (lum=87.3), matching rough L.

All geometry, morph targets, normals, UVs, indices, protected vertices, _PART 0..5, eyeballs, and all
other images stay byte-for-byte identical to 0743e0b4e.
"""
import hashlib
import io
import json
import pathlib
import struct
import sys

import numpy as np
from PIL import Image

GLB_PATH = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/assets/men/sal-head.rough.glb")
RIM_R_RGB = np.array([124, 78, 71], dtype=np.uint8)


def lum_of(rgb: np.ndarray) -> np.ndarray:
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]


def patch_glb(path: pathlib.Path) -> None:
    orig_bytes = path.read_bytes()
    orig_sha = hashlib.sha256(orig_bytes).hexdigest()
    orig_size = len(orig_bytes)

    jlen, jtype = struct.unpack_from("<II", orig_bytes, 12)
    assert jtype == 0x4E4F534A, "expected JSON chunk"
    json_raw = orig_bytes[20 : 20 + jlen]
    g = json.loads(json_raw.decode("utf-8"))

    boff = 20 + jlen
    blen, btype = struct.unpack_from("<II", orig_bytes, boff)
    assert btype == 0x004E4942, "expected BIN chunk"
    bin_bytes = bytearray(orig_bytes[boff + 8 : boff + 8 + blen])

    # Locate clay_head baseColorTexture image
    img_idx = None
    for mat in g["materials"]:
        if "clay_head" in mat.get("name", ""):
            tex_idx = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
            img_idx = g["textures"][tex_idx]["source"]
            break
    assert img_idx is not None, "clay_head baseColorTexture not found"

    bv_idx = g["images"][img_idx]["bufferView"]
    bv = g["bufferViews"][bv_idx]
    img_off = bv.get("byteOffset", 0)
    orig_img_len = bv["byteLength"]

    orig_png = bytes(bin_bytes[img_off : img_off + orig_img_len])
    arr = np.array(Image.open(io.BytesIO(orig_png)).convert("RGB"))
    assert arr.shape == (1024, 1024, 3), f"unexpected texture shape {arr.shape}"

    lum = lum_of(arr.astype(np.float64))
    arr_new = arr.copy()
    cleared = 0

    # 1. Clear dark lash-line bleed (lum < 120) inside outer upper-lid boxes (v=138..142)
    for side, u0, u1 in (("R", 56, 70), ("L", 120, 134)):
        for u in range(u0, u1):
            # Find clean skin reference above (v=137) and below (v=143 if clean else v=137)
            top_rgb = arr[137, u].astype(np.float64)
            bot_rgb = arr[143, u].astype(np.float64) if lum[143, u] >= 120.0 else top_rgb
            for v in range(138, 143):
                if lum[v, u] < 120.0:
                    t = (v - 137) / 6.0
                    arr_new[v, u] = np.round((1.0 - t) * top_rgb + t * bot_rgb).astype(np.uint8)
                    cleared += 1

    # 2. Paint missing R upper-lid meeting rim lash-line crease (u=69..74, v=144)
    painted = 0
    for u in range(69, 75):
        arr_new[144, u] = RIM_R_RGB
        painted += 1

    # Re-encode PNG (optimize=True) and verify it fits inside the existing bufferView slot
    buf = io.BytesIO()
    Image.fromarray(arr_new).save(buf, format="PNG", optimize=True)
    new_png = buf.getvalue()
    assert len(new_png) <= orig_img_len, (
        f"new PNG ({len(new_png)} B) exceeds original slot ({orig_img_len} B)"
    )

    # Write new PNG in-place inside existing bufferView slot (zero-pad remainder)
    bin_bytes[img_off : img_off + len(new_png)] = new_png
    if len(new_png) < orig_img_len:
        bin_bytes[img_off + len(new_png) : img_off + orig_img_len] = b"\x00" * (
            orig_img_len - len(new_png)
        )

    # Update bufferView byteLength in JSON chunk, preserving exact JSON chunk length if possible
    g["bufferViews"][bv_idx]["byteLength"] = len(new_png)
    new_json = json.dumps(g, separators=(",", ":")).encode("utf-8")
    pad_json = (4 - (len(new_json) % 4)) % 4
    new_json_padded = new_json + (b" " * pad_json)
    new_jlen = len(new_json_padded)

    new_total = 12 + 8 + new_jlen + 8 + len(bin_bytes)
    assert new_total <= orig_size, f"GLB grew: {new_total} > {orig_size}"

    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, new_total)
    out += struct.pack("<II", new_jlen, 0x4E4F534A)
    out += new_json_padded
    out += struct.pack("<II", len(bin_bytes), 0x004E4942)
    out += bin_bytes

    # Verify every BIN byte outside images[2] slot is byte-for-byte identical
    orig_bin = orig_bytes[boff + 8 : boff + 8 + blen]
    assert bin_bytes[:img_off] == orig_bin[:img_off], "BIN bytes before image slot changed"
    assert bin_bytes[img_off + orig_img_len :] == orig_bin[img_off + orig_img_len :], (
        "BIN bytes after image slot changed"
    )

    path.write_bytes(bytes(out))
    new_sha = hashlib.sha256(out).hexdigest()
    print(
        f"Patched {path}: cleared={cleared} dot texels, painted={painted} rimR texels | "
        f"PNG {orig_img_len} -> {len(new_png)} B ({len(new_png) - orig_img_len:+d} B) | "
        f"GLB {orig_size} -> {len(out)} B ({len(out) - orig_size:+d} B) | "
        f"sha256 {orig_sha[:16]} -> {new_sha[:16]}"
    )


if __name__ == "__main__":
    patch_glb(GLB_PATH)
