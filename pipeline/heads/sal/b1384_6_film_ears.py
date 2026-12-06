#!/usr/bin/env python3
"""
B1384 (6): Bind hair's builder's 03e6a27b Sal FILM ear piece
(sal_ears.film.his.npz, sha256 bed95ae2dff36452f257cd2bb6b4fef97c712caeff7a9e4ad99816c098c97d09)
into public/models/sal/sal-head.film.glb:
- Updates co at the 287 non-welded movedPoints (max 0.553 mm).
- Swaps piece tri row 2249 (glb tri 46546 + 2249 = 48795) to (874, 1301, 1303) + 34521.
- Makes the 6 goesMore head rows idle/degenerate:
  13334, 13333, 13337 (L-A), 31875 (R-A), 28908, 13845 (R-B).
- 0 triangles added, 0 vertices added, 0 bytes added.
"""
import hashlib
import json
import struct
import sys
from pathlib import Path

import numpy as np

NPZ_PATH = Path(
    "/home/user/.perplexity/attachments/91fa906a064746db8ca03f9425e6a11a/sal_ears.film.his.npz"
)
EXPECTED_NPZ_SHA = "bed95ae2dff36452f257cd2bb6b4fef97c712caeff7a9e4ad99816c098c97d09"
EAR_VERT_START = 34521
EAR_TRI_START = 46546
SCALE = 0.5077899
TRANS = np.array([0.00062, -0.251687371, -0.1004234995], dtype=np.float64)


def main():
    glb_path = Path(sys.argv[1])
    out_path = Path(sys.argv[2])

    npz_bytes = NPZ_PATH.read_bytes()
    sha = hashlib.sha256(npz_bytes).hexdigest()
    assert sha == EXPECTED_NPZ_SHA, f"NPZ sha mismatch: {sha}"

    d = np.load(NPZ_PATH, allow_pickle=True)
    ear_co = (d["co"] * SCALE + TRANS).astype(np.float32)
    ear_tri = d["tri"].astype(np.int64)
    ear_weld = d["weld"]
    moved_pts = d["movedPoints"].astype(np.int64)
    changed_rows = d["changedRows"].astype(np.int64)
    goes_more = d["goesMore"].astype(np.int64)

    raw = bytearray(glb_path.read_bytes())
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    bin_off = 20 + jlen + 8

    prim = None
    for m in g["meshes"]:
        p = m["primitives"][0]
        if g["accessors"][p["attributes"]["POSITION"]]["count"] > 30000:
            prim = p
            break
    assert prim is not None, "film head primitive not found"

    def acc_slice(ai):
        acc = g["accessors"][ai]
        bv = g["bufferViews"][acc["bufferView"]]
        off = bin_off + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        cnt = acc["count"]
        dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
        nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
        return off, cnt, nc, dt

    pos_off, pos_cnt, _, pos_dt = acc_slice(prim["attributes"]["POSITION"])
    idx_off, idx_cnt, _, idx_dt = acc_slice(prim["indices"])

    pos = np.frombuffer(raw, dtype=pos_dt, count=pos_cnt * 3, offset=pos_off).reshape(-1, 3).copy()
    idx = np.frombuffer(raw, dtype=idx_dt, count=idx_cnt, offset=idx_off).reshape(-1, 3).copy()

    # Verify piece block alignment & non-welded movedPoints
    assert len(ear_co) == 2731 and len(ear_tri) == 4748
    assert np.all(ear_weld[moved_pts] < 0), "A welded point is in movedPoints!"
    cur_ear = pos[EAR_VERT_START : EAR_VERT_START + 2731]
    vdiff = np.linalg.norm(cur_ear.astype(np.float64) - ear_co.astype(np.float64), axis=1)
    max_move_mm = float(vdiff[moved_pts].max() * 1000.0)
    # Check unmoved points match
    unmoved = np.ones(2731, dtype=bool)
    unmoved[moved_pts] = False
    assert vdiff[unmoved].max() < 1e-4, f"Unmoved ear vert mismatch: {vdiff[unmoved].max()}"

    pos[EAR_VERT_START + moved_pts] = ear_co[moved_pts]

    # Swap changedRows (row 2249)
    for er in changed_rows:
        gt = EAR_TRI_START + int(er)
        old_r = (idx[gt] - EAR_VERT_START).tolist()
        new_r = ear_tri[int(er)].tolist()
        print(f"  piece tri[{er}] (glb {gt}): {old_r} -> {new_r}")
        idx[gt] = (ear_tri[int(er)] + EAR_VERT_START).astype(idx_dt)

    # Idle the 6 goesMore head rows
    for hr in goes_more:
        hr = int(hr)
        old_r = idx[hr].tolist()
        print(f"  idle head tri[{hr}]: {old_r} -> [{old_r[0]}, {old_r[0]}, {old_r[0]}]")
        idx[hr] = [old_r[0], old_r[0], old_r[0]]

    raw[pos_off : pos_off + pos.nbytes] = pos.tobytes()
    raw[idx_off : idx_off + idx.nbytes] = idx.tobytes()

    out_path.write_bytes(bytes(raw))
    print(
        f"Wrote {out_path} ({len(raw):,} B) | movedPoints={len(moved_pts)} (max {max_move_mm:.3f} mm) | "
        f"changedRows={changed_rows.tolist()} | idled goesMore={goes_more.tolist()}"
    )


if __name__ == "__main__":
    main()
