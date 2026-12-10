#!/usr/bin/env python3
"""The make "rough fold point" (bars: rough_fold_point.bars.txt; the lead's B5681 (2), B5641 (4)).
   python3 -B rough_fold_point.py <placed pair folder> <spec json: shapes> <way (a)'s rough>               the sums on the placed file, writes nothing
   python3 -B rough_fold_point.py <placed pair folder> <spec json: shapes> <way (a)'s rough> <out folder>  the ONE make, then A1 to A6 read back from it
The change, in the rough head file alone: ONE point more in the head's draw, laid after the last (7439): a copy of point 1776 in POSITION,
COLOR_0, _PART, TEXCOORD_1 and in every shape; its TEXCOORD_0 on the line from 1689's to 1767's at 1776's share along that side at rest; its
NORMAL the 12 bytes way (a) wrote at 1776; its TANGENT 1689's and 1767's stored tangents mixed at that share, the normal's share taken out,
length 1, fourth number +1. Triangles 4022 and 4023 become [7439, 1767, 1870] and [7439, 1870, 1689]. Rows 1776 are the placed's. The file's
parts are laid again in their order, each at a multiple of 4; the words at its head are written again with the new counts, places and
lengths. Before anything is changed the placed file is taken apart and laid again unchanged and must come back byte for byte. Film is copied
as it is. The band, the sides, the angles and row B are read as rough_fold_normal.py reads them (points of one place taken as one)."""
import copy, hashlib, json, os, shutil, struct, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
TA, TB = 4022, 4023; OLD = ([1689, 1776, 1767], [1689, 1767, 1870]); K, EA, EB, EC = 1776, 1689, 1767, 1870
SZ = {5126: 4, 5121: 1, 5123: 2, 5125: 4, 5120: 1, 5122: 2}; NC = {"VEC2": 2, "VEC3": 3, "VEC4": 4, "SCALAR": 1}
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def deg(a, b): return float(np.degrees(np.arccos(np.clip(float((unit(np.asarray(a, float)) * unit(np.asarray(b, float))).sum()), -1, 1))))
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
def apart(raw):
    assert raw[:4] == b"glTF"; jl = struct.unpack_from("<I", raw, 12)[0]; assert raw[16:20] == b"JSON"; js = raw[20:20 + jl]; J = json.loads(js); b0 = 20 + jl + 8; bl = struct.unpack_from("<I", raw, 20 + jl)[0]
    assert raw[20 + jl + 4:b0] == b"BIN\x00" and b0 + bl == len(raw) == struct.unpack_from("<I", raw, 8)[0] and len(J["buffers"]) == 1
    return J, js, [bytes(raw[b0 + v.get("byteOffset", 0):b0 + v.get("byteOffset", 0) + v["byteLength"]]) for v in J["bufferViews"]], raw[b0:]
def words(J, ascii_):
    s = json.dumps(J, separators=(",", ":"), ensure_ascii=ascii_).encode(); return s + b" " * (-len(s) % 4)
def laid(J, parts, ascii_):
    """the parts in the order they stand in, each at a multiple of 4; J's places and lengths are written to match"""
    order = sorted(range(len(parts)), key=lambda i: J["bufferViews"][i].get("byteOffset", 0)); out = bytearray()
    for i in order:
        out += b"\0" * (-len(out) % 4); v = J["bufferViews"][i]
        if "byteOffset" in v or len(out): v["byteOffset"] = len(out)
        v["byteLength"] = len(parts[i]); out += parts[i]
    out += b"\0" * (-len(out) % 4); J["buffers"][0]["byteLength"] = len(out); js = words(J, ascii_)
    return struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(out), b"BIN\0") + bytes(out)
def headof(J):
    h = [n for n in J["nodes"] if n.get("name") == "head"][0]; m = J["meshes"][h["mesh"]]; return m["primitives"][0], m["extras"]["targetNames"]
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
def rows(raw_parts, J, name, n):
    pr, _ = headof(J); a = J["accessors"][pr["attributes"][name]]; return np.frombuffer(raw_parts[a["bufferView"]], "<f4", a["count"] * n).reshape(-1, n)
def reads(src, tag):
    """row A and row B on a file, as rough_fold_normal.py sums them"""
    g = LT.load(src); P, T, tri = g["P"], g["T"], g["tri"]; inb, pt = band(g); grp = pt["grp"]; J, _, parts, _ = apart(open(src, "rb").read()); N = rows(parts, J, "NORMAL", 3).astype(float)
    prs = sides(tri, inb, grp); a0 = ang(P, tri, prs); a1 = ang(lay(P, T, W), tri, prs); w = int(a1.argmax())
    print("row A by the sum, %s: the band %d points, %d sides; over 90 degrees %d at rest, %d at the laugh; over 60: %d, %d; over 20: %d, %d; the greatest at the laugh %.1f (unrounded %.4f) between triangles %d and %d" % (tag, int(inb.sum()), len(prs), (a0 > 90).sum(), (a1 > 90).sum(), (a0 > 60).sum(), (a1 > 60).sum(), (a0 > 20).sum(), (a1 > 20).sum(), a1[w], a1[w], prs[w][0], prs[w][1]))
    Q = lay(P, T, W); f = cross(Q, tri); own = np.zeros_like(P)
    for k in range(3): np.add.at(own, grp[tri[:, k]], f)
    b = np.nonzero(inb)[0]; off = np.degrees(np.arccos(np.clip((unit(N[b]) * unit(own[grp[b]])).sum(1), -1, 1))); o = np.argsort(-off)[:4]; rd = lambda k: ("%.1f (unrounded %.4f)" % (off[list(b).index(k)], off[list(b).index(k)])) if k in b else "not in the band"
    print("row B by the sum, %s: %d points; stored normals over 20 degrees off the laugh's own surface at %d; greatest %.1f (unrounded %.4f); median %.1f; the four greatest: %s; 1776 reads %s; %d reads %s; the place of %d is taken as point %d's" % (tag, len(b), (off > 20).sum(), off.max(), off.max(), np.median(off), "; ".join("%d %.1f" % (b[j], off[j]) for j in o), rd(K), len(P) - 1, rd(len(P) - 1) if len(P) - 1 != K else "", len(P) - 1, grp[len(P) - 1]))
pair, specf, waya = sys.argv[1:4]; out = sys.argv[4] if len(sys.argv) > 4 else None; W = json.load(open(specf))["shapes"]
src = "%s/vince-head.rough.glb" % pair; raw = open(src, "rb").read(); J0, js0, parts0, bin0 = apart(raw)
print("placed rough %s: %d bytes, sha256 %s" % (src, len(raw), hashlib.sha256(raw).hexdigest()))
ASC = [a for a in (True, False) if laid(copy.deepcopy(J0), parts0, a) == raw]
print("THE FILE TAKEN APART AND LAID AGAIN UNCHANGED: %d parts, the words at its head %d B; it comes back byte for byte: %s" % (len(parts0), len(js0), "YES" if ASC else "NO"))
assert ASC, "the placed file does not come back byte for byte: the tool stops, nothing is made"; ASC = ASC[0]
pr, names = headof(J0); at = pr["attributes"]; ACC = J0["accessors"]; n0 = ACC[at["POSITION"]]["count"]; NP = n0
assert sorted(at) == ["COLOR_0", "NORMAL", "POSITION", "TANGENT", "TEXCOORD_0", "TEXCOORD_1", "_PART"] and n0 == 7439 and len(pr["targets"]) == 68 == len(names), (sorted(at), n0)
uses = {}
for a in ACC:
    for v in ([a["bufferView"]] if "bufferView" in a else []) + ([a["sparse"]["indices"]["bufferView"], a["sparse"]["values"]["bufferView"]] if "sparse" in a else []): uses[v] = uses.get(v, 0) + 1
def own(a, view, n_bytes, off=0): assert uses[view] == 1 and off == 0 and not J0["bufferViews"][view].get("byteStride") and len(parts0[view]) == n_bytes, (a, view, n_bytes, len(parts0[view]))
P = rows(parts0, J0, "POSITION", 3); N = rows(parts0, J0, "NORMAL", 3); TG = rows(parts0, J0, "TANGENT", 4); UV = rows(parts0, J0, "TEXCOORD_0", 2)
ai = ACC[pr["indices"]]; assert ai["componentType"] == 5123 and uses[ai["bufferView"]] == 1 and ai.get("byteOffset", 0) == 0; tri = np.frombuffer(parts0[ai["bufferView"]], "<u2", ai["count"]).reshape(-1, 3)
assert tri[TA].tolist() == OLD[0] and tri[TB].tolist() == OLD[1], "the two triangles are not as the bars name them"
d = P[EB].astype(float) - P[EA]; t = float(np.dot(P[K].astype(float) - P[EA], d) / np.dot(d, d)); n64 = unit((1 - t) * unit(N[EA].astype(float)) + t * unit(N[EB].astype(float))); n32 = np.array(n64, "<f4")
Jw, _, partsw, _ = apart(open(waya, "rb").read()); nw = rows(partsw, Jw, "NORMAL", 3)[K]; assert nw.tobytes() == n32.tobytes(), "way (a)'s row 1776 of NORMAL is not the mix summed here"
uv64 = (1 - t) * UV[EA].astype(float) + t * UV[EB].astype(float); uv32 = np.array(uv64, "<f4")
tm = (1 - t) * TG[EA, :3].astype(float) + t * TG[EB, :3].astype(float); t64 = unit(tm - n32.astype(float) * float(np.dot(tm, n32.astype(float)))); t32 = np.array(list(t64) + [1.0], "<f4")
print("THE POINT, number %d: 1776's share along the side 1689 - 1767 at rest %.6f (the bars' 0.5337)" % (NP, t))
print("   TEXCOORD_0: 1689's (%.8f, %.8f), 1767's (%.8f, %.8f), mixed (%.8f, %.8f); as 4-byte floats (%.8f, %.8f), bytes %s; 1776's own (%.8f, %.8f); the bars' forecast (0.71610, 0.09030): off by (%+.6f, %+.6f)" % (*UV[EA], *UV[EB], *uv64, *uv32, uv32.tobytes().hex(), *UV[K], uv32[0] - 0.71610, uv32[1] - 0.09030))
print("   NORMAL: way (a)'s 12 bytes at row 1776, %s = (%.8f, %.8f, %.8f); the mix summed here gives the same bytes: YES; 1776's placed row (%.4f, %.4f, %.4f) stays" % (nw.tobytes().hex(), *nw, *N[K]))
print("   TANGENT: 1689's stored (%.4f, %.4f, %.4f, %.0f), 1767's (%.4f, %.4f, %.4f, %.0f); mixed (%.6f, %.6f, %.6f); the normal's share taken out, length 1: (%.6f, %.6f, %.6f); as 4-byte floats (%.8f, %.8f, %.8f, %.0f), bytes %s; from 1776's stored tangent %.2f degrees, from way (a)'s written one %.2f" % (*TG[EA], *TG[EB], *tm, *t64, *t32, t32.tobytes().hex(), deg(t32[:3], TG[K, :3]), deg(t32[:3], rows(partsw, Jw, "TANGENT", 4)[K, :3])))
print("   by the sum: the tangent's length %.8f (bar: 1 within 0.000001); its dot with the normal as 4-byte floats %.8f (bar: under 0.001 in size); fourth number %+.0f" % (float(np.linalg.norm(t32[:3].astype(float))), float(np.dot(t32[:3].astype(float), n32.astype(float))), t32[3]))
reads(src, "the placed rough"); reads(waya, "way (a)'s rough")
if out is None: print("no file written."); raise SystemExit(0)
# ---- the ONE make
J = copy.deepcopy(J0); parts = list(parts0); A2 = J["accessors"]; moved, still_, none_ = [], [], []
new_row = {"POSITION": None, "COLOR_0": None, "_PART": None, "TEXCOORD_1": None, "NORMAL": n32.tobytes(), "TEXCOORD_0": uv32.tobytes(), "TANGENT": t32.tobytes()}
for name, i in at.items():
    a = A2[i]; k = SZ[a["componentType"]] * NC[a["type"]]; assert "sparse" not in a; own(name, a["bufferView"], k * n0, a.get("byteOffset", 0)); v = a["bufferView"]
    row = new_row[name] if new_row[name] is not None else parts0[v][k * K:k * K + k]; assert len(row) == k; parts[v] = parts0[v] + row; a["count"] = n0 + 1
for name, tg in zip(names, pr["targets"]):
    assert list(tg) == ["POSITION"]; a = A2[tg["POSITION"]]; assert a["count"] == n0 and a["componentType"] == 5126 and a["type"] == "VEC3"; a["count"] = n0 + 1
    if "sparse" not in a: assert "bufferView" not in a; none_.append(name); continue
    assert "bufferView" not in a; s = a["sparse"]; iv, vv = s["indices"]["bufferView"], s["values"]["bufferView"]; assert s["indices"]["componentType"] == 5123
    own(name, iv, 2 * s["count"], s["indices"].get("byteOffset", 0)); own(name, vv, 12 * s["count"], s["values"].get("byteOffset", 0)); idx = np.frombuffer(parts0[iv], "<u2"); assert (np.diff(idx.astype(int)) > 0).all() and idx.max() < n0
    j = np.nonzero(idx == K)[0]
    if len(j) == 0: still_.append(name); continue
    j = int(j[0]); parts[iv] = parts0[iv] + struct.pack("<H", NP); parts[vv] = parts0[vv] + parts0[vv][12 * j:12 * j + 12]; s["count"] += 1; moved.append(name)
tb = bytearray(parts0[ai["bufferView"]]); struct.pack_into("<3H", tb, 6 * TA, NP, EB, EC); struct.pack_into("<3H", tb, 6 * TB, NP, EC, EA); parts[ai["bufferView"]] = bytes(tb)
made = laid(J, parts, ASC); os.makedirs(out, exist_ok=True); dst = "%s/vince-head.rough.glb" % out; open(dst, "wb").write(made); shutil.copyfile("%s/vince-head.film.glb" % pair, "%s/vince-head.film.glb" % out)
print("THE MAKE: %s written: %d bytes, sha256 %s; shapes that hold a row for 1776 and now one for %d: %d; shapes that hold none for either: %d of the kind that holds rows only for points moved and %d that hold no row at all (%s)" % (dst, len(made), hashlib.sha256(made).hexdigest(), NP, len(moved), len(still_), len(none_), ", ".join(none_)))
# ---- read back from the made file alone
Jm, jsm, pm, _ = apart(open(dst, "rb").read()); prm, namesm = headof(Jm); Am = Jm["accessors"]
print("A1: the made rough %d B (bar: 3,540,620 B, no byte more or less; the placed %d B and %d); the head's draw %d points (bar 7,440), %d triangles (bar 12,646), %d shapes (bar 68); the words at its head %d B (placed %d B)" % (len(made), len(raw), len(made) - len(raw), Am[prm["attributes"]["POSITION"]]["count"], Am[prm["indices"]]["count"] // 3, len(prm["targets"]), len(jsm), len(js0)))
fp, fo = "%s/vince-head.film.glb" % pair, "%s/vince-head.film.glb" % out
print("A1: film %d bytes, sha256 placed %s, in the out folder %s: %s" % (os.path.getsize(fo), sha(fp), sha(fo), "the same" if open(fp, "rb").read() == open(fo, "rb").read() else "NOT the same"))
bad = []; sizes = {}
for name, i in at.items():
    a0, am = ACC[i], Am[prm["attributes"][name]]; k = SZ[a0["componentType"]] * NC[a0["type"]]; sizes[name] = k; assert prm["attributes"][name] == i
    if pm[am["bufferView"]][:k * n0] != parts0[a0["bufferView"]] or len(pm[am["bufferView"]]) != k * (n0 + 1): bad.append(name)
print("A2: attributes whose rows 0 to 7438 are not the placed's bytes: %d %s (of %d: %s)" % (len(bad), bad, len(at), ", ".join("%s %d B" % (k, v) for k, v in sizes.items())))
def dense(Jx, px, a):
    D = np.zeros((a["count"], 3), "<f4")
    if "sparse" in a: s = a["sparse"]; D[np.frombuffer(px[s["indices"]["bufferView"]], "<u2", s["count"])] = np.frombuffer(px[s["values"]["bufferView"]], "<f4", 3 * s["count"]).reshape(-1, 3)
    return D
badS, badP, mv = [], [], 0
for name, t0, t1 in zip(names, pr["targets"], prm["targets"]):
    D0, D1 = dense(J0, parts0, ACC[t0["POSITION"]]), dense(Jm, pm, Am[t1["POSITION"]])
    if D1[:n0].tobytes() != D0.tobytes(): badS.append(name)
    if D1[NP].tobytes() != D0[K].tobytes(): badP.append(name)
    mv += bool(D0[K].any()) or ("sparse" in ACC[t0["POSITION"]] and K in np.frombuffer(parts0[ACC[t0["POSITION"]]["sparse"]["indices"]["bufferView"]], "<u2"))
print("A2: shapes whose moves of points 0 to 7438 are not the placed's bytes: %d %s (of %d). A3: shapes in which %d's move is not 1776's bytes: %d %s; shapes that hold a row for 1776: %d, none: %d" % (len(badS), badS, len(names), NP, len(badP), badP, mv, len(names) - mv))
trm = np.frombuffer(pm[Am[prm["indices"]]["bufferView"]], "<u2").reshape(-1, 3); dt = np.nonzero((trm != tri).any(1))[0]
print("A2: triangles that differ from the placed's: %s; 4022 %s, 4023 %s; triangles that name 1776 now: %s" % (dt.tolist(), trm[TA].tolist(), trm[TB].tolist(), ", ".join("%d %s" % (k, trm[k].tolist()) for k in np.nonzero((trm == K).any(1))[0])))
touched = set(Am[i]["bufferView"] for i in prm["attributes"].values()) | {Am[prm["indices"]]["bufferView"]}
for t1 in prm["targets"]:
    a = Am[t1["POSITION"]]
    if "sparse" in a: touched |= {a["sparse"]["indices"]["bufferView"], a["sparse"]["values"]["bufferView"]}
oth = [i for i in range(len(pm)) if i not in touched]; print("A2: parts the head's draw does not name: %d of %d; of them not the placed's bytes: %d. Parts the head's draw names: %d; of them changed in length: %d (the 7 attributes and 2 for each shape that moves 1776), changed in bytes and not in length: %d (the triangles' list)" % (len(oth), len(pm), sum(pm[i] != parts0[i] for i in oth), len(touched), sum(len(pm[i]) != len(parts0[i]) for i in touched), sum(len(pm[i]) == len(parts0[i]) and pm[i] != parts0[i] for i in touched)))
def walk(a, b, path, o):
    if isinstance(a, dict) and isinstance(b, dict) and a.keys() == b.keys():
        for k in a: walk(a[k], b[k], path + [k], o)
    elif isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        for i, (x, y) in enumerate(zip(a, b)): walk(x, y, path + [i], o)
    elif a != b: o.append(path)
dj = []; walk(J0, Jm, [], dj); kinds = {}
for p in dj: kinds[p[-1] if p[0] != "buffers" else "buffers.byteLength"] = kinds.get(p[-1] if p[0] != "buffers" else "buffers.byteLength", 0) + 1
print("A2: the words at the head differ from the placed's at %d places, by the kind of word: %s; places of any other kind: %d" % (len(dj), ", ".join("%s %d" % kv for kv in sorted(kinds.items())), sum(v for k, v in kinds.items() if k not in ("count", "byteOffset", "byteLength", "buffers.byteLength"))))
R = lambda nm, n: rows(pm, Jm, nm, n)
same = [nm for nm in ("POSITION", "COLOR_0", "_PART", "TEXCOORD_1") if pm[Am[prm["attributes"][nm]]["bufferView"]][sizes[nm] * NP:] == parts0[ACC[at[nm]]["bufferView"]][sizes[nm] * K:sizes[nm] * (K + 1)]]
uvm, nm_, tgm = R("TEXCOORD_0", 2)[NP], R("NORMAL", 3)[NP], R("TANGENT", 4)[NP]
print("A3: row %d read back: the bytes of row 1776 in %s (bar: POSITION, COLOR_0, _PART, TEXCOORD_1); TEXCOORD_0 (%.8f, %.8f), off the bars' (0.71610, 0.09030) by (%+.7f, %+.7f) (bar: within 0.00001 each); NORMAL bytes %s, way (a)'s: %s; TANGENT (%.8f, %.8f, %.8f, %+.1f): length %.8f (bar: 1 within 0.000001), dot with the NORMAL %.8f (bar: under 0.001 in size), off the rule summed again in 8-byte floats %.5f degrees (bar: within 0.01)" % (NP, ", ".join(same), *uvm, uvm[0] - 0.71610, uvm[1] - 0.09030, nm_.tobytes().hex(), "the same" if nm_.tobytes() == nw.tobytes() else "NOT the same", *tgm, float(np.linalg.norm(tgm[:3].astype(float))), float(np.dot(tgm[:3].astype(float), nm_.astype(float))), deg(tgm[:3], t64)))
print("A3: rows 1776 of NORMAL and TANGENT read back: NORMAL %s, TANGENT %s" % ("the placed's bytes" if R("NORMAL", 3)[K].tobytes() == N[K].tobytes() else "NOT the placed's", "the placed's bytes" if R("TANGENT", 4)[K].tobytes() == TG[K].tobytes() else "NOT the placed's"))
TGm, Nm = R("TANGENT", 4).astype(float), R("NORMAL", 3).astype(float); print("   over all %d rows of the made head's draw: the greatest dot of a tangent with its normal in size %.8f, the greatest length off 1 %.8f, fourth numbers not +1: %d" % (len(TGm), np.abs((TGm[:, :3] * Nm).sum(1)).max(), np.abs(np.linalg.norm(TGm[:, :3], axis=1) - 1).max(), int((TGm[:, 3] != 1).sum())))
reads(dst, "THE MAKE (A5, A6)"); print("   the bars: A5 0 over 90 at the laugh and the greatest 44.9 at one decimal; A6 over 20 at 2 points, no more; 1776 no higher than 37.1; the greatest no greater than 55.6; %d reads 10.0 within 0.1" % NP)
