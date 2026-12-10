#!/usr/bin/env python3
"""The trial "rough fold swap" (bars: rough_fold_swap.bars.txt, in force by the lead's B5571 (12)).
   python3 -B rough_fold_swap.py <pair folder> <spec json: shapes>              the sums, writes nothing
   python3 -B rough_fold_swap.py <pair folder> <spec json: shapes> <out folder>  the ONE make, then the same sums on it
The change: in the rough head file's list of triangles, 4022 [1689, 1776, 1767] and 4023 [1689, 1767, 1870] become
[1776, 1767, 1870] and [1776, 1870, 1689]. Nothing else; film is copied as it is.
The band, the sides and the angles are row A's of tests/faces.head.vince.test.ts as the first builder's fold_pair.py
reads them (at_still.parts, lip_teeth_row.load); row B's count is the test's: the stored NORMAL of a band point against
the laugh's own surface (the triangles' own normals summed by area over the points that share a place).
Prints: F1 by the sum (the row itself is read by the test on the make), F2 (make only), F3, F4, F5."""
import hashlib, json, os, shutil, struct, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
pair, specf = sys.argv[1:3]; out = sys.argv[3] if len(sys.argv) > 3 else None; W = json.load(open(specf))["shapes"]
TA, TB = 4022, 4023; OLD = ([1689, 1776, 1767], [1689, 1767, 1870]); NEW = ([1776, 1767, 1870], [1776, 1870, 1689])
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def band(g):
    P, part = g["P"], g["part"]; pt = A.parts(g); lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    return inb, pt
def sides(tri, inb, grp):
    ed = {}
    for k in np.nonzero(inb[tri].all(1))[0]:
        G = grp[tri[k]]
        for i, j in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[i], G[j]), max(G[i], G[j])), []).append(int(k))
    return np.array([v for v in ed.values() if len(v) == 2])
def cross(X, tri): return np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]])
def ang(X, tri, prs): f = unit(cross(X, tri)); return np.degrees(np.arccos(np.clip((f[prs[:, 0]] * f[prs[:, 1]]).sum(1), -1, 1)))
def lay(P, T, w):
    Q = P.copy()
    for k, v in w.items():
        if k in T: Q = Q + v * T[k]
    return Q
def normals(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in G["nodes"] if n.get("name") == "head"][0]; pr = G["meshes"][head["mesh"]]["primitives"][0]; ac = G["accessors"][pr["attributes"]["NORMAL"]]; bv = G["bufferViews"][ac["bufferView"]]
    st = bv.get("byteStride", 12); at = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    return np.array([struct.unpack_from("<3f", raw, at + i * st) for i in range(ac["count"])])
def rowB(P, T, tri, inb, grp, N):
    Q = lay(P, T, W); f = cross(Q, tri); own = np.zeros_like(P)
    for k in range(3): np.add.at(own, grp[tri[:, k]], f)
    b = np.nonzero(inb)[0]; off = np.degrees(np.arccos(np.clip((unit(N[b]) * unit(own[grp[b]])).sum(1), -1, 1)))
    return int((off > 20).sum()), float(off.max()), float(np.median(off)), len(b)
def area(X, t): return float(np.linalg.norm(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]])) / 2 * 1e6)
src = "%s/vince-head.rough.glb" % pair; g = LT.load(src); P, T, tri = g["P"], g["T"], g["tri"]; inb, pt = band(g); grp = pt["grp"]; N = normals(src)
assert tri[TA].tolist() == OLD[0] and tri[TB].tolist() == OLD[1], "the two triangles are not as the bars name them"
tri2 = tri.copy(); tri2[TA] = NEW[0]; tri2[TB] = NEW[1]
print("rough %s: %d bytes, sha256 %s" % (src, os.path.getsize(src), hashlib.sha256(open(src, "rb").read()).hexdigest()))
print("the band: %d points; triangles wholly in it: %d today, %d with the swap" % (inb.sum(), inb[tri].all(1).sum(), inb[tri2].all(1).sum()))
def laugh(tr, tag):
    prs = sides(tr, inb, grp); a0 = ang(P, tr, prs); a1 = ang(lay(P, T, W), tr, prs); w = int(a1.argmax())
    print("F1 by the sum, %s: %d sides; over 90 degrees %d at rest, %d at the laugh; over 60: %d, %d; over 20: %d, %d; the greatest at the laugh %.1f between triangles %d and %d" % (tag, len(prs), (a0 > 90).sum(), (a1 > 90).sum(), (a0 > 60).sum(), (a1 > 60).sum(), (a0 > 20).sum(), (a1 > 20).sum(), a1[w], prs[w][0], prs[w][1]))
    return prs
prs0 = laugh(tri, "today"); prs1 = laugh(tri2, "with the swap")
f0 = unit(cross(P, tri[[TA, TB]])); f1 = unit(cross(P, tri2[[TA, TB]])); d = np.degrees(np.arccos(np.clip((f1 * f0[1]).sum(1), -1, 1)))
s0 = area(P, tri[TA]) + area(P, tri[TB]); s1 = area(P, tri2[TA]) + area(P, tri2[TB])
print("F3: the four points today %s, with the swap %s; areas at rest: today %.3f + %.3f = %.3f mm2, with the swap %.3f + %.3f = %.3f mm2, apart %.3f (bar 0.05); the new two face %.2f and %.2f degrees off the old 4023 at rest (bar 2.0)" % (sorted(set(OLD[0]) | set(OLD[1])), sorted(set(NEW[0]) | set(NEW[1])), area(P, tri[TA]), area(P, tri[TB]), s0, area(P, tri2[TA]), area(P, tri2[TB]), s1, abs(s1 - s0), d[0], d[1]))
print("F4: the band's count of sides over 90 degrees, today -> with the swap (the greatest angle beside each), every shape alone at 1 and the laugh's still:")
worse = []; rows = []
for name, w in [("the laugh's still", W)] + [(k, {k: 1.0}) for k in T]:
    Q = lay(P, T, w); a = ang(Q, tri, prs0); b = ang(Q, tri2, prs1); n0, n1 = int((a > 90).sum()), int((b > 90).sum()); rows.append((name, n0, n1, float(a.max()), float(b.max())))
    if n1 > n0: worse.append(name)
print("   shapes read: %d (and the laugh's still). With a count over 0 today or with the swap:" % len(T))
for name, n0, n1, m0, m1 in rows:
    if n0 or n1: print("     %-22s %d -> %d   (greatest %.1f -> %.1f)" % (name, n0, n1, m0, m1))
print("   all others: 0 -> 0. Shapes whose count is greater with the swap: %s" % (worse or "none"))
print("   the greatest angle is greater with the swap by over 1.0 degree in: %s" % ([(n, round(m0, 1), round(m1, 1)) for n, n0, n1, m0, m1 in rows if m1 > m0 + 1.0] or "none"))
b0 = rowB(P, T, tri, inb, grp, N); b1 = rowB(P, T, tri2, inb, grp, N)
print("F5: row B on rough, %d points: stored normals over 20 degrees off the laugh's own surface: today %d (greatest %.1f, unrounded %.4f; median %.1f), with the swap %d (greatest %.1f, unrounded %.4f; median %.1f); bar: no more than 2 and no greater than 55.6" % (b0[3], b0[0], b0[1], b0[1], b0[2], b1[0], b1[1], b1[1], b1[2]))
if out is None: print("no file written."); raise SystemExit(0)
os.makedirs(out, exist_ok=True); raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); bin0 = 20 + jl + 8
head = [n for n in G["nodes"] if n.get("name") == "head"][0]; pr = G["meshes"][head["mesh"]]["primitives"][0]; ac = G["accessors"][pr["indices"]]; bv = G["bufferViews"][ac["bufferView"]]
assert ac["componentType"] == 5123 and "sparse" not in ac; at = bin0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
for t, new in ((TA, NEW[0]), (TB, NEW[1])): struct.pack_into("<3H", raw, at + 6 * t, *new)
dst = "%s/vince-head.rough.glb" % out; open(dst, "wb").write(bytes(raw)); shutil.copyfile("%s/vince-head.film.glb" % pair, "%s/vince-head.film.glb" % out)
old = open(src, "rb").read(); new = open(dst, "rb").read(); diff = [i for i in range(len(old)) if old[i] != new[i]] if len(old) == len(new) else None
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
print("F2: rough %d -> %d bytes; bytes that differ %s, the first at %s and the last at %s; the 12 bytes of triangles 4022 and 4023 stand at %d to %d; outside them %s; sha256 after %s" % (len(old), len(new), None if diff is None else len(diff), diff[0] if diff else None, diff[-1] if diff else None, at + 6 * TA, at + 6 * TB + 5, None if diff is None else sum(1 for i in diff if not at + 6 * TA <= i <= at + 6 * TB + 5), sha(dst)))
print("F2: film %d bytes, sha256 before %s, in the out folder %s: %s" % (os.path.getsize("%s/vince-head.film.glb" % out), sha("%s/vince-head.film.glb" % pair), sha("%s/vince-head.film.glb" % out), "the same" if sha("%s/vince-head.film.glb" % pair) == sha("%s/vince-head.film.glb" % out) else "NOT the same"))
g2 = LT.load(dst); print("the made file read back: triangles 4022 %s and 4023 %s; places that differ %d; shapes whose rows differ %d; triangles that differ %d" % (g2["tri"][TA].tolist(), g2["tri"][TB].tolist(), int((g2["P"] != P).any(1).sum()), sum(1 for k in T if (g2["T"][k] != T[k]).any()), int((g2["tri"] != tri).any(1).sum())))
