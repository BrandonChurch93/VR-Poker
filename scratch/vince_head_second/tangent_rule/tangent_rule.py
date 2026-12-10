#!/usr/bin/env python3
"""tangent_rule.py: a read by the files, nothing made, no bar: fit_head.py's own rule for a point's tangent (its lines 2339 to 2352: over the
point's triangles, the way the picture's first axis runs, weighted by area, the facing's share taken out, length 1), tried at point 1776.
   python3 -B tangent_rule.py <placed rough glb> <rough fold normal's made rough glb>"""
import json, struct, sys, numpy as np
def read(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]; o = {}
    for k, i, dt, w in (("P", pr["attributes"]["POSITION"], "<f4", 3), ("N", pr["attributes"]["NORMAL"], "<f4", 3), ("UV", pr["attributes"]["TEXCOORD_0"], "<f4", 2), ("T", pr["attributes"]["TANGENT"], "<f4", 4), ("tri", pr["indices"], "<u2", 3)):
        ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; assert not bv.get("byteStride") and ac["componentType"] == (5126 if dt == "<f4" else 5123)
        o[k] = np.frombuffer(raw, dt, ac["count"] * (1 if k == "tri" else w), b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, w).astype(float if dt == "<f4" else int)
    return o
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def rule(o, N):
    ta = o["tri"]; P, UV = o["P"], o["UV"]; e1 = P[ta[:, 1]] - P[ta[:, 0]]; e2 = P[ta[:, 2]] - P[ta[:, 0]]; d1 = UV[ta[:, 1]] - UV[ta[:, 0]]; d2 = UV[ta[:, 2]] - UV[ta[:, 0]]
    dt = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; tu = (e1 * d2[:, 1:] - e2 * d1[:, 1:]) * np.sign(dt)[:, None]; T = np.zeros_like(P)
    for c in range(3): np.add.at(T, ta[:, c], tu)
    T -= N * (T * N).sum(1, keepdims=True); return unit(T)
def deg(a, b): return float(np.degrees(np.arccos(np.clip(float((unit(a) * unit(b)).sum()), -1, 1))))
a = read(sys.argv[1]); b = read(sys.argv[2]); K = 1776; Ra = rule(a, unit(a["N"])); has = np.linalg.norm(Ra, axis=1) > 0.5; off = np.degrees(np.arccos(np.clip((Ra * unit(a["T"][:, :3])).sum(1), -1, 1)))
print("THE RULE AGAINST THE PLACED ROUGH'S OWN STORED TANGENTS (is the rule read rightly?): %d points, %d of them in a triangle of the head's draw with a way to sum (the other %d get none by this sum and are left out: fit_head.py sums over its own atlas points, which this read does not have); of those %d the rule's tangent stands off the stored one: median %.3f degrees, nine in ten under %.3f, greatest %.2f; over 1 degree at %d points; at 1776: %.3f; at 1689, 1767, 1870: %.3f, %.3f, %.3f" % (len(off), has.sum(), (~has).sum(), has.sum(), np.median(off[has]), np.percentile(off[has], 90), off[has].max(), (off[has] > 1).sum(), off[K], off[1689], off[1767], off[1870]))
Rb = rule(b, unit(b["N"])); st = b["T"][K, :3]; n = unit(b["N"][K]); gs = unit(st - n * float(np.dot(st, n)))
print("AT 1776 IN THE MADE ROUGH (the swap, the new normal (%.4f, %.4f, %.4f)):" % tuple(n))
print("   the stored tangent (%.4f, %.4f, %.4f): its dot with the new normal %.4f" % (*st, float(np.dot(st, n))))
print("   (a) the stored tangent with the new normal's share taken out, length 1: (%.4f, %.4f, %.4f); %.2f degrees from the stored one" % (*gs, deg(gs, st)))
print("   (b) the rule over the made rough's five triangles at 1776 with the new normal: (%.4f, %.4f, %.4f); %.2f degrees from the stored one; %.2f from (a)" % (*Rb[K], deg(Rb[K], st), deg(Rb[K], gs)))
ch = np.nonzero(has & (np.degrees(np.arccos(np.clip((Rb * Ra).sum(1), -1, 1))) > 0.01))[0]
print("   points whose tangent by the rule differs by over 0.01 degree between the placed and the made rough (the swap moves the areas the rule sums over): %s" % "; ".join("%d %.2f" % (i, deg(Rb[i], Ra[i])) for i in ch))
print("   those points' stored tangents against the rule on the made rough, degrees: %s; their dot with their stored normal: %s" % ("; ".join("%d %.2f" % (i, deg(Rb[i], b["T"][i, :3])) for i in ch), "; ".join("%d %.6f" % (i, float(np.dot(b["T"][i, :3], unit(b["N"][i])))) for i in ch)))
