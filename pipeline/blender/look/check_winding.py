#!/usr/bin/env python3
"""Which way the closed parts of a head file face.

  check_winding.py head.glb [head.glb ...]

For each eyeball: every triangle's face normal, and every stored point normal, must point away from the
eyeball's middle (dot with "place minus middle" above 0). A file where one does not is a FAIL (exit 1):
an eyeball wound toward its middle takes no light from the front.
The same count is printed for the cigar, for each tooth and for the tongue (each closed lump on its own,
against the middle of its own box). Those lines only report; a lump with most of its triangles facing
its middle is named INSIDE OUT. The skin is not a closed lump and is not tested.
"""
import json
import struct
import sys

import numpy as np

DT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def load(path):
    with open(path, "rb") as f:
        f.read(12)
        n, _ = struct.unpack("<II", f.read(8))
        g = json.loads(f.read(n))
        n, _ = struct.unpack("<II", f.read(8))
        blob = f.read(n)

    def acc(i):
        a = g["accessors"][i]
        v = g["bufferViews"][a["bufferView"]]
        dt, nc = np.dtype(DT[a["componentType"]]), NC[a["type"]]
        off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        st = v.get("byteStride", dt.itemsize * nc)
        raw = np.frombuffer(blob, np.uint8, st * (a["count"] - 1) + dt.itemsize * nc, off)
        if st == dt.itemsize * nc:
            return raw.view(dt).reshape(a["count"], nc).astype(np.float64 if dt.kind == "f" else np.int64)
        rows = np.stack([raw[k * st: k * st + dt.itemsize * nc] for k in range(a["count"])])
        return rows.copy().view(dt).reshape(a["count"], nc).astype(np.float64 if dt.kind == "f" else np.int64)
    return g, acc


def facing(P, N, T, mid):
    """(triangles facing out, triangles, point normals facing out, points) against one middle."""
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    tri_out = int(((fn * (P[T].mean(1) - mid)).sum(1) > 0).sum())
    used = np.unique(T)
    nor_out = int(((N[used] * (P[used] - mid)).sum(1) > 0).sum()) if N is not None else 0
    return tri_out, len(T), nor_out, len(used)


def lumps(P, T):
    """the closed lumps of a set of triangles: points at the same place count as one point."""
    key = {}
    same = np.array([key.setdefault(tuple(np.round(p, 6)), len(key)) for p in P])
    root = np.arange(len(key))

    def find(a):
        while root[a] != a:
            root[a] = root[root[a]]
            a = root[a]
        return a
    for t in same[T]:
        a, b, c = find(t[0]), find(t[1]), find(t[2])
        root[b] = a
        root[c] = a
    lab = np.array([find(same[t[0]]) for t in T])
    return [np.where(lab == v)[0] for v in np.unique(lab)]


def main():
    bad = 0
    for path in sys.argv[1:]:
        g, acc = load(path)
        print(path)
        for m in g["meshes"]:
            for pr in m["primitives"]:
                pr["_P"] = acc(pr["attributes"]["POSITION"])
                pr["_N"] = acc(pr["attributes"]["NORMAL"]) if "NORMAL" in pr["attributes"] else None
                pr["_T"] = acc(pr["indices"]).reshape(-1, 3)
            name = m["name"]
            if name.startswith("eyeball") or name == "cigar":
                allp = np.concatenate([pr["_P"] for pr in m["primitives"]])
                mid = (allp.min(0) + allp.max(0)) / 2
                r = np.array([facing(pr["_P"], pr["_N"], pr["_T"], mid) for pr in m["primitives"]]).sum(0)
                if name.startswith("eyeball"):
                    ok = r[0] == r[1] and r[2] == r[3]
                    bad += 0 if ok else 1
                    print(f"  {name}: triangles facing out {r[0]} of {r[1]}; point normals facing out {r[2]} of {r[3]}: {'PASS' if ok else 'FAIL'}")
                else:           # a rod with flat ends: near the ends the middle of the box is not a fair test, so only the share is said
                    print(f"  {name}: triangles facing out {r[0]} of {r[1]}; point normals facing out {r[2]} of {r[3]}" + ("  INSIDE OUT" if r[0] < r[1] / 2 else ""))
            elif name == "head":
                numbers = (g["nodes"][[i for i, n in enumerate(g["nodes"]) if n.get("mesh") is not None and g["meshes"][n["mesh"]] is m][0]].get("extras") or {}).get("partNumbers", {})
                for pr in m["primitives"]:
                    if "_PART" not in pr["attributes"]:
                        continue
                    part = acc(pr["attributes"]["_PART"])[:, 0]
                    for pname in ("teeth_upper", "teeth_lower", "tongue"):
                        if pname not in numbers:
                            continue
                        T = pr["_T"][(part[pr["_T"]] == numbers[pname]).all(1)]
                        if not len(T):
                            continue
                        ls = lumps(pr["_P"], T)
                        tot, wrong = np.zeros(4, dtype=np.int64), 0
                        for ii in ls:
                            used = np.unique(T[ii])
                            mid = (pr["_P"][used].min(0) + pr["_P"][used].max(0)) / 2
                            r = np.array(facing(pr["_P"], pr["_N"], T[ii], mid))
                            tot += r
                            wrong += int(r[0] < r[1] / 2)
                        print(f"  {pname}: {len(ls)} lumps; triangles facing out {tot[0]} of {tot[1]}; point normals facing out {tot[2]} of {tot[3]}" + (f"  INSIDE OUT: {wrong} lumps" if wrong else ""))
    if bad:
        print("FAIL: an eyeball faces its own middle")
        sys.exit(1)
    print("PASS: every triangle and every point normal of each eyeball faces out")


main()
