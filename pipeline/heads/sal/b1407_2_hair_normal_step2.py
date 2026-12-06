#!/usr/bin/env python3
"""B1407 (2): Set rough hair normal map (images[5], right half x >= 512) to Step 2
(sigma=0.5, scale=0.75, max_tilt_deg=45.0) from 2c1be6714's pre-softening hair normal map.
Leaves all geometry, UVs, morphs, albedo, and skin normal half untouched.
"""
import io
import json
import struct
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter


REPO = Path("/home/user/workspace/VR-Poker")
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"


def parse_glb(data: bytes):
    jlen = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    blen = struct.unpack_from("<I", data, 20 + jlen)[0]
    bin_data = bytearray(data[28 + jlen : 28 + jlen + blen])
    return gltf, bin_data


def write_glb(path: Path, gltf: dict, bin_data: bytes):
    jb = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    bd = bytearray(bin_data)
    while len(bd) % 4:
        bd.append(0)
    gltf["buffers"][0]["byteLength"] = len(bd)
    jb = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(bd)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<I4s", len(jb), b"JSON"))
        f.write(jb)
        f.write(struct.pack("<I4s", len(bd), b"BIN\x00"))
        f.write(bd)


def replace_image_buffer(g: dict, bd: bytearray, img_idx: int, new_bytes: bytes, mime: str) -> bytearray:
    bv_idx = g["images"][img_idx]["bufferView"]
    bv = g["bufferViews"][bv_idx]
    old_off = bv.get("byteOffset", 0)
    old_len = bv["byteLength"]
    old_pad = (4 - (old_len % 4)) % 4
    new_pad = (4 - (len(new_bytes) % 4)) % 4
    old_span = old_len + old_pad
    new_span = len(new_bytes) + new_pad
    delta = new_span - old_span

    out = bytearray()
    out.extend(bd[:old_off])
    out.extend(new_bytes)
    out.extend(b"\x00" * new_pad)
    out.extend(bd[old_off + old_span :])

    bv["byteLength"] = len(new_bytes)
    g["images"][img_idx]["mimeType"] = mime
    if delta != 0:
        for i, bvi in enumerate(g["bufferViews"]):
            if i != bv_idx and bvi.get("byteOffset", 0) > old_off:
                bvi["byteOffset"] += delta
    return out


def main():
    before_bytes = ROUGH_GLB.stat().st_size

    # Read pre-softening hair normal map from 2c1be6714
    raw_2c1 = subprocess.check_output(
        ["git", "-C", str(REPO), "show", "2c1be6714:public/models/sal/sal-head.rough.glb"]
    )
    g_src, bd_src = parse_glb(raw_2c1)
    bv_src = g_src["bufferViews"][g_src["images"][5]["bufferView"]]
    src_nrm = np.array(
        Image.open(io.BytesIO(bd_src[bv_src["byteOffset"] : bv_src["byteOffset"] + bv_src["byteLength"]])).convert("RGB"),
        dtype=np.float32,
    )

    # Read current rough GLB
    g, bd = parse_glb(ROUGH_GLB.read_bytes())
    bv_cur = g["bufferViews"][g["images"][5]["bufferView"]]
    old_nrm_len = bv_cur["byteLength"]
    cur_nrm = np.array(
        Image.open(io.BytesIO(bd[bv_cur["byteOffset"] : bv_cur["byteOffset"] + old_nrm_len])).convert("RGB"),
        dtype=np.uint8,
    )

    H_n, W_n, _ = src_nrm.shape
    rh = src_nrm[:, W_n // 2 :, :].copy()
    nx = (rh[:, :, 0] / 255.0) * 2.0 - 1.0
    ny = (rh[:, :, 1] / 255.0) * 2.0 - 1.0
    nz = (rh[:, :, 2] / 255.0) * 2.0 - 1.0
    nlen = np.maximum(np.sqrt(nx * nx + ny * ny + nz * nz), 1e-6)
    nx /= nlen
    ny /= nlen

    # Step 2: sigma=0.5, scale=0.75, max_tilt_deg=45.0
    nx = gaussian_filter(nx, sigma=0.5) * 0.75
    ny = gaussian_filter(ny, sigma=0.5) * 0.75
    max_sin = float(np.sin(np.radians(45.0)))
    mag = np.sqrt(nx * nx + ny * ny)
    clip_factor = np.where(mag > max_sin, max_sin / np.maximum(mag, 1e-6), 1.0)
    nx *= clip_factor
    ny *= clip_factor
    nz = np.sqrt(np.maximum(1.0 - nx * nx - ny * ny, 1e-4))

    rh_out = np.stack(
        [
            np.clip(np.round((nx * 0.5 + 0.5) * 255.0), 0, 255),
            np.clip(np.round((ny * 0.5 + 0.5) * 255.0), 0, 255),
            np.clip(np.round((nz * 0.5 + 0.5) * 255.0), 0, 255),
        ],
        axis=-1,
    ).astype(np.uint8)

    out_nrm = cur_nrm.copy()
    out_nrm[:, W_n // 2 :, :] = rh_out
    buf = io.BytesIO()
    Image.fromarray(out_nrm, "RGB").save(buf, format="PNG", optimize=True)
    new_nrm_bytes = buf.getvalue()

    bd = replace_image_buffer(g, bd, 5, new_nrm_bytes, "image/png")
    write_glb(ROUGH_GLB, g, bytes(bd))

    after_bytes = ROUGH_GLB.stat().st_size
    print(
        f"B1407 (2) Step 2 applied: {before_bytes:,} -> {after_bytes:,} B "
        f"(delta {after_bytes - before_bytes:+,} B) | "
        f"normal PNG {old_nrm_len:,} -> {len(new_nrm_bytes):,} B"
    )


if __name__ == "__main__":
    main()
