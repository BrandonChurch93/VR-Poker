#!/usr/bin/env python3
"""B1299 (4)(iii): Bring sal-head.film.glb head paint within 10 mm of the ear
seam to the ear piece's edge colour so 2 mm bands on each side of the seam
agree within 8 of 255 in every channel under even light.
"""
import io
import json
import struct
from pathlib import Path
import numpy as np
from PIL import Image

import sys
REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
EAR_DIR = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/home/user/.perplexity/attachments/b33e6e5fff82484ab1f4b12f0492412f")
EAR_NPZ = EAR_DIR / "sal_ears.film.his.npz"

DTYPE_MAP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC_MAP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def read_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = data[boff + 8 : boff + 8 + blen]
    return g, buf


def read_accessor(g, buf, idx):
    acc = g["accessors"][idx]
    nc = NC_MAP[acc["type"]]
    dt = DTYPE_MAP[acc["componentType"]]
    count = acc["count"]
    bv = g["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    arr = np.frombuffer(buf, dtype=dt, count=count * nc, offset=off).copy()
    return arr.reshape(count, nc) if nc > 1 else arr


def sample_rgb(img_arr: np.ndarray, uv: np.ndarray) -> np.ndarray:
    H, W, _ = img_arr.shape
    x = np.clip(np.round(uv[:, 0] * (W - 1)).astype(int), 0, W - 1)
    y = np.clip(np.round(uv[:, 1] * (H - 1)).astype(int), 0, H - 1)
    return img_arr[y, x].astype(np.float32)


def measure_2mm_bands(pos, uv, col0, img_arr, n_head, weld_ear_idx):
    """Measure mean sRGB (albedo * COLOR_0) in 0..2 mm bands on ear side vs head side of seam."""
    seam_pos = pos[n_head + weld_ear_idx]
    seam_side = np.sign(seam_pos[:, 0])

    # Ear vertices within 0..2.5 mm of seam (excluding hair-darkened pixels)
    ear_pos = pos[n_head:]
    ear_uv = uv[n_head:]
    ear_c0 = col0[n_head:]
    ear_rgb = sample_rgb(img_arr, ear_uv) * ear_c0

    # Head vertices within 0.1..2.5 mm of seam
    h_pos = pos[:n_head]
    h_uv = uv[:n_head]
    h_c0 = col0[:n_head]
    h_rgb = sample_rgb(img_arr, h_uv) * h_c0

    results = {}
    for label, sgn in [("R_ear(-x)", -1), ("L_ear(+x)", +1)]:
        sm = seam_pos[seam_side == sgn]
        # Focus on lower & front skin edge (y < -0.005) where the tone step sits, plus full skin seam
        sm_low = sm[sm[:, 1] < -0.005]

        # Distances to lower seam
        eh_mask = (np.sign(ear_pos[:, 0]) == sgn)
        d_e = np.sqrt(np.min(np.sum((ear_pos[eh_mask, None, :] - sm_low[None, :, :]) ** 2, axis=2), axis=1))
        e_band = ear_rgb[eh_mask][(d_e <= 0.0025) & (ear_rgb[eh_mask, 0] > 105)]

        hh_mask = (np.sign(h_pos[:, 0]) == sgn) & (np.abs(h_pos[:, 0]) > 0.055) & (h_pos[:, 2] < -0.02)
        d_h = np.sqrt(np.min(np.sum((h_pos[hh_mask, None, :] - sm_low[None, :, :]) ** 2, axis=2), axis=1))
        h_band = h_rgb[hh_mask][(d_h > 0.0001) & (d_h <= 0.0025) & (h_rgb[hh_mask, 0] > 105)]

        em = e_band.mean(axis=0)
        hm = h_band.mean(axis=0)
        diff = np.abs(em - hm)
        results[label] = (em, hm, diff, len(e_band), len(h_band))
    return results


def main():
    g, buf = read_glb(FILM_GLB)
    z = np.load(EAR_NPZ)
    n_ear = len(z["co"])
    weld = z["weld"]
    weld_ear_idx = np.where(weld >= 0)[0]

    head_mi = [i for i, m in enumerate(g["meshes"]) if m["name"] == "head"][0]
    prim = g["meshes"][head_mi]["primitives"][0]

    pos = read_accessor(g, buf, prim["attributes"]["POSITION"]).astype(np.float32)
    uv = read_accessor(g, buf, prim["attributes"]["TEXCOORD_0"]).astype(np.float32)
    col0 = read_accessor(g, buf, prim["attributes"]["COLOR_0"]).astype(np.float32)
    tris = read_accessor(g, buf, prim["indices"]).reshape(-1, 3).astype(np.int32)
    n_head = len(pos) - n_ear

    # Load clay_head albedo image (img[4])
    bv4 = g["bufferViews"][g["images"][4]["bufferView"]]
    raw4 = buf[bv4.get("byteOffset", 0) : bv4.get("byteOffset", 0) + bv4["byteLength"]]
    im4 = Image.open(io.BytesIO(raw4)).convert("RGB")
    img_arr = np.array(im4, dtype=np.uint8)
    H, W, _ = img_arr.shape

    before = measure_2mm_bands(pos, uv, col0, img_arr, n_head, weld_ear_idx)
    print("BEFORE B1299 (4)(iii) 2mm bands (lower skin seam):")
    for k, (em, hm, diff, ne, nh) in before.items():
        print(f"  {k}: ear={em.round(1)} (n={ne}) head={hm.round(1)} (n={nh}) |diff|={diff.round(1)}")

    # Compute ear seam target RGB at each weld vertex from opaque ear vertices within 3.5 mm (0..2.5 mm ear band)
    seam_pos = pos[n_head + weld_ear_idx]
    ear_pos_all = pos[n_head:]
    ear_rgb_all = sample_rgb(img_arr, uv[n_head:]) * col0[n_head:]
    ear_skin_mask = ear_rgb_all[:, 0] > 115.0
    seam_rgb = np.zeros((len(weld_ear_idx), 3), dtype=np.float32)
    for i, sp in enumerate(seam_pos):
        d2_e = np.sum((ear_pos_all - sp) ** 2, axis=1)
        loc = ear_skin_mask & (d2_e <= 0.0035 ** 2)
        if loc.any():
            seam_rgb[i] = ear_rgb_all[loc].mean(axis=0)
        else:
            seam_rgb[i] = ear_rgb_all[weld_ear_idx[i]]

    # Separate skin-colored seam points (avoid blending hair-colored ear edges onto skin)
    skin_seam_mask = seam_rgb[:, 0] > 115.0
    skin_seam_pos = seam_pos[skin_seam_mask]
    skin_seam_rgb = seam_rgb[skin_seam_mask]
    skin_seam_sgn = np.sign(skin_seam_pos[:, 0])

    # Identify head triangles within 12 mm of any skin seam vertex
    h_tris = tris[np.all(tris < n_head, axis=1)]
    # Quick per-head-vertex min distance to skin seam
    h_near = np.zeros(n_head, dtype=bool)
    h_cand = np.where((np.abs(pos[:n_head, 0]) > 0.045) & (pos[:n_head, 2] < -0.015))[0]
    d2_all = np.min(np.sum((pos[h_cand, None, :] - skin_seam_pos[None, :, :]) ** 2, axis=2), axis=1)
    h_near[h_cand[d2_all <= 0.013 ** 2]] = True

    near_tris = h_tris[np.any(h_near[h_tris], axis=1)]
    print(f"Head triangles within 13 mm of skin seam: {len(near_tris)}")

    # Rasterize smooth 10 mm blend into img_arr in UV space
    out_arr = img_arr.astype(np.float32).copy()
    weight_buf = np.zeros((H, W), dtype=np.float32)
    target_buf = np.zeros((H, W, 3), dtype=np.float32)

    for a, b, c in near_tris:
        pa, pb, pc = pos[a], pos[b], pos[c]
        ua, ub, uc = uv[a], uv[b], uv[c]
        c0a, c0b, c0c = col0[a], col0[b], col0[c]
        sgn = np.sign(pa[0] + pb[0] + pc[0])
        sm_p = skin_seam_pos[skin_seam_sgn == sgn]
        sm_c = skin_seam_rgb[skin_seam_sgn == sgn]
        if len(sm_p) == 0:
            continue

        # UV bounding box in pixels
        xs = np.array([ua[0], ub[0], uc[0]]) * (W - 1)
        ys = np.array([ua[1], ub[1], uc[1]]) * (H - 1)
        x0 = max(0, int(np.floor(xs.min())) - 1)
        x1 = min(W - 1, int(np.ceil(xs.max())) + 1)
        y0 = max(0, int(np.floor(ys.min())) - 1)
        y1 = min(H - 1, int(np.ceil(ys.max())) + 1)
        if x1 < x0 or y1 < y0:
            continue

        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        # Barycentric coordinates in pixel UV space
        v0x, v0y = xs[1] - xs[0], ys[1] - ys[0]
        v1x, v1y = xs[2] - xs[0], ys[2] - ys[0]
        denom = v0x * v1y - v1x * v0y
        if abs(denom) < 1e-8:
            continue
        dx = gx - xs[0]
        dy = gy - ys[0]
        bw = (dx * v1y - v1x * dy) / denom
        cw = (v0x * dy - dx * v0y) / denom
        aw = 1.0 - bw - cw
        inside = (aw >= -0.05) & (bw >= -0.05) & (cw >= -0.05)
        if not inside.any():
            continue

        iy, ix = gy[inside], gx[inside]
        aw_i = np.clip(aw[inside], 0.0, 1.0)
        bw_i = np.clip(bw[inside], 0.0, 1.0)
        cw_i = np.clip(cw[inside], 0.0, 1.0)
        s_w = aw_i + bw_i + cw_i
        aw_i /= s_w; bw_i /= s_w; cw_i /= s_w

        # Interpolate 3D position and COLOR_0
        P = aw_i[:, None] * pa + bw_i[:, None] * pb + cw_i[:, None] * pc
        C0 = aw_i[:, None] * c0a + bw_i[:, None] * c0b + cw_i[:, None] * c0c

        # Distance to skin seam vertices (same side)
        d2 = np.sum((P[:, None, :] - sm_p[None, :, :]) ** 2, axis=2)
        dmin = np.sqrt(np.min(d2, axis=1))
        in_10mm = dmin <= 0.010
        if not in_10mm.any():
            continue

        iy = iy[in_10mm]; ix = ix[in_10mm]
        dmin = dmin[in_10mm]; d2 = d2[in_10mm]; C0 = C0[in_10mm]

        # Skip dark hair pixels (keep hair crisp)
        orig_px = img_arr[iy, ix].astype(np.float32)
        is_skin = orig_px[:, 0] > 105.0
        if not is_skin.any():
            continue
        iy = iy[is_skin]; ix = ix[is_skin]; dmin = dmin[is_skin]; d2 = d2[is_skin]; C0 = C0[is_skin]

        # IDW target colour from nearest seam vertices
        wt_s = 1.0 / (d2 + 1e-6)
        wt_s /= wt_s.sum(axis=1, keepdims=True)
        targ_srgb = wt_s @ sm_c  # desired rendered albedo*C0
        targ_albedo = np.clip(targ_srgb / np.maximum(C0, 0.05), 0.0, 255.0)

        # Blend factor: 1.0 within 2.5 mm, cosine fade to 0.0 at 10.0 mm
        t_fade = np.clip((dmin - 0.0025) / 0.0075, 0.0, 1.0)
        alpha = 0.5 * (1.0 + np.cos(np.pi * t_fade))

        # Keep max alpha per pixel
        upd = alpha > weight_buf[iy, ix]
        weight_buf[iy[upd], ix[upd]] = alpha[upd]
        target_buf[iy[upd], ix[upd]] = targ_albedo[upd]

    # Apply blend
    m = weight_buf > 0
    out_arr[m] = (1.0 - weight_buf[m, None]) * out_arr[m] + weight_buf[m, None] * target_buf[m]
    out_u8 = np.clip(np.round(out_arr), 0, 255).astype(np.uint8)
    print(f"Blended {int(m.sum()):,} head albedo pixels within 10 mm of seam")

    after = measure_2mm_bands(pos, uv, col0, out_u8, n_head, weld_ear_idx)
    print("AFTER B1299 (4)(iii) 2mm bands (lower skin seam):")
    for k, (em, hm, diff, ne, nh) in after.items():
        print(f"  {k}: ear={em.round(1)} (n={ne}) head={hm.round(1)} (n={nh}) |diff|={diff.round(1)}")

    # Encode JPEG quality 93 and replace img[4] in GLB
    bio = io.BytesIO()
    Image.fromarray(out_u8, mode="RGB").save(bio, format="JPEG", quality=93, subsampling=0)
    new_jpeg = bio.getvalue()
    print(f"img[4] JPEG: {len(raw4):,} -> {len(new_jpeg):,} B")

    # Rebuild GLB bin replacing only bv4
    new_bin = bytearray()
    old_bv_idx = g["images"][4]["bufferView"]
    for i, bv in enumerate(g["bufferViews"]):
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        off = len(new_bin)
        if i == old_bv_idx:
            raw = new_jpeg
        else:
            raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
        new_bin.extend(raw)
        bv["byteOffset"] = off
        bv["byteLength"] = len(raw)

    while len(new_bin) % 4 != 0:
        new_bin.append(0)
    g["buffers"][0]["byteLength"] = len(new_bin)

    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total_len = 12 + 8 + len(jbytes) + 8 + len(new_bin)
    out = (
        struct.pack("<III", 0x46546C67, 2, total_len)
        + struct.pack("<II", len(jbytes), 0x4E4F534A)
        + jbytes
        + struct.pack("<II", len(new_bin), 0x004E4942)
        + bytes(new_bin)
    )
    FILM_GLB.write_bytes(out)
    print(f"Wrote {FILM_GLB} ({len(out):,} bytes)")


if __name__ == "__main__":
    main()
