#!/usr/bin/env python3
"""
B1380 (2): Re-bake Sal rough hair (1,233 new-chart triangles, u >= 0.5) at the
atlas's own 2.25 texels/mm with:
  1. Normal-aware closest-point-on-film-triangle albedo bake (2048x2048) —
     no IDW blur, preserves B1380 (1) crown-gutter exclusion, and penalizes
     back-facing/crevice film triangles (dot(N_rough, N_film) < 0.25) so ear
     and temple hairline triangles do not pick up occluded dark blotches.
  2. Tangent-space normal map bake onto the right half (u >= 0.5) of
     sal_normal_rough (images[5], 1024x1024, PNG) from sal-head.film.glb's
     combined world-space normal (film geometry normal perturbed by
     sal_normal_film), restoring the 3D comb-stroke grooves above both ears
     at zero extra triangles.
"""
import io
import json
import struct
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    bd = raw[20 + jlen + 8 :]

    def ra(ai):
        acc = g["accessors"][ai]
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        dt = {
            5120: np.int8,
            5121: np.uint8,
            5122: np.int16,
            5123: np.uint16,
            5125: np.uint32,
            5126: np.float32,
        }[acc["componentType"]]
        nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
        a = np.frombuffer(bd, dtype=dt, count=acc["count"] * nc, offset=off).copy()
        return a.reshape(acc["count"], nc) if nc > 1 else a

    return g, bd, ra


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


def replace_image_buffer(g: dict, bd: bytes, img_idx: int, new_bytes: bytes, mime: str):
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

    new_bd = bd[:old_off] + padded_new + bd[old_off + old_span :]
    old_bv["byteLength"] = new_len
    g["images"][img_idx]["mimeType"] = mime
    for i, bv in enumerate(g["bufferViews"]):
        if i != bv_idx and bv["byteOffset"] >= old_end:
            bv["byteOffset"] += delta
    g["buffers"][0]["byteLength"] = len(new_bd)
    return new_bd


def closest_point_on_triangles_batch(P, A, B, C):
    """Exact closest point on K triangles for N query points.
    P: (N, 3), A/B/C: (N, K, 3) -> returns (dist2 (N,K), bary (N,K,3)).
    """
    P_ = P[:, None, :]
    ab = B - A
    ac = C - A
    ap = P_ - A

    d1 = np.sum(ab * ap, axis=-1)
    d2 = np.sum(ac * ap, axis=-1)

    bp = P_ - B
    d3 = np.sum(ab * bp, axis=-1)
    d4 = np.sum(ac * bp, axis=-1)

    cp = P_ - C
    d5 = np.sum(ab * cp, axis=-1)
    d6 = np.sum(ac * cp, axis=-1)

    vc = d1 * d4 - d3 * d2
    vb = d5 * d2 - d1 * d6
    va = d3 * d6 - d5 * d4

    denom_int = va + vb + vc
    safe_di = np.where(np.abs(denom_int) > 1e-20, denom_int, 1.0)
    w_int = vc / safe_di
    v_int = vb / safe_di
    u_int = 1.0 - v_int - w_int

    s_ab = np.clip(d1 / np.where(np.abs(d1 - d3) > 1e-20, d1 - d3, 1.0), 0.0, 1.0)
    s_ac = np.clip(d2 / np.where(np.abs(d2 - d6) > 1e-20, d2 - d6, 1.0), 0.0, 1.0)
    denom_bc = (d4 - d3) + (d5 - d6)
    s_bc = np.clip((d4 - d3) / np.where(np.abs(denom_bc) > 1e-20, denom_bc, 1.0), 0.0, 1.0)

    rA = (d1 <= 0.0) & (d2 <= 0.0)
    rB = (d3 >= 0.0) & (d4 <= d3)
    rC = (d6 >= 0.0) & (d5 <= d6)
    rAB = (vc <= 0.0) & (d1 >= 0.0) & (d3 <= 0.0)
    rAC = (vb <= 0.0) & (d2 >= 0.0) & (d6 <= 0.0)
    rBC = (va <= 0.0) & ((d4 - d3) >= 0.0) & ((d5 - d6) >= 0.0)

    u = u_int.copy()
    v = v_int.copy()
    w = w_int.copy()

    def assign(mask, uu, vv, ww):
        nonlocal u, v, w
        u = np.where(mask, uu, u)
        v = np.where(mask, vv, v)
        w = np.where(mask, ww, w)

    assign(rBC, 0.0, 1.0 - s_bc, s_bc)
    assign(rAC, 1.0 - s_ac, 0.0, s_ac)
    assign(rAB, 1.0 - s_ab, s_ab, 0.0)
    assign(rC, 0.0, 0.0, 1.0)
    assign(rB, 0.0, 1.0, 0.0)
    assign(rA, 1.0, 0.0, 0.0)

    Q = u[..., None] * A + v[..., None] * B + w[..., None] * C
    diff = P_ - Q
    dist2 = np.sum(diff * diff, axis=-1)
    bary = np.stack([u, v, w], axis=-1)
    return dist2, bary


def bilinear_sample(img_arr, u, v):
    H, W, _ = img_arr.shape
    x = np.clip(u * W - 0.5, 0.0, W - 1.0001)
    y = np.clip(v * H - 0.5, 0.0, H - 1.0001)
    x0 = np.floor(x).astype(np.int32)
    y0 = np.floor(y).astype(np.int32)
    x1 = np.minimum(x0 + 1, W - 1)
    y1 = np.minimum(y0 + 1, H - 1)
    fx = (x - x0)[:, None]
    fy = (y - y0)[:, None]
    c00 = img_arr[y0, x0]
    c10 = img_arr[y0, x1]
    c01 = img_arr[y1, x0]
    c11 = img_arr[y1, x1]
    return (
        c00 * (1 - fx) * (1 - fy)
        + c10 * fx * (1 - fy)
        + c01 * (1 - fx) * fy
        + c11 * fx * fy
    )


def compute_tri_tangents(pos, uv, idx):
    """Per-triangle (T, B) matching glTF / Three.js perturbNormal2Arb:
    T along +u, B along +v."""
    p0 = pos[idx[:, 0]]
    p1 = pos[idx[:, 1]]
    p2 = pos[idx[:, 2]]
    u0 = uv[idx[:, 0]]
    u1 = uv[idx[:, 1]]
    u2 = uv[idx[:, 2]]
    e1 = p1 - p0
    e2 = p2 - p0
    du1 = u1 - u0
    du2 = u2 - u0
    det = du1[:, 0] * du2[:, 1] - du2[:, 0] * du1[:, 1]
    safe = np.where(np.abs(det) > 1e-12, det, 1.0)[:, None]
    T = (du2[:, 1:2] * e1 - du1[:, 1:2] * e2) / safe
    B = (-du2[:, 0:1] * e1 + du1[:, 0:1] * e2) / safe
    Tn = np.linalg.norm(T, axis=1, keepdims=True)
    Bn = np.linalg.norm(B, axis=1, keepdims=True)
    T = T / np.where(Tn > 1e-12, Tn, 1.0)
    B = B / np.where(Bn > 1e-12, Bn, 1.0)
    return T, B


def rasterize_chart(rpos, rnrm, ruv, ridx, new_tris, W, H):
    """Rasterize new-chart triangles at (W, H), returning pixel coords, 3D pos,
    interpolated vertex normal, and triangle index."""
    rT, rB = compute_tri_tangents(rpos, ruv, ridx)
    px_y_list, px_x_list, p3d_list, n3d_list, t3d_list, b3d_list = [], [], [], [], [], []
    for ti in new_tris:
        v0, v1, v2 = ridx[ti]
        uv0, uv1, uv2 = ruv[v0], ruv[v1], ruv[v2]
        x0, y0 = uv0[0] * W, uv0[1] * H
        x1, y1 = uv1[0] * W, uv1[1] * H
        x2, y2 = uv2[0] * W, uv2[1] * H

        xmin = max(W // 2, int(np.floor(min(x0, x1, x2))))
        xmax = min(W - 1, int(np.ceil(max(x0, x1, x2))))
        ymin = max(0, int(np.floor(min(y0, y1, y2))))
        ymax = min(H - 1, int(np.ceil(max(y0, y1, y2))))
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
        inside = (l0 >= -1e-4) & (l1 >= -1e-4) & (l2 >= -1e-4)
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
        px_y_list.append(iy + ymin)
        px_x_list.append(ix + xmin)
        p3d_list.append(p3d)
        n3d_list.append(n3d)
        t3d_list.append(np.repeat(rT[ti : ti + 1], n_pix, axis=0))
        b3d_list.append(np.repeat(rB[ti : ti + 1], n_pix, axis=0))

    return (
        np.concatenate(px_y_list),
        np.concatenate(px_x_list),
        np.vstack(p3d_list),
        np.vstack(n3d_list),
        np.vstack(t3d_list),
        np.vstack(b3d_list),
    )


def dilate_right_half(img_arr, mask, iters=12):
    H, W, _ = img_arr.shape
    half = W // 2
    out = img_arr.copy()
    m = mask.copy()
    for _ in range(iters):
        acc = np.zeros_like(out[:, half:, :], dtype=np.float64)
        cnt = np.zeros((H, W - half), dtype=np.float64)
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]:
            src_y0 = max(0, -dy)
            src_y1 = min(H, H - dy)
            dst_y0 = max(0, dy)
            dst_y1 = min(H, H + dy)
            src_x0 = max(0, -dx)
            src_x1 = min(W - half, W - half - dx)
            dst_x0 = max(0, dx)
            dst_x1 = min(W - half, W - half + dx)
            sm = m[src_y0:src_y1, half + src_x0 : half + src_x1]
            acc[dst_y0:dst_y1, dst_x0:dst_x1] += (
                out[src_y0:src_y1, half + src_x0 : half + src_x1] * sm[:, :, None]
            )
            cnt[dst_y0:dst_y1, dst_x0:dst_x1] += sm
        fill = (~m[:, half:]) & (cnt > 0)
        if not np.any(fill):
            break
        out[:, half:][fill] = acc[fill] / cnt[fill, None]
        m[:, half:] |= fill
    return out


def query_film_surface(pts, nrms, f_tree, fA, fB, fC, fFN, K=24):
    """Normal-aware closest-point-on-film-triangle query.
    Penalizes film triangles whose face normal disagrees with rough normal (dot < 0.25)
    so ear-helix / temple-crevice triangles never grab back-facing dark hair texels."""
    N = len(pts)
    best_tri = np.empty(N, dtype=np.int32)
    best_bary = np.empty((N, 3), dtype=np.float64)
    CHUNK = 16384
    for s in range(0, N, CHUNK):
        e = min(N, s + CHUNK)
        _, cand = f_tree.query(pts[s:e], k=K)
        d2, bary = closest_point_on_triangles_batch(
            pts[s:e], fA[cand], fB[cand], fC[cand]
        )
        # Normal alignment score
        dots = np.sum(nrms[s:e, None, :] * fFN[cand], axis=-1)
        # Add (0.010 m)^2 penalty when dot < 0.25
        score = d2 + np.where(dots < 0.25, 1e-4, 0.0)
        pick = np.argmin(score, axis=1)
        rows = np.arange(e - s)
        best_tri[s:e] = cand[rows, pick]
        best_bary[s:e] = bary[rows, pick]
    return best_tri, best_bary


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
    rpos = rar(prim_r["attributes"]["POSITION"]).astype(np.float64)
    rnrm = rar(prim_r["attributes"]["NORMAL"]).astype(np.float64)
    ruv = rar(prim_r["attributes"]["TEXCOORD_0"]).astype(np.float64)
    ridx = rar(prim_r["indices"]).reshape(-1, 3)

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

    # Filter film triangles (same B1380-1 crown-gutter border exclusion)
    f_tri_uv_cen = fuv[fidx].mean(axis=1)
    f_tri_col = bilinear_sample(falb, f_tri_uv_cen[:, 0], f_tri_uv_cen[:, 1])
    f_tri_lum = 0.299 * f_tri_col[:, 0] + 0.587 * f_tri_col[:, 1] + 0.114 * f_tri_col[:, 2]
    f_tri_cen = fpos[fidx].mean(axis=1)

    uv_q = np.round(fuv * 4096).astype(np.int64)
    uv_ec = Counter()
    tri_uv_edges = []
    for ti in range(len(fidx)):
        a, b, c = fidx[ti]
        pa, pb, pc = (int(uv_q[a, 0]), int(uv_q[a, 1])), (int(uv_q[b, 0]), int(uv_q[b, 1])), (int(uv_q[c, 0]), int(uv_q[c, 1]))
        es = [
            (pa, pb) if pa < pb else (pb, pa),
            (pb, pc) if pb < pc else (pc, pb),
            (pc, pa) if pc < pa else (pa, pc),
        ]
        tri_uv_edges.append(es)
        for e in es:
            uv_ec[e] += 1
    is_uv_border = np.array([any(uv_ec[e] == 1 for e in es) for es in tri_uv_edges], dtype=bool)
    c_uv = fuv[fidx]
    c_col = bilinear_sample(falb, c_uv[:, :, 0].ravel(), c_uv[:, :, 1].ravel()).reshape(-1, 3, 3)
    c_lum = 0.299 * c_col[:, :, 0] + 0.587 * c_col[:, :, 1] + 0.114 * c_col[:, :, 2]
    min_c_lum = c_lum.min(axis=1)
    max_c_lum = c_lum.max(axis=1)
    crown_gutter_border = (
        (f_tri_cen[:, 1] > 0.055)
        & (f_tri_cen[:, 2] > -0.105)
        & ((is_uv_border & (min_c_lum < 145.0)) | ((min_c_lum < 140.0) & (max_c_lum > 145.0)))
    )
    valid_f = (f_tri_lum >= 25.0) & (~crown_gutter_border)
    fidx_v = fidx[valid_f]
    fA = fpos[fidx_v[:, 0]]
    fB = fpos[fidx_v[:, 1]]
    fC = fpos[fidx_v[:, 2]]
    fFN = np.cross(fB - fA, fC - fA)
    fFN /= np.maximum(np.linalg.norm(fFN, axis=1, keepdims=True), 1e-12)
    fT, fB_tan = compute_tri_tangents(fpos, fuv, fidx_v)
    f_cen_v = (fA + fB + fC) / 3.0
    f_tree = cKDTree(f_cen_v)

    new_tris = np.where(ruv[ridx, 0].min(axis=1) >= 0.49)[0]
    print(f"[B1380-2] baking {len(new_tris)} new-chart tris (albedo 2048x2048 + normal 1024x1024)")

    # 1. ALBEDO (2048x2048) — normal-aware barycentric film-triangle sampling
    py_a, px_a, p3d_a, n3d_a, _, _ = rasterize_chart(rpos, rnrm, ruv, ridx, new_tris, 2048, 2048)
    print(f"[B1380-2] albedo texels: {len(py_a):,}")
    bt_a, bb_a = query_film_surface(p3d_a, n3d_a, f_tree, fA, fB, fC, fFN, K=24)
    INSET = 0.12
    bb_a = bb_a * (1.0 - INSET) + (INSET / 3.0)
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
    new_alb = dilate_right_half(new_alb, mask_a, iters=12)

    # 2. NORMAL MAP (1024x1024) — combine film vertex normal + sal_normal_film,
    #    then project into rough mesh's tangent space (T_rough, B_rough, N_rough)
    py_n, px_n, p3d_n, n3d_n, t3d_n, b3d_n = rasterize_chart(rpos, rnrm, ruv, ridx, new_tris, 1024, 1024)
    print(f"[B1380-2] normal texels: {len(py_n):,}")
    bt_n, bb_n = query_film_surface(p3d_n, n3d_n, f_tree, fA, fB, fC, fFN, K=24)
    ft_n = fidx_v[bt_n]
    fuv_n = (
        bb_n[:, 0:1] * fuv[ft_n[:, 0]]
        + bb_n[:, 1:2] * fuv[ft_n[:, 1]]
        + bb_n[:, 2:3] * fuv[ft_n[:, 2]]
    )
    # Film interpolated vertex normal
    fn_interp = (
        bb_n[:, 0:1] * fnrm[ft_n[:, 0]]
        + bb_n[:, 1:2] * fnrm[ft_n[:, 1]]
        + bb_n[:, 2:3] * fnrm[ft_n[:, 2]]
    )
    fn_interp /= np.maximum(np.linalg.norm(fn_interp, axis=1, keepdims=True), 1e-12)
    # Orthonormalize film T, B against fn_interp
    ft_vec = fT[bt_n]
    ft_vec = ft_vec - np.sum(ft_vec * fn_interp, axis=1, keepdims=True) * fn_interp
    ft_vec /= np.maximum(np.linalg.norm(ft_vec, axis=1, keepdims=True), 1e-12)
    fb_vec = fB_tan[bt_n]
    fb_vec = fb_vec - np.sum(fb_vec * fn_interp, axis=1, keepdims=True) * fn_interp
    fb_vec = fb_vec - np.sum(fb_vec * ft_vec, axis=1, keepdims=True) * ft_vec
    fb_vec /= np.maximum(np.linalg.norm(fb_vec, axis=1, keepdims=True), 1e-12)

    # Sample sal_normal_film and decode tangent-space normal [-1, 1]
    fn_rgb = bilinear_sample(fnrm_tex, fuv_n[:, 0], fuv_n[:, 1])
    fn_ts = fn_rgb / 127.5 - 1.0
    fn_ts /= np.maximum(np.linalg.norm(fn_ts, axis=1, keepdims=True), 1e-12)

    # World-space normal on film surface (combines film sculpted geometry + film normal map)
    n_world = (
        fn_ts[:, 0:1] * ft_vec
        + fn_ts[:, 1:2] * fb_vec
        + fn_ts[:, 2:3] * fn_interp
    )
    n_world /= np.maximum(np.linalg.norm(n_world, axis=1, keepdims=True), 1e-12)

    # Orthonormalize rough tangent frame (T_rough, B_rough, N_rough)
    rt_vec = t3d_n - np.sum(t3d_n * n3d_n, axis=1, keepdims=True) * n3d_n
    rt_vec /= np.maximum(np.linalg.norm(rt_vec, axis=1, keepdims=True), 1e-12)
    rb_vec = b3d_n - np.sum(b3d_n * n3d_n, axis=1, keepdims=True) * n3d_n
    rb_vec = rb_vec - np.sum(rb_vec * rt_vec, axis=1, keepdims=True) * rt_vec
    rb_vec /= np.maximum(np.linalg.norm(rb_vec, axis=1, keepdims=True), 1e-12)

    # Project n_world into rough tangent space
    nx = np.sum(n_world * rt_vec, axis=1)
    ny = np.sum(n_world * rb_vec, axis=1)
    nz = np.sum(n_world * n3d_n, axis=1)
    nz = np.maximum(nz, 0.35)

    # Attenuate tangent perturbation for rough's 0.543 scalar roughness (film has a
    # matte ~0.95 roughness map on hair) and fade smoothly on skin texels outside
    # the hairline so the new-chart boundary blends cleanly into the old skin chart.
    col_n = bilinear_sample(falb, fuv_n[:, 0], fuv_n[:, 1])
    lum_n = 0.299 * col_n[:, 0] + 0.587 * col_n[:, 1] + 0.114 * col_n[:, 2]
    # hair (lum <= 100) -> 0.50; skin (lum >= 140) -> 0.12
    t_skin = np.clip((lum_n - 100.0) / 40.0, 0.0, 1.0)
    strength = 0.50 * (1.0 - t_skin) + 0.12 * t_skin
    nx = nx * strength
    ny = ny * strength
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx /= nlen
    ny /= nlen
    nz /= nlen

    n_enc = np.stack([nx, ny, nz], axis=-1) * 127.5 + 127.5
    n_enc = np.clip(n_enc, 0.0, 255.0)

    new_nrm = rnrm_tex.copy()
    # Initialize right half to neutral (128, 128, 255) before writing baked texels
    new_nrm[:, 512:, 0] = 128.0
    new_nrm[:, 512:, 1] = 128.0
    new_nrm[:, 512:, 2] = 255.0
    mask_n = np.zeros((1024, 1024), dtype=bool)
    new_nrm[py_n, px_n] = n_enc
    mask_n[py_n, px_n] = True
    new_nrm = dilate_right_half(new_nrm, mask_n, iters=8)

    # Encode albedo (JPEG q=92) and normal (PNG)
    buf_a = io.BytesIO()
    Image.fromarray(np.clip(np.round(new_alb), 0, 255).astype(np.uint8)).save(
        buf_a, format="JPEG", quality=92, subsampling=0
    )
    alb_bytes = buf_a.getvalue()

    buf_n = io.BytesIO()
    Image.fromarray(np.clip(np.round(new_nrm), 0, 255).astype(np.uint8)).save(
        buf_n, format="PNG", optimize=True
    )
    nrm_bytes = buf_n.getvalue()

    print(
        f"[B1380-2] albedo JPEG: {len(alb_bytes):,} B | normal PNG: {len(nrm_bytes):,} B "
        f"| right-half normal std={new_nrm[:,512:].std(axis=(0,1)).round(1)}"
    )

    new_bd = replace_image_buffer(gr, bdr, 2, alb_bytes, "image/jpeg")
    new_bd = replace_image_buffer(gr, new_bd, 5, nrm_bytes, "image/png")
    write_glb(gr, new_bd, ROUGH_GLB)
    print(f"[B1380-2] wrote {ROUGH_GLB} ({ROUGH_GLB.stat().st_size:,} B)")


if __name__ == "__main__":
    main()
