#!/usr/bin/env python3
"""B1411 (1) / B1419 (3)(c): Extrude painted neck skirt under Sal's head lower boundary loop
(74 boundary edges -> +148 tris on film; 15 boundary edges -> +30 tris on rough, total 14,030 tris).

Safe skirt envelope (from /root/sal_scene_m194 measured collar/tie/shirt/jacket bounds in head-local mm):
- Extrude lower loop (y ~ -205 mm) down to y = -248.0 mm (~43 mm drop).
- Taper |x| inward by 0.85x toward x=0 (|x| <= 85 mm, well inside sal_jacket sides 108..140 mm).
- Taper z slightly inward toward neck center z=-94 mm and clamp to [-166.0, -24.0] mm
  (strictly behind sal_tie +15..+65 mm and sal_shirt +46..+63 mm; inside sal_jacket back -180..-190 mm).
- Carry parent lower-loop TEXCOORD_0, COLOR_0, _PART=0, and outward normal so paint continues seamlessly.
"""
import argparse
import json
import struct
from collections import Counter
from pathlib import Path

import numpy as np


REPO = Path("/home/user/workspace/VR-Poker")


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    blen = struct.unpack_from("<I", raw, 20 + jlen)[0]
    bd = bytearray(raw[28 + jlen : 28 + jlen + blen])
    return g, bd


def compact_bin(g: dict, bd: bytearray) -> bytearray:
    used = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            used.add(acc["bufferView"])
        if "sparse" in acc:
            used.add(acc["sparse"]["indices"]["bufferView"])
            used.add(acc["sparse"]["values"]["bufferView"])
    for img in g.get("images", []):
        if "bufferView" in img:
            used.add(img["bufferView"])
    old_bvs = g["bufferViews"]
    remap = {}
    new_bvs = []
    new_bd = bytearray()
    for i in sorted(used):
        bv = dict(old_bvs[i])
        off = bv.get("byteOffset", 0)
        length = bv["byteLength"]
        while len(new_bd) % 4:
            new_bd.append(0)
        bv["byteOffset"] = len(new_bd)
        new_bd.extend(bd[off : off + length])
        remap[i] = len(new_bvs)
        new_bvs.append(bv)
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = remap[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = remap[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = remap[acc["sparse"]["values"]["bufferView"]]
    for img in g.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = remap[img["bufferView"]]
    g["bufferViews"] = new_bvs
    return new_bd


def write_glb(path: Path, g: dict, bd: bytearray):
    bd = compact_bin(g, bd)
    while len(bd) % 4:
        bd.append(0)
    g["buffers"][0]["byteLength"] = len(bd)
    jb = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(bd)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<I4s", len(jb), b"JSON"))
        f.write(jb)
        f.write(struct.pack("<I4s", len(bd), b"BIN\x00"))
        f.write(bd)


def read_acc(g: dict, bd: bytearray, idx: int) -> np.ndarray:
    acc = g["accessors"][idx]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[
        acc["componentType"]
    ]
    cnt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    shape = (acc["count"], cnt) if cnt > 1 else (acc["count"],)
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        return np.frombuffer(bd, dtype=dt, count=acc["count"] * cnt, offset=off).reshape(shape).copy()
    return np.zeros(shape, dtype=dt)


def replace_acc_buffer(g: dict, bd: bytearray, acc_idx: int, arr: np.ndarray, target=None):
    while len(bd) % 4:
        bd.append(0)
    raw = np.ascontiguousarray(arr).tobytes()
    off = len(bd)
    bd.extend(raw)
    bv_idx = len(g["bufferViews"])
    bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw)}
    if target is not None:
        bv["target"] = target
    g["bufferViews"].append(bv)
    acc = g["accessors"][acc_idx]
    acc["bufferView"] = bv_idx
    acc.pop("byteOffset", None)
    acc["count"] = int(arr.shape[0])
    if acc["type"] == "SCALAR":
        acc["min"] = [float(arr.min()) if np.issubdtype(arr.dtype, np.floating) else int(arr.min())]
        acc["max"] = [float(arr.max()) if np.issubdtype(arr.dtype, np.floating) else int(arr.max())]
    else:
        acc["min"] = [float(v) if np.issubdtype(arr.dtype, np.floating) else int(v) for v in arr.min(axis=0)]
        acc["max"] = [float(v) if np.issubdtype(arr.dtype, np.floating) else int(v) for v in arr.max(axis=0)]


def add_skirt(in_path: Path, out_path: Path, tag: str):
    g, bd = load_glb(in_path)
    hm = max(g["meshes"], key=lambda m: g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim = hm["primitives"][0]

    pos = read_acc(g, bd, prim["attributes"]["POSITION"])  # meters
    nrm = read_acc(g, bd, prim["attributes"]["NORMAL"])
    uv = read_acc(g, bd, prim["attributes"]["TEXCOORD_0"])
    idx = read_acc(g, bd, prim["indices"]).reshape(-1, 3)

    pos_mm = pos * 1000.0
    q = np.round(pos_mm * 20.0).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)

    ec = Counter()
    dir_edges = []
    for a, b0, c in idx:
        if a == b0 or b0 == c or c == a:
            continue
        for u, v in ((a, b0), (b0, c), (c, a)):
            iu, iv = int(inv[u]), int(inv[v])
            if iu != iv:
                ec[(min(iu, iv), max(iu, iv))] += 1
                dir_edges.append((int(u), int(v), iu, iv))

    bnd = [
        (u, v, iu, iv)
        for (u, v, iu, iv) in dir_edges
        if ec[(min(iu, iv), max(iu, iv))] == 1 and pos_mm[u, 1] < -195.0 and pos_mm[v, 1] < -195.0
    ]

    # Create one extruded bottom vertex per unique raw vertex referenced in bnd
    raw_loop_verts = sorted(set(x for u, v, _, _ in bnd for x in (u, v)))
    orig_n = len(pos)
    vert_map = {rv: orig_n + k for k, rv in enumerate(raw_loop_verts)}

    new_pos = np.zeros((len(raw_loop_verts), 3), dtype=pos.dtype)
    new_nrm = np.zeros((len(raw_loop_verts), 3), dtype=nrm.dtype)
    new_uv = np.zeros((len(raw_loop_verts), 2), dtype=uv.dtype)
    for k, rv in enumerate(raw_loop_verts):
        p = pos_mm[rv].copy()
        # Safe skirt envelope inside collar/tie/shirt/jacket:
        # y -> -248 mm, x tapered 0.84x toward 0, z tapered 0.90x toward -94 mm and clamped [-166, -24]
        nx = p[0] * 0.84
        nz = np.clip(-94.0 + (p[2] + 94.0) * 0.90, -166.0, -24.0)
        ny = -248.0
        new_pos[k] = np.array([nx, ny, nz], dtype=np.float32) / 1000.0
        # Outward cylindrical normal
        rad = np.array([nx, 0.0, nz + 94.0], dtype=np.float32)
        rl = np.linalg.norm(rad)
        new_nrm[k] = rad / rl if rl > 1e-6 else nrm[rv]
        new_uv[k] = uv[rv]

    # Extrude 2 outward-facing triangles per directed boundary edge (u -> v): (v, u, u') and (v, u', v')
    skirt_tris = []
    for u, v, _, _ in bnd:
        up = vert_map[u]
        vp = vert_map[v]
        skirt_tris.append([v, u, up])
        skirt_tris.append([v, up, vp])
    skirt_tris = np.array(skirt_tris, dtype=idx.dtype)

    # Append attributes
    full_pos = np.vstack([pos, new_pos])
    full_nrm = np.vstack([nrm, new_nrm])
    full_uv = np.vstack([uv, new_uv])
    replace_acc_buffer(g, bd, prim["attributes"]["POSITION"], full_pos, target=34962)
    replace_acc_buffer(g, bd, prim["attributes"]["NORMAL"], full_nrm, target=34962)
    replace_acc_buffer(g, bd, prim["attributes"]["TEXCOORD_0"], full_uv, target=34962)

    # Carry any extra per-vertex attributes (COLOR_0, _PART, TANGENT, etc.)
    for attr_name, acc_idx in prim["attributes"].items():
        if attr_name in ("POSITION", "NORMAL", "TEXCOORD_0"):
            continue
        arr = read_acc(g, bd, acc_idx)
        extra = arr[raw_loop_verts].copy()
        if attr_name == "_PART":
            extra[:] = 0
        full_arr = np.concatenate([arr, extra], axis=0)
        replace_acc_buffer(g, bd, acc_idx, full_arr, target=34962)

    # Update all morph target accessor counts (appended skirt verts have 0 morph delta)
    for tgt in prim.get("targets", []):
        for t_attr, t_acc_idx in tgt.items():
            t_acc = g["accessors"][t_acc_idx]
            if "bufferView" in t_acc and "sparse" not in t_acc:
                arr = read_acc(g, bd, t_acc_idx)
                pad = np.zeros((len(raw_loop_verts),) + arr.shape[1:], dtype=arr.dtype)
                replace_acc_buffer(g, bd, t_acc_idx, np.concatenate([arr, pad], axis=0))
            else:
                t_acc["count"] = int(len(full_pos))

    # Append skirt triangles to index buffer
    full_idx = np.vstack([idx, skirt_tris]).reshape(-1)
    # Upgrade uint16 -> uint32 if needed (not needed here: rough=6975, film=37534 < 65535)
    assert full_pos.shape[0] < 65535 or g["accessors"][prim["indices"]]["componentType"] == 5125
    replace_acc_buffer(g, bd, prim["indices"], full_idx, target=34963)

    write_glb(out_path, g, bd)

    # Count total triangles across all meshes
    total_tris = sum(g["accessors"][m["primitives"][0]["indices"]]["count"] // 3 for m in g["meshes"])
    head_tris = len(full_idx) // 3
    print(
        f"{tag:5s} neck skirt: +{len(raw_loop_verts)} verts (head={len(full_pos)}), "
        f"+{len(skirt_tris)} tris (head={head_tris}, total={total_tris}) | "
        f"skirt y=-248.0 mm, x=[{new_pos[:,0].min()*1000:.1f},{new_pos[:,0].max()*1000:.1f}], "
        f"z=[{new_pos[:,2].min()*1000:.1f},{new_pos[:,2].max()*1000:.1f}] | "
        f"file={out_path.stat().st_size:,} B"
    )


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", type=Path, default=Path("/tmp/brandon_sal/b1411_skirt"))
    args = ap.parse_args()
    add_skirt(REPO / "public/models/sal/sal-head.film.glb", args.out_dir / "sal-head.film.glb", "film")
    add_skirt(REPO / "public/models/sal/sal-head.rough.glb", args.out_dir / "sal-head.rough.glb", "rough")


if __name__ == "__main__":
    main()
