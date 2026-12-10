#!/usr/bin/env python3
"""move104.py (b5815/BARS_t104.md): VT104f's ONE build. A copy of the base film file with the 12 bytes of ONE shape's step for ONE row written anew
(the recipe's stepNew, three 32-bit floats). Nothing else is written. It finds the bytes again from the file's own JSON and stops if they are not
the recipe's, if the row is not a lining row, or if the new step leaves the accessor's least..greatest. Prints (B6) by bytes.   python3 move104.py <recipe json>"""
import sys, os, json, struct, hashlib, numpy as np
rc = json.load(open(sys.argv[1])); src = rc["base"].split()[1]; out = rc["out"]; row = rc["row"]
b = open(src, "rb").read(); sha = hashlib.sha256(b).hexdigest(); assert sha == rc["baseSha256"], f"the base reads {sha[:8]}"
n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o0 = 20 + n + 8; node = [x for x in j["nodes"] if x.get("name") == "head"][0]; m = j["meshes"][node["mesh"]]; pr = m["primitives"][0]
i = m["extras"]["targetNames"].index(rc["shape"]); assert i == rc["shapeIndex"]; a = j["accessors"][pr["targets"][i]["POSITION"]]; sp = a["sparse"]; assert a["componentType"] == 5126 and a["type"] == "VEC3"
bi = j["bufferViews"][sp["indices"]["bufferView"]]; idx = np.frombuffer(b, {5121: "u1", 5123: "<u2", 5125: "<u4"}[sp["indices"]["componentType"]], sp["count"], o0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)); k = np.where(idx == row)[0]; assert len(k) == 1 and int(k[0]) == rc["entry"], k
bv = j["bufferViews"][sp["values"]["bufferView"]]; assert not bv.get("byteStride"); p = o0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0) + 12 * int(k[0]); assert p == rc["byte"], p
pa = j["accessors"][pr["attributes"]["_PART"]]; pv = j["bufferViews"][pa["bufferView"]]; part = np.frombuffer(b, {5121: "u1", 5123: "<u2", 5126: "<f4"}[pa["componentType"]], pa["count"], o0 + pv.get("byteOffset", 0) + pa.get("byteOffset", 0)); num = node["extras"]["partNumbers"]
assert int(part[row]) == num["mouth_interior"], "the row is not a lining row"
was = np.frombuffer(b, "<f4", 3, p); new = np.array(rc["stepNew"], "<f4"); assert np.array_equal(was, np.array(rc["stepWas"], "<f4")), "the step in the file is not the recipe's"
print(f"move104.py: the base {src}: sha256 {sha}, {len(b)} B; shape {rc['shape']} (number {i}), a thin list of {sp['count']} rows; row {row} (part mouth_interior) is its entry {int(k[0])}; its 12 bytes at byte {p}")
print(f"   the step: [" + ", ".join(f"{c * 1000:+.4f}" for c in was) + "] -> [" + ", ".join(f"{c * 1000:+.4f}" for c in new) + f"] mm; the change {np.linalg.norm(new.astype(float) - was.astype(float)) * 1000:.4f} mm; at the laugh (weight {rc['weightAtTheLaugh']:g}) the row moves {np.linalg.norm(new.astype(float) - was.astype(float)) * 1000 * rc['weightAtTheLaugh']:.4f} mm")
if "min" in a and ((new < np.array(a["min"]) - 1e-9).any() or (new > np.array(a["max"]) + 1e-9).any()): print("STOPPED before writing: the new step would leave the accessor's least..greatest"); sys.exit(8)
os.makedirs(os.path.dirname(out), exist_ok=True); assert not os.path.exists(out), "the out file is there already: one build"
nb = bytearray(b); nb[p:p + 12] = new.tobytes(); open(out, "wb").write(nb); x = np.frombuffer(b, "u1"); c = np.frombuffer(open(out, "rb").read(), "u1"); d = np.where(x != c)[0] if len(x) == len(c) else None
ok = d is not None and 0 < len(d) <= 12 and all(p <= int(q) < p + 12 for q in d); again = hashlib.sha256(open(src, "rb").read()).hexdigest()
print(f"the out file {out}: sha256 {hashlib.sha256(bytes(nb)).hexdigest()}, {len(nb)} B")
print(f"(B6) the same length: {'yes' if d is not None else 'NO'}; bytes that differ {len(d) if d is not None else 'n/a'} (12 at the most), all in the one shape's step for row {row}: {'yes' if ok else 'NO'}; the JSON part ({n} B) and every other byte the same; VT102f reads {again[:8]} after: {'MET' if ok and again == sha else 'NOT MET'}")
sys.exit(0 if ok and again == sha else 8)
