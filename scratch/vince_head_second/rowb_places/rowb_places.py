#!/usr/bin/env python3
"""rowb_places.py: a sum by the files, no build, no draw, no bar (lead's B5630 (5)): where row B's points over 20 degrees stand, on film and
on rough, against the four points of rough's fold (1689, 1767, 1776, 1870). The band and row B's count are the test's as rough_fold_swap.py
reads them (at_still.parts, lip_teeth_row.load; stored NORMAL against the laugh's own surface). Writes nothing.
   python3 -B rowb_places.py <pair folder> <spec json: shapes>"""
import json, struct, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
pair, specf = sys.argv[1:3]; W = json.load(open(specf))["shapes"]; FOUR = [1689, 1767, 1776, 1870]
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def band(g):
    P, part = g["P"], g["part"]; pt = A.parts(g); lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool); under = np.zeros(len(P))
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010; under[i] = t
    return inb, pt, under
def normals(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in G["nodes"] if n.get("name") == "head"][0]; pr = G["meshes"][head["mesh"]]["primitives"][0]; ac = G["accessors"][pr["attributes"]["NORMAL"]]; bv = G["bufferViews"][ac["bufferView"]]
    st = bv.get("byteStride", 12); at = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0); return np.array([struct.unpack_from("<3f", raw, at + i * st) for i in range(ac["count"])])
def read(tier):
    src = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(src); P, T, tri = g["P"], g["T"], g["tri"]; inb, pt, under = band(g); grp = pt["grp"]; N = normals(src); Q = P.copy()
    for k, v in W.items():
        if k in T: Q = Q + v * T[k]
    f = np.cross(Q[tri[:, 1]] - Q[tri[:, 0]], Q[tri[:, 2]] - Q[tri[:, 0]]); own = np.zeros_like(P)
    for k in range(3): np.add.at(own, grp[tri[:, k]], f)
    b = np.nonzero(inb)[0]; off = np.degrees(np.arccos(np.clip((unit(N[b]) * unit(own[grp[b]])).sum(1), -1, 1))); return P, b, off, under
Pr, br, offr, ur = read("rough"); F = Pr[FOUR]; mid = F.mean(0)
print("rough's fold: points %s at rest (mm): %s; their middle (%.2f, %.2f, %.2f)" % (FOUR, "; ".join("%d (%.2f, %.2f, %.2f)" % (i, *(Pr[i] * 1000)) for i in FOUR), *(mid * 1000)))
for tier in ("rough", "film"):
    P, b, off, under = (Pr, br, offr, ur) if tier == "rough" else read("film"); o = b[off > 20]; d = np.array([np.linalg.norm(F - P[i], axis=1).min() for i in o]) * 1000; dm = np.linalg.norm(P[o] - mid, axis=1) * 1000
    print("%s: the band %d points; row B over 20 degrees at %d, greatest %.1f" % (tier, len(b), len(o), off.max()))
    print("   of those %d: within 2 mm of one of the fold's four points %d, within 5 mm %d, within 10 mm %d; the nearest %.2f mm, the farthest %.2f mm; on the fold's side of the face (x under 0, the picture's left) %d, on the other %d, within 1 mm of the middle line %d" % (len(o), (d <= 2).sum(), (d <= 5).sum(), (d <= 10).sum(), d.min(), d.max(), (P[o, 0] < -0.001).sum(), (P[o, 0] > 0.001).sum(), (np.abs(P[o, 0]) <= 0.001).sum()))
    print("   by mm under the lower line: 0-2: %d, 2-4: %d, 4-6: %d, 6-8: %d, 8-10: %d" % tuple(((under[o] >= a / 1000) & (under[o] < (a + 2) / 1000)).sum() for a in (0, 2, 4, 6, 8)))
    for i, a, dd in sorted(zip(o, off[off > 20], d), key=lambda t: -t[1]): print("     point %5d at (%7.2f, %8.2f, %6.2f) mm, %.1f mm under the line: %.1f degrees; %.2f mm from the nearest of the four%s" % (i, *(P[i] * 1000), under[i] * 1000, a, dd, " (one of the four)" if tier == "rough" and i in FOUR else ""))
    if tier == "rough": print("   the four themselves, degrees off the laugh's own surface: %s" % "; ".join("%d %s" % (i, ("%.1f" % off[list(b).index(i)]) if i in b else "not in the band") for i in FOUR))
