# B7412 (4): ONE READ BY FILE ON COPIES, NO PAGE START. H (px made linear by the sRGB curve, the mean over the box,
# mean red over mean green): (a) the copy of F3, item 279's front cheek box; (b) the copy of P3, the side box
# pushed before this run (left out if the argument is "none"); (c) stills A, G, K: the lit front cheek (px of the
# fit's region in item 279's mesh box of his left cheek) and the deep red side (A's 2,144 px; A's skin px of
# them). Then drawn over approved, as a times. For B7412 (5), a MODEL: the skin's red times 0.8 under the men's
# grade's own mask (texel level 0.14..0.26, red less blue 0.03..0.09), on the light's sums of still A.
# usage: python3 b7412_read.driver.py <A> <G> <K> <fit.npz> <look.json> <head.glb> <copy F3> <copy P3|none> <c0,c1,r0,r1 of P3|none> <out.json>
import io, json, struct, sys, time
import numpy as np
from PIL import Image
t0 = time.time(); fa, fg, fk, fnpz, flook, glb, f3, p3, p3box, out = sys.argv[1:11]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
srgb = lambda c: 255.0 * np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 1e-12, None) ** (1 / 2.4) - 0.055)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(fa); G = rd(fg); K = rd(fk); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
hx, hy, nz, smp, u, v = [full(n) for n in ("x", "y", "nz", "samples", "u", "v")]; skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; box2 = np.zeros(A.shape[:2], bool); box2[470:651, 900:1091] = True
dA = deep(A) & box1; dAs = dA & skin
like = skin & (hy >= -0.065) & (hy <= -0.020) & (hx >= 0.040) & (hx <= 0.085) & (nz >= 0.2)
def one(P, m):
    px = P[m]; l = lin(px).mean(0)
    return {"px": int(m.sum()), "meanLevels": [round(float(x), 1) for x in px.mean(0)], "H": round(float(l[0] / l[1]), 4), "deepRedPx": int(deep(px).sum())}
rep = {"H": "px made linear by the sRGB curve; the mean over the box; mean red over mean green", "approved": {}, "drawn": {}}
F = rd(f3); fb = np.zeros(F.shape[:2], bool); fb[390:501, 640:781] = True
rep["approved"]["frontCheek_F3copy"] = dict(one(F, fb), box=[640, 780, 390, 500], size=[F.shape[1], F.shape[0]])
if p3 != "none":
    c0, c1, r0, r1 = [int(x) for x in p3box.split(",")]; P3 = rd(p3); pb = np.zeros(P3.shape[:2], bool); pb[r0:r1 + 1, c0:c1 + 1] = True
    rep["approved"]["side_P3copy"] = dict(one(P3, pb), box=[c0, c1, r0, r1], size=[P3.shape[1], P3.shape[0]])
for nm, P in (("A", A), ("G", G), ("K", K)):
    rep["drawn"][nm] = {"litFrontCheek": one(P, like), "deepRedSide_As2144": one(P, dA), "deepRedSide_AsSkin": one(P, dAs)}
ov = {"frontCheek": round(rep["drawn"]["A"]["litFrontCheek"]["H"] / rep["approved"]["frontCheek_F3copy"]["H"], 4)}
if p3 != "none":
    ov["side_As2144"] = round(rep["drawn"]["A"]["deepRedSide_As2144"]["H"] / rep["approved"]["side_P3copy"]["H"], 4)
    ov["side_AsSkin"] = round(rep["drawn"]["A"]["deepRedSide_AsSkin"]["H"] / rep["approved"]["side_P3copy"]["H"], 4)
    ov["sideOverFront_approved"] = round(rep["approved"]["side_P3copy"]["H"] / rep["approved"]["frontCheek_F3copy"]["H"], 4)
    ov["sideOverFront_drawnA"] = round(rep["drawn"]["A"]["deepRedSide_As2144"]["H"] / rep["drawn"]["A"]["litFrontCheek"]["H"], 4)
rep["drawnAOverApproved_times"] = ov
# the MODEL for B7412 (5)
f = open(glb, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
hm = [m for m in g["meshes"] if m["name"] == "head"][0]["primitives"][0]
im = g["images"][g["textures"][g["materials"][hm["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; bv = g["bufferViews"][im["bufferView"]]
own = np.asarray(Image.open(io.BytesIO(f[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(np.float64); S = own.shape[0]
tc = np.clip((u * S).astype(int), 1, S - 2); tr = np.clip((v * S).astype(int), 1, S - 2); acc = np.zeros(A.shape[:2] + (3,))
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1): acc += own[tr + dy, tc + dx]
tl = lin((acc / 9.0)[skin]); ss = lambda a, b, x: (lambda q: q * q * (3 - 2 * q))(np.clip((x - a) / (b - a), 0, 1))
mask = ss(0.14, 0.26, tl @ np.array([0.2126, 0.7152, 0.0722])) * ss(0.03, 0.09, tl[:, 0] - tl[:, 2])
look = json.load(open(flook)); gain = np.array(look["grade"]["gain"], float); lift = np.array(look["grade"]["lift"], float); ex = float(look["exposure"])
Min = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mout = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
rrt = lambda x: (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081)
def irrt(y):
    y = np.clip(y, 0, 0.99); a = 1 - 0.983729 * y; b = 0.0245786 - 0.4329510 * y; c = -(0.000090537 + 0.238081 * y)
    return (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
show = lambda s: srgb(np.clip(np.clip(rrt(np.clip((s * ex / 0.6) @ Min.T, 0, None)) @ Mout.T, 0, 1) * gain + lift, 0, 1))
back = lambda p: irrt(np.clip((lin(p) - lift) / gain, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6 / ex
P = A.copy(); s = back(A[skin]); s[:, 0] *= 1 - mask + mask * 0.8; P[skin] = show(s)
rep["redTimes0.8UnderTheMask_MODEL"] = {"note": "only px on skin by the fit (region 860..1130 by 380..720) are moved; the mouth's keep is left out; shine is scaled with the skin",
    "meanMaskOnSkinPx": round(float(mask.mean()), 4), "firstBoxDeepRed": int((deep(P) & box1).sum()), "widerBoxDeepRed": int((deep(P) & box2).sum()), "ofAs2144Stay": int((deep(P) & dA).sum()),
    "H_As2144": one(P, dA)["H"], "H_litFrontCheek": one(P, like)["H"], "firstBoxMean": [round(float(x), 1) for x in P[box1].mean(0)], "meanOnAs2144": one(P, dA)["meanLevels"], "meanOnLitFrontCheek": one(P, like)["meanLevels"]}
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
