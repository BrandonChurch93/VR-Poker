#!/usr/bin/env python3
"""A head file with the points of the parts named painted one colour (COLOR_0), for saying what a thing in a game
still is made of, and for finding the mouth in a still (the mouth's piece painted, parts 1 to 5).
The file is a tool of the proof: written outside the tree and never shipped.

  paint_parts.py --glb public/assets/men/donnie-head.rough.glb --out /tmp/x.glb --parts 1,2,3,4,5 [--colour 1,0,1]
"""
import json, struct, argparse
import numpy as np


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--glb", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--parts", required=True); ap.add_argument("--colour", default="0,1,0"); ap.add_argument("--node", default="head")
    a = ap.parse_args()
    parts = [int(x) for x in a.parts.split(",")]; colour = [float(x) for x in a.colour.split(",")]
    raw = bytearray(open(a.glb, "rb").read())
    jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == a.node][0]
    at = g["meshes"][head["mesh"]]["primitives"][0]["attributes"]

    def view(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]
        off = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
        kind = {5126: ("<f4", 4), 5123: ("<u2", 2), 5121: ("<u1", 1), 5125: ("<u4", 4)}[ac["componentType"]]
        n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]
        assert bv.get("byteStride", kind[1] * n) == kind[1] * n
        return ac, off, kind, n

    ac, off, kind, n = view(at["_PART"])
    part = np.frombuffer(raw, kind[0], ac["count"] * n, off).reshape(-1, n)[:, 0].astype(int)
    ac, off, kind, n = view(at["COLOR_0"])
    col = np.frombuffer(raw, kind[0], ac["count"] * n, off).reshape(-1, n).copy()
    full = {"<u2": 65535, "<u1": 255, "<f4": 1.0}[kind[0]]
    rows = np.isin(part, parts)
    for k in range(3):
        col[rows, k] = colour[k] * full
    raw[off:off + col.nbytes] = col.tobytes()
    open(a.out, "wb").write(raw)
    print(json.dumps({"painted points": int(rows.sum()), "of": int(len(part)), "out": a.out}))


if __name__ == "__main__":
    main()
