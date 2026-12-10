#!/usr/bin/env python3
"""sal_band.py (B5918; WORDS_b5918.md pushed first): by files alone. Rest places and each shape's own stored step at weight 1 on VT102f (Vince, carried),
Sal's rough head of the tip and Sal's film head of the tip. No pose, no lay, no draw, no build; writes nothing."""
import sys, json, struct, hashlib, re, shutil, numpy as np
from scipy.spatial import cKDTree
VT = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; SR = "/dev/shm/mi/b5888/tip.rough.glb"; SF = "/dev/shm/mi/b5918/sal.film.glb"; REC = "/dev/shm/mi/gap/lin2.laugh.rows.npy"; ASK = "/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5895/ask_sal.out"
EPS = 1e-3; OVER = 0.05; CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def load(path, want):
    fb = open(path, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith(want), (path, sha[:16]); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]
    def acc(i):
        a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]
        if "bufferView" in a:
            bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0); assert not bv.get("byteStride") or bv["byteStride"] == np.dtype(ct).itemsize * nc; raw = np.frombuffer(b, ct, n * nc, o).reshape(n, nc).copy()
        else: raw = np.zeros((n, nc), ct)
        if "sparse" in a:
            s = a["sparse"]; ib = J["bufferViews"][s["indices"]["bufferView"]]; vb = J["bufferViews"][s["values"]["bufferView"]]; idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], ib.get("byteOffset", 0) + s["indices"].get("byteOffset", 0))
            raw[idx] = np.frombuffer(b, ct, s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
        return raw
    hm = max((m for m in J["meshes"] if m.get("extras", {}).get("targetNames")), key=lambda m: J["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"]); p = hm["primitives"][0]; P = acc(p["attributes"]["POSITION"]).astype(float) * 1000
    T = acc(p["indices"]).astype(int).reshape(-1, 3); first = len(P) - int(hm["extras"]["mouthInside"]["points"]); pt = (T >= first).all(1); mix = (T >= first).any(1) & ~pt
    print(f"{path}: sha256 {sha[:16]}; '{hm.get('name')}': {len(P):,} points, {len(T):,} triangles in {len(hm['primitives'])} primitive(s); the piece: rows {first}..{len(P) - 1} ({len(P) - first} points), {int(pt.sum())} triangles of piece rows alone (numbers {int(np.where(pt)[0].min())}..{int(np.where(pt)[0].max())}), {int(mix.sum())} triangles of piece and head rows; mouthInside keys {sorted(hm['extras']['mouthInside'])}")
    return dict(P=P, T=T, first=first, pt=pt, names=list(hm["extras"]["targetNames"]), S=[acc(t["POSITION"]).astype(float) * 1000 for t in p["targets"]])
print(f"sal_band.py: root {shutil.disk_usage('/').free // 2**20} MB, shared memory {shutil.disk_usage('/dev/shm').free // 2**20} MB"); V = load(VT, "20dd89b6b85da7e3"); R = load(SR, "b59581fc60e6c303"); F = load(SF, "a461f884fc73ff3e")
c0 = V["T"][43156].tolist() == [24484, 24483, 24253]; print(f"sal_band.py: the check: VT102f's triangle 43156 has rows {V['T'][43156].tolist()} (RESULT_tri.md: 24484, 24483, 24253): {'MET' if c0 else 'NOT MET'}")
if not c0: print("sal_band.py: the check is NOT MET: the read is void"); sys.exit(0)
rec = np.load(REC); band = np.array(list(range(43120, 43157)) + [43085, 43059, 43060, 43061]); loc = lambda H: H["T"][H["pt"]] - H["first"]; lv, lf, lr = loc(V), loc(F), loc(R)
same_f = lv.shape == lf.shape and (lv == lf).all(); same_r = lv.shape == lr.shape and (lv == lr).all(); print(f"sal_band.py: 1. the piece's triangle list counted from its own first row: VT102f against Sal's film: {'THE SAME LIST' if same_f else 'NOT the same'} ({len(lv)} and {len(lf)} triangles, {len(V['P']) - V['first']} and {len(F['P']) - F['first']} points); against Sal's rough: {'the same list' if same_r else 'NOT the same'} ({len(lr)} triangles, {len(R['P']) - R['first']} points)")
print(f"   the band's {len(band)} triangles are all of piece rows alone on VT102f: {bool(V['pt'][band].all())}; their rows {len(np.unique(V['T'][band]))}, of them in the record's {len(rec)}: {int(np.isin(np.unique(V['T'][band]), rec).sum())}; the record's rows are all piece rows: {bool((rec >= V['first']).all())}")
def pairs(H):  # every head row within EPS of a piece row at rest
    first = H["first"]; P = H["P"]; near = cKDTree(P[:first]).query_ball_point(P[first:], EPS); out = [(first + i, sorted(q, key=lambda h: np.linalg.norm(P[h] - P[first + i]))) for i, q in enumerate(near) if q]; return out
def lip(H, h):  # upper or lower, by which roll shape steps the head row more
    iu, il = H["names"].index("mouthRollUpper"), H["names"].index("mouthRollLower"); u, l = np.linalg.norm(H["S"][iu][h]), np.linalg.norm(H["S"][il][h]); return "upper lip" if u > l else ("lower lip" if l > u else "neither roll steps it")
asked = {}
for ln in open(ASK):
    m = re.match(r"\s+(\w+): (?:\d+ pair\(s\)|gap at weight 1).*?the rows' files: (listed by \d+ rows(?:; greatest \d+/255 = [\d.]+ on row \S+)?)", ln)
    if m: asked[m.group(1)] = m.group(2)
bandF = None
if same_f:
    tloc = np.cumsum(V["pt"]) - 1; bandF_T = np.where(F["pt"])[0][tloc[band]]; bandF = np.unique(F["T"][bandF_T]); recF = rec - V["first"] + F["first"]; okc = set(bandF.tolist()) == set(recF.tolist()) | set((np.unique(V["T"][band]) - V["first"] + F["first"]).tolist())
    L = np.linalg.norm(F["P"][F["T"][bandF_T]] - F["P"][F["T"][bandF_T]][:, [1, 2, 0]], axis=2); LV = np.linalg.norm(V["P"][V["T"][band]] - V["P"][V["T"][band]][:, [1, 2, 0]], axis=2)
    print(f"sal_band.py: 2. the band carried to Sal's film piece row for row: triangles {int(bandF_T.min())}..{int(bandF_T.max())} ({len(bandF_T)}), rows {len(bandF)} ({int(bandF.min())}..{int(bandF.max())}); the record's 42 carried: rows {int(recF.min())}..{int(recF.max())}; the carried triangles' sides at rest on Sal's film (mm): least {L.min():.2f}, middle {np.median(L):.2f}, greatest {L.max():.2f}, over 30 mm {int((L > 30).sum())} of {L.size} (on VT102f at rest: least {LV.min():.2f}, middle {np.median(LV):.2f}, greatest {LV.max():.2f}, over 30 mm {int((LV > 30).sum())})")
else: print("sal_band.py: 2. the lists are not the same: the band cannot be carried row for row; asked by place alone below")
for tag, H in (("Sal's rough", R), ("Sal's film", F)):
    pr = pairs(H); two = [(p, q) for p, q in pr if len(q) > 1]; names, S, P = H["names"], H["S"], H["P"]; print(f"==== {tag}: piece rows standing on a head row at rest (under 0.001 mm): {len(pr)}; of them on two or more head rows: {len(two)}: {[(int(p), [int(h) for h in q]) for p, q in two][:6]}")
    rim = np.array([p for p, _ in pr]); inb = (lambda p: bool(np.isin(p, bandF))) if (bandF is not None and H is F) else (lambda p: None); bt = cKDTree(F["P"][bandF]) if bandF is not None else None
    print(f"   the rim's rows by lip (by which roll shape steps the head row under them more): " + ", ".join(f"{k} {v}" for k, v in zip(*np.unique([lip(H, q[0]) for _, q in pr], return_counts=True))) + (f"; rim rows that are rows of the carried band: {int(np.isin(rim, bandF).sum())} of {len(rim)}" if H is F and bandF is not None else ""))
    for mode, pick in (("every head row under a piece row", lambda i, p, q: q), ("the head row the piece row parts from least on that shape", lambda i, p, q: [min(q, key=lambda h: np.linalg.norm(S[i][h] - S[i][p]))])):
        res = []
        for i, s in enumerate(names):
            hit = [(p, h, float(np.linalg.norm(S[i][h] - S[i][p]))) for p, q in pr for h in pick(i, p, q)]; hit = [x for x in hit if x[2] > OVER]
            if hit: res.append((s, hit))
        print(f"   pairing by {mode}: shapes that part a pair by over {OVER} mm at weight 1: {len(res)} of {len(names)}")
        for s, hit in sorted(res, key=lambda x: -max(h[2] for h in x[1])):
            prs = np.array(sorted(set(p for p, _, _ in hit))); lp = dict(zip(*np.unique([lip(H, h) for _, h, _ in hit], return_counts=True))); w = max(hit, key=lambda x: x[2]); line = f"      {s}: {len(hit)} pair(s), greatest {w[2]:.4f} mm (piece row {w[0]}, head row {w[1]}); by lip {lp}"
            if bt is not None: dn = bt.query(P[prs])[0]; line += f"; nearest row of the carried band at rest: least {dn.min():.2f}, middle {np.median(dn):.2f}, greatest {dn.max():.2f} mm" + (f"; piece rows that ARE rows of the carried band: {int(np.isin(prs, bandF).sum())} of {len(prs)}" if H is F else "")
            line += f"; the rows' files (ask_sal.out, tree bfa3d3fa): {asked.get(s, 'not in that print')}"; print(line if len(hit) > 2 or len(res) <= 6 else line.replace("      ", "      (one or two pairs) "))
    if H is R:
        for p, h in ((6479, 3378), (6481, 3401)):
            i = names.index("sal_laughUpperLip"); line = f"   THE TWO POINTS: piece row {p} on head row {h}: at rest {np.round(P[p], 2).tolist()} mm, {np.linalg.norm(P[p] - P[h]):.4f} mm apart; sal_laughUpperLip parts them {np.linalg.norm(S[i][h] - S[i][p]):.4f} mm; {lip(H, h)} (mouthRollUpper steps the head row {np.linalg.norm(S[names.index('mouthRollUpper')][h]):.2f} mm, mouthRollLower {np.linalg.norm(S[names.index('mouthRollLower')][h]):.2f} mm)"
            if bt is not None: d, j = bt.query(P[p]); line += f"; the nearest row of the band carried to Sal's film: {d:.2f} mm (film row {int(bandF[j])}, at rest {np.round(F['P'][bandF[j]], 2).tolist()}); the nearest film piece row of any kind {cKDTree(F['P'][F['first']:]).query(P[p])[0]:.2f} mm"
            print(line)
        print(f"   Sal's rough and film heads in one frame: head rows' box rough {np.round(P[:H['first']].min(0), 1).tolist()}..{np.round(P[:H['first']].max(0), 1).tolist()}, film {np.round(F['P'][:F['first']].min(0), 1).tolist()}..{np.round(F['P'][:F['first']].max(0), 1).tolist()} mm")
print("sal_band.py: a read by files alone; no pose, no lay, no draw; nothing built, placed or changed")
