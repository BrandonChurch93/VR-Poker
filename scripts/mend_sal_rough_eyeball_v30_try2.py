#!/usr/bin/env python3
"""B6163: Move vertex 30 of eyeball_L.001 and eyeball_R.001 in public/assets/men/sal-head.rough.glb
to the B6156/B6163 convex Bar 1 + Bar 2 placement with matching outward unit radial normal.
Patches ONLY the 48 bytes of v30 POSITION and NORMAL in-place; every other byte stays identical.
"""
import json
import math
import pathlib
import struct
import sys

TARGETS = {
    "eyeball_L.001": (-0.00180, -0.01005, 0.01660),
    "eyeball_R.001": (0.00200, -0.01245, 0.01745),
}
GLB_PATH = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/assets/men/sal-head.rough.glb")


def patch_glb(path: pathlib.Path) -> None:
    raw = bytearray(path.read_bytes())
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    bin_off = 20 + jlen + 8

    for mesh in g["meshes"]:
        name = mesh.get("name", "")
        if name not in TARGETS:
            continue
        prim = mesh["primitives"][0]
        pos_acc = g["accessors"][prim["attributes"]["POSITION"]]
        nrm_acc = g["accessors"][prim["attributes"]["NORMAL"]]
        pos_bv = g["bufferViews"][pos_acc["bufferView"]]
        nrm_bv = g["bufferViews"][nrm_acc["bufferView"]]

        p_off = bin_off + pos_bv.get("byteOffset", 0) + pos_acc.get("byteOffset", 0) + 30 * 12
        n_off = bin_off + nrm_bv.get("byteOffset", 0) + nrm_acc.get("byteOffset", 0) + 30 * 12

        ox, oy, oz = struct.unpack_from("<3f", raw, p_off)
        px, py, pz = TARGETS[name]
        norm = math.sqrt(px * px + py * py + pz * pz)
        ux, uy, uz = px / norm, py / norm, pz / norm

        for i, val in enumerate((px, py, pz)):
            assert pos_acc["min"][i] <= val <= pos_acc["max"][i], f"{name} v30 out of min/max"

        struct.pack_into("<3f", raw, p_off, px, py, pz)
        struct.pack_into("<3f", raw, n_off, ux, uy, uz)
        print(
            f"{name} v30: pos ({ox*1000:.3f}, {oy*1000:.3f}, {oz*1000:.3f}) -> "
            f"({px*1000:.3f}, {py*1000:.3f}, {pz*1000:.3f}) mm (r={norm*1000:.3f} mm) | "
            f"nrm ({ux:.4f}, {uy:.4f}, {uz:.4f})"
        )

    path.write_bytes(bytes(raw))


if __name__ == "__main__":
    patch_glb(GLB_PATH)
