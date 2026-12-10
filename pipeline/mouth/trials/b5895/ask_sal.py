#!/usr/bin/env python3
"""ask_sal.py <tree> (B5895 (4) (a) and (d); WORDS_b5895.md pushed before this tool): a read by files alone, on a checked-out tree of bfa3d3fa.
Sal's row files (public/faces) for the weights the rows ask of each shape; the tip's rough head for the pairs of a piece row standing on a head row
at rest and how far each shape parts them at weight 1; the tip's film head the same way as one more read. Writes nothing; draws nothing."""
import sys, json, struct, base64, hashlib, glob, numpy as np
from scipy.spatial import cKDTree
C = sys.argv[1]; EPS = 1e-3; CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def load(path):
    fb = open(path, "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]
    def acc(i):
        a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]; named = None
        if "bufferView" in a:
            bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0); assert not bv.get("byteStride") or bv["byteStride"] == np.dtype(ct).itemsize * nc
            raw = np.frombuffer(b, ct, n * nc, o).reshape(n, nc).copy()
        else: raw = np.zeros((n, nc), ct)
        if "sparse" in a:
            s = a["sparse"]; ib = J["bufferViews"][s["indices"]["bufferView"]]; vb = J["bufferViews"][s["values"]["bufferView"]]
            idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], ib.get("byteOffset", 0) + s["indices"].get("byteOffset", 0))
            raw[idx] = np.frombuffer(b, ct, s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
            if "bufferView" not in a: named = set(idx.tolist())
        return raw.astype(float), named
    hm = max((m for m in J["meshes"] if m.get("extras", {}).get("targetNames")), key=lambda m: J["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"]); p = hm["primitives"][0]
    P = acc(p["attributes"]["POSITION"])[0] * 1000; names = list(hm["extras"]["targetNames"]); T = [acc(t["POSITION"]) for t in p["targets"]]; first = len(P) - int(hm["extras"]["mouthInside"]["points"])
    print(f"{path.replace(C + '/', '')}: {len(fb):,} B, sha256 {hashlib.sha256(fb).hexdigest()[:16]}, git blob {hashlib.sha1(b'blob %d' % len(fb) + bytes(1) + fb).hexdigest()[:8]}; '{hm.get('name')}': {len(P):,} points, piece rows {first}..{len(P) - 1}, shapes {len(names)}, of them sparse without a base {sum(1 for t in T if t[1] is not None)}")
    return {"P": P, "names": names, "S": [t[0] * 1000 for t in T], "named": [t[1] for t in T], "first": first}
# ---- the rows' files
I = json.load(open(f"{C}/public/faces/index.json")); ids = sorted(k for k, v in I["rows"].items() if v["man"] == "Sal"); rows = {}
for k in ids:
    R = json.load(open(f"{C}/public/faces/{k}.json")); assert R["man"] == "Sal" and R["hz"] == 60; n = R["frames"]
    rows[k] = {"kind": R["kind"], "route": R["made"]["route"], "frames": n, "curves": {s: (np.full(n, v, np.uint8) if isinstance(v, int) else np.frombuffer(base64.b64decode(v), np.uint8)) for s, v in R["curves"].items()}}
    assert all(len(c) == n for c in rows[k]["curves"].values()), k
kinds = {}
for r in rows.values(): kinds[(r["kind"], r["route"])] = kinds.get((r["kind"], r["route"]), 0) + 1
print(f"public/faces: index rows {len(I['rows'])}; Sal's {len(ids)}: {dict(sorted(kinds.items()))}; hz 60; shapes listed by any of his rows: {len(set(s for r in rows.values() for s in r['curves']))}")
def run(m):  # the longest run of True
    best = cur = 0
    for x in m: cur = cur + 1 if x else 0; best = max(best, cur)
    return best
def asked(s, kinds_in=None):
    best = None; listing = 0
    for k, r in rows.items():
        if s not in r["curves"] or (kinds_in and r["kind"] not in kinds_in): continue
        listing += 1; c = r["curves"][s]; g = int(c.max())
        if best is None or g > best[0]: best = (g, k, r["kind"], r["route"], int(np.argmax(c)), int((c == g).sum()), run(c == g), int((c >= (g + 1) // 2).sum()) if g else 0, run(c >= (g + 1) // 2) if g else 0, r["frames"])
    if best is None: return f"listed by 0 rows; the rows' files ask weight 0"
    g, k, kind, route, f, n, rn, h, rh, fr = best
    return f"listed by {listing} rows; greatest {g}/255 = {g / 255:.3f} on row {k} ({kind}, {route}; {fr} frames), first at tick {f} ({f / 60:.2f} s); at that weight {n} frames (longest run {rn} = {rn / 60:.2f} s); at half of it or over {h} frames (longest run {rh} = {rh / 60:.2f} s)"
# ---- the heads
out = {}
for tier in ("rough", "film"):
    print(f"==== {tier}"); H = load(f"{C}/public/assets/men/sal-head.{tier}.glb"); P, S, names, first = H["P"], H["S"], H["names"], H["first"]
    pp = np.arange(first, len(P)); d, j = cKDTree(P[:first]).query(P[pp]); on = d < EPS; pr, hr = pp[on], j[on]
    G = np.stack([np.linalg.norm(S[i][hr] - S[i][pr], axis=1) for i in range(len(names))])  # shape x pair, mm at weight 1
    part = [(names[i], int((G[i] > EPS).sum()), float(G[i].max()), [(int(pr[q]), int(hr[q]), round(float(G[i][q]), 3)) for q in np.where(G[i] > EPS)[0]]) for i in range(len(names)) if (G[i] > EPS).any()]
    print(f"   piece rows standing on a head row at rest (under 0.001 mm): {int(on.sum())} pairs; shapes that part a pair by over 0.001 mm at weight 1: {len(part)} of {len(names)}")
    for s, n, g, lst in part: print(f"      {s}: {n} pair(s), greatest {g:.3f} mm; (piece row, head row, mm): {lst[:8]}{' ...' if len(lst) > 8 else ''}; the rows' files: {asked(s)}")
    out[tier] = (H, pr, hr, G)
    if tier != "rough": continue
    PAIRS = ((6479, 3378), (6481, 3401)); print("   (d) shapes that step head row 3378 or 3401 by over 0.5 mm at weight 1:")
    dl = []
    for i, s in enumerate(names):
        st = [float(np.linalg.norm(S[i][h])) for _, h in PAIRS]
        if max(st) <= 0.5: continue
        nm = H["named"][i]; names_piece = [True if nm is None else (r in nm) for r, _ in PAIRS]; gap = [float(np.linalg.norm(S[i][h] - S[i][r])) for r, h in PAIRS]
        dl.append((s, st, names_piece, gap)); print(f"      {s}: head row 3378 steps {st[0]:.3f} mm, 3401 steps {st[1]:.3f} mm; its list names piece row 6479: {names_piece[0]}, 6481: {names_piece[1]}; gap at weight 1: {gap[0]:.3f} and {gap[1]:.3f} mm")
    hit = [x for x in dl if not all(x[2])]; print(f"   (d) of those {len(dl)}, the shapes that do NOT name piece row 6479 or 6481: {len(hit)}: {[x[0] for x in hit]}; shapes of the {len(dl)} that name both and still part a pair by over 0.001 mm: {[x[0] for x in dl if all(x[2]) and max(x[3]) > EPS]}")
    for s, st, npz, gap in hit:
        print(f"      {s}: gap at weight 1 {gap[0]:.3f} and {gap[1]:.3f} mm; the rows' files: {asked(s)}")
        print(f"         spoken (kind line): {asked(s, ('line',))}"); print(f"         laughed and other wordless rows (kinds sound, cue): {asked(s, ('sound', 'cue'))}")
        code = [(f.replace(C + "/", ""), n + 1, l.strip()[:110]) for f in sorted(glob.glob(f"{C}/src/**/*.ts", recursive=True)) if not f.endswith(".tool.ts") for n, l in enumerate(open(f, errors="replace")) if s in l]
        print(f"         the name in src (not *.tool.ts): {len(code)} line(s): {code[:8]}")
    # (a) by sum over the rows' curves: the two pairs' gap at every tick of every row
    Dv = {names[i]: np.stack([S[i][h] - S[i][r] for r, h in PAIRS]) for i in range(len(names)) if max(np.linalg.norm(S[i][h] - S[i][r]) for r, h in PAIRS) > 1e-6}; best = (0.0, None, 0, 0)
    for k, r in rows.items():
        use = [s for s in r["curves"] if s in Dv]
        if not use: continue
        v = sum((r["curves"][s].astype(float) / 255)[:, None, None] * Dv[s][None] for s in use); g = np.linalg.norm(v, axis=2)
        if g.max() > best[0]: f = int(np.argmax(g.max(1))); best = (float(g.max()), k, f, g[f].tolist())
    print(f"   (a) by sum, the rows' curves alone, every tick of every row of Sal's: shapes with a step between the pairs' rows over 1e-6 mm: {sorted(Dv)}; rows listing one of them: {sum(1 for r in rows.values() if any(s in Dv for s in r['curves']))}; the greatest gap of the two pairs: {best[0]:.3f} mm" + (f" (row {best[1]}, tick {best[2]}: {[round(x, 3) for x in best[3]]} mm)" if best[1] else " (no row lists such a shape: 0.000 mm at every tick)"))
print("ask_sal.py: a read alone; nothing built, drawn or changed")
