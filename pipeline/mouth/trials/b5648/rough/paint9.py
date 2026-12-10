#!/usr/bin/env python3
"""paint9.py (BARS_r98.md beside this file, pushed before this tool): VT98r's ONE build: copies the base rough file's bytes and writes the red, green and blue
bytes of COLOR_0 on the recipe's rows; nothing else. Prints the read first (parts, rows, triangles), then (R2) by bytes.  python3 paint9.py <recipe json>"""
import sys, os, json, struct, hashlib, numpy as np
rc = json.load(open(sys.argv[1])); src = rc["base"].split()[1]; out = rc["out"]; rows = rc["rows"]; col = rc["colourOf255"]
b = open(src, "rb").read(); sha = hashlib.sha256(b).hexdigest(); assert sha.startswith(rc["baseSha256"]), f"the base reads {sha[:8]}, not {rc['baseSha256']}"
n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o0 = 20 + n + 8; bn = b[o0:]
mi = [i for i, x in enumerate(j["meshes"]) if x.get("name") == "head"][0]; pr = j["meshes"][mi]["primitives"][0]; node = [x for x in j["nodes"] if x.get("mesh") == mi][0]; num = node["extras"]["partNumbers"]; name = {v: k for k, v in num.items()}
def acc(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; dt = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]; nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    assert not v.get("byteStride"); off = v.get("byteOffset", 0) + a.get("byteOffset", 0); return np.frombuffer(bn, dt, count=a["count"] * nc, offset=off).reshape(-1, nc), a, off
C, ca, coff = acc(pr["attributes"]["COLOR_0"]); assert ca["componentType"] == 5121 and ca["type"] == "VEC4" and ca.get("normalized"), ca
part = acc(pr["attributes"]["_PART"])[0].ravel().astype(int); T = acc(pr["indices"])[0].reshape(-1, 3)
print(f"paint9.py: the base {src}: sha256 {sha}, {len(b)} B; COLOR_0: 8-bit, 4 a row, {len(C)} rows, at byte {o0 + coff} of the file")
print("the 9 rows' part by the file's part numbers: " + ", ".join(f"{i} {name[part[i]]}" for i in rows))
hold = np.isin(T, rows).any(1); allr = np.isin(T, rows).all(1); print(f"triangles that hold one of the 9 rows: {int(hold.sum())}: {np.where(hold)[0].tolist()}; of which all three rows are of the 9: {int(allr.sum())}: {np.where(allr)[0].tolist()}; the parts of the first row of each: {sorted(set(name[part[T[t, 0]]] for t in np.where(hold)[0]))}")
other = np.setdiff1d(np.unique(T[hold]), rows); print(f"other rows of those triangles (NOT painted; the sides shade from the painted rows to these): {len(other)}: " + "; ".join(f"{i} {name[part[i]]} {C[i, :3].tolist()}" for i in other))
for side, r in rc["takenFromRows"].items(): print(f"taken from, {side}: row {r}, {name[part[r]]}, stored {C[r].tolist()}"); assert C[r, :3].tolist() == col and name[part[r]] == rc["takenFromPart"]
print("stored before: " + "; ".join(f"{i} {C[i].tolist()}" for i in rows))
nb = bytearray(b)
for i in rows:
    p = o0 + coff + 4 * i; nb[p:p + 3] = bytes(col)
os.makedirs(os.path.dirname(out), exist_ok=True); assert not os.path.exists(out), "the out file is there already: one build"
open(out, "wb").write(nb); a = np.frombuffer(b, "u1"); c = np.frombuffer(open(out, "rb").read(), "u1"); d = np.where(a != c)[0] if len(a) == len(c) else None
allowed = set(o0 + coff + 4 * i + k for i in rows for k in range(3))
print(f"the out file {out}: sha256 {hashlib.sha256(bytes(nb)).hexdigest()}, {len(nb)} B")
ok = d is not None and all(int(x) in allowed for x in d)
print(f"(R2) the same length: {'yes' if d is not None else 'NO'}; bytes that differ {len(d) if d is not None else 'n/a'} (27 at most); of them outside the red, green and blue bytes of the 9 rows: {sum(int(x) not in allowed for x in d) if d is not None else 'n/a'}; the fourth byte of the 9 rows after: {sorted(set(int(c[o0 + coff + 4 * i + 3]) for i in rows))}: {'MET' if ok else 'NOT MET'}")
sys.exit(0 if ok else 8)
