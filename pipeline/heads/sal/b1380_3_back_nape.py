#!/usr/bin/env python3
"""
B1380 (3): Fix back of Sal's rough head (0 extra triangles):
  1. Weld the 6 ripped back-nape UV-seam vertex pairs (3882->3881, 3884->3883,
     4574->4573, 3897->3896, 3894->3893, 4568->4567; gaps 1.74..8.87 mm) so
     the nape slit showing the background/cigar closes, and smooth their
     normals across the seam.
  2. Re-bake the OLD-chart back-nape triangles (removing the small dark piece
     on tri[8885] and replacing the flat pale patches with sal-head.film.glb's
     neck-roll albedo + gentle normal relief).
  3. Re-bake the OLD-chart back top-edge crown triangles (tri[859..1004],
     tri[7890..7900]) directly from sal-head.film.glb so the pale notch at the
     top edge of the back hair matches film seamlessly.
"""
import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

from b1380_2_hair_bake import (
    bilinear_sample,
    compute_tri_tangents,
    load_glb,
    query_film_surface,
    replace_image_buffer,
    write_glb,
)

REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"

# Ripped UV-seam pairs across the back nape (lower-nape vert -> upper-nape anchor)
NAPE_WELD_PAIRS = [
    (3882, 3881),  # 4.80 mm
    (3884, 3883),  # 1.74 mm
    (4574, 4573),  # 2.24 mm
    (3897, 3896),  # 8.87 mm (cigar slit)
    (3894, 3893),  # 5.64 mm
    (4568, 4567),  # 5.24 mm
]


def rasterize_subset(rpos, rnrm, ruv, ridx, tris, W, H):
    rT, rB = compute_tri_tangents(rpos, ruv, ridx)
    py_l, px_l, p3_l, n3_l, t3_l, b3_l = [], [], [], [], [], []
    for ti in tris:
        v0, v1, v2 = ridx[ti]
        uv0, uv1, uv2 = ruv[v0], ruv[v1], ruv[v2]
        x0, y0 = uv0[0] * W, uv0[1] * H
        x1, y1 = uv1[0] * W, uv1[1] * H
        x2, y2 = uv2[0] * W, uv2[1] * H

        xmin = max(0, int(np.floor(min(x0, x1, x2))) - 1)
        xmax = min(W // 2 - 1, int(np.ceil(max(x0, x1, x2))) + 1)
        ymin = max(0, int(np.floor(min(y0, y1, y2))) - 1)
        ymax = min(H - 1, int(np.ceil(max(y0, y1, y2))) + 1)
        if xmax < xmin or ymax < ymin:
            continue

        xs = np.arange(xmin, xmax + 1, dtype=np.float64) + 0.5
        ys = np.arange(ymin, ymax + 1, dtype=np.float64) + 0.5
        gx, gy = np.meshgrid(xs, ys)
        denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(denom) < 1e-12:
            continue
        l0 = ((y1 - y2) * (gx - x2) + (x2 - x1) * (gy - y2)) / denom
        l1 = ((y2 - y0) * (gx - x2) + (x0 - x2) * (gy - y2)) / denom
        l2 = 1.0 - l0 - l1
        # Small 1-pixel pad (-0.18 in bary) for tiny sliver tris like tri[8885]
        inside = (l0 >= -0.05) & (l1 >= -0.05) & (l2 >= -0.05)
        if not np.any(inside):
            continue

        iy, ix = np.where(inside)
        b0 = np.clip(l0[iy, ix], 0.0, 1.0)
        b1 = np.clip(l1[iy, ix], 0.0, 1.0)
        b2 = np.clip(l2[iy, ix], 0.0, 1.0)
        bs = b0 + b1 + b2
        b0 /= bs
        b1 /= bs
        b2 /= bs

        p3d = b0[:, None] * rpos[v0] + b1[:, None] * rpos[v1] + b2[:, None] * rpos[v2]
        n3d = b0[:, None] * rnrm[v0] + b1[:, None] * rnrm[v1] + b2[:, None] * rnrm[v2]
        n3d /= np.maximum(np.linalg.norm(n3d, axis=1, keepdims=True), 1e-12)
        n_pix = len(iy)
        py_l.append(iy + ymin)
        px_l.append(ix + xmin)
        p3_l.append(p3d)
        n3_l.append(n3d)
        t3_l.append(np.repeat(rT[ti : ti + 1], n_pix, axis=0))
        b3_l.append(np.repeat(rB[ti : ti + 1], n_pix, axis=0))

    return (
        np.concatenate(py_l),
        np.concatenate(px_l),
        np.vstack(p3_l),
        np.vstack(n3_l),
        np.vstack(t3_l),
        np.vstack(b3_l),
    )


def dilate_local(img_arr, mask, iters=3):
    H, W, _ = img_arr.shape
    half = W // 2
    out = img_arr.copy()
    m = mask.copy()
    for _ in range(iters):
        acc = np.zeros((H, half, 3), dtype=np.float64)
        cnt = np.zeros((H, half), dtype=np.float64)
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            sy0, sy1 = max(0, -dy), min(H, H - dy)
            dy0, dy1 = max(0, dy), min(H, H + dy)
            sx0, sx1 = max(0, -dx), min(half, half - dx)
            dx0, dx1 = max(0, dx), min(half, half + dx)
            sm = m[sy0:sy1, sx0:sx1]
            acc[dy0:dy1, dx0:dx1] += out[sy0:sy1, sx0:sx1] * sm[:, :, None]
            cnt[dy0:dy1, dx0:dx1] += sm
        fill = (~m[:, :half]) & (cnt > 0)
        if not np.any(fill):
            break
        out[:, :half][fill] = acc[fill] / cnt[fill, None]
        m[:, :half] |= fill
    return out


def main():
    gf, bdf, raf = load_glb(FILM_GLB)
    gr, bdr, rar = load_glb(ROUGH_GLB)

    prim_f = next(
        m["primitives"][0]
        for m in gf["meshes"]
        if gf["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"] > 10000
    )
    fpos = raf(prim_f["attributes"]["POSITION"]).astype(np.float64)
    fnrm = raf(prim_f["attributes"]["NORMAL"]).astype(np.float64)
    fuv = raf(prim_f["attributes"]["TEXCOORD_0"]).astype(np.float64)
    fidx = raf(prim_f["indices"]).reshape(-1, 3)

    bvf_alb = gf["bufferViews"][gf["images"][4]["bufferView"]]
    falb = np.array(
        Image.open(io.BytesIO(bdf[bvf_alb["byteOffset"] : bvf_alb["byteOffset"] + bvf_alb["byteLength"]])).convert("RGB"),
        dtype=np.float64,
    )
    bvf_nrm = gf["bufferViews"][gf["images"][5]["bufferView"]]
    fnrm_tex = np.array(
        Image.open(io.BytesIO(bdf[bvf_nrm["byteOffset"] : bvf_nrm["byteOffset"] + bvf_nrm["byteLength"]])).convert("RGB"),
        dtype=np.float64,
    )

    prim_r = next(m["primitives"][0] for m in gr["meshes"] if m["name"] == "head.001")
    pos_ai = prim_r["attributes"]["POSITION"]
    nrm_ai = prim_r["attributes"]["NORMAL"]
    rpos = rar(pos_ai).astype(np.float64)
    rnrm = rar(nrm_ai).astype(np.float64)
    ruv = rar(prim_r["attributes"]["TEXCOORD_0"]).astype(np.float64)
    ridx = rar(prim_r["indices"]).reshape(-1, 3)

    # 1. Weld the 6 ripped back-nape vertex pairs (0 extra tris)
    for v_src, v_dst in NAPE_WELD_PAIRS:
        d_mm = np.linalg.norm(rpos[v_src] - rpos[v_dst]) * 1000.0
        rpos[v_src] = rpos[v_dst].copy()
        avg_n = rnrm[v_src] + rnrm[v_dst]
        avg_n /= max(np.linalg.norm(avg_n), 1e-12)
        rnrm[v_src] = avg_n
        rnrm[v_dst] = avg_n
        print(f"[B1380-3] welded nape seam v={v_src} -> v={v_dst} (closed {d_mm:.2f} mm rip)")

    # Write updated POSITION and NORMAL back into buffer
    bd_mut = bytearray(bdr)
    for ai, arr in [(pos_ai, rpos.astype(np.float32)), (nrm_ai, rnrm.astype(np.float32))]:
        acc = gr["accessors"][ai]
        bv = gr["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        raw_arr = arr.tobytes()
        bd_mut[off : off + len(raw_arr)] = raw_arr
        if ai == pos_ai:
            acc["min"] = arr.min(axis=0).tolist()
            acc["max"] = arr.max(axis=0).tolist()
    bdr = bytes(bd_mut)

    # Build film triangle tree (exclude black gutter only)
    f_tri_uv_cen = fuv[fidx].mean(axis=1)
    f_tri_col = bilinear_sample(falb, f_tri_uv_cen[:, 0], f_tri_uv_cen[:, 1])
    f_tri_lum = 0.299 * f_tri_col[:, 0] + 0.587 * f_tri_col[:, 1] + 0.114 * f_tri_col[:, 2]
    valid_f = f_tri_lum >= 25.0
    fidx_v = fidx[valid_f]
    fA = fpos[fidx_v[:, 0]]
    fB = fpos[fidx_v[:, 1]]
    fC = fpos[fidx_v[:, 2]]
    fFN = np.cross(fB - fA, fC - fA)
    fFN /= np.maximum(np.linalg.norm(fFN, axis=1, keepdims=True), 1e-12)
    fT, fB_tan = compute_tri_tangents(fpos, fuv, fidx_v)
    f_tree = cKDTree((fA + fB + fC) / 3.0)

    # Select OLD-chart triangles on:
    #   (a) back nape: z < -0.10, y < -0.065, u < 0.499 (covers tri[8885], 1019..1041, 8886..8906, 629..637, 7931..7941)
    #   (b) back top-edge crown: z < -0.125, y in [0.035, 0.085], |x| < 0.065, u < 0.499 (covers tri[859..1004], 7890..7900)
    rcen = rpos[ridx].mean(axis=1)
    is_old = ruv[ridx, 0].max(axis=1) < 0.499
    nape_tris = np.where(is_old & (rcen[:, 2] < -0.10) & (rcen[:, 1] < -0.065))[0]
    top_tris = np.where(
        is_old
        & (rcen[:, 2] < -0.125)
        & (rcen[:, 1] > 0.035)
        & (rcen[:, 1] < 0.085)
        & (np.abs(rcen[:, 0]) < 0.065)
    )[0]
    target_tris = np.unique(np.concatenate([nape_tris, top_tris]))
    print(
        f"[B1380-3] re-baking {len(nape_tris)} OLD-chart back-nape tris + "
        f"{len(top_tris)} OLD-chart back-top-edge tris = {len(target_tris)} tris"
    )

    bvr_alb = gr["bufferViews"][gr["images"][2]["bufferView"]]
    ralb = np.array(
        Image.open(io.BytesIO(bdr[bvr_alb["byteOffset"] : bvr_alb["byteOffset"] + bvr_alb["byteLength"]])).convert("RGB"),
        dtype=np.float64,
    )
    bvr_nrm = gr["bufferViews"][gr["images"][5]["bufferView"]]
    rnrm_tex = np.array(
        Image.open(io.BytesIO(bdr[bvr_nrm["byteOffset"] : bvr_nrm["byteOffset"] + bvr_nrm["byteLength"]])).convert("RGB"),
        dtype=np.float64,
    )

    # 2. Albedo bake (2048x2048) on target OLD-chart tris
    py_a, px_a, p3d_a, n3d_a, _, _ = rasterize_subset(rpos, rnrm, ruv, ridx, target_tris, 2048, 2048)
    bt_a, bb_a = query_film_surface(p3d_a, n3d_a, f_tree, fA, fB, fC, fFN, K=24)
    bb_a = bb_a * 0.88 + 0.04
    ft_a = fidx_v[bt_a]
    fuv_a = (
        bb_a[:, 0:1] * fuv[ft_a[:, 0]]
        + bb_a[:, 1:2] * fuv[ft_a[:, 1]]
        + bb_a[:, 2:3] * fuv[ft_a[:, 2]]
    )
    col_a = bilinear_sample(falb, fuv_a[:, 0], fuv_a[:, 1])

    new_alb = ralb.copy()
    mask_a = np.zeros((2048, 2048), dtype=bool)
    new_alb[py_a, px_a] = col_a
    mask_a[py_a, px_a] = True
    new_alb = dilate_local(new_alb, mask_a, iters=3)

    # 3. Normal bake (1024x1024) on target OLD-chart tris (gentle 0.35 strength on neck rolls, 0.12 on smooth crown)
    py_n, px_n, p3d_n, n3d_n, t3d_n, b3d_n = rasterize_subset(rpos, rnrm, ruv, ridx, target_tris, 1024, 1024)
    bt_n, bb_n = query_film_surface(p3d_n, n3d_n, f_tree, fA, fB, fC, fFN, K=24)
    ft_n = fidx_v[bt_n]
    fuv_n = (
        bb_n[:, 0:1] * fuv[ft_n[:, 0]]
        + bb_n[:, 1:2] * fuv[ft_n[:, 1]]
        + bb_n[:, 2:3] * fuv[ft_n[:, 2]]
    )
    fn_interp = (
        bb_n[:, 0:1] * fnrm[ft_n[:, 0]]
        + bb_n[:, 1:2] * fnrm[ft_n[:, 1]]
        + bb_n[:, 2:3] * fnrm[ft_n[:, 2]]
    )
    fn_interp /= np.maximum(np.linalg.norm(fn_interp, axis=1, keepdims=True), 1e-12)
    ft_vec = fT[bt_n] - np.sum(fT[bt_n] * fn_interp, axis=1, keepdims=True) * fn_interp
    ft_vec /= np.maximum(np.linalg.norm(ft_vec, axis=1, keepdims=True), 1e-12)
    fb_vec = fB_tan[bt_n] - np.sum(fB_tan[bt_n] * fn_interp, axis=1, keepdims=True) * fn_interp
    fb_vec -= np.sum(fb_vec * ft_vec, axis=1, keepdims=True) * ft_vec
    fb_vec /= np.maximum(np.linalg.norm(fb_vec, axis=1, keepdims=True), 1e-12)

    fn_rgb = bilinear_sample(fnrm_tex, fuv_n[:, 0], fuv_n[:, 1])
    fn_ts = fn_rgb / 127.5 - 1.0
    fn_ts /= np.maximum(np.linalg.norm(fn_ts, axis=1, keepdims=True), 1e-12)
    n_world = fn_ts[:, 0:1] * ft_vec + fn_ts[:, 1:2] * fb_vec + fn_ts[:, 2:3] * fn_interp
    n_world /= np.maximum(np.linalg.norm(n_world, axis=1, keepdims=True), 1e-12)

    rt_vec = t3d_n - np.sum(t3d_n * n3d_n, axis=1, keepdims=True) * n3d_n
    rt_vec /= np.maximum(np.linalg.norm(rt_vec, axis=1, keepdims=True), 1e-12)
    rb_vec = b3d_n - np.sum(b3d_n * n3d_n, axis=1, keepdims=True) * n3d_n
    rb_vec -= np.sum(rb_vec * rt_vec, axis=1, keepdims=True) * rt_vec
    rb_vec /= np.maximum(np.linalg.norm(rb_vec, axis=1, keepdims=True), 1e-12)

    nx = np.sum(n_world * rt_vec, axis=1)
    ny = np.sum(n_world * rb_vec, axis=1)
    nz = np.maximum(np.sum(n_world * n3d_n, axis=1), 0.4)
    strength = np.where(p3d_n[:, 1] < -0.06, 0.35, 0.15)
    nx *= strength
    ny *= strength
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    n_enc = np.clip(np.stack([nx / nlen, ny / nlen, nz / nlen], axis=-1) * 127.5 + 127.5, 0.0, 255.0)

    new_nrm = rnrm_tex.copy()
    mask_n = np.zeros((1024, 1024), dtype=bool)
    new_nrm[py_n, px_n] = n_enc
    mask_n[py_n, px_n] = True
    new_nrm = dilate_local(new_nrm, mask_n, iters=2)

    buf_a = io.BytesIO()
    Image.fromarray(np.clip(np.round(new_alb), 0, 255).astype(np.uint8)).save(
        buf_a, format="JPEG", quality=92, subsampling=0
    )
    buf_n = io.BytesIO()
    Image.fromarray(np.clip(np.round(new_nrm), 0, 255).astype(np.uint8)).save(
        buf_n, format="PNG", optimize=True
    )

    new_bd = replace_image_buffer(gr, bdr, 2, buf_a.getvalue(), "image/jpeg")
    new_bd = replace_image_buffer(gr, new_bd, 5, buf_n.getvalue(), "image/png")
    write_glb(gr, new_bd, ROUGH_GLB)
    print(
        f"[B1380-3] baked {len(py_a):,} albedo px + {len(py_n):,} normal px | "
        f"wrote {ROUGH_GLB} ({ROUGH_GLB.stat().st_size:,} B)"
    )


if __name__ == "__main__":
    main()
