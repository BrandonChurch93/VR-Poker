#!/usr/bin/env python3
"""row_b_rough_forecast.py: line 8 of the head's NOT MET list on rough (row B, B4193 (2)): for each point of the band whose stored normal
stands over 20 degrees off the laugh's own surface, what the file holds. A forecast by files: nothing made, nothing written.
   python3 -B row_b_rough_forecast.py <spec json: shapes> <rough glb> [<rough glb> ...]
The band, the laugh's lay and the surface's own normal (the sum of the faces' crosses over the points of one place) are read as
rough_fold_point.py reads them. The shapes of these files move places alone (no shape holds a normal), so one stored normal serves
rest and laugh alike."""
import json, struct, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
deg = lambda a, b: float(np.degrees(np.arccos(np.clip(float((unit(np.asarray(a, float)) * unit(np.asarray(b, float))).sum()), -1, 1))))
W = json.load(open(sys.argv[1]))["shapes"]
def normals(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; J = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    pr = J["meshes"][[n for n in J["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]; a = J["accessors"][pr["attributes"]["NORMAL"]]; v = J["bufferViews"][a["bufferView"]]
    return np.frombuffer(raw, "<f4", a["count"] * 3, b0 + v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, 3).astype(float), [list(t) for t in pr["targets"]]
for src in sys.argv[2:]:
    g = LT.load(src); P, T, tri, part = g["P"], g["T"], g["tri"], g["part"]; pt = A.parts(g); grp = pt["grp"]; lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    Q = P.copy()
    for k, v in W.items():
        if k in T: Q = Q + v * T[k]
    N, tg = normals(src); own = {}
    for tag, X in (("rest", P), ("laugh", Q)):
        f = np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]]); o = np.zeros_like(P)
        for k in range(3): np.add.at(o, grp[tri[:, k]], f)
        own[tag] = o
    b = np.nonzero(inb)[0]; off = np.array([deg(N[i], own["laugh"][grp[i]]) for i in b]); offr = np.array([deg(N[i], own["rest"][grp[i]]) for i in b]); turn = np.array([deg(own["rest"][grp[i]], own["laugh"][grp[i]]) for i in b])
    print("%s (%d B): the band %d points; shapes that hold anything but places: %d; over 20 degrees off the laugh's own surface: %d; off the REST's own surface: %d (greatest %.1f at %d); points whose own surface turns by over 40 degrees from rest to laugh (no one normal can stand within 20 of both): %d; by over 20: %d" % (src.split("/tmp/vh/")[-1], len(open(src, "rb").read()), len(b), sum(t != ["POSITION"] for t in tg), (off > 20).sum(), (offr > 20).sum(), offr.max(), b[offr.argmax()], (turn > 40).sum(), (turn > 20).sum()))
    for j in np.argsort(-off)[:3]:
        i = b[j]; mates = [int(x) for x in np.nonzero(grp == grp[i])[0]]; tr = [int(k) for k in np.nonzero(np.isin(grp[tri], grp[i]).any(1))[0]]
        fl = unit(np.cross(Q[tri[tr, 1]] - Q[tri[tr, 0]], Q[tri[tr, 2]] - Q[tri[tr, 0]])); fr = unit(np.cross(P[tri[tr, 1]] - P[tri[tr, 0]], P[tri[tr, 2]] - P[tri[tr, 0]])); mid = unit(unit(own["rest"][grp[i]]) + unit(own["laugh"][grp[i]]))
        print("   point %d (the points of its place: %s; part %d): stored normal (%.4f, %.4f, %.4f); off the laugh's own surface %.1f (unrounded %.4f), off the rest's own %.1f; the surface's own normal turns %.1f from rest to laugh; a normal halfway between the two would stand %.1f from each" % (i, mates, part[i], *N[i], off[j], off[j], offr[j], turn[j], deg(mid, own["laugh"][grp[i]])))
        print("      its %d triangles: %s" % (len(tr), "; ".join("%d %s stored normal off its face %.1f at rest, %.1f at the laugh; the face turns %.1f" % (k, tri[k].tolist(), deg(N[i], fr[n]), deg(N[i], fl[n]), deg(fr[n], fl[n])) for n, k in enumerate(tr))))
