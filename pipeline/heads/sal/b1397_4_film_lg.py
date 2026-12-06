#!/usr/bin/env python3
"""
B1397 (4): Mend Sal FILM L-G pale dot (head row 25055: [21158, 21157, 21159],
plus its twin 25054: [21158, 21156, 21157] whose 4 vertices all collapsed to
a single bright skin pixel uv=(0.75200, 0.38405), rgb=[205, 131, 120]).
Moves those 4 vertices' UV onto an adjacent dark hair texel in the same atlas.
0 bytes added, 0 triangles added.
"""
import io
import json
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def main():
    in_path = Path(sys.argv[1])
    out_path = Path(sys.argv[2])

    raw = bytearray(in_path.read_bytes())
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    bin_off = 20 + jlen + 8

    prim = [
        m["primitives"][0]
        for m in g["meshes"]
        if g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"] > 30000
    ][0]

    def acc_info(ai):
        acc = g["accessors"][ai]
        bv = g["bufferViews"][acc["bufferView"]]
        off = bin_off + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
        nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
        return off, acc["count"], nc, dt

    uv_off, uv_cnt, _, uv_dt = acc_info(prim["attributes"]["TEXCOORD_0"])
    idx_off, idx_cnt, _, idx_dt = acc_info(prim["indices"])

    uv = np.frombuffer(raw, dtype=uv_dt, count=uv_cnt * 2, offset=uv_off).reshape(-1, 2).copy()
    idx = np.frombuffer(raw, dtype=idx_dt, count=idx_cnt, offset=idx_off).reshape(-1, 3)

    bimg = g["textures"][g["materials"][prim["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    bv = g["bufferViews"][g["images"][bimg]["bufferView"]]
    alb = np.array(
        Image.open(io.BytesIO(raw[bin_off + bv.get("byteOffset", 0) : bin_off + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")
    )
    H, W = alb.shape[:2]

    # Verify target vertices only touch tris 25054 / 25055
    target_verts = [21156, 21157, 21158, 21159]
    for v in target_verts:
        inc = np.where((idx == v).any(axis=1))[0].tolist()
        assert set(inc).issubset({25054, 25055}), f"v={v} touches unexpected tris {inc}"

    # Pick a clean dark hair texel right beside (1539, 786) whose 3x3 neighborhood is all dark hair (lum < 55)
    cx, cy = 1539, 786
    best = None
    for dy in range(-30, 31):
        for dx in range(-30, 31):
            x, y = cx + dx, cy + dy
            if 2 <= x < W - 2 and 2 <= y < H - 2:
                nb = alb[y - 2 : y + 3, x - 2 : x + 3].mean(axis=2)
                if nb.max() < 55 and nb.min() > 15:
                    d2 = dx * dx + dy * dy
                    if best is None or d2 < best[0]:
                        best = (d2, x, y, alb[y, x].tolist())
    assert best is not None, "no clean dark hair texel found"
    _, bx, by, brgb = best
    new_uv = np.array([bx / (W - 1), by / (H - 1)], dtype=np.float32)
    for v in target_verts:
        uv[v] = new_uv

    raw[uv_off : uv_off + uv.nbytes] = uv.tobytes()
    out_path.write_bytes(bytes(raw))
    print(
        f"Wrote {out_path} ({len(raw):,} B) | L-G verts {target_verts} UV -> ({new_uv[0]:.5f}, {new_uv[1]:.5f}) px=({bx},{by}) rgb={brgb}"
    )


if __name__ == "__main__":
    main()
