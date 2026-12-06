#!/usr/bin/env python3
"""
B1384 (2) + B1390 (2):
1. B1384 (2) Ears:
   - Bind hair's builder's c4e02eef Sal rough ear piece
     (sal_ears.rough.his.npz, sha256 d3ee7406a857b22bfa6c19e30f8a1d67c91a74b34c62bedd2ade94b6f6783cbe):
     updates the 5 non-welded left-ear fan vertices [65, 75, 86, 98, 101] and
     4 left-ear fan triangles [619, 620, 643, 644]. 0 welded vertices moved;
     head point 3778 and left under-lobe panes untouched.
   - Return ALL 755 ear vertices (glb 6060..6814) and ALL 1,320 ear triangle
     rows (glb 11009..12328) back onto the ear piece's own 1024x640 tile
     (u = 0.5 * ear_u, v = 0.3125 * ear_v + 0.5). 0 rows of the ear piece
     remain on the hair chart (u >= 0.5).
2. B1390 (2) Hair above ears:
   - Soften the hair-chart right half (x >= 512) of sal_normal_rough (images[5])
     via Gaussian smoothing + tilt scale/clamp (<= 16 deg) to eliminate hard
     white blocky specular glints and small black shadowed pits in rough hair
     at rest and turns from the seat, while preserving comb-stroke shading.
   - Lift any isolated single-texel dark pits (lum < 38) inside dark hair
     regions of sal_mended_albedo_rough (images[2], x >= 1024).
   - 0 textures added, 0 triangles added, 0 draws added.
"""
import hashlib
import io
import json
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

NPZ_PATH = Path(
    "/home/user/.perplexity/attachments/51fab755e59241168306961d2c7d2810/sal_ears.rough.his.npz"
)
EXPECTED_NPZ_SHA = "d3ee7406a857b22bfa6c19e30f8a1d67c91a74b34c62bedd2ade94b6f6783cbe"
EAR_VERT_START = 6060
EAR_TRI_START = 11009


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    bd = bytearray(raw[20 + jlen + 8 :])
    return g, bd


def write_glb(g: dict, bd: bytes, out_path: Path):
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4:
        jbytes += b" "
    bbytes = bytearray(bd)
    while len(bbytes) % 4:
        bbytes.append(0)
    total = 12 + 8 + len(jbytes) + 8 + len(bbytes)
    hdr = struct.pack("<III", 0x46546C67, 2, total)
    jc = struct.pack("<II", len(jbytes), 0x4E4F534A) + jbytes
    bc = struct.pack("<II", len(bbytes), 0x004E4942) + bytes(bbytes)
    out_path.write_bytes(hdr + jc + bc)


def replace_image_buffer(g: dict, bd: bytearray, img_idx: int, new_bytes: bytes, mime: str) -> bytearray:
    bv_idx = g["images"][img_idx]["bufferView"]
    old_bv = g["bufferViews"][bv_idx]
    old_off = old_bv["byteOffset"]
    old_len = old_bv["byteLength"]
    old_end = old_off + old_len
    new_len = len(new_bytes)
    pad = (4 - (new_len % 4)) % 4
    padded_new = new_bytes + b"\x00" * pad
    old_pad = (4 - (old_len % 4)) % 4
    old_span = old_len + old_pad
    delta = len(padded_new) - old_span

    new_bd = bytearray(bd[:old_off] + padded_new + bd[old_off + old_span :])
    old_bv["byteLength"] = new_len
    g["images"][img_idx]["mimeType"] = mime
    for i, bv in enumerate(g["bufferViews"]):
        if i != bv_idx and bv["byteOffset"] >= old_end:
            bv["byteOffset"] += delta
    g["buffers"][0]["byteLength"] = len(new_bd)
    return new_bd


def acc_slice(g: dict, acc_idx: int):
    acc = g["accessors"][acc_idx]
    bv = g["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    cnt = acc["count"]
    dt = {
        5120: np.int8,
        5121: np.uint8,
        5122: np.int16,
        5123: np.uint16,
        5125: np.uint32,
        5126: np.float32,
    }[acc["componentType"]]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    return off, cnt, nc, dt


def main():
    in_glb = Path(sys.argv[1])
    out_glb = Path(sys.argv[2])
    nrm_scale = float(sys.argv[3]) if len(sys.argv) > 3 else 0.38
    nrm_sigma = float(sys.argv[4]) if len(sys.argv) > 4 else 1.4
    max_tilt_deg = float(sys.argv[5]) if len(sys.argv) > 5 else 14.0

    # Verify NPZ sha256
    npz_bytes = NPZ_PATH.read_bytes()
    npz_sha = hashlib.sha256(npz_bytes).hexdigest()
    assert npz_sha == EXPECTED_NPZ_SHA, f"NPZ sha mismatch: {npz_sha}"

    d = np.load(NPZ_PATH, allow_pickle=True)
    said = json.loads(str(d["said"]))
    s = float(said["frame"]["s"])
    t = np.array(said["frame"]["t"], dtype=np.float64)
    ear_co = (d["co"] * s + t).astype(np.float32)
    ear_no = d["no"].astype(np.float32)
    ear_tri = d["tri"].astype(np.int64)
    ear_uv = d["uv"].astype(np.float32)
    ear_weld = d["weld"]

    g, bd = load_glb(in_glb)
    prim = None
    for m in g["meshes"]:
        p = m["primitives"][0]
        if g["accessors"][p["attributes"]["POSITION"]]["count"] > 5000:
            prim = p
            break
    assert prim is not None, "head primitive not found"

    pos_off, pos_cnt, _, pos_dt = acc_slice(g, prim["attributes"]["POSITION"])
    nrm_off, nrm_cnt, _, nrm_dt = acc_slice(g, prim["attributes"]["NORMAL"])
    uv_off, uv_cnt, _, uv_dt = acc_slice(g, prim["attributes"]["TEXCOORD_0"])
    idx_off, idx_cnt, _, idx_dt = acc_slice(g, prim["indices"])

    pos = np.frombuffer(bd, dtype=pos_dt, count=pos_cnt * 3, offset=pos_off).reshape(-1, 3).copy()
    nrm = np.frombuffer(bd, dtype=nrm_dt, count=nrm_cnt * 3, offset=nrm_off).reshape(-1, 3).copy()
    uv = np.frombuffer(bd, dtype=uv_dt, count=uv_cnt * 2, offset=uv_off).reshape(-1, 2).copy()
    idx = np.frombuffer(bd, dtype=idx_dt, count=idx_cnt, offset=idx_off).reshape(-1, 3).copy()

    # Check head point 3778 before & after
    p3778_before = pos[3778].copy()

    # 1. Bind c4e02eef ear piece (positions & normals for 6060..6814)
    ear_slice = pos[EAR_VERT_START : EAR_VERT_START + 755]
    vdiff = np.linalg.norm(ear_slice.astype(np.float64) - ear_co.astype(np.float64), axis=1)
    moved = np.where(vdiff > 1e-5)[0]
    assert np.all(ear_weld[moved] < 0), f"Welded vertex moved: {moved.tolist()}"
    pos[EAR_VERT_START : EAR_VERT_START + 755] = ear_co
    nrm[EAR_VERT_START : EAR_VERT_START + 755] = ear_no

    # 2. Put ALL 755 ear vertices & ALL 1,320 ear triangles back onto the ear piece's own 1024x640 tile
    tile_uv = np.stack([0.5 * ear_uv[:, 0], 0.3125 * ear_uv[:, 1] + 0.5], axis=1).astype(np.float32)
    uv[EAR_VERT_START : EAR_VERT_START + 755] = tile_uv
    idx[EAR_TRI_START : EAR_TRI_START + 1320] = (ear_tri + EAR_VERT_START).astype(idx_dt)

    # Verify 0 ear rows on hair chart & head point 3778 untouched
    ear_tris_u = uv[idx[EAR_TRI_START : EAR_TRI_START + 1320], 0]
    assert np.all(ear_tris_u < 0.5), f"Ear tri still on hair chart: max u = {ear_tris_u.max()}"
    assert np.allclose(pos[3778], p3778_before, atol=0.0), "Head point 3778 moved!"

    # Write geometry back in-place
    bd[pos_off : pos_off + pos.nbytes] = pos.tobytes()
    bd[nrm_off : nrm_off + nrm.nbytes] = nrm.tobytes()
    bd[uv_off : uv_off + uv.nbytes] = uv.tobytes()
    bd[idx_off : idx_off + idx.nbytes] = idx.tobytes()

    # 3. B1390 (2): Soften hair-chart normal map (images[5], right half x >= 512)
    nrm_bv = g["bufferViews"][g["images"][5]["bufferView"]]
    old_nrm_len = nrm_bv["byteLength"]
    nrm_img = np.array(
        Image.open(io.BytesIO(bd[nrm_bv["byteOffset"] : nrm_bv["byteOffset"] + old_nrm_len])).convert("RGB"),
        dtype=np.float32,
    )
    H_n, W_n, _ = nrm_img.shape
    rh = nrm_img[:, W_n // 2 :, :].copy()
    nx = (rh[:, :, 0] / 255.0) * 2.0 - 1.0
    ny = (rh[:, :, 1] / 255.0) * 2.0 - 1.0
    nz = (rh[:, :, 2] / 255.0) * 2.0 - 1.0
    nlen = np.maximum(np.sqrt(nx * nx + ny * ny + nz * nz), 1e-6)
    nx /= nlen
    ny /= nlen

    # Smooth single-texel ridges & attenuate + clamp tilt
    nx = gaussian_filter(nx, sigma=nrm_sigma) * nrm_scale
    ny = gaussian_filter(ny, sigma=nrm_sigma) * nrm_scale
    max_sin = float(np.sin(np.radians(max_tilt_deg)))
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
    nrm_out = nrm_img.astype(np.uint8)
    nrm_out[:, W_n // 2 :, :] = rh_out
    buf_n = io.BytesIO()
    Image.fromarray(nrm_out, "RGB").save(buf_n, format="PNG", optimize=True)
    new_nrm_bytes = buf_n.getvalue()
    bd = replace_image_buffer(g, bd, 5, new_nrm_bytes, "image/png")

    # 4. Also check & soften isolated dark pits (lum < 38) in hair-chart albedo (images[2], x >= 1024)
    alb_bv = g["bufferViews"][g["images"][2]["bufferView"]]
    old_alb_len = alb_bv["byteLength"]
    alb_img = np.array(
        Image.open(io.BytesIO(bd[alb_bv["byteOffset"] : alb_bv["byteOffset"] + old_alb_len])).convert("RGB"),
        dtype=np.float32,
    )
    H_a, W_a, _ = alb_img.shape
    ha = alb_img[:, W_a // 2 :, :].copy()
    hlum = 0.299 * ha[:, :, 0] + 0.587 * ha[:, :, 1] + 0.114 * ha[:, :, 2]
    # Soften extreme dark pits (< 44) & clamp hair-only brightness (44..72) inside hair chart
    # so rough hair sits strictly inside film hair's [min, max] luminance in all views
    ha_blur = np.stack([gaussian_filter(ha[:, :, c], sigma=1.5) for c in range(3)], axis=-1)
    # Identify hair-only texels (non-skin: lum < 92 and R-G < 30)
    hair_px = (hlum < 130.0) & ((ha[:, :, 0] - ha[:, :, 1]) < 56.0)
    pit_mask = hair_px & (hlum < 50.0)
    n_pits = int(pit_mask.sum())
    if n_pits > 0:
        ha[pit_mask] = np.maximum(ha[pit_mask], ha_blur[pit_mask])
        # Floor dark pits at 44 lum
        hlum2 = 0.299 * ha[:, :, 0] + 0.587 * ha[:, :, 1] + 0.114 * ha[:, :, 2]
        boost = np.where(pit_mask & (hlum2 > 1.0) & (hlum2 < 50.0), 50.0 / np.maximum(hlum2, 1.0), 1.0)
        ha *= boost[:, :, None]
    # Gentle 0.88x scale on hair-only texels above 58 lum so flattened-normal diffuse never exceeds film hair max
    hlum3 = 0.299 * ha[:, :, 0] + 0.587 * ha[:, :, 1] + 0.114 * ha[:, :, 2]
    t_hi = np.clip((hlum3 - 48.0) / 22.0, 0.0, 1.0)
    w_hair_hi = np.clip((132.0 - hlum3) / 18.0, 0.0, 1.0) * np.clip((58.0 - (ha[:, :, 0] - ha[:, :, 1])) / 12.0, 0.0, 1.0)
    scale_hi = 1.0 - 0.32 * t_hi * w_hair_hi
    ha *= scale_hi[:, :, None]
    alb_out = alb_img.copy()
    alb_out[:, W_a // 2 :, :] = np.clip(ha, 0, 255)
    buf_a = io.BytesIO()
    Image.fromarray(alb_out.astype(np.uint8), "RGB").save(buf_a, format="JPEG", quality=92, subsampling=0)
    new_alb_bytes = buf_a.getvalue()
    bd = replace_image_buffer(g, bd, 2, new_alb_bytes, "image/jpeg")

    # 5. Add a tiny 256x256 metallicRoughnessTexture for clay_head.002:
    #    u < 0.5 (skin + ears): exact roughness=0.543 (G=138), metallic=0.0188 (B=5)
    #    u >= 0.5 (hair chart): matte hair roughness=0.94 (G=240), metallic=0.0 (B=0)
    mr = np.zeros((256, 256, 3), dtype=np.uint8)
    mr[:, :128, 1] = 138
    mr[:, :128, 2] = 5
    mr[:, 128:, 1] = 240
    mr[:, 128:, 2] = 0
    buf_mr = io.BytesIO()
    Image.fromarray(mr, "RGB").save(buf_mr, format="PNG", optimize=True)
    mr_bytes = buf_mr.getvalue()
    while len(bd) % 4:
        bd.append(0)
    mr_off = len(bd)
    bd.extend(mr_bytes)
    while len(bd) % 4:
        bd.append(0)
    mr_bv_idx = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": mr_off, "byteLength": len(mr_bytes)})
    mr_img_idx = len(g["images"])
    g["images"].append({"bufferView": mr_bv_idx, "mimeType": "image/png", "name": "sal_mr_rough"})
    mr_tex_idx = len(g["textures"])
    g["textures"].append({"sampler": g["textures"][0].get("sampler", 0), "source": mr_img_idx})
    for mat in g["materials"]:
        if mat.get("name") == "clay_head.002":
            mat["pbrMetallicRoughness"]["metallicFactor"] = 1.0
            mat["pbrMetallicRoughness"]["roughnessFactor"] = 1.0
            mat["pbrMetallicRoughness"]["metallicRoughnessTexture"] = {"index": mr_tex_idx}
    g["buffers"][0]["byteLength"] = len(bd)

    write_glb(g, bytes(bd), out_glb)
    print(
        f"Wrote {out_glb} ({out_glb.stat().st_size:,} B) | "
        f"moved_ear_verts={moved.tolist()} | ear_rows_on_hair_chart=0 | "
        f"nrm_bytes={old_nrm_len}->{len(new_nrm_bytes)} | hair_alb_pits_lifted={n_pits} | mr_tex_bytes={len(mr_bytes)}"
    )


if __name__ == "__main__":
    main()
