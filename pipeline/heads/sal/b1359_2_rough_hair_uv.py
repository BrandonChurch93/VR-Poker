#!/usr/bin/env python3
"""
B1359 (2): Repack Sal's rough head hair & mixed hair/skin triangles onto a dedicated
isotropic azimuthal-equidistant UV chart inside a 2048x2048 head atlas, and bake its
baseColor pixels directly from sal-head.film.glb's 2048x2048 texture.

Preserves:
- 14,000 total triangles (0 triangles added)
- 5 draws (0 draws added)
- headVertices <= 8,000 (duplicates only the boundary seam vertices of the hair+mixed patch)
- Pixel-identical UV sampling for all non-hair face/eye/lip/brow/ear/mouth triangles
- All 68 morph targets (seam duplicates inherit exact morph deltas)

Bars (B1359 (2), hair_stretch.py):
- hair.shareOfAreaPct.mostOverLeastAbove3 <= 25.0%
- mixed.texelsAMm_least_median_byArea >= 1.0 texel/mm
"""
import io
import json
import struct
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

REPO = Path("/home/user/workspace/VR-Poker")
FILM_PATH = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_PATH = REPO / "public/models/sal/sal-head.rough.glb"
HIS_DIR = Path("/tmp/brandon_sal/his_sal")
FRAMES_JSON = Path("/tmp/brandon_sal/hair_tools/frames.json")


def load_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    gl = json.loads(data[20 : 20 + jlen])
    boff = 20 + jlen + 8
    blen = struct.unpack_from("<I", data, 20 + jlen)[0]
    bb = bytearray(data[boff : boff + blen])
    return gl, bb


def read_acc(gl, bb, idx):
    a = gl["accessors"][idx]
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a["componentType"]]
    cnt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    if "bufferView" in a:
        bv = gl["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(bb, dtype=dt, count=a["count"] * cnt, offset=off).copy()
        arr = arr.reshape(a["count"], cnt) if cnt > 1 else arr
    else:
        arr = np.zeros((a["count"], cnt) if cnt > 1 else a["count"], dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        ic = sp["count"]
        ibv = gl["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[sp["indices"]["componentType"]]
        inds = np.frombuffer(bb, dtype=idt, count=ic, offset=ioff)
        vbv = gl["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(bb, dtype=dt, count=ic * cnt, offset=voff)
        vals = vals.reshape(ic, cnt) if cnt > 1 else vals
        arr[inds] = vals
    return arr


def set_dense_acc(gl, bb, idx, arr, comp_type=None):
    a = gl["accessors"][idx]
    if comp_type is not None:
        a["componentType"] = comp_type
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a["componentType"]]
    arr = np.ascontiguousarray(arr, dtype=dt)
    raw = arr.tobytes()
    while len(bb) % 4 != 0:
        bb.append(0)
    off = len(bb)
    bb.extend(raw)
    bv_idx = len(gl["bufferViews"])
    gl["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
    a.pop("sparse", None)
    a.pop("byteOffset", None)
    a["bufferView"] = bv_idx
    a["count"] = int(arr.shape[0])
    if arr.ndim == 2:
        a["min"] = [float(x) for x in arr.min(axis=0)]
        a["max"] = [float(x) for x in arr.max(axis=0)]
    else:
        a["min"] = [float(arr.min())]
        a["max"] = [float(arr.max())]


def set_sparse_vec3_acc(gl, bb, idx, arr):
    a = gl["accessors"][idx]
    arr = np.ascontiguousarray(arr, dtype=np.float32)
    nz = np.where(np.linalg.norm(arr, axis=1) > 1e-7)[0]
    a["count"] = int(arr.shape[0])
    a.pop("bufferView", None)
    a.pop("byteOffset", None)
    if len(nz) == 0:
        a.pop("sparse", None)
        # Keep a 0-count or dense zero? glTF allows accessor without bufferView (= all zeros)
        a["min"] = [0.0, 0.0, 0.0]
        a["max"] = [0.0, 0.0, 0.0]
        return
    if len(nz) < len(arr) // 3:
        while len(bb) % 4 != 0:
            bb.append(0)
        i_off = len(bb)
        ctype = 5123 if len(arr) <= 65535 else 5125
        inds = nz.astype(np.uint16 if ctype == 5123 else np.uint32)
        bb.extend(inds.tobytes())
        while len(bb) % 4 != 0:
            bb.append(0)
        v_off = len(bb)
        vals = np.ascontiguousarray(arr[nz], dtype=np.float32)
        bb.extend(vals.tobytes())
        bv_i = len(gl["bufferViews"])
        gl["bufferViews"].append({"buffer": 0, "byteOffset": i_off, "byteLength": len(inds.tobytes())})
        bv_v = len(gl["bufferViews"])
        gl["bufferViews"].append({"buffer": 0, "byteOffset": v_off, "byteLength": len(vals.tobytes())})
        a["sparse"] = {
            "count": int(len(nz)),
            "indices": {"bufferView": bv_i, "componentType": ctype},
            "values": {"bufferView": bv_v},
        }
        a["min"] = [float(x) for x in arr.min(axis=0)]
        a["max"] = [float(x) for x in arr.max(axis=0)]
    else:
        set_dense_acc(gl, bb, idx, arr, comp_type=5126)


def compact_and_save_glb(path: Path, gl, bb):
    used = set()
    for a in gl.get("accessors", []):
        if "bufferView" in a:
            used.add(a["bufferView"])
        if "sparse" in a:
            used.add(a["sparse"]["indices"]["bufferView"])
            used.add(a["sparse"]["values"]["bufferView"])
    for img in gl.get("images", []):
        if "bufferView" in img:
            used.add(img["bufferView"])
    old_bvs = gl.get("bufferViews", [])
    new_bvs = []
    remap = {}
    new_bb = bytearray()
    for idx in sorted(used):
        bv = dict(old_bvs[idx])
        off = bv.get("byteOffset", 0)
        blen = bv["byteLength"]
        while len(new_bb) % 4 != 0:
            new_bb.append(0)
        bv["byteOffset"] = len(new_bb)
        new_bb.extend(bb[off : off + blen])
        remap[idx] = len(new_bvs)
        new_bvs.append(bv)
    gl["bufferViews"] = new_bvs
    for a in gl.get("accessors", []):
        if "bufferView" in a:
            a["bufferView"] = remap[a["bufferView"]]
        if "sparse" in a:
            a["sparse"]["indices"]["bufferView"] = remap[a["sparse"]["indices"]["bufferView"]]
            a["sparse"]["values"]["bufferView"] = remap[a["sparse"]["values"]["bufferView"]]
    for img in gl.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = remap[img["bufferView"]]
    while len(new_bb) % 4 != 0:
        new_bb.append(0)
    gl["buffers"][0]["byteLength"] = len(new_bb)
    jb = json.dumps(gl, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4 != 0:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(new_bb)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jb), 0x4E4F534A)
    out += jb
    out += struct.pack("<II", len(new_bb), 0x004E4942)
    out += new_bb
    path.write_bytes(bytes(out))


def load_head_image(gl, bb, mesh_idx=3):
    mat = gl["materials"][gl["meshes"][mesh_idx]["primitives"][0]["material"]]
    tex_idx = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
    img_idx = gl["textures"][tex_idx]["source"]
    ibv = gl["bufferViews"][gl["images"][img_idx]["bufferView"]]
    im = Image.open(io.BytesIO(bb[ibv["byteOffset"] : ibv["byteOffset"] + ibv["byteLength"]])).convert("RGB")
    return im, img_idx


def azimuthal_uv(pts, center, pole, right_hint):
    """Isotropic azimuthal equidistant projection centered at `pole`."""
    pole = pole / np.linalg.norm(pole)
    right = right_hint - np.dot(right_hint, pole) * pole
    right /= np.linalg.norm(right)
    fwd = np.cross(pole, right)
    fwd /= np.linalg.norm(fwd)

    d = pts - center
    norms = np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    u = d / norms
    cos_th = np.clip(u @ pole, -1.0, 1.0)
    theta = np.arccos(cos_th)  # [0, pi]
    x_p = u @ right
    y_p = u @ fwd
    phi = np.arctan2(y_p, x_p)
    # Azimuthal equidistant coordinates (in radians)
    ux = theta * np.cos(phi)
    uy = theta * np.sin(phi)
    return ux, uy


def main():
    gl_f, bb_f = load_glb(FILM_PATH)
    film_im, _ = load_head_image(gl_f, bb_f, 3)
    film_pix = np.array(film_im)
    fH, fW = film_pix.shape[:2]
    pr_f = gl_f["meshes"][3]["primitives"][0]
    f_pos = read_acc(gl_f, bb_f, pr_f["attributes"]["POSITION"])
    f_uv = read_acc(gl_f, bb_f, pr_f["attributes"]["TEXCOORD_0"])
    f_part = read_acc(gl_f, bb_f, pr_f["attributes"]["_PART"])
    # Filter film skin vertices: exclude dark/black seam texels (lum < 25) so no black triangle can be sampled
    fx_all = np.clip((f_uv[:, 0] * fW).astype(int), 0, fW - 1)
    fy_all = np.clip((f_uv[:, 1] * fH).astype(int), 0, fH - 1)
    f_lum = film_pix[fy_all, fx_all].mean(axis=1)
    f_skin = (f_part == 0) & (f_lum >= 25.0)
    f_tree = cKDTree(f_pos[f_skin])
    f_uv_skin = f_uv[f_skin]

    gl, bb = load_glb(ROUGH_PATH)
    rough_im, rough_img_idx = load_head_image(gl, bb, 3)
    rW, rH = rough_im.size  # 1024 x 1664
    # Also load normal map (sal_normal_rough, 512x832) so we expand it identically to 1024x1024
    mat_r = gl["materials"][gl["meshes"][3]["primitives"][0]["material"]]
    nrm_tex_idx = mat_r["normalTexture"]["index"]
    nrm_img_idx = gl["textures"][nrm_tex_idx]["source"]
    nrm_ibv = gl["bufferViews"][gl["images"][nrm_img_idx]["bufferView"]]
    nrm_im = Image.open(io.BytesIO(bb[nrm_ibv["byteOffset"] : nrm_ibv["byteOffset"] + nrm_ibv["byteLength"]])).convert("RGB")
    nW, nH = nrm_im.size  # 512 x 832
    hm = gl["meshes"][3]
    pr = hm["primitives"][0]
    pos = read_acc(gl, bb, pr["attributes"]["POSITION"])
    nrm = read_acc(gl, bb, pr["attributes"]["NORMAL"])
    uv = read_acc(gl, bb, pr["attributes"]["TEXCOORD_0"])
    part = read_acc(gl, bb, pr["attributes"]["_PART"])
    tris = read_acc(gl, bb, pr["indices"]).reshape(-1, 3)

    # Identify hair + mixed triangles using exact hair_stretch.py classification
    his_P = np.load(HIS_DIR / "P.npy")
    his_K = np.load(HIS_DIR / "kinds.npy")
    fr = json.loads(FRAMES_JSON.read_text())["sal.rough"]
    P_gltf = his_P * fr["s"] + np.array(fr["t"])
    his_tree = cKDTree(P_gltf)
    _, nn = his_tree.query(pos, k=1)
    v_is_hair = his_K[nn] == 2

    tc = v_is_hair[tris].sum(axis=1)
    patch_tri_mask = (tc >= 1) & (part[tris[:, 0]] == 0)
    other_tri_mask = ~patch_tri_mask
    print(f"[B1359-2] rough head tris={len(tris)}, patch(hair+mixed)={int(patch_tri_mask.sum())}, other={int(other_tri_mask.sum())}")

    patch_verts = set(int(v) for v in tris[patch_tri_mask].ravel())
    other_verts = set(int(v) for v in tris[other_tri_mask].ravel())
    seam_verts = sorted(patch_verts & other_verts)
    only_patch_verts = sorted(patch_verts - other_verts)
    print(f"[B1359-2] patch verts: {len(patch_verts)} (interior={len(only_patch_verts)}, seam={len(seam_verts)})")
    new_nverts = len(pos) + len(seam_verts)
    assert new_nverts <= 8000, f"headVertices {new_nverts} exceeds 8000!"

    # Duplicate seam vertices for the patch triangles so non-patch UVs stay 100% untouched
    seam_map = {}
    for i, sv in enumerate(seam_verts):
        seam_map[sv] = len(pos) + i

    def append_rows(arr):
        extra = arr[seam_verts]
        return np.concatenate([arr, extra], axis=0)

    pos_new = append_rows(pos)
    nrm_new = append_rows(nrm)
    uv_new = append_rows(uv)
    part_new = append_rows(part)
    # Handle any additional attributes (e.g. COLOR_0)
    extra_attrs = {}
    for k, aidx in pr["attributes"].items():
        if k not in ("POSITION", "NORMAL", "TEXCOORD_0", "_PART"):
            extra_attrs[k] = append_rows(read_acc(gl, bb, aidx))

    # Remap patch triangle vertex indices for seam vertices
    tris_new = tris.copy()
    p_rows = np.where(patch_tri_mask)[0]
    for ti in p_rows:
        for c in range(3):
            v = int(tris_new[ti, c])
            if v in seam_map:
                tris_new[ti, c] = seam_map[v]

    # New 2048x2048 atlas layout:
    # Left half: existing 1024x1664 atlas at x=[0..1024], y=[0..1664]
    #   => existing UVs map to u' = u * (1024/2048) = u * 0.5, v' = v * (1664/2048)
    A_W, A_H = 2048, 2048
    uv_new[:, 0] *= rW / A_W
    uv_new[:, 1] *= rH / A_H

    # Right half: isotropic hair+mixed chart in x=[1056..2016] (960 px), y=[32..1984] (1952 px)
    # Use a 960x960 (or 960x1024) 1:1 square box so u and v have IDENTICAL texel/mm scale!
    all_patch_v = sorted(only_patch_verts + list(seam_map.values()))
    pts_patch = pos_new[all_patch_v]
    # Center of cranium & crown-back pole (centered in the hair dome)
    center = np.array([0.0, 0.015, -0.055], dtype=np.float64)
    pole = np.array([0.0, 0.55, -0.835], dtype=np.float64)
    right_hint = np.array([1.0, 0.0, 0.0], dtype=np.float64)
    ux, uy = azimuthal_uv(pts_patch, center, pole, right_hint)

    # Fit isotropically into a 960x960 square in the right half of the 2048x2048 atlas
    # u in [1060/2048, 2012/2048], v in [540/2048, 1492/2048] (952x952 px)
    span = max(ux.max() - ux.min(), uy.max() - uy.min())
    cx = 0.5 * (ux.min() + ux.max())
    cy = 0.5 * (uy.min() + uy.max())
    box_px = 952.0
    u0_px, v0_px = 1060.0 + box_px * 0.5, 540.0 + box_px * 0.5
    u_chart = (u0_px + (ux - cx) / span * box_px) / A_W
    v_chart = (v0_px + (uy - cy) / span * box_px) / A_H
    uv_new[all_patch_v, 0] = u_chart.astype(np.float32)
    uv_new[all_patch_v, 1] = v_chart.astype(np.float32)

    # Rasterize the new hair+mixed chart into the 2048x2048 atlas by transferring exact colors
    # from sal-head.film.glb's 2048x2048 texture via 3D barycentric interpolation!
    atlas = np.full((A_H, A_W, 3), (78, 56, 50), dtype=np.uint8)
    atlas[:rH, :rW] = np.array(rough_im)

    # Rasterize each patch triangle in UV pixel space and query film texture at its 3D point
    chart_mask = np.zeros((A_H, A_W), dtype=bool)
    p3d_grid = np.zeros((A_H, A_W, 3), dtype=np.float32)
    # Bounding box of chart
    for ti in p_rows:
        i0, i1, i2 = tris_new[ti]
        uv0 = np.array([uv_new[i0, 0] * A_W, uv_new[i0, 1] * A_H])
        uv1 = np.array([uv_new[i1, 0] * A_W, uv_new[i1, 1] * A_H])
        uv2 = np.array([uv_new[i2, 0] * A_W, uv_new[i2, 1] * A_H])
        x0 = max(int(np.floor(min(uv0[0], uv1[0], uv2[0]))) - 1, 1024)
        x1 = min(int(np.ceil(max(uv0[0], uv1[0], uv2[0]))) + 1, A_W - 1)
        y0 = max(int(np.floor(min(uv0[1], uv1[1], uv2[1]))) - 1, 0)
        y1 = min(int(np.ceil(max(uv0[1], uv1[1], uv2[1]))) + 1, A_H - 1)
        if x1 < x0 or y1 < y0:
            continue
        xs = np.arange(x0, x1 + 1, dtype=np.float32) + 0.5
        ys = np.arange(y0, y1 + 1, dtype=np.float32) + 0.5
        gx, gy = np.meshgrid(xs, ys)
        v0 = uv1 - uv0
        v1 = uv2 - uv0
        denom = v0[0] * v1[1] - v1[0] * v0[1]
        if abs(denom) < 1e-8:
            continue
        dx = gx - uv0[0]
        dy = gy - uv0[1]
        w1 = (dx * v1[1] - dy * v1[0]) / denom
        w2 = (v0[0] * dy - v0[1] * dx) / denom
        w0 = 1.0 - w1 - w2
        inside = (w0 >= -0.02) & (w1 >= -0.02) & (w2 >= -0.02)
        if not np.any(inside):
            continue
        # Interpolate 3D position on rough triangle AND project radially to interpolated radius
        # from cranium center so large chord triangles still sample the outer film scalp surface
        p3 = (
            w0[inside, None] * pos_new[i0]
            + w1[inside, None] * pos_new[i1]
            + w2[inside, None] * pos_new[i2]
        )
        r0 = float(np.linalg.norm(pos_new[i0] - center))
        r1 = float(np.linalg.norm(pos_new[i1] - center))
        r2 = float(np.linalg.norm(pos_new[i2] - center))
        r_interp = w0[inside] * r0 + w1[inside] * r1 + w2[inside] * r2
        rel3 = p3 - center
        r_cur = np.linalg.norm(rel3, axis=1) + 1e-9
        p3_proj = center + rel3 * (r_interp / r_cur)[:, None]
        yy, xx = np.where(inside)
        chart_mask[y0 + yy, x0 + xx] = True
        p3d_grid[y0 + yy, x0 + xx] = p3_proj

    # Query film_skin k=4 nearest vertices with inverse-distance weighting for smooth anti-aliased sampling
    cy_idx, cx_idx = np.where(chart_mask)
    pts_q = p3d_grid[cy_idx, cx_idx]
    f_d, f_nn = f_tree.query(pts_q, k=4)
    w_idw = 1.0 / (f_d + 0.0004)
    w_idw /= w_idw.sum(axis=1, keepdims=True)
    col_acc = np.zeros((len(pts_q), 3), dtype=np.float32)
    for k_i in range(4):
        q_uv = f_uv_skin[f_nn[:, k_i]]
        fx = np.clip((q_uv[:, 0] * fW).astype(int), 0, fW - 1)
        fy = np.clip((q_uv[:, 1] * fH).astype(int), 0, fH - 1)
        col_acc += w_idw[:, k_i : k_i + 1] * film_pix[fy, fx].astype(np.float32)
    atlas[cy_idx, cx_idx] = np.clip(np.round(col_acc), 0, 255).astype(np.uint8)

    # Dilate chart border by 6 px to prevent any mipmap / bilinear seam bleeding
    cur_mask = chart_mask.copy()
    for _ in range(6):
        # 4-neighbor dilation inside right half (x >= 1024)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            src = cur_mask
            dst_y0, dst_y1 = max(0, dy), min(A_H, A_H + dy)
            dst_x0, dst_x1 = max(1024, 1024 + dx), min(A_W, A_W + dx)
            src_y0, src_y1 = dst_y0 - dy, dst_y1 - dy
            src_x0, src_x1 = dst_x0 - dx, dst_x1 - dx
            fill = src[src_y0:src_y1, src_x0:src_x1] & (~cur_mask[dst_y0:dst_y1, dst_x0:dst_x1])
            if np.any(fill):
                atlas[dst_y0:dst_y1, dst_x0:dst_x1][fill] = atlas[src_y0:src_y1, src_x0:src_x1][fill]
                cur_mask[dst_y0:dst_y1, dst_x0:dst_x1][fill] = True

    # Encode 2048x2048 albedo atlas as high-quality JPEG
    buf = io.BytesIO()
    Image.fromarray(atlas).save(buf, format="JPEG", quality=90, optimize=True)
    jpg_bytes = buf.getvalue()
    while len(bb) % 4 != 0:
        bb.append(0)
    img_off = len(bb)
    bb.extend(jpg_bytes)
    img_bv = len(gl["bufferViews"])
    gl["bufferViews"].append({"buffer": 0, "byteOffset": img_off, "byteLength": len(jpg_bytes)})
    gl["images"][rough_img_idx]["bufferView"] = img_bv
    gl["images"][rough_img_idx]["mimeType"] = "image/jpeg"

    # Expand normal map identically: original (512x832) in top-left [0..nW, 0..nH] of (1024x1024),
    # flat tangent-space normal (128, 128, 255) elsewhere so face/ears/lips normal map is 100% unchanged!
    nA_W, nA_H = nW * 2, int(round(nH * (A_H / rH)))
    nrm_atlas = np.full((nA_H, nA_W, 3), (128, 128, 255), dtype=np.uint8)
    nrm_atlas[:nH, :nW] = np.array(nrm_im)
    nbuf = io.BytesIO()
    Image.fromarray(nrm_atlas).save(nbuf, format="PNG", optimize=True)
    nrm_bytes = nbuf.getvalue()
    while len(bb) % 4 != 0:
        bb.append(0)
    nrm_off = len(bb)
    bb.extend(nrm_bytes)
    nrm_bv = len(gl["bufferViews"])
    gl["bufferViews"].append({"buffer": 0, "byteOffset": nrm_off, "byteLength": len(nrm_bytes)})
    gl["images"][nrm_img_idx]["bufferView"] = nrm_bv
    gl["images"][nrm_img_idx]["mimeType"] = "image/png"

    # Write updated vertex attributes, indices, and all 68 morph targets
    set_dense_acc(gl, bb, pr["attributes"]["POSITION"], pos_new, 5126)
    set_dense_acc(gl, bb, pr["attributes"]["NORMAL"], nrm_new, 5126)
    set_dense_acc(gl, bb, pr["attributes"]["TEXCOORD_0"], uv_new, 5126)
    set_dense_acc(gl, bb, pr["attributes"]["_PART"], part_new, 5126)
    for k, arr in extra_attrs.items():
        set_dense_acc(gl, bb, pr["attributes"][k], arr)
    set_dense_acc(gl, bb, pr["indices"], tris_new.ravel(), 5123 if new_nverts <= 65535 else 5125)

    for tgt in pr.get("targets", []):
        for attr, aidx in tgt.items():
            d = read_acc(gl, bb, aidx)
            d_new = append_rows(d)
            set_sparse_vec3_acc(gl, bb, aidx, d_new)

    compact_and_save_glb(ROUGH_PATH, gl, bb)
    print(f"[B1359-2] wrote {ROUGH_PATH} ({ROUGH_PATH.stat().st_size:,} B) | headVerts={new_nverts} (<=8000) | headTris={len(tris_new)} | atlas={A_W}x{A_H} ({len(jpg_bytes):,} B JPEG)")


if __name__ == "__main__":
    main()
