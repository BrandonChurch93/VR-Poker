#!/usr/bin/env python3
"""sal_band2.py (B5918; WORDS_b5918_2.md pushed first): by files alone. No pose of a head, no lay, no draw, no build. Writes /dev/shm/mi/b5918/places.npz alone."""
import sys, os, json, struct, hashlib, base64, subprocess, shutil, numpy as np
from scipy.spatial import cKDTree
VT = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; SR = "/dev/shm/mi/b5888/tip.rough.glb"; SF = "/dev/shm/mi/b5918/sal.film.glb"; REC = "/dev/shm/mi/gap/lin2.laugh.rows.npy"; CL = "/dev/shm/c79"; TIP = "bfa3d3fa81434d2aed95b7bc658c187efdcc04c9"
EPS = 1e-3; OVER = 0.05; CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def load(path, want):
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
    hm = max((m for m in J["meshes"] if m.get("extras", {}).get("targetNames")), key=lambda m: J["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"]); p = hm["primitives"][0]; P = acc(p["attributes"]["POSITION"]).astype(float) * 1000
    T = acc(p["indices"]).astype(int).reshape(-1, 3); first = len(P) - int(hm["extras"]["mouthInside"]["points"]); H = dict(P=P, T=T, first=first, names=list(hm["extras"]["targetNames"]), S=[acc(t["POSITION"]).astype(float) * 1000 for t in p["targets"]])
    near = cKDTree(P[:first]).query_ball_point(P[first:], EPS); H["pr"] = [(first + i, sorted(q, key=lambda h: np.linalg.norm(P[h] - P[first + i]))) for i, q in enumerate(near) if q]; H["rim"] = np.array([p_ for p_, _ in H["pr"]])
    iu, il = H["names"].index("mouthRollUpper"), H["names"].index("mouthRollLower"); H["lip"] = lambda h: "upper" if np.linalg.norm(H["S"][iu][h]) > np.linalg.norm(H["S"][il][h]) else ("lower" if np.linalg.norm(H["S"][il][h]) > np.linalg.norm(H["S"][iu][h]) else "neither")
    H["riml"] = np.array([H["lip"](q[0]) for _, q in H["pr"]]); R = P[H["rim"]]; H["c"] = (R.min(0) + R.max(0)) / 2; ext = R.max(0) - R.min(0); H["w"] = ext[0] / 2; H["wide"] = int(np.argmax(ext)); H["ext"] = ext; return H
def scan(H, pick):
    res = []
    for i, s in enumerate(H["names"]):
        hit = [(p, h, float(np.linalg.norm(H["S"][i][h] - H["S"][i][p]))) for p, q in H["pr"] for h in pick(i, p, q)]; hit = [x for x in hit if x[2] > OVER]
        if hit: res.append((s, hit))
    return sorted(res, key=lambda x: -max(h[2] for h in x[1]))
EVERY = lambda H: (lambda i, p, q: q); LEAST = lambda H: (lambda i, p, q: [min(q, key=lambda h: np.linalg.norm(H["S"][i][h] - H["S"][i][p]))])
def cnt(a): return dict((str(k), int(v)) for k, v in zip(*np.unique(a, return_counts=True)))
print(f"sal_band2.py: root {shutil.disk_usage('/').free // 2**20} MB, shared memory {shutil.disk_usage('/dev/shm').free // 2**20} MB"); V = load(VT, "20dd89b6b85da7e3"); R = load(SR, "b59581fc60e6c303"); F = load(SF, "a461f884fc73ff3e")
c0 = V["T"][43156].tolist() == [24484, 24483, 24253]; c1 = all(H["wide"] == 0 for H in (V, R, F)); print(f"sal_band2.py: the checks: VT102f's triangle 43156 has rows 24484, 24483, 24253: {'MET' if c0 else 'NOT MET'}; the rim's widest axis is x on all three: {'MET' if c1 else 'NOT MET'} (the rim's box, mm: VT102f {np.round(V['ext'], 1).tolist()} about {np.round(V['c'], 1).tolist()}; Sal's film {np.round(F['ext'], 1).tolist()} about {np.round(F['c'], 1).tolist()}; Sal's rough {np.round(R['ext'], 1).tolist()} about {np.round(R['c'], 1).tolist()})")
if not (c0 and c1): print("sal_band2.py: a check is NOT MET: the read is void"); sys.exit(0)
rec = np.load(REC); bandT = np.array(list(range(43120, 43157)) + [43085, 43059, 43060, 43061]); band = np.unique(V["T"][bandT]); P = V["P"]
# ---- 1. VT102f
print(f"==== 1. VT102f: piece rows standing on a head row at rest: {len(V['pr'])} (by lip {cnt(V['riml'])}); on two or more head rows: {[(int(p), [int(h) for h in q]) for p, q in V['pr'] if len(q) > 1]}")
for nm, pk in (("every head row under a piece row", EVERY), ("the head row parted from least", LEAST)):
    res = scan(V, pk(V)); print(f"   pairing by {nm}: shapes over {OVER} mm at weight 1: {len(res)} of {len(V['names'])}: " + "; ".join(f"{s} {len(h)} pair(s) {max(x[2] for x in h):.4f} mm (of them rows of the band: {len(set(x[0] for x in h) & set(band.tolist()))})" for s, h in res[:8]) + (" ..." if len(res) > 8 else ""))
isrim = np.isin(band, V["rim"]); d, j = cKDTree(P[V["rim"]]).query(P[band]); lipn = V["riml"][j]; u = (P[band] - V["c"]) / V["w"]
print(f"   the band: {len(bandT)} triangles, {len(band)} rows ({int(np.isin(band, rec).sum())} of the record's {len(rec)}); rows that are rim rows: {int(isrim.sum())}: {band[isrim].tolist()} (their lips: {[str(V['riml'][list(V['rim']).index(r)]) for r in band[isrim]]}); the nearest rim row of each band row at rest: least {d.min():.2f}, middle {np.median(d):.2f}, greatest {d.max():.2f} mm; that rim row's lip: {cnt(lipn)}")
print(f"   the band's rows in the mouth's own frame (place less the rim's middle, over the rim's half width {V['w']:.2f} mm): across {u[:, 0].min():+.2f}..{u[:, 0].max():+.2f}, up {u[:, 1].min():+.2f}..{u[:, 1].max():+.2f}, forward {u[:, 2].min():+.2f}..{u[:, 2].max():+.2f}; the rim's rows: upper lip up {((P[V['rim'][V['riml'] == 'upper']] - V['c']) / V['w'])[:, 1].min():+.2f}..{((P[V['rim'][V['riml'] == 'upper']] - V['c']) / V['w'])[:, 1].max():+.2f}, lower lip up {((P[V['rim'][V['riml'] == 'lower']] - V['c']) / V['w'])[:, 1].min():+.2f}..{((P[V['rim'][V['riml'] == 'lower']] - V['c']) / V['w'])[:, 1].max():+.2f}")
# ---- 2. by place on Sal's
save = dict(v_rim=P[V["rim"]], v_riml=V["riml"], v_band=P[band], v_c=V["c"], v_w=V["w"]); film_shapes = []
for tag, key, H in (("Sal's rough", "r", R), ("Sal's film", "f", F)):
    car = H["c"] + (P[band] - V["c"]) * H["w"] / V["w"]; bt = cKDTree(car); PS = H["P"]; rimu = (PS[H["rim"]] - H["c"]) / H["w"]; save.update({f"{key}_rim": PS[H["rim"]], f"{key}_riml": H["riml"], f"{key}_car": car, f"{key}_c": H["c"], f"{key}_w": H["w"]})
    dr = bt.query(PS[H["rim"]])[0]; print(f"==== 2. {tag}: rim rows {len(H['rim'])} (by lip {cnt(H['riml'])}), the rim's half width {H['w']:.2f} mm; the band carried by the rim's middle and width (NOT row for row): {len(car)} places; rim rows within 1 mm of a carried place: {int((dr < 1).sum())}, within 3 mm: {int((dr < 3).sum())}, within 5 mm: {int((dr < 5).sum())} (by lip of those within 5 mm: {cnt(H['riml'][dr < 5])}); piece rows of any kind within 3 mm of a carried place: {int((bt.query(PS[H['first']:])[0] < 3).sum())} of {len(PS) - H['first']}")
    if H is R:
        for p, h in ((6479, 3378), (6481, 3401)):
            uu = (PS[p] - H["c"]) / H["w"]; dd, jj = bt.query(PS[p]); print(f"   THE TWO POINTS: piece row {p} (on head row {h}; {H['lip'](h)} lip; a rim row: {bool(np.isin(p, H['rim']))}): in the mouth's frame across {uu[0]:+.3f}, up {uu[1]:+.3f}, forward {uu[2]:+.3f}; the nearest carried place of the band: {dd:.2f} mm; the nearest LOWER lip rim row: {cKDTree(PS[H['rim'][H['riml'] == 'lower']]).query(PS[p])[0]:.2f} mm")
        save["r_two"] = PS[[6479, 6481]]
    for nm, pk in (("every head row under a piece row", EVERY), ("the head row parted from least", LEAST)):
        res = scan(H, pk(H)); print(f"   pairing by {nm}: shapes over {OVER} mm: {len(res)}")
        if nm.startswith("every") and H is F: film_shapes = [s for s, _ in res]
        seen = {}
        for s, hit in res:
            prs = np.array(sorted(set(x[0] for x in hit))); dn = bt.query(PS[prs])[0]; k = (tuple(prs.tolist()) if len(prs) <= 3 else None)
            line = f"      {s}: {len(hit)} pair(s) on {len(prs)} piece row(s), greatest {max(x[2] for x in hit):.4f} mm; by lip of the head rows {cnt([H['lip'](x[1]) for x in hit])}; piece rows within 1 mm of a carried place of the band: {int((dn < 1).sum())}, within 3 mm: {int((dn < 3).sum())}, within 5 mm: {int((dn < 5).sum())}; the nearest {dn.min():.2f} mm"
            if k is not None and k in seen: seen[k].append(s); continue
            if k is not None: seen[k] = [s]; line += f"; piece rows {list(k)}"
            print(line)
        for k, v in seen.items():
            if len(v) > 1: print(f"      the same piece rows {list(k)} and no other: {len(v)} shapes: {v}")
    if H is F: save["f_two"] = PS[[26178, 26208]]; uu = (PS[[26178, 26208]] - H["c"]) / H["w"]; print(f"   piece rows 26178 and 26208 in the mouth's frame (across, up, forward): {np.round(uu, 3).tolist()}; at rest {np.round(PS[[26178, 26208]], 2).tolist()} mm; nearest carried place of the band {np.round(bt.query(PS[[26178, 26208]])[0], 2).tolist()} mm")
np.savez("/dev/shm/mi/b5918/places.npz", **save)
# ---- 3. the weights
env = dict(os.environ, GIT_NO_LAZY_FETCH="1")
def blobs(prefix, keep):
    ls = [l.split(None, 3) for l in subprocess.run(["git", "-C", CL, "ls-tree", "-r", TIP, prefix], capture_output=True, text=True, env=env, check=True).stdout.splitlines()]; ls = [(x[3], x[2]) for x in ls if keep(x[3])]
    out = subprocess.run(["git", "-C", CL, "cat-file", "--batch"], input="\n".join(s for _, s in ls).encode() + b"\n", capture_output=True, env=env, check=True).stdout; res = {}; o = 0
    for path, sha in ls:
        e = out.index(b"\n", o); hd = out[o:e].split(); assert hd[0].decode() == sha and hd[1] == b"blob", hd; n = int(hd[2]); res[path] = out[e + 1:e + 1 + n]; o = e + 1 + n + 1
    return res
fa = blobs("public/faces", lambda p: p.endswith(".json")); I = json.loads(fa["public/faces/index.json"]); ids = sorted(k for k, v in I["rows"].items() if v["man"] == "Sal"); rows = {}
for k in ids:
    Rw = json.loads(fa[f"public/faces/{k}.json"]); n = Rw["frames"]; rows[k] = (Rw["kind"], {s: (np.full(n, v, np.uint8) if isinstance(v, int) else np.frombuffer(base64.b64decode(v), np.uint8)) for s, v in Rw["curves"].items()})
src = blobs("src", lambda p: p.endswith(".ts") and not p.endswith(".tool.ts")); print(f"==== 3. the weights: tree {TIP[:8]}: Sal's rows {len(rows)} of {len(I['rows'])}; src files read (not *.tool.ts): {len(src)}")
names = ["sal_laughUpperLip"] + [s for s in film_shapes]; tally = {"rows": [], "code only": [], "neither": []}
for s in names:
    L = [(k, int(c[s].max())) for k, (kind, c) in rows.items() if s in c]; g = max(L, key=lambda x: x[1]) if L else None; pos = [x for x in L if x[1] > 0]
    code = [(f, n + 1, l.strip()[:96]) for f in sorted(src) for n, l in enumerate(src[f].decode(errors="replace").splitlines()) if s in l]
    tally["rows" if pos else ("code only" if code else "neither")].append(s)
    print(f"   {s}: the rows' files: listed by {len(L)} of Sal's rows, over 0 in {len(pos)}" + (f", greatest {g[1]}/255 = {g[1] / 255:.3f} (row {g[0]})" if g else "") + f"; src lines naming it: {len(code)} in {len(set(c[0] for c in code))} file(s)" + (f": {[(c[0], c[1]) for c in code[:6]]}" if code else ""))
print(f"   the tally of those {len(names)}: given a weight over 0 by a row's file: {len(tally['rows'])}: {tally['rows']}; by no row's file but named in src: {len(tally['code only'])}: {tally['code only']}; by no row's file and not named in src: {len(tally['neither'])}: {tally['neither']}")
S = F["S"]; ix = {s: i for i, s in enumerate(F["names"])}
def worst(a, b):
    best = (0.0, None, 0)
    for k, (kind, c) in rows.items():
        use = [s for s in c if s in ix and np.abs(S[ix[s]][a] - S[ix[s]][b]).max() > 1e-9]
        if not use: continue
        g = np.linalg.norm(sum((c[s].astype(float) / 255)[:, None] * (S[ix[s]][a] - S[ix[s]][b])[None] for s in use), axis=1)
        if g.max() > best[0]: best = (float(g.max()), k, int(np.argmax(g)))
    return best
print("   by sum over the rows' curves alone (the code's own weights NOT in it), Sal's film, every tick of every row of his: the greatest gap of")
for a, b, what in ((26178, 6769, "piece row 26178 from head row 6769"), (26178, 6786, "piece row 26178 from head row 6786"), (6769, 6786, "head row 6769 from head row 6786"), (26208, 6724, "piece row 26208 from head row 6724"), (26208, 6732, "piece row 26208 from head row 6732"), (26208, 6743, "piece row 26208 from head row 6743"), (6724, 6732, "head row 6724 from head row 6732"), (6724, 6743, "head row 6724 from head row 6743"), (6732, 6743, "head row 6732 from head row 6743")):
    g, k, t = worst(a, b); print(f"      {what}: {g:.4f} mm" + (f" (row {k}, tick {t})" if k else ""))
FT = F["T"]; hold = lambda r: np.where((FT == r).any(1))[0]
for grp in ((6769, 6786), (6724, 6732, 6743)): print(f"   head rows {grp}: triangles holding each {[len(hold(r)) for r in grp]}; triangles holding two or more of them {int(sum(1 for t in FT[np.unique(np.concatenate([hold(r) for r in grp]))] if len(set(t.tolist()) & set(grp)) > 1))}; the lip of each {[F['lip'](r) for r in grp]}; rest places {np.round(F['P'][list(grp)], 3).tolist()}")
print("sal_band2.py: a read by files alone; no head posed, no lay, no draw; nothing built, placed or changed")
