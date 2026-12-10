#!/usr/bin/env python3
"""B5887: Straight full-breadth cigar (r=0.85 about cigar axis, +10.0 deg pitch
about band middle [45.0, -82.2, 33.3] mm) and rideM.mouthSmileLeft.y = -0.60 mm.

Edits public/assets/men/sal-head.{film,rough}.glb in place over ae31794f1:
  1. Scales cigar (+ cigar_3 if present) uniformly by r=0.85 perpendicular to
     the cigar's own PCA centerline axis passing through the band middle pivot
     [45.0, -82.2, 33.3] mm.
  2. Rotates cigar (+ cigar_3) rigidly by +10.0 deg around the horizontal axis
     perpendicular to the cigar centerline through the band middle pivot
     (inner bite end drops, outer ember rises; band middle moves 0.000 mm).
  3. Updates normals accordingly and sets cigar node
     extras.rideM.mouthSmileLeft[1] = -0.0006 (-0.60 mm).
  4. Leaves head mesh, morphs, _PART 1..5, and protected rough vertices untouched,
     and pads the GLB JSON chunk to exact original length (+0 B, 0 draws added).
"""

import json
import math
import struct
from pathlib import Path
import numpy as np


def node_world_matrix(gltf: dict, node_idx: int) -> np.ndarray:
    parent = {}
    for pi, n in enumerate(gltf["nodes"]):
        for ch in n.get("children", []):
            parent[ch] = pi

    def local_mat(idx: int) -> np.ndarray:
        n = gltf["nodes"][idx]
        if "matrix" in n:
            return np.array(n["matrix"], dtype=np.float64).reshape(4, 4).T
        M = np.eye(4, dtype=np.float64)
        if "scale" in n:
            M = np.diag([n["scale"][0], n["scale"][1], n["scale"][2], 1.0]) @ M
        if "rotation" in n:
            x, y, z, w = n["rotation"]
            R = np.array([
                [1 - 2*(y*y + z*z), 2*(x*y - z*w),     2*(x*z + y*w),     0],
                [2*(x*y + z*w),     1 - 2*(x*x + z*z), 2*(y*z - x*w),     0],
                [2*(x*z - y*w),     2*(y*z + x*w),     1 - 2*(x*x + y*y), 0],
                [0, 0, 0, 1],
            ], dtype=np.float64)
            M = R @ M
        if "translation" in n:
            T = np.eye(4, dtype=np.float64)
            T[:3, 3] = n["translation"]
            M = T @ M
        return M

    chain = []
    cur = node_idx
    while cur is not None:
        chain.append(cur)
        cur = parent.get(cur)
    M = np.eye(4, dtype=np.float64)
    for idx in reversed(chain):
        M = M @ local_mat(idx)
    return M


def mend_tier(glb_path: Path, tier: str) -> None:
    raw = bytearray(glb_path.read_bytes())
    orig_len = len(raw)

    jlen = struct.unpack_from("<I", raw, 12)[0]
    assert raw[16:20] == b"JSON"
    gltf = json.loads(raw[20 : 20 + jlen].decode("utf-8"))

    boff = 20 + jlen
    blen = struct.unpack_from("<I", raw, boff)[0]
    assert raw[boff + 4 : boff + 8] == b"BIN\x00"
    bin_view = memoryview(raw)[boff + 8 : boff + 8 + blen]

    def acc_slice(acc_idx: int):
        acc = gltf["accessors"][acc_idx]
        bv = gltf["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
        dt = {5126: "<f4", 5125: "<u4", 5123: "<u2", 5121: "<u1"}[acc["componentType"]]
        arr = np.frombuffer(bin_view, dtype=dt, count=acc["count"] * nc, offset=off)
        return (arr.reshape(-1, nc) if nc > 1 else arr), acc

    nodes = gltf["nodes"]
    cigar_idx = next(i for i, n in enumerate(nodes) if n.get("name") == "cigar")
    cigar3_idx = next((i for i, n in enumerate(nodes) if n.get("name") == "cigar_3"), None)
    target_nodes = [cigar_idx] + ([cigar3_idx] if cigar3_idx is not None else [])

    # Collect world positions across cigar (+ cigar_3) to compute PCA axis
    world_pts = []
    for n_idx in target_nodes:
        M = node_world_matrix(gltf, n_idx)
        mesh = gltf["meshes"][nodes[n_idx]["mesh"]]
        for prim in mesh["primitives"]:
            pos, _ = acc_slice(prim["attributes"]["POSITION"])
            p = pos.astype(np.float64)
            pw = (M @ np.hstack([p, np.ones((p.shape[0], 1))]).T).T[:, :3] * 1e3
            world_pts.append(pw)
    all_w = np.vstack(world_pts)
    mean_c = all_w.mean(axis=0)
    _, _, Vt = np.linalg.svd(all_w - mean_c, full_matrices=False)
    axis = Vt[0]
    if axis[0] < 0:
        axis = -axis

    pivot_mm = np.array([45.0, -82.2, 33.3], dtype=np.float64)
    up = np.array([0.0, 1.0, 0.0])
    rot_axis = np.cross(axis, up)
    rot_axis = rot_axis / np.linalg.norm(rot_axis)
    th = math.radians(10.0)
    K = np.array([
        [0.0, -rot_axis[2], rot_axis[1]],
        [rot_axis[2], 0.0, -rot_axis[0]],
        [-rot_axis[1], rot_axis[0], 0.0],
    ])
    R_pitch = np.eye(3) + math.sin(th) * K + (1.0 - math.cos(th)) * (K @ K)

    # Linear transform in world mm about pivot_mm: A = R_pitch @ (0.85*I + 0.15*outer(axis, axis))
    S_rad = 0.85 * np.eye(3) + 0.15 * np.outer(axis, axis)
    A_world = R_pitch @ S_rad
    A_norm_world = np.linalg.inv(A_world).T

    # Apply to each target node's primitives in its own local frame
    total_verts = 0
    for n_idx in target_nodes:
        M = node_world_matrix(gltf, n_idx)
        M_inv = np.linalg.inv(M)
        R_node = M[:3, :3]
        R_node_inv = np.linalg.inv(R_node)
        mesh = gltf["meshes"][nodes[n_idx]["mesh"]]
        for prim in mesh["primitives"]:
            pos, pos_acc = acc_slice(prim["attributes"]["POSITION"])
            p = pos.astype(np.float64)
            pw_mm = (M @ np.hstack([p, np.ones((p.shape[0], 1))]).T).T[:, :3] * 1e3
            pw_new_mm = pivot_mm + (pw_mm - pivot_mm) @ A_world.T
            pw_new_m = pw_new_mm * 1e-3
            p_local_new = (M_inv @ np.hstack([pw_new_m, np.ones((p.shape[0], 1))]).T).T[:, :3]
            pos[:] = p_local_new.astype(np.float32)
            pos_acc["min"] = [float(pos[:, c].min()) for c in range(3)]
            pos_acc["max"] = [float(pos[:, c].max()) for c in range(3)]
            total_verts += pos.shape[0]

            if "NORMAL" in prim["attributes"]:
                nrm, _ = acc_slice(prim["attributes"]["NORMAL"])
                n_w = nrm.astype(np.float64) @ R_node.T
                n_w_new = n_w @ A_norm_world.T
                n_loc_new = n_w_new @ R_node_inv.T
                lens = np.linalg.norm(n_loc_new, axis=1, keepdims=True)
                lens = np.where(lens > 1e-12, lens, 1.0)
                nrm[:] = (n_loc_new / lens).astype(np.float32)

    # Update cigar node extras.rideM.mouthSmileLeft[1] to -0.0006 (-0.60 mm)
    cn = nodes[cigar_idx]
    ride_m = cn.setdefault("extras", {}).setdefault("rideM", {})
    old_msl = list(ride_m["mouthSmileLeft"])
    ride_m["mouthSmileLeft"] = [round(old_msl[0], 6), -0.0006, round(old_msl[2], 6)]

    # Re-serialize JSON chunk padded with spaces to exact original jlen
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    if len(jbytes) > jlen:
        raise RuntimeError(f"{tier}: new JSON ({len(jbytes)} B) exceeds original jlen ({jlen} B)")
    jbytes = jbytes + b" " * (jlen - len(jbytes))
    raw[20 : 20 + jlen] = jbytes
    assert len(raw) == orig_len, f"{tier}: length changed {len(raw)} != {orig_len}"
    glb_path.write_bytes(raw)
    print(f"B5887 {tier}: transformed_verts={total_verts}, msl_y={old_msl[1]*1e3:.3f}->-0.600 mm, bytes={len(raw)} (+0 B)")


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    for tier in ("film", "rough"):
        mend_tier(root / "public" / "assets" / "men" / f"sal-head.{tier}.glb", tier)


if __name__ == "__main__":
    main()
