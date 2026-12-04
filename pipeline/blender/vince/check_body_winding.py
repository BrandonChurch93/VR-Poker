#!/usr/bin/env python3
"""Verify watertightness, outward winding, and budgets for Vince's body GLBs.

  python3 pipeline/blender/vince/check_body_winding.py out/work/vince/vince-body.film.glb out/work/vince/vince-body.rough.glb
"""
import json
import os
import struct
import sys
from collections import Counter
import numpy as np

DT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def load_glb(path):
    with open(path, "rb") as f:
        f.read(12)
        jlen, _ = struct.unpack("<II", f.read(8))
        g = json.loads(f.read(jlen))
        blen, _ = struct.unpack("<II", f.read(8))
        blob = f.read(blen)

    def acc(i):
        a = g["accessors"][i]
        v = g["bufferViews"][a["bufferView"]]
        dt, nc = np.dtype(DT[a["componentType"]]), NC[a["type"]]
        off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        st = v.get("byteStride", dt.itemsize * nc)
        raw = np.frombuffer(blob, np.uint8, st * (a["count"] - 1) + dt.itemsize * nc, off)
        if st == dt.itemsize * nc:
            return raw.view(dt).reshape(a["count"], nc).astype(np.float64 if dt.kind == "f" else np.int64)
        rows = np.stack([raw[k * st : k * st + dt.itemsize * nc] for k in range(a["count"])])
        return rows.copy().view(dt).reshape(a["count"], nc).astype(np.float64 if dt.kind == "f" else np.int64)

    return g, acc


def split_lumps(P, T):
    """Weld identical 3D positions and return connected triangle components."""
    key = {}
    same = np.array([key.setdefault(tuple(np.round(p, 6)), len(key)) for p in P])
    root = np.arange(len(key))

    def find(a):
        while root[a] != a:
            root[a] = root[root[a]]
            a = root[a]
        return a

    wT = same[T]
    for a, b, c in wT:
        ra, rb, rc = find(a), find(b), find(c)
        root[rb] = ra
        root[rc] = ra
    lab = np.array([find(t[0]) for t in wT])
    return same, [np.where(lab == v)[0] for v in np.unique(lab)]


def check_one(path, max_mb=10.0, rough_max_tris=200000, rough_max_draws=100):
    g, acc = load_glb(path)
    size_bytes = os.path.getsize(path)
    size_mb = size_bytes / (1024 * 1024)
    is_rough = ".rough." in os.path.basename(path)

    total_tris = 0
    draw_calls = 0
    total_lumps = 0
    inward_lumps = 0
    boundary_edges_total = 0

    for m in g.get("meshes", []):
        mname = m.get("name", "?")
        for pr in m["primitives"]:
            draw_calls += 1
            P = acc(pr["attributes"]["POSITION"])
            T = acc(pr["indices"]).reshape(-1, 3)
            total_tris += len(T)
            same, comps = split_lumps(P, T)
            for idxs in comps:
                total_lumps += 1
                subT = T[idxs]
                # Signed volume: 1/6 sum(v0 . (v1 x v2))
                v0, v1, v2 = P[subT[:, 0]], P[subT[:, 1]], P[subT[:, 2]]
                vol = float(np.sum(np.einsum("ij,ij->i", v0, np.cross(v1, v2))) / 6.0)
                if vol <= 0:
                    inward_lumps += 1
                    print(f"  FAIL inward lump in {mname}: signed_vol={vol:.6e} ({len(subT)} tris)")
                # Watertight check on welded vertex indices
                ec = Counter()
                for a, b, c in same[subT]:
                    for u, v in ((a, b), (b, c), (c, a)):
                        if u != v:
                            ec[(u, v) if u < v else (v, u)] += 1
                open_e = sum(1 for cnt in ec.values() if cnt == 1)
                if open_e > 0:
                    boundary_edges_total += open_e
                    print(f"  FAIL open boundary in {mname}: {open_e} boundary edges")

    node_names = {n.get("name") for n in g.get("nodes", [])}
    mesh_names = {m.get("name") for m in g.get("meshes", [])}
    has_head_mount = "vince_head_mount" in node_names
    has_standin_head = "vince_standin_head" in mesh_names

    anims = g.get("animations", [])
    bad_anim = 0
    names_list = [n.get("name") for n in g.get("nodes", [])]
    for a in anims:
        for s in a["samplers"]:
            if s.get("interpolation") != "STEP":
                bad_anim += 1
        for c in a["channels"]:
            if names_list[c["target"]["node"]] in ("neck", "head"):
                bad_anim += 1

    ok = (
        size_mb <= max_mb
        and (not is_rough or (total_tris <= rough_max_tris and draw_calls <= rough_max_draws))
        and inward_lumps == 0
        and boundary_edges_total == 0
        and has_head_mount
        and has_standin_head
        and bad_anim == 0
    )
    status = "PASS" if ok else "FAIL"
    print(
        f"{path}: {status} | {size_mb:.3f} MB | {total_tris} tris | {draw_calls} draws | "
        f"{total_lumps} lumps (inward={inward_lumps}, open_edges={boundary_edges_total}) | "
        f"anims={len(anims)} (bad={bad_anim}) | headMount={has_head_mount} | standinHead={has_standin_head}"
    )
    return ok


def main():
    if len(sys.argv) < 2:
        print("Usage: check_body_winding.py <glb> [glb ...]")
        sys.exit(2)
    all_ok = True
    for p in sys.argv[1:]:
        if not check_one(p):
            all_ok = False
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
