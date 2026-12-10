#!/usr/bin/env python3
"""paint100.py (BARS_f100.md beside this file, pushed before this tool): VT100f's ONE build. A copy of the base film file (VT99f) with the red, green, blue bytes
of COLOR_0 on the recipe's rows set to the recipe's colour. Prints the rows before and after, then (L3) by bytes.   python3 paint100.py <recipe json>"""
import sys, os, json, struct, hashlib, numpy as np
rc = json.load(open(sys.argv[1])); src = rc["base"].split()[1]; out = rc["out"]; rows = rc["rows"]; col = [int(x) for x in rc["colour"]]
b = open(src, "rb").read(); sha = hashlib.sha256(b).hexdigest(); assert sha == rc["baseSha256"], f"the base reads {sha[:8]}"
n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o0 = 20 + n + 8; bn = b[o0:]; pr = [x for x in j["meshes"] if x.get("name") == "head"][0]["primitives"][0]
a = j["accessors"][pr["attributes"]["COLOR_0"]]; v = j["bufferViews"][a["bufferView"]]; assert a["componentType"] == 5121 and a["type"] == "VEC4" and a.get("normalized") and not v.get("byteStride"), a
coff = v.get("byteOffset", 0) + a.get("byteOffset", 0); C = np.frombuffer(bn, "u1", count=a["count"] * 4, offset=coff).reshape(-1, 4)
ia = j["accessors"][pr["indices"]]; iv = j["bufferViews"][ia["bufferView"]]; T = np.frombuffer(bn, {5123: "<u2", 5125: "<u4"}[ia["componentType"]], count=ia["count"], offset=iv.get("byteOffset", 0) + ia.get("byteOffset", 0)).reshape(-1, 3)
print(f"paint100.py: the base {src}: sha256 {sha}, {len(b)} B; COLOR_0 8-bit, 4 a row, at byte {o0 + coff}; {len(C)} rows")
assert [C[i, :3].tolist() for i in rows] == rc["storedBefore"], "the rows' stored colours are not those the read printed"
nb = bytearray(b); allowed = set(); print("the rows' stored colour before -> after: ", end="")
for i in rows:
    p = o0 + coff + 4 * i; nb[p:p + 3] = bytes(col); allowed |= {p, p + 1, p + 2}; print(f"{i} {C[i, :3].tolist()} -> {col} (held by {int((T == i).any(1).sum())} triangles)", end="; ")
os.makedirs(os.path.dirname(out), exist_ok=True); assert not os.path.exists(out), "the out file is there already: one build"
open(out, "wb").write(nb); x = np.frombuffer(b, "u1"); c = np.frombuffer(open(out, "rb").read(), "u1"); d = np.where(x != c)[0] if len(x) == len(c) else None
ok = d is not None and len(d) <= 3 * len(rows) and all(int(q) in allowed for q in d)
print(f"\nthe out file {out}: sha256 {hashlib.sha256(bytes(nb)).hexdigest()}, {len(nb)} B")
print(f"(L3) the same length: {'yes' if d is not None else 'NO'}; bytes that differ {len(d) if d is not None else 'n/a'} ({3 * len(rows)} at most), all colour bytes of the {len(rows)} rows: {'yes' if ok else 'NO'}; outside the bytes named {sum(int(q) not in allowed for q in d) if d is not None else 'n/a'}: {'MET' if ok else 'NOT MET'}")
sys.exit(0 if ok else 8)
