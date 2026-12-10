#!/usr/bin/env python3
"""eye_points.py <tip.glb> <carried.glb> (B5895 (5), a read by files after read 2 stopped): do the two rough heads differ in anything but the
colour picture near the 5 texels? Compares the head mesh's indices, every attribute and every shape's steps row by row, and says how near to the
16 points of eye_files.out the nearest differing row stands at rest. Writes nothing; draws nothing."""
import sys, json, struct, numpy as np
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def load(path):
    fb = open(path, "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]
    def acc(i):
        a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]
        if "bufferView" in a:
            bv = J["bufferViews"][a["bufferView"]]; isz = np.dtype(ct).itemsize * nc; st = bv.get("byteStride") or isz; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
            raw = np.frombuffer(b, ct, n * nc, o).reshape(n, nc).copy() if st == isz else np.stack([np.frombuffer(b, ct, nc, o + q * st) for q in range(n)])
        else: raw = np.zeros((n, nc), ct)
        if "sparse" in a:
            s = a["sparse"]; ib = J["bufferViews"][s["indices"]["bufferView"]]; vb = J["bufferViews"][s["values"]["bufferView"]]
            idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], ib.get("byteOffset", 0) + s["indices"].get("byteOffset", 0)); raw[idx] = np.frombuffer(b, ct, s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
        return raw.astype(float) * (1.0 if not a.get("normalized") else 1.0)
    m = [m for m in J["meshes"] if m.get("name") == "head.001"][0]; p = m["primitives"][0]
    return {"att": {k: acc(v) for k, v in p["attributes"].items()}, "idx": acc(p["indices"]).ravel(), "names": list(m["extras"]["targetNames"]), "T": [{k: acc(v) for k, v in t.items()} for t in p["targets"]], "mat": J["materials"][p["material"]], "nodes": [n for n in J["nodes"] if n.get("mesh") is not None and J["meshes"][n["mesh"]].get("name") == "head.001"]}
A, B = load(sys.argv[1]), load(sys.argv[2]); P = A["att"]["POSITION"] * 1000
print(f"head.001: indices the same: {np.array_equal(A['idx'], B['idx'])}; material the same but for names of pictures: {json.dumps(A['mat'], sort_keys=True) == json.dumps(B['mat'], sort_keys=True)}; node the same: {json.dumps(A['nodes'], sort_keys=True) == json.dumps(B['nodes'], sort_keys=True)}")
bad = np.zeros(len(P), bool)
for k in sorted(A["att"]):
    d = np.abs(A["att"][k] - B["att"][k]).max(1) > 0; bad |= d; print(f"   attribute {k}: rows that differ {int(d.sum())}" + (f", greatest {np.abs(A['att'][k] - B['att'][k]).max():.6g}" if d.any() else ""))
print(f"shapes: tip {len(A['names'])}, carried {len(B['names'])}; the same names in the same order: {A['names'] == B['names']}")
for i, s in enumerate(A["names"]):
    if s not in B["names"]: print(f"   shape {s}: not in the carried"); continue
    j = B["names"].index(s)
    for k in sorted(A["T"][i]):
        if k not in B["T"][j]: print(f"   shape {s} {k}: not in the carried"); continue
        d = np.abs(A["T"][i][k] - B["T"][j][k]).max(1) > 0
        if d.any(): bad |= d; r = np.nonzero(d)[0]; print(f"   shape {s} {k}: rows that differ {len(r)}, rows {r.min()}..{r.max()}, greatest {np.abs(A['T'][i][k] - B['T'][j][k]).max() * (1000 if k == 'POSITION' else 1):.4f}{' mm' if k == 'POSITION' else ''}")
c = np.array([(31.2 + 44.4) / 2, (3.0 + 8.5) / 2, (32.0 + 35.0) / 2]); r = np.nonzero(bad)[0]; dist = np.linalg.norm(P[r] - c, axis=1)
print(f"rows of head.001 that differ in any attribute or any shape: {len(r)} of {len(P)}; the nearest of them to the middle of the 16 points' box ({c.round(1).tolist()} mm) stands {dist.min():.1f} mm away at rest (row {int(r[np.argmin(dist)])}, at {P[r[np.argmin(dist)]].round(1).tolist()}); rows that differ within 30 mm: {int((dist < 30).sum())}")
print("eye_points.py: a read alone; nothing built, drawn or changed")
