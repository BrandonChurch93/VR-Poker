#!/usr/bin/env python3
"""
B1372 (4): Bind hair's builder's 7th Sal rough ear piece (sal_ears.rough.his.npz,
sha256 5f5b36da93fa2f705aab05835f589a47d9fd4375db6505e3172fb51876663d9b) into
public/models/sal/sal-head.rough.glb.

In d134498eb, the 755 ear vertices sit contiguously at glb_idx 6060..6814 and
the 1,320 ear triangles sit contiguously at glb_tri 11009..12328 (followed by
the 7 bridge triangles at 12329..12335).

Delta from 6th to 7th hand-over:
- 2 non-welded right-ear vertices moved (ear_idx 647 -> glb_idx 6707 by 0.90 mm,
  ear_idx 680 -> glb_idx 6740 by 1.03 mm); 0 welded vertices moved.
- 8 weld-strip triangle rows swapped (ear_tri 1270..1273 -> glb_tri 12279..12282
  and ear_tri 1300..1303 -> glb_tri 12309..12312). None of these 8 rows touch
  any B1359 (2) hair UV seam vertex (>= 6815).
- 0 extra triangles, 0 extra vertices, 0 extra draws, face/hair UVs & morphs untouched.
"""
import hashlib
import json
import struct
import numpy as np

GLB_PATH = "/home/user/workspace/VR-Poker/public/models/sal/sal-head.rough.glb"
NPZ_PATH = "/home/user/.perplexity/attachments/09dba00724c54c16ae251102c473030e/sal_ears.rough.his.npz"
META_PATH = "/home/user/.perplexity/attachments/09dba00724c54c16ae251102c473030e/sal_ears.rough.his.json"
EXPECTED_NPZ_SHA = "5f5b36da93fa2f705aab05835f589a47d9fd4375db6505e3172fb51876663d9b"

EAR_VERT_START = 6060
EAR_TRI_START = 11009


def main():
    npz_bytes = open(NPZ_PATH, "rb").read()
    npz_sha = hashlib.sha256(npz_bytes).hexdigest()
    assert npz_sha == EXPECTED_NPZ_SHA, f"NPZ sha mismatch: {npz_sha}"

    meta = json.load(open(META_PATH))
    d = np.load(NPZ_PATH, allow_pickle=True)
    s = float(meta["frame"]["s"])
    t = np.array(meta["frame"]["t"], dtype=np.float64)
    ear_co = (d["co"] * s + t).astype(np.float32)
    ear_no = d["no"].astype(np.float32)
    ear_tri = d["tri"].astype(np.int64)
    ear_weld = d["weld"]

    raw = bytearray(open(GLB_PATH, "rb").read())
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    bin_off = 20 + jlen + 8

    # Find head primitive
    prim = None
    for m in g["meshes"]:
        p = m["primitives"][0]
        if g["accessors"][p["attributes"]["POSITION"]]["count"] > 5000:
            prim = p
            break
    assert prim is not None, "head primitive not found"

    def acc_slice(acc_idx):
        acc = g["accessors"][acc_idx]
        bv = g["bufferViews"][acc["bufferView"]]
        off = bin_off + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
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

    pos_off, pos_cnt, _, pos_dt = acc_slice(prim["attributes"]["POSITION"])
    nrm_off, nrm_cnt, _, nrm_dt = acc_slice(prim["attributes"]["NORMAL"])
    idx_off, idx_cnt, _, idx_dt = acc_slice(prim["indices"])

    pos = np.frombuffer(raw, dtype=pos_dt, count=pos_cnt * 3, offset=pos_off).reshape(-1, 3).copy()
    nrm = np.frombuffer(raw, dtype=nrm_dt, count=nrm_cnt * 3, offset=nrm_off).reshape(-1, 3).copy()
    idx = np.frombuffer(raw, dtype=idx_dt, count=idx_cnt, offset=idx_off).reshape(-1, 3).copy()

    # Verify contiguous ear vertex block
    ear_slice = pos[EAR_VERT_START : EAR_VERT_START + 755]
    vdiff = np.linalg.norm(ear_slice.astype(np.float64) - ear_co.astype(np.float64), axis=1)
    moved = np.where(vdiff > 1e-5)[0]
    assert list(moved) == [647, 680], f"Unexpected moved ear verts: {moved.tolist()}"
    assert np.all(ear_weld[moved] < 0), "A welded vertex would move!"

    for ei in moved:
        gi = EAR_VERT_START + int(ei)
        pos[gi] = ear_co[ei]
        nrm[gi] = ear_no[ei]

    # Verify and swap the exact 8 triangle rows
    target_rows = [1270, 1271, 1272, 1273, 1300, 1301, 1302, 1303]
    for er in target_rows:
        gt = EAR_TRI_START + er
        old_row = idx[gt].tolist()
        assert all(v < 6815 for v in old_row), f"Row {er} touches seam vert: {old_row}"
        new_row = (ear_tri[er] + EAR_VERT_START).astype(idx_dt)
        idx[gt] = new_row

    # Write updated POSITION, NORMAL, and INDICES buffers in-place
    raw[pos_off : pos_off + pos.nbytes] = pos.tobytes()
    raw[nrm_off : nrm_off + nrm.nbytes] = nrm.tobytes()
    raw[idx_off : idx_off + idx.nbytes] = idx.tobytes()

    # Update POSITION min/max in accessor JSON if needed (still inside existing bbox)
    pos_acc = g["accessors"][prim["attributes"]["POSITION"]]
    new_min = pos.min(axis=0).tolist()
    new_max = pos.max(axis=0).tolist()
    assert all(new_min[k] >= pos_acc["min"][k] - 1e-6 for k in range(3))
    assert all(new_max[k] <= pos_acc["max"][k] + 1e-6 for k in range(3))

    with open(GLB_PATH, "wb") as f:
        f.write(raw)

    print(
        f"[B1372-4 r7] updated {GLB_PATH} ({len(raw):,} B) | "
        f"moved verts={moved.tolist()} (glb {[EAR_VERT_START+int(i) for i in moved]}) | "
        f"swapped tris={len(target_rows)} | total head verts={pos_cnt}, head tris={len(idx)}"
    )


if __name__ == "__main__":
    main()
