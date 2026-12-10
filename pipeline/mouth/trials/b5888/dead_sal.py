#!/usr/bin/env python3
"""dead_sal.py <file.glb> (B5888 (3), step 1, third read; after slack_sal.out named views 168..171 as read by no accessor and no image): a read by files
alone of views 166..175: where each lies, how long, who reads it, and for the four unread ones whether their bytes equal the bytes of a view that is read.
Also where the 109 bytes read by no view lie. Writes nothing."""
import sys, json, struct, numpy as np
fb = open(sys.argv[1], "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]; V = J["bufferViews"]
who = {}
for mi, m in enumerate(J["meshes"]):
    names = m.get("extras", {}).get("targetNames", [])
    for p in m["primitives"]:
        for k, ai in list(p["attributes"].items()) + [("indices", p["indices"])]: who.setdefault(J["accessors"][ai].get("bufferView"), []).append(f"{m.get('name')} {k}")
        for ti, t in enumerate(p.get("targets", [])):
            for k, ai in t.items():
                a = J["accessors"][ai]; who.setdefault(a.get("bufferView"), []).append(f"{names[ti]} {k} base")
                if "sparse" in a: who.setdefault(a["sparse"]["indices"]["bufferView"], []).append(f"{names[ti]} {k} rows ({a['sparse']['count']})"); who.setdefault(a["sparse"]["values"]["bufferView"], []).append(f"{names[ti]} {k} values ({a['sparse']['count']})")
for i, im in enumerate(J.get("images", [])): who.setdefault(im.get("bufferView"), []).append(f"image {i} {im.get('name')}")
for a in J["accessors"]:
    if a.get("bufferView") is not None and a["bufferView"] not in who: who[a["bufferView"]] = ["another accessor"]
by = lambda i: b[V[i].get("byteOffset", 0):V[i].get("byteOffset", 0) + V[i]["byteLength"]]
order = sorted(range(len(V)), key=lambda i: V[i].get("byteOffset", 0)); print(f"the views' order in the bin is their own order: {order == list(range(len(V)))}")
for i in range(164, len(V)):
    o, n = V[i].get("byteOffset", 0), V[i]["byteLength"]; line = f"view {i}: bytes {o}..{o + n - 1} ({n} B), {json.dumps({k: v for k, v in V[i].items() if k not in ('byteOffset', 'byteLength', 'buffer')})}; read by {who.get(i, 'NOTHING')}"
    if i not in who:
        same = [j for j in range(len(V)) if j != i and V[j]["byteLength"] == n and by(j) == by(i)]; line += f"; the same bytes as view(s) {same}; as u16: {np.frombuffer(by(i), '<u2')[:6].tolist()}..., count {n // 2}; as f32 x 1000: {np.round(np.frombuffer(by(i)[:n // 4 * 4], '<f4')[:6] * 1000, 3).tolist()}"
    print(line)
cov = np.zeros(len(b), bool)
for v in V: cov[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]] = True
un = np.where(~cov)[0]; runs = np.split(un, np.where(np.diff(un) > 1)[0] + 1); print(f"bytes read by no view: {len(un)} in {len(runs)} runs; longest {max(len(r) for r in runs)} B; runs after byte 3,300,000: {[(int(r[0]), len(r)) for r in runs if r[0] > 3300000]}")
print(f"json keys beside the usual: extensionsUsed {J.get('extensionsUsed')}, extras keys {sorted(J.get('extras', {}))}; the text 'bufferView' with 168..171 anywhere outside accessors and images: {[k for k in J if k not in ('accessors', 'images', 'bufferViews') and any(f'\"bufferView\": {i}' in json.dumps(J[k]) for i in (168, 169, 170, 171))]}")
print("dead_sal.py: a read alone; nothing built or changed")
