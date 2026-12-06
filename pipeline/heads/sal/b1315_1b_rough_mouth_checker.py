#!/usr/bin/env python3
"""
B1315 (1)(b): Remove the red checked pattern inside Sal's rough mouth.

Root cause:
In `sal-head.rough.glb`, 1,490 mouth-cavity triangles have collapsed (zero-area)
UVs pointing at 5 single-point swatches in the bottom-right atlas strip
(u >= 0.73, v >= 0.93):
  - UV=(0.754, 0.955):  72 tris (inner mouth rim/gums, baseColor [114,41,34]), normal [128, 8, 171]
  - UV=(0.804, 0.963): 402 tris (dark-red mouth bag,  baseColor [53,13,11]),   normal [20, 148, 193]
  - UV=(0.854, 0.964): 176 tris (tongue,              baseColor [108,81,74]),  normal [128, 124, 255]
  - UV=(0.900, 0.980): 408 tris (upper teeth,         baseColor [185,179,167]),normal [128, 128, 255] (fixed in f7ff5b26)
  - UV=(0.950, 0.980): 432 tris (lower teeth,         baseColor [170,162,149]),normal [67, 164, 233]

Because the rough head mesh has no TANGENT attribute, Three.js computes the
tangent frame from screen-space UV derivatives (dFdx/dFdy in 2x2 pixel quads).
Zero UV area gives dFdx(uv)=dFdy(uv)=0, so non-neutral normal-map pixels
([20,148,193], [128,8,171], [67,164,233]) multiply a degenerate quad-alternating
tangent vector and render as a red-and-white 2x2 pixel checkerboard inside the
mouth.

Fix:
Set the entire mouth-swatch strip (u >= 0.73, v >= 0.93 -> x in [374..511],
y in [476..511] in the 512x512 normal map of `sal-head.rough.glb`) to neutral
tangent-space normal [128, 128, 255]. Verified 0 exterior face/ear vertices
land in u >= 0.73, v >= 0.93 (all 896 vertices are mouth cavity/teeth/tongue).
"""

import io
import json
import os
import struct
import numpy as np
from PIL import Image

REPO = "/home/user/workspace/VR-Poker"
ROUGH_PATH = os.path.join(REPO, "public/models/sal/sal-head.rough.glb")


def load_glb(path):
    with open(path, "rb") as f:
        data = f.read()
    magic, version, total_len = struct.unpack("<4sII", data[:12])
    assert magic == b"glTF" and version == 2
    jlen, jtype = struct.unpack("<I4s", data[12:20])
    gltf = json.loads(data[20:20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen, btype = struct.unpack("<I4s", data[boff:boff + 8])
    bin_data = bytearray(data[boff + 8:boff + 8 + blen])
    return gltf, bin_data


def save_glb(path, gltf, bin_data):
    while len(bin_data) % 4 != 0:
        bin_data.append(0)
    gltf["buffers"][0]["byteLength"] = len(bin_data)
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(bin_data)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<I4s", len(jbytes), b"JSON"))
        f.write(jbytes)
        f.write(struct.pack("<I4s", len(bin_data), b"BIN\x00"))
        f.write(bin_data)


def main():
    gltf, bin_data = load_glb(ROUGH_PATH)
    head_mi = next(
        i for i, m in enumerate(gltf["meshes"])
        if "_PART" in m["primitives"][0]["attributes"]
    )
    mat = gltf["materials"][gltf["meshes"][head_mi]["primitives"][0]["material"]]
    nm_img_idx = gltf["textures"][mat["normalTexture"]["index"]]["source"]
    im_entry = gltf["images"][nm_img_idx]
    bv = gltf["bufferViews"][im_entry["bufferView"]]
    old_off = bv.get("byteOffset", 0)
    old_len = bv["byteLength"]

    nm_img = Image.open(io.BytesIO(bin_data[old_off:old_off + old_len])).convert("RGB")
    arr = np.array(nm_img)
    H, W, _ = arr.shape
    x0 = int(0.73 * W)
    y0 = int(0.93 * H)

    before_non_neutral = int(np.any(arr[y0:, x0:] != np.array([128, 128, 255]), axis=-1).sum())
    arr[y0:, x0:] = [128, 128, 255]
    after_non_neutral = int(np.any(arr[y0:, x0:] != np.array([128, 128, 255]), axis=-1).sum())
    print(f"Normal map {W}x{H}: neutralized x=[{x0}:{W}], y=[{y0}:{H}] "
          f"(non-neutral pixels {before_non_neutral} -> {after_non_neutral})")

    out_buf = io.BytesIO()
    mime = im_entry.get("mimeType", "image/png")
    if "webp" in mime:
        Image.fromarray(arr).save(out_buf, format="WEBP", lossless=True)
    else:
        Image.fromarray(arr).save(out_buf, format="PNG", optimize=True)
    new_bytes = out_buf.getvalue()

    # Rebuild BIN buffer cleanly replacing only this bufferView's bytes
    if len(new_bytes) <= old_len:
        bin_data[old_off:old_off + len(new_bytes)] = new_bytes
        bv["byteLength"] = len(new_bytes)
    else:
        while len(bin_data) % 4 != 0:
            bin_data.append(0)
        new_off = len(bin_data)
        bin_data.extend(new_bytes)
        bv["byteOffset"] = new_off
        bv["byteLength"] = len(new_bytes)

    save_glb(ROUGH_PATH, gltf, bin_data)
    print(f"Wrote {ROUGH_PATH} ({os.path.getsize(ROUGH_PATH):,} bytes)")


if __name__ == "__main__":
    main()
