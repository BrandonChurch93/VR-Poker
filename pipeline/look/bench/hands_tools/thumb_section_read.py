# the thumb's section in the standing file: its width across (as the flat view shows it) and through, along its length. A read, never committed.
import json, struct, numpy as np
b = open("/tmp/wp/nail/old/right-hand.film.glb", "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
CT = {5126: ("f", 4), 5123: ("H", 2), 5125: ("I", 4), 5121: ("B", 1)}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
def acc(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; t, sz = CT[a["componentType"]]; c = NC[a["type"]]; o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride", sz * c)
    return np.array([struct.unpack_from("<" + t * c, b, o + k * st) for k in range(a["count"])])
P = None
for m in j["meshes"]:
    if "hand_clay" in m["name"]:
        for pr in m["primitives"]: P = acc(pr["attributes"]["POSITION"]).astype(float)
t = -1.0; base = np.array([t * 0.026, -0.012, -0.014]); d = np.array([t * 0.60, -0.18, -0.78]); d /= np.linalg.norm(d); bones = [0.030, 0.024, 0.0255]; L = sum(bones)
up = np.array([0.0, 1.0, 0.0]); e1 = np.cross(d, up); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1)
print("thumb's line", d.round(3), "; across in the flat view", e1.round(3), "; through", e2.round(3), "; tip at", (base + d * L).round(4), "; the mesh's x", P[:, 0].min().round(4))
rel = P - base; s = rel @ d; a = rel @ e1; c = rel @ e2; near = np.hypot(a, c) < 0.022
for name, s0 in (("first joint (0 mm)", 0.0), ("15 mm", 0.015), ("second joint (30 mm)", 0.030), ("42 mm", 0.042), ("third joint (54 mm)", 0.054), ("60 mm", 0.060), ("66 mm", 0.066), ("72 mm", 0.072), ("tip's bone end (79.5 mm)", 0.0795)):
    m = near & (np.abs(s - s0) < 0.0015)
    if m.sum() < 8: print(f"  {name}: {int(m.sum())} points"); continue
    print(f"  {name}: {int(m.sum())} points; across {1000 * (a[m].max() - a[m].min()):.1f} mm (from {1000 * a[m].min():.1f} to {1000 * a[m].max():.1f}); through {1000 * (c[m].max() - c[m].min()):.1f} mm (from {1000 * c[m].min():.1f} to {1000 * c[m].max():.1f})")
print("the mesh's farthest point along the thumb's line:", round(1000 * s[near & (s > 0.05)].max(), 1), "mm from the first joint; the span is 96.0 mm")
