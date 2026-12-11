#!/usr/bin/env python3
"""B6485 (4): Build scratch Sal head pair from clean 0743e0b4 with rough sal_laughLowerRow scaled by 0.694.

- Film GLB is byte-identical to 0743e0b4.
- Rough GLB scales only the `sal_laughLowerRow` morph target POSITION deltas by 0.694 in-place
  and updates the accessor min/max; all other geometry, vertices, triangles, textures, materials,
  and morph targets are untouched.
"""
import hashlib
import json
import struct
import subprocess
import sys
from pathlib import Path
import numpy as np

BASE_COMMIT = "0743e0b4"
SCALE = 0.694
PROTECTED_ROUGH_VERTS = {3778, 3779, 3799, 3806, 3760, 3891, 3734}


def git_blob(repo: Path, rev_path: str) -> bytes:
    return subprocess.check_output(["git", "-C", str(repo), "cat-file", "blob", rev_path])


def parse_glb(data: bytes):
    magic, version, total_len = struct.unpack_from("<III", data, 0)
    assert magic == 0x46546C67 and version == 2
    jlen, jtype = struct.unpack_from("<II", data, 12)
    assert jtype == 0x4E4F534A
    gltf = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    blen, btype = struct.unpack_from("<II", data, 20 + jlen)
    assert btype == 0x004E4942
    bdata = bytearray(data[28 + jlen : 28 + jlen + blen])
    return gltf, bdata


def pack_glb(gltf: dict, bdata: bytearray) -> bytes:
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    while len(bdata) % 4 != 0:
        bdata.append(0)
    total = 12 + 8 + len(jbytes) + 8 + len(bdata)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jbytes), 0x4E4F534A)
    out += jbytes
    out += struct.pack("<II", len(bdata), 0x004E4942)
    out += bdata
    return bytes(out)


def scale_sal_laugh_lower_row(raw: bytes, scale: float) -> bytes:
    gltf, bdata = parse_glb(raw)
    hnode = next(n for n in gltf["nodes"] if n.get("name") == "head")
    hm = gltf["meshes"][hnode["mesh"]]
    tnames = hm["extras"]["targetNames"]
    tidx = tnames.index("sal_laughLowerRow")
    prim = hm["primitives"][0]
    acc_idx = prim["targets"][tidx]["POSITION"]
    acc = gltf["accessors"][acc_idx]
    assert acc["type"] == "VEC3" and acc["componentType"] == 5126

    if "sparse" in acc:
        sp = acc["sparse"]
        vbv = gltf["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        count = sp["count"]
        arr = np.frombuffer(bdata, dtype=np.float32, count=count * 3, offset=voff).reshape(count, 3).copy()
        arr *= np.float32(scale)
        bdata[voff : voff + arr.nbytes] = arr.tobytes()
        # Recompute min/max including zeros for non-sparse indices
        full_min = np.minimum(arr.min(axis=0), 0.0)
        full_max = np.maximum(arr.max(axis=0), 0.0)
        acc["min"] = [float(x) for x in full_min]
        acc["max"] = [float(x) for x in full_max]
    else:
        bv = gltf["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        assert bv.get("byteStride", 0) in (0, 12)
        count = acc["count"]
        arr = np.frombuffer(bdata, dtype=np.float32, count=count * 3, offset=off).reshape(count, 3).copy()
        arr *= np.float32(scale)
        bdata[off : off + arr.nbytes] = arr.tobytes()
        acc["min"] = [float(x) for x in arr.min(axis=0)]
        acc["max"] = [float(x) for x in arr.max(axis=0)]

    return pack_glb(gltf, bdata)


def main():
    repo = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
    out_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else repo / "public/assets/men"
    out_dir.mkdir(parents=True, exist_ok=True)

    film_base = git_blob(repo, f"{BASE_COMMIT}:public/assets/men/sal-head.film.glb")
    rough_base = git_blob(repo, f"{BASE_COMMIT}:public/assets/men/sal-head.rough.glb")
    rough_new = scale_sal_laugh_lower_row(rough_base, SCALE)

    film_out = out_dir / "sal-head.film.glb"
    rough_out = out_dir / "sal-head.rough.glb"
    film_out.write_bytes(film_base)
    rough_out.write_bytes(rough_new)

    assert len(film_base) <= 9_500_000, f"film too big: {len(film_base)}"
    assert len(rough_new) <= 3_397_200, f"rough too big: {len(rough_new)}"

    print(f"film : {len(film_base)} B sha256={hashlib.sha256(film_base).hexdigest()}")
    print(f"rough: {len(rough_new)} B (base {len(rough_base)} B) sha256={hashlib.sha256(rough_new).hexdigest()}")


if __name__ == "__main__":
    main()
