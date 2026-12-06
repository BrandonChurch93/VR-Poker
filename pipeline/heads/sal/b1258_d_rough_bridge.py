#!/usr/bin/env python3
"""
B1258 (4)(d): Mend rough's nose-bridge bump and facet lines.

Cause (measured on 30a2f2c95):
  Rough's nose bridge was over-decimated into giant flat triangles (up to 216.5 mm2,
  181.2 mm2, 142.2 mm2 vs film's 16.15 mm2 max) with dihedral jumps of 42.8..51.0 deg
  and chord error up to -5.14 mm from Brandon's surface, catching key light as a pale
  triangular lump with sharp facet crease lines.

Mend:
  Watertight longest-edge bisection (Rivara-style edge-split, zero T-junctions) on
  rough head triangles in the nose-bridge box (|x|<0.026, -0.032<y<0.022, z>0.042)
  whenever max edge length > 6.5 mm or area > 18 mm2. Every new edge-midpoint vertex
  inherits interpolated UV, COLOR_0, _PART, and all 52 morph-target deltas, and its
  rest POSITION and NORMAL are projected onto the film head's surface (Brandon's
  surface), followed by smooth normal recomputation on the modified neighborhood.
"""
import io
import json
import struct
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import cKDTree

REPO = Path("/home/user/workspace/VR-Poker")
FILM_PATH = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_PATH = REPO / "public/models/sal/sal-head.rough.glb"


def load_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20:20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = bytearray(data[boff + 8:boff + 8 + blen])
    return g, buf


def write_glb(g: dict, buf: bytes) -> bytes:
    jb = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    bb = bytearray(buf)
    while len(bb) % 4:
        bb += b"\x00"
    g["buffers"][0]["byteLength"] = len(bb)
    jb = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(bb)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jb), 0x4E4F534A) + jb
    out += struct.pack("<II", len(bb), 0x004E4942) + bb
    return bytes(out)


def get_acc(g, buf, idx):
    acc = g["accessors"][idx]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(buf, dtype=dt, count=acc["count"] * nc, offset=off).copy()
        arr = arr.reshape(-1, nc) if nc > 1 else arr
    else:
        arr = np.zeros((acc["count"], nc) if nc > 1 else acc["count"], dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        sidx = np.frombuffer(buf, dtype=idt, count=sp["count"], offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(buf, dtype=dt, count=sp["count"] * nc, offset=voff)
        if nc > 1:
            sval = sval.reshape(-1, nc)
        arr[sidx] = sval
    return arr


def append_bv(g, buf, raw: bytes, target=None) -> int:
    while len(buf) % 4:
        buf.append(0)
    off = len(buf)
    buf.extend(raw)
    bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw)}
    if target is not None:
        bv["target"] = target
    g["bufferViews"].append(bv)
    return len(g["bufferViews"]) - 1


def replace_dense_acc(g, buf, idx: int, arr: np.ndarray, target=None):
    acc = g["accessors"][idx]
    arr = np.ascontiguousarray(arr)
    bv_idx = append_bv(g, buf, arr.tobytes(), target=target)
    acc["bufferView"] = bv_idx
    acc["byteOffset"] = 0
    acc["count"] = int(arr.shape[0])
    acc.pop("sparse", None)
    if arr.ndim == 2:
        acc["min"] = [float(x) for x in arr.min(axis=0)]
        acc["max"] = [float(x) for x in arr.max(axis=0)]
    else:
        acc["min"] = [float(arr.min())]
        acc["max"] = [float(arr.max())]


def replace_sparse_target(g, buf, idx: int, dense: np.ndarray, eps: float = 1e-6):
    acc = g["accessors"][idx]
    n = dense.shape[0]
    nz = np.where(np.linalg.norm(dense, axis=1) > eps)[0]
    acc.pop("bufferView", None)
    acc.pop("byteOffset", None)
    acc["count"] = int(n)
    if len(nz) == 0:
        acc.pop("sparse", None)
        acc["min"] = [0.0, 0.0, 0.0]
        acc["max"] = [0.0, 0.0, 0.0]
        return
    vals = np.ascontiguousarray(dense[nz].astype(np.float32))
    if n <= 65535:
        idxs = np.ascontiguousarray(nz.astype(np.uint16))
        ict = 5123
    else:
        idxs = np.ascontiguousarray(nz.astype(np.uint32))
        ict = 5125
    ibv = append_bv(g, buf, idxs.tobytes())
    vbv = append_bv(g, buf, vals.tobytes())
    acc["sparse"] = {
        "count": int(len(nz)),
        "indices": {"bufferView": ibv, "byteOffset": 0, "componentType": ict},
        "values": {"bufferView": vbv, "byteOffset": 0},
    }
    full = np.zeros((n, 3), dtype=np.float32)
    full[nz] = vals
    acc["min"] = [float(x) for x in full.min(axis=0)]
    acc["max"] = [float(x) for x in full.max(axis=0)]


def compact_glb(g: dict, buf: bytearray) -> bytes:
    used = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            used.add(acc["bufferView"])
        if "sparse" in acc:
            used.add(acc["sparse"]["indices"]["bufferView"])
            used.add(acc["sparse"]["values"]["bufferView"])
    for im in g.get("images", []):
        if "bufferView" in im:
            used.add(im["bufferView"])
    remap = {}
    new_bvs = []
    new_buf = bytearray()
    for old_i in sorted(used):
        bv = dict(g["bufferViews"][old_i])
        raw = bytes(buf[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])
        while len(new_buf) % 4:
            new_buf.append(0)
        bv["byteOffset"] = len(new_buf)
        new_buf.extend(raw)
        remap[old_i] = len(new_bvs)
        new_bvs.append(bv)
    g["bufferViews"] = new_bvs
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = remap[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = remap[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = remap[acc["sparse"]["values"]["bufferView"]]
    for im in g.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = remap[im["bufferView"]]
    return bytes(new_buf)


def project_to_film_surface(pt: np.ndarray, pf: np.ndarray, nf: np.ndarray, tree_f: cKDTree):
    """Project a point onto the local tangent plane of the 6 nearest film vertices."""
    dists, idxs = tree_f.query(pt, k=6)
    w = 1.0 / np.maximum(dists, 1e-6) ** 2
    w /= w.sum()
    p_surf = (pf[idxs] * w[:, None]).sum(axis=0)
    n_surf = (nf[idxs] * w[:, None]).sum(axis=0)
    n_surf /= max(np.linalg.norm(n_surf), 1e-12)
    # Move pt along n_surf onto local tangent plane at p_surf
    proj = pt - np.dot(pt - p_surf, n_surf) * n_surf
    return proj, n_surf


def main():
    gf, bf = load_glb(FILM_PATH)
    hm_f = [m for m in gf["meshes"] if "head" in m["name"].lower()][0]
    prim_f = hm_f["primitives"][0]
    pf = get_acc(gf, bf, prim_f["attributes"]["POSITION"]).astype(np.float64)
    nf = get_acc(gf, bf, prim_f["attributes"]["NORMAL"]).astype(np.float64)
    tree_f = cKDTree(pf)

    gr, br = load_glb(ROUGH_PATH)
    hm_r = [m for m in gr["meshes"] if "head" in m["name"].lower()][0]
    prim_r = hm_r["primitives"][0]
    pos = get_acc(gr, br, prim_r["attributes"]["POSITION"]).astype(np.float64)
    nrm = get_acc(gr, br, prim_r["attributes"]["NORMAL"]).astype(np.float64)
    uv = get_acc(gr, br, prim_r["attributes"]["TEXCOORD_0"]).astype(np.float64)
    col = get_acc(gr, br, prim_r["attributes"]["COLOR_0"]).astype(np.float64)
    part = get_acc(gr, br, prim_r["attributes"]["_PART"]).astype(np.float64)
    tris = get_acc(gr, br, prim_r["indices"]).reshape(-1, 3).astype(np.int64)

    tnames = hm_r["extras"]["targetNames"]
    targets = [get_acc(gr, br, t["POSITION"]).astype(np.float64) for t in prim_r["targets"]]

    pos_list = pos.tolist()
    nrm_list = nrm.tolist()
    uv_list = uv.tolist()
    col_list = col.tolist()
    part_list = part.tolist()
    tgt_lists = [t.tolist() for t in targets]
    tri_list = tris.tolist()

    n_orig_verts = len(pos_list)
    n_orig_tris = len(tri_list)

    # Iterative watertight edge-bisection on coarse nose-bridge triangles.
    # For each pass, find all bridge triangles exceeding area > 18 mm2 or max edge > 6.5 mm,
    # pick the single longest edge of the worst triangle, and split EVERY triangle sharing
    # that edge (usually 2 tris -> 4 tris) so the mesh remains 100% watertight (zero T-junctions)!
    def in_bridge_box(p):
        return (abs(p[0]) < 0.025) and (-0.032 < p[1] < 0.020) and (p[2] > 0.042)

    modified_verts = set()
    splits = 0
    for _ in range(180):
        arr_p = np.array(pos_list, dtype=np.float64)
        arr_t = np.array(tri_list, dtype=np.int64)
        cens = arr_p[arr_t].mean(axis=1)
        bm = (np.abs(cens[:, 0]) < 0.024) & (cens[:, 1] > -0.032) & (cens[:, 1] < 0.018) & (cens[:, 2] > 0.042)
        b_idx = np.where(bm)[0]
        if len(b_idx) == 0:
            break
        v0 = arr_p[arr_t[b_idx, 0]]
        v1 = arr_p[arr_t[b_idx, 1]]
        v2 = arr_p[arr_t[b_idx, 2]]
        areas = 0.5 * np.linalg.norm(np.cross(v1 - v0, v2 - v0), axis=1) * 1e6
        e01 = np.linalg.norm(v1 - v0, axis=1) * 1000.0
        e12 = np.linalg.norm(v2 - v1, axis=1) * 1000.0
        e20 = np.linalg.norm(v0 - v2, axis=1) * 1000.0
        max_e = np.maximum(e01, np.maximum(e12, e20))
        bad = np.where((areas > 16.0) | (max_e > 6.5))[0]
        if len(bad) == 0:
            break
        # Pick the triangle with largest area among bad
        pick = bad[int(np.argmax(areas[bad]))]
        ti = int(b_idx[pick])
        a, b, c = tri_list[ti]
        lens = [
            (np.linalg.norm(arr_p[a] - arr_p[b]), a, b),
            (np.linalg.norm(arr_p[b] - arr_p[c]), b, c),
            (np.linalg.norm(arr_p[c] - arr_p[a]), c, a),
        ]
        _, u, v = max(lens, key=lambda x: x[0])

        # Create midpoint vertex projected onto film surface
        mid_p = 0.5 * (arr_p[u] + arr_p[v])
        if in_bridge_box(mid_p):
            proj_p, proj_n = project_to_film_surface(mid_p, pf, nf, tree_f)
        else:
            proj_p = mid_p
            proj_n = 0.5 * (np.array(nrm_list[u]) + np.array(nrm_list[v]))
            proj_n /= max(np.linalg.norm(proj_n), 1e-12)

        mid_idx = len(pos_list)
        pos_list.append(proj_p.tolist())
        nrm_list.append(proj_n.tolist())
        uv_list.append((0.5 * (np.array(uv_list[u]) + np.array(uv_list[v]))).tolist())
        col_list.append((0.5 * (np.array(col_list[u]) + np.array(col_list[v]))).tolist())
        part_list.append(0.5 * (part_list[u] + part_list[v]))
        for tl in tgt_lists:
            du = tl[u]
            dv = tl[v]
            tl.append([0.5 * (du[0] + dv[0]), 0.5 * (du[1] + dv[1]), 0.5 * (du[2] + dv[2])])

        modified_verts.update((u, v, mid_idx))

        # Split every triangle containing edge (u, v)
        new_tris = []
        for t in tri_list:
            if u in t and v in t:
                w = [x for x in t if x != u and x != v][0]
                # Preserve winding: find order of u, v in t
                iu = t.index(u)
                if t[(iu + 1) % 3] == v:
                    # (u, v, w) -> (u, mid, w) and (mid, v, w)
                    new_tris.append([u, mid_idx, w])
                    new_tris.append([mid_idx, v, w])
                else:
                    # (v, u, w) -> (v, mid, w) and (mid, u, w)
                    new_tris.append([v, mid_idx, w])
                    new_tris.append([mid_idx, u, w])
                modified_verts.add(w)
            else:
                new_tris.append(t)
        tri_list = new_tris
        splits += 1

    pos_new = np.array(pos_list, dtype=np.float64)
    nrm_new = np.array(nrm_list, dtype=np.float64)
    uv_new = np.array(uv_list, dtype=np.float64)
    col_new = np.array(col_list, dtype=np.float64)
    part_new = np.array(part_list, dtype=np.float64)
    tris_new = np.array(tri_list, dtype=np.int64)

    # Smooth-blend existing bridge vertices slightly toward film surface & recompute area-weighted smooth normals
    # on modified_verts so there are zero facet edges!
    vn = np.zeros_like(pos_new)
    for a, b, c in tris_new:
        fn = np.cross(pos_new[b] - pos_new[a], pos_new[c] - pos_new[a])
        vn[a] += fn
        vn[b] += fn
        vn[c] += fn
    vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
    for v in modified_verts:
        if in_bridge_box(pos_new[v]):
            _, fn_f = project_to_film_surface(pos_new[v], pf, nf, tree_f)
            # Blend area-weighted smooth normal with film surface normal (smooth, zero facet jump)
            nn = 0.5 * vn[v] + 0.5 * fn_f
            nrm_new[v] = nn / max(np.linalg.norm(nn), 1e-12)
        else:
            nrm_new[v] = vn[v]

    # Measure before/after bridge stats
    cens_after = pos_new[tris_new].mean(axis=1)
    bm_after = (np.abs(cens_after[:, 0]) < 0.022) & (cens_after[:, 1] > -0.030) & (cens_after[:, 1] < 0.015) & (cens_after[:, 2] > 0.045)
    b_after = np.where(bm_after)[0]
    areas_after = 0.5 * np.linalg.norm(
        np.cross(pos_new[tris_new[b_after, 1]] - pos_new[tris_new[b_after, 0]],
                 pos_new[tris_new[b_after, 2]] - pos_new[tris_new[b_after, 0]]),
        axis=1
    ) * 1e6
    _, i_af = tree_f.query(cens_after[b_after])
    err_after = ((cens_after[b_after] - pf[i_af]) * nf[i_af]).sum(axis=1) * 1000.0
    print(f"Subdivided nose bridge: {splits} edge splits | verts {n_orig_verts} -> {len(pos_new)} (+{len(pos_new)-n_orig_verts}) | tris {n_orig_tris} -> {len(tris_new)} (+{len(tris_new)-n_orig_tris})")
    print(f"Bridge after ({len(b_after)} tris): max area={areas_after.max():.2f} mm2, median={np.median(areas_after):.2f} mm2, max |cen->film|={np.abs(err_after).max():.2f} mm")

    # Write back accessors
    replace_dense_acc(gr, br, prim_r["attributes"]["POSITION"], pos_new.astype(np.float32), target=34962)
    replace_dense_acc(gr, br, prim_r["attributes"]["NORMAL"], nrm_new.astype(np.float32), target=34962)
    replace_dense_acc(gr, br, prim_r["attributes"]["TEXCOORD_0"], uv_new.astype(np.float32), target=34962)
    replace_dense_acc(gr, br, prim_r["attributes"]["COLOR_0"], col_new.astype(np.float32), target=34962)
    replace_dense_acc(gr, br, prim_r["attributes"]["_PART"], part_new.astype(np.float32), target=34962)

    idx_acc = gr["accessors"][prim_r["indices"]]
    if len(pos_new) <= 65535:
        idx_acc["componentType"] = 5123
        replace_dense_acc(gr, br, prim_r["indices"], tris_new.reshape(-1).astype(np.uint16), target=34963)
    else:
        idx_acc["componentType"] = 5125
        replace_dense_acc(gr, br, prim_r["indices"], tris_new.reshape(-1).astype(np.uint32), target=34963)

    for ti_t, tl in enumerate(tgt_lists):
        replace_sparse_target(gr, br, prim_r["targets"][ti_t]["POSITION"], np.array(tl, dtype=np.float32))

    # Replace sal_normal_rough in the subdivided nose-bridge UV region with film's normal map
    # (eliminating the old coarse-bridge baked normal delta that doubled up on the now-smooth bridge),
    # and downscale sal_normal_rough to 512x512 (1.33 MB VRAM vs 5.33 MB, B1267(7)).
    ni_f = gf["textures"][gf["materials"][prim_f["material"]]["normalTexture"]["index"]]["source"]
    bv_f = gf["bufferViews"][gf["images"][ni_f]["bufferView"]]
    im_nf = Image.open(io.BytesIO(bf[bv_f["byteOffset"]:bv_f["byteOffset"] + bv_f["byteLength"]])).convert("RGB")

    ni_r = gr["textures"][gr["materials"][prim_r["material"]]["normalTexture"]["index"]]["source"]
    bv_r = gr["bufferViews"][gr["images"][ni_r]["bufferView"]]
    im_nr = Image.open(io.BytesIO(br[bv_r["byteOffset"]:bv_r["byteOffset"] + bv_r["byteLength"]])).convert("RGB")
    W, H = im_nr.size
    if im_nf.size != (W, H):
        im_nf = im_nf.resize((W, H), Image.Resampling.LANCZOS)

    mask_im = Image.new("L", (W, H), 0)
    mdraw = ImageDraw.Draw(mask_im)
    for ti_b in b_after:
        a, b, c = tris_new[ti_b]
        poly = [(float(uv_new[k, 0]) * W, float(uv_new[k, 1]) * H) for k in (a, b, c)]
        # Skip triangles straddling a UV seam
        if max(abs(poly[0][0] - poly[1][0]), abs(poly[1][0] - poly[2][0]), abs(poly[2][0] - poly[0][0])) > W * 0.25:
            continue
        mdraw.polygon(poly, fill=255)
    mask_im = mask_im.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(radius=4.0))

    arr_r = np.array(im_nr, dtype=np.float32)
    arr_f = np.array(im_nf, dtype=np.float32)
    alpha = (np.array(mask_im, dtype=np.float32) / 255.0)[:, :, None]
    blended = np.clip(arr_r * (1.0 - alpha) + arr_f * alpha, 0, 255).astype(np.uint8)
    im_out = Image.fromarray(blended, mode="RGB").resize((512, 512), Image.Resampling.LANCZOS)
    # Re-normalize RGB unit tangent normals after resize
    n_arr = (np.array(im_out, dtype=np.float32) / 255.0) * 2.0 - 1.0
    n_arr /= np.maximum(np.linalg.norm(n_arr, axis=2, keepdims=True), 1e-6)
    im_out = Image.fromarray(np.clip((n_arr * 0.5 + 0.5) * 255.0 + 0.5, 0, 255).astype(np.uint8), mode="RGB")

    png_buf = io.BytesIO()
    im_out.save(png_buf, format="PNG", optimize=True)
    png_bytes = png_buf.getvalue()
    new_img_bv = append_bv(gr, br, png_bytes)
    gr["images"][ni_r]["bufferView"] = new_img_bv
    gr["images"][ni_r]["mimeType"] = "image/png"
    print(f"Updated sal_normal_rough: patched nose-bridge UV mask ({(alpha > 0.5).sum()} px) from film normal map & downscaled 1024x1024 -> 512x512 ({len(png_bytes):,} B PNG, 1.33 MB VRAM)")

    new_buf = compact_glb(gr, br)
    out = write_glb(gr, new_buf)
    ROUGH_PATH.write_bytes(out)
    print(f"WROTE {ROUGH_PATH.name}: {len(out):,} B")


if __name__ == "__main__":
    main()
