#!/usr/bin/env python3
"""added_point_cost.py <rough glb> <film glb>: a SUM by the files, writes nothing, makes nothing (the lead's B5663, B5641 (4) opened as a read
only). What one point more would cost in the rough head's file: a copy of point 1776 (place, every shape's move, colour, part, second picture
place) laid after the last point (number 7439), with its own picture place on the line 1689 - 1767 at 1776's share along it, the normal of
that place and a tangent of that place; the two swapped triangles would name it in 1776's stead, and 1776 would keep its stored rows for the
three small triangles above. The file's parts are laid again in memory by the file's own rule (each part begins at a multiple of 4) and the
words at its head written again with the new numbers, to read the new count of bytes; nothing is written to disk."""
import json, struct, sys, numpy as np
SZ = {5126: 4, 5121: 1, 5123: 2, 5125: 4, 5120: 1, 5122: 2}; NC = {"VEC2": 2, "VEC3": 3, "VEC4": 4, "SCALAR": 1}
def read(f):
    b = open(f, "rb").read(); jl = struct.unpack("<I", b[12:16])[0]; return b, json.loads(b[20:20 + jl]), jl, 20 + jl + 8
rough, film = sys.argv[1:3]; K = 1776
b, J, jl, b0 = read(rough); head = [p for m in J["meshes"] for p in m["primitives"] if "TANGENT" in p["attributes"]][0]; A = J["accessors"]; V = J["bufferViews"]
n = A[head["attributes"]["POSITION"]]["count"]; names = [m for m in J["meshes"] if m.get("extras", {}).get("targetNames")][0]["extras"]["targetNames"]
print("rough: %d B; words at its head %d B; the rest %d B; the head's draw %d points, %d triangles, %d shapes" % (len(b), jl, len(b) - b0, n, A[head["indices"]]["count"] // 3, len(head["targets"])))
more = {}  # bufferView -> bytes more
def add(view, k): more[view] = more.get(view, 0) + k
rows = []
for name, ai in head["attributes"].items():
    a = A[ai]; k = SZ[a["componentType"]] * NC[a["type"]]; add(a["bufferView"], k); rows.append("%s %d" % (name, k))
print("a point's rows in the head's draw: %s = %d B" % (", ".join(rows), sum(int(r.split()[-1]) for r in rows)))
dense, moved, still_, zero = [], [], [], []
for name, t in zip(names, head["targets"]):
    a = A[t["POSITION"]]
    if "sparse" not in a and "bufferView" not in a: zero.append(name); continue
    if "sparse" not in a: dense.append(name); add(a["bufferView"], 12); continue
    s = a["sparse"]; iv = V[s["indices"]["bufferView"]]; it = s["indices"]["componentType"]; idx = np.frombuffer(b, {5123: "<u2", 5125: "<u4", 5121: "u1"}[it], s["count"], b0 + iv.get("byteOffset", 0) + s["indices"].get("byteOffset", 0))
    assert (np.diff(idx.astype(np.int64)) > 0).all()
    if K in idx: moved.append(name); add(s["indices"]["bufferView"], SZ[it]); add(s["values"]["bufferView"], 12); s["count"] += 1
    else: still_.append(name)
    assert "bufferView" not in a
print("shapes: %d hold no row at all (they move no point: %s): no byte more" % (len(zero), ", ".join(zero)))
print("shapes: %d hold a row for every point (%s): 12 B more each; %d hold rows only for the points they move; 1776 is moved by %d of them (a number of %d B and a move of 12 B more each), not moved by %d (no byte more)" % (len(dense), ", ".join(dense), len(moved) + len(still_), len(moved), SZ[it], len(still_)))
print("   the shapes that move 1776: %s" % ", ".join(moved))
print("   the shapes that do not: %s" % ", ".join(still_))
raw = sum(more.values()); print("bytes more before the parts are laid again: %d in %d of the file's %d parts" % (raw, len(more), len(V)))
# lay the parts again
for ai in list(head["attributes"].values()) + [t["POSITION"] for t in head["targets"]]: A[ai]["count"] += 1
order = sorted(range(len(V)), key=lambda i: V[i].get("byteOffset", 0)); off = 0; pads_old = 0
for q, i in enumerate(order):
    v = V[i]; assert v.get("byteOffset", 0) % 4 == 0; ln = v["byteLength"] + more.get(i, 0); off = (off + 3) // 4 * 4; v["byteOffset"] = off; v["byteLength"] = ln; off += ln
binlen = (off + 3) // 4 * 4; J["buffers"][0]["byteLength"] = binlen; js = json.dumps(J, separators=(",", ":")).encode(); js0 = json.dumps(json.loads(b[20:20 + jl]), separators=(",", ":")).encode()
jl2 = (len(js) + 3) // 4 * 4; print("the words at the head written again the same way: %d B before (the file's own %d B), %d B after, to a multiple of 4: %d" % (len(js0), jl, len(js), jl2))
jnew = jl + ((len(js) + 3) // 4 * 4 - (len(js0) + 3) // 4 * 4) if (len(js0) + 3) // 4 * 4 == jl else None
total = 12 + 8 + (jnew if jnew is not None else jl2) + 8 + binlen
print("the rest: %d B -> %d B (%+d); the whole file: %d B -> %d B (%+d B)%s" % (len(b) - b0, binlen, binlen - (len(b) - b0), len(b), total, total - len(b), "" if jnew is not None else " (the words counted as written by this sum, not as the file's writer writes them)"))
print("the triangles' list: the same count; 2 numbers of 2 B each name the new point in 1776's stead (no byte more); the numbers are 2 B each and hold up to 65,535: %d fits" % n)
fb, FJ, fjl, fb0 = read(film); fh = [p for m in FJ["meshes"] for p in m["primitives"] if len(p.get("targets", [])) > 0][0]
print("film: %d B against 10,000,000 B, spare %d B; its head's draw %d points; this sum adds NO point and NO byte to film (the swap and the point are the rough file's alone)" % (len(fb), 10000000 - len(fb), FJ["accessors"][fh["attributes"]["POSITION"]]["count"]))
