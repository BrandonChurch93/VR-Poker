#!/usr/bin/env python3
"""scratch look (lead's B4193 (3)), NOT a pair for the line and never placed: film's third kind, the laugh lit with
its own normals and with tangents as well.
   python3 laugh_tangents_look.py <folder with laugh_normals_look.py's pair> <placed pair folder> <spec json: shapes, world, cam> <out folder>
Film carries no TANGENT (rough does), so the page takes the bump picture's directions from each drawn px. This takes
the film whose stored NORMAL is already the laugh's own (laugh_normals_look.py) and adds a TANGENT list made of the
laugh's surface: for every triangle the direction in which the picture's u grows, summed on its points by area, made
square to the point's normal, the fourth number the hand (the side on which the picture's up lies; glTF's v runs
down, so up is 1 - v). The file grows by 16 B a point plus its two entries; it is outside the tree and is drawn at
the laugh's still alone. Rough is copied as it is from the first folder.
Check of the hand and the way before anything is written: the same sum made on the PLACED rough at rest, against the
TANGENT that rough carries: the angle between the two and how often the hand agrees are printed."""
import hashlib, json, os, shutil, struct, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
nl, placed, specf, out = sys.argv[1:5]; spec = json.load(open(specf)); os.makedirs(out, exist_ok=True)
def blob(b): return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()
def parse(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; j = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in j["nodes"] if n.get("name") == "head"][0]; pr = j["meshes"][head["mesh"]]["primitives"][0]
    def vec(name, w):
        ac = j["accessors"][pr["attributes"][name]]; bv = j["bufferViews"][ac["bufferView"]]; assert ac["componentType"] == 5126 and not bv.get("byteStride")
        return np.frombuffer(raw, "<f4", ac["count"] * w, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, w).astype(float)
    return raw, jl, j, pr, vec
def tangents(Q, tri, uv, N):
    a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]; e1 = Q[b] - Q[a]; e2 = Q[c] - Q[a]; u1 = uv[b, 0] - uv[a, 0]; u2 = uv[c, 0] - uv[a, 0]; v1 = -(uv[b, 1] - uv[a, 1]); v2 = -(uv[c, 1] - uv[a, 1])
    det = u1 * v2 - u2 * v1; ok = np.abs(det) > 1e-20; r = np.where(ok, 1 / np.where(ok, det, 1), 0)[:, None]
    t = (e1 * v2[:, None] - e2 * v1[:, None]) * r; s = (e2 * u1[:, None] - e1 * u2[:, None]) * r
    area = np.linalg.norm(np.cross(e1, e2), axis=1)[:, None]; t = t / np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-20) * area; s = s / np.maximum(np.linalg.norm(s, axis=1, keepdims=True), 1e-20) * area
    T = np.zeros_like(Q); S = np.zeros_like(Q)
    for k in range(3): np.add.at(T, tri[:, k], t); np.add.at(S, tri[:, k], s)
    T = T - N * (N * T).sum(1, keepdims=True); ln = np.linalg.norm(T, axis=1, keepdims=True); none = ln[:, 0] < 1e-12
    T = np.where(none[:, None], np.cross(N, [0.0, 1.0, 0.0]), T / np.maximum(ln, 1e-12)); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-12)
    w = np.where((np.cross(N, T) * S).sum(1) < 0, -1.0, 1.0); return np.hstack([T, w[:, None]]), int(none.sum())
# the check on the placed rough at rest
raw, jl, j, pr, vec = parse("%s/vince-head.rough.glb" % placed); g = LT.load("%s/vince-head.rough.glb" % placed); st = vec("TANGENT", 4); mine, none = tangents(g["P"], g["tri"], vec("TEXCOORD_0", 2), vec("NORMAL", 3))
used = np.zeros(len(g["P"]), bool); used[g["tri"].ravel()] = True; ang = np.degrees(np.arccos(np.clip((mine[:, :3] * st[:, :3]).sum(1), -1, 1)))[used]
print("check on the placed rough at rest, %d points in a triangle: this sum against the stored TANGENT: angle median %.1f degrees, under 10 at %.3f of them, under 30 at %.3f; the hand agrees at %.4f; stored hands %s" % (int(used.sum()), np.median(ang), (ang < 10).mean(), (ang < 30).mean(), (mine[used, 3] == st[used, 3]).mean(), sorted(set(st[used, 3].tolist()))))
# film: the laugh's own tangents on the film that carries the laugh's own normals
src = "%s/vince-head.film.glb" % nl; raw, jl, j, pr, vec = parse(src); assert "TANGENT" not in pr["attributes"]; g = LT.load(src); Q = A.lay(g, spec["shapes"]); N = vec("NORMAL", 3)
tan, none = tangents(Q, g["tri"], vec("TEXCOORD_0", 2), N); rest, _ = tangents(g["P"], g["tri"], vec("TEXCOORD_0", 2), N)
binlen = struct.unpack_from("<I", raw, 20 + jl)[0]; body = bytearray(raw[20 + jl + 8:20 + jl + 8 + binlen]); assert len(body) % 4 == 0; off = len(body); body += tan.astype("<f4").tobytes()
j["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(tan) * 16, "target": 34962}); j["accessors"].append({"bufferView": len(j["bufferViews"]) - 1, "componentType": 5126, "count": len(tan), "type": "VEC4"})
pr["attributes"]["TANGENT"] = len(j["accessors"]) - 1; j["buffers"][0]["byteLength"] = len(body)
js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * ((4 - len(js) % 4) % 4)
new = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(body)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(body)) + b"BIN\0" + bytes(body)
open("%s/vince-head.film.glb" % out, "wb").write(new); shutil.copyfile("%s/vince-head.rough.glb" % nl, "%s/vince-head.rough.glb" % out)
g2 = LT.load("%s/vince-head.film.glb" % out); same = np.array_equal(g2["P"], g["P"]) and np.array_equal(g2["tri"], g["tri"]) and all(np.array_equal(g2["T"][k], g["T"][k]) for k in g["T"])
turn = np.degrees(np.arccos(np.clip((tan[:, :3] * rest[:, :3]).sum(1), -1, 1)))
print("film: %d B -> %d B (+%d); blob %s -> %s; %d tangents, %d points without one of their own (given one square to the normal); hands +1 at %d, -1 at %d; places, triangles and the 68 shapes read back the same: %s; the laugh's tangent against the rest's: median %.1f degrees, over 20 at %d points" % (len(raw), len(new), len(new) - len(raw), blob(raw), blob(new), len(tan), none, int((tan[:, 3] > 0).sum()), int((tan[:, 3] < 0).sum()), same, np.median(turn), int((turn > 20).sum())))
rb = open("%s/vince-head.rough.glb" % out, "rb").read(); print("rough: copied as it is, %d B, blob %s" % (len(rb), blob(rb)))
