# B7440 2, BY FILE, NO PAGE START. The rule is in STATE (pushed before this ran). Sets as in B7431 3 (a), on still A.
# (a) each light's share on each set from the kept stills with one light at 0 (the film's curve taken back, MODEL).
# (b) the PATCH's px against the mouth's keep box of Donnie's grade row. (c) both tiers' head meshes at the PATCH:
# seams, folds, normals, the tiers' gap, the skin's edge, two landmarks.
# usage: python3 b7440_read.driver.py <A> <T> <F> <H> <N> <fit.npz> <look.json> <film head.glb> <rough head.glb> <out.json>
import json, struct, sys, time
import numpy as np
from PIL import Image
t0 = time.time(); fa, ft, ff, fh, fn, fnpz, flook, gfilm, grough, out = sys.argv[1:11]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(fa); runs = {"T_manTopAt0": rd(ft), "F_manFillAt0": rd(ff), "H_fillAt0": rd(fh), "N_lampBounceAt0": rd(fn)}; z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
hx, hy, hz, nzf, smp = [full(n) for n in ("x", "y", "z", "nz", "samples")]; skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1
like = skin & (hy >= -0.065) & (hy <= -0.020) & (hx >= 0.040) & (hx <= 0.085) & (nzf >= 0.2)
LA = lin(A); sm = np.zeros_like(LA)
for dy in range(-2, 3):
    for dx in range(-2, 3): sm += np.roll(np.roll(LA, dy, 0), dx, 1)
h = sm[..., 0] / np.clip(sm[..., 1], 1e-9, None)
PATCH = S & deep(A); rest = S & ~deep(A); q1, q2 = np.quantile(h[rest], [1 / 3, 2 / 3]); BLUSH = rest & (h >= q2); CHEEK = rest & (h <= q1)
sets = {"PATCH": PATCH, "BLUSH": BLUSH, "CHEEK": CHEEK, "frontCheek897": like}
r1 = lambda a: [round(float(x), 1) for x in a]; r3 = lambda a: [round(float(x), 3) for x in a]; W = np.array([0.2126, 0.7152, 0.0722])
look = json.load(open(flook)); gain = np.array(look["grade"]["gain"], float); lift = np.array(look["grade"]["lift"], float); ex = float(look["exposure"])
Min = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mout = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
def irrt(y):
    y = np.clip(y, 0, 0.99); a = 1 - 0.983729 * y; b = 0.0245786 - 0.4329510 * y; c = -(0.000090537 + 0.238081 * y)
    return (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
back = lambda p: irrt(np.clip((lin(p) - lift) / gain, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6 / ex
rep = {"sets": {k: int(m.sum()) for k, m in sets.items()}, "a": {}, "b": {}, "c": {}}
for k, m in sets.items():
    la = float((back(A[m]) @ W).mean()); o = {"A_means": r1(A[m].mean(0)), "A_lightLevelByModel": round(la, 4)}; tot = 0.0
    for n, P in runs.items():
        lr = float((back(P[m]) @ W).mean()); o[n] = {"means": r1(P[m].mean(0)), "share": round(1 - lr / la, 3)}; tot += 1 - lr / la
    o["theRest_lampsSpotAndAllElse"] = round(1 - tot, 3); rep["a"][k] = o
rep["a"]["PATCH_over_CHEEK_lightLevel"] = round(rep["a"]["PATCH"]["A_lightLevelByModel"] / rep["a"]["CHEEK"]["A_lightLevelByModel"], 3)
prof = []
for c0 in range(940, 1040, 10):
    m = S & (np.arange(A.shape[1])[None, :] >= c0) & (np.arange(A.shape[1])[None, :] < c0 + 10) & (np.arange(A.shape[0])[:, None] >= 545) & (np.arange(A.shape[0])[:, None] <= 575)
    if m.sum() < 20: prof.append({"cols": [c0, c0 + 9], "px": int(m.sum())}); continue
    la = float((back(A[m]) @ W).mean())
    prof.append({"cols": [c0, c0 + 9], "px": int(m.sum()), "A_green": round(float(A[m][:, 1].mean()), 1), "nz": round(float(nzf[m].mean()), 3), "headX_mm": round(float(hx[m].mean()) * 1000, 1), "deepRedShare": round(float(deep(A)[m].mean()), 2),
                 "level": round(la, 4), "topShare": round(1 - float((back(runs["T_manTopAt0"][m]) @ W).mean()) / la, 3), "bounceShare": round(1 - float((back(runs["N_lampBounceAt0"][m]) @ W).mean()) / la, 3)})
rep["a"]["profileRows545to575"] = prof
mc = np.array([0.0, -0.084, 0.010]); mr = np.array([0.036, 0.012, 0.018])
for k, m in sets.items():
    P = np.stack([hx[m], hy[m], hz[m]], 1); d = np.linalg.norm((P - mc) / mr, axis=1)
    rep["b"][k] = {"least": round(float(d.min()), 3), "median": round(float(np.median(d)), 3), "inside_under0.75": int((d < 0.75).sum()), "atItsEdge_0.75to1.15": int(((d >= 0.75) & (d <= 1.15)).sum()), "outside_over1.15": int((d > 1.15).sum())}
def mesh(glb):
    f = open(glb, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
    def acc(i):
        a = g["accessors"][i]; bv = g["bufferViews"][a["bufferView"]]; dt = {5126: "<f4", 5123: "<u2", 5125: "<u4", 5121: "u1"}[a["componentType"]]; nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        off = b0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride", 0); isz = np.dtype(dt).itemsize * nc
        if st and st != isz: return np.stack([np.frombuffer(f, dt, nc, off + i_ * st) for i_ in range(a["count"])]).astype(np.float64)
        return np.frombuffer(f, dt, a["count"] * nc, off).reshape(a["count"], nc).astype(np.float64)
    o = {}
    for nd in g["nodes"]:
        if "mesh" not in nd: 
            if nd.get("name") == "mouth": o["mouthNode"] = nd.get("translation")
            continue
        m = g["meshes"][nd["mesh"]]; p = m["primitives"][0]
        if m["name"] == "head":
            o["pos"] = acc(p["attributes"]["POSITION"]); o["nor"] = acc(p["attributes"]["NORMAL"]); o["uv"] = acc(p["attributes"]["TEXCOORD_0"]); o["tri"] = acc(p["indices"]).astype(np.int64).reshape(-1, 3)
            o["headNodeTransformKeys"] = [k for k in nd if k in ("translation", "rotation", "scale", "matrix")]
        if m["name"].startswith("eyeball"):
            o[m["name"]] = (acc(p["attributes"]["POSITION"]).mean(0) + np.array(nd.get("translation", [0, 0, 0]))).tolist(); o[m["name"] + "_keys"] = [k for k in nd if k in ("translation", "rotation", "scale", "matrix")]
    return o
def nearest(P, Q):
    idx = np.zeros(len(P), np.int64); dist = np.zeros(len(P)); Qf = Q.astype(np.float32)
    for i in range(0, len(P), 256):
        d = np.linalg.norm(P[i:i + 256, None, :].astype(np.float32) - Qf[None], axis=2); idx[i:i + 256] = d.argmin(1); dist[i:i + 256] = d.min(1)
    return idx, dist
ang = lambda a, b: np.degrees(np.arccos(np.clip((a * b).sum(-1) / (np.linalg.norm(a, axis=-1) * np.linalg.norm(b, axis=-1) + 1e-12), -1, 1)))
Fm = mesh(gfilm); Rm = mesh(grough)
def geo(m, name):
    P = np.stack([hx[m], hy[m], hz[m]], 1); idx, dist = nearest(P, Fm["pos"]); o = {"fitToNearestFilmPoint_mm": r3([np.median(dist) * 1000, np.percentile(dist, 95) * 1000, dist.max() * 1000])}
    vi, vd = nearest(Fm["pos"], P); reg = vd <= 0.004; o["filmPointsWithin4mm"] = int(reg.sum()); o["centre_mm"] = r1(P.mean(0) * 1000)
    mn = Fm["nor"][idx].mean(0); o["meanNormal_xyz"] = r3(mn / np.linalg.norm(mn))
    key = np.round(Fm["pos"] * 1e5).astype(np.int64); _, wid = np.unique(key, axis=0, return_inverse=True); wid = wid.reshape(-1)
    regw = set(wid[reg].tolist()); groups = {}
    for i in np.nonzero(np.isin(wid, list(regw)))[0]: groups.setdefault(int(wid[i]), []).append(int(i))
    split = [g_ for g_ in groups.values() if len(g_) > 1]; ns = 0; us = 0; worst = 0.0; seamPts = []
    for g_ in split:
        a = float(max(ang(Fm["nor"][g_[0]], Fm["nor"][j]) for j in g_[1:])); worst = max(worst, a)
        if a > 1.0: ns += 1; seamPts.append(Fm["pos"][g_[0]])
        if any(np.abs(Fm["uv"][g_[0]] - Fm["uv"][j]).max() > 1e-6 for j in g_[1:]): us += 1
    o["pointsSplit"] = len(split); o["splitInNormalOver1Degree"] = ns; o["splitInUv"] = us; o["greatestNormalSplit_deg"] = round(worst, 2)
    tri = Fm["tri"]; tin = reg[tri].all(1); T = tri[tin]; fnm = np.cross(Fm["pos"][T[:, 1]] - Fm["pos"][T[:, 0]], Fm["pos"][T[:, 2]] - Fm["pos"][T[:, 0]]); edges = {}
    for ti, t in enumerate(T):
        w = [int(wid[t[0]]), int(wid[t[1]]), int(wid[t[2]])]
        for e in ((w[0], w[1]), (w[1], w[2]), (w[2], w[0])): edges.setdefault((min(e), max(e)), []).append(ti)
    folds = np.array([float(ang(fnm[v[0]], fnm[v[1]])) for v in edges.values() if len(v) == 2] or [0.0]); o["trianglesInside"] = int(tin.sum())
    o["foldsBetweenTriangles_deg"] = {"edges": int(len(folds)), "median": round(float(np.median(folds)), 2), "p95": round(float(np.percentile(folds, 95)), 2), "greatest": round(float(folds.max()), 2), "over30": int((folds > 30).sum()), "over15": int((folds > 15).sum())}
    ri, rdist = nearest(Fm["pos"][reg], Rm["pos"]); ra = ang(Fm["nor"][reg], Rm["nor"][ri])
    o["filmPointToNearestRoughPoint_mm"] = r3([np.median(rdist) * 1000, np.percentile(rdist, 95) * 1000, rdist.max() * 1000]); o["normalsAngleFilmToRough_deg"] = r3([np.median(ra), np.percentile(ra, 95), ra.max()])
    side = "eyeball_L" if (np.sign(Fm["eyeball_L"][0]) == np.sign(P[:, 0].mean())) else "eyeball_R"; eye = np.array(Fm[side]); mo = np.array(Fm.get("mouthNode") or [np.nan] * 3); c = P.mean(0)
    o["landmarks"] = {"eyeball": side, "eyeballCentre_mm": r1(eye * 1000), "mouthsPinnedPoint_mm": r1(mo * 1000), "centreFromEyeball_mm": round(float(np.linalg.norm(c - eye)) * 1000, 1), "centreFromMouth_mm": round(float(np.linalg.norm(c - mo)) * 1000, 1),
                      "centreLessEyeball_xyz_mm": r1((c - eye) * 1000), "centreLessMouth_xyz_mm": r1((c - mo) * 1000), "extent_x_mm": r1([P[:, 0].min() * 1000, P[:, 0].max() * 1000]), "extent_y_mm": r1([P[:, 1].min() * 1000, P[:, 1].max() * 1000]), "extent_z_mm": r1([P[:, 2].min() * 1000, P[:, 2].max() * 1000])}
    if seamPts: sp = np.array(seamPts); o["nearestSeamPoint_mm"] = {"fromCentre": round(float(np.linalg.norm(sp - c, axis=1).min()) * 1000, 1), "fromEyeball": round(float(np.linalg.norm(sp - eye, axis=1).min()) * 1000, 1), "fromMouth": round(float(np.linalg.norm(sp - mo, axis=1).min()) * 1000, 1)}
    return o
rep["c"]["film"] = {"points": int(len(Fm["pos"])), "triangles": int(len(Fm["tri"])), "headNodeTransformKeys": Fm["headNodeTransformKeys"], "eyeKeys": Fm.get("eyeball_L_keys")}
rep["c"]["rough"] = {"points": int(len(Rm["pos"])), "triangles": int(len(Rm["tri"])), "headNodeTransformKeys": Rm["headNodeTransformKeys"]}
rep["c"]["PATCH"] = geo(PATCH, "PATCH"); rep["c"]["frontCheek897_baseline"] = geo(like, "like"); rep["c"]["CHEEK"] = geo(CHEEK, "CHEEK")
reg = np.zeros(A.shape[:2], bool); reg[Y0:Y1 + 1, C0:C1 + 1] = True; ys, xs = np.nonzero(PATCH); runl = []; hitEnd = 0
for y, x in zip(ys, xs):
    c = x
    while c <= C1 and skin[y, c]: c += 1
    runl.append(c - x); hitEnd += int(c > C1)
runl = np.array(runl); pp = np.stack([hx, hy, hz], 2); st = np.linalg.norm(pp[:, 1:] - pp[:, :-1], axis=2)[PATCH[:, :-1] & PATCH[:, 1:]]
rep["c"]["skinsEdgeToTheRightOfThePATCH"] = {"px_least_median_greatest": [int(runl.min()), float(np.median(runl)), int(runl.max())], "reachTheFitsRegionEnd": hitEnd, "mmPerPxAlongARow_median": round(float(np.median(st)) * 1000, 3), "pxWithin5pxOfTheEdge": int((runl <= 5).sum())}
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
