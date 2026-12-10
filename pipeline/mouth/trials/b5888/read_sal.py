#!/usr/bin/env python3
"""read_sal.py <file.glb> (B5888 (3), step 1; WORDS_b5888.md pushed before this tool): a read by files alone of how the shape sal_laughUpperLip is laid
in the tip's rough Sal file, and of the two piece rows 6479, 6481 and the head rows they stand on. Writes nothing; builds nothing."""
import sys, json, struct, hashlib, numpy as np
from scipy.spatial import cKDTree
fb = open(sys.argv[1], "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); bin0 = 20 + nj + 8; b = fb[bin0:]
print(f"{sys.argv[1]}: {len(fb):,} B, sha256 {hashlib.sha256(fb).hexdigest()}, git blob {hashlib.sha1(b'blob %d' % len(fb) + bytes(1) + fb).hexdigest()[:8]}; json chunk {nj:,} B (text {len(fb[20:20 + nj].rstrip(b' ')):,} B before its padding); bin chunk {struct.unpack('<I', fb[20 + nj:24 + nj])[0]:,} B at byte {bin0}; glb length field {struct.unpack('<I', fb[8:12])[0]:,}")
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def acc(i):
    a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]
    if "bufferView" in a:
        bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0); assert not bv.get("byteStride") or bv["byteStride"] == np.dtype(ct).itemsize * nc
        raw = np.frombuffer(b, ct, n * nc, o).reshape(n, nc).copy()
    else: raw = np.zeros((n, nc), ct)
    if "sparse" in a:
        s = a["sparse"]; ib = J["bufferViews"][s["indices"]["bufferView"]]; vb = J["bufferViews"][s["values"]["bufferView"]]
        idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], ib.get("byteOffset", 0) + s["indices"].get("byteOffset", 0))
        raw[idx] = np.frombuffer(b, ct, s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
    return raw
hm = max((m for m in J["meshes"] if m.get("extras", {}).get("targetNames")), key=lambda m: J["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
print(f"meshes {len(J['meshes'])}, primitives in all {sum(len(m['primitives']) for m in J['meshes'])}; the head shape '{hm.get('name')}': primitives {len(hm['primitives'])}")
p = hm["primitives"][0]; names = list(hm["extras"]["targetNames"]); P = acc(p["attributes"]["POSITION"]).astype(float) * 1000; first = len(P) - int(hm["extras"]["mouthInside"]["points"])
k = names.index("sal_laughUpperLip"); t = p["targets"][k]; print(f"points {len(P):,}; the piece's rows {first}..{len(P) - 1}; shapes {len(names)}; sal_laughUpperLip is shape {k}; its keys {sorted(t)}")
for key, ai in sorted(t.items()):
    a = J["accessors"][ai]; print(f"   {key}: accessor {ai}: {json.dumps(a)[:600]}")
    if "bufferView" in a: print(f"      its view {a['bufferView']}: {json.dumps(J['bufferViews'][a['bufferView']])}; accessors that read the same view: {[i for i, q in enumerate(J['accessors']) if q.get('bufferView') == a['bufferView']]}")
    if "sparse" in a:
        s = a["sparse"]; idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], J["bufferViews"][s["indices"]["bufferView"]].get("byteOffset", 0) + s["indices"].get("byteOffset", 0))
        print(f"      sparse: {s['count']} rows named ({idx.min()}..{idx.max()}); of them piece rows {int((idx >= first).sum())}; 6479 named: {6479 in idx}, 6481 named: {6481 in idx}; index view {json.dumps(J['bufferViews'][s['indices']['bufferView']])}; value view {json.dumps(J['bufferViews'][s['values']['bufferView']])}")
S = acc(t["POSITION"]).astype(float) * 1000; d, j = cKDTree(P[:first]).query(P[[6479, 6481]], k=3)
nz = np.where(np.linalg.norm(S, axis=1) > 1e-6)[0]; print(f"rows with a place step in the shape: {len(nz)} (head {int((nz < first).sum())}, piece {int((nz >= first).sum())}); greatest {np.linalg.norm(S, axis=1).max():.3f} mm")
for r, dd, jj in zip((6479, 6481), d, j):
    print(f"piece row {r}: rest x {P[r][0]:.3f}, y {P[r][1]:.3f}, z {P[r][2]:.3f} mm; its step {np.round(S[r], 4).tolist()} mm; the three nearest head rows at rest: " + "; ".join(f"row {int(q)} at {x:.4f} mm, step {np.round(S[q], 4).tolist()} ({np.linalg.norm(P[q] + S[q] - P[r] - S[r]):.3f} mm apart at weight 1)" for x, q in zip(dd, jj)))
    print(f"   float32 the same at rest as head row {int(jj[0])}: {bool((acc(p['attributes']['POSITION'])[r] == acc(p['attributes']['POSITION'])[jj[0]]).all())}")
    for key in sorted(t):
        if key != "POSITION": X = acc(t[key]); print(f"   {key} step: piece row {r} {np.round(X[r].astype(float), 4).tolist()}, head row {int(jj[0])} {np.round(X[jj[0]].astype(float), 4).tolist()}")
    apart = [(names[i], float(np.linalg.norm(acc(q['POSITION'])[r].astype(float) - acc(q['POSITION'])[jj[0]].astype(float)) * 1000)) for i, q in enumerate(p["targets"])]
    print(f"   apart from head row {int(jj[0])} at weight 1, shapes over 0.001 mm: {[(n, round(x, 3)) for n, x in apart if x > 1e-3]}")
pp = np.where(np.arange(len(P)) >= first)[0]; dd, jj = cKDTree(P[:first]).query(P[pp]); on = dd < 1e-3; gap = np.linalg.norm(S[pp[on]] - S[jj[on]], axis=1)
print(f"all piece rows standing on a head row at rest (under 0.001 mm): {int(on.sum())}; of them apart at weight 1 of the shape by over 0.001 mm: {int((gap > 1e-3).sum())} (piece rows {pp[on][gap > 1e-3].tolist()})")
print("read_sal.py: a read alone; nothing built or changed")
