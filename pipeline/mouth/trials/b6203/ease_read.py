#!/usr/bin/env python3
"""ease_read.py (B6203; WORDS and BARS pushed first). Reads by file alone; writes nothing but its print (and, for `px`, nothing).
  ease_read.py rim <tag> <head.glb>        the count of tests/scene.sal.lip-rim.test.ts's rule (a) again, by part mark
  ease_read.py cmp <tagA> <A.glb> <tagB> <B.glb>   the two files side by side, accessor by accessor, read through (sparse lists too), bit for bit
  ease_read.py px <A.png> <B.png>          the px that differ between two stills of one size"""
import sys, json, struct, hashlib, numpy as np
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
NAMES = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "the hollow"}
class G:
    def __init__(s, path):
        fb = open(path, "rb").read(); s.n = len(fb); s.sha = hashlib.sha256(fb).hexdigest(); nj = struct.unpack("<I", fb[12:16])[0]; s.J = json.loads(fb[20:20 + nj]); s.b = fb[20 + nj + 8:]
    def acc(s, i):
        J, b = s.J, s.b; a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]
        if "bufferView" in a:
            bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride", 0); w = np.dtype(ct).itemsize * nc
            if st and st != w: raw = np.stack([np.frombuffer(b, ct, nc, o + k * st) for k in range(n)]).copy()
            else: raw = np.frombuffer(b, ct, n * nc, o).reshape(n, nc).copy()
        else: raw = np.zeros((n, nc), ct)
        if "sparse" in a:
            sp = a["sparse"]; ib = J["bufferViews"][sp["indices"]["bufferView"]]; vb = J["bufferViews"][sp["values"]["bufferView"]]
            idx = np.frombuffer(b, CT[sp["indices"]["componentType"]], sp["count"], ib.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
            raw[idx] = np.frombuffer(b, ct, sp["count"] * nc, vb.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(-1, nc)
        return raw
    def head(s):
        for m in s.J["meshes"]:
            tn = m.get("extras", {}).get("targetNames", [])
            if "jawOpen" not in tn: continue
            for p in m["primitives"]:
                mat = s.J["materials"][p["material"]].get("name", "") if "material" in p else ""
                if "clay_head" in mat: return m, p, tn
        raise SystemExit("no clay_head with jawOpen")
def rim(tag, path):
    g = G(path); m, p, tn = g.head(); P = g.acc(p["attributes"]["POSITION"]).astype(float); T = g.acc(p["indices"]).astype(int).reshape(-1, 3); dj = g.acc(p["targets"][tn.index("jawOpen")]["POSITION"]).astype(float)
    part = np.rint(g.acc(p["attributes"]["_PART"])[:, 0]).astype(int); mi = m.get("extras", {}).get("mouthInside", {}); first = len(P) - int(mi["points"])
    print(f"==== rim, {tag}: {path}: {g.n:,} B, sha256 {g.sha[:16]}; {len(P):,} rows, {len(T):,} triangles, {len(tn)} shapes; the piece's rows {first}..{len(P) - 1} ({mi.get('triangles')} triangles, {mi.get('points')} points by the file's record)")
    zone = (np.abs(P[:, 0]) < 0.036) & (P[:, 1] > -0.098) & (P[:, 1] < -0.0815) & (P[:, 2] > 0.025)
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = E[zone[E[:, 0]] & zone[E[:, 1]]]; E = np.unique(np.sort(E, axis=1), axis=0); mm = np.linalg.norm(dj[E[:, 0]] - dj[E[:, 1]], axis=1) * 1000
    print(f"   rows in the box {int(zone.sum())}; edges {len(E)}; the longest {mm.max():.3f} mm; over 3.0 mm: {int((mm > 3.0).sum())}; over 2.5 mm: {int((mm > 2.5).sum())}")
    pa, pb = part[E[:, 0]], part[E[:, 1]]
    for k in sorted(set(zip(pa.tolist(), pb.tolist()))):
        s = (pa == k[0]) & (pb == k[1]); print(f"   {NAMES.get(k[0])} to {NAMES.get(k[1])}: {int(s.sum())} edges, the longest {mm[s].max():.3f} mm, over 3.0 mm: {int((mm[s] > 3.0).sum())}")
    for i in np.argsort(-mm)[:6]: print(f"   rows {E[i][0]} to {E[i][1]} (marks {part[E[i][0]]}, {part[E[i][1]]}): {mm[i]:.4f} mm" + ("  OVER 3.0" if mm[i] > 3.0 else ""))
    for a, c in ((25687, 25694), (25699, 25706), (25711, 25718)):
        if max(a, c) < len(P): print(f"   named: rows {a} to {c}: {np.linalg.norm(dj[a] - dj[c]) * 1000:.4f} mm; steps {np.round(dj[a] * 1000, 4).tolist()} and {np.round(dj[c] * 1000, 4).tolist()} mm; marks {part[a]}, {part[c]}")
def cmp(ta, pa_, tb, pb_):
    A, B = G(pa_), G(pb_); print(f"==== cmp: {ta}: {A.n:,} B, sha256 {A.sha[:16]} | {tb}: {B.n:,} B, sha256 {B.sha[:16]} ({B.n - A.n:+,} B)")
    for k in ("meshes", "materials", "nodes", "textures", "images", "accessors", "bufferViews", "skins", "animations"):
        print(f"   {k}: {len(A.J.get(k, []))} | {len(B.J.get(k, []))}", end=";")
    print(); print(f"   draws: {sum(len(m['primitives']) for m in A.J['meshes'])} | {sum(len(m['primitives']) for m in B.J['meshes'])}")
    def img(g, i):
        im = g.J["images"][i]; bv = g.J["bufferViews"][im["bufferView"]]; return hashlib.sha256(g.b[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]).hexdigest()[:12], bv["byteLength"]
    ia = [img(A, i) for i in range(len(A.J.get("images", [])))]; ib = [img(B, i) for i in range(len(B.J.get("images", [])))]
    print(f"   images whose bytes differ: {[(i, A.J['images'][i].get('name'), ia[i][1], ib[i][1]) for i in range(min(len(ia), len(ib))) if ia[i] != ib[i]]}")
    (ma, pa, na), (mb, pb, nb) = A.head(), B.head(); Pa = A.acc(pa["attributes"]["POSITION"]); Pb = B.acc(pb["attributes"]["POSITION"]); print(f"   the head's draw: rows {len(Pa):,} | {len(Pb):,}; shapes {len(na)} | {len(nb)}; shapes in one alone: {sorted(set(na) ^ set(nb))}")
    if len(Pa) != len(Pb): print("   the rows' counts differ: no row-by-row read"); return
    Pm = Pa.astype(float); zone = (np.abs(Pm[:, 0]) < 0.036) & (Pm[:, 1] > -0.098) & (Pm[:, 1] < -0.0815) & (Pm[:, 2] > 0.025); part = np.rint(A.acc(pa["attributes"]["_PART"])[:, 0]).astype(int)
    def rows(x, y): return np.where((x.view(np.uint8).reshape(len(x), -1) != y.view(np.uint8).reshape(len(y), -1)).any(1))[0] if x.shape == y.shape and x.dtype == y.dtype else None
    nd = 0
    for k in sorted(set(pa["attributes"]) | set(pb["attributes"])):
        if k not in pa["attributes"] or k not in pb["attributes"]: print(f"   attribute {k}: in one alone"); nd += 1; continue
        r = rows(A.acc(pa["attributes"][k]), B.acc(pb["attributes"][k]))
        if r is None: print(f"   attribute {k}: another type or size"); nd += 1
        elif len(r): print(f"   attribute {k}: {len(r)} rows differ ({int(zone[r].sum())} in the test's box; by part {dict(zip(*[x.tolist() for x in np.unique(part[r], return_counts=True)]))}); first {r[:8].tolist()}"); nd += 1
    ta_, tb_ = A.acc(pa["indices"]), B.acc(pb["indices"]); same_idx = ta_.shape == tb_.shape and (ta_.astype(int) == tb_.astype(int)).all(); print(f"   the index list: {'the same' if same_idx else 'DIFFERS'} ({len(ta_) // 3:,} | {len(tb_) // 3:,} triangles)"); nd += 0 if same_idx else 1
    ds = 0
    for nm in na:
        if nm not in nb: continue
        for key in sorted(set(pa["targets"][na.index(nm)]) | set(pb["targets"][nb.index(nm)])):
            xa = pa["targets"][na.index(nm)].get(key); xb = pb["targets"][nb.index(nm)].get(key)
            if xa is None or xb is None: print(f"   shape {nm} {key}: in one alone"); ds += 1; continue
            x, y = A.acc(xa), B.acc(xb); r = rows(x, y)
            if r is None: print(f"   shape {nm} {key}: another type or size"); ds += 1
            elif len(r):
                ds += 1; far = np.linalg.norm(x[r].astype(float) - y[r].astype(float), axis=1) * 1000
                print(f"   shape {nm} {key}: {len(r)} rows differ ({int(zone[r].sum())} in the test's box; by part {dict(zip(*[v.tolist() for v in np.unique(part[r], return_counts=True)]))}); the greatest difference {far.max():.4f} mm; rows {r[:10].tolist()}{' ...' if len(r) > 10 else ''}")
                if len(r) <= 4:
                    for q in r: print(f"      row {q} (mark {part[q]}): {np.round(x[q].astype(float) * 1000, 4).tolist()} -> {np.round(y[q].astype(float) * 1000, 4).tolist()} mm, moved {np.linalg.norm(x[q].astype(float) - y[q].astype(float)) * 1000:.4f} mm")
    print(f"   attributes that differ: {nd}; shapes' lists that differ: {ds} of {len(na)}")
    ja = dict(A.J); jb = dict(B.J)
    def flat(o, pre=""):
        out = {}
        if isinstance(o, dict):
            for k, v in o.items(): out.update(flat(v, f"{pre}/{k}"))
        elif isinstance(o, list):
            for k, v in enumerate(o): out.update(flat(v, f"{pre}/{k}"))
        else: out[pre] = o
        return out
    fa, fb = flat(ja), flat(jb); dk = sorted(k for k in set(fa) | set(fb) if fa.get(k, "<none>") != fb.get(k, "<none>")); print(f"   json fields that differ: {len(dk)}")
    for k in dk[:14]: print(f"      {k}: {str(fa.get(k, '<none>'))[:60]} | {str(fb.get(k, '<none>'))[:60]}")
    same_bin = A.b == B.b; print(f"   the bin: {'the same bytes' if same_bin else ('the same length, ' + str(int((np.frombuffer(A.b, np.uint8) != np.frombuffer(B.b, np.uint8)).sum())) + ' bytes differ') if len(A.b) == len(B.b) else 'another length'}")
def px(a, b):
    from PIL import Image
    x = np.asarray(Image.open(a).convert("RGB")).astype(int); y = np.asarray(Image.open(b).convert("RGB")).astype(int)
    print(f"==== px: {a} (sha256 {hashlib.sha256(open(a, 'rb').read()).hexdigest()[:16]}) against {b} (sha256 {hashlib.sha256(open(b, 'rb').read()).hexdigest()[:16]}): {x.shape[1]} x {x.shape[0]} | {y.shape[1]} x {y.shape[0]}")
    if x.shape != y.shape: print("   the sizes differ: no count"); return
    d = np.abs(x - y).max(2); n = int((d > 0).sum()); print(f"   px that differ: {n} of {d.size}; by over 2 of 255: {int((d > 2).sum())}; the greatest step {int(d.max())} of 255")
    if n: ys, xs = np.nonzero(d); print(f"   their box: x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; by step 1..3: {int(((d > 0) & (d <= 3)).sum())}, 4..15: {int(((d > 3) & (d <= 15)).sum())}, 16 and over: {int((d > 15).sum())}")
if __name__ == "__main__":
    {"rim": rim, "cmp": cmp, "px": px}[sys.argv[1]](*sys.argv[2:])
