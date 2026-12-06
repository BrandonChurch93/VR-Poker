#!/usr/bin/env python3
"""
B1397 (8)(a): Mend the two rough-head items flagged by faces_owner_nine on
public/models/sal/sal-head.rough.glb:
1. Lower-neck / viewer-left jaw-line dark collar vertices: move UVs of dark
   collar-skirt vertices {3735, 3803, 3805, 3807, 4566, 4574, 4581, 4597}
   (leaving protected {3778, 3779, 3799, 3806} untouched) onto adjacent
   clean lower-neck skin UV (v=4576 for -X, v=4591 for +X).
2. Rough nose-side crease pile under C3b: attenuate and Laplacian-smooth the
   stacked mouthSmileLeft/Right + cheekSquintLeft/Right deltas inside the
   nasolabial / nose-wing transition band (|x| in [10, 48] mm, y in [-52, -18] mm,
   z > 25 mm, smoothly feathered to 0 at y=-18 and y=-52 so lower eyelids and
   mouth corners / liftOverW are untouched).
0 triangles added, 0 vertices added, 0 bytes added.
"""
import json
import struct
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

PROTECTED_VERTS = {3778, 3779, 3799, 3806}
DARK_NECK_VERTS_L = [3735, 4566, 4574, 4581]  # viewer-left (-X), copy UV from 4576
DARK_NECK_VERTS_R = [3803, 3805, 3807, 4597]  # viewer-right (+X), copy UV from 4591


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def main():
    in_path = Path(sys.argv[1])
    out_path = Path(sys.argv[2])

    raw = bytearray(in_path.read_bytes())
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    bin_off = 20 + jlen + 8

    mesh = [
        m
        for m in g["meshes"]
        if g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"] > 5000
    ][0]
    prim = mesh["primitives"][0]
    tnames = mesh["extras"]["targetNames"]

    dt_map = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
    nc_map = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

    def read_acc(ai):
        acc = g["accessors"][ai]
        nc = nc_map[acc["type"]]
        dt = dt_map[acc["componentType"]]
        if "bufferView" in acc:
            bv = g["bufferViews"][acc["bufferView"]]
            off = bin_off + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
            a = np.frombuffer(raw, dtype=dt, count=acc["count"] * nc, offset=off).copy()
            a = a.reshape(-1, nc) if nc > 1 else a
        else:
            a = np.zeros((acc["count"], nc) if nc > 1 else (acc["count"],), dtype=dt)
        if "sparse" in acc:
            sp = acc["sparse"]
            cnt = sp["count"]
            ibv = g["bufferViews"][sp["indices"]["bufferView"]]
            ioff = bin_off + ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
            sidx = np.frombuffer(raw, dtype=dt_map[sp["indices"]["componentType"]], count=cnt, offset=ioff)
            vbv = g["bufferViews"][sp["values"]["bufferView"]]
            voff = bin_off + vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
            sval = np.frombuffer(raw, dtype=dt, count=cnt * nc, offset=voff)
            if nc > 1:
                sval = sval.reshape(-1, nc)
            a[sidx] = sval
        return a

    def write_acc_inplace(ai, arr):
        acc = g["accessors"][ai]
        nc = nc_map[acc["type"]]
        dt = dt_map[acc["componentType"]]
        if "sparse" in acc:
            sp = acc["sparse"]
            cnt = sp["count"]
            ibv = g["bufferViews"][sp["indices"]["bufferView"]]
            ioff = bin_off + ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
            sidx = np.frombuffer(raw, dtype=dt_map[sp["indices"]["componentType"]], count=cnt, offset=ioff)
            vbv = g["bufferViews"][sp["values"]["bufferView"]]
            voff = bin_off + vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
            vals = arr[sidx].astype(dt)
            raw[voff : voff + vals.nbytes] = vals.tobytes()
            # Update accessor min/max
            acc["min"] = arr.min(axis=0).astype(float).tolist()
            acc["max"] = arr.max(axis=0).astype(float).tolist()
        else:
            bv = g["bufferViews"][acc["bufferView"]]
            off = bin_off + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
            vals = arr.astype(dt)
            raw[off : off + vals.nbytes] = vals.tobytes()

    pos = read_acc(prim["attributes"]["POSITION"]).astype(np.float64)
    uv = read_acc(prim["attributes"]["TEXCOORD_0"]).copy()
    idx = read_acc(prim["indices"]).reshape(-1, 3)

    # 1. Lower-neck dark collar vertices UV mend
    for v in DARK_NECK_VERTS_L:
        assert v not in PROTECTED_VERTS
        uv[v] = uv[4576]
    for v in DARK_NECK_VERTS_R:
        assert v not in PROTECTED_VERTS
        uv[v] = uv[4591]
    write_acc_inplace(prim["attributes"]["TEXCOORD_0"], uv)

    # 2. Nose-side crease pile under C3b: build adjacency on head mesh
    adj = defaultdict(set)
    for a, b, c in idx:
        if a == b or b == c or a == c:
            continue
        adj[int(a)].update((int(b), int(c)))
        adj[int(b)].update((int(a), int(c)))
        adj[int(c)].update((int(a), int(b)))

    # Smooth feather mask strictly in nasolabial / nose-wing transition:
    # |x| in [8, 48] mm, y in [-52, -18] mm, z > 25 mm
    pmm = pos * 1000.0
    wx = smoothstep(8.0, 14.0, np.abs(pmm[:, 0])) * (1.0 - smoothstep(38.0, 50.0, np.abs(pmm[:, 0])))
    wy = smoothstep(-52.0, -45.0, pmm[:, 1]) * (1.0 - smoothstep(-24.0, -18.0, pmm[:, 1]))
    wz = smoothstep(24.0, 32.0, pmm[:, 2])
    mask = wx * wy * wz
    active = np.where(mask > 1e-4)[0]
    print(f"Nose-side C3b crease band active vertices: {len(active)}")

    # Attenuate stacked upward Y/Z lift in the nose-wing collision band + Laplacian smooth deltas
    for mname, y_scale in [
        ("mouthSmileLeft", 0.52),
        ("mouthSmileRight", 0.52),
        ("cheekSquintLeft", 0.55),
        ("cheekSquintRight", 0.55),
    ]:
        ti = tnames.index(mname)
        ai = prim["targets"][ti]["POSITION"]
        d = read_acc(ai).astype(np.float64)
        # Attenuate upward Y lift & inward Z fold inside band
        att = 1.0 - mask * (1.0 - y_scale)
        d[:, 1] *= att
        d[:, 2] *= (1.0 - mask * 0.35)
        # 5 passes of masked Laplacian smoothing on the delta field in this band
        for _ in range(5):
            dn = d.copy()
            for v in active:
                nbs = list(adj[int(v)])
                if not nbs:
                    continue
                avg = d[nbs].mean(axis=0)
                lam = 0.55 * float(mask[v])
                dn[v] = (1.0 - lam) * d[v] + lam * avg
            d = dn
        write_acc_inplace(ai, d.astype(np.float32))

    # Measure C3b nose-side flipped tris before/after
    C3B = {
        "mouthSmileLeft": 0.80, "mouthSmileRight": 0.80,
        "cheekSquintLeft": 0.72, "cheekSquintRight": 0.72,
        "mouthStretchLeft": 0.18, "mouthStretchRight": 0.18,
        "mouthDimpleLeft": 0.15, "mouthDimpleRight": 0.15,
        "mouthUpperUpLeft": 0.15, "mouthUpperUpRight": 0.15,
        "browInnerUp": 0.18, "browOuterUpLeft": 0.10, "browOuterUpRight": 0.10,
    }
    pc = pos.copy()
    for k, w in C3B.items():
        pc += w * read_acc(prim["targets"][tnames.index(k)]["POSITION"]).astype(np.float64)
    n0 = np.cross(pos[idx[:, 1]] - pos[idx[:, 0]], pos[idx[:, 2]] - pos[idx[:, 0]])
    a0 = np.linalg.norm(n0, axis=1, keepdims=True)
    n0 /= np.maximum(a0, 1e-12)
    n1 = np.cross(pc[idx[:, 1]] - pc[idx[:, 0]], pc[idx[:, 2]] - pc[idx[:, 0]])
    a1 = np.linalg.norm(n1, axis=1, keepdims=True)
    n1 /= np.maximum(a1, 1e-12)
    dot = (n0 * n1).sum(axis=1)
    cent = pos[idx].mean(axis=1) * 1000.0
    zone = (np.abs(cent[:, 0]) >= 10) & (np.abs(cent[:, 0]) <= 50) & (cent[:, 1] >= -65) & (cent[:, 1] <= -15) & (cent[:, 2] >= 25) & (a0[:, 0] > 1e-9)
    print(f"After C3b nose-side: dot<0.70 = {int((zone & (dot < 0.70)).sum())}, flipped (dot<0) = {int((zone & (dot < 0)).sum())}, min_dot = {dot[zone].min():+.3f}")

    # Repack JSON (with updated sparse accessor min/max) + BIN
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4:
        jbytes += b" "
    bin_bytes = bytes(raw[bin_off:])
    total = 12 + 8 + len(jbytes) + 8 + len(bin_bytes)
    out = struct.pack("<III", 0x46546C67, 2, total) + struct.pack("<II", len(jbytes), 0x4E4F534A) + jbytes + struct.pack("<II", len(bin_bytes), 0x004E4942) + bin_bytes
    out_path.write_bytes(out)
    print(f"Wrote {out_path} ({len(out):,} B)")


if __name__ == "__main__":
    main()
