#!/usr/bin/env python3
"""
Bake per-vertex rest-pose ambient occlusion into a head GLB as a custom attribute
`_HEAD_AO` (SCALAR, UNSIGNED_BYTE normalized, 1 byte/vertex) on skin primitives.

Rays are traced from every skin vertex across the upper hemisphere (48 Fibonacci
sphere directions) against ALL meshes in the GLB (skin, hair, eyeballs, teeth,
etc., transformed to rest world space via the glTF node hierarchy). Every existing
byte of the GLB's BIN chunk is preserved verbatim; the new `_HEAD_AO` data is
appended to the end of the BIN chunk.

Usage:
  python3 scripts/bake-head-ao.py <in.glb> <out.glb> [--rays 48] [--eps 0.0005] [--max-dist 0.12]
"""
import argparse
import json
import math
import os
import struct
import sys
import numpy as np

SKIN_MAT_NAMES = {
    "clay_head",
    "clay_head.002",
    "clay_head.004",
    "donnie_clay_face",
    "vince_clay_face",
    "sal_clay_face",
}

COMP_DTYPE = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}
TYPE_COUNT = {
    "SCALAR": 1,
    "VEC2": 2,
    "VEC3": 3,
    "VEC4": 4,
    "MAT2": 4,
    "MAT3": 9,
    "MAT4": 16,
}


def read_glb(path: str):
    with open(path, "rb") as f:
        data = f.read()
    magic, version, length = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF" or version != 2:
        raise ValueError(f"Not a glTF 2.0 GLB: {path}")
    off = 12
    gltf_json = None
    bin_chunk = b""
    while off < len(data):
        chunk_len, chunk_type = struct.unpack_from("<I4s", data, off)
        off += 8
        chunk_data = data[off : off + chunk_len]
        off += chunk_len
        if chunk_type == b"JSON":
            gltf_json = json.loads(chunk_data.decode("utf-8"))
        elif chunk_type == b"BIN\x00":
            bin_chunk = chunk_data
    return gltf_json, bin_chunk


def write_glb(path: str, gltf_json: dict, bin_chunk: bytes):
    json_bytes = json.dumps(gltf_json, separators=(",", ":")).encode("utf-8")
    json_pad = (4 - (len(json_bytes) % 4)) % 4
    json_bytes += b" " * json_pad
    bin_pad = (4 - (len(bin_chunk) % 4)) % 4
    bin_bytes = bin_chunk + (b"\x00" * bin_pad)
    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_bytes)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total_len))
        f.write(struct.pack("<I4s", len(json_bytes), b"JSON"))
        f.write(json_bytes)
        f.write(struct.pack("<I4s", len(bin_bytes), b"BIN\x00"))
        f.write(bin_bytes)


def read_accessor(gltf: dict, bin_chunk: bytes, acc_idx: int) -> np.ndarray:
    acc = gltf["accessors"][acc_idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    dtype = COMP_DTYPE[acc["componentType"]]
    ncomp = TYPE_COUNT[acc["type"]]
    count = acc["count"]
    byte_off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    stride = bv.get("byteStride")
    elem_bytes = np.dtype(dtype).itemsize * ncomp
    if not stride or stride == elem_bytes:
        arr = np.frombuffer(bin_chunk, dtype=dtype, count=count * ncomp, offset=byte_off)
        arr = arr.reshape((count, ncomp)) if ncomp > 1 else arr.copy()
    else:
        raw = np.frombuffer(bin_chunk, dtype=np.uint8, count=count * stride, offset=byte_off)
        raw = raw.reshape((count, stride))[:, :elem_bytes]
        arr = np.frombuffer(raw.tobytes(), dtype=dtype).reshape((count, ncomp))
    if acc.get("normalized"):
        info = np.iinfo(dtype)
        arr = arr.astype(np.float32) / float(info.max)
    return arr


def node_local_matrix(node: dict) -> np.ndarray:
    if "matrix" in node:
        return np.array(node["matrix"], dtype=np.float64).reshape((4, 4)).T
    M = np.eye(4, dtype=np.float64)
    if "scale" in node:
        sx, sy, sz = node["scale"]
        M = np.diag([sx, sy, sz, 1.0]) @ M
    if "rotation" in node:
        x, y, z, w = node["rotation"]
        R = np.array(
            [
                [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 0],
                [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 0],
                [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y), 0],
                [0, 0, 0, 1],
            ],
            dtype=np.float64,
        )
        M = R @ M
    if "translation" in node:
        tx, ty, tz = node["translation"]
        T = np.eye(4, dtype=np.float64)
        T[:3, 3] = [tx, ty, tz]
        M = T @ M
    return M


def compute_world_matrices(gltf: dict) -> dict[int, np.ndarray]:
    nodes = gltf.get("nodes", [])
    children_set = set()
    for n in nodes:
        for c in n.get("children", []):
            children_set.add(c)
    roots = [i for i in range(len(nodes)) if i not in children_set]
    world = {}

    def dfs(idx: int, parent_m: np.ndarray):
        wm = parent_m @ node_local_matrix(nodes[idx])
        world[idx] = wm
        for c in nodes[idx].get("children", []):
            dfs(c, wm)

    for r in roots:
        dfs(r, np.eye(4, dtype=np.float64))
    return world


def fibonacci_sphere(n: int) -> np.ndarray:
    i = np.arange(n, dtype=np.float64) + 0.5
    phi = np.arccos(1.0 - 2.0 * i / n)
    theta = math.pi * (1.0 + 5.0**0.5) * i
    x = np.sin(phi) * np.cos(theta)
    y = np.cos(phi)
    z = np.sin(phi) * np.sin(theta)
    return np.stack([x, y, z], axis=1)


def compute_ao_for_vertices(
    verts: np.ndarray,
    normals: np.ndarray,
    tri_v0: np.ndarray,
    tri_v1: np.ndarray,
    tri_v2: np.ndarray,
    n_rays: int = 48,
    eps: float = 0.0005,
    max_dist: float = 0.12,
    grid_n: int = 24,
) -> np.ndarray:
    """
    Exact ray-triangle ambient occlusion using global Fibonacci directions + 2D grid binning.
    For each direction d, project vertices & triangles onto orthonormal (u, v, d).
    A ray from vertex p along +d hits triangle (a, b, c) iff (pu, pv) lies inside 2D triangle
    (au, av)-(bu, bv)-(cu, cv) and interpolated hit depth hd satisfies eps < hd - pd < max_dist.
    """
    dirs = fibonacci_sphere(n_rays)
    nv = len(verts)
    hit_count = np.zeros(nv, dtype=np.float32)
    ray_count = np.zeros(nv, dtype=np.float32)

    for d in dirs:
        nd = normals @ d
        active_idx = np.where(nd > 0.18)[0]
        if len(active_idx) == 0:
            continue
        ray_count[active_idx] += 1.0

        # Build orthonormal basis (u, v, d)
        ref = np.array([0.0, 1.0, 0.0]) if abs(d[1]) < 0.9 else np.array([1.0, 0.0, 0.0])
        u = np.cross(ref, d)
        u /= np.linalg.norm(u)
        v = np.cross(d, u)

        # Project active vertices
        av = verts[active_idx]
        pu = av @ u
        pv = av @ v
        pd = av @ d

        # Project all triangles
        au, av_ = tri_v0 @ u, tri_v0 @ v
        bu, bv_ = tri_v1 @ u, tri_v1 @ v
        cu, cv_ = tri_v2 @ u, tri_v2 @ v
        ad, bd, cd = tri_v0 @ d, tri_v1 @ d, tri_v2 @ d

        # Precompute 2D triangle signed area (double)
        e0u, e0v = bu - au, bv_ - av_
        e1u, e1v = cu - au, cv_ - av_
        det = e0u * e1v - e0v * e1u
        valid_tri = np.abs(det) > 1e-12
        inv_det = np.where(valid_tri, 1.0 / np.where(valid_tri, det, 1.0), 0.0)

        # Grid bounds from active vertices
        umin, umax = pu.min() - 1e-4, pu.max() + 1e-4
        vmin, vmax = pv.min() - 1e-4, pv.max() + 1e-4
        du = (umax - umin) / grid_n
        dv = (vmax - vmin) / grid_n

        # Bin active vertices
        v_cu = np.clip(((pu - umin) / du).astype(np.int32), 0, grid_n - 1)
        v_cv = np.clip(((pv - vmin) / dv).astype(np.int32), 0, grid_n - 1)
        v_cell = v_cu * grid_n + v_cv

        # Triangle AABBs in grid coordinates
        t_umin = np.minimum(np.minimum(au, bu), cu)
        t_umax = np.maximum(np.maximum(au, bu), cu)
        t_vmin = np.minimum(np.minimum(av_, bv_), cv_)
        t_vmax = np.maximum(np.maximum(av_, bv_), cv_)
        t_cu0 = np.clip(((t_umin - umin) / du).astype(np.int32), 0, grid_n - 1)
        t_cu1 = np.clip(((t_umax - umin) / du).astype(np.int32), 0, grid_n - 1)
        t_cv0 = np.clip(((t_vmin - vmin) / dv).astype(np.int32), 0, grid_n - 1)
        t_cv1 = np.clip(((t_vmax - vmin) / dv).astype(np.int32), 0, grid_n - 1)

        # Keep only triangles overlapping grid and non-degenerate
        in_grid = (
            valid_tri
            & (t_umax >= umin)
            & (t_umin <= umax)
            & (t_vmax >= vmin)
            & (t_vmin <= vmax)
        )
        t_idx_all = np.where(in_grid)[0]

        # Build cell -> triangle lists
        cell_tris: list[list[int]] = [[] for _ in range(grid_n * grid_n)]
        for ti in t_idx_all:
            for cx in range(t_cu0[ti], t_cu1[ti] + 1):
                base = cx * grid_n
                for cy in range(t_cv0[ti], t_cv1[ti] + 1):
                    cell_tris[base + cy].append(ti)

        # Test each occupied cell
        order = np.argsort(v_cell)
        sorted_cells = v_cell[order]
        uniq_cells, starts, counts = np.unique(sorted_cells, return_index=True, return_counts=True)
        occluded_local = np.zeros(len(active_idx), dtype=bool)

        for cell_id, st, cnt in zip(uniq_cells, starts, counts):
            tlist = cell_tris[cell_id]
            if not tlist:
                continue
            v_loc = order[st : st + cnt]
            ti = np.array(tlist, dtype=np.int32)
            # Broadcast (nv_cell, nt_cell)
            qu = pu[v_loc, None] - au[None, ti]
            qv = pv[v_loc, None] - av_[None, ti]
            invd = inv_det[None, ti]
            b1 = (qu * e1v[None, ti] - qv * e1u[None, ti]) * invd
            b2 = (e0u[None, ti] * qv - e0v[None, ti] * qu) * invd
            inside = (b1 >= -1e-5) & (b2 >= -1e-5) & (b1 + b2 <= 1.0 + 1e-5)
            if not inside.any():
                continue
            hd = ad[None, ti] + b1 * (bd[None, ti] - ad[None, ti]) + b2 * (cd[None, ti] - ad[None, ti])
            dist = hd - pd[v_loc, None]
            hit = inside & (dist > eps) & (dist < max_dist)
            occluded_local[v_loc] = hit.any(axis=1)

        hit_count[active_idx[occluded_local]] += 1.0

    ao = 1.0 - np.where(ray_count > 0, hit_count / np.maximum(ray_count, 1.0), 0.0)
    return np.clip(ao, 0.0, 1.0).astype(np.float32)


def bake_glb(in_path: str, out_path: str, n_rays: int = 48, eps: float = 0.002, max_dist: float = 0.12):
    gltf, bin_chunk = read_glb(in_path)
    world_mats = compute_world_matrices(gltf)
    materials = gltf.get("materials", [])
    meshes = gltf.get("meshes", [])
    nodes = gltf.get("nodes", [])

    # Collect ALL occluder triangles (skin, hair, eyeballs, teeth, etc.) in rest world space
    all_v0, all_v1, all_v2 = [], [], []
    skin_targets = []  # (mesh_idx, prim_idx, node_world_mat)
    seen_prim = set()

    for node_idx, node in enumerate(nodes):
        if "mesh" not in node:
            continue
        mesh_idx = node["mesh"]
        wm = world_mats.get(node_idx, np.eye(4, dtype=np.float64))
        mesh = meshes[mesh_idx]
        for prim_idx, prim in enumerate(mesh.get("primitives", [])):
            attrs = prim.get("attributes", {})
            if "POSITION" not in attrs:
                continue
            pos = read_accessor(gltf, bin_chunk, attrs["POSITION"]).astype(np.float64)
            pos_h = np.concatenate([pos, np.ones((len(pos), 1), dtype=np.float64)], axis=1)
            pos_w = (pos_h @ wm.T)[:, :3]

            if "indices" in prim:
                idx = read_accessor(gltf, bin_chunk, prim["indices"]).astype(np.int32).reshape(-1)
            else:
                idx = np.arange(len(pos_w), dtype=np.int32)
            tris = idx[: (len(idx) // 3) * 3].reshape(-1, 3)
            all_v0.append(pos_w[tris[:, 0]])
            all_v1.append(pos_w[tris[:, 1]])
            all_v2.append(pos_w[tris[:, 2]])

            mat_idx = prim.get("material")
            mat_name = materials[mat_idx].get("name", "") if mat_idx is not None else ""
            if mat_name in SKIN_MAT_NAMES and (mesh_idx, prim_idx) not in seen_prim:
                seen_prim.add((mesh_idx, prim_idx))
                skin_targets.append((mesh_idx, prim_idx, wm, mat_name))

    tri_v0 = np.concatenate(all_v0, axis=0)
    tri_v1 = np.concatenate(all_v1, axis=0)
    tri_v2 = np.concatenate(all_v2, axis=0)

    new_bin = bytearray(bin_chunk)
    orig_bin_len = len(new_bin)
    orig_file_bytes = os.path.getsize(in_path)

    stats = []
    for mesh_idx, prim_idx, wm, mat_name in skin_targets:
        prim = meshes[mesh_idx]["primitives"][prim_idx]
        attrs = prim["attributes"]
        pos = read_accessor(gltf, bin_chunk, attrs["POSITION"]).astype(np.float64)
        pos_h = np.concatenate([pos, np.ones((len(pos), 1), dtype=np.float64)], axis=1)
        pos_w = (pos_h @ wm.T)[:, :3]

        if "NORMAL" in attrs:
            nrm = read_accessor(gltf, bin_chunk, attrs["NORMAL"]).astype(np.float64)
            nrm_m = np.linalg.inv(wm[:3, :3]).T
            nrm_w = nrm @ nrm_m.T
            nrm_w /= np.maximum(np.linalg.norm(nrm_w, axis=1, keepdims=True), 1e-8)
        else:
            nrm_w = np.zeros_like(pos_w)
            nrm_w[:, 2] = 1.0

        ao = compute_ao_for_vertices(pos_w, nrm_w, tri_v0, tri_v1, tri_v2, n_rays=n_rays, eps=eps, max_dist=max_dist)
        ao_u8 = np.clip(np.round(ao * 255.0), 0, 255).astype(np.uint8)

        # Pad BIN chunk to 4-byte boundary before appending
        pad = (4 - (len(new_bin) % 4)) % 4
        if pad:
            new_bin.extend(b"\x00" * pad)
        bv_off = len(new_bin)
        new_bin.extend(ao_u8.tobytes())
        bv_idx = len(gltf["bufferViews"])
        gltf["bufferViews"].append(
            {
                "buffer": 0,
                "byteOffset": bv_off,
                "byteLength": len(ao_u8),
                "target": 34962,  # ARRAY_BUFFER
            }
        )
        acc_idx = len(gltf["accessors"])
        gltf["accessors"].append(
            {
                "bufferView": bv_idx,
                "componentType": 5121,  # UNSIGNED_BYTE
                "normalized": True,
                "count": len(ao_u8),
                "type": "SCALAR",
                "min": [int(ao_u8.min())],
                "max": [int(ao_u8.max())],
            }
        )
        attrs["_HEAD_AO"] = acc_idx
        stats.append(
            {
                "mat": mat_name,
                "verts": len(ao_u8),
                "ao_min": float(ao.min()),
                "ao_p10": float(np.percentile(ao, 10)),
                "ao_med": float(np.median(ao)),
                "ao_p90": float(np.percentile(ao, 90)),
            }
        )

    # Update buffer[0].byteLength
    gltf["buffers"][0]["byteLength"] = len(new_bin)
    write_glb(out_path, gltf, bytes(new_bin))
    new_file_bytes = os.path.getsize(out_path)
    # Verify prefix verbatim
    assert bytes(new_bin[:orig_bin_len]) == bin_chunk, "Original BIN bytes modified!"
    print(
        json.dumps(
            {
                "in": os.path.basename(in_path),
                "tris_occluder": len(tri_v0),
                "orig_bytes": orig_file_bytes,
                "new_bytes": new_file_bytes,
                "added_bytes": new_file_bytes - orig_file_bytes,
                "prims": stats,
            }
        )
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("input")
    p.add_argument("output")
    p.add_argument("--rays", type=int, default=48)
    p.add_argument("--eps", type=float, default=0.002)
    p.add_argument("--max-dist", type=float, default=0.12)
    args = p.parse_args()
    bake_glb(args.input, args.output, n_rays=args.rays, eps=args.eps, max_dist=args.max_dist)
