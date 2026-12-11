#!/usr/bin/env python3
# read_b6537.py (B6537 (4), (5); WORDS_b6537.md pushed first at 809f943a4): the reader of the ONE trace draw of c3 on the rough tier.
# A. the lay made anew from the FILE through the page's printed matrixWorld and the made eye, scored on the 24 named rows against the page's own
#    px, BEFORE the two px are read. B. how far the old lay (lean +0.25 degrees) stood from the page's own place. C. the nearest face at the page's
#    own place in 64 x 64 cells of each of the two px. D. the stills at the two px. Reads files; lays nothing; writes nothing but its print.
import json, struct, sys, math, hashlib, numpy as np
from PIL import Image
S = "/dev/shm/mi/b6537"; D = f"{S}/draw"; GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; OLD = "/dev/shm/mi/b6374/draw"; W = 1080
PXS = [(497, 527, 5, "lining"), (528, 556, 2, "lower teeth")]; BOX = (470, 505, 610, 585); PN = {-2: "seam", -1: "no face", 0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
rec = json.load(open(f"{D}/print.json")); pr = json.load(open(f"{D}/probe.json")); old = json.load(open(f"{OLD}/print.json")); sets = json.load(open(f"{S}/sets.json"))
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc(i, w):
    a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
    out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
    if "sparse" in a: sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0)); out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
    return out
hm = [m for m in j["meshes"] if m.get("name") == "head"][0]; prim = hm["primitives"][0]; names = hm["extras"]["targetNames"]
R0 = acc(prim["attributes"]["POSITION"], 3).astype(float); part = np.rint(acc(prim["attributes"]["_PART"], 1).ravel()).astype(int); T = acc(prim["indices"], 1).ravel().astype(np.int64).reshape(-1, 3)
tp = np.where((part[T[:, 0]] == part[T[:, 1]]) & (part[T[:, 1]] == part[T[:, 2]]), part[T[:, 0]], -2)
def posed(wts):
    P = R0.copy(); used = 0
    for k, tg in enumerate(prim["targets"]):
        w = float(wts.get(names[k], 0.0))
        if w != 0: P = P + acc(tg["POSITION"], 3).astype(float) * w; used += 1
    return P, used
# ---- 0. the draw's own record against b6374's
c = rec["cells"][0]; oc = [x for x in old["cells"] if x["key"] == "c3_seat_l20"][0]
print(f"read_b6537.py | 0. the draw: {rec['seconds']} s; the instant {rec['instant']} (b6374's {old['instant']}); the eye {c['eye']} (b6374's {oc['eye']}); the aim {rec['setup']['aim']} (b6374's {old['setup']['aim']})")
same_w = c["weightsAfterThePlain"] == oc["weightsAfterThePlain"]; same_plain = c["plainSha256"] == oc["plainSha256"]; same_lin = c["paints"]["lining"]["sha256"] == oc["parts"]["5"]["sha256"]
print(f"   weights at 4 places the same as b6374's c3: {same_w} ({len(c['weightsAfterThePlain'])} weights); the paint left the weights: {c['weightsAfterTheLastPaintTheSame']}")
print(f"   the plain still sha256 {c['plainSha256'][:16]} (b6374's {oc['plainSha256'][:16]}): the same bytes {same_plain}; the LINING still {c['paints']['lining']['sha256'][:16]} (b6374's part 5 {oc['parts']['5']['sha256'][:16]}): the same bytes {same_lin}")
print(f"   painted triangles {rec['setup']['painted']}; the seeds on the page {rec['setup']['seeds']}; head asks {len(rec['headAsks'])}; notes {len(rec['notes'])}")
print(f"   cameras the page holds: {len(pr['cameras'])}" + "".join(f"\n      {k['where']}: {k['type']}, fov {k['fov']}, aspect {k['aspect']}, near {k['near']}, far {k['far']}; projectionMatrix {k['projectionMatrix']}; matrixWorld {k['matrixWorld']}" for k in pr["cameras"]))
print(f"   the page's hooks: {pr['hooks']}"); print(f"   captions looked for: {pr['captions']}")
for d in pr["draws"]: print(f"   draw {d['name']} under {d['under']}: points {d['points']}, bones {d['bones']}, relative {d['relative']}, shapes {d['shapes']}, visible {d['visible']}, weights not 0 {len(d['weights'])}; matrixWorld {d['matrixWorld']}")
print(f"   the eye: {pr['made']['how']}; projectionMatrix {pr['made']['projectionMatrix']}; matrixWorld {pr['made']['matrixWorld']}")
# ---- A. the score on the 24 rows
hd = [d for d in pr["draws"] if d["name"] == rec["head"]["mesh"] and d["points"] == len(R0)][0]; M = np.array(hd["matrixWorld"], float).reshape(4, 4).T
P9, used = posed(hd["weights"]); Wn = P9 @ M[:3, :3].T + M[:3, 3]
MW = np.array(pr["made"]["matrixWorld"], float).reshape(4, 4).T; PM = np.array(pr["made"]["projectionMatrix"], float).reshape(4, 4).T; MWI = np.linalg.inv(MW)
def through(Pw):
    h = np.c_[Pw, np.ones(len(Pw))] @ MWI.T @ PM.T; return (h[:, 0] / h[:, 3] + 1) * W / 2, (1 - h[:, 1] / h[:, 3]) * W / 2
eye = np.array(c["eye"], float); aim = np.array(rec["setup"]["aim"], float)
def project(Pw, eye, fov, aim):
    f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(fov) / 2); v = Pw - eye; Z = v @ f
    return (v @ r / Z / t + 1) / 2 * W, (1 - v @ u / Z / t) / 2 * W, Z
Xa, Ya = through(Wn); Xb, Yb, Zb = project(Wn, eye, 70, aim); rows = [p["row"] for p in pr["points"]]
droom = np.array([np.abs(Wn[p["row"]] - np.array(p["room"])).max() for p in pr["points"]]) * 1000
da = np.array([math.hypot(Xa[p["row"]] - p["px"][0], Ya[p["row"]] - p["px"][1]) for p in pr["points"]]); db = np.array([math.hypot(Xb[p["row"]] - p["px"][0], Yb[p["row"]] - p["px"][1]) for p in pr["points"]])
print(f"A. the lay made anew from the FILE ({used} shapes with a weight, the page's weights to 9 digits) through the page's printed matrixWorld, on the {len(rows)} named rows:")
print(f"   the place in the room against the page's own sum: greatest difference {droom.max():.6f} mm")
print(f"   px through the page-made eye's two matrices against the page's own px: within 0.01 px {int((da <= 0.01).sum())} of {len(da)}; within 1 px {int((da <= 1).sum())} of {len(da)}; greatest {da.max():.6f} px")
print(f"   px through MY OWN eye (the lay's project(): eye, aim, 70 degrees, up 0 1 0) against the page's own px: within 0.01 px {int((db <= 0.01).sum())} of {len(db)}; greatest {db.max():.6f} px")
print("   rows, the page's px: " + "; ".join(f"{p['row']} ({p['px'][0]:.2f}, {p['px'][1]:.2f})" for p in pr["points"]))
t3 = int((da <= 0.01).sum()) == len(da) and int((db <= 0.01).sum()) == len(db); ok1 = int((da <= 1).sum()) == len(da) and int((db <= 1).sum()) == len(db)
print(f"   -> (t3) {'HELD' if t3 else 'FELL'}; (rt3) {'not met' if ok1 else 'MET: fewer than all within 1 px; the two px are NOT read through the lay'}", flush=True)
# ---- B. the old lay against the page's own place
P4, _ = posed(oc["weightsAfterThePlain"]); fw = np.array(old["setup"]["headForward"]["vector"], float); fw /= np.linalg.norm(fw); mid = np.array(old["setup"]["middleOfParts1And2AtRestInTheHeadsFrame"], float); aim0 = np.array(old["setup"]["aim"], float)
def placed(rho):
    z = fw; y = np.array([0, 1.0, 0]) - z[1] * z; y /= np.linalg.norm(y); x = np.cross(y, z); y = math.cos(rho) * y + math.sin(rho) * x; x = np.cross(y, z); R = np.stack([x, y, z], 1); return P4 @ R.T + (aim0 - R @ mid)
for lab, rho in (("the fitted lean +0.25 degrees (the lay as it stood)", math.radians(0.25)), ("no lean, 0 degrees", 0.0)):
    Wo = placed(rho); Xo, Yo, Zo = project(Wo, eye, 70, aim0); d = np.hypot(Xo - Xb, Yo - Yb); inb = (Xb >= BOX[0]) & (Xb <= BOX[2] + 1) & (Yb >= BOX[1]) & (Yb <= BOX[3] + 1) & (Zb > 0); dm = np.linalg.norm(Wo - Wn, axis=1) * 1000
    print(f"B. the old lay, {lab}, against the page's own place: on the 24 rows greatest {d[rows].max():.3f} px, mean {d[rows].mean():.3f}; on the {int(inb.sum())} rows in the mouth's box greatest {d[inb].max():.3f} px, mean {d[inb].mean():.3f}, 95th {np.percentile(d[inb], 95):.3f}; in the room greatest {dm[inb].max():.3f} mm, mean {dm[inb].mean():.3f} mm")
    if rho: t4 = bool(d[inb].max() < 1.5); print(f"   -> (t4) {'HELD' if t4 else 'FELL'}")
# the head's turn by the page against the drawer's 4 digit forward
z = M[:3, 2] / np.linalg.norm(M[:3, 2]); y = M[:3, 1] / np.linalg.norm(M[:3, 1]); z0 = fw; y0 = np.array([0, 1.0, 0]) - z0[1] * z0; y0 /= np.linalg.norm(y0); x0 = np.cross(y0, z0)
print(f"   the page's head: scale {np.linalg.norm(M[:3, 0]):.6f}, {np.linalg.norm(M[:3, 1]):.6f}, {np.linalg.norm(M[:3, 2]):.6f}; its forward against the drawer's 4 digit forward {math.degrees(math.acos(min(1, z @ z0))):.4f} degrees; its lean about that forward {math.degrees(math.atan2(y @ x0, y @ y0)):+.4f} degrees (the fit said +0.25)", flush=True)
# ---- C. the nearest face at the page's own place
def raster(X, Y, Z, Sx, box):
    x0, y0, x1, y1 = box; Hb, Wb = (y1 - y0 + 1) * Sx, (x1 - x0 + 1) * Sx; X = X * Sx - x0 * Sx; Y = Y * Sx - y0 * Sx; zf = np.full((Hb, Wb), 1e9); tid = np.full((Hb, Wb), -1, np.int32); tx = X[T]; ty = Y[T]
    for ti in np.where((tx.max(1) >= 0) & (tx.min(1) <= Wb) & (ty.max(1) >= 0) & (ty.min(1) <= Hb) & (Z[T].min(1) > 0.05))[0]:
        a, bq, cq = T[ti]; xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), Wb - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), Hb - 1)
        if xa > xb or ya > yb: continue
        den = (Y[bq] - Y[cq]) * (X[a] - X[cq]) + (X[cq] - X[bq]) * (Y[a] - Y[cq])
        if abs(den) < 1e-12 or den >= 0: continue  # one side, as the head's own material (headSide 0)
        px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        la = ((Y[bq] - Y[cq]) * (px - X[cq]) + (X[cq] - X[bq]) * (py - Y[cq])) / den; lb = ((Y[cq] - Y[a]) * (px - X[cq]) + (X[a] - X[cq]) * (py - Y[cq])) / den; lc = 1 - la - lb
        zz = 1.0 / (la / Z[a] + lb / Z[bq] + lc / Z[cq]); ins = (la >= 0) & (lb >= 0) & (lc >= 0); sl = (slice(ya, yb + 1), slice(xa, xb + 1)); ok = ins & (zz < zf[sl]); zf[sl][ok] = zz[ok]; tid[sl][ok] = ti
    return zf, tid
sheetT = set(sets["sheetTriangles"]); seamT = set(sets["seamTriangles"]); t6 = True; rt4c = False
for (x, y, pk, pn) in PXS:
    zf, tid = raster(Xb, Yb, Zb, 64, (x, y, x, y)); kinds = np.where(tid >= 0, tp[np.maximum(tid, 0)], -1); cnt = {PN[int(k)]: int(n) for k, n in zip(*np.unique(kinds, return_counts=True))}
    faces = {int(t): int(n) for t, n in zip(*np.unique(tid, return_counts=True))}; insheet = int(np.isin(tid, list(sheetT)).sum()); inseam = int(np.isin(tid, list(seamT)).sum())
    R = 10; zf2, tid2 = raster(Xb, Yb, Zb, 16, (x - R, y - R, x + R, y + R)); k2 = np.where(tid2 >= 0, tp[np.maximum(tid2, 0)], -1); yy, xx = np.mgrid[0:k2.shape[0], 0:k2.shape[1]]; dd = np.hypot((xx + 0.5) / 16 - R - 0.5, (yy + 0.5) / 16 - R - 0.5)
    def near(m): return f"{dd[m].min():.2f} px" if m.any() else f"none within {R} px"
    print(f"C. c3 ({x}, {y}), the count's {pn}, at the page's own place, 64 x 64 cells: nearest face by kind {cnt}; by triangle {faces}; cells whose nearest face is a SHEET triangle {insheet}, a SEAM triangle {inseam}")
    print(f"   from the px's middle to the nearest cell (16 x 16 cells) whose nearest face is: seam {near(k2 == -2)}; {pn} {near(k2 == pk)}; a SHEET triangle {near(np.isin(tid2, list(sheetT)))}; a SEAM triangle of the list {near(np.isin(tid2, list(seamT)))}")
    if set(cnt) != {"skin"}: t6 = False
    if "seam" in cnt or pn in cnt: rt4c = True
print(f"   -> (t6) {'HELD' if t6 else 'FELL'}; (rt4), the lay's half: {'MET' if rt4c else 'not met'}", flush=True)
# ---- D. the stills
def rule(a): a = a.astype(int); return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
img = lambda p: np.asarray(Image.open(p).convert("RGB")); pl = img(c["plain"]); FULL = np.array([156, 221, 86], float); lin = lambda v: np.where(np.asarray(v, float) / 255 <= 0.04045, np.asarray(v, float) / 255 / 12.92, ((np.asarray(v, float) / 255 + 0.055) / 1.055) ** 2.4)
st = {k: img(v["file"]) for k, v in c["paints"].items()}; st["b6374 lower teeth (the control, b6374's still)"] = img(oc["parts"]["2"]["file"]); st["b6374 lining (b6374's still)"] = img(oc["parts"]["5"]["file"]); opl = img(oc["plain"])
print(f"D. the stills, {pl.shape[1]} x {pl.shape[0]}, no scale: the plain against b6374's plain: px that differ {int((pl != opl).any(2).sum())}")
gives = {}
for k, a in st.items():
    base = opl if k.startswith("b6374") else pl; m = rule(a) & ~rule(base); ys, xs = np.nonzero(m); inb = int(m[BOX[1]:BOX[3] + 1, BOX[0]:BOX[2] + 1].sum()); chg = (a != base).any(2)
    print(f"   {k}: px painted by the count rule {int(m.sum())} in the still, {inb} in the mouth's box; px that differ from the plain at all {int(chg.sum())}")
    for (x, y, pk, pn) in PXS:
        p0 = base[y, x].astype(int); p1 = a[y, x].astype(int); g = bool(m[y, x]); gives[(k, x, y)] = g; dn = np.hypot(xs - x, ys - y).min() if len(xs) else float("nan")
        sh = (p1 - p0) / np.where(FULL - p0 == 0, np.nan, FULL - p0); shl = (lin(p1) - lin(p0)) / (lin(FULL) - lin(p0))
        print(f"      c3 ({x}, {y}): plain {p0.tolist()}, painted {p1.tolist()}; by the count rule {'PAINTED' if g else 'not painted'}; share against the full paint (156, 221, 86) by bytes R G B {np.round(sh, 3).tolist()}, in linear light {np.round(shl, 3).tolist()}; nearest px painted by the rule {dn:.2f} px away")
a1 = gives[("lining", 497, 527)] and not gives[("sheet", 497, 527)] and not gives[("seam", 497, 527)]; a2 = not any(gives[(k, 528, 556)] for k in ("sheet", "seam", "lining")); rt4 = any(gives[(k, x, y)] for k in ("sheet", "seam") for (x, y, _, _) in PXS)
print(f"   -> (t5) first half (LINING alone gives (497, 527)) {'HELD' if a1 else 'FELL'}; second half (none of the three gives (528, 556)) {'HELD' if a2 else 'FELL'}; (rt4), the stills' half: {'MET' if rt4 else 'not met'}")
print(f"   -> (t1) {'HELD' if same_plain else 'FELL'}; (t2) {'HELD' if (rec['instant']['f'], rec['instant']['tick'], rec['instant']['jaw']) == (46, 92, 0.35537) and same_w else 'FELL'}; (t7) the run {rec['seconds']} s: {'HELD' if 150 <= rec['seconds'] <= 500 else 'FELL'}")
