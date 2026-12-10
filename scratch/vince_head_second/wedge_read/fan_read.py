#!/usr/bin/env python3
"""fan_read.py: a read by files, no draw, no make (B5620 (3), second part): the triangles that meet at point 1776 of the made rough, their own
normals against 1776's stored normal, at rest and at the page's weights of the laugh's and the spoken still, and what 1776's normal would be by
two rules. Writes nothing.   python3 -B fan_read.py <made rough glb> <stills folder of the made rough (weights.jsonl)>"""
import json, struct, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT
src, sm = sys.argv[1:3]; g = LT.load(src); P, T, tri = g["P"], g["T"], g["tri"]; K = 1776
raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in G["nodes"] if n.get("name") == "head"][0]; pr = G["meshes"][head["mesh"]]["primitives"][0]; ac = G["accessors"][pr["attributes"]["NORMAL"]]; bv = G["bufferViews"][ac["bufferView"]]
N = np.frombuffer(raw, "<f4", ac["count"] * 3, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, 3).astype(float)
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def deg(a, b): return float(np.degrees(np.arccos(np.clip((unit(a) * unit(b)).sum(-1), -1, 1))))
def lay(w):
    Q = P.copy()
    for k, v in w.items():
        if k in T: Q = Q + v * T[k]
    return Q
W = {"rest (no shape)": {}}
for l in open(sm + "/weights.jsonl"):
    j = json.loads(l); nm = j["cell"].split("vince_rough_")[1][:-4]
    if nm.startswith("close"): W[nm] = j["shapes"]
same = np.nonzero(np.linalg.norm(P - P[K], axis=1) < 1e-6)[0]; print("points that stand in 1776's place: %s" % same.tolist())
fan = np.nonzero((tri == K).any(1))[0]; print("triangles that meet at 1776 in the made rough: %d: %s" % (len(fan), "; ".join("%d %s" % (k, tri[k].tolist()) for k in fan)))
print("1776's stored normal (%.3f, %.3f, %.3f)" % tuple(unit(N[K])))
t = float(np.dot(P[K] - P[1689], P[1767] - P[1689]) / np.dot(P[1767] - P[1689], P[1767] - P[1689])); off = np.linalg.norm(P[K] - (P[1689] + t * (P[1767] - P[1689]))) * 1000
nl = unit((1 - t) * unit(N[1689]) + t * unit(N[1767]))
print("1776 stands %.3f of the way from 1689 to 1767 and %.2f mm off that side at rest; RULE 1 (the placed big triangle's own shading carried to 1776: the two ends' stored normals mixed at that share): (%.3f, %.3f, %.3f), %.1f degrees from the stored one" % (t, off, *nl, deg(nl, N[K])))
for nm, w in W.items():
    Q = lay(w); f = np.cross(Q[tri[fan, 1]] - Q[tri[fan, 0]], Q[tri[fan, 2]] - Q[tri[fan, 0]]); ar = np.linalg.norm(f, axis=1) / 2 * 1e6; own = unit(f.sum(0))
    print("%s: RULE 2 (the fan's own normals summed by area): (%.3f, %.3f, %.3f), %.1f degrees from the stored one, %.1f from rule 1" % (nm, *own, deg(own, N[K]), deg(own, nl)))
    for k, a, ff in zip(fan, ar, f):
        print("     triangle %d %s: %.2f mm2, its own normal %.1f degrees off 1776's stored normal, %.1f off rule 1%s" % (k, tri[k].tolist(), a, deg(ff, N[K]), deg(ff, nl), "   <- one of the swapped two" if k in (4022, 4023) else ""))
