#!/usr/bin/env python3
"""pair_film.py <tree> (B5895; written after ask_sal.out, whose film line was not asked and read other than I expected: one pair of the tip's film
head, piece row 26178 on head row 6769, is parted by 34 shapes). A read by files alone of that one pair: what stands near the piece row at rest, which
triangles hold the two rows, and by sum over the curves of Sal's row files the pair's greatest gap at any tick. Writes nothing; draws nothing."""
import sys, json, struct, base64, numpy as np
from scipy.spatial import cKDTree
C = sys.argv[1]; CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
fb = open(f"{C}/public/assets/men/sal-head.film.glb", "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]
def acc(i):
    a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]
    if "bufferView" in a:
        bv = J["bufferViews"][a["bufferView"]]; raw = np.frombuffer(b, ct, n * nc, bv.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(n, nc).copy()
    else: raw = np.zeros((n, nc), ct)
    if "sparse" in a:
        s = a["sparse"]; ib = J["bufferViews"][s["indices"]["bufferView"]]; vb = J["bufferViews"][s["values"]["bufferView"]]
        idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], ib.get("byteOffset", 0) + s["indices"].get("byteOffset", 0))
        raw[idx] = np.frombuffer(b, ct, s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
    return raw.astype(float)
hm = max((m for m in J["meshes"] if m.get("extras", {}).get("targetNames")), key=lambda m: J["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"]); p = hm["primitives"][0]
P = acc(p["attributes"]["POSITION"]) * 1000; names = list(hm["extras"]["targetNames"]); S = [acc(t["POSITION"]) * 1000 for t in p["targets"]]; first = len(P) - int(hm["extras"]["mouthInside"]["points"])
F = acc(p["indices"]).astype(int).reshape(-1, 3); PR, HR = 26178, 6769
print(f"film head: {len(P):,} points, piece rows {first}..{len(P) - 1}, {len(F):,} triangles, primitives {len(hm['primitives'])}")
print(f"piece row {PR} at rest (mm): {np.round(P[PR], 3).tolist()}; head row {HR}: {np.round(P[HR], 3).tolist()}; apart {np.linalg.norm(P[PR] - P[HR]):.5f} mm")
t = cKDTree(P[:first]); near = t.query_ball_point(P[PR], 1.0); print(f"head rows within 1 mm of piece row {PR} at rest: {len(near)}: {[(int(h), round(float(np.linalg.norm(P[h] - P[PR])), 4)) for h in sorted(near, key=lambda h: np.linalg.norm(P[h] - P[PR]))]}")
tp = cKDTree(P[first:]); nearp = [first + q for q in tp.query_ball_point(P[PR], 1.0) if first + q != PR]; print(f"other piece rows within 1 mm of it at rest: {len(nearp)}: {[(int(q), round(float(np.linalg.norm(P[q] - P[PR])), 4)) for q in nearp]}")
for q in nearp[:6]:
    g = [(names[i], round(float(np.linalg.norm(S[i][q] - S[i][PR])), 3)) for i in range(len(names)) if np.linalg.norm(S[i][q] - S[i][PR]) > 1e-3]; print(f"   piece row {q} against piece row {PR}: shapes that part them by over 0.001 mm: {len(g)}{': ' + str(g[:6]) if g else ''}")
for h in sorted(near, key=lambda h: np.linalg.norm(P[h] - P[PR]))[:4]:
    g = [i for i in range(len(names)) if np.linalg.norm(S[i][h] - S[i][PR]) > 1e-3]; print(f"   head row {h} against piece row {PR}: shapes that part them by over 0.001 mm: {len(g)}" + (f": {[(names[i], round(float(np.linalg.norm(S[i][h] - S[i][PR])), 3)) for i in g]}" if len(g) <= 4 else ""))  # the names: added after the first run (pair_film.out), pushed before the second
tr = F[(F == PR).any(1)]; th = F[(F == HR).any(1)]; print(f"triangles holding piece row {PR}: {len(tr)}, their other rows: {sorted(set(tr.ravel().tolist()) - {PR})}; triangles holding head row {HR}: {len(th)}, their other rows: {sorted(set(th.ravel().tolist()) - {HR})}")
pp = np.arange(first, len(P)); d, j = t.query(P[pp]); on = d < 1e-3; pr = pp[on]; print(f"the 70 pairs' piece rows: {int(pr.min())}..{int(pr.max())}; is {PR} beside them in the list: rows {[int(x) for x in pr if abs(int(x) - PR) <= 3]}")
mv = [(names[i], round(float(np.linalg.norm(S[i][PR])), 3), round(float(np.linalg.norm(S[i][HR])), 3)) for i in range(len(names)) if np.linalg.norm(S[i][HR] - S[i][PR]) > 1.0]; print(f"shapes parting the pair by over 1 mm, with (piece row's step, head row's step) mm: {mv}")
I = json.load(open(f"{C}/public/faces/index.json")); Dv = {names[i]: S[i][HR] - S[i][PR] for i in range(len(names)) if np.linalg.norm(S[i][HR] - S[i][PR]) > 1e-6}; best = (0.0, None, 0); over1 = 0; n = 0; ticks1 = 0; ticks = 0
for k in sorted(k for k, v in I["rows"].items() if v["man"] == "Sal"):
    R = json.load(open(f"{C}/public/faces/{k}.json")); fr = R["frames"]; v = np.zeros((fr, 3))
    for s, c in R["curves"].items():
        if s in Dv: v += (np.full(fr, c, float) if isinstance(c, int) else np.frombuffer(base64.b64decode(c), np.uint8).astype(float))[:, None] / 255 * Dv[s][None]
    g = np.linalg.norm(v, axis=1); n += 1; ticks += fr; ticks1 += int((g > 1.0).sum()); over1 += int(g.max() > 1.0)
    if g.max() > best[0]: best = (float(g.max()), k, int(np.argmax(g)), R["kind"], fr)
print(f"by sum over the rows' curves alone (the player's own adding in code is not in this sum): Sal's rows {n}, ticks {ticks:,}; the pair's greatest gap {best[0]:.3f} mm on row {best[1]} ({best[3]}, {best[4]} frames) at tick {best[2]}; rows where it goes over 1 mm: {over1}; ticks over 1 mm: {ticks1:,}")
print("pair_film.py: a read alone; nothing built, drawn or changed")
