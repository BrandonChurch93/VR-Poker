#!/usr/bin/env python3
"""scratch print (lead's B4166 (4)): the normals along the lower lip's lower edge, on film and on rough.
   python3 lower_edge_normals.py <pair folder> <spec json: shapes, world, cam>
In every pair the lower lip's lower edge reads in flat facets with breaks at the laugh's still, where the copy shows one
round band. This prints, for the skin under the lower line (not the skin behind the lips, not the line itself; within
30 mm of the middle; by how far under the line a point stands at rest, in bands of 2 mm down to 10 mm):
  what the file carries: NORMAL on the head, NORMAL or TANGENT in the shapes (the 68 targets), TANGENT on the head;
  the split points: points that stand in one place with another point (a seam of the paint), how many of them hold
    normals that differ, and by how many degrees at most (a hard edge is a split whose normals differ);
  the stored normal against the surface's own normal (area weighted over the triangles round the place, split points
    taken together): at rest, and at the laugh (the page lays the shapes on the places only, so it lights the laugh's
    surface with the normals the file stores);
  the facets: the triangles of the band at the laugh, their longest side in px at the still's 13.3 degree lens and at
    the seat's own 70 degree lens, and the angle between two triangles that share a side (at rest, at the laugh).
Writes nothing."""
import json, struct, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
pair, specf = sys.argv[1:3]; spec = json.load(open(specf)); BANDS = [(0, 2), (2, 4), (4, 6), (6, 8), (8, 10)]; XM = 0.030; WIN = 0.003
def attrs(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; pr = g["meshes"][head["mesh"]]["primitives"][0]
    def dense(i):
        ac = g["accessors"][i]; n = ac["count"]; w = LT.W[ac["type"]]; bv = g["bufferViews"][ac["bufferView"]]
        return np.frombuffer(raw, LT.DT[ac["componentType"]], n * w, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, w).astype(float).copy()
    return dense(pr["attributes"]["NORMAL"]), dense(pr["attributes"]["TEXCOORD_0"]), sorted(pr["attributes"]), sorted({k for t in pr["targets"] for k in t})
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)
def own(Q, tri, grp):
    fn = np.cross(Q[tri[:, 1]] - Q[tri[:, 0]], Q[tri[:, 2]] - Q[tri[:, 0]]); acc = np.zeros_like(Q)
    for k in range(3): np.add.at(acc, grp[tri[:, k]], fn)
    return unit(acc)[grp], unit(fn)
def deg(a, b): return np.degrees(np.arccos(np.clip((a * b).sum(1), -1, 1)))
def st(v): return "none" if len(v) == 0 else "median %.1f, nine in ten under %.1f, greatest %.1f" % (np.median(v), np.percentile(v, 90), v.max())
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); N, UV, at, tk = attrs(f); P, part, tri = g["P"], g["part"], g["tri"]; pt = A.parts(g); grp = pt["grp"]; lo = np.nonzero(pt["loLine"])[0]
    Q = A.lay(g, spec["shapes"]); p13 = A.proj(Q, spec["world"], spec["cam"]); c70 = ",".join(spec["cam"].split(",")[:6] + ["70"]); p70 = A.proj(Q, spec["world"], c70)
    print("%s: %d points, %d triangles; the head carries %s; the 68 shapes carry %s" % (tier, len(P), len(tri), ", ".join(at), ", ".join(tk)))
    t = np.full(len(P), np.nan)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= XM) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < WIN; t[i] = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]
    n0, f0 = own(P, tri, grp); n1, f1 = own(Q, tri, grp); Nn = unit(N); cnt = np.bincount(grp, minlength=len(P))[grp]
    for a, b in BANDS:
        ids = np.nonzero((t >= a / 1000) & (t < b / 1000))[0]
        if len(ids) == 0: print("  %d to %d mm under the line: no point" % (a, b)); continue
        sp = ids[cnt[ids] > 1]; worst = []; uvd = 0
        for r in np.unique(grp[sp]):
            mem = np.nonzero(grp == r)[0]; worst.append(max(float(deg(Nn[mem[:1]].repeat(len(mem), 0), Nn[mem]).max()), 0.0)); uvd += int(np.abs(UV[mem] - UV[mem[0]]).max() > 1e-6)
        worst = np.array(worst)
        print("  %d to %d mm under the line: %d points" % (a, b, len(ids)))
        print("     split points: %d in %d places (%d of the places differ in the paint's place); normals that differ by over 1 degree at %d places, over 10 at %d; greatest %.1f degrees" % (len(sp), len(worst), uvd, int((worst > 1).sum()), int((worst > 10).sum()), worst.max() if len(worst) else 0))
        print("     stored normal against the surface's own, degrees: at rest %s; at the laugh %s" % (st(deg(Nn[ids], n0[ids])), st(deg(Nn[ids], n1[ids]))))
    ids = np.nonzero((t >= 0) & (t < 0.010))[0]; inb = np.zeros(len(P), bool); inb[ids] = True; ti = np.nonzero(inb[tri].all(1))[0]; ed = {}
    for k in ti:
        G = grp[tri[k]]
        for i, j in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[i], G[j]), max(G[i], G[j])), []).append(k)
    prs = np.array([v for v in ed.values() if len(v) == 2]); T = tri[ti]
    def side(px): return np.max([np.linalg.norm(px[T[:, i], :2] - px[T[:, j], :2], axis=1) for i, j in ((0, 1), (1, 2), (2, 0))], 0)
    def mm(X): return 1000 * np.max([np.linalg.norm(X[T[:, i]] - X[T[:, j]], axis=1) for i, j in ((0, 1), (1, 2), (2, 0))], 0)
    print("  all five bands, %d triangles wholly in them: a triangle's longest side at the laugh, mm: %s; px at 13.3 degrees: %s; px at 70 degrees: %s" % (len(T), st(mm(Q)), st(side(p13)), st(side(p70))))
    if len(prs):
        d0 = deg(f0[prs[:, 0]], f0[prs[:, 1]]); d1 = deg(f1[prs[:, 0]], f1[prs[:, 1]])
        print("  all five bands, %d sides shared by two triangles: the angle between the two, degrees: at rest %s (over 20: %d); at the laugh %s (over 20: %d)" % (len(prs), st(d0), int((d0 > 20).sum()), st(d1), int((d1 > 20).sum())))
        for k in np.argsort(-d1)[:3]:
            if d1[k] > 60: print("     a pair that folds at the laugh (%.1f degrees; %.1f at rest): triangles %d and %d, points %s and %s, at px (%.0f, %.0f) of the still" % (d1[k], d0[k], prs[k, 0], prs[k, 1], tri[prs[k, 0]].tolist(), tri[prs[k, 1]].tolist(), p13[tri[prs[k, 0]], 0].mean(), p13[tri[prs[k, 0]], 1].mean()))
        mem = np.nonzero(inb)[0]; print("  all five bands, %d points: the stored normal against the laugh's own surface, degrees: %s; over 10: %d, over 20: %d" % (len(mem), st(deg(Nn[mem], n1[mem])), int((deg(Nn[mem], n1[mem]) > 10).sum()), int((deg(Nn[mem], n1[mem]) > 20).sum())))
