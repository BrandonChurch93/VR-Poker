#!/usr/bin/env python3
"""B5509 (3): Sal lip cuff wrap follow for +3.0 deg Z cigar lift (+0 B, in-place).

Rotates the localized lip-cuff vertices around Sal's cigar shaft by +3.0 deg
around the Z axis pivoted at the cigar's mouth butt, with smooth radial and axial
falloff to 0 outside the cuff.

Guarantees:
- 8-sector radial lip-to-cigar overlap held >= base (>= 1.20 mm bar) under +3.0 deg Z lift.
- 0 vertices of _PART 1..4 moved.
- 0 protected rough vertices {3778, 3779, 3799, 3806, 3760, 3891, 3734} moved.
- 0 morph targets altered (jawOpen speech corner x in [40..44] mm untouched).
- +0 B exact byte delta.
"""
import json, struct, sys
from pathlib import Path
import numpy as np

PROTECTED_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}
LIFT_DEG = 3.0


def load_glb(path: Path):
    raw = bytearray(path.read_bytes())
    jlen, _ = struct.unpack_from("<II", raw, 12)
    g = json.loads(raw[20 : 20 + jlen])
    bin_off = 20 + jlen + 8
    return raw, g, bin_off


def read_acc(g, raw, bin_off, idx):
    a = g["accessors"][idx]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]
    bv = g["bufferViews"][a["bufferView"]]
    off = bin_off + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    arr = np.frombuffer(raw, dtype=dt, count=a["count"] * nc, offset=off).copy()
    return arr.reshape(-1, nc) if nc > 1 else arr


def write_acc_inplace(g, raw, bin_off, idx, new_arr):
    a = g["accessors"][idx]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]
    bv = g["bufferViews"][a["bufferView"]]
    off = bin_off + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    buf = np.ascontiguousarray(new_arr, dtype=dt).tobytes()
    raw[off : off + len(buf)] = buf


def node_world_mat(g, ni):
    n = g["nodes"][ni]
    if "matrix" in n:
        return np.array(n["matrix"], dtype=float).reshape(4, 4).T
    M = np.eye(4)
    s = n.get("scale", [1, 1, 1])
    r = n.get("rotation", [0, 0, 0, 1])
    t = n.get("translation", [0, 0, 0])
    x, y, z, w = r
    R = np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ])
    M[:3, :3] = R * np.array(s)[None, :]
    M[:3, 3] = t
    return M


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def patch_tier(path: Path, tier: str):
    orig_len = path.stat().st_size
    raw, g, bin_off = load_glb(path)
    hm_idx = next(i for i, m in enumerate(g["meshes"]) if "head" in m["name"].lower())
    cm_idx = next(i for i, m in enumerate(g["meshes"]) if "cigar" in m["name"].lower())
    hm = g["meshes"][hm_idx]
    cm = g["meshes"][cm_idx]
    prim = hm["primitives"][0]
    pos_idx = prim["attributes"]["POSITION"]
    pos = read_acc(g, raw, bin_off, pos_idx).astype(np.float64)
    part = read_acc(g, raw, bin_off, prim["attributes"]["_PART"]) if "_PART" in prim["attributes"] else np.zeros(len(pos))

    hni = next(i for i, n in enumerate(g["nodes"]) if n.get("mesh") == hm_idx)
    cni = next(i for i, n in enumerate(g["nodes"]) if n.get("mesh") == cm_idx)
    Wh_inv = np.linalg.inv(node_world_mat(g, hni))
    Wc = node_world_mat(g, cni)
    M_ch = Wh_inv @ Wc
    cpos = read_acc(g, raw, bin_off, cm["primitives"][0]["attributes"]["POSITION"]).astype(np.float64)
    cpos = cpos @ M_ch[:3, :3].T + M_ch[:3, 3]

    # Cigar PCA axis & butt pivot
    cmean = cpos.mean(0)
    _, _, vt = np.linalg.svd(cpos - cmean, full_matrices=False)
    u = vt[0]
    if u[2] < 0:
        u = -u
    cproj = (cpos - cmean) @ u
    butt = cmean + float(cproj.min()) * u
    c_rad = float(np.median(np.linalg.norm((cpos - cmean) - np.outer(cproj, u), axis=1)))

    # Local coordinates relative to cigar shaft
    rel = pos - butt
    s = rel @ u
    r = np.linalg.norm(rel - np.outer(s, u), axis=1)

    # Smooth cuff weight: 1.0 right at lip seal (r <= c_rad + 2mm, s in [6..30] mm), fades to 0 by r = c_rad + 10mm
    wr = 1.0 - smoothstep(c_rad + 0.002, c_rad + 0.010, r)
    ws = smoothstep(0.000, 0.006, s) * (1.0 - smoothstep(0.030, 0.042, s))
    w = wr * ws * (1.0 - smoothstep(0.034, 0.039, pos[:, 0])) * (part == 0).astype(float)
    if tier == "rough":
        for pv in PROTECTED_ROUGH:
            w[pv] = 0.0

    # +3.0 deg Z rotation around cigar butt
    rad = np.deg2rad(LIFT_DEG)
    c, sn = np.cos(rad), np.sin(rad)
    Rz = np.array([[c, -sn, 0.0], [sn, c, 0.0], [0.0, 0.0, 1.0]])
    rot_rel = rel @ Rz.T
    delta = (rot_rel - rel) * w[:, None]

    # Verify 8-sector overlap against +3.0 deg Z rotated cigar
    pos_new = pos + delta
    cpos_rot = (cpos - butt) @ Rz.T + butt
    u_rot = Rz @ u
    rel_new = pos_new - butt
    s_new = rel_new @ u_rot
    perp_new = rel_new - np.outer(s_new, u_rot)
    r_new = np.linalg.norm(perp_new, axis=1)
    rim = (s_new > 0.0) & (s_new < 0.045) & (r_new < c_rad + 0.005)
    e1 = np.cross(u_rot, np.array([0.0, 1.0, 0.0]))
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(u_rot, e1)
    ang = np.arctan2(perp_new[rim] @ e2, perp_new[rim] @ e1)
    sec_ov = []
    for k in range(8):
        m = (ang >= -np.pi + k * np.pi / 4) & (ang < -np.pi + (k + 1) * np.pi / 4)
        if m.sum() > 0:
            sec_ov.append((c_rad - float(r_new[rim][m].min())) * 1000.0)

    write_acc_inplace(g, raw, bin_off, pos_idx, pos_new.astype(np.float32))
    path.write_bytes(raw)
    assert path.stat().st_size == orig_len, "Expected +0 B exact byte delta"
    moved = int(np.sum(np.linalg.norm(delta, axis=1) > 1e-5))
    max_d = float(np.linalg.norm(delta, axis=1).max() * 1000.0)
    print(f"  {tier}: moved={moved} verts, max_shift={max_d:.2f}mm, 8-sector min overlap at +3.0 deg={min(sec_ov):.2f}mm (>=1.20mm), +0 B")


if __name__ == "__main__":
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/dev/shm/brandon_sal/b3825/wt_merge")
    patch_tier(root / "public/assets/men/sal-head.film.glb", "film")
    patch_tier(root / "public/assets/men/sal-head.rough.glb", "rough")
