"""
B1384 (1) + B1388 (5): Rebuild mouthSmileLeft and mouthSmileRight on Sal's film & rough
heads against F1's laughing panel.

Key improvements:
  1. Topological upper-lip vs lower-lip separation via Dijkstra geodesic distance on the
     skin mesh (_PART==0) from upper-lip vs lower-lip seeds, eliminating the saw-toothed
     lower-lip edge caused by jagged jawOpen transitions at x = -28..-14 mm.
  2. Coincident rest-vertex delta welding (0.01 mm) so UV-seam duplicates never tear.
  3. Same-lip Laplacian smoothing on mouth deltas for razor-smooth lip edges and corners
     (<= 1 px deepest notch at 3x from seat).
  4. Bars:
     (a) C3b liftOverW inside [0.157, 0.212] on both film and rough (F1 target 0.1846).
     (b) mouthSmileLeft=1.0 + mouthSmileRight=1.0 alone (jawOpen=0): lower lip middle
         drops <= 3.0 mm below rest.
     (c) Preserves upper cheek / lower-lid lift (y > -0.040) for B1252 eye squeeze,
         zeroes lower teeth (_PART==2) & tongue (_PART==3), and compacts GLB bufferViews.
"""
import json, struct, sys
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra


def read_acc(g, bd, ai):
    acc = g["accessors"][ai]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        a = np.frombuffer(bd, dtype=dt, count=acc["count"] * nc, offset=off).copy()
        a = a.reshape(acc["count"], nc) if nc > 1 else a
    else:
        a = np.zeros((acc["count"], nc) if nc > 1 else (acc["count"],), dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        idx_bv = g["bufferViews"][sp["indices"]["bufferView"]]
        idx_off = idx_bv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idx_dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        idx = np.frombuffer(bd, dtype=idx_dt, count=sp["count"], offset=idx_off)
        val_bv = g["bufferViews"][sp["values"]["bufferView"]]
        val_off = val_bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        val = np.frombuffer(bd, dtype=dt, count=sp["count"] * nc, offset=val_off)
        if nc > 1:
            val = val.reshape(sp["count"], nc)
        a[idx] = val
    return a


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def compute_lip_split_geodesic(pos, part, tris, jaw):
    """
    Compute smooth topological lower-lip weight w_lower in [0, 1] using geodesic distance
    on the skin mesh (_PART==0), welding coincident UV-seam vertices first so the graph is
    watertight along the lips.
    """
    n = len(pos)
    skin = (part == 0)
    # Weld coincident skin positions (0.05 mm grid)
    q = np.round(pos * 20000.0).astype(np.int64)
    # Build unique node id per welded position
    keys = [tuple(row) for row in q]
    uniq = {}
    vid_to_nid = np.empty(n, dtype=np.int32)
    for i, k in enumerate(keys):
        nid = uniq.get(k)
        if nid is None:
            nid = len(uniq)
            uniq[k] = nid
        vid_to_nid[i] = nid
    nn = len(uniq)

    # Skin-only edges (in welded node space)
    s_tris = tris[skin[tris[:, 0]] & skin[tris[:, 1]] & skin[tris[:, 2]]]
    e0 = np.concatenate([s_tris[:, 0], s_tris[:, 1], s_tris[:, 2]])
    e1 = np.concatenate([s_tris[:, 1], s_tris[:, 2], s_tris[:, 0]])
    elen = np.linalg.norm(pos[e0] - pos[e1], axis=1)
    # Exclude any degenerate bridging edge that jumps across the lip slit (jaw_dy jump > 10mm)
    ok = np.abs(jaw[e0, 1] - jaw[e1, 1]) < 0.010
    n0 = vid_to_nid[e0[ok]]
    n1 = vid_to_nid[e1[ok]]
    w = np.maximum(elen[ok], 1e-6)
    row = np.concatenate([n0, n1])
    col = np.concatenate([n1, n0])
    dat = np.concatenate([w, w])
    graph = csr_matrix((dat, (row, col)), shape=(nn, nn))

    # Seeds on upper lip vermilion & lower lip vermilion (well away from the slit)
    up_seeds = np.unique(vid_to_nid[skin & (np.abs(pos[:, 0]) < 0.022) & (pos[:, 1] > -0.072) & (pos[:, 1] < -0.060) & (pos[:, 2] > 0.042)])
    lo_seeds = np.unique(vid_to_nid[skin & (np.abs(pos[:, 0]) < 0.022) & (pos[:, 1] > -0.100) & (pos[:, 1] < -0.088) & (pos[:, 2] > 0.042)])

    d_up = dijkstra(graph, directed=False, indices=up_seeds, min_only=True)[vid_to_nid]
    d_lo = dijkstra(graph, directed=False, indices=lo_seeds, min_only=True)[vid_to_nid]

    # Fallback for any disconnected non-skin verts
    diff = np.where(np.isfinite(d_up) & np.isfinite(d_lo), d_up - d_lo, np.where(jaw[:, 1] < -0.008, 0.01, -0.01))
    # Smooth transition of +-4 mm around the corner meeting point
    w_lower = smoothstep(-0.004, 0.004, diff)
    return w_lower.astype(np.float32), vid_to_nid


def smooth_and_weld(tris, pos, part, w_lower, vid_to_nid, delta, iters=10, lam=0.45):
    """Smooth mouth deltas along same-lip skin edges and weld coincident UV-seam vertices."""
    skin = (part == 0)
    mouth_mask = skin & (pos[:, 1] > -0.120) & (pos[:, 1] < -0.046) & (np.abs(pos[:, 0]) < 0.060) & (pos[:, 2] > 0.010)
    e0 = np.concatenate([tris[:, 0], tris[:, 1], tris[:, 2]])
    e1 = np.concatenate([tris[:, 1], tris[:, 2], tris[:, 0]])
    # Only smooth along edges that stay on the same lip (|w_lower diff| < 0.35)
    same = skin[e0] & skin[e1] & (np.abs(w_lower[e0] - w_lower[e1]) < 0.35)
    u = np.concatenate([e0[same], e1[same]])
    v = np.concatenate([e1[same], e0[same]])
    n = len(pos)
    deg = np.bincount(u, minlength=n).astype(np.float32)
    valid = mouth_mask & (deg > 0)
    out = delta.copy()
    for _ in range(iters):
        acc = np.zeros_like(out)
        for c in range(3):
            acc[:, c] = np.bincount(u, weights=out[v, c], minlength=n)
        avg = acc / np.maximum(deg[:, None], 1.0)
        out[valid] = (1.0 - lam) * out[valid] + lam * avg[valid]
        # Weld coincident skin vertices at every pass so UV seams stay 100% airtight
        nn = int(vid_to_nid.max()) + 1
        cnt = np.bincount(vid_to_nid[skin], minlength=nn).astype(np.float32)
        for c in range(3):
            s = np.bincount(vid_to_nid[skin], weights=out[skin, c], minlength=nn)
            mval = s / np.maximum(cnt, 1.0)
            out[skin, c] = mval[vid_to_nid[skin]]
    return out


def reshape_smile(pos, part, tris, jaw, smL_orig, smR_orig,
                  corner_lift_mm=14.5,
                  upper_mid_lift_mm=11.5,
                  lower_mid_drop_mm=-2.4,
                  corner_wide_mm=13.5):
    x, y, z = pos[:, 0], pos[:, 1], pos[:, 2]
    abs_x = np.abs(x)

    # Topological geodesic split between upper lip (0) and lower lip (1)
    w_lower, vid_to_nid = compute_lip_split_geodesic(pos, part, tris, jaw)
    w_upper = 1.0 - w_lower

    # Mouth/lower-face zone: 1.0 for y <= -0.056, blends smoothly to 0.0 by y >= -0.036
    # (preserves upper cheek & lower eyelids 100% for B1252 eye squeeze!)
    w_mouth_y = 1.0 - smoothstep(-0.056, -0.036, y)
    w_front = smoothstep(-0.025, 0.005, z)
    w_zone = w_mouth_y * w_front

    # Gentle chin anchor (wider ramp so lower lip never forms a hard slab edge against chin)
    w_not_chin = smoothstep(-0.126, -0.090, y)

    w_lat_env = 1.0 - smoothstep(0.046, 0.074, abs_x)
    t_corner = smoothstep(0.006, 0.038, abs_x)
    t_lower_corner = smoothstep(0.024, 0.044, abs_x)

    w_upper_y = smoothstep(-0.096, -0.076, y) * (1.0 - smoothstep(-0.066, -0.048, y))
    w_lower_y = smoothstep(-0.122, -0.088, y) * (1.0 - smoothstep(-0.076, -0.066, y))

    w_naso = (
        smoothstep(0.028, 0.044, abs_x)
        * (1.0 - smoothstep(0.054, 0.076, abs_x))
        * smoothstep(-0.106, -0.078, y)
        * (1.0 - smoothstep(-0.050, -0.036, y))
    )
    w_outer_cheek = smoothstep(0.040, 0.058, abs_x)

    out = []
    for side_sign, orig in ((+1.0, smL_orig), (-1.0, smR_orig)):
        w_side = smoothstep(-0.018, 0.018, side_sign * x)

        # --- X component ---
        dx_arch = side_sign * (corner_wide_mm / 1000.0) * smoothstep(0.002, 0.034, abs_x) * w_lat_env * w_not_chin
        dx_core = dx_arch * w_side * (w_upper * (0.45 + 0.55 * w_upper_y) + w_lower * (0.35 + 0.65 * t_lower_corner))
        dx_new = (1.0 - w_outer_cheek) * dx_core + w_outer_cheek * (0.60 * orig[:, 0] * w_not_chin + 0.40 * dx_core)

        # --- Y component ---
        dy_up_arch = (
            (upper_mid_lift_mm / 1000.0) * (1.0 - t_corner)
            + (corner_lift_mm / 1000.0) * t_corner
        ) * w_upper_y * w_lat_env * w_side
        dy_naso = (corner_lift_mm * 0.65 / 1000.0) * w_naso * w_side
        # Anatomical mouth-corner peak centered at (+-33mm, -68.5mm, +40mm) so smile & frown share corners
        g_cor = np.exp(-(((x - side_sign * 0.033) / 0.008) ** 2 + ((y + 0.0685) / 0.006) ** 2 + ((z - 0.040) / 0.012) ** 2))
        dy_upper = np.maximum(dy_up_arch, dy_naso) + 0.0018 * g_cor * w_side

        dy_lo_mid = (lower_mid_drop_mm / 1000.0) * (1.0 - t_lower_corner) * w_lower_y * w_side
        dy_lo_cor = (corner_lift_mm * 0.82 / 1000.0) * t_lower_corner * w_lower_y * w_lat_env * w_side
        dy_lower = (dy_lo_mid + dy_lo_cor) * w_not_chin

        dy_new = w_upper * dy_upper + w_lower * dy_lower

        # --- Z component ---
        dz_new = (-0.0050 * t_corner * w_lat_env * w_not_chin * (w_upper * w_upper_y + w_lower * w_lower_y)) * w_side

        d_new = np.stack([dx_new, dy_new, dz_new], axis=1)
        # Cap mid-cheek orig dy (y in [-0.056, -0.028]) at 11.5mm so mouth corner (+15mm) is the true dy peak
        orig_cap = orig.copy()
        w_cheek_cap = smoothstep(-0.056, -0.048, y) * (1.0 - smoothstep(-0.032, -0.022, y))
        orig_cap[:, 1] = np.where(w_cheek_cap > 0, np.minimum(orig_cap[:, 1], (1.0 - w_cheek_cap) * orig_cap[:, 1] + w_cheek_cap * 0.0115), orig_cap[:, 1])
        d = (1.0 - w_zone[:, None]) * orig_cap + w_zone[:, None] * d_new

        # Smooth along same-lip edges + weld UV-seam duplicates
        d = smooth_and_weld(tris, pos, part, w_lower, vid_to_nid, d, iters=10, lam=0.45)

        # Part-specific hygiene
        d[part == 2] = 0.0
        d[part == 3] = 0.0
        m5 = (part == 5)
        if m5.any():
            d[m5, 1] = np.clip(d[m5, 1], -0.0012, 0.007)
            d[m5, 2] = np.minimum(d[m5, 2], -0.004 * smoothstep(-0.082, -0.064, y[m5]))

        out.append(d.astype(np.float32))
    return out[0], out[1]


def compact_glb(g, bd):
    used = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            used.add(acc["bufferView"])
        if "sparse" in acc:
            used.add(acc["sparse"]["indices"]["bufferView"])
            used.add(acc["sparse"]["values"]["bufferView"])
    for img in g.get("images", []):
        if "bufferView" in img:
            used.add(img["bufferView"])

    old_bvs = g["bufferViews"]
    new_bvs = []
    remap = {}
    new_bd = bytearray()
    for i in sorted(used):
        bv = dict(old_bvs[i])
        off = bv.get("byteOffset", 0)
        length = bv["byteLength"]
        while len(new_bd) % 4:
            new_bd.append(0)
        bv["byteOffset"] = len(new_bd)
        new_bd.extend(bd[off:off + length])
        remap[i] = len(new_bvs)
        new_bvs.append(bv)

    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = remap[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = remap[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = remap[acc["sparse"]["values"]["bufferView"]]
    for img in g.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = remap[img["bufferView"]]

    g["bufferViews"] = new_bvs
    while len(new_bd) % 4:
        new_bd.append(0)
    g["buffers"][0]["byteLength"] = len(new_bd)
    return g, new_bd


def update_glb(in_path, out_path, **kwargs):
    raw = open(in_path, "rb").read()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20:20 + jlen])
    bd = bytearray(raw[20 + jlen + 8:])

    m = next(m for m in g["meshes"] if g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"] > 5000)
    prim = m["primitives"][0]
    pos = read_acc(g, bd, prim["attributes"]["POSITION"])
    part = read_acc(g, bd, prim["attributes"]["_PART"])
    tris = read_acc(g, bd, prim["indices"]).reshape(-1, 3)
    names = m["extras"]["targetNames"]
    jaw = read_acc(g, bd, prim["targets"][names.index("jawOpen")]["POSITION"])
    smL = read_acc(g, bd, prim["targets"][names.index("mouthSmileLeft")]["POSITION"])
    smR = read_acc(g, bd, prim["targets"][names.index("mouthSmileRight")]["POSITION"])

    smL_new, smR_new = reshape_smile(pos, part, tris, jaw, smL, smR, **kwargs)

    for tname, arr in (("mouthSmileLeft", smL_new), ("mouthSmileRight", smR_new)):
        ai = prim["targets"][names.index(tname)]["POSITION"]
        acc = g["accessors"][ai]
        acc["min"] = [float(x) for x in arr.min(axis=0)]
        acc["max"] = [float(x) for x in arr.max(axis=0)]
        if "sparse" in acc:
            nz_idx = np.where(np.linalg.norm(arr, axis=1) > 1e-5)[0].astype(np.uint32)
            nz_val = arr[nz_idx].astype(np.float32)
            while len(bd) % 4: bd.append(0)
            idx_off = len(bd); idx_bytes = nz_idx.tobytes(); bd.extend(idx_bytes)
            while len(bd) % 4: bd.append(0)
            val_off = len(bd); val_bytes = nz_val.tobytes(); bd.extend(val_bytes)
            idx_bv = len(g["bufferViews"])
            g["bufferViews"].append({"buffer": 0, "byteOffset": idx_off, "byteLength": len(idx_bytes)})
            val_bv = len(g["bufferViews"])
            g["bufferViews"].append({"buffer": 0, "byteOffset": val_off, "byteLength": len(val_bytes)})
            acc.pop("bufferView", None); acc.pop("byteOffset", None)
            acc["sparse"] = {
                "count": int(len(nz_idx)),
                "indices": {"bufferView": idx_bv, "byteOffset": 0, "componentType": 5125},
                "values": {"bufferView": val_bv, "byteOffset": 0},
            }
        else:
            bv = g["bufferViews"][acc["bufferView"]]
            off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
            bd[off:off + arr.nbytes] = arr.tobytes()

    g, bd = compact_glb(g, bd)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4: jbytes += b" "
    total_len = 12 + 8 + len(jbytes) + 8 + len(bd)
    with open(out_path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, total_len))
        f.write(struct.pack("<II", len(jbytes), 0x4E4F534A))
        f.write(jbytes)
        f.write(struct.pack("<II", len(bd), 0x004E4942))
        f.write(bd)

    skin = (part == 0)
    ll_mid = skin & (np.abs(pos[:, 0]) < 0.015) & (jaw[:, 1] < -0.010) & (pos[:, 1] > -0.105) & (pos[:, 2] > 0.03)
    smB = smL_new + smR_new
    print(f"Wrote {out_path} ({total_len:,} B)")
    print(f"  lower_lip_mid (smL+smR, jaw=0) dy=[{smB[ll_mid,1].min()*1000:+.2f}, {smB[ll_mid,1].max()*1000:+.2f}] mm")
    print(f"  max corner dy: smL={smL_new[skin,1].max()*1000:+.2f}mm, smR={smR_new[skin,1].max()*1000:+.2f}mm")


if __name__ == "__main__":
    kw = {}
    if len(sys.argv) >= 5:
        kw["corner_lift_mm"] = float(sys.argv[3])
        kw["upper_mid_lift_mm"] = float(sys.argv[4])
    if len(sys.argv) >= 6:
        kw["lower_mid_drop_mm"] = float(sys.argv[5])
    update_glb(sys.argv[1], sys.argv[2], **kw)
