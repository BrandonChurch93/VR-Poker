#!/usr/bin/env python3
"""B6114: Move vertex 30 of eyeball_L.001 and eyeball_R.001 in public/assets/men/sal-head.rough.glb
radially onto the sphere (r = 21.544 mm) below the v17-v18 ring with matching outward radial normal.
Patches ONLY the 48 bytes of v30 POSITION and NORMAL in-place; every other byte stays identical.
"""
import json
import math
import pathlib
import struct
import sys

SPHERE_R = 0.021544
TARGET_Y = -0.0085
GLB_PATH = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/assets/men/sal-head.rough.glb")


def patch_glb(path: pathlib.Path) -> None:
    raw = bytearray(path.read_bytes())
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    bin_off = 20 + jlen + 8

    for mesh in g["meshes"]:
        name = mesh.get("name", "")
        if name not in ("eyeball_L.001", "eyeball_R.001"):
            continue
        prim = mesh["primitives"][0]
        pos_acc = g["accessors"][prim["attributes"]["POSITION"]]
        nrm_acc = g["accessors"][prim["attributes"]["NORMAL"]]
        pos_bv = g["bufferViews"][pos_acc["bufferView"]]
        nrm_bv = g["bufferViews"][nrm_acc["bufferView"]]

        p_off = bin_off + pos_bv.get("byteOffset", 0) + pos_acc.get("byteOffset", 0) + 30 * 12
        n_off = bin_off + nrm_bv.get("byteOffset", 0) + nrm_acc.get("byteOffset", 0) + 30 * 12

        ox, oy, oz = struct.unpack_from("<3f", raw, p_off)
        nx_raw, ny_raw, nz_raw = ox, TARGET_Y, oz
        norm = math.sqrt(nx_raw * nx_raw + ny_raw * ny_raw + nz_raw * nz_raw)
        ux, uy, uz = nx_raw / norm, ny_raw / norm, nz_raw / norm
        px, py, pz = ux * SPHERE_R, uy * SPHERE_R, uz * SPHERE_R

        # Verify strictly inside existing accessor min/max
        for i, val in enumerate((px, py, pz)):
            assert pos_acc["min"][i] <= val <= pos_acc["max"][i], f"{name} v30 out of min/max"

        struct.pack_into("<3f", raw, p_off, px, py, pz)
        struct.pack_into("<3f", raw, n_off, ux, uy, uz)
        print(
            f"{name} v30: pos ({ox*1000:.2f}, {oy*1000:.2f}, {oz*1000:.2f}) -> "
            f"({px*1000:.2f}, {py*1000:.2f}, {pz*1000:.2f}) mm | "
            f"nrm ({ux:.4f}, {uy:.4f}, {uz:.4f})"
        )

    path.write_bytes(bytes(raw))


if __name__ == "__main__":
    patch_glb(GLB_PATH)
