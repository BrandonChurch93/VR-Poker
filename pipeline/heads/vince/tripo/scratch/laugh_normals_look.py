#!/usr/bin/env python3
"""scratch look (lead's B4166 (4)), NOT a pair for the line and not for readers: how much of the flat facets under the
lower lip the normals hold.
   python3 laugh_normals_look.py <pair folder> <spec json: shapes, world, cam> <out folder>
The 68 shapes carry POSITION only, so the page lights the laugh's surface with the rest's normals (print:
lower_edge_normals.py). This writes a copy of both tiers in which the head's stored NORMAL is the surface's own normal
AT THE LAUGH on the skin's points (area weighted, split points taken together), every other byte as it was: the file's size does not
change. Drawn at the laugh's still alone, it shows what that still would be if the laugh were lit with its own
normals. It is wrong at rest and in every other face (a rest facing moves, B3084), so it is never placed. Rough's
TANGENT stays the rest's. Prints the bytes and blobs before and after, and how many normals turned by how much."""
import hashlib, json, os, struct, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
pair, specf, out = sys.argv[1:4]; spec = json.load(open(specf)); os.makedirs(out, exist_ok=True)
def blob(b): return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()
for tier in ("film", "rough"):
    src = "%s/vince-head.%s.glb" % (pair, tier); raw = bytearray(open(src, "rb").read()); before = bytes(raw); jl = struct.unpack_from("<I", raw, 12)[0]; j = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in j["nodes"] if n.get("name") == "head"][0]; pr = j["meshes"][head["mesh"]]["primitives"][0]; ac = j["accessors"][pr["attributes"]["NORMAL"]]; bv = j["bufferViews"][ac["bufferView"]]
    assert ac["componentType"] == 5126 and ac["type"] == "VEC3" and not bv.get("byteStride") and "sparse" not in ac
    off = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0); n = ac["count"]; old = np.frombuffer(bytes(raw), "<f4", n * 3, off).reshape(-1, 3).astype(float)
    g = LT.load(src); Q = A.lay(g, spec["shapes"]); tri = g["tri"]; grp = A.parts(g)["grp"]; skin = g["part"] == g["extras"]["partNumbers"]["skin"]
    fn = np.cross(Q[tri[:, 1]] - Q[tri[:, 0]], Q[tri[:, 2]] - Q[tri[:, 0]]); acc = np.zeros_like(Q)
    for k in range(3): np.add.at(acc, grp[tri[:, k]], fn)
    new = acc[grp]; ln = np.linalg.norm(new, axis=1, keepdims=True); new = np.where((ln > 1e-12) & skin[:, None], new / np.maximum(ln, 1e-12), old)
    d = np.degrees(np.arccos(np.clip((new * old).sum(1) / np.maximum(np.linalg.norm(old, axis=1), 1e-12), -1, 1)))
    raw[off:off + n * 12] = new.astype("<f4").tobytes(); open("%s/vince-head.%s.glb" % (out, tier), "wb").write(raw)
    d = d[skin]; n = int(skin.sum())
    print("%s: %d B -> %d B; blob %s -> %s; %d normals of the skin (no other part's is touched): turned by median %.1f degrees, over 10 at %d points, over 20 at %d, greatest %.1f" % (tier, len(before), len(raw), blob(before), blob(bytes(raw)), n, np.median(d), int((d > 10).sum()), int((d > 20).sum()), d.max()))
