#!/usr/bin/env python3
"""rows9874.py: an answer to a question of Vince's head's builder (his mail of 3:07 AM MT, Dec 10): the places at rest of the three rows of triangle
9874 in the carried rough ad91a0d7. Reads ONE file in shared memory (a copy of the carried rough; its sha256 is checked first); writes nothing; no draw.
Prints: the mesh's name, the primitive's counts, the accessor's kind, triangle 9874's three rows, each row's POSITION as stored (and through the
node's own scale and move if it has one), _PART or any other custom attribute's value on those rows if the file holds one, and the triangle's middle."""
import json, struct, hashlib, numpy as np
F = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"
b = open(F, "rb").read(); h = hashlib.sha256(b).hexdigest(); print("file", len(b), "B, sha256", h)
assert h == "ad91a0d7e99d875f7379938c4981c598e092433d44a2c48cfe1772d5a2ce6e7e"
jl = struct.unpack_from("<I", b, 12)[0]; J = json.loads(b[20:20 + jl]); bin0 = 20 + jl + 8
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def acc(i):
    a = J["accessors"][i]; v = J["bufferViews"][a["bufferView"]]; n = NC[a["type"]]; dt = np.dtype(CT[a["componentType"]])
    o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride", 0) or dt.itemsize * n
    out = np.ndarray((a["count"], n), dt, b, o, (st, dt.itemsize)).copy()
    return out, a
for mi, m in enumerate(J["meshes"]):
    if m.get("name") != "head": continue
    print("mesh", mi, repr(m["name"]), "primitives", len(m["primitives"]))
    p = m["primitives"][0]; P, pa = acc(p["attributes"]["POSITION"]); I, ia = acc(p["indices"]); I = I.reshape(-1, 3)
    print("rows", len(P), "triangles", len(I), "POSITION kind", pa["componentType"], "normalized", pa.get("normalized", False), "attributes", sorted(p["attributes"]))
    nd = [n for n in J["nodes"] if n.get("mesh") == mi]
    for n in nd: print("node", repr(n.get("name")), "translation", n.get("translation"), "rotation", n.get("rotation"), "scale", n.get("scale"), "matrix", n.get("matrix"))
    t = I[9874]; print("triangle 9874 rows", t.tolist())
    for r in t:
        line = "row %d POSITION as stored x %+.6f y %+.6f z %+.6f" % (r, *P[r].astype(float))
        for k in sorted(p["attributes"]):
            if k.startswith("_"): line += "  %s %s" % (k, acc(p["attributes"][k])[0][r].tolist())
        print(line)
    print("the triangle's middle as stored x %+.6f y %+.6f z %+.6f" % tuple(P[t].astype(float).mean(0)))
    e = [float(np.linalg.norm(P[t[i]].astype(float) - P[t[(i + 1) % 3]].astype(float))) for i in range(3)]; print("its three sides as stored", ["%.6f" % x for x in e])
    for k in sorted(p["attributes"]):
        if k.startswith("_"):
            A = acc(p["attributes"][k])[0][:, 0]; print(k, "values and row spans:", [(int(v), int(np.where(A == v)[0].min()), int(np.where(A == v)[0].max()), int((A == v).sum())) for v in np.unique(A)])
