#!/usr/bin/env python3
# B7457 3: ONE read by file, ONE process, bound 60 s. No page start, no make. Changes nothing.
# The texel red over green on the colour picture of Brandon's Tripo file AS IT CAME, at the places of the sets of item 296
# (PATCH, CHEEK, BLUSH, the front cheek's 897 px of still A), by the measure of item 296: the texel's 3 by 3 mean, made linear,
# the mean over the set's px, mean red over mean green. A px's place on his file: the middle of his nearest triangle to the
# px's place in the head's frame (fit.npz of B7328), his file's places taken from his.inframe.glb (his file laid into the
# head's frame), the picture taken from the file as it came. NO number unless the two files hold the same picture or the same UV.
# The copy of F3 is NOT opened by this tool.
# usage: python3 b7457_read.driver.py <still A> <fit.npz> <his.inframe.glb> <tripo as it came.glb> <SOURCE.sha256> <out.json>
import io, json, sys, time, hashlib, os
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
Image.MAX_IMAGE_PIXELS = None
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import glbio
t0 = time.time(); fa, fnpz, fin, fcame, fsum, fout = sys.argv[1:7]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(fa); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
hx, hy, hz, nz, smp = [full(n) for n in ("x", "y", "z", "nz", "samples")]; skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1
like = skin & (hy >= -0.065) & (hy <= -0.020) & (hx >= 0.040) & (hx <= 0.085) & (nz >= 0.2)
LA = lin(A); sm = np.zeros_like(LA)
for dy in range(-2, 3):
    for dx in range(-2, 3): sm += np.roll(np.roll(LA, dy, 0), dx, 1)
h = sm[..., 0] / np.clip(sm[..., 1], 1e-9, None)
PATCH = S & deep(A); rest = S & ~deep(A); q1, q2 = np.quantile(h[rest], [1 / 3, 2 / 3]); BLUSH = rest & (h >= q2); CHEEK = rest & (h <= q1)
sets = {"PATCH": PATCH, "CHEEK": CHEEK, "BLUSH": BLUSH, "frontCheek897": like}
rep = {"what": "B7457 3: texel red over green on the colour picture of his Tripo file as it came, at the sets of item 296; by file; the copy of F3 NOT opened",
       "setsPx": {k: int(m.sum()) for k, m in sets.items()}, "setsAsItem296": bool([int(m.sum()) for m in sets.values()] == [2011, 1527, 1527, 897])}
sha = lambda b: hashlib.sha256(b).hexdigest()
def prims(J):
    return [(mi, pi, p) for mi, m in enumerate(J["meshes"]) for pi, p in enumerate(m["primitives"]) if "TEXCOORD_0" in p["attributes"] and "material" in p]
def picbytes(J, B, p):
    mat = J["materials"][p["material"]]; ti = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]; im = J["images"][J["textures"][ti]["source"]]; bv = J["bufferViews"][im["bufferView"]]
    o = bv.get("byteOffset", 0); return bytes(B[o:o + bv["byteLength"]])
def one(path):
    J, B = glbio.load(path); ps = prims(J); mi, pi, p = max(ps, key=lambda q: J["accessors"][q[2]["attributes"]["POSITION"]]["count"])
    P = glbio.acc(J, B, p["attributes"]["POSITION"]).astype(np.float64); UV = glbio.acc(J, B, p["attributes"]["TEXCOORD_0"]).astype(np.float64); T = glbio.acc(J, B, p["indices"]).reshape(-1, 3).astype(np.int64)
    pb = picbytes(J, B, p); info = {"meshes": len(J["meshes"]), "primitivesWithUvAndMaterial": len(ps), "used": [mi, pi], "points": int(len(P)), "triangles": int(len(T)), "hasPointColour": bool("COLOR_0" in p["attributes"]),
                                    "pictureBytesSha8": sha(pb)[:8], "pictureBytes": len(pb), "baseColorFactor": J["materials"][p["material"]]["pbrMetallicRoughness"].get("baseColorFactor")}
    del J, B; return P, UV, T, pb, info
cb = open(fcame, "rb").read(); csha = sha(cb); want = open(fsum).read().split()[0]; del cb
rep["cameFile"] = {"sha256_8": csha[:8], "asSOURCE.sha256": bool(csha == want)}
Pc, UVc, Tc, pbc, ic = one(fcame); rep["cameFile"].update(ic)
Pi, UVi, Ti, pbi, ii = one(fin); rep["inFrame"] = dict(ii, sha256_8=sha(open(fin, "rb").read())[:8])
uvSame = bool(UVc.shape == UVi.shape and float(np.abs(UVc - UVi).max()) < 1e-6); triSame = bool(Tc.shape == Ti.shape and bool((Tc == Ti).all()))
pic = np.asarray(Image.open(io.BytesIO(pbc)).convert("RGB")); same = bool(pbc == pbi)
if not same:
    pin = np.asarray(Image.open(io.BytesIO(pbi)).convert("RGB")); same = bool(pin.shape == pic.shape and bool((pin == pic).all())); del pin
rep["same"] = {"uv": uvSame, "triangles": triSame, "picturePx": same, "pictureSize": [int(pic.shape[1]), int(pic.shape[0])]}
if uvSame and triSame:
    # the turn, size and move from the file as it came to the head's frame, by least squares, and what is left
    k = np.linspace(0, len(Pc) - 1, 20000).astype(int); a = Pc[k]; b = Pi[k]; ca = a.mean(0); cbm = b.mean(0); U, Sg, Vt = np.linalg.svd((a - ca).T @ (b - cbm)); d = np.sign(np.linalg.det(Vt.T @ U.T)); R = Vt.T @ np.diag([1, 1, d]) @ U.T
    s = float((Sg * [1, 1, d]).sum() / ((a - ca) ** 2).sum()); res = np.linalg.norm((s * (R @ (a - ca).T).T + cbm) - b, axis=1)
    rep["cameToFrame"] = {"size": round(s, 6), "leftOverMmMedian": round(float(np.median(res)) * 1000, 4), "leftOverMmMax": round(float(res.max()) * 1000, 4)}
del Pc, UVc, Tc
if not (same or (uvSame and triSame)):
    rep["numbers"] = "NONE: the file as it came and the file in the head's frame hold neither the same picture nor the same UV"
else:
    allm = np.zeros(A.shape[:2], bool)
    for m in sets.values(): allm |= m
    Q = np.stack([hx[allm], hy[allm], hz[allm]], 1); lo = Q.min(0) - 0.01; hi = Q.max(0) + 0.01
    keep = ((Pi >= lo) & (Pi <= hi)).all(1)[Ti].any(1); Tk = Ti[keep]; mid = Pi[Tk].mean(1); uv = UVi[Tk].mean(1); tree = cKDTree(mid); H, W = pic.shape[:2]
    LUM = np.array([0.2126, 0.7152, 0.0722]); r1 = lambda a: [round(float(x), 1) for x in a]; r4 = lambda a: [round(float(x), 4) for x in a]; out = {}
    for name, m in sets.items():
        q = np.stack([hx[m], hy[m], hz[m]], 1); dist, j = tree.query(q); tc = np.clip((uv[j, 0] % 1.0 * W).astype(int), 1, W - 2); tr = np.clip((uv[j, 1] % 1.0 * H).astype(int), 1, H - 2); acc = np.zeros((len(q), 3))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): acc += pic[tr + dy, tc + dx]
        T9 = acc / 9.0; l = lin(T9).mean(0); lum = T9 @ LUM
        out[name] = {"px": int(len(q)), "texelMeans": r1(T9.mean(0)), "linear": r4(l), "texelH": round(float(l[0] / l[1]), 4), "texelLevel": round(float(l @ LUM), 4), "texelBlueOverGreen": round(float(l[2] / l[1]), 4),
                     "mmToHisNearestMiddle": {"median": round(float(np.median(dist)) * 1000, 3), "p90": round(float(np.quantile(dist, 0.9)) * 1000, 3), "max": round(float(dist.max()) * 1000, 3)},
                     "shareHairPainted_lumUnder60": round(float((lum < 60).mean()), 4), "shareSkinPainted": round(float(((T9[:, 0] > 110) & (T9[:, 0] - T9[:, 2] > 30) & (T9[:, 1] > 90)).mean()), 4),
                     "differentTrianglesOfHis": int(len(np.unique(j)))}
    out["PATCH_over_CHEEK"] = {"texelH": round(out["PATCH"]["texelH"] / out["CHEEK"]["texelH"], 4), "texelLevel": round(out["PATCH"]["texelLevel"] / out["CHEEK"]["texelLevel"], 4)}
    own = {"PATCH": 2.5629, "CHEEK": 2.6289, "BLUSH": 3.0442, "frontCheek897": 3.2487}
    out["overTheHeadsOwnPictureOfItem296"] = {k: round(out[k]["texelH"] / v, 4) for k, v in own.items()}
    f = out["PATCH_over_CHEEK"]["texelH"]
    out["forecast"] = {"F1_patchOverCheek_0.90_to_1.10": bool(0.90 <= f <= 1.10), "F2_each_within_10_percent_of_the_heads_own": {k: bool(abs(v - 1) <= 0.10) for k, v in out["overTheHeadsOwnPictureOfItem296"].items()},
                       "F3_hairPaintedShareOnPatch_under_0.05": bool(out["PATCH"]["shareHairPainted_lumUnder60"] < 0.05)}
    rep["numbers"] = out; rep["hisTrianglesNearTheSets"] = int(len(Tk))
rep["seconds"] = round(time.time() - t0, 1)
json.dump(rep, open(fout, "w"), indent=1); print(json.dumps(rep)[:6000])
