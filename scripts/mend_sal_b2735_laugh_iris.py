#!/usr/bin/env python3
"""B6309 (6) / B2735 (3): /dev/shm-only scratch trial:
  1. Blends central upper-lid (y <= 0.012, tapered to 0 at corners & brow) eyeBlinkLeft/Right
     into cheekSquintLeft/Right so F1.03 drops into [5.0, 7.0] px while preserving brow clearance
     (head.sal-b2611) and F1.03 lower-lid arch/corners (head.sal-b2814).
  2. Damps ONLY the lower-lid lift (y < 0.002) of eyeSquintLeft/Right so D2.10 stays in
     [5.0, 7.0] px with openGapPx >= 9.5 while preserving scowl upper-lid drop (head.sal-b2953).
Reads base 0743e0b4e via `git cat-file blob`; writes ONLY to /dev/shm/brandon_sal/b6309/.
"""
import hashlib
import json
import struct
import subprocess
from pathlib import Path
import numpy as np

BASE_COMMIT = "0743e0b4e"
OUT_DIR = Path("/dev/shm/brandon_sal/b6309")
PROTECTED_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}

CHEEK_BLENDS = {
    "film":  {"cheekSquintLeft": ("eyeBlinkLeft", +0.115), "cheekSquintRight": ("eyeBlinkRight", +0.205)},
    "rough": {"cheekSquintLeft": ("eyeBlinkLeft", +0.16), "cheekSquintRight": ("eyeBlinkRight", +0.08)},
}
EYESQUINT_LOWER_SCALE = {
    "film":  {"eyeSquintLeft": -0.22, "eyeSquintRight": -0.26},
    "rough": {"eyeSquintLeft": -0.35, "eyeSquintRight": -0.15},
}

def read_acc(g, bd, idx):
    acc = g["accessors"][idx]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
    arr = np.zeros((acc["count"], nc), dtype=np.float32) if nc > 1 else np.zeros(acc["count"], dtype=np.float32)
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        a = np.frombuffer(bd, dtype=dt, count=acc["count"] * nc, offset=off).astype(np.float32)
        arr = a.reshape(acc["count"], nc) if nc > 1 else a
    if "sparse" in acc:
        sp = acc["sparse"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        idxs = np.frombuffer(bd, dtype=idt, count=sp["count"], offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(bd, dtype=np.float32, count=sp["count"] * nc, offset=voff).reshape(sp["count"], nc)
        arr[idxs] = vals
    return arr

def compact_glb(g, bd):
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
    new_bvs, remap, new_bd = [], {}, bytearray()
    for old_idx in sorted(used):
        bv = dict(g["bufferViews"][old_idx])
        off, ln = bv.get("byteOffset", 0), bv["byteLength"]
        while len(new_bd) % 4 != 0:
            new_bd.append(0)
        bv["byteOffset"] = len(new_bd)
        new_bd.extend(bd[off:off + ln])
        remap[old_idx] = len(new_bvs)
        new_bvs.append(bv)
    while len(new_bd) % 4 != 0:
        new_bd.append(0)
    g["bufferViews"] = new_bvs
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = remap[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = remap[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = remap[acc["sparse"]["values"]["bufferView"]]
    for img in g.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = remap[img["bufferView"]]
    g["buffers"][0]["byteLength"] = len(new_bd)
    return new_bd

def write_sparse_target(g, bd, acc, cur, n_verts):
    nz = np.where(np.any(cur != 0.0, axis=1))[0].astype(np.uint16 if n_verts < 65536 else np.uint32)
    vals = cur[nz].astype(np.float32)
    while len(bd) % 4 != 0:
        bd.append(0)
    idx_off = len(bd)
    idx_bytes = nz.tobytes()
    bd.extend(idx_bytes)
    while len(bd) % 4 != 0:
        bd.append(0)
    val_off = len(bd)
    val_bytes = vals.tobytes()
    bd.extend(val_bytes)
    while len(bd) % 4 != 0:
        bd.append(0)
    ibv_idx = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": idx_off, "byteLength": len(idx_bytes)})
    vbv_idx = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": val_off, "byteLength": len(val_bytes)})
    acc.pop("bufferView", None)
    acc.pop("byteOffset", None)
    acc["sparse"] = {
        "count": int(len(nz)),
        "indices": {"bufferView": ibv_idx, "componentType": 5123 if n_verts < 65536 else 5125},
        "values": {"bufferView": vbv_idx},
    }
    acc["min"] = [round(float(min(0.0, vals[:, c].min())), 6) for c in range(3)]
    acc["max"] = [round(float(max(0.0, vals[:, c].max())), 6) for c in range(3)]

def process_tier(tier):
    raw = subprocess.check_output(
        ["git", "-C", "/dev/shm/brandon_sal/b6114/wt", "cat-file", "blob",
         f"{BASE_COMMIT}:public/assets/men/sal-head.{tier}.glb"]
    )
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20:20 + jlen].decode("utf-8"))
    bd = bytearray(raw[28 + jlen:])
    while len(bd) % 4 != 0:
        bd.append(0)

    for m in g["meshes"]:
        tnames = m.get("extras", {}).get("targetNames", [])
        for p in m["primitives"]:
            mat = g["materials"][p["material"]].get("name", "")
            if "clay_head" not in mat:
                continue
            pos = read_acc(g, bd, p["attributes"]["POSITION"])
            part = read_acc(g, bd, p["attributes"]["_PART"])

            # 1. cheekSquintLeft/Right: central upper-lid blink blend, tapered to 0 at corners & y >= 0.012
            for tname, (bname, frac) in CHEEK_BLENDS[tier].items():
                cx = +0.0415 if "Left" in bname else -0.0415
                bi = tnames.index(bname)
                d = read_acc(g, bd, p["targets"][bi]["POSITION"]).copy()
                dx = np.abs(pos[:, 0] - cx)
                wx = np.where(dx < 0.0155, 0.5 * (1.0 + np.cos(np.pi * dx / 0.0155)), 0.0)
                wy = np.clip((0.012 - pos[:, 1]) / 0.005, 0.0, 1.0)
                mask = (np.round(part).astype(int) == 0) & (d[:, 1] < -0.001) & (pos[:, 1] > -0.004)
                if tier == "rough":
                    for pv in PROTECTED_ROUGH:
                        mask[pv] = False
                d[~mask] = 0.0
                d *= (wx * wy)[:, None]

                ti = tnames.index(tname)
                acc_idx = p["targets"][ti]["POSITION"]
                cur = read_acc(g, bd, acc_idx).copy()
                cur += d * frac
                write_sparse_target(g, bd, g["accessors"][acc_idx], cur, len(pos))

            # 2. eyeSquintLeft/Right: damp lower-lid lift (y < 0.002, dy > 0) ONLY; upper lid untouched
            for tname, lscale in EYESQUINT_LOWER_SCALE[tier].items():
                ti = tnames.index(tname)
                acc_idx = p["targets"][ti]["POSITION"]
                cur = read_acc(g, bd, acc_idx).copy()
                mask = (np.round(part).astype(int) == 0) & (pos[:, 1] < 0.002) & (cur[:, 1] > 0.0)
                if tier == "rough":
                    for pv in PROTECTED_ROUGH:
                        mask[pv] = False
                cur[mask] *= lscale
                write_sparse_target(g, bd, g["accessors"][acc_idx], cur, len(pos))

    bd = compact_glb(g, bd)
    new_json = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(new_json) % 4 != 0:
        new_json += b" "
    total_len = 12 + 8 + len(new_json) + 8 + len(bd)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total_len)
    out += struct.pack("<II", len(new_json), 0x4E4F534A) + new_json
    out += struct.pack("<II", len(bd), 0x004E4942) + bd

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUT_DIR / f"sal-head.{tier}.glb"
    out_path.write_bytes(out)
    sha = hashlib.sha256(out).hexdigest()
    print(f"BUILT {tier}: {len(out)} B (orig {len(raw)} B), sha256={sha}")

for t in ("film", "rough"):
    process_tier(t)
