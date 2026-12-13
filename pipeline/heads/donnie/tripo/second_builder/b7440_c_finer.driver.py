# B7440 2 (c), finer, BY FILE, NO PAGE START. The rule is in STATE (pushed before this ran). BODY = PATCH px at column
# 990 and over; STRIP = the other PATCH px; "under the px" = the film points nearest to at least one px of the set.
# usage: python3 b7440_c_finer.driver.py <A> <T> <N> <fit.npz> <look.json> <film head.glb> <out.json>
import json, struct, sys, time
import numpy as np
from PIL import Image
t0 = time.time(); fa, ft, fn, fnpz, flook, gfilm, out = sys.argv[1:8]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(fa); Tt = rd(ft); Nn = rd(fn); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
hx, hy, hz, nzf, smp = [full(n) for n in ("x", "y", "z", "nz", "samples")]; skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1; cols = np.arange(A.shape[1])[None, :] * np.ones((A.shape[0], 1))
like = skin & (hy >= -0.065) & (hy <= -0.020) & (hx >= 0.040) & (hx <= 0.085) & (nzf >= 0.2)
PATCH = S & deep(A); BODY = PATCH & (cols >= 990); STRIP = PATCH & (cols < 990)
r1 = lambda a: [round(float(x), 1) for x in a]; r3 = lambda a: [round(float(x), 3) for x in a]; W = np.array([0.2126, 0.7152, 0.0722])
look = json.load(open(flook)); gain = np.array(look["grade"]["gain"], float); lift = np.array(look["grade"]["lift"], float); ex = float(look["exposure"])
Min = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mout = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
def irrt(y):
    y = np.clip(y, 0, 0.99); a = 1 - 0.983729 * y; b = 0.0245786 - 0.4329510 * y; c = -(0.000090537 + 0.238081 * y)
    return (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
back = lambda p: irrt(np.clip((lin(p) - lift) / gain, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6 / ex
f = open(gfilm, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
def acc(i):
    a = g["accessors"][i]; bv = g["bufferViews"][a["bufferView"]]; dt = {5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]]; nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]
    return np.frombuffer(f, dt, a["count"] * nc, b0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(a["count"], nc).astype(np.float64)
eye = None; mo = None
for nd in g["nodes"]:
    if nd.get("name") == "mouth": mo = np.array(nd["translation"])
    if "mesh" not in nd: continue
    m = g["meshes"][nd["mesh"]]; p = m["primitives"][0]
    if m["name"] == "head": pos = acc(p["attributes"]["POSITION"]); nor = acc(p["attributes"]["NORMAL"]); uv = acc(p["attributes"]["TEXCOORD_0"]); tri = acc(p["indices"]).astype(np.int64).reshape(-1, 3); stride = [g["bufferViews"][g["accessors"][p["attributes"][k]]["bufferView"]].get("byteStride") for k in ("POSITION", "NORMAL", "TEXCOORD_0")]
    if m["name"] == "eyeball_L": eye = acc(p["attributes"]["POSITION"]).mean(0) + np.array(nd.get("translation", [0, 0, 0]))
key = np.round(pos * 1e5).astype(np.int64); _, wid = np.unique(key, axis=0, return_inverse=True); wid = wid.reshape(-1)
cnt = np.bincount(wid); first = {}
for i, w in enumerate(wid): first.setdefault(int(w), []).append(i)
ang = lambda a, b: float(np.degrees(np.arccos(np.clip((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12), -1, 1))))
fnm = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]]); posf = pos.astype(np.float32)
def under(m):
    P = np.stack([hx[m], hy[m], hz[m]], 1); idx = np.zeros(len(P), np.int64)
    for i in range(0, len(P), 256): idx[i:i + 256] = np.linalg.norm(P[i:i + 256, None, :].astype(np.float32) - posf[None], axis=2).argmin(1)
    return P, idx
def read(m):
    P, idx = under(m); c = P.mean(0); ws = set(int(w) for w in wid[idx]); isu = np.isin(wid, list(ws)); tin = isu[tri].sum(1) >= 2; edges = {}
    for ti in np.nonzero(tin)[0]:
        w = [int(wid[v]) for v in tri[ti]]
        for e in ((w[0], w[1]), (w[1], w[2]), (w[2], w[0])): edges.setdefault((min(e), max(e)), []).append(ti)
    folds = np.array([ang(fnm[v[0]], fnm[v[1]]) for v in edges.values() if len(v) == 2] or [0.0]); nsp = []; usp = []
    for w in ws:
        gq = first[w]
        if len(gq) < 2: continue
        if max(ang(nor[gq[0]], nor[j]) for j in gq[1:]) > 1.0: nsp.append(pos[gq[0]])
        if any(np.abs(uv[gq[0]] - uv[j]).max() > 1e-6 for j in gq[1:]): usp.append(pos[gq[0]])
    def wherep(pts):
        if not pts: return None
        a = np.array(pts); return {"points": len(pts), "nearestFromCentre_mm": round(float(np.linalg.norm(a - c, axis=1).min()) * 1000, 1), "fromEyeball_mm": r1([np.linalg.norm(a - eye, axis=1).min() * 1000, np.linalg.norm(a - eye, axis=1).max() * 1000]),
                                   "fromMouth_mm": r1([np.linalg.norm(a - mo, axis=1).min() * 1000, np.linalg.norm(a - mo, axis=1).max() * 1000]), "x_mm": r1([a[:, 0].min() * 1000, a[:, 0].max() * 1000]), "y_mm": r1([a[:, 1].min() * 1000, a[:, 1].max() * 1000]), "z_mm": r1([a[:, 2].min() * 1000, a[:, 2].max() * 1000])}
    mn = nor[idx].mean(0); la = float((back(A[m]) @ W).mean())
    return {"px": int(m.sum()), "pointsUnderThePx": len(ws), "triangles": int(tin.sum()), "centre_mm": r1(c * 1000), "centreFromEyeball_mm": round(float(np.linalg.norm(c - eye)) * 1000, 1), "centreFromMouth_mm": round(float(np.linalg.norm(c - mo)) * 1000, 1),
            "x_mm_q5_50_95": r1(np.percentile(P[:, 0], [5, 50, 95]) * 1000), "y_mm_q5_50_95": r1(np.percentile(P[:, 1], [5, 50, 95]) * 1000), "z_mm_q5_50_95": r1(np.percentile(P[:, 2], [5, 50, 95]) * 1000), "meanNormal_xyz": r3(mn / np.linalg.norm(mn)),
            "folds_deg": {"edges": int(len(folds)), "median": round(float(np.median(folds)), 2), "p95": round(float(np.percentile(folds, 95)), 2), "greatest": round(float(folds.max()), 2), "over30": int((folds > 30).sum()), "shareOver30": round(float((folds > 30).mean()), 3)},
            "splitInNormal": wherep(nsp), "splitInUv": wherep(usp), "lightLevelOnA": round(la, 4), "manTopsShare": round(1 - float((back(Tt[m]) @ W).mean()) / la, 3), "bouncesShare": round(1 - float((back(Nn[m]) @ W).mean()) / la, 3), "A_means": r1(A[m].mean(0))}
rep = {"strides": stride, "eyeball_L_mm": r1(eye * 1000), "mouthsPinnedPoint_mm": r1(mo * 1000), "BODY": read(BODY), "STRIP": read(STRIP), "frontCheek897_baseline": read(like), "bandsOfTheBODYByZ": []}
zb = hz[BODY]; qs = np.quantile(zb, [1 / 3, 2 / 3])
for lo, hi, nm in ((qs[1], 9, "front third"), (qs[0], qs[1], "middle third"), (-9, qs[0], "back third")):
    m = BODY & (hz > lo) & (hz <= hi); o = read(m); rep["bandsOfTheBODYByZ"].append({"band": nm, "z_mm": r1([lo * 1000 if lo > -9 else zb.min() * 1000, hi * 1000 if hi < 9 else zb.max() * 1000]), **{k: o[k] for k in ("px", "meanNormal_xyz", "folds_deg", "splitInNormal", "splitInUv", "lightLevelOnA", "manTopsShare", "bouncesShare", "A_means", "y_mm_q5_50_95", "x_mm_q5_50_95")}})
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
