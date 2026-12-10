#!/usr/bin/env python3
"""salfit.py (B5864 (4); WORDS_salfit.md pushed before this tool): a read by files alone. Sal's carried pair (agent/mouth-inside-fit-sr1 ab1fa9cd) against
the pair on the joined tip agent/whole-game-upper bfa3d3fa, and both against the head pair they were fitted to (7396dda57). Reads six copies of blobs in
/dev/shm/mi/b5864 (asked by name); writes nothing; builds nothing; no row of a test is run."""
import json, struct, hashlib, numpy as np
from scipy.spatial import cKDTree
O = "/dev/shm/mi/b5864"; EPS = 1e-3
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def acc(J, b, i):
    a = J["accessors"][i]; ct = CT[a["componentType"]]; nc = NC[a["type"]]; n = a["count"]; isz = np.dtype(ct).itemsize
    if "bufferView" in a:
        bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride")
        raw = np.ndarray((n, nc), ct, b, o, (st, isz)).copy() if st and st != isz * nc else np.frombuffer(b, ct, n * nc, o).reshape(n, nc).copy()
    else: raw = np.zeros((n, nc), ct)
    if "sparse" in a:
        s = a["sparse"]; ib = J["bufferViews"][s["indices"]["bufferView"]]; vb = J["bufferViews"][s["values"]["bufferView"]]
        idx = np.frombuffer(b, CT[s["indices"]["componentType"]], s["count"], ib.get("byteOffset", 0) + s["indices"].get("byteOffset", 0))
        raw[idx] = np.frombuffer(b, ct, s["count"] * nc, vb.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, nc)
    out = raw.astype(float)
    return out / {5121: 255, 5123: 65535, 5120: 127, 5122: 32767}[a["componentType"]] if a.get("normalized") else out
def load(name):
    fb = open(f"{O}/{name}", "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); b = fb[20 + nj + 8:]
    hm = max((m for m in J["meshes"] if m.get("extras", {}).get("targetNames")), key=lambda m: J["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"]); p = hm["primitives"][0]; at = p["attributes"]
    f = {"name": name, "bytes": len(fb), "sha": hashlib.sha256(fb).hexdigest()[:8], "blob": hashlib.sha1(b"blob %d\0" % len(fb) + fb).hexdigest()[:8], "mesh": hm.get("name"), "J": J, "hm": hm,
         "P": acc(J, b, at["POSITION"]) * 1000.0, "T": acc(J, b, p["indices"]).astype(int).reshape(-1, 3), "names": list(hm["extras"]["targetNames"]),
         "S": [acc(J, b, t["POSITION"]) * 1000.0 for t in p.get("targets", [])], "other": {k: acc(J, b, v) for k, v in at.items() if k != "POSITION"}}
    f["mi"] = hm["extras"].get("mouthInside"); f["first"] = len(f["P"]) - int(f["mi"]["points"]) if f["mi"] else len(f["P"])
    f["meshsum"] = {m.get("name"): hashlib.sha256(b"".join(acc(J, b, i).tobytes() for q in m["primitives"] for i in ([q["indices"]] + sorted(q["attributes"].values()) + [v for t in q.get("targets", []) for v in sorted(t.values())]))).hexdigest()[:8] for m in J["meshes"]}
    print(f"   {name}: {f['bytes']:,} B, sha256 {f['sha']}, git blob {f['blob']}; head shape '{f['mesh']}': {len(f['P']):,} points, {len(f['T']):,} triangles, {len(f['S'])} shapes; the piece's points {len(f['P']) - f['first']:,} (rows {f['first']}..{len(f['P']) - 1})" if f["mi"] else f"   {name}: {f['bytes']:,} B, sha256 {f['sha']}, git blob {f['blob']}; head shape '{f['mesh']}': {len(f['P']):,} points, {len(f['T']):,} triangles, {len(f['S'])} shapes; no piece of mine")
    return f
for tier in ("film", "rough"):
    print(f"==== {tier}"); rec = json.load(open(f"{O}/tip.sal.{tier}.json")); lo, hi = np.array(rec["lipLoop"]["boxMm"]); print(f"   the mouth's box (the record's lipLoop.boxMm): x {lo[0]}..{hi[0]}, y {lo[1]}..{hi[1]}, z {lo[2]}..{hi[2]} mm; the tip's record names the fitted-to head sha256 {rec['inSha256'][:8]} of {rec['inFromCommit'][:9]}")
    I, C, T = load(f"in.{tier}.glb"), load(f"car.{tier}.glb"), load(f"tip.sal-head.{tier}.glb")
    box = lambda P, w=0.0: ((P >= lo - w) & (P <= hi + w)).all(1)
    same = len(C["P"]) == len(T["P"]) and len(C["T"]) == len(T["T"]) and C["first"] == T["first"]
    print(f"   carried against the tip's: the same counts of points, triangles and piece points: {'yes' if same else 'NO'}; the triangles' rows the same: {bool(same and (C['T'] == T['T']).all())}; shape names the same: {C['names'] == T['names']}" + ("" if C["names"] == T["names"] else f" (only carried: {sorted(set(C['names']) - set(T['names']))}; only the tip's: {sorted(set(T['names']) - set(C['names']))})"))
    if not same: print("   the counts differ: no row-by-row read; STOPPED for this tier"); continue
    first = C["first"]; n = len(C["P"]); head = np.arange(n) < first; dR = np.linalg.norm(C["P"] - T["P"], axis=1); names = [s for s in C["names"] if s in T["names"]]
    dS = np.stack([np.linalg.norm(C["S"][C["names"].index(s)] - T["S"][T["names"].index(s)], axis=1) for s in names]); dSm = dS.max(0); diff = (dR > EPS) | (dSm > EPS); b0 = box(C["P"]); b10 = box(C["P"], 10.0)
    for who, m in (("the head's rows (not the piece's)", head), ("the piece's rows", ~head)):
        d = diff & m; print(f"   {who}: {int(m.sum()):,}; in the box {int((m & b0).sum()):,}; in the box widened by 10 mm {int((m & b10).sum()):,}")
        print(f"      differ by over 0.001 mm (rest or any shape): whole {int(d.sum()):,}; in the box {int((d & b0).sum()):,}; in the box widened by 10 mm {int((d & b10).sum()):,}; at rest alone: whole {int(((dR > EPS) & m).sum()):,}, in the box {int(((dR > EPS) & m & b0).sum()):,}")
        if d.any():
            r = int(np.argmax(np.where(m, dR, -1))); k, r2 = np.unravel_index(int(np.argmax(np.where(m[None, :], dS, -1))), dS.shape)
            print(f"      greatest at rest {dR[r]:.3f} mm (row {r}, x {C['P'][r][0]:.1f}, y {C['P'][r][1]:.1f}, z {C['P'][r][2]:.1f}; in the box: {bool(b0[r])}); greatest in a shape {dS[k, r2]:.3f} mm ({names[k]}, row {r2}, x {C['P'][r2][0]:.1f}, y {C['P'][r2][1]:.1f}, z {C['P'][r2][2]:.1f}; in the box: {bool(b0[r2])})")
            if (d & b0).any(): print(f"      in the box alone: greatest at rest {np.where(m & b0, dR, 0).max():.3f} mm, greatest in a shape {np.where((m & b0)[None, :], dS, 0).max():.3f} mm ({names[int(np.argmax(np.where((m & b0)[None, :], dS, 0).max(1)))]})")
            per = sorted(((int(((dS[i] > EPS) & m).sum()), int(((dS[i] > EPS) & m & b0).sum()), float(np.where(m, dS[i], 0).max()), s) for i, s in enumerate(names)), reverse=True); per = [q for q in per if q[0]]
            print(f"      shapes with a differing row: {len(per)} of {len(names)}: " + "; ".join(f"{s} {c} rows ({cb} in the box), {g:.3f} mm" for c, cb, g, s in per[:10]) + (f"; and {len(per) - 10} more" if len(per) > 10 else ""))
    Tr = C["T"]; hp = (Tr >= first); sew = hp.any(1) & (~hp).any(1); sewn = np.unique(Tr[sew][Tr[sew] < first]); sd = sewn[diff[sewn]]; tsd = sew & np.isin(Tr, sd).any(1); pr = np.unique(Tr[tsd][Tr[tsd] >= first])
    print(f"   which of my rows read them: triangles of the piece sewn to the head {int(sew.sum())}; the head's rows they hold {len(sewn)}; of those differing {len(sd)}" + (f" (greatest at rest {dR[sd].max():.3f} mm, in a shape {dSm[sd].max():.3f} mm); sewn triangles holding one {int(tsd.sum())} (triangles {int(np.where(tsd)[0].min())}..{int(np.where(tsd)[0].max())}); the piece's rows in them {len(pr)} (rows {int(pr.min())}..{int(pr.max())})" if len(sd) else ""))
    rest_d = np.where(diff & head & b0 & ~np.isin(np.arange(n), sewn))[0]
    if len(rest_d):
        d, j = cKDTree(C["P"][first:]).query(C["P"][rest_d]); print(f"   the other differing head rows in the box ({len(rest_d)}): the nearest piece row at rest {d.min():.2f} to {d.max():.2f} mm, middle {np.median(d):.2f}; under 1 mm {int((d < 1).sum())}, under 2 mm {int((d < 2).sum())}, under 5 mm {int((d < 5).sum())}; nearest of all: piece row {int(first + j[np.argmin(d)])} to head row {int(rest_d[np.argmin(d)])}")
    for k in sorted(set(C["other"]) | set(T["other"])):
        if k in C["other"] and k in T["other"] and C["other"][k].shape == T["other"][k].shape: dd = np.abs(C["other"][k] - T["other"][k]).max(1); print(f"   {k}: rows differing by over 0.0001: head {int(((dd > 1e-4) & head).sum()):,} (in the box {int(((dd > 1e-4) & head & b0).sum()):,}), piece {int(((dd > 1e-4) & ~head).sum()):,}; greatest {dd.max():.4f}")
        else: print(f"   {k}: not in both or another form")
    print(f"   other shapes of the file whose numbers differ: {[k for k in C['meshsum'] if C['meshsum'].get(k) != T['meshsum'].get(k)]}; only in one: {sorted(set(C['meshsum']) ^ set(T['meshsum']))}; json keys whose text differs: {[k for k in sorted(set(C['J']) | set(T['J'])) if json.dumps(C['J'].get(k), sort_keys=True) != json.dumps(T['J'].get(k), sort_keys=True)]}; mouthInside the same: {C['mi'] == T['mi']}; head shape's extras keys differing: {[k for k in sorted(set(C['hm']['extras']) | set(T['hm']['extras'])) if C['hm']['extras'].get(k) != T['hm']['extras'].get(k)]}")
    ti = cKDTree(I["P"])
    for who, F in (("carried", C), ("the tip's", T)):
        m = (np.arange(len(F["P"])) < F["first"]) & box(F["P"]); d, _ = ti.query(F["P"][m]); print(f"   against the head it was fitted to ({I['sha']}), {who}: head rows in the box {int(m.sum()):,}; standing over 0.001 mm from every point of it {int((d > EPS).sum()):,}, greatest {d.max():.3f} mm")
print("salfit.py: a read alone; nothing built, fitted, drawn or changed")
