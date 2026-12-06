#!/usr/bin/env python3
"""
B1380 (4) on sal-head.rough.glb:
- Close the pre-auricular background holes beside Sal's left ear by snapping
  HEAD open-boundary cut-edge vertices in front of the left ear (glb < 6060,
  x > 74 mm, y in [-45, +25] mm, z in [-135, -50] mm; never touching 3778 or
  left under-lobe panes, never moving any ear vertex 6060..6814) onto their
  nearest left-ear rim vertex with a 0.5 mm medial (-X) tuck.
- 0 triangles added, 0 vertices added, 0 draws added.
"""
import json
import struct
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

EAR_VERT_START = 6060
EAR_VERT_END = 6815
EAR_TRI_START = 11009

# Protected head vertices (hair's builder's 5 left-lobe rim points / panes)
PROTECTED_VERTS = {3778, 3779, 3799, 3806}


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
    dt = {
        5120: np.int8,
        5121: np.uint8,
        5122: np.int16,
        5123: np.uint16,
        5125: np.uint32,
        5126: np.float32,
    }[acc["componentType"]]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    return off, cnt, nc, dt


def main():
    in_glb = Path(sys.argv[1])
    out_glb = Path(sys.argv[2])

    g, bd = load_glb(in_glb)
    prim = None
    for m in g["meshes"]:
        p = m["primitives"][0]
        if g["accessors"][p["attributes"]["POSITION"]]["count"] > 5000:
            prim = p
            break
    assert prim is not None

    pos_off, pos_cnt, _, pos_dt = acc_slice(g, prim["attributes"]["POSITION"])
    idx_off, idx_cnt, _, idx_dt = acc_slice(g, prim["indices"])

    pos = np.frombuffer(bd, dtype=pos_dt, count=pos_cnt * 3, offset=pos_off).reshape(-1, 3).copy()
    idx = np.frombuffer(bd, dtype=idx_dt, count=idx_cnt, offset=idx_off).reshape(-1, 3).copy()

    p3778_before = pos[3778].copy()
    ear_before = pos[EAR_VERT_START:EAR_VERT_END].copy()

    # Spatial weld for finding geometric open boundary edges
    q = np.round(pos * 10000).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)
    edge_tris = defaultdict(list)
    for ti, tri in enumerate(idx):
        a, b, c = int(inv[tri[0]]), int(inv[tri[1]]), int(inv[tri[2]])
        for u, v in [(a, b), (b, c), (c, a)]:
            if u != v:
                edge_tris[(min(u, v), max(u, v))].append((ti, tri))

    ear_pos = pos[EAR_VERT_START:EAR_VERT_END]
    ear_tree = cKDTree(ear_pos)

    q_to_head_verts = defaultdict(list)
    for vi in range(pos_cnt):
        if not (EAR_VERT_START <= vi < EAR_VERT_END):
            q_to_head_verts[int(inv[vi])].append(vi)

    snapped = []
    seen_q = set()
    for (u, v), tlist in edge_tris.items():
        if len(tlist) == 1:
            ti, tri = tlist[0]
            if ti < EAR_TRI_START:  # HEAD triangle only
                for vi in tri:
                    vi = int(vi)
                    if EAR_VERT_START <= vi < EAR_VERT_END or vi in PROTECTED_VERTS:
                        continue
                    qi = int(inv[vi])
                    if qi in seen_q:
                        continue
                    p = pos[vi]
                    # Left-ear pre-auricular cut-edge zone (z in [-135, -50] mm)
                    if p[0] > 0.074 and -0.045 <= p[1] <= 0.025 and -0.135 <= p[2] <= -0.050:
                        dist, ei = ear_tree.query(p)
                        if dist < 0.025:
                            target = ear_pos[ei].copy()
                            target[0] -= 0.0001  # flush on ear rim
                            target[2] -= 0.0015  # 1.5 mm behind front rim so zero gap from front or side
                            for dup in q_to_head_verts[qi]:
                                if dup not in PROTECTED_VERTS:
                                    pos[dup] = target
                                    snapped.append(dup)
                            seen_q.add(qi)

    assert np.allclose(pos[3778], p3778_before, atol=0.0)
    assert np.allclose(pos[EAR_VERT_START:EAR_VERT_END], ear_before, atol=0.0)

    bd[pos_off : pos_off + pos.nbytes] = pos.tobytes()

    write_glb(g, bytes(bd), out_glb)
    print(
        f"Wrote {out_glb} ({out_glb.stat().st_size:,} B) | "
        f"B1380(4) snapped {len(snapped)} head cut-edge verts: {sorted(snapped)}"
    )


if __name__ == "__main__":
    main()
