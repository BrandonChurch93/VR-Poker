#!/usr/bin/env python3
"""
B1317 (1)(a): Close the 66 open lip-rim boundary edges on sal-head.film.glb
into a watertight dark-red inner mouth-bag sleeve + back cap so 0 ground
pixels show through the mouth in all 6 views (smile & laugh, front, -29.1, +29.05).

- Finds the single closed 66-edge open boundary loop on the inner lip rim
  (Chain 0: _PART == 0, y in [-0.11, -0.015], |x| <= 0.06, z > 0.02).
- Appends a 2-ring watertight sleeve + back cap directly stitched onto those
  exact boundary vertices (so all 66 lip-rim open edges become 0 open edges):
    - mid-ring (z = min(z - 15 mm, 18 mm), morph deltas = 0.35 * lip vertex)
    - back-ring (z = -32 mm, morph deltas = 0)
    - back-cap center (0, -68 mm, -36 mm, morph deltas = 0)
- Winding matches the opposite directed half-edge (v_b -> v_a) of each open
  lip edge so the sleeve faces inward toward the mouth cavity (+Z / center).
- Samples the dark-red inner-mouth-bag swatch in clay_head (u=0.806, v=0.775 * 1532/2048);
  0 draws added, 0 materials added, ~133 verts / 330 tris added.
"""

import json
import struct
from collections import defaultdict
from pathlib import Path
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"

DTYPE_MAP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC_MAP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

# Dark-red inner mouth-bag UV on 046bbd52's packed clay_head atlas (HEAD_V_MAX = 1532/2048)
BAG_UV = np.array([0.806, 0.775 * (1532.0 / 2048.0)], dtype=np.float32)


def read_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20:20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = data[boff + 8:boff + 8 + blen]
    return g, buf


def read_accessor(g, buf, idx):
    acc = g["accessors"][idx]
    nc = NC_MAP[acc["type"]]
    dt = DTYPE_MAP[acc["componentType"]]
    count = acc["count"]
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(buf, dtype=dt, count=count * nc, offset=off).copy()
        arr = arr.reshape(count, nc) if nc > 1 else arr
    else:
        arr = np.zeros((count, nc) if nc > 1 else count, dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        sc = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        sidx = np.frombuffer(buf, dtype=DTYPE_MAP[sp["indices"]["componentType"]], count=sc, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(buf, dtype=dt, count=sc * nc, offset=voff)
        sval = sval.reshape(sc, nc) if nc > 1 else sval
        arr[sidx] = sval
    return arr


def find_lip_open_edges(pos, tris, part):
    """Find directed geometric open boundary edges on the inner lip rim (z > 0.02)."""
    # Collapse coincident rest positions (0.05 mm grid) so UV seams aren't treated as open edges
    key_map = {}
    vid_to_gid = np.full(len(pos), -1, dtype=np.int32)
    gid_to_rep = []
    for i, p in enumerate(pos):
        if part[i] != 0:
            continue
        k = (int(round(float(p[0]) * 20000)), int(round(float(p[1]) * 20000)), int(round(float(p[2]) * 20000)))
        if k not in key_map:
            key_map[k] = len(gid_to_rep)
            gid_to_rep.append(i)
        vid_to_gid[i] = key_map[k]

    edge_map = defaultdict(list)
    for ti, (a, b, c) in enumerate(tris):
        if part[a] != 0 or part[b] != 0 or part[c] != 0:
            continue
        ga, gb, gc = vid_to_gid[a], vid_to_gid[b], vid_to_gid[c]
        for (gu, gv, vu, vv) in ((ga, gb, a, b), (gb, gc, b, c), (gc, ga, c, a)):
            if gu == gv:
                continue
            ek = (min(gu, gv), max(gu, gv))
            edge_map[ek].append((gu, gv, vu, vv))

    lip_edges = []
    for ek, lst in edge_map.items():
        if len(lst) == 1:
            gu, gv, vu, vv = lst[0]
            pm = 0.5 * (pos[vu] + pos[vv])
            if -0.11 <= pm[1] <= -0.015 and abs(pm[0]) <= 0.06 and pm[2] > 0.02:
                lip_edges.append((gu, gv, vu, vv))
    return lip_edges, gid_to_rep


def main():
    g, buf = read_glb(FILM_GLB)
    head_mi = next(i for i, m in enumerate(g["meshes"]) if m["name"] == "head")
    prim = g["meshes"][head_mi]["primitives"][0]

    pos = read_accessor(g, buf, prim["attributes"]["POSITION"]).astype(np.float32)
    nrm = read_accessor(g, buf, prim["attributes"]["NORMAL"]).astype(np.float32)
    uv = read_accessor(g, buf, prim["attributes"]["TEXCOORD_0"]).astype(np.float32)
    col = read_accessor(g, buf, prim["attributes"]["COLOR_0"]).astype(np.float32)
    part = read_accessor(g, buf, prim["attributes"]["_PART"]).astype(np.float32)
    tris = read_accessor(g, buf, prim["indices"]).reshape(-1, 3).astype(np.uint32)

    lip_edges, gid_to_rep = find_lip_open_edges(pos, tris, part)
    print(f"Found {len(lip_edges)} open lip-rim boundary edges on film head")
    assert len(lip_edges) > 0

    # Unique geometric boundary nodes along lip_edges
    unique_gids = sorted({gu for gu, gv, _, _ in lip_edges} | {gv for gu, gv, _, _ in lip_edges})
    # Pick one representative vertex per gid (preferring the one appearing in lip_edges)
    gid_to_v = {}
    for gu, gv, vu, vv in lip_edges:
        gid_to_v[gu] = int(vu)
        gid_to_v[gv] = int(vv)

    n0 = len(pos)
    new_pos_list = []
    new_nrm_list = []
    new_uv_list = []
    new_col_list = []
    new_part_list = []
    # Track morph parent + weight for each new vertex: (parent_vid, weight)
    morph_parents = []

    gid_to_mid = {}
    gid_to_back = {}
    mouth_center_y = -0.072

    for gid in unique_gids:
        v = gid_to_v[gid]
        p = pos[v].copy()
        # Mid-ring: 16 mm behind lip rim (clamped <= 18 mm), slightly tucked toward mouth center
        p_mid = np.array([
            p[0] * 0.96,
            mouth_center_y + (p[1] - mouth_center_y) * 0.92,
            min(p[2] - 0.016, 0.018),
        ], dtype=np.float32)
        gid_to_mid[gid] = n0 + len(new_pos_list)
        new_pos_list.append(p_mid)
        new_nrm_list.append(np.array([0.0, 0.0, 1.0], dtype=np.float32))
        new_uv_list.append(BAG_UV.copy())
        new_col_list.append(np.array([1.0, 1.0, 1.0], dtype=np.float32))
        new_part_list.append(0.0)
        morph_parents.append((v, 0.35))

        # Back-ring: deep inside mouth at z = -0.032 m (behind teeth & tongue)
        p_back = np.array([
            p[0] * 0.65,
            mouth_center_y + (p[1] - mouth_center_y) * 0.65,
            -0.032,
        ], dtype=np.float32)
        gid_to_back[gid] = n0 + len(new_pos_list)
        new_pos_list.append(p_back)
        new_nrm_list.append(np.array([0.0, 0.0, 1.0], dtype=np.float32))
        new_uv_list.append(BAG_UV.copy())
        new_col_list.append(np.array([1.0, 1.0, 1.0], dtype=np.float32))
        new_part_list.append(0.0)
        morph_parents.append((v, 0.0))

    # Single back-cap center vertex
    c_back = n0 + len(new_pos_list)
    new_pos_list.append(np.array([0.0, mouth_center_y, -0.036], dtype=np.float32))
    new_nrm_list.append(np.array([0.0, 0.0, 1.0], dtype=np.float32))
    new_uv_list.append(BAG_UV.copy())
    new_col_list.append(np.array([1.0, 1.0, 1.0], dtype=np.float32))
    new_part_list.append(0.0)
    morph_parents.append((0, 0.0))

    # Build triangles with opposite directed edge (vv -> vu) so winding is consistent with lip skin
    new_tris = []
    for gu, gv, vu, vv in lip_edges:
        mu, mv = gid_to_mid[gu], gid_to_mid[gv]
        bu, bv = gid_to_back[gu], gid_to_back[gv]
        # Quad 1: lip(vv -> vu) to mid(mu -> mv)
        new_tris.append([vv, vu, mu])
        new_tris.append([vv, mu, mv])
        # Quad 2: mid(mv -> mu) to back(bu -> bv)
        new_tris.append([mv, mu, bu])
        new_tris.append([mv, bu, bv])
        # Cap tri: back(bv -> bu) to c_back
        new_tris.append([bv, bu, c_back])

    new_tris = np.array(new_tris, dtype=np.uint32)

    all_pos = np.vstack([pos, np.array(new_pos_list, dtype=np.float32)])
    all_nrm = np.vstack([nrm, np.array(new_nrm_list, dtype=np.float32)])
    all_uv = np.vstack([uv, np.array(new_uv_list, dtype=np.float32)])
    all_col = np.vstack([col, np.array(new_col_list, dtype=np.float32)])
    all_part = np.concatenate([part, np.array(new_part_list, dtype=np.float32)])

    # Check winding of back cap triangles: normal should point +Z (into mouth toward camera)
    cap_tris = new_tris[4::5]
    p0_c = all_pos[cap_tris[:, 0]]
    p1_c = all_pos[cap_tris[:, 1]]
    p2_c = all_pos[cap_tris[:, 2]]
    fn_c = np.cross(p1_c - p0_c, p2_c - p0_c)
    mean_nz = float(fn_c[:, 2].mean())
    print(f"Back-cap mean normal Z: {mean_nz:.6f}")
    if mean_nz < 0:
        print("Flipping sleeve triangle winding so interior faces +Z toward camera")
        new_tris = new_tris[:, [0, 2, 1]]

    # Compute smooth vertex normals for the new sleeve vertices
    acc_n = np.zeros_like(all_nrm)
    for a, b, c in new_tris:
        fn = np.cross(all_pos[b] - all_pos[a], all_pos[c] - all_pos[a])
        acc_n[a] += fn
        acc_n[b] += fn
        acc_n[c] += fn
    for vi in range(n0, len(all_pos)):
        ln = np.linalg.norm(acc_n[vi])
        if ln > 1e-9:
            all_nrm[vi] = acc_n[vi] / ln

    all_tris = np.vstack([tris, new_tris]).astype(np.uint32)

    # Verify lip-rim open edge count is now 0
    rem_edges, _ = find_lip_open_edges(all_pos, all_tris, all_part)
    print(f"After closing: lip-rim open edges = {len(rem_edges)} (was {len(lip_edges)})")
    print(f"Added {len(new_pos_list)} verts, {len(new_tris)} tris -> total {len(all_pos)} verts, {len(all_tris)} tris")

    # Rebuild GLB preserving all other meshes, images, and sparse morph targets
    new_bin = bytearray()
    new_bvs = []
    new_accs = [None] * len(g["accessors"])

    def append_bv(raw_bytes: bytes, target=None):
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        off = len(new_bin)
        new_bin.extend(raw_bytes)
        bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw_bytes)}
        if target is not None:
            bv["target"] = target
        idx = len(new_bvs)
        new_bvs.append(bv)
        return idx

    old_bv_to_new = {}
    def copy_bv(old_bv_idx):
        if old_bv_idx in old_bv_to_new:
            return old_bv_to_new[old_bv_idx]
        obv = g["bufferViews"][old_bv_idx]
        raw = buf[obv.get("byteOffset", 0):obv.get("byteOffset", 0) + obv["byteLength"]]
        nid = append_bv(raw, obv.get("target"))
        old_bv_to_new[old_bv_idx] = nid
        return nid

    # Collect head accessor indices to replace
    head_accs = set(prim["attributes"].values())
    head_accs.add(prim["indices"])
    target_accs = set()
    for t_dict in prim.get("targets", []):
        for ai in t_dict.values():
            target_accs.add(ai)

    # Copy non-head accessors unchanged
    for ai, acc in enumerate(g["accessors"]):
        if ai in head_accs or ai in target_accs:
            continue
        na = json.loads(json.dumps(acc))
        if "bufferView" in na:
            na["bufferView"] = copy_bv(na["bufferView"])
        if "sparse" in na:
            na["sparse"]["indices"]["bufferView"] = copy_bv(na["sparse"]["indices"]["bufferView"])
            na["sparse"]["values"]["bufferView"] = copy_bv(na["sparse"]["values"]["bufferView"])
        new_accs[ai] = na

    # Copy images unchanged
    for im in g.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = copy_bv(im["bufferView"])

    def write_dense_acc(ai, arr, comp_type, acc_type, target=None, include_minmax=False):
        bvi = append_bv(arr.tobytes(), target)
        a = {
            "bufferView": bvi,
            "componentType": comp_type,
            "count": int(len(arr)),
            "type": acc_type,
        }
        if include_minmax:
            a["min"] = [float(x) for x in arr.min(axis=0)]
            a["max"] = [float(x) for x in arr.max(axis=0)]
        new_accs[ai] = a

    write_dense_acc(prim["attributes"]["POSITION"], all_pos.astype(np.float32), 5126, "VEC3", 34962, include_minmax=True)
    write_dense_acc(prim["attributes"]["NORMAL"], all_nrm.astype(np.float32), 5126, "VEC3", 34962)
    write_dense_acc(prim["attributes"]["TEXCOORD_0"], all_uv.astype(np.float32), 5126, "VEC2", 34962)
    write_dense_acc(prim["attributes"]["COLOR_0"], all_col.astype(np.float32), 5126, "VEC3", 34962)
    write_dense_acc(prim["attributes"]["_PART"], all_part.astype(np.float32), 5126, "SCALAR", 34962)
    write_dense_acc(prim["indices"], all_tris.reshape(-1).astype(np.uint32), 5125, "SCALAR", 34963)

    # Propagate all morph targets sparsely
    n_new = len(all_pos)
    for t_dict in prim.get("targets", []):
        for attr_name, ai in t_dict.items():
            old_d = read_accessor(g, buf, ai).astype(np.float32)
            new_d = np.zeros((n_new, 3), dtype=np.float32)
            new_d[:n0] = old_d
            if attr_name == "POSITION":
                for k, (pvid, w) in enumerate(morph_parents):
                    if w > 0.0:
                        new_d[n0 + k] = old_d[pvid] * w
            nz = np.where(np.any(np.abs(new_d) > 5e-5, axis=1))[0]
            a = {
                "componentType": 5126,
                "count": int(n_new),
                "type": "VEC3",
                "min": [float(x) for x in new_d.min(axis=0)],
                "max": [float(x) for x in new_d.max(axis=0)],
            }
            if len(nz) > 0:
                idx_dt = np.uint16 if n_new < 65536 else np.uint32
                idx_ct = 5123 if n_new < 65536 else 5125
                ibvi = append_bv(nz.astype(idx_dt).tobytes())
                vbvi = append_bv(new_d[nz].astype(np.float32).tobytes())
                a["sparse"] = {
                    "count": int(len(nz)),
                    "indices": {"bufferView": ibvi, "componentType": idx_ct},
                    "values": {"bufferView": vbvi},
                }
            new_accs[ai] = a

    while len(new_bin) % 4 != 0:
        new_bin.append(0)
    g["buffers"] = [{"byteLength": len(new_bin)}]
    g["bufferViews"] = new_bvs
    g["accessors"] = new_accs

    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(new_bin)
    with open(FILM_GLB, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<I4s", len(jbytes), b"JSON"))
        f.write(jbytes)
        f.write(struct.pack("<I4s", len(new_bin), b"BIN\x00"))
        f.write(new_bin)
    print(f"Wrote {FILM_GLB} ({FILM_GLB.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
