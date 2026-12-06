#!/usr/bin/env python3
"""
B1354 Point 2 (ii):
Remove the three pale/tan specular flecks on sal-head.film.glb's upper lip
(under the philtrum, beside it toward the cigar, and above the cigar's band)
that appeared in 4b6aaaf89 when recompute_skin_normals averaged outer upper-lip
faces with steep inner-lip faces across the lip crease.

Restores the original sculpted upper-lip normals from 4b72fb8af for _PART == 0
upper-lip vertices (y in [-82, -45] mm, x in [-45, +50] mm, z > +15 mm), leaving
all vertex positions, morph targets (including B1354 2i browOuterUp), cigar seat,
and left-corner hole/spike fixes untouched.
"""
import json
import struct
import subprocess
from pathlib import Path
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
FILM_PATH = REPO / "public/models/sal/sal-head.film.glb"
ORIG_NORMAL_COMMIT = "4b72fb8af"


def load_glb_bytes(data: bytes):
    jlen = struct.unpack_from("<I", data, 12)[0]
    gl = json.loads(data[20 : 20 + jlen])
    boff = 20 + jlen + 8
    blen = struct.unpack_from("<I", data, 20 + jlen)[0]
    bb = bytearray(data[boff : boff + blen])
    return gl, bb


def get_acc(gl, bb, idx):
    a = gl["accessors"][idx]
    bv = gl["bufferViews"][a["bufferView"]]
    off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a["componentType"]]
    cnt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]
    arr = np.frombuffer(bb, dtype=dt, count=a["count"] * cnt, offset=off).copy()
    return arr.reshape(a["count"], cnt) if cnt > 1 else arr


def set_acc_inplace(gl, bb, idx, arr):
    a = gl["accessors"][idx]
    bv = gl["bufferViews"][a["bufferView"]]
    off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    raw = np.ascontiguousarray(arr).tobytes()
    assert len(raw) == bv["byteLength"] or off + len(raw) <= len(bb)
    bb[off : off + len(raw)] = raw
    if arr.ndim == 2:
        a["min"] = [float(x) for x in arr.min(axis=0)]
        a["max"] = [float(x) for x in arr.max(axis=0)]
    else:
        a["min"] = [float(arr.min())]
        a["max"] = [float(arr.max())]


def save_glb(path: Path, gl, bb):
    jb = json.dumps(gl, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4 != 0:
        jb += b" "
    while len(bb) % 4 != 0:
        bb.append(0)
    gl["buffers"][0]["byteLength"] = len(bb)
    jb = json.dumps(gl, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4 != 0:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(bb)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jb), 0x4E4F534A)
    out += jb
    out += struct.pack("<II", len(bb), 0x004E4942)
    out += bb
    path.write_bytes(bytes(out))


def main():
    old_bytes = subprocess.check_output(
        ["git", "-C", str(REPO), "show", f"{ORIG_NORMAL_COMMIT}:public/models/sal/sal-head.film.glb"]
    )
    gl_old, bb_old = load_glb_bytes(old_bytes)
    pr_old = gl_old["meshes"][3]["primitives"][0]
    nrm_old = get_acc(gl_old, bb_old, pr_old["attributes"]["NORMAL"])

    gl, bb = load_glb_bytes(FILM_PATH.read_bytes())
    pr = gl["meshes"][3]["primitives"][0]
    pos = get_acc(gl, bb, pr["attributes"]["POSITION"])
    nrm = get_acc(gl, bb, pr["attributes"]["NORMAL"])
    part = get_acc(gl, bb, pr["attributes"]["_PART"])

    assert len(nrm) == len(nrm_old), f"vertex count mismatch {len(nrm)} vs {len(nrm_old)}"

    # Restore original smooth sculpted upper-lip normals on _PART == 0
    ul_mask = (
        (part == 0)
        & (pos[:, 1] > -0.082)
        & (pos[:, 1] < -0.045)
        & (pos[:, 0] > -0.045)
        & (pos[:, 0] < 0.050)
        & (pos[:, 2] > 0.015)
    )
    changed = int((np.linalg.norm(nrm[ul_mask] - nrm_old[ul_mask], axis=1) > 0.01).sum())
    nrm[ul_mask] = nrm_old[ul_mask]
    set_acc_inplace(gl, bb, pr["attributes"]["NORMAL"], nrm.astype(np.float32))
    save_glb(FILM_PATH, gl, bb)
    print(f"[B1354 2(ii)] restored {changed} upper-lip skin normals on sal-head.film.glb ({FILM_PATH.stat().st_size:,} B)")


if __name__ == "__main__":
    main()
