#!/usr/bin/env python3
# sets_b6537.py (B6537 (4); WORDS_b6537.md pushed first at 809f943a4): the triangle lists of the trace draw, by sum from the rough FILE alone.
# SHEET: skin triangles sharing a row (by number, or by place within 0.001 mm at rest) with skin triangle 9418 or 8626, themselves among them.
# SEAM: triangles of mixed parts sharing a row (the same rule) with a SHEET triangle. LINING: made by the drawer as b6374 made it.
# The 24 rows of the probe. Writes sets.json beside itself. Reads the file; lays nothing.
import json, struct, sys, hashlib, numpy as np
from scipy.spatial import cKDTree
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; OUT = "/dev/shm/mi/b6537/sets.json"
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc(i, w):
    a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
    out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
    if "sparse" in a: sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0)); out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
    return out
hm = [m for m in j["meshes"] if m.get("name") == "head"][0]; pr = hm["primitives"][0]
R0 = acc(pr["attributes"]["POSITION"], 3).astype(float); part = np.rint(acc(pr["attributes"]["_PART"], 1).ravel()).astype(int); T = acc(pr["indices"], 1).ravel().astype(np.int64).reshape(-1, 3)
tp = np.where((part[T[:, 0]] == part[T[:, 1]]) & (part[T[:, 1]] == part[T[:, 2]]), part[T[:, 0]], -2)
print(f"sets_b6537.py | the rough file {GLB}: sha256 {hashlib.sha256(b).hexdigest()[:16]}; rows {len(R0):,}; triangles {len(T):,}; mixed {int((tp == -2).sum())}; lining {int((tp == 5).sum())}; skin {int((tp == 0).sum())}")
g = np.arange(len(R0))
def find(i):
    while g[i] != i: g[i] = g[g[i]]; i = g[i]
    return i
for i, k in cKDTree(R0).query_pairs(1e-6): g[find(i)] = find(k)
G = np.array([find(i) for i in range(len(R0))]); TG = G[T]
SEED = [9418, 8626]
for s in SEED: print(f"   seed triangle {s}: rows {T[s].tolist()}, parts {part[T[s]].tolist()}, kind {int(tp[s])}")
seedG = set(TG[SEED].ravel().tolist())
sheet = np.where((tp == 0) & np.isin(TG, list(seedG)).any(axis=1))[0]
sheetG = set(TG[sheet].ravel().tolist())
seam = np.where((tp == -2) & np.isin(TG, list(sheetG)).any(axis=1))[0]
by = {s: np.where((tp == 0) & np.isin(TG, list(set(TG[s].tolist()))).any(axis=1))[0] for s in SEED}
print(f"   SHEET: {len(sheet)} skin triangles ({len(by[9418])} about 9418, {len(by[8626])} about 8626, {len(set(by[9418]) & set(by[8626]))} in both): {sheet.tolist()}")
print(f"   SEAM: {len(seam)} triangles of mixed parts sharing a row with a SHEET triangle: {seam.tolist()}")
for t in seam: print(f"      seam {int(t)}: rows {T[t].tolist()}, parts {part[T[t]].tolist()}")
rows = []
for t in SEED + [1535, 3985, 1559]:
    for r in T[t].tolist():
        if r not in rows: rows.append(int(r))
for r in [0, 1062, 2125, 3187, 4250, 5312, 6375, 7438] + list(range(531, 7439, 531)):
    if len(rows) >= 24: break
    if r not in rows: rows.append(int(r))
print(f"   the 24 rows: {rows}; their parts {part[rows].tolist()}")
for t in (1535, 3985, 1559): print(f"   triangle {t}: rows {T[t].tolist()}, parts {part[T[t]].tolist()}, kind {int(tp[t])}")
json.dump({"glbSha256": hashlib.sha256(b).hexdigest(), "rows": len(R0), "triangles": len(T), "seeds": {str(s): T[s].tolist() for s in SEED},
           "sheetTriangles": sheet.tolist(), "sheet": T[sheet].ravel().tolist(), "seamTriangles": seam.tolist(), "seam": T[seam].ravel().tolist(), "probeRows": rows}, open(OUT, "w"))
print(f"   written {OUT}")
