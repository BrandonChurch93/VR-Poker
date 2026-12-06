#!/usr/bin/env python3
"""
B1264 (4): Trim Sal's film head mesh (`mesh[3] 'head'`) from 45,398 vertices to <= 44,750
(strictly under the 45,000 showcase.json film.headPoints budget) by collapsing ~650 shortest
interior non-seam edges strictly on the back of the head (z < -0.11, zero morph delta across
all 45 targets). Every vertex on the front face, eyes, lids, brows, nose, cheeks, ears, mouth,
and every morph-target delta is preserved 100% identically.
"""
import json
import struct
from collections import defaultdict
from pathlib import Path

import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
TARGET_MAX_VERTS = 44750


def read_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = bytearray(data[boff + 8 : boff + 8 + blen])
    return g, buf


def write_glb(g, buf: bytes) -> bytes:
    out_buf = bytes(buf)
    while len(out_buf) % 4 != 0:
        out_buf += b"\x00"
    g["buffers"][0]["byteLength"] = len(out_buf)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(out_buf)
    out = bytearray()
    out.extend(struct.pack("<III", 0x46546C67, 2, total))
    out.extend(struct.pack("<II", len(jbytes), 0x4E4F534A))
    out.extend(jbytes)
    out.extend(struct.pack("<II", len(out_buf), 0x004E4942))
    out.extend(out_buf)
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


def append_bv(g, buf: bytearray, raw: bytes, target=None) -> int:
    while len(buf) % 4 != 0:
        buf.append(0)
    off = len(buf)
    buf.extend(raw)
    bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw)}
    if target is not None:
        bv["target"] = target
    idx = len(g["bufferViews"])
    g["bufferViews"].append(bv)
    return idx


def compact_glb(g, buf: bytearray) -> bytearray:
    ref_bv = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            ref_bv.add(acc["bufferView"])
        if "sparse" in acc:
            ref_bv.add(acc["sparse"]["indices"]["bufferView"])
            ref_bv.add(acc["sparse"]["values"]["bufferView"])
    for im in g.get("images", []):
        if "bufferView" in im:
            ref_bv.add(im["bufferView"])

    new_buf = bytearray()
    old2new = {}
    new_bvs = []
    for oi, bv in enumerate(g["bufferViews"]):
        if oi not in ref_bv:
            continue
        while len(new_buf) % 4 != 0:
            new_buf.append(0)
        off, ln = bv.get("byteOffset", 0), bv["byteLength"]
        noff = len(new_buf)
        new_buf.extend(buf[off : off + ln])
        nbv = dict(bv)
        nbv["byteOffset"] = noff
        old2new[oi] = len(new_bvs)
        new_bvs.append(nbv)
    g["bufferViews"] = new_bvs
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = old2new[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = old2new[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = old2new[acc["sparse"]["values"]["bufferView"]]
    for im in g.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = old2new[im["bufferView"]]
    return new_buf


def main():
    p = REPO / "public/models/sal/sal-head.film.glb"
    g, buf = read_glb(p)
    prim = g["meshes"][3]["primitives"][0]
    pos = get_acc(g, buf, prim["attributes"]["POSITION"]).astype(np.float32)
    nrm = get_acc(g, buf, prim["attributes"]["NORMAL"]).astype(np.float32)
    uv = get_acc(g, buf, prim["attributes"]["TEXCOORD_0"]).astype(np.float32)
    tan = get_acc(g, buf, prim["attributes"]["TANGENT"]).astype(np.float32) if "TANGENT" in prim["attributes"] else None
    tris = get_acc(g, buf, prim["indices"]).reshape(-1, 3).astype(np.int32)
    n_verts = len(pos)
    need_remove = n_verts - TARGET_MAX_VERTS
    print(f"Start film head: verts={n_verts}, tris={len(tris)}, need_remove={need_remove}")
    if need_remove <= 0:
        print("Already under target; nothing to do.")
        return

    # 1. Identify static back-of-head vertices (z < -0.11, zero morph delta across all targets)
    max_d = np.zeros(n_verts, dtype=np.float32)
    for t in prim.get("targets", []):
        dp = get_acc(g, buf, t["POSITION"])
        max_d = np.maximum(max_d, np.linalg.norm(dp, axis=1))
    static_back = (pos[:, 2] < -0.11) & (max_d < 1e-6)

    # 2. Identify boundary / UV-seam vertices: any vertex incident to an edge with != 2 triangles
    #    OR any vertex whose 3D position is shared by another vertex (UV seam split).
    edge_tris = defaultdict(list)
    v_tris = defaultdict(set)
    for ti, (a, b, c) in enumerate(tris):
        v_tris[a].add(ti)
        v_tris[b].add(ti)
        v_tris[c].add(ti)
        for u, v in ((a, b), (b, c), (c, a)):
            e = (u, v) if u < v else (v, u)
            edge_tris[e].append(ti)

    boundary_v = set()
    for (u, v), tlist in edge_tris.items():
        if len(tlist) != 2:
            boundary_v.add(u)
            boundary_v.add(v)

    # Detect UV-seam split vertices (same quantized 3D position appearing > 1 time)
    pos_q = np.round(pos * 1e5).astype(np.int64)
    pos_counts = defaultdict(int)
    for i in range(n_verts):
        pos_counts[(int(pos_q[i, 0]), int(pos_q[i, 1]), int(pos_q[i, 2]))] += 1
    for i in range(n_verts):
        if pos_counts[(int(pos_q[i, 0]), int(pos_q[i, 1]), int(pos_q[i, 2]))] > 1:
            boundary_v.add(i)

    # 3. Collect candidate interior edges strictly inside static_back & away from seams/boundaries
    cand_edges = []
    for (u, v), tlist in edge_tris.items():
        if len(tlist) != 2:
            continue
        if not (static_back[u] and static_back[v]):
            continue
        if u in boundary_v or v in boundary_v:
            continue
        el = float(np.linalg.norm(pos[u] - pos[v]))
        cand_edges.append((el, u, v))
    cand_edges.sort(key=lambda x: x[0])
    print(f"Candidate safe back-of-head interior edges: {len(cand_edges)}")

    # 4. Greedily collapse shortest non-overlapping edges (one-ring disjoint per edge,
    #    checking link condition & non-flipped normals so zero folds or non-manifold edges occur)
    alive_tri = np.ones(len(tris), dtype=bool)
    removed_v = set()
    locked_v = set()  # lock 1-ring around collapsed edges so each collapse is locally clean & fast
    # Build vertex -> neighbor set
    v_nbrs = defaultdict(set)
    for u, v in edge_tris.keys():
        v_nbrs[u].add(v)
        v_nbrs[v].add(u)

    def tri_normal(a, b, c):
        cr = np.cross(pos[b] - pos[a], pos[c] - pos[a])
        ln = np.linalg.norm(cr)
        return cr / ln if ln > 1e-12 else np.zeros(3, dtype=np.float32)

    collapsed = 0
    for el, u, v in cand_edges:
        if collapsed >= need_remove:
            break
        if u in locked_v or v in locked_v:
            continue
        # Link condition: common neighbors of u and v must be exactly 2
        common = v_nbrs[u] & v_nbrs[v]
        if len(common) != 2:
            continue
        # Check no triangle incident to u (excluding the 2 shared with v) flips when u -> v
        ok = True
        for ti in v_tris[u]:
            if not alive_tri[ti]:
                continue
            a, b, c = tris[ti]
            if v in (a, b, c):
                continue
            old_n = tri_normal(a, b, c)
            na = v if a == u else a
            nb = v if b == u else b
            nc = v if c == u else c
            new_n = tri_normal(na, nb, nc)
            if float(np.dot(old_n, new_n)) < 0.70:
                ok = False
                break
        if not ok:
            continue

        # Collapse u into v (keep v's exact position/normal/UV so zero interpolation error!)
        for ti in list(v_tris[u]):
            if not alive_tri[ti]:
                continue
            a, b, c = tris[ti]
            if v in (a, b, c):
                alive_tri[ti] = False
            else:
                tris[ti] = [v if x == u else x for x in (a, b, c)]
                v_tris[v].add(ti)
        removed_v.add(u)
        locked_v.add(u)
        locked_v.add(v)
        locked_v.update(v_nbrs[u])
        locked_v.update(v_nbrs[v])
        collapsed += 1

    print(f"Collapsed {collapsed} safe back-of-head edges -> removed {len(removed_v)} verts")
    assert collapsed >= need_remove, f"Only collapsed {collapsed} < {need_remove}"

    # 5. Compact vertex arrays & remap indices + ALL morph targets cleanly
    keep_mask = np.ones(n_verts, dtype=bool)
    for u in removed_v:
        keep_mask[u] = False
    old2new = np.full(n_verts, -1, dtype=np.int32)
    new_indices = np.nonzero(keep_mask)[0]
    old2new[new_indices] = np.arange(len(new_indices), dtype=np.int32)

    new_tris = old2new[tris[alive_tri]]
    assert np.all(new_tris >= 0)
    new_n = len(new_indices)
    print(f"New film head: verts={new_n}, tris={len(new_tris)}")
    assert new_n <= 45000

    # Replace base vertex attributes
    def replace_attr(attr_name, arr, acc_type):
        acc_i = prim["attributes"][attr_name]
        bv_i = append_bv(g, buf, arr.astype(np.float32).tobytes(), target=34962)
        acc = g["accessors"][acc_i]
        acc["bufferView"] = bv_i
        acc["byteOffset"] = 0
        acc["count"] = new_n
        acc["type"] = acc_type
        acc["componentType"] = 5126
        if attr_name == "POSITION":
            acc["min"] = arr.min(axis=0).astype(float).tolist()
            acc["max"] = arr.max(axis=0).astype(float).tolist()

    replace_attr("POSITION", pos[new_indices], "VEC3")
    replace_attr("NORMAL", nrm[new_indices], "VEC3")
    replace_attr("TEXCOORD_0", uv[new_indices], "VEC2")
    if tan is not None:
        replace_attr("TANGENT", tan[new_indices], "VEC4")

    # Replace index buffer (UINT16 since new_n < 65535!)
    idx_acc_i = prim["indices"]
    idx_arr = new_tris.ravel().astype(np.uint16)
    idx_bv = append_bv(g, buf, idx_arr.tobytes(), target=34963)
    idx_acc = g["accessors"][idx_acc_i]
    idx_acc["bufferView"] = idx_bv
    idx_acc["byteOffset"] = 0
    idx_acc["count"] = len(idx_arr)
    idx_acc["componentType"] = 5123

    # Remap every morph target cleanly (keeping sparse representation for compactness!)
    for t in prim.get("targets", []):
        for attr_name, acc_i in t.items():
            full = get_acc(g, buf, acc_i).astype(np.float32)
            sub = full[new_indices]
            acc = g["accessors"][acc_i]
            nz = np.nonzero(np.any(np.abs(sub) > 1e-7, axis=1))[0]
            acc["count"] = new_n
            acc.pop("bufferView", None)
            acc.pop("byteOffset", None)
            if len(nz) > 0:
                s_idx = nz.astype(np.uint16)
                s_val = sub[nz].astype(np.float32)
                ibv = append_bv(g, buf, s_idx.tobytes())
                vbv = append_bv(g, buf, s_val.tobytes())
                acc["sparse"] = {
                    "count": int(len(nz)),
                    "indices": {"bufferView": ibv, "byteOffset": 0, "componentType": 5123},
                    "values": {"bufferView": vbv, "byteOffset": 0},
                }
                acc["min"] = sub.min(axis=0).astype(float).tolist()
                acc["max"] = sub.max(axis=0).astype(float).tolist()
            else:
                acc.pop("sparse", None)
                acc["min"] = [0.0, 0.0, 0.0]
                acc["max"] = [0.0, 0.0, 0.0]

    new_buf = compact_glb(g, buf)
    out = write_glb(g, bytes(new_buf))
    p.write_bytes(out)
    print(f"WROTE {p.name}: {len(out):,} B (verts={new_n} <= 45,000)")


if __name__ == "__main__":
    main()
