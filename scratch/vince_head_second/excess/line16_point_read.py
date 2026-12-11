# line16_point_read.py -- the read of line16_point_words.txt (pushed before this tool): which point of the placed film the three bytes of
# line 16 are. Reads public/assets/men/vince-head.film.glb ONLY (opened "rb"); runs no lip_shade.py, makes nothing, writes nothing.
# Usage: in the clone, (ulimit -v 3000000; python3 -B line16_point_read.py). SIZED: one file of 9,989,532 B and sums on its points.
# No line is cut. No word on how anything reads to the eye.
import sys, json, struct, subprocess, resource, time
import numpy as np
sys.dont_write_bytecode = True
t0 = time.time(); F = "public/assets/men/vince-head.film.glb"; PLACES = (1008985, 1008986, 1008987); DARK = (13, 4, 4)
b = open(F, "rb").read(); blob = subprocess.check_output(["git", "hash-object", "--no-filters", F]).decode().strip()
magic, ver, total = struct.unpack("<4sII", b[:12]); jl, jt = struct.unpack("<I4s", b[12:20]); J = json.loads(b[20:20 + jl]); bl, bt = struct.unpack("<I4s", b[20 + jl:28 + jl]); B0 = 28 + jl
print("line16_point_read.py | %s blob %s, %d B | json %d B, bin from byte %d (0-based), %d B" % (F, blob, len(b), jl, B0, bl)); assert magic == b"glTF" and jt == b"JSON" and bt[:3] == b"BIN" and total == len(b)
print("== (1) the bytes at the 1-based places %s: %s" % (", ".join(map(str, PLACES)), ", ".join(str(b[p - 1]) for p in PLACES)))
print("T1 (157, 52, 44): %s" % ("HELD" if tuple(b[p - 1] for p in PLACES) == (157, 52, 44) else "WRONG"))
CT = {5120: ("b", 1), 5121: ("B", 1), 5122: ("h", 2), 5123: ("H", 2), 5125: ("I", 4), 5126: ("f", 4)}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
def span(ai):
    a = J["accessors"][ai]; v = J["bufferViews"][a["bufferView"]]; sz = CT[a["componentType"]][1] * NC[a["type"]]; st = v.get("byteStride") or sz
    return a, v, B0 + v.get("byteOffset", 0) + a.get("byteOffset", 0), st, sz
def arr(ai):
    a, v, o, st, sz = span(ai); c, w = CT[a["componentType"]]; n = NC[a["type"]]; raw = np.frombuffer(b, np.uint8, offset=o, count=(a["count"] - 1) * st + sz) if a["count"] else np.zeros(0, np.uint8)
    idx = (np.arange(a["count"])[:, None] * st + np.arange(sz)[None, :]); return np.frombuffer(raw[idx].tobytes(), np.dtype("<" + c)).reshape(a["count"], n), a
uses = {}
for mi, m in enumerate(J["meshes"]):
    for pi, p in enumerate(m["primitives"]):
        for k, ai in p["attributes"].items(): uses.setdefault(ai, []).append((mi, pi, k))
        if "indices" in p: uses.setdefault(p["indices"], []).append((mi, pi, "indices"))
        for ti, tg in enumerate(p.get("targets", [])):
            for k, ai in tg.items(): uses.setdefault(ai, []).append((mi, pi, "target %d %s" % (ti, k)))
p0 = PLACES[0] - 1; hit = []
for ai in range(len(J["accessors"])):
    if "bufferView" not in J["accessors"][ai]: continue
    a, v, o, st, sz = span(ai)
    if o <= p0 < o + (a["count"] - 1) * st + sz and (p0 - o) % st < sz: hit.append((ai, (p0 - o) // st, (p0 - o) % st, a, st, sz))
print("== (2) accessors that hold the place %d: %d" % (PLACES[0], len(hit)))
nodes_of = lambda mi: [(ni, n.get("name")) for ni, n in enumerate(J["nodes"]) if n.get("mesh") == mi]
for ai, vi, off, a, st, sz in hit:
    print("   accessor %d: %s of componentType %d, normalized %s, count %d, stride %d | point (index) %d, byte %d of its %d | used as: %s" % (ai, a["type"], a["componentType"], a.get("normalized", False), a["count"], st, vi, off, sz, "; ".join("mesh %d (%s) primitive %d %s, nodes %s" % (mi, J["meshes"][mi].get("name"), pi, k, nodes_of(mi)) for mi, pi, k in uses.get(ai, [])) or "NO primitive"))
if len(hit) != 1 or not uses.get(hit[0][0]): print("STOPPED: not one accessor of one primitive; nothing more read."); sys.exit(2)
ai, vi, off, a, st, sz = hit[0]; mi, pi, key = uses[ai][0]; pr = J["meshes"][mi]["primitives"][pi]
print("T2 (COLOR_0 of the head's skin mesh; the index not 5830): attribute %s, mesh %s, index %d: %s" % (key, J["meshes"][mi].get("name"), vi, "HELD" if (key == "COLOR_0" and vi != 5830) else "WRONG"))
C, ca = arr(ai); P, _ = arr(pr["attributes"]["POSITION"]); T, _ = arr(pr["indices"]); T = T.reshape(-1, 3).astype(np.int64); P = P.astype(float)
print("== (3) the point %d: place in the file's axes, thousandths: %s | its colour whole: %s | points of the mesh %d, triangles %d" % (vi, ", ".join("%+.2f" % (x * 1000) for x in P[vi]), tuple(int(x) for x in C[vi]), len(P), len(T)))
tw = np.where(np.abs(P - P[vi]).max(1) < 1e-7)[0]; print("   points that share its place (itself counted): %d: %s | their colours: %s" % (len(tw), list(map(int, tw)), [tuple(int(x) for x in C[i]) for i in tw]))
tri = np.where(np.isin(T, tw).any(1))[0]; nb = sorted(set(int(i) for i in T[tri].ravel()) - set(int(i) for i in tw)); c3 = C[:, :3].astype(int); dark = (c3 == np.array(DARK)).all(1)
print("== (4) triangles that hold it or a twin: %d | the other points of those triangles: %d | of them at %s: %d | each: index, colour, mm from the point" % (len(tri), len(nb), DARK, int(dark[nb].sum())))
for i in nb: print("      %d | %s | %.2f mm%s" % (i, tuple(int(x) for x in C[i]), np.linalg.norm(P[i] - P[vi]) * 1000, " | (13, 4, 4)" if dark[i] else ""))
print("T3 (one or more of them holds (13, 4, 4)): %d: %s" % (int(dark[nb].sum()), "HELD" if dark[nb].any() else "WRONG"))
nd = int(dark.sum()); print("== (5) points of the mesh at exactly %s in the three colour bytes: %d" % (DARK, nd))
print("T4 (422): %d: %s" % (nd, "HELD" if nd == 422 else "WRONG"))
if nd:
    dd = np.linalg.norm(P[dark] - P[vi], axis=1) * 1000; j = np.where(dark)[0][int(np.argmin(dd))]; mean = P[dark].mean(0)
    print("   the nearest such point: index %d at %.2f mm | this point from the mean of those points: %.2f mm (x %+.2f, y %+.2f, z %+.2f) | the dark points' own reach about their mean: greatest %.2f mm" % (j, dd.min(), np.linalg.norm(P[vi] - mean) * 1000, *((P[vi] - mean) * 1000), np.linalg.norm(P[dark] - mean, axis=1).max() * 1000))
    u, n = np.unique(c3[np.linalg.norm(P - P[vi], axis=1) < 0.003], axis=0, return_counts=True); print("   colours of the mesh's points within 3.0 mm of it (colour: count): " + "; ".join("%s: %d" % (tuple(int(x) for x in uu), nn) for uu, nn in zip(u, n)))
print("NOT READ: why lip_shade.py shades this point and the placed film does not; the rough. No bar. Line 16 stays as it reads.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
