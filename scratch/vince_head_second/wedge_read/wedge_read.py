#!/usr/bin/env python3
"""wedge_read.py: a read by files, no draw, no make (lead's B5620 (3)): what the paler wedge on the lower lip of the rough fold swap's make is.
   python3 -B wedge_read.py <placed rough glb> <made rough glb> <px print of F7> <stills folder of the placed rough> <stills folder of the made rough>
It reads: which bytes and which lists differ between the two files; the two triangles before and after; the four points' stored normals in both
files; the two triangles' own normals before and after at the page's own weights of each still (weights.jsonl beside the stills); what a px in
the middle of the four points is given by each pair of triangles (place, normal, the paint's place, the second paint's place, colour); and, on the
stills already drawn (F7's), under which of the new triangles the px that differ lie. Writes nothing."""
import json, re, struct, sys, hashlib, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT
placed, made, pxprint, sp, sm = sys.argv[1:6]
TA, TB = 4022, 4023
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def deg(a, b): return float(np.degrees(np.arccos(np.clip((unit(a) * unit(b)).sum(-1), -1, 1))))
def read(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in G["nodes"] if n.get("name") == "head"][0]; pr = G["meshes"][head["mesh"]]["primitives"][0]; out = {}
    for k, i in list(pr["attributes"].items()) + [("indices", pr["indices"])]:
        ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = LT.W[ac["type"]]; dt = np.dtype(LT.DT[ac["componentType"]]); st = bv.get("byteStride") or dt.itemsize * w
        at = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
        out[k] = np.array([np.frombuffer(raw, dt, w, at + j * st) for j in range(ac["count"])]).astype(float)
        if ac.get("normalized"): out[k] = out[k] / np.iinfo(dt).max
    out["ntargets"] = len(pr.get("targets", [])); out["tkeys"] = sorted({k for t in pr.get("targets", []) for k in t}); return raw, G, out
r0, G0, a0 = read(placed); r1, G1, a1 = read(made)
print("placed rough: %d bytes, sha256 %s" % (len(r0), hashlib.sha256(r0).hexdigest())); print("made rough:   %d bytes, sha256 %s" % (len(r1), hashlib.sha256(r1).hexdigest()))
d = [i for i in range(len(r0)) if r0[i] != r1[i]]; print("bytes that differ: %d, from %d to %d" % (len(d), d[0], d[-1]))
print("1. THE LISTS: " + "; ".join("%s %s" % (k, "the same" if np.array_equal(a0[k], a1[k]) else "%d rows differ" % (a0[k].reshape(len(a0[k]), -1) != a1[k].reshape(len(a1[k]), -1)).any(1).sum()) for k in a0 if k not in ("ntargets", "tkeys")))
print("   the head carries %s; its %d shapes carry %s. NO NORMAL WAS MADE ANEW: the stored normals are the same %d rows in both files." % (", ".join(k for k in a0 if k not in ("ntargets", "tkeys", "indices")), a0["ntargets"], ", ".join(a0["tkeys"]), len(a0["NORMAL"])))
t0 = a0["indices"].reshape(-1, 3).astype(int); t1 = a1["indices"].reshape(-1, 3).astype(int); dt_ = np.nonzero((t0 != t1).any(1))[0]
print("2. THE TRIANGLES that differ: %s; placed %s and %s; made %s and %s" % (dt_.tolist(), t0[TA].tolist(), t0[TB].tolist(), t1[TA].tolist(), t1[TB].tolist()))
I = lambda s_: sorted(int(x) for x in s_); old_d = I(set(t0[TA]) & set(t0[TB])); new_d = I(set(t1[TA]) & set(t1[TB])); four = I(set(t0[TA]) | set(t0[TB]))
print("   the four points %s; the side the two share: placed %s, made %s (the other way across the same four)" % (four, old_d, new_d))
N = a0["NORMAL"]; P = a0["POSITION"]; g = LT.load(placed); T = g["T"]
print("3. THE FOUR POINTS' STORED NORMALS (the same in both files), and how far apart they stand, degrees:")
for i in four: print("   %d: place (%.2f, %.2f, %.2f) mm, normal (%.3f, %.3f, %.3f)" % (i, *(P[i] * 1000), *unit(N[i])))
print("   " + "; ".join("%d-%d %.1f" % (i, j, deg(N[i], N[j])) for a, i in enumerate(four) for j in four[a + 1:]))
print("   in the middle of the side shared: placed (mean of %s) against made (mean of %s): %.1f degrees apart" % (old_d, new_d, deg(N[old_d].sum(0), N[new_d].sum(0))))
def lay(w):
    Q = P.copy()
    for k, v in w.items():
        if k in T: Q = Q + v * T[k]
    return Q
def fn(Q, t): return unit(np.cross(Q[t[1]] - Q[t[0]], Q[t[2]] - Q[t[0]]))
W = {}
for l in open(sm + "/weights.jsonl"):
    j = json.loads(l); W[j["cell"].split("vince_rough_")[1][:-4]] = j["shapes"]
print("4. THE TWO TRIANGLES' OWN NORMALS at the page's weights of each still: the angle between the two (the fold), and each one's angle off the mean of its three stored normals:")
for nm in ("close_rest", "close_laugh", "close_speak_t14"):
    Q = lay(W[nm]); o = [fn(Q, t0[TA]), fn(Q, t0[TB])]; n = [fn(Q, t1[TA]), fn(Q, t1[TB])]
    mo = (Q[old_d[0]] + Q[old_d[1]]) / 2; mn = (Q[new_d[0]] + Q[new_d[1]]) / 2
    print("   %-16s placed: fold %.1f; off its stored normals %.1f and %.1f | made: fold %.1f; off %.1f and %.1f | the two shared sides' middles stand %.2f mm apart" % (nm, deg(o[0], o[1]), deg(o[0], N[t0[TA]].sum(0)), deg(o[1], N[t0[TB]].sum(0)), deg(n[0], n[1]), deg(n[0], N[t1[TA]].sum(0)), deg(n[1], N[t1[TB]].sum(0)), np.linalg.norm(mo - mn) * 1000))
print("5. WHAT THE MIDDLE OF THE FOUR IS GIVEN (the mean over the shared side's two points), placed against made:")
for k in a0:
    if k in ("ntargets", "tkeys", "indices", "POSITION", "NORMAL", "_PART"): continue
    v0 = a0[k][old_d].mean(0); v1 = a0[k][new_d].mean(0)
    print("   %s: placed %s, made %s%s" % (k, np.round(v0, 4).tolist(), np.round(v1, 4).tolist(), "; apart %.4f of the paint's side" % np.linalg.norm(v0 - v1) if k.startswith("TEXCOORD") else ""))
    if k.startswith("TEXCOORD") or k == "COLOR_0": print("      the four points' own: " + "; ".join("%d %s" % (i, np.round(a0[k][i], 4).tolist()) for i in four))
print("   _PART of the four: %s" % a0["_PART"][four].ravel().tolist())
PX = {}
for l in open(pxprint):
    m = re.match(r"\s+(\w+) (\{.*\}) camera", l)
    if m: PX[m.group(1)] = {int(k): v for k, v in json.loads(m.group(2)).items()}
def inside(tr, px, X, Y):
    a, b, c = [np.array(px[i]) for i in tr]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; return (u >= 0) & (v >= 0) & (u + v <= 1)
lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
print("6. ON THE STILLS ALREADY DRAWN (F7's page runs; 1280 x 720; a px is in a triangle when its middle is; Lum is Rec. 709): made less placed")
for nm in ("close_rest", "close_laugh", "close_speak_t14", "seat_rest", "seat_laugh", "seat_speak_t14"):
    A = np.asarray(Image.open("%s/vince_rough_%s.png" % (sp, nm)).convert("RGB")).astype(float); B = np.asarray(Image.open("%s/vince_rough_%s.png" % (sm, nm)).convert("RGB")).astype(float)
    df = np.abs(A - B).max(2); dl = lum(B) - lum(A); Y, X = np.mgrid[0:A.shape[0], 0:A.shape[1]]; X = X + 0.5; Y = Y + 0.5; px = PX[nm]
    nA, nB = inside(t1[TA], px, X, Y), inside(t1[TB], px, X, Y); oA, oB = inside(t0[TA], px, X, Y), inside(t0[TB], px, X, Y); un = nA | nB | oA | oB
    row = "   %-16s px that differ %d (greatest %d); in the four triangles' px %d, beside them %d" % (nm, (df > 0).sum(), df.max(), ((df > 0) & un).sum(), ((df > 0) & ~un).sum())
    for tag, m in (("made %s" % t1[TA].tolist(), nA), ("made %s" % t1[TB].tolist(), nB)):
        row += "\n        %s: %d px, %d differ, made paler by over 3 Lum at %d, darker by over 3 at %d, mean Lum made less placed %+.1f, greatest paler %+.1f, greatest darker %+.1f" % (tag, m.sum(), ((df > 0) & m).sum(), ((dl > 3) & m).sum(), ((dl < -3) & m).sum(), dl[m].mean() if m.any() else 0, dl[m].max() if m.any() else 0, dl[m].min() if m.any() else 0)
    for tag, m in (("placed %s" % t0[TA].tolist(), oA), ("placed %s" % t0[TB].tolist(), oB)):
        row += "\n        %s: %d px (%d of them also in the other placed triangle: the fold laid over itself)" % (tag, m.sum(), (oA & oB).sum())
    sl = oA & ~(nA | nB); row += "\n        the placed %s's px that lie in neither made triangle: %d px, made less placed there: greatest paler %+.1f, greatest darker %+.1f" % (t0[TA].tolist(), sl.sum(), dl[sl].max() if sl.any() else 0, dl[sl].min() if sl.any() else 0)
    bs = (df > 0) & ~un; row += "\n        beside the four triangles' px: greatest paler %+.1f, greatest darker %+.1f" % (dl[bs].max() if bs.any() else 0, dl[bs].min() if bs.any() else 0)
    if nm.startswith("close"):
        row += "\n        the step in Lum across each side of the made two (2 px to one side less 2 px to the other, mean of the size over the side's inner 3/5): "
        for i, j in ((1776, 1870), (1776, 1767), (1767, 1870), (1870, 1689), (1689, 1776), (1689, 1767)):
            a, b = np.array(px[i]), np.array(px[j]); u = (b - a) / np.linalg.norm(b - a); n = np.array([-u[1], u[0]]); sa, sb = [], []
            for f in np.linspace(0.2, 0.8, 13):
                p = a + f * (b - a); q1 = np.floor(p + 2 * n).astype(int); q2 = np.floor(p - 2 * n).astype(int)
                sa.append(abs(lum(B)[q1[1], q1[0]] - lum(B)[q2[1], q2[0]])); sb.append(abs(lum(A)[q1[1], q1[0]] - lum(A)[q2[1], q2[0]]))
            row += "%d-%d made %.1f placed %.1f; " % (i, j, np.mean(sa), np.mean(sb))
    ev = (df > 0) & ~un; row += "\n        all the lower lip's px of the cut: the make paler than the placed by over 3 Lum at %d px, over 8 at %d, over 16 at %d; the greatest %+.1f" % ((dl > 3).sum(), (dl > 8).sum(), (dl > 16).sum(), dl.max())
    print(row)
