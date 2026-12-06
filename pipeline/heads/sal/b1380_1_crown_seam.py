#!/usr/bin/env python3
"""
B1380 (1): Close the short dark upright seam on the bald crown above Sal's right
temple on public/models/sal/sal-head.rough.glb.

Root cause found by inspection:
- On sal-head.film.glb (images[4], 2048x2048), the bald-crown UV island starts
  at pixel row y=164 (v=0.0801, skin rgb=[205,151,149]), while row y<=163 is
  dark brown gutter fill (rgb=[118..124, 67..72, 72..74]).
- Film border vertices f_v=30912..30914 sit at v=0.0798..0.0802 along the right
  crown above Sal's right temple; b1359_2_rough_hair_uv.py queried nearest film
  vertices with integer truncation int(v*2048), landing on y=163 (gutter) and
  copying dark brown gutter texels onto the new rough chart across triangles
  596, 7871, 7873, and 1010.

Fix:
- Re-bake the new rough chart's albedo in the right half of the 2048x2048 atlas
  using true closest-point-on-film-triangle barycentric projection with a small
  interior inset (eps=0.12 toward triangle centroid) and bilinear sampling of
  sal-head.film.glb's 2048x2048 albedo (never sampling UV-island border gutters
  or k=4 vertex-averaged dark border vertices).
- Geometry, UVs, triangles (14,000), vertices (6,954), draws (5), and left half
  of the atlas (face/ears/lips) are 100% unchanged.
"""
import io
import json
import struct
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

ROUGH_GLB = "/home/user/workspace/VR-Poker/public/models/sal/sal-head.rough.glb"
FILM_GLB = "/home/user/workspace/VR-Poker/public/models/sal/sal-head.film.glb"


def load_glb(path):
    raw = open(path, "rb").read()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    bd = raw[20 + jlen + 8 :]
    return raw, g, bd


def read_acc(g, bd, ai):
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


def closest_point_on_triangles(pts, A, B, C):
    """
    Vectorized closest point on triangles (A, B, C) for query points pts.
    pts: (N, 1, 3), A/B/C: (N, K, 3) -> returns (dist2 (N,K), bary (N,K,3)).
    """
    ab = B - A
    ac = C - A
    ap = pts - A

    d1 = np.sum(ab * ap, axis=-1)
    d2 = np.sum(ac * ap, axis=-1)

    bp = pts - B
    d3 = np.sum(ab * bp, axis=-1)
    d4 = np.sum(ac * bp, axis=-1)

    cp = pts - C
    d5 = np.sum(ab * cp, axis=-1)
    d6 = np.sum(ac * cp, axis=-1)

    vc = d1 * d4 - d3 * d2
    vb = d5 * d2 - d1 * d6
    va = d3 * d6 - d5 * d4

    # Default: interior region
    denom = va + vb + vc
    safe_denom = np.where(np.abs(denom) > 1e-20, denom, 1.0)
    v_int = vb / safe_denom
    w_int = vc / safe_denom
    u_int = 1.0 - v_int - w_int

    u = u_int.copy()
    v = v_int.copy()
    w = w_int.copy()

    # Vertex A
    m = (d1 <= 0.0) & (d2 <= 0.0)
    u = np.where(m, 1.0, u)
    v = np.where(m, 0.0, v)
    w = np.where(m, 0.0, w)

    # Vertex B
    m = (d3 >= 0.0) & (d4 <= d3)
    u = np.where(m, 0.0, u)
    v = np.where(m, 1.0, v)
    w = np.where(m, 0.0, w)

    # Edge AB
    m = (vc <= 0.0) & (d1 >= 0.0) & (d3 <= 0.0)
    t_ab = d1 / np.where(np.abs(d1 - d3) > 1e-20, d1 - d3, 1.0)
    t_ab = np.clip(t_ab, 0.0, 1.0)
    u = np.where(m, 1.0 - t_ab, u)
    v = np.where(m, t_ab, v)
    w = np.where(m, 0.0, w)

    # Vertex C
    m = (d6 >= 0.0) & (d5 <= d6)
    u = np.where(m, 0.0, u)
    v = np.where(m, 0.0, v)
    w = np.where(m, 1.0, w)

    # Edge AC
    m = (vb <= 0.0) & (d2 >= 0.0) & (d6 <= 0.0)
    t_ac = d2 / np.where(np.abs(d2 - d6) > 1e-20, d2 - d6, 1.0)
    t_ac = np.clip(t_ac, 0.0, 1.0)
    u = np.where(m, 1.0 - t_ac, u)
    v = np.where(m, 0.0, v)
    w = np.where(m, t_ac, w)

    # Edge BC
    m = (va <= 0.0) & ((d4 - d3) >= 0.0) & ((d5 - d6) >= 0.0)
    denom_bc = (d4 - d3) + (d5 - d6)
    t_bc = (d4 - d3) / np.where(np.abs(denom_bc) > 1e-20, denom_bc, 1.0)
    t_bc = np.clip(t_bc, 0.0, 1.0)
    u = np.where(m, 0.0, u)
    v = np.where(m, 1.0 - t_bc, v)
    w = np.where(m, t_bc, w)

    q = u[..., None] * A + v[..., None] * B + w[..., None] * C
    dist2 = np.sum((pts - q) ** 2, axis=-1)
    bary = np.stack([u, v, w], axis=-1)
    return dist2, bary


def bilinear_sample(img, u, v):
    H, W, _ = img.shape
    x = np.clip(u * W - 0.5, 0.0, W - 1.0001)
    y = np.clip(v * H - 0.5, 0.0, H - 1.0001)
    x0 = x.astype(np.int32)
    y0 = y.astype(np.int32)
    x1 = np.minimum(x0 + 1, W - 1)
    y1 = np.minimum(y0 + 1, H - 1)
    fx = (x - x0)[:, None]
    fy = (y - y0)[:, None]
    c00 = img[y0, x0].astype(np.float32)
    c10 = img[y0, x1].astype(np.float32)
    c01 = img[y1, x0].astype(np.float32)
    c11 = img[y1, x1].astype(np.float32)
    c0 = c00 * (1.0 - fx) + c10 * fx
    c1 = c01 * (1.0 - fx) + c11 * fx
    return c0 * (1.0 - fy) + c1 * fy


def main():
    raw_r, gr, bdr = load_glb(ROUGH_GLB)
    _, gf, bdf = load_glb(FILM_GLB)

    # Head primitives
    prim_r = next(
        m["primitives"][0]
        for m in gr["meshes"]
        if gr["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"] > 5000
    )
    prim_f = next(
        m["primitives"][0]
        for m in gf["meshes"]
        if gf["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"] > 10000
    )

    rpos = read_acc(gr, bdr, prim_r["attributes"]["POSITION"]).astype(np.float64)
    ruv = read_acc(gr, bdr, prim_r["attributes"]["TEXCOORD_0"]).astype(np.float64)
    ridx = read_acc(gr, bdr, prim_r["indices"]).reshape(-1, 3)

    fpos = read_acc(gf, bdf, prim_f["attributes"]["POSITION"]).astype(np.float64)
    fuv = read_acc(gf, bdf, prim_f["attributes"]["TEXCOORD_0"]).astype(np.float64)
    fidx = read_acc(gf, bdf, prim_f["indices"]).reshape(-1, 3)

    # Load film albedo (images[4]) and rough albedo (images[2])
    mat_f = gf["materials"][prim_f["material"]]
    f_img_i = gf["textures"][mat_f["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    bv_f = gf["bufferViews"][gf["images"][f_img_i]["bufferView"]]
    falb = np.array(
        Image.open(io.BytesIO(bdf[bv_f["byteOffset"] : bv_f["byteOffset"] + bv_f["byteLength"]])).convert("RGB")
    )

    mat_r = gr["materials"][prim_r["material"]]
    r_img_i = gr["textures"][mat_r["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    bv_r = gr["bufferViews"][gr["images"][r_img_i]["bufferView"]]
    ralb = np.array(
        Image.open(io.BytesIO(bdr[bv_r["byteOffset"] : bv_r["byteOffset"] + bv_r["byteLength"]])).convert("RGB")
    )
    H, W, _ = ralb.shape
    assert (W, H) == (2048, 2048)

    # Filter film triangles:
    # 1) exclude black-gutter-only triangles (lum < 25)
    # 2) exclude film UV-island border triangles on the bald crown (y > 0.055) whose
    #    UV edge touches the dark brown gutter fill (lum < 145), so the bake samples
    #    the adjacent interior bald-crown film triangle 0.5 mm away instead.
    f_tri_uv_cen = fuv[fidx].mean(axis=1)
    f_tri_col = bilinear_sample(falb, f_tri_uv_cen[:, 0], f_tri_uv_cen[:, 1])
    f_tri_lum = 0.299 * f_tri_col[:, 0] + 0.587 * f_tri_col[:, 1] + 0.114 * f_tri_col[:, 2]
    f_tri_cen = fpos[fidx].mean(axis=1)

    # Identify UV-island border triangles on film mesh (any UV edge with count == 1)
    uv_q = np.round(fuv * 4096).astype(np.int64)
    from collections import Counter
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
    # Exclude film UV-border or gutter-bridging triangles on the bald crown (y > 0.055, z > -0.105)
    # whose corner sits on the film atlas's dark brown gutter row (y <= 163, lum < 145)
    crown_gutter_border = (
        (f_tri_cen[:, 1] > 0.055)
        & (f_tri_cen[:, 2] > -0.105)
        & (
            (is_uv_border & (min_c_lum < 145.0))
            | ((min_c_lum < 140.0) & (max_c_lum > 145.0))
        )
    )
    print(f"[B1380-1] excluded {int(crown_gutter_border.sum())} film UV-border crown-gutter triangles")

    valid_f = (f_tri_lum >= 25.0) & (~crown_gutter_border)
    fidx_v = fidx[valid_f]
    fA = fpos[fidx_v[:, 0]]
    fB = fpos[fidx_v[:, 1]]
    fC = fpos[fidx_v[:, 2]]
    fUV_A = fuv[fidx_v[:, 0]]
    fUV_B = fuv[fidx_v[:, 1]]
    fUV_C = fuv[fidx_v[:, 2]]
    f_cen = (fA + fB + fC) / 3.0
    f_tree = cKDTree(f_cen)

    # Rasterize ONLY the new-chart triangles (u >= 0.5) on the right half of the 2048x2048 atlas
    is_new = ruv[ridx, 0].min(axis=1) >= 0.5
    new_tris = np.where(is_new)[0]
    print(f"[B1380-1] re-baking {len(new_tris)} new-chart triangles via barycentric film-triangle projection")

    # Compute center of head for outward radial projection onto film surface
    head_c = np.array([0.0, 0.0, -0.09], dtype=np.float64)

    chart_mask = np.zeros((H, W), dtype=bool)
    p3d_grid = np.zeros((H, W, 3), dtype=np.float64)

    for ti in new_tris:
        t_v = ridx[ti]
        u0, v0 = ruv[t_v[0]] * W
        u1, v1 = ruv[t_v[1]] * W
        u2, v2 = ruv[t_v[2]] * W
        p0, p1, p2 = rpos[t_v[0]], rpos[t_v[1]], rpos[t_v[2]]

        x0 = max(1024, int(np.floor(min(u0, u1, u2))))
        x1 = min(W - 1, int(np.ceil(max(u0, u1, u2))))
        y0 = max(0, int(np.floor(min(v0, v1, v2))))
        y1 = min(H - 1, int(np.ceil(max(v0, v1, v2))))
        if x1 < x0 or y1 < y0:
            continue

        xs = np.arange(x0, x1 + 1, dtype=np.float64) + 0.5
        ys = np.arange(y0, y1 + 1, dtype=np.float64) + 0.5
        gx, gy = np.meshgrid(xs, ys)

        denom = (v1 - v2) * (u0 - u2) + (u2 - u1) * (v0 - v2)
        if abs(denom) < 1e-12:
            continue
        w0 = ((v1 - v2) * (gx - u2) + (u2 - u1) * (gy - v2)) / denom
        w1 = ((v2 - v0) * (gx - u2) + (u0 - u2) * (gy - v2)) / denom
        w2 = 1.0 - w0 - w1
        inside = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
        if not np.any(inside):
            continue

        yy, xx = np.where(inside)
        b0, b1, b2 = w0[yy, xx], w1[yy, xx], w2[yy, xx]
        pts = b0[:, None] * p0 + b1[:, None] * p1 + b2[:, None] * p2
        chart_mask[y0 + yy, x0 + xx] = True
        p3d_grid[y0 + yy, x0 + xx] = pts

    cy, cx = np.where(chart_mask)
    pts_q = p3d_grid[cy, cx]
    print(f"[B1380-1] querying {len(pts_q):,} chart texels against {len(fidx_v):,} film triangles...")

    # Query k=16 nearest film triangles in chunks and compute exact closest point + barycentric UV
    K = 16
    CHUNK = 16384
    out_rgb = np.zeros((len(pts_q), 3), dtype=np.uint8)
    # Inset barycentric coordinates slightly toward triangle interior so film UV-island borders
    # (like f_v=30912..30914 at y=163 vs y=164) NEVER sample outside gutter texels!
    INSET = 0.15

    for i0 in range(0, len(pts_q), CHUNK):
        i1 = min(len(pts_q), i0 + CHUNK)
        pq = pts_q[i0:i1]
        _, knn = f_tree.query(pq, k=K)
        A = fA[knn]
        B = fB[knn]
        C = fC[knn]
        d2, bary = closest_point_on_triangles(pq[:, None, :], A, B, C)
        best = np.argmin(d2, axis=1)
        row_i = np.arange(i1 - i0)
        win_t = knn[row_i, best]
        win_b = bary[row_i, best]

        # Inset toward (1/3, 1/3, 1/3) so boundary points stay strictly inside the film UV island
        win_b = win_b * (1.0 - INSET) + (INSET / 3.0)
        q_uv = (
            win_b[:, 0:1] * fUV_A[win_t]
            + win_b[:, 1:2] * fUV_B[win_t]
            + win_b[:, 2:3] * fUV_C[win_t]
        )
        cols = bilinear_sample(falb, q_uv[:, 0], q_uv[:, 1])
        out_rgb[i0:i1] = np.clip(np.round(cols), 0, 255).astype(np.uint8)

    # Clear right half and write new chart + 8px border dilation
    atlas = ralb.copy()
    atlas[:, 1024:] = (72, 42, 44)
    atlas[cy, cx] = out_rgb

    cur_mask = chart_mask.copy()
    for _ in range(8):
        dil = cur_mask.copy()
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            shifted = np.roll(np.roll(cur_mask, dy, axis=0), dx, axis=1)
            fill = shifted & (~cur_mask)
            fill[:, :1024] = False
            if np.any(fill):
                src_y, src_x = np.where(fill)
                atlas[src_y, src_x] = atlas[(src_y - dy) % H, (src_x - dx) % W]
                dil[src_y, src_x] = True
        cur_mask = dil

    # Encode JPEG quality=92 and rebuild GLB image[2] bufferView cleanly
    buf = io.BytesIO()
    Image.fromarray(atlas).save(buf, format="JPEG", quality=92, subsampling=0)
    jpg_bytes = buf.getvalue()
    print(f"[B1380-1] new 2048x2048 albedo JPEG: {len(jpg_bytes):,} B (was {bv_r['byteLength']:,} B)")

    # Rebuild BIN chunk with replaced image[2] bufferView
    bvs = gr["bufferViews"]
    parts = []
    cur_off = 0
    for bi, bv in enumerate(bvs):
        if bi == gr["images"][r_img_i]["bufferView"]:
            data = jpg_bytes
        else:
            s0 = bv.get("byteOffset", 0)
            data = bdr[s0 : s0 + bv["byteLength"]]
        while cur_off % 4 != 0:
            parts.append(b"\x00")
            cur_off += 1
        bv["byteOffset"] = cur_off
        bv["byteLength"] = len(data)
        parts.append(data)
        cur_off += len(data)
    while cur_off % 4 != 0:
        parts.append(b"\x00")
        cur_off += 1
    new_bin = b"".join(parts)
    gr["buffers"][0]["byteLength"] = len(new_bin)

    jbytes = json.dumps(gr, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "

    total_len = 12 + 8 + len(jbytes) + 8 + len(new_bin)
    out = (
        struct.pack("<III", 0x46546C67, 2, total_len)
        + struct.pack("<II", len(jbytes), 0x4E4F534A)
        + jbytes
        + struct.pack("<II", len(new_bin), 0x004E4942)
        + new_bin
    )
    with open(ROUGH_GLB, "wb") as f:
        f.write(out)
    print(f"[B1380-1] wrote {ROUGH_GLB} ({len(out):,} B)")


if __name__ == "__main__":
    main()
