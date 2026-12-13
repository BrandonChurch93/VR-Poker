# B7372 (4)(b)(c)(d) and the forecast of (5), BY FILE, NO START. (b) the mean of the head's own colour picture
# over the px of still A that count as deep red in the first box, through the FITTED throw of item 288
# (fit.npz; a MODEL). (c) the men's skin grade there: its mask and its multiply (src/world/lights.ts, block
# "world.lights:headSkinGrade"; the mouth's keep is left out, said). (d) the red line's band of green for a hue.
# FORECAST of run 1 (the lamp-bounce's colour a grey of the same linear level): stills A and N (bounce at 0) are
# carried back through the film's curve (gain, ACES of three 0.185) to the light's sums, the bounce's part
# (A - N) is recoloured channel by channel, and the px are counted again. A MODEL: no bloom, grain or blur in it.
# usage: python3 b7372_reads.driver.py <head.glb> <still A> <still N> <fit.npz> <look.json> <out.json>
import io, json, struct, sys
import numpy as np
from PIL import Image
glb, fa, fn, fnpz, flook, out = sys.argv[1:7]
f = open(glb, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
hm = [m for m in g["meshes"] if m["name"] == "head"][0]["primitives"][0]
im = g["images"][g["textures"][g["materials"][hm["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; bv = g["bufferViews"][im["bufferView"]]
own = np.asarray(Image.open(io.BytesIO(f[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(np.float64); S = own.shape[0]
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
srgb = lambda c: 255.0 * np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 1e-12, None) ** (1 / 2.4) - 0.055)
A = np.asarray(Image.open(fa).convert("RGB")).astype(np.float64); N = np.asarray(Image.open(fn).convert("RGB")).astype(np.float64)
z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
u, v, smp = [full(n) for n in ("u", "v", "samples")]
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True
box2 = np.zeros(A.shape[:2], bool); box2[470:651, 900:1091] = True
dA = deep(A) & box1; skin = smp > 0; m = dA & skin
tc = np.clip((u * S).astype(int), 1, S - 2); tr = np.clip((v * S).astype(int), 1, S - 2)
acc = np.zeros(A.shape[:2] + (3,))
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1): acc += own[tr + dy, tc + dx]
t = (acc / 9.0)[m]; tl = lin(t); r3 = lambda a: [round(float(x), 4) for x in a]
rep = {"b": {"deepRedPxOfA": int(dA.sum()), "onSkinByFit": int(m.sum()), "offSkinLeftOut": int((dA & ~skin).sum()),
             "meanTexelSrgb": r3(t.mean(0)), "meanTexelLinear": r3(tl.mean(0)),
             "linearRedOverGreenOfMean": round(float(tl[:, 0].mean() / tl[:, 1].mean()), 4),
             "medianLinearRedOverGreen": round(float(np.median(tl[:, 0] / tl[:, 1])), 4)}}
ss = lambda a, b, x: (lambda q: q * q * (3 - 2 * q))(np.clip((x - a) / (b - a), 0, 1))
GR = np.array([1.92, 2.48, 2.28]); sgL = tl @ np.array([0.2126, 0.7152, 0.0722])
mask = ss(0.14, 0.26, sgL) * ss(0.03, 0.09, tl[:, 0] - tl[:, 2]); gd = tl * (1 - mask[:, None]) + tl * GR * mask[:, None]
rep["c"] = {"grade": GR.tolist(), "gradeRedOverGreen": round(1.92 / 2.48, 4), "meanMask": round(float(mask.mean()), 4),
            "shareMaskOver0.99": round(float((mask > 0.99).mean()), 4), "shareMaskUnder0.01": round(float((mask < 0.01).mean()), 4),
            "meanGradedLinear": r3(gd.mean(0)), "gradedRedOverGreenOfMean": round(float(gd[:, 0].mean() / gd[:, 1].mean()), 4),
            "medianGradedRedOverGreen": round(float(np.median(gd[:, 0] / gd[:, 1])), 4), "meanLevelTimes": round(float((gd @ np.array([0.2126, 0.7152, 0.0722])).mean() / sgL.mean()), 4)}
def band(k):
    G = np.arange(0, 100.0); ok = (srgb(np.minimum(1.0, k * lin(G))) - G) >= 60
    return [int(G[ok].min()), int(G[ok].max())] if ok.any() else None
rep["d"] = {"rule": "R - G >= 60 and G < 100.0, on the still's sRGB px 0..255; blue is not read", "bandOfGreenByLinearRedOverGreen": {str(k): band(k) for k in (1.264, 2.0, 2.4, 2.78, 3.0, 3.422, 4.845, 6.0)}}
look = json.load(open(flook)); gain = np.array(look["grade"]["gain"], float); lift = np.array(look["grade"]["lift"], float); ex = float(look["exposure"])
Min = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mout = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
rrt = lambda x: (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081)
def irrt(y):
    y = np.clip(y, 0, 0.99); a = 1 - 0.983729 * y; b = 0.0245786 - 0.4329510 * y; c = -(0.000090537 + 0.238081 * y)
    return (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
show = lambda s: srgb(np.clip(np.clip(rrt(np.clip((s * ex / 0.6) @ Min.T, 0, None)) @ Mout.T, 0, 1) * gain + lift, 0, 1))
back = lambda p: irrt(np.clip((lin(p) - lift) / gain, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6 / ex
SA = back(A); SN = back(N); rt = np.abs(show(SA) - A)[box2]
sky = lin(np.array([255.0, 230.0, 194.0])); Y = float(sky @ np.array([0.2126, 0.7152, 0.0722]))
bnc = np.clip(SA - SN, 0, None); G1 = show(SN + bnc * (Y / sky))
cnt = lambda p: {"first": int((deep(p) & box1).sum()), "wider": int((deep(p) & box2).sum()), "ofAsStillDeep": int((deep(p) & dA).sum()),
                 "firstBoxMean": [round(float(x), 1) for x in p[box1].mean(0)], "medianOnAs": [round(float(x), 1) for x in np.median(p[dA], 0)]}
q = lambda s: round(float(np.median(s[dA][:, 0] / np.maximum(s[dA][:, 1], 1e-9))), 4)
rep["forecast"] = {"greyLinear": round(Y, 6), "skyLinear": r3(sky), "skyRedOverGreen": round(float(sky[0] / sky[1]), 4), "gain": gain.tolist(), "gainRedOverGreen": round(float(gain[0] / gain[1]), 4),
                   "roundTripWorstPxInWider": round(float(rt.max()), 3), "A": cnt(A), "N": cnt(N), "run1Forecast": cnt(G1),
                   "onAs2144MedianLightSumRedOverGreen": {"A": q(SA), "N": q(SN), "bouncePartAminusN": q(bnc), "run1Forecast": q(SN + bnc * (Y / sky))},
                   "onAs2144MedianStillLinearRedOverGreen": {"A": q(lin(A)), "run1Forecast": q(lin(G1))},
                   "bouncePartShareOfGreenLightSum": round(float(np.median(bnc[dA][:, 1] / np.maximum(SA[dA][:, 1], 1e-9))), 4)}
# the chain at A's median green (90): the bounce's colour times the graded mean texel, level set so the still's green is 90
def chain(c):
    lo, hi = 0.0, 50.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if show(mid * c)[1] < 90: lo = mid
        else: hi = mid
    p = show(lo * c); return {"lightSumRedOverGreen": round(float(c[0] / c[1]), 4), "still": [round(float(x), 1) for x in p], "stillLinearRedOverGreen": round(float(lin(p)[0] / lin(p)[1]), 4), "deepRed": bool(p[0] - p[1] >= 60 and p[1] < 100)}
tm = tl.mean(0); gm = gd.mean(0)
rep["chainAtGreen90"] = {"asItStands_sky_x_gradedTexel": chain(sky * gm), "greyLight_x_gradedTexel": chain(np.ones(3) * gm), "sky_x_texelNoGradeMultiply": chain(sky * tm), "sky_x_greySkin": chain(sky)}
# run 2 of my choice (the men's skin grade off, all men): only A's deep red px on skin by the fit are moved (the
# grade's multiply taken out of the light's sums by its mask); the other px stand as in A. A MODEL of those px only.
mk = np.zeros(A.shape[:2]); mk[m] = mask; SK = SA / (1 + mk[..., None] * (GR - 1)); K1 = show(SK)
rep["forecast"]["run2ForecastGradeOff_onlyAsSkinPxMoved"] = {"ofAsStillDeep": int((deep(K1) & dA).sum()), "medianOnAs": [round(float(x), 1) for x in np.median(K1[dA], 0)], "medianStillLinearRedOverGreenOnAs": q(lin(K1))}
json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
