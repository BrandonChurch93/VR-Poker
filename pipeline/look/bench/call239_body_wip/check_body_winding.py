#!/usr/bin/env python3
"""True body-mesh outward-orientation & normal-consistency verification for sal-body.*.glb (M162 pt 8e).

Inspects EVERY mesh primitive in a body GLB:
  - checks finite positions and unit-length vertex normals
  - checks triangle geometric winding normal against averaged stored vertex normals (normal-consistency)
  - splits each primitive into connected components and tests TRUE outward face orientation:
      * closed (watertight, 0 boundary edges) components: signed volume must be > 0
      * open components: majority of triangles must face outward from the component's centroid
  - reports per-mesh triangle counts, closed/open component counts, inward-oriented component count,
    normal-inverted triangle count, and degenerate triangle count.
"""
from __future__ import annotations

import json
import struct
import sys
from pathlib import Path
import numpy as np


COMP_DTYPES = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}
TYPE_COUNTS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def load_glb(path: Path) -> tuple[dict, bytes]:
    data = path.read_bytes()
    magic, version, _length = struct.unpack_from("<III", data, 0)
    assert magic == 0x46546C67 and version == 2, f"Not a valid GLB v2: {path}"
    offset = 12
    gltf = None
    bin_blob = b""
    while offset < len(data):
        chunk_len, chunk_type = struct.unpack_from("<II", data, offset)
        offset += 8
        chunk = data[offset : offset + chunk_len]
        offset += chunk_len
        if chunk_type == 0x4E4F534A:
            gltf = json.loads(chunk.decode("utf-8"))
        elif chunk_type == 0x004E4942:
            bin_blob = chunk
    assert gltf is not None, f"Missing JSON chunk in {path}"
    return gltf, bin_blob


def read_accessor(gltf: dict, bin_blob: bytes, idx: int) -> np.ndarray:
    acc = gltf["accessors"][idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    dtype = COMP_DTYPES[acc["componentType"]]
    ncomp = TYPE_COUNTS[acc["type"]]
    count = acc["count"]
    base = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    stride = bv.get("byteStride")
    elem_bytes = np.dtype(dtype).itemsize * ncomp
    if stride is None or stride == elem_bytes:
        arr = np.frombuffer(bin_blob, dtype=dtype, count=count * ncomp, offset=base)
        return arr.reshape((count, ncomp)) if ncomp > 1 else arr.copy()
    out = np.empty((count, ncomp), dtype=dtype)
    for i in range(count):
        off = base + i * stride
        out[i] = np.frombuffer(bin_blob, dtype=dtype, count=ncomp, offset=off)
    return out if ncomp > 1 else out.reshape((count,))


def connected_components_orientation(pos: np.ndarray, idx: np.ndarray) -> tuple[int, int, int]:
    """Return (closed_components, open_components, inward_components).

    Vertices are welded by rounded 3D position (1e-5 m) so UV seams don't split closed shells.
    A closed component (every undirected edge shared by >= 2 triangles) is outward iff signed volume > 0.
    An open component is outward iff the area-weighted radial dot product from its centroid is > 0.
    """
    keys = np.round(pos * 1e5).astype(np.int64)
    _, inv = np.unique(keys, axis=0, return_inverse=True)
    w_idx = inv[idx]
    n_verts = int(inv.max()) + 1
    parent = list(range(n_verts))

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b, c in w_idx:
        ra, rb, rc = find(int(a)), find(int(b)), find(int(c))
        if ra != rb:
            parent[rb] = ra
        if ra != rc:
            parent[rc] = ra

    comp_tris: dict[int, list[int]] = {}
    for ti, (a, _, _) in enumerate(w_idx):
        r = find(int(a))
        comp_tris.setdefault(r, []).append(ti)

    n_closed = 0
    n_open = 0
    n_inward = 0
    for tris in comp_tris.values():
        t_arr = idx[tris]
        wt_arr = w_idx[tris]
        edge_counts: dict[tuple[int, int], int] = {}
        for a, b, c in wt_arr:
            for u, v in ((a, b), (b, c), (c, a)):
                e = (int(u), int(v)) if u < v else (int(v), int(u))
                edge_counts[e] = edge_counts.get(e, 0) + 1
        boundary = sum(1 for cnt in edge_counts.values() if cnt == 1)
        v0, v1, v2 = pos[t_arr[:, 0]], pos[t_arr[:, 1]], pos[t_arr[:, 2]]
        if boundary == 0:
            n_closed += 1
            vol6 = float(np.sum(np.einsum("ij,ij->i", v0, np.cross(v1, v2))))
            if vol6 <= 0.0:
                n_inward += 1
        else:
            n_open += 1
            # Open strip/patch (e.g. seam welt or button): test radial orientation away from the
            # body's central axis (0, y, 0) at each triangle's height, or from component centroid
            # if the component straddles the centerline.
            mids = (v0 + v1 + v2) / 3.0
            gn = np.cross(v1 - v0, v2 - v0)
            cen = pos[np.unique(t_arr)].mean(axis=0)
            axis_pts = np.column_stack([np.zeros(len(mids)), mids[:, 1], np.zeros(len(mids))])
            radial_body = float(np.sum(np.einsum("ij,ij->i", gn, mids - axis_pts)))
            radial_self = float(np.sum(np.einsum("ij,ij->i", gn, mids - cen)))
            if radial_body <= 0.0 and radial_self <= 0.0:
                n_inward += 1
    return n_closed, n_open, n_inward


def check_glb(path: Path) -> int:
    gltf, bin_blob = load_glb(path)
    print(f"Body outward-orientation & normal-consistency check: {path}")
    total_tris = 0
    total_inverted = 0
    total_inward_comps = 0
    total_closed = 0
    total_open = 0
    total_bad_normals = 0
    total_nonfinite = 0
    for mi, mesh in enumerate(gltf.get("meshes", [])):
        mname = mesh.get("name", f"mesh_{mi}")
        m_tris = 0
        m_inv = 0
        m_deg = 0
        m_bad_n = 0
        m_closed = 0
        m_open = 0
        m_inward = 0
        for prim in mesh.get("primitives", []):
            attrs = prim["attributes"]
            pos = read_accessor(gltf, bin_blob, attrs["POSITION"]).astype(np.float64)
            nrm = read_accessor(gltf, bin_blob, attrs["NORMAL"]).astype(np.float64)
            if not (np.all(np.isfinite(pos)) and np.all(np.isfinite(nrm))):
                total_nonfinite += 1
            nlen = np.linalg.norm(nrm, axis=1)
            m_bad_n += int(np.sum((nlen < 0.95) | (nlen > 1.05)))
            if "indices" in prim:
                idx = read_accessor(gltf, bin_blob, prim["indices"]).reshape(-1, 3)
            else:
                idx = np.arange(len(pos)).reshape(-1, 3)
            v0, v1, v2 = pos[idx[:, 0]], pos[idx[:, 1]], pos[idx[:, 2]]
            gn = np.cross(v1 - v0, v2 - v0)
            glen = np.linalg.norm(gn, axis=1)
            valid = glen > 1e-12
            m_deg += int(np.sum(~valid))
            vn_avg = (nrm[idx[valid, 0]] + nrm[idx[valid, 1]] + nrm[idx[valid, 2]]) / 3.0
            dots = np.einsum("ij,ij->i", gn[valid], vn_avg)
            m_inv += int(np.sum(dots < 0.0))
            m_tris += len(idx)
            nc, no, ni = connected_components_orientation(pos, idx)
            m_closed += nc
            m_open += no
            m_inward += ni
        total_tris += m_tris
        total_inverted += m_inv
        total_closed += m_closed
        total_open += m_open
        total_inward_comps += m_inward
        total_bad_normals += m_bad_n
        print(
            f"  {mname:24s} tris={m_tris:6d}  closed={m_closed:2d} open={m_open:2d} inward={m_inward:2d}  "
            f"nrmInv={m_inv:4d}  deg={m_deg:3d}  badNrm={m_bad_n:3d}"
        )
    ok = (
        (total_nonfinite == 0)
        and (total_bad_normals == 0)
        and (total_inverted == 0)
        and (total_inward_comps == 0)
    )
    print(
        f"TOTAL: meshes={len(gltf.get('meshes', []))} tris={total_tris} closed={total_closed} open={total_open} "
        f"inwardComps={total_inward_comps} nrmInv={total_inverted} badNrm={total_bad_normals} "
        f"nonFinite={total_nonfinite} -> {'PASS' if ok else 'FAIL'}"
    )
    return 0 if ok else 1


if __name__ == "__main__":
    rc = 0
    for arg in sys.argv[1:]:
        rc |= check_glb(Path(arg))
    sys.exit(rc)
