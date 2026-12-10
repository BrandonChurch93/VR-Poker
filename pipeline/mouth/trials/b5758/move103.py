#!/usr/bin/env python3
"""move103.py (b5758/BARS_r6.md; B5758): VT103r's ONE build. b5718/move102.py with ONE thing changed: the recipe gives an amount for each row (amountsMm, as
long as rows) for one amount for all. A copy of the base rough file with the POSITION floats of the recipe's rows moved along each
row's own stored NORMAL (made unit length) by that row's amount. Nothing else is written: no normal, colour, shape, weight or JSON byte. Prints the rows
before and after, then (U2) by bytes. Stops before writing if a moved row would leave the accessor's least..greatest.   python3 move103.py <recipe json>"""
import sys, os, json, struct, hashlib, numpy as np
rc = json.load(open(sys.argv[1])); src = rc["base"].split()[1]; out = rc["out"]; rows = rc["rows"]; amts = [float(q) / 1000.0 for q in rc["amountsMm"]]; assert len(amts) == len(rows) and len(set(rows)) == len(rows)
b = open(src, "rb").read(); sha = hashlib.sha256(b).hexdigest(); assert sha == rc["baseSha256"], f"the base reads {sha[:8]}"
n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o0 = 20 + n + 8; bn = b[o0:]; pr = [x for x in j["meshes"] if x.get("name") == "head"][0]["primitives"][0]
def view(name):
    a = j["accessors"][pr["attributes"][name]]; v = j["bufferViews"][a["bufferView"]]; assert a["componentType"] == 5126 and a["type"] == "VEC3" and "sparse" not in a and not v.get("byteStride"), a
    off = v.get("byteOffset", 0) + a.get("byteOffset", 0); return a, off, np.frombuffer(bn, "<f4", count=a["count"] * 3, offset=off).reshape(-1, 3)
pa, poff, P = view("POSITION"); na, noff, N = view("NORMAL"); part = np.frombuffer(bn, {5121: "u1", 5123: "<u2", 5126: "<f4"}[j["accessors"][pr["attributes"]["_PART"]]["componentType"]], count=len(P), offset=j["bufferViews"][j["accessors"][pr["attributes"]["_PART"]]["bufferView"]].get("byteOffset", 0) + j["accessors"][pr["attributes"]["_PART"]].get("byteOffset", 0))
print(f"move103.py: the base {src}: sha256 {sha}, {len(b)} B; POSITION 32-bit floats, 3 a row, at byte {o0 + poff}; {len(P)} rows; the amounts {[q * 1000 for q in amts]} mm; the rows' part numbers {sorted(set(int(part[i]) for i in rows))} (gums 4)")
assert all(int(part[i]) == 4 for i in rows), "a row is not a gums row"
nb = bytearray(b); allowed = set(); lo, hi = np.array(pa["min"]), np.array(pa["max"]); new = {}
for i, amt in zip(rows, amts):
    u = N[i].astype(np.float64); u /= np.linalg.norm(u); q = (P[i].astype(np.float64) + amt * u).astype("<f4"); new[i] = q
    if (q < lo).any() or (q > hi).any(): print(f"STOPPED before writing: row {i} would leave the accessor's least..greatest"); sys.exit(8)
for i in rows:
    p = o0 + poff + 12 * i; nb[p:p + 12] = new[i].tobytes(); allowed |= set(range(p, p + 12)); d = (new[i].astype(np.float64) - P[i].astype(np.float64)) * 1000
    print(f"   row {i}: [" + ", ".join(f"{c * 1000:+.3f}" for c in P[i]) + "] -> [" + ", ".join(f"{c * 1000:+.3f}" for c in new[i]) + f"] mm; the step {np.linalg.norm(d):.4f} mm along [" + ", ".join(f"{c:+.3f}" for c in d / np.linalg.norm(d)) + "]")
os.makedirs(os.path.dirname(out), exist_ok=True); assert not os.path.exists(out), "the out file is there already: one build"
open(out, "wb").write(nb); x = np.frombuffer(b, "u1"); c = np.frombuffer(open(out, "rb").read(), "u1"); d = np.where(x != c)[0] if len(x) == len(c) else None
ok = d is not None and 0 < len(d) <= 12 * len(rows) and all(int(q) in allowed for q in d)
print(f"the out file {out}: sha256 {hashlib.sha256(bytes(nb)).hexdigest()}, {len(nb)} B")
print(f"(U2) the same length: {'yes' if d is not None else 'NO'}; bytes that differ {len(d) if d is not None else 'n/a'} ({12 * len(rows)} at most), all POSITION bytes of the {len(rows)} rows: {'yes' if ok else 'NO'}; outside the bytes named {sum(int(q) not in allowed for q in d) if d is not None else 'n/a'}: {'MET' if ok else 'NOT MET'}")
sys.exit(0 if ok else 8)
