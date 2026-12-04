#!/usr/bin/env python3
"""True body-mesh winding & normal verification for sal-body.*.glb (M154 pt 6).

Unlike pipeline/blender/look/check_winding.py (which only inspects head meshes named
eyeball/cigar/teeth/tongue), this script inspects EVERY mesh primitive in a body GLB:
  - checks finite positions and unit-length vertex normals
  - checks triangle geometric winding normal against averaged stored vertex normals
  - reports per-mesh triangle counts, inverted-winding count, and degenerate count.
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


def check_glb(path: Path) -> int:
    gltf, bin_blob = load_glb(path)
    print(f"Body winding check: {path}")
    total_tris = 0
    total_inverted = 0
    total_bad_normals = 0
    total_nonfinite = 0
    for mi, mesh in enumerate(gltf.get("meshes", [])):
        mname = mesh.get("name", f"mesh_{mi}")
        m_tris = 0
        m_inv = 0
        m_deg = 0
        m_bad_n = 0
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
        total_tris += m_tris
        total_inverted += m_inv
        total_bad_normals += m_bad_n
        print(f"  {mname:24s} tris={m_tris:6d}  inverted={m_inv:4d}  deg={m_deg:3d}  badNormals={m_bad_n:3d}")
    ok = (total_nonfinite == 0) and (total_bad_normals == 0) and (total_inverted == 0)
    print(f"TOTAL: meshes={len(gltf.get('meshes', []))} tris={total_tris} inverted={total_inverted} badNormals={total_bad_normals} nonFinite={total_nonfinite} -> {'PASS' if ok else 'FAIL'}")
    return 0 if ok else 1


if __name__ == "__main__":
    rc = 0
    for arg in sys.argv[1:]:
        rc |= check_glb(Path(arg))
    sys.exit(rc)
