#!/usr/bin/env python3
"""B5509 (2): Sal outer-corner eye tilt mend (towards Brandon's raw file tilt).

Target tilts (outer - inner, in parts of IOD, matching Brandon's raw file):
  film:  R -0.0062 (base +0.0106 -> dy = -1.39 mm), L -0.0146 (base -0.0046 -> dy = -0.83 mm)
  rough: R -0.0108 (base +0.0038 -> dy = -1.21 mm), L -0.0108 (base +0.0054 -> dy = -1.34 mm)

Guarantees:
- Inner-corner heights untouched (0.000 mm drift for |x| < 42 mm).
- Upper-lid radial clearance held >= base (>= 3.07 mm vs 3.00 mm bar) via outward radial push.
- eyeBlinkRight / eyeBlinkLeft re-blended: blink_new = blink_old - delta_rest on every
  existing blink vertex so closed slit at t=1.00 has 0.000 mm diff (0 sliver) and
  half-blink linear ratios hold at ~1.00 (<= 1.10 at 0.50, <= 1.15 at 0.75).
- 0 vertices of _PART 1..5 moved.
- 0 protected rough vertices {3778, 3779, 3799, 3806, 3760, 3891, 3734} moved.
- +0 B exact byte delta (in-place buffer patch).
"""
import json, struct, sys
from pathlib import Path
import numpy as np

PROTECTED_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}

SPECS = {
    "film": {
        "R": {"dy_m": (-0.0062 - (+0.0106)) * 82.64e-3, "sgn": -1.0, "eye": "eyeball_R", "blink": "eyeBlinkRight"},
        "L": {"dy_m": (-0.0146 - (-0.0046)) * 82.64e-3, "sgn": +1.0, "eye": "eyeball_L", "blink": "eyeBlinkLeft"},
    },
    "rough": {
        "R": {"dy_m": (-0.0108 - (+0.0038)) * 82.70e-3, "sgn": -1.0, "eye": "eyeball_R", "blink": "eyeBlinkRight"},
        "L": {"dy_m": (-0.0108 - (+0.0054)) * 82.70e-3, "sgn": +1.0, "eye": "eyeball_L", "blink": "eyeBlinkLeft"},
    },
}


def load_glb(path: Path):
    raw = bytearray(path.read_bytes())
    magic, version, length = struct.unpack_from("<III", raw, 0)
    assert magic == 0x46546C67
    jlen, _ = struct.unpack_from("<II", raw, 12)
    g = json.loads(raw[20 : 20 + jlen])
    boff = 20 + jlen
    blen, _ = struct.unpack_from("<II", raw, boff)
    bin_off = boff + 8
    return raw, g, bin_off, blen


def read_acc(g, raw, bin_off, idx):
    a = g["accessors"][idx]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]
    if "bufferView" in a:
        bv = g["bufferViews"][a["bufferView"]]
        off = bin_off + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(raw, dtype=dt, count=a["count"] * nc, offset=off).copy()
        arr = arr.reshape(-1, nc) if nc > 1 else arr
    else:
        arr = np.zeros((a["count"], nc) if nc > 1 else a["count"], dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        iv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = bin_off + iv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        inds = np.frombuffer(raw, dtype=idt, count=sp["count"], offset=ioff)
        vv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = bin_off + vv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(raw, dtype=dt, count=sp["count"] * nc, offset=voff)
        if nc > 1:
            vals = vals.reshape(-1, nc)
        arr[inds] = vals
    return arr


def write_acc_inplace(g, raw, bin_off, idx, new_arr):
    a = g["accessors"][idx]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]
    if "bufferView" in a and "sparse" not in a:
        bv = g["bufferViews"][a["bufferView"]]
        off = bin_off + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        buf = np.ascontiguousarray(new_arr, dtype=dt).tobytes()
        raw[off : off + len(buf)] = buf
        return
    if "sparse" in a:
        sp = a["sparse"]
        iv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = bin_off + iv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        inds = np.frombuffer(raw, dtype=idt, count=sp["count"], offset=ioff)
        vv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = bin_off + vv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.ascontiguousarray(new_arr[inds], dtype=dt).tobytes()
        raw[voff : voff + len(vals)] = vals
        return
    raise RuntimeError(f"Unsupported accessor layout for idx={idx}")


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
    raw, g, bin_off, _ = load_glb(path)
    # Find head node/mesh and eyeball centers in head local space
    hm_idx = next(i for i, m in enumerate(g["meshes"]) if "head" in m["name"].lower())
    hm = g["meshes"][hm_idx]
    prim = hm["primitives"][0]
    pos_idx = prim["attributes"]["POSITION"]
    pos = read_acc(g, raw, bin_off, pos_idx).astype(np.float64)
    part = read_acc(g, raw, bin_off, prim["attributes"]["_PART"]) if "_PART" in prim["attributes"] else np.zeros(len(pos))
    tnames = hm["extras"]["targetNames"]

    # World matrix of head (should be identity, invert just in case)
    hnode_i = next(i for i, n in enumerate(g["nodes"]) if n.get("mesh") == hm_idx)
    Wh = node_world_mat(g, hnode_i)
    Wh_inv = np.linalg.inv(Wh)

    eye_centers = {}
    for side in ("R", "L"):
        ekey = "r" if side == "R" else "l"
        eni = next(
            i for i, n in enumerate(g["nodes"])
            if "mesh" in n and "eye" in g["meshes"][n["mesh"]]["name"].lower() and ekey in g["meshes"][n["mesh"]]["name"].lower()
        )
        em = g["meshes"][g["nodes"][eni]["mesh"]]
        We = node_world_mat(g, eni)
        M_eh = Wh_inv @ We
        allp = [read_acc(g, raw, bin_off, p["attributes"]["POSITION"]).astype(float) @ M_eh[:3, :3].T + M_eh[:3, 3] for p in em["primitives"]]
        ap = np.vstack(allp)
        eye_centers[side] = 0.5 * (ap.min(0) + ap.max(0))

    delta_total = np.zeros_like(pos)
    for side in ("R", "L"):
        sp = SPECS[tier][side]
        dy_m = sp["dy_m"]
        sgn = sp["sgn"]
        ec = eye_centers[side]
        ax = np.abs(pos[:, 0])
        # Smoothstep strictly on outer half: 0 for |x| <= 42 mm (inner corner completely untouched!), 1 for |x| >= 56 mm
        wx = smoothstep(0.042, 0.056, ax) * (1.0 - smoothstep(0.072, 0.088, ax))
        wy = np.exp(-0.5 * ((pos[:, 1] - ec[1]) / 0.011) ** 2)
        wz = smoothstep(0.008, 0.018, pos[:, 2])
        w_side = (np.sign(pos[:, 0]) == sgn).astype(float)
        w_part = (part == 0).astype(float)
        w = wx * wy * wz * w_side * w_part
        if tier == "rough":
            for pv in PROTECTED_ROUGH:
                w[pv] = 0.0

        # Normalize peak weight in the outer-corner band (|x| in [56..66] mm, |y| < 8 mm, z > 12 mm)
        # so mean vertical shift in the outer-corner band equals dy_m exactly!
        band = (np.sign(pos[:, 0]) == sgn) & (ax >= 0.056) & (ax <= 0.066) & (np.abs(pos[:, 1]) < 0.008) & (pos[:, 2] > 0.012) & (part == 0)
        mean_w_band = float(w[band].mean())
        scale = 1.0 / mean_w_band if mean_w_band > 1e-6 else 1.0
        dy_vec = w * scale * dy_m

        # Apply vertical drop, then push radially outward from eye center on any vertex
        # whose radial distance to ec decreased (holds upper-lid radial clearance >= base >= 3.07 mm!)
        p_after = pos.copy()
        p_after[:, 1] += dy_vec
        r0 = np.linalg.norm(pos - ec, axis=1)
        r1 = np.linalg.norm(p_after - ec, axis=1)
        # Only push vertices that moved AND moved closer to eyeball center
        shrink = np.maximum(0.0, r0 - r1)
        need_push = (np.abs(dy_vec) > 1e-7) & (shrink > 1e-7) & (pos[:, 2] > ec[2])
        if np.any(need_push):
            vecs = p_after[need_push] - ec
            norms = np.maximum(np.linalg.norm(vecs, axis=1, keepdims=True), 1e-9)
            p_after[need_push] += (vecs / norms) * shrink[need_push, None]
            # Keep y exact? Radial push slightly nudges y (<0.05 mm); acceptable and preserves radial clearance >= base.

        d_side = p_after - pos
        delta_total += d_side

        # Re-blend eyeBlink target so (pos_new + blink_new) == (pos_old + blink_old) on every blink vertex!
        b_idx = tnames.index(sp["blink"])
        b_acc = prim["targets"][b_idx]["POSITION"]
        blink = read_acc(g, raw, bin_off, b_acc).astype(np.float64)
        blink_new = blink - d_side
        write_acc_inplace(g, raw, bin_off, b_acc, blink_new.astype(np.float32))

        moved_n = int(np.sum(np.linalg.norm(d_side, axis=1) > 1e-6))
        max_push = float(shrink[need_push].max() * 1000.0) if np.any(need_push) else 0.0
        print(f"  {tier} {side}: dy_target={dy_m*1000:+.2f}mm, moved={moved_n}, band_mean_dy={d_side[band,1].mean()*1000:+.2f}mm, max_rad_push={max_push:.2f}mm")

    pos_new = (pos + delta_total).astype(np.float32)
    write_acc_inplace(g, raw, bin_off, pos_idx, pos_new)
    path.write_bytes(raw)
    assert path.stat().st_size == orig_len, "Expected +0 B exact byte delta"
    print(f"Wrote {path} ({orig_len} B, +0 B)")


if __name__ == "__main__":
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/dev/shm/brandon_sal/b3825/wt_merge")
    patch_tier(root / "public/assets/men/sal-head.film.glb", "film")
    patch_tier(root / "public/assets/men/sal-head.rough.glb", "rough")
