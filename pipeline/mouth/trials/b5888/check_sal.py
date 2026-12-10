#!/usr/bin/env python3
"""check_sal.py <tip.rough.glb> <built.glb> (B5888 (3); BARS_b5888.md): the build read against (R1)..(R4) by files, through the accessors. Writes nothing."""
import sys, json, struct, hashlib, numpy as np
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16, "MAT3": 9, "MAT2": 4}
def load(path):
    fb = open(path, "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]; assert struct.unpack("<I", fb[8:12])[0] == len(fb) and struct.unpack("<I", fb[20 + nj:24 + nj])[0] == len(b)
    def acc(i):
        a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]
        if "bufferView" in a:
            bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride"); isz = np.dtype(ct).itemsize
            raw = np.ndarray((n, nc), ct, b, o, (st, isz)).copy() if st and st != isz * nc else np.frombuffer(b, ct, n * nc, o).reshape(n, nc).copy()
        else: raw = np.zeros((n, nc), ct)
        if "sparse" in a:
            s = a["sparse"]; ib = J["bufferViews"][s["indices"]["bufferView"]]; vb = J["bufferViews"][s["values"]["bufferView"]]
            idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], ib.get("byteOffset", 0) + s["indices"].get("byteOffset", 0)); assert (np.diff(idx.astype(int)) > 0).all() and idx.max() < n
            raw[idx] = np.frombuffer(b, ct, s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
        return raw
    img = [hashlib.sha256(b[J["bufferViews"][i["bufferView"]].get("byteOffset", 0):][:J["bufferViews"][i["bufferView"]]["byteLength"]]).hexdigest() for i in J.get("images", []) if "bufferView" in i]
    return {"fb": fb, "J": J, "acc": acc, "img": img}
T, B = load(sys.argv[1]), load(sys.argv[2]); JT, JB = T["J"], B["J"]; red = []
print(f"the tip's: {len(T['fb']):,} B, sha256 {hashlib.sha256(T['fb']).hexdigest()[:16]}; the build: {len(B['fb']):,} B, sha256 {hashlib.sha256(B['fb']).hexdigest()}")
hm = next(m for m in JB["meshes"] if m.get("name") == "head.001"); p = hm["primitives"][0]; names = hm["extras"]["targetNames"]; k = names.index("sal_laughUpperLip"); A = p["targets"][k]["POSITION"]
P = B["acc"](p["attributes"]["POSITION"]).astype(float) * 1000; S = B["acc"](A).astype(float) * 1000; St = T["acc"](A).astype(float) * 1000
g = {r: (float(np.linalg.norm(P[r] + S[r] - P[h] - S[h])), float(np.linalg.norm(P[r] + St[r] - P[h] - St[h]))) for r, h in ((6479, 3378), (6481, 3401))}
ok = all(v[0] == 0.0 for v in g.values()); red += [] if ok else ["(R1)"]
print(f"(R1) {'MET' if ok else 'NOT MET'}: at weight 1 of sal_laughUpperLip: row 6479 stands {g[6479][0]:.3f} mm from head row 3378 (the tip {g[6479][1]:.3f}); row 6481 stands {g[6481][0]:.3f} mm from head row 3401 (the tip {g[6481][1]:.3f}); exactly 0: {ok}")
n = len(JT["accessors"]); same_n = n == len(JB["accessors"]); diff = {}
for i in range(n if same_n else 0):
    x, y = T["acc"](i), B["acc"](i)
    if x.shape != y.shape or x.dtype != y.dtype: diff[i] = "another form"; continue
    r = np.where((x.view("u1").reshape(len(x), -1) != y.view("u1").reshape(len(y), -1)).any(1))[0]
    if len(r): diff[i] = r.tolist()
rest = [q["attributes"]["POSITION"] for m in JB["meshes"] for q in m["primitives"]]; shapes = sum(len(q.get("targets", [])) for m in JB["meshes"] for q in m["primitives"])
ok = same_n and diff == {A: [6479, 6481]}; red += [] if ok else ["(R2)"]
print(f"(R2) {'MET' if ok else 'NOT MET'}: accessors {n} in the tip's, {len(JB['accessors'])} in the build; read through, bit for bit: accessors that differ {sorted(diff)} (rows {diff}); at rest (accessors {rest}) rows that differ {sum(len(diff.get(i, [])) for i in rest)}; shapes' lists in the file {shapes}, of them differing {sum(1 for m in JB['meshes'] for q in m['primitives'] for t in q.get('targets', []) for v in t.values() if v in diff)}; sal_laughUpperLip is accessor {A}")
ok = len(B["fb"]) <= 3397200; red += [] if ok else ["(R3)"]; print(f"(R3) {'MET' if ok else 'NOT MET'}: the build is {len(B['fb']):,} B against at most 3,397,200 B ({len(B['fb']) - len(T['fb']):+d} B against the tip's)")
cnt = lambda J: {k: len(J.get(k, [])) for k in ("meshes", "materials", "nodes", "textures", "images", "skins", "animations", "accessors", "bufferViews")} | {"primitives": sum(len(m["primitives"]) for m in J["meshes"])}
def walk(x, y, path=""):
    if type(x) != type(y): return [path]
    if isinstance(x, dict): return [f"{path}.{k}" for k in set(x) ^ set(y)] + [d for k in sorted(set(x) & set(y)) for d in walk(x[k], y[k], f"{path}.{k}")]
    if isinstance(x, list): return [f"{path}[len]"] if len(x) != len(y) else [d for i, (u, v) in enumerate(zip(x, y)) for d in walk(u, v, f"{path}[{i}]")]
    return [] if x == y else [f"{path}: {x} -> {y}"]
jd = walk(JT, JB); ok = cnt(JT) == cnt(JB) and T["img"] == B["img"] and all(d.startswith(".bufferViews[17") or d.startswith(f".accessors[{A}].sparse.count") for d in jd); red += [] if ok else ["(R4)"]
print(f"(R4) {'MET' if ok else 'NOT MET'}: counts the tip's {cnt(JT)}; the build's the same: {cnt(JT) == cnt(JB)}; images {len(B['img'])}, bytes the same: {T['img'] == B['img']}; json fields that differ ({len(jd)}): {jd}")
print(f"check_sal.py: red {red if red else 'none'} of (R1)..(R4); a read alone")
