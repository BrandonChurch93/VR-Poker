#!/usr/bin/env python3
"""rim_edges.py (B6198; WORDS_b6198.md pushed first): by file alone. The count of tests/scene.sal.lip-rim.test.ts's rule B1705 (3)(a) done again, by part mark.
No lay, no draw, no build; writes nothing."""
import sys, json, struct, hashlib, shutil, numpy as np
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def read(path, want):
    fb = open(path, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith(want), (path, sha[:16]); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]
    def acc(i):
        a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]
        if "bufferView" in a:
            bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0); raw = np.frombuffer(b, ct, n * nc, o).reshape(n, nc).copy()
        else: raw = np.zeros((n, nc), ct)
        if "sparse" in a:
            s = a["sparse"]; ib = J["bufferViews"][s["indices"]["bufferView"]]; vb = J["bufferViews"][s["values"]["bufferView"]]; idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], ib.get("byteOffset", 0) + s["indices"].get("byteOffset", 0))
            raw[idx] = np.frombuffer(b, ct, s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
        return raw
    for m in J["meshes"]:
        tn = m.get("extras", {}).get("targetNames", [])
        if "jawOpen" not in tn: continue
        for p in m["primitives"]:
            mat = J["materials"][p["material"]].get("name", "") if "material" in p else ""
            if "clay_head" not in mat: continue
            P = acc(p["attributes"]["POSITION"]).astype(float); T = acc(p["indices"]).astype(int).reshape(-1, 3); dj = acc(p["targets"][tn.index("jawOpen")]["POSITION"]).astype(float); part = np.rint(acc(p["attributes"]["_PART"])[:, 0]).astype(int)
            mi = m.get("extras", {}).get("mouthInside", {}); first = len(P) - int(mi["points"])
            print(f"{path}: {len(fb):,} B, sha256 {sha[:16]}; mesh '{m.get('name')}', material '{mat}', {len(m['primitives'])} primitive(s): {len(P):,} rows, {len(T):,} triangles; the piece's rows {first}..{len(P) - 1}; part marks and counts {dict(zip(*[x.tolist() for x in np.unique(part, return_counts=True)]))}; marks on the piece's rows {sorted(set(part[first:].tolist()))}, on the rows before it {sorted(set(part[:first].tolist()))}")
            print(f"   the piece's own record in the file (extras.mouthInside): " + "; ".join(f"{k}: {str(v)[:150]}" for k, v in mi.items() if k not in ("loopPoints",)))
            return P, T, dj, part, first
    raise SystemExit("no clay_head with jawOpen")
NAMES = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "the hollow"}
def count(tag, path, want):
    P, T, dj, part, first = read(path, want); zone = (np.abs(P[:, 0]) < 0.036) & (P[:, 1] > -0.098) & (P[:, 1] < -0.0815) & (P[:, 2] > 0.025)
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = E[zone[E[:, 0]] & zone[E[:, 1]]]; E = np.unique(np.sort(E, axis=1), axis=0); mm = np.linalg.norm(dj[E[:, 0]] - dj[E[:, 1]], axis=1) * 1000
    print(f"==== {tag}: THE TEST'S COUNT AGAIN: rows in the zone {int(zone.sum())} (by part {dict(zip(*[x.tolist() for x in np.unique(part[zone], return_counts=True)]))}); edges {len(E)}, the longest {mm.max():.3f} mm ({mm.max():.2f} as the test rounds), over 3.0 mm: {int((mm > 3.0).sum())}")
    pa, pb = part[E[:, 0]], part[E[:, 1]]
    for k in sorted(set(zip(pa.tolist(), pb.tolist()))):
        s = (pa == k[0]) & (pb == k[1]); print(f"   edges of a row marked {k[0]} ({NAMES.get(k[0], '?')}) and a row marked {k[1]} ({NAMES.get(k[1], '?')}): {int(s.sum())}, the longest {mm[s].max():.3f} mm, over 3.0 mm: {int((mm[s] > 3.0).sum())}, over 2.5 mm: {int((mm[s] > 2.5).sum())}")
    for i in np.where(mm > 3.0)[0]:
        a, b = E[i]; print(f"   OVER: rows {a} and {b}: {mm[i]:.3f} mm (over by {mm[i] - 3.0:.3f})")
        for r in (a, b): print(f"      row {r}: a piece row: {bool(r >= first)} (the piece's row {r - first}); marked {part[r]} ({NAMES.get(part[r], '?')}); at rest {np.round(P[r] * 1000, 2).tolist()} mm; its jawOpen step {np.round(dj[r] * 1000, 3).tolist()} mm (length {np.linalg.norm(dj[r]) * 1000:.3f})")
        tri = np.where(((T == a).any(1)) & ((T == b).any(1)))[0]; print(f"      triangles holding the edge: {tri.tolist()}; their third rows {[int(x) for t in tri for x in T[t] if x not in (a, b)]} (marks {[int(part[x]) for t in tri for x in T[t] if x not in (a, b)]}; steps' lengths {[round(float(np.linalg.norm(dj[x]) * 1000), 3) for t in tri for x in T[t] if x not in (a, b)]} mm)")
    g = zone & (part == 4)
    if g.any():
        st = np.linalg.norm(dj[g], axis=1) * 1000; y = P[g, 1] * 1000; rows = np.where(g)[0]; print(f"   the rows marked 4 in the zone: {int(g.sum())} (rows {rows.min()}..{rows.max()}); their jawOpen steps' lengths: least {st.min():.3f}, middle {np.median(st):.3f}, greatest {st.max():.3f} mm; by rest height: " + "; ".join(f"y {lo}..{lo + 4} mm: {int(((y >= lo) & (y < lo + 4)).sum())} rows, steps {st[(y >= lo) & (y < lo + 4)].min():.2f}..{st[(y >= lo) & (y < lo + 4)].max():.2f}" for lo in range(-98, -80, 4) if ((y >= lo) & (y < lo + 4)).any()))
        s4 = (pa == 4) & (pb == 4); srt = np.argsort(-mm[s4])[:8]; print(f"   the eight longest edges of two rows marked 4: " + "; ".join(f"{E[s4][i][0]}-{E[s4][i][1]} {mm[s4][i]:.3f}" for i in srt))
        sk = zone & (part == 0); print(f"   the skin's rows (marked 0) in the zone: {int(sk.sum())}; their jawOpen steps' lengths: least {np.linalg.norm(dj[sk], axis=1).min() * 1000:.3f}, greatest {np.linalg.norm(dj[sk], axis=1).max() * 1000:.3f} mm")
    return P, T, dj, part, first, E, mm
print(f"rim_edges.py: root {shutil.disk_usage('/').free // 2**20} MB, shared memory {shutil.disk_usage('/dev/shm').free // 2**20} MB")
P, T, dj, part, first, E, mm = count("Sal's film, tip 0743e0b4e (blob b0697561)", "/dev/shm/mi/b6198/sal.film.glb", "a461f884fc73ff3e")
his = {(25699, 25706): 3.195, (25687, 25694): 3.178}; got = {(int(a), int(b)): round(float(m), 3) for (a, b), m in zip(E, mm) if m > 3.0}; s0 = (part[E[:, 0]] == 0) & (part[E[:, 1]] == 0)
print(f"rim_edges.py: HIS COUNT AGAINST THIS PRINT: part 0: his 271 edges, longest 2.762, 0 over; this print {int(s0.sum())} edges, longest {mm[s0].max():.3f}, {int((mm[s0] > 3.0).sum())} over; the edges over 3.0 mm: his {his}; this print {got}: {'HOLDS' if got == his and int(s0.sum()) == 271 and round(float(mm[s0].max()), 3) == 2.762 and int((mm[s0] > 3.0).sum()) == 0 else 'DOES NOT HOLD as worded'}")
# the least change: for each over edge, moving ONE of its rows' step toward the other's along their difference by (excess) brings it to 3.0; what other edges in the zone that row holds and what they would read
for (a, b) in got:
    d = dj[a] - dj[b]; L = np.linalg.norm(d); ex = L * 1000 - 3.0
    for mv, other in ((a, b), (b, a)):
        for give in (ex + 0.005, ex + 0.25):
            new = dj.copy(); new[mv] = dj[mv] - (dj[mv] - dj[other]) / L * give / 1000; hold = E[(E == mv).any(1)]; m2 = np.linalg.norm(new[hold[:, 0]] - new[hold[:, 1]], axis=1) * 1000; m1 = np.linalg.norm(dj[hold[:, 0]] - dj[hold[:, 1]], axis=1) * 1000
            allT = np.where((T == mv).any(1))[0]; nb = np.unique(T[allT]); nb = nb[nb != mv]; far = np.linalg.norm(new[nb] - new[mv], axis=1).max() * 1000; far0 = np.linalg.norm(dj[nb] - dj[mv], axis=1).max() * 1000
            print(f"   BY SUM, nothing changed: row {mv}'s jawOpen step eased by {give:.3f} mm toward row {other}'s: the edge reads {np.linalg.norm(new[a] - new[b]) * 1000:.3f} mm; row {mv}'s {len(hold)} edges in the zone: the longest before {m1.max():.3f}, after {m2.max():.3f} mm, over 3.0 after: {int((m2 > 3.0).sum())}; over all its {len(nb)} neighbours in the file (in the zone or not) the longest before {far0:.3f}, after {far:.3f} mm")
count("Sal's rough, the same tip (blob f7e0655d)", "/dev/shm/mi/b5888/tip.rough.glb", "b59581fc60e6c303")
print("rim_edges.py: a read by file alone; nothing built, laid, drawn or changed")
