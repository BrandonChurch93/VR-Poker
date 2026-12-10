#!/usr/bin/env python3
"""B5738 (2): Film-only viewer-right (Sal L, +X) brow overhang & under-brow orbital recess.

Moves ONLY _PART==0 vertices on public/assets/men/sal-head.film.glb strictly inside
y in (+4.0, +24.0) mm, x in [+22, +64] mm:
  - under-brow skin (y +8..+17 mm): -3.5 mm Z
  - lower brow ridge (y +18..+22 mm): +0.8 mm Z
  - upper-lid shelf (y +5..+8 mm): -1.1 mm Z
Gated so every moved vertex maintains >= 4.05 mm surface clearance from eyeball_L
across rest, laugh peak, squint, and half-blink. Recomputes smooth vertex normals
on moved vertices and their 1-ring neighbors. Leaves rough untouched.
"""
import json
import struct
import subprocess
from pathlib import Path
import numpy as np

BASE_FILM_BLOB = "eacc94c4bab062a1da954899cd19a18cf9c9ef3b"
OUT_PATH = Path("public/assets/men/sal-head.film.glb")


def sstep(e0: float, e1: float, v: np.ndarray) -> np.ndarray:
    t = np.clip((v - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def read_acc(gltf: dict, raw: bytes, bo: int, idx: int) -> np.ndarray:
    a = gltf["accessors"][idx]
    comp = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a["componentType"]]
    out = np.zeros(a["count"] * comp, dtype=dt)
    if "bufferView" in a:
        bv = gltf["bufferViews"][a["bufferView"]]
        off = bo + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        out[:] = np.frombuffer(raw, dtype=dt, count=a["count"] * comp, offset=off)
    if "sparse" in a:
        sp = a["sparse"]
        ibv = gltf["bufferViews"][sp["indices"]["bufferView"]]
        ioff = bo + ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[sp["indices"]["componentType"]]
        inds = np.frombuffer(raw, dtype=idt, count=sp["count"], offset=ioff)
        vbv = gltf["bufferViews"][sp["values"]["bufferView"]]
        voff = bo + vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(raw, dtype=dt, count=sp["count"] * comp, offset=voff).reshape(-1, comp)
        out.reshape(-1, comp)[inds] = vals
    return out.reshape(-1, comp) if comp > 1 else out


def acc_offset(gltf: dict, bo: int, idx: int) -> int:
    a = gltf["accessors"][idx]
    bv = gltf["bufferViews"][a["bufferView"]]
    return bo + bv.get("byteOffset", 0) + a.get("byteOffset", 0)


def main() -> None:
    raw_bytes = subprocess.check_output(["git", "cat-file", "blob", BASE_FILM_BLOB])
    buf = bytearray(raw_bytes)
    jlen = struct.unpack_from("<I", buf, 12)[0]
    gltf = json.loads(buf[20 : 20 + jlen].decode("utf-8"))
    bo = 20 + jlen + 8

    hm = next(m for m in gltf["meshes"] if "head" in m["name"].lower())
    pr = hm["primitives"][0]
    pos = read_acc(gltf, raw_bytes, bo, pr["attributes"]["POSITION"]).astype(np.float64)
    nrm = read_acc(gltf, raw_bytes, bo, pr["attributes"]["NORMAL"]).astype(np.float64)
    part = read_acc(gltf, raw_bytes, bo, pr["attributes"]["_PART"])
    idx_arr = read_acc(gltf, raw_bytes, bo, pr["indices"]).reshape(-1, 3)

    # Eyeball L center and radius
    en = next(n for n in gltf["nodes"] if n.get("name") == "eyeball_L")
    ec = np.array(en["translation"], dtype=np.float64)
    ep = read_acc(gltf, raw_bytes, bo, gltf["meshes"][en["mesh"]]["primitives"][0]["attributes"]["POSITION"]).astype(np.float64) + ec
    r_eye = float(np.linalg.norm(ep - ec, axis=1).max())

    # Precompute morph deltas for the 4 clearance poses
    tnames = hm["extras"]["targetNames"]
    targets = pr["targets"]
    poses = {
        "rest": {},
        "laugh_peak": {"cheekSquintLeft": 0.596, "eyeSquintLeft": 0.35, "mouthSmileLeft": 0.85, "browOuterUpLeft": 0.384, "browInnerUp": 0.314},
        "squint": {"eyeSquintLeft": 1.0, "cheekSquintLeft": 0.5},
        "blink_half": {"eyeBlinkLeft": 0.5},
    }
    pose_deltas = {}
    for pname, wts in poses.items():
        d = np.zeros_like(pos)
        for k, w in wts.items():
            d += w * read_acc(gltf, raw_bytes, bo, targets[tnames.index(k)]["POSITION"]).astype(np.float64)
        pose_deltas[pname] = d

    # Base minimum clearance across all 4 poses (mm)
    base_min_clr_mm = np.full(len(pos), np.inf)
    for d in pose_deltas.values():
        clr = (np.linalg.norm((pos + d) - ec, axis=1) - r_eye) * 1e3
        base_min_clr_mm = np.minimum(base_min_clr_mm, clr)

    x_mm = pos[:, 0] * 1e3
    y_mm = pos[:, 1] * 1e3
    z_mm = pos[:, 2] * 1e3

    # Smooth spatial weights
    wx = sstep(22.0, 28.0, x_mm) * (1.0 - sstep(58.0, 64.0, x_mm))
    wz = sstep(29.0, 31.5, z_mm)
    # Only move vertices that start with > 4.20 mm clearance so bar (iv) >= 4.0 mm holds cleanly
    w_clr = sstep(4.20, 5.80, base_min_clr_mm)

    # Vertical Z-shift profile (mm), strictly 0 at y<=4.0 and y>=24.0
    dz_y = np.zeros_like(y_mm)
    dz_y += -1.1 * sstep(4.0, 5.5, y_mm) * (1.0 - sstep(7.5, 9.5, y_mm))
    dz_y += -3.5 * sstep(7.5, 10.5, y_mm) * (1.0 - sstep(16.5, 18.5, y_mm))
    dz_y += +0.8 * sstep(17.5, 19.5, y_mm) * (1.0 - sstep(21.5, 24.0, y_mm))

    valid = (part == 0) & (y_mm > 4.0) & (y_mm < 24.0) & (x_mm > 22.0) & (x_mm < 64.0) & (base_min_clr_mm > 4.20)
    dz_mm = np.where(valid, dz_y * wx * wz * w_clr, 0.0)

    # Enforce strict >= 4.05 mm clearance across all 4 poses for every moved vertex
    min_req_r = r_eye + 0.00405
    moved_idx = np.where(np.abs(dz_mm) > 1e-5)[0]
    for vi in moved_idx:
        if dz_mm[vi] < 0.0:
            dz_m = dz_mm[vi] * 1e-3
            for d in pose_deltas.values():
                p = pos[vi] + d[vi]
                dx_e = p[0] - ec[0]
                dy_e = p[1] - ec[1]
                rem2 = min_req_r * min_req_r - dx_e * dx_e - dy_e * dy_e
                if rem2 > 0.0:
                    z_min_req = ec[2] + np.sqrt(rem2)
                    if p[2] + dz_m < z_min_req:
                        dz_m = min(0.0, z_min_req - p[2])
            dz_mm[vi] = dz_m * 1e3

    # Exact zero outside (4.0, 24.0) and for negligible shifts
    dz_mm = np.where(np.abs(dz_mm) < 1e-4, 0.0, dz_mm)
    pos_new = pos.copy()
    pos_new[:, 2] += dz_mm * 1e-3

    # Recompute smooth area-weighted normals for moved vertices + 1-ring neighbors
    moved_mask = np.abs(dz_mm) > 0.0
    tri_has_moved = np.any(moved_mask[idx_arr], axis=1)
    ring_verts = np.unique(idx_arr[tri_has_moved])
    ring_mask = np.zeros(len(pos), dtype=bool)
    ring_mask[ring_verts] = True

    v0 = pos_new[idx_arr[:, 0]]
    v1 = pos_new[idx_arr[:, 1]]
    v2 = pos_new[idx_arr[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    accum = np.zeros_like(pos_new)
    for k in range(3):
        np.add.at(accum, idx_arr[:, k], fn)
    norms = np.linalg.norm(accum, axis=1, keepdims=True)
    recomp_nrm = np.where(norms > 1e-12, accum / np.maximum(norms, 1e-12), nrm)
    nrm_new = nrm.copy()
    nrm_new[ring_mask] = recomp_nrm[ring_mask]

    # Write POSITION and NORMAL back into GLB binary buffer in-place
    pos_f32 = pos_new.astype(np.float32)
    nrm_f32 = nrm_new.astype(np.float32)
    pos_off = acc_offset(gltf, bo, pr["attributes"]["POSITION"])
    nrm_off = acc_offset(gltf, bo, pr["attributes"]["NORMAL"])
    buf[pos_off : pos_off + pos_f32.nbytes] = pos_f32.tobytes()
    buf[nrm_off : nrm_off + nrm_f32.nbytes] = nrm_f32.tobytes()

    OUT_PATH.write_bytes(bytes(buf))

    # Summary print
    print(f"Wrote {OUT_PATH} ({len(buf)} B), moved verts={moved_mask.sum()}, normals updated={ring_mask.sum()}")
    print(f"  dz range: min={dz_mm.min():.3f} mm, max={dz_mm.max():.3f} mm")
    for pname, d in pose_deltas.items():
        clr = (np.linalg.norm((pos_new[moved_mask] + d[moved_mask]) - ec, axis=1) - r_eye) * 1e3
        print(f"  {pname:12s} moved min_clr={clr.min():.3f} mm")


if __name__ == "__main__":
    main()
