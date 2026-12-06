#!/usr/bin/env python3
"""B1407 (3): Bind hair's builder's r2 rough ear hand file (sal_ears.rough.his.npz,
47,875 B, sha256 750f428b55ac657a47b6700ffe23fb4f75bef2f3a339a65ac78f543570ac4988)
onto public/models/sal/sal-head.rough.glb in-place.
Updates co at the 15 movedPoints only; 0 row/uv/normal/weld/picture changes.
"""
import hashlib
import json
import struct
from pathlib import Path

import numpy as np


REPO = Path("/home/user/workspace/VR-Poker")
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"
NPZ_PATH = Path("/tmp/brandon_sal/b1397_6_rough_ear/sal_ears.rough.his.npz")
EXPECTED_SHA = "750f428b55ac657a47b6700ffe23fb4f75bef2f3a339a65ac78f543570ac4988"
EXPECTED_MOVED = [422, 428, 429, 461, 481, 482, 485, 489, 496, 525, 646, 670, 689, 697, 708]
EAR_VERT_START = 6060
EAR_TRI_START = 11009


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    bd = bytearray(raw[20 + jlen + 8 :])
    return g, bd


def write_glb(g: dict, bd: bytes, out_path: Path):
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4:
        jbytes += b" "
    bbytes = bytearray(bd)
    while len(bbytes) % 4:
        bbytes.append(0)
    total = 12 + 8 + len(jbytes) + 8 + len(bbytes)
    hdr = struct.pack("<III", 0x46546C67, 2, total)
    jc = struct.pack("<II", len(jbytes), 0x4E4F534A) + jbytes
    bc = struct.pack("<II", len(bbytes), 0x004E4942) + bytes(bbytes)
    out_path.write_bytes(hdr + jc + bc)


def acc_slice(g: dict, acc_idx: int):
    acc = g["accessors"][acc_idx]
    bv = g["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    cnt = acc["count"]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[
        acc["componentType"]
    ]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    return off, cnt, nc, dt


def main():
    npz_bytes = NPZ_PATH.read_bytes()
    sha = hashlib.sha256(npz_bytes).hexdigest()
    assert sha == EXPECTED_SHA, f"NPZ sha mismatch: {sha}"
    assert len(npz_bytes) == 47875, f"NPZ size mismatch: {len(npz_bytes)}"

    d = np.load(NPZ_PATH, allow_pickle=True)
    said = json.loads(str(d["said"]))
    s = float(said["frame"]["s"])
    t = np.array(said["frame"]["t"], dtype=np.float64)
    ear_co = (d["co"] * s + t).astype(np.float32)
    ear_no = d["no"].astype(np.float32)
    ear_tri = d["tri"].astype(np.int64)
    ear_weld = d["weld"]

    g, bd = load_glb(ROUGH_GLB)
    prim = max(
        (m["primitives"][0] for m in g["meshes"]),
        key=lambda p: g["accessors"][p["attributes"]["POSITION"]]["count"],
    )
    pos_off, pos_cnt, _, pos_dt = acc_slice(g, prim["attributes"]["POSITION"])
    nrm_off, nrm_cnt, _, nrm_dt = acc_slice(g, prim["attributes"]["NORMAL"])
    idx_off, idx_cnt, _, idx_dt = acc_slice(g, prim["indices"])

    pos = np.frombuffer(bd, dtype=pos_dt, count=pos_cnt * 3, offset=pos_off).reshape(-1, 3).copy()
    nrm = np.frombuffer(bd, dtype=nrm_dt, count=nrm_cnt * 3, offset=nrm_off).reshape(-1, 3).copy()
    idx = np.frombuffer(bd, dtype=idx_dt, count=idx_cnt, offset=idx_off).reshape(-1, 3).copy()

    # Check protected head vertices untouched
    protected = [3778, 3779, 3799, 3806, 3760, 3891, 3734]
    prot_before = pos[protected].copy()

    # Check exact diff against existing ear slice
    ear_slice = pos[EAR_VERT_START : EAR_VERT_START + 755]
    vdiff_mm = np.linalg.norm(ear_slice.astype(np.float64) - ear_co.astype(np.float64), axis=1) * 1000.0
    moved = np.where(vdiff_mm > 1e-4)[0].tolist()
    assert moved == EXPECTED_MOVED, f"Unexpected movedPoints: {moved}"
    assert np.all(ear_weld[moved] < 0), f"Welded vertex moved: {moved}"

    # Verify normals & triangles identical
    ndiff = np.linalg.norm(nrm[EAR_VERT_START : EAR_VERT_START + 755] - ear_no, axis=1).max()
    assert ndiff < 1e-5, f"Normals changed: max diff {ndiff}"
    assert np.array_equal(idx[EAR_TRI_START : EAR_TRI_START + 1320], ear_tri + EAR_VERT_START), "Triangles changed!"

    # Apply positions in-place & update accessor min/max
    pos[EAR_VERT_START : EAR_VERT_START + 755] = ear_co
    assert np.array_equal(pos[protected], prot_before), "Protected vertex moved!"
    bd[pos_off : pos_off + pos.nbytes] = pos.tobytes()

    pos_acc = g["accessors"][prim["attributes"]["POSITION"]]
    pos_acc["min"] = pos.min(axis=0).astype(float).tolist()
    pos_acc["max"] = pos.max(axis=0).astype(float).tolist()

    write_glb(g, bytes(bd), ROUGH_GLB)
    print(
        f"B1407 (3) bound r2 rough ears: {ROUGH_GLB.stat().st_size:,} B | "
        f"moved={len(moved)} pts {moved} | "
        f"move_mm min={vdiff_mm[moved].min():.3f} max={vdiff_mm[moved].max():.3f}"
    )


if __name__ == "__main__":
    main()
