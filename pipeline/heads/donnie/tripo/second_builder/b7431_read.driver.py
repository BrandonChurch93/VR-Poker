# B7431 3, BY FILE, NO PAGE START. The rule is in STATE (pushed before this ran). Sets on still A alone, inside the
# first box, on the fit's skin px: PATCH = deep red by the red line; of the rest, by each px's own h (A linear, 5x5
# mean, red over green): BLUSH = highest third, CHEEK = lowest third. (a) the sets' three means and ratios on the three
# stills. (b) the texels of the head's own colour picture under the sets (fit's u, v; 3x3 texels' mean). For 4, MODEL:
# the skin's colour after the grade made grey, its level kept. A map of the sets beside A's own px, at three times.
# usage: python3 b7431_read.driver.py <still A> <still X 0.8> <still X 0.67> <fit.npz> <look.json> <join's film head.glb>
#        <kept later head.glb> <out.json> <map.png>
import io, json, struct, sys, time, hashlib
import numpy as np
from PIL import Image
t0 = time.time(); fa, f8, f67, fnpz, flook, gj, gk, out, fmap = sys.argv[1:10]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
srgb = lambda c: 255.0 * np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 1e-12, None) ** (1 / 2.4) - 0.055)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(fa); stills = {"A_asItStands": A, "X_redTimes0.8": rd(f8), "X_redTimes0.67": rd(f67)}; z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
hx, hy, nz, smp, u, v = [full(n) for n in ("x", "y", "nz", "samples", "u", "v")]; skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1
like = skin & (hy >= -0.065) & (hy <= -0.020) & (hx >= 0.040) & (hx <= 0.085) & (nz >= 0.2)
LA = lin(A); sm = np.zeros_like(LA)
for dy in range(-2, 3):
    for dx in range(-2, 3): sm += np.roll(np.roll(LA, dy, 0), dx, 1)
h = sm[..., 0] / np.clip(sm[..., 1], 1e-9, None)
PATCH = S & deep(A); rest = S & ~deep(A); q1, q2 = np.quantile(h[rest], [1 / 3, 2 / 3]); BLUSH = rest & (h >= q2); CHEEK = rest & (h <= q1)
sets = {"PATCH": PATCH, "BLUSH": BLUSH, "CHEEK": CHEEK, "frontCheek897": like}
r1 = lambda a: [round(float(x), 1) for x in a]; r4 = lambda a: [round(float(x), 4) for x in a]
def where(m):
    ys, xs = np.nonzero(m); return {"px": int(m.sum()), "cols": [int(xs.min()), int(xs.max())], "rows": [int(ys.min()), int(ys.max())], "meanCol": round(float(xs.mean()), 1), "meanRow": round(float(ys.mean()), 1),
                                    "headX": r4([hx[m].min(), hx[m].mean(), hx[m].max()]), "headY": r4([hy[m].min(), hy[m].mean(), hy[m].max()]), "normalZMean": round(float(nz[m].mean()), 3)}
rep = {"sets": {k: where(m) for k, m in sets.items()}, "thirdsOfH": r4([q1, q2]), "skinPxInFirstBox": int(S.sum()), "a": {}}
def reads(P):
    o = {}
    for k, m in sets.items():
        l = lin(P[m]).mean(0); o[k] = {"means": r1(P[m].mean(0)), "linear": r4(l), "H": round(float(l[0] / l[1]), 4), "_l": l}
    for k in ("PATCH", "BLUSH"):
        o[k + "_over_CHEEK"] = {"linearRGB": r4(o[k]["_l"] / o["CHEEK"]["_l"]), "H": round(o[k]["H"] / o["CHEEK"]["H"], 4)}
    for k in sets: del o[k]["_l"]
    return o
for n, P in stills.items(): rep["a"][n] = reads(P)
a0 = rep["a"]["A_asItStands"]
for n in ("X_redTimes0.8", "X_redTimes0.67"):
    for k in ("PATCH_over_CHEEK", "BLUSH_over_CHEEK"): rep["a"][n][k]["H_overAs"] = round(rep["a"][n][k]["H"] / a0[k]["H"], 4); rep["a"][n][k]["sameWithin5Percent"] = bool(abs(rep["a"][n][k]["H_overAs"] - 1) <= 0.05)
def face(glb):
    f = open(glb, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
    hm = [m for m in g["meshes"] if m["name"] == "head"][0]["primitives"][0]
    im = g["images"][g["textures"][g["materials"][hm["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; bv = g["bufferViews"][im["bufferView"]]
    d = f[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]]; return hashlib.sha256(d).hexdigest()[:8], np.asarray(Image.open(io.BytesIO(d)).convert("RGB")).astype(np.float64), hashlib.sha256(f).hexdigest()[:8]
ss = lambda a, b, x: (lambda q: q * q * (3 - 2 * q))(np.clip((x - a) / (b - a), 0, 1)); W = np.array([0.2126, 0.7152, 0.0722]); G = np.array([1.92, 2.48, 2.28])
def texels(own):
    N = own.shape[0]; tc = np.clip((u * N).astype(int), 1, N - 2); tr = np.clip((v * N).astype(int), 1, N - 2); acc = np.zeros(A.shape[:2] + (3,))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): acc += own[tr + dy, tc + dx]
    return acc / 9.0
def bpart(own):
    T = texels(own); TL = lin(T); mk = ss(0.14, 0.26, TL @ W) * ss(0.03, 0.09, TL[..., 0] - TL[..., 2]); o = {}
    for k, m in sets.items():
        l = TL[m].mean(0); o[k] = {"texelMeans": r1(T[m].mean(0)), "texelH": round(float(l[0] / l[1]), 4), "texelLevel": round(float(l @ W), 4), "maskMean": round(float(mk[m].mean()), 4), "texelBlueOverGreen": round(float(l[2] / l[1]), 4)}
    for k in ("PATCH", "BLUSH"):
        tr_ = o[k]["texelH"] / o["CHEEK"]["texelH"]; sr = a0[k + "_over_CHEEK"]["H"]
        o[k + "_over_CHEEK"] = {"texelH": round(tr_, 4), "texelLevel": round(o[k]["texelLevel"] / o["CHEEK"]["texelLevel"], 4), "inThePicture": bool(tr_ >= 1.05), "stillAsHRatio": sr,
                                "shareByLogs": round(float(np.log(tr_) / np.log(sr)), 3) if sr > 1.0001 else None}
    return o, TL, mk
hj, pj, fj = face(gj); hk, pk, fk = face(gk); rep["b"] = {"joinsFilmHead": {"fileSha": fj, "facePictureSha": hj, "size": list(pj.shape[:2])}, "keptLaterHead": {"fileSha": fk, "facePictureSha": hk}, "samePicture": hj == hk}
rep["b"]["onTheJoinsPicture"], TL, mk = bpart(pj)
if hj != hk: rep["b"]["onTheKeptLatersPicture"] = bpart(pk)[0]
# for 4, MODEL: the light's sums of still A; the skin's colour after the grade made grey, its level kept
look = json.load(open(flook)); gain = np.array(look["grade"]["gain"], float); lift = np.array(look["grade"]["lift"], float); ex = float(look["exposure"])
Min = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mout = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
rrt = lambda x: (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081)
def irrt(y):
    y = np.clip(y, 0, 0.99); a = 1 - 0.983729 * y; b = 0.0245786 - 0.4329510 * y; c = -(0.000090537 + 0.238081 * y)
    return (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
show = lambda s: srgb(np.clip(np.clip(rrt(np.clip((s * ex / 0.6) @ Min.T, 0, None)) @ Mout.T, 0, 1) * gain + lift, 0, 1))
back = lambda p: irrt(np.clip((lin(p) - lift) / gain, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6 / ex
s0 = back(A[skin]); d = TL[skin] * (1 - mk[skin][:, None] + mk[skin][:, None] * G); d = np.clip(d, 1e-4, None)
def Hof(P, m):
    l = lin(P[m]).mean(0); return round(float(l[0] / l[1]), 4)
def variant(scale):
    P = A.copy(); P[skin] = np.round(show(s0 * scale)); return {"H_frontCheek": Hof(P, like), "H_PATCH": Hof(P, PATCH), "H_BLUSH": Hof(P, BLUSH), "H_CHEEK": Hof(P, CHEEK), "frontCheekMeans": r1(P[like].mean(0)),
                                                                 "firstBoxMeans": r1(P[box1].mean(0)), "firstBoxDeepRed": int((deep(P) & box1).sum()), "ofAs2144Stay": int((deep(P) & deep(A) & box1).sum())}
rep["model"] = {"asItStands": variant(np.ones(3)), "skinAfterTheGradeMadeGrey_levelKept": variant((d @ W)[:, None] / d),
                "skinsRedOverGreenSetToTheCHEEKsMean": variant(np.stack([(d[:, 1] * float((d[CHEEK[skin]][:, 0].mean()) / d[CHEEK[skin]][:, 1].mean())) / d[:, 0], np.ones(len(d)), np.ones(len(d))], 1)),
                "lightAndSkinSums_redOverGreen": {k: round(float(s0[m[skin]][:, 0].mean() / s0[m[skin]][:, 1].mean()), 4) for k, m in sets.items()},
                "skinAfterTheGrade_redOverGreen": {k: round(float(d[m[skin]][:, 0].mean() / d[m[skin]][:, 1].mean()), 4) for k, m in sets.items()}}
rep["model"]["lightAlone_redOverGreen_sumsOverSkin"] = {k: round(rep["model"]["lightAndSkinSums_redOverGreen"][k] / rep["model"]["skinAfterTheGrade_redOverGreen"][k], 4) for k in sets}
b = A[520:591, 940:1041].copy(); mp = np.repeat(b.mean(2, keepdims=True), 3, 2)
for k, c in (("PATCH", (255, 0, 0)), ("BLUSH", (255, 0, 255)), ("CHEEK", (0, 200, 0))): mp[sets[k][520:591, 940:1041]] = c
pair = np.concatenate([b, np.zeros((b.shape[0], 4, 3)), mp], 1).astype(np.uint8); Image.fromarray(pair).resize((pair.shape[1] * 3, pair.shape[0] * 3), Image.NEAREST).save(fmap)
rep["map"] = {"file": fmap.split("/")[-1], "sha256_8": hashlib.sha256(open(fmap, "rb").read()).hexdigest()[:8], "what": "the first box at three times: still A's own px on the left; on the right A in grey with PATCH red, BLUSH magenta, CHEEK green"}
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
