"""Take out of a hair piece the points no triangle uses (B1096 (1)), and say every point's new number.

    python3 tripo_hair_compact.py --in <folder of pieces> --out <folder> --name donnie --tier rough

After tripo_hair_rewind.py --cutRimBehind the points of the rim left out stay in the file unused. Here they are taken out: the points
kept stay in their order, so a point's new number is its old one less the unused points before it. Positions, normals, tangents and uv
of the kept points are not touched; the triangles are the same triangles under the new numbers. Writes <name>_hair.<tier>.npz (same keys),
.glb (the same views, the point views shorter, POSITION's min and max taken again) and .compact.json (the old number of each kept point
where it changed, the first number that changed, sha256 before and after). Needs numpy only.
"""
import sys, os, json, struct, hashlib
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tripo_hair_rewind import glb_parts, sha

if __name__ == "__main__":
    a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); stem = "/%s_hair.%s" % (arg["--name"], arg["--tier"]); src = arg["--in"] + stem; dst = arg["--out"] + stem
    z = dict(np.load(src + ".npz")); tri = z["tri"].reshape(-1, 3); n = len(z["co"]); used = np.zeros(n, bool); used[tri.ravel()] = True; keep = np.flatnonzero(used)
    new_of = np.full(n, -1, np.int64); new_of[keep] = np.arange(len(keep)); new = new_of[tri]
    b = open(src + ".glb", "rb").read(); j, bin0, _ = glb_parts(b); pr = j["meshes"][0]["primitives"][0]; ia = j["accessors"][pr["indices"]]; dt = {5123: "<u2", 5125: "<u4"}[ia["componentType"]]
    width = {"VEC2": 2, "VEC3": 3, "VEC4": 4}; swap = {ia["bufferView"]: new.astype(dt).tobytes()}; had = {}
    for name, i in pr["attributes"].items():
        ac = j["accessors"][i]; v = j["bufferViews"][ac["bufferView"]]; assert ac["componentType"] == 5126 and ac["count"] == n and "byteStride" not in v, name
        arr = np.frombuffer(b[bin0 + v.get("byteOffset", 0):][:n * 4 * width[ac["type"]]], "<f4").reshape(n, -1); had[name] = arr; k = arr[keep]; swap[ac["bufferView"]] = k.tobytes(); ac["count"] = int(len(keep))
        if name == "POSITION": ac["min"] = [float(x) for x in k.min(0)]; ac["max"] = [float(x) for x in k.max(0)]
    chunks, off = [], 0
    for k, v in enumerate(j["bufferViews"]):
        d = swap[k] if k in swap else b[bin0 + v.get("byteOffset", 0):][:v["byteLength"]]
        v["byteOffset"] = off; v["byteLength"] = len(d); d += b"\0" * (-len(d) % 4); chunks.append(d); off += len(d)
    bin_ = b"".join(chunks); j["buffers"][0]["byteLength"] = len(bin_); js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
    out = struct.pack("<4sII", b"glTF", 2, 20 + len(js) + 8 + len(bin_)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(bin_), b"BIN\0") + bin_
    z2 = dict(z)
    for k in z:
        if getattr(z[k], "shape", ()) and z[k].shape[0] == n and k != "tri": z2[k] = z[k][keep]
    z2["tri"] = new.astype(z["tri"].dtype)
    before = dict(glb=sha(src + ".glb"), npz=sha(src + ".npz")); open(dst + ".glb", "wb").write(out); np.savez(dst + ".npz", **z2)
    # read back
    zb = np.load(dst + ".npz"); bb = open(dst + ".glb", "rb").read(); jb, bo, _ = glb_parts(bb); pb = jb["meshes"][0]["primitives"][0]
    def view(i, w, d="<f4"): ac = jb["accessors"][i]; v = jb["bufferViews"][ac["bufferView"]]; return np.frombuffer(bb[bo + v["byteOffset"]:][:v["byteLength"]], d).reshape(-1, w)
    gt = view(pb["indices"], 3, dt); moved = keep != np.arange(len(keep)); r = int(z["trianglesBeforeTheRim"])
    rec = dict(piece=stem[1:], pointsBefore=int(n), pointsTakenOut=int(n - len(keep)), points=int(len(keep)), triangles=int(len(new)), trianglesBeforeTheRim=r,
               firstPointWhoseNumberChanges=int(np.flatnonzero(moved)[0]) if moved.any() else None, pointsWhoseNumberChanges=int(moved.sum()),
               highestPointOfTheBody=int(tri[:r].max()), bodysPointsKeepTheirNumbers=bool(np.array_equal(new[:r], tri[:r])),
               oldNumberOfEachPointFromTheFirstThatChanges=[int(v) for v in keep[np.flatnonzero(moved)[0]:]] if moved.any() else [],
               readBack=dict(glbTrianglesAreTheNpz=bool(np.array_equal(gt, zb["tri"].reshape(-1, 3))), noPointUnused=bool(len(np.unique(gt)) == len(keep) and int(gt.max()) == len(keep) - 1),
                             trianglesHoldTheSamePlaces=bool(np.array_equal(z["co"][tri], zb["co"][zb["tri"].reshape(-1, 3)]) and np.array_equal(z["no"][tri], zb["no"][zb["tri"].reshape(-1, 3)]) and np.array_equal(z["uv"][tri], zb["uv"][zb["tri"].reshape(-1, 3)])),
                             glbPointsAreTheNpz=bool(np.array_equal(view(pb["attributes"]["POSITION"], 3), zb["co"]) and np.array_equal(view(pb["attributes"]["NORMAL"], 3), zb["no"]) and np.array_equal(view(pb["attributes"]["TEXCOORD_0"], 2), zb["uv"])
                                                     and ("TANGENT" not in pb["attributes"] or np.array_equal(view(pb["attributes"]["TANGENT"], 4), zb["ta"]))),
                             glbPointsAreTheKeptOnesOfBefore=bool(all(np.array_equal(view(pb["attributes"][k], had[k].shape[1]), had[k][keep]) for k in had)),
                             fileLengthsAgree=bool(struct.unpack("<I", bb[8:12])[0] == len(bb) and jb["buffers"][0]["byteLength"] == len(bin_))),
               sha256=dict(before=before, after=dict(glb=sha(dst + ".glb"), npz=sha(dst + ".npz"))))
    json.dump(rec, open(dst + ".compact.json", "w"), indent=1); print(json.dumps({k: v for k, v in rec.items() if k != "oldNumberOfEachPointFromTheFirstThatChanges"}))
