"""Are two head files the same shape? Every mesh's points at rest, its normals, its triangles and every shape's
offsets are read from both files and the largest difference is printed, in the file's own unit (metres).

    python3 pipeline/heads/donnie/same_shape.py <one.glb> <other.glb>

Used to say "no shape touched" of a commit that changes colour alone.
"""
import json
import struct
import sys

import numpy as np

KIND = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDE = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def load(path):
    b = open(path, "rb").read()
    n = struct.unpack_from("<I", b, 12)[0]
    j = json.loads(b[20:20 + n])
    return j, b[20 + n + 8:]


def view(j, bin_, v_i, off2, kind, w, count):
    v = j["bufferViews"][v_i]
    t = np.dtype(KIND[kind])
    off = v.get("byteOffset", 0) + off2
    step = v.get("byteStride", t.itemsize * w)
    raw = np.frombuffer(bin_, np.uint8, step * (count - 1) + t.itemsize * w, off)
    if step == t.itemsize * w:
        return raw.view(t).reshape(count, w).astype(float)
    return np.stack([raw[k * step:k * step + t.itemsize * w].view(t) for k in range(count)]).astype(float)


def read(j, bin_, i):
    a = j["accessors"][i]
    w = WIDE[a["type"]]
    if "bufferView" in a:
        out = view(j, bin_, a["bufferView"], a.get("byteOffset", 0), a["componentType"], w, a["count"])
    else:
        out = np.zeros((a["count"], w))
    sp = a.get("sparse")                       # shapes are kept as "only the points that move"
    if sp and sp["count"]:
        idx = view(j, bin_, sp["indices"]["bufferView"], sp["indices"].get("byteOffset", 0), sp["indices"]["componentType"], 1, sp["count"])[:, 0].astype(int)
        out = out.copy(); out[idx] = view(j, bin_, sp["values"]["bufferView"], sp["values"].get("byteOffset", 0), a["componentType"], w, sp["count"])
    return out


def main():
    (ja, ba), (jb, bb) = load(sys.argv[1]), load(sys.argv[2])
    out = dict(one=sys.argv[1], other=sys.argv[2], meshes={}, sameShape=True)
    names_a = {m["name"]: m for m in ja["meshes"]}
    names_b = {m["name"]: m for m in jb["meshes"]}
    out["meshNamesTheSame"] = sorted(names_a) == sorted(names_b)
    out["sameShape"] = out["meshNamesTheSame"]
    for name in sorted(set(names_a) & set(names_b)):
        worst = dict(points=0.0, normals=0.0, shapes=0.0, trianglesTheSame=True, shapesCounted=0)
        for pa, pb in zip(names_a[name]["primitives"], names_b[name]["primitives"]):
            A, B = read(ja, ba, pa["attributes"]["POSITION"]), read(jb, bb, pb["attributes"]["POSITION"])
            if A.shape != B.shape:
                worst["points"] = "not the same count: %d and %d" % (len(A), len(B)); out["sameShape"] = False
                continue
            worst["points"] = max(worst["points"], float(np.abs(A - B).max()))
            if "NORMAL" in pa["attributes"] and "NORMAL" in pb["attributes"]:
                worst["normals"] = max(worst["normals"], float(np.abs(read(ja, ba, pa["attributes"]["NORMAL"]) - read(jb, bb, pb["attributes"]["NORMAL"])).max()))
            Ia, Ib = read(ja, ba, pa["indices"]), read(jb, bb, pb["indices"])
            worst["trianglesTheSame"] = worst["trianglesTheSame"] and Ia.shape == Ib.shape and bool((Ia == Ib).all())
            ta, tb = pa.get("targets", []), pb.get("targets", [])
            if len(ta) != len(tb):
                worst["shapes"] = "not the same count: %d and %d" % (len(ta), len(tb)); out["sameShape"] = False
                continue
            for x, y in zip(ta, tb):
                worst["shapes"] = max(worst["shapes"], float(np.abs(read(ja, ba, x["POSITION"]) - read(jb, bb, y["POSITION"])).max()))
                worst["shapesCounted"] += 1
        out["meshes"][name] = worst
        if not worst["trianglesTheSame"] or any(isinstance(worst[k], str) or worst[k] > 0 for k in ("points", "normals", "shapes")):
            out["sameShape"] = False
    out["largestDifferenceMetres"] = max([v[k] for v in out["meshes"].values() for k in ("points", "shapes") if not isinstance(v[k], str)] or [0.0])
    print(json.dumps(out, indent=1))


main()
