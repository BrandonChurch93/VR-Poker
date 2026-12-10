#!/usr/bin/env python3
"""slack_sal.py <file.glb> (B5888 (3), step 1, second read; after read_sal.out showed that sal_laughUpperLip's place steps are a sparse list of 496 rows
that does not name piece rows 6479, 6481, so naming them adds 2 x (2 + 12) = 28 B): a read by files alone of where the file holds bytes that carry no
number: sparse rows whose value is exactly 0 in every part, bytes of the bin chunk read by no view, and the json text's padding. Writes nothing."""
import sys, json, struct, numpy as np
fb = open(sys.argv[1], "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; jt = fb[20:20 + nj]; J = json.loads(jt); b = fb[20 + nj + 8:]
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
print(f"json text {len(jt.rstrip(b' ')):,} B + padding {len(jt) - len(jt.rstrip(b' '))} B; spaces after ':' or ',' in the text: {jt.count(b': ') + jt.count(b', ')}; the same json written again without them would be {len(json.dumps(J, separators=(',', ':')).encode()):,} B (not proposed; said for the size alone)")
cov = np.zeros(len(b), bool)
for v in J["bufferViews"]: cov[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]] = True
un = np.where(~cov)[0]; print(f"bin chunk {len(b):,} B; bytes read by no view {len(un)}" + (f" (first at {un[0]}, last at {un[-1]}; of them not zero {int((np.frombuffer(b, 'u1')[un] != 0).sum())})" if len(un) else ""))
used = set(); [used.update([a.get("bufferView")] + ([a["sparse"]["indices"]["bufferView"], a["sparse"]["values"]["bufferView"]] if "sparse" in a else [])) for a in J["accessors"]]; [used.add(i.get("bufferView")) for i in J.get("images", [])]
print(f"views {len(J['bufferViews'])}; read by no accessor and no image: {[i for i in range(len(J['bufferViews'])) if i not in used]}")
v174 = J["bufferViews"][174]; after = [(i, v.get("byteOffset", 0), v["byteLength"]) for i, v in enumerate(J["bufferViews"]) if v.get("byteOffset", 0) > v174["byteOffset"]]
print(f"views that begin after view 174's start: {after}")
tot0 = 0; rows = []
for mi, m in enumerate(J["meshes"]):
    names = m.get("extras", {}).get("targetNames", [])
    for pi, p in enumerate(m["primitives"]):
        for ti, t in enumerate(p.get("targets", [])):
            for key, ai in t.items():
                a = J["accessors"][ai]
                if "sparse" not in a: rows.append((m.get("name"), names[ti] if ti < len(names) else ti, key, "whole list", a["count"], 0)); continue
                s = a["sparse"]; vb = J["bufferViews"][s["values"]["bufferView"]]; nc = NC[a["type"]]
                val = np.frombuffer(b, CT[a["componentType"]], s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
                z = int((val == 0).all(1).sum()); tot0 += z; rows.append((m.get("name"), names[ti] if ti < len(names) else ti, key, f"sparse, index type {s['indices']['componentType']}, base view {'yes' if 'bufferView' in a else 'no'}", s["count"], z))
print(f"shape lists in the file: {len(rows)}; sparse {sum(1 for r in rows if r[3] != 'whole list')}; sparse rows named in all {sum(r[4] for r in rows if r[3] != 'whole list'):,}; of them with a value of exactly 0 in every part: {tot0}")
for r in rows:
    if r[5] or r[1] == "sal_laughUpperLip": print(f"   {r[0]} / {r[1]} / {r[2]}: {r[3]}; rows named {r[4]}; exactly 0: {r[5]}")
print("slack_sal.py: a read alone; nothing built or changed")
