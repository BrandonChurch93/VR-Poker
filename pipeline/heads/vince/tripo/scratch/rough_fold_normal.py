#!/usr/bin/env python3
"""The make "rough fold normal" (bars: rough_fold_normal.bars.txt, W1 to W11; the lead's B5620 (3)).
   python3 -B rough_fold_normal.py <placed pair folder> <spec json: shapes> <first make's rough file>               the sums, writes nothing
   python3 -B rough_fold_normal.py <placed pair folder> <spec json: shapes> <first make's rough file> <out folder>  the ONE make, then W2 and W3 on it
The change, in the rough head file alone: (1) the first make's swap: triangles 4022 [1689, 1776, 1767] and 4023 [1689, 1767, 1870]
become [1776, 1767, 1870] and [1776, 1870, 1689]; (2) row 1776 of NORMAL becomes 1689's and 1767's stored normals, each of length 1,
mixed at 1776's share along the side 1689 - 1767 at rest and made of length 1, written as three 4-byte floats. Nothing else; film is
copied as it is. The band, the sides, the angles and row B's count are read as rough_fold_swap.py reads them (the first builder's
fold_pair.py's way: at_still.parts, lip_teeth_row.load). W1 here is the sum; the row itself is read by the test on the make."""
import hashlib, json, os, shutil, struct, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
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
pair, specf, first = sys.argv[1:4]; out = sys.argv[4] if len(sys.argv) > 4 else None; W = json.load(open(specf))["shapes"]; K, EA, EB = 1776, 1689, 1767
def deg(a, b): return float(np.degrees(np.arccos(np.clip(float((unit(np.asarray(a, float)) * unit(np.asarray(b, float))).sum()), -1, 1))))
def where(src, key):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in G["nodes"] if n.get("name") == "head"][0]; pr = G["meshes"][head["mesh"]]["primitives"][0]; i = pr["indices"] if key == "indices" else pr["attributes"][key]; ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]
    assert "sparse" not in ac and not bv.get("byteStride"), key; return raw, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0), ac, i
src = "%s/vince-head.rough.glb" % pair; g = LT.load(src); P, T, tri = g["P"], g["T"], g["tri"]; inb, pt = band(g); grp = pt["grp"]; N = normals(src)
assert tri[TA].tolist() == OLD[0] and tri[TB].tolist() == OLD[1], "the two triangles are not as the bars name them"
tri2 = tri.copy(); tri2[TA] = NEW[0]; tri2[TB] = NEW[1]
print("placed rough %s: %d bytes, sha256 %s" % (src, os.path.getsize(src), hashlib.sha256(open(src, "rb").read()).hexdigest()))
d = P[EB].astype(float) - P[EA]; t = float(np.dot(P[K].astype(float) - P[EA], d) / np.dot(d, d)); n64 = unit((1 - t) * unit(N[EA].astype(float)) + t * unit(N[EB].astype(float))); n32 = np.array(n64, "<f4")
raw0, atT, acT, _ = where(src, "TANGENT"); tan = np.frombuffer(raw0, "<f4", 4, atT + 16 * K)
print("THE NORMAL: 1776's share along the side 1689 - 1767 at rest %.4f; 1689's stored normal (%.4f, %.4f, %.4f), 1767's (%.4f, %.4f, %.4f); mixed and made of length 1: (%.6f, %.6f, %.6f); as 4-byte floats (%.8f, %.8f, %.8f), bytes %s" % (t, *unit(N[EA]), *unit(N[EB]), *n64, *n32, n32.tobytes().hex()))
print("W3 by the sum: its length %.8f (bar: 1 within 0.000001); off the normal named %.5f degrees (bar: within 0.01); from 1776's stored normal (%.4f, %.4f, %.4f), bytes %s: %.2f degrees (bar: 45.8 within 0.1); its dot with 1776's tangent (%.3f, %.3f, %.3f, %.0f): %.4f (the stored normal's: %.4f), no bar" % (float(np.linalg.norm(n32.astype(float))), deg(n32, n64), *N[K], np.array(N[K], "<f4").tobytes().hex(), deg(n32, N[K]), *tan, float(np.dot(n32.astype(float), tan[:3])), float(np.dot(N[K], tan[:3]))))
N2 = N.copy(); N2[K] = n32.astype(float)
def laugh(tr, tag):
    prs = sides(tr, inb, grp); a0 = ang(P, tr, prs); a1 = ang(lay(P, T, W), tr, prs); w = int(a1.argmax())
    print("W1 by the sum, %s: %d sides; over 90 degrees %d at rest, %d at the laugh; over 60: %d, %d; over 20: %d, %d; the greatest at the laugh %.1f (unrounded %.4f) between triangles %d and %d" % (tag, len(prs), (a0 > 90).sum(), (a1 > 90).sum(), (a0 > 60).sum(), (a1 > 60).sum(), (a0 > 20).sum(), (a1 > 20).sum(), a1[w], a1[w], prs[w][0], prs[w][1]))
laugh(tri, "today"); laugh(tri2, "with the swap (the normal does not enter this sum)"); print("   the bar: 0 over 90 at the laugh and the greatest 44.9 or less where 167.0 stood")
def rowB_each(tr, NN):
    Q = lay(P, T, W); f = cross(Q, tr); own = np.zeros_like(P)
    for k in range(3): np.add.at(own, grp[tr[:, k]], f)
    b = np.nonzero(inb)[0]; off = np.degrees(np.arccos(np.clip((unit(NN[b]) * unit(own[grp[b]])).sum(1), -1, 1))); return b, off
for tag, tr, NN in (("today", tri, N), ("the first make (the swap alone)", tri2, N), ("this make (the swap and the normal)", tri2, N2)):
    b, off = rowB_each(tr, NN); o = np.argsort(-off)[:3]
    print("W4 by the sum, %s: %d points; stored normals over 20 degrees off the laugh's own surface at %d; greatest %.1f (unrounded %.4f); median %.1f; the three greatest: %s; 1776 reads %.1f" % (tag, len(b), (off > 20).sum(), off.max(), off.max(), np.median(off), "; ".join("%d %.1f" % (b[j], off[j]) for j in o), off[list(b).index(K)]))
print("   the bar: no more than today's 2 points and no greater than today's 55.6")
if out is None: print("no file written."); raise SystemExit(0)
os.makedirs(out, exist_ok=True); raw = bytearray(open(src, "rb").read()); _, atI, acI, _ = where(src, "indices"); _, atN, acN, iN = where(src, "NORMAL")
assert acI["componentType"] == 5123 and acN["componentType"] == 5126 and acN["type"] == "VEC3" and iN == 12 and bytes(raw[atN + 12 * K:atN + 12 * K + 12]) == np.array(N[K], "<f4").tobytes()
for tt, new in ((TA, NEW[0]), (TB, NEW[1])): struct.pack_into("<3H", raw, atI + 6 * tt, *new)
raw[atN + 12 * K:atN + 12 * K + 12] = n32.tobytes()
dst = "%s/vince-head.rough.glb" % out; open(dst, "wb").write(bytes(raw)); shutil.copyfile("%s/vince-head.film.glb" % pair, "%s/vince-head.film.glb" % out)
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
def against(tag, other, allowed):
    old = open(other, "rb").read(); new = open(dst, "rb").read(); diff = [i for i in range(len(old)) if old[i] != new[i]] if len(old) == len(new) else None
    outside = None if diff is None else [i for i in diff if not any(a <= i < a + 12 for a in allowed)]
    print("W2, against %s (sha256 %s): %d -> %d bytes; bytes that differ %s (at %s); outside the bytes the bar names (%s): %s" % (tag, sha(other), len(old), len(new), None if diff is None else len(diff), diff, ", ".join("%d to %d" % (a, a + 11) for a in allowed), None if outside is None else len(outside)))
against("the placed rough", src, [atI + 6 * TA, atN + 12 * K]); against("the first make's rough", first, [atN + 12 * K]); print("   sha256 of the made rough %s" % sha(dst))
print("W2: film %d bytes, sha256 before %s, in the out folder %s: %s" % (os.path.getsize("%s/vince-head.film.glb" % out), sha("%s/vince-head.film.glb" % pair), sha("%s/vince-head.film.glb" % out), "the same" if sha("%s/vince-head.film.glb" % pair) == sha("%s/vince-head.film.glb" % out) else "NOT the same"))
g2 = LT.load(dst); M = normals(dst); ch = np.nonzero((M != N).any(1))[0]
print("the made file read back: triangles 4022 %s and 4023 %s; places that differ %d; shapes whose rows differ %d; triangles that differ %d; rows of NORMAL that differ %s; row 1776 (%.8f, %.8f, %.8f)" % (g2["tri"][TA].tolist(), g2["tri"][TB].tolist(), int((g2["P"] != P).any(1).sum()), sum(1 for k in T if (g2["T"][k] != T[k]).any()), int((g2["tri"] != tri).any(1).sum()), ch.tolist(), *M[K]))
print("W3 on the made file: length %.8f; off the normal named %.5f degrees; from the one it replaces %.2f degrees" % (float(np.linalg.norm(M[K])), deg(M[K], n64), deg(M[K], N[K])))
