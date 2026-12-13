# B7423 (1)(b), BY FILE, NO PAGE START: my MODEL of item 294 (the light's sums of still A carried back through the
# film's gain and curve; the skin's red times f under the men's grade's own mask; shown again), f from 0.79 down
# to 0.40 by 0.01. NAMED: the largest f at which H at the front cheek (the fit's px in item 279's mesh box; H: px
# made linear, mean, mean red over mean green) is at or under <target> times 1.05. Beside it the box's three means
# (px levels), the same scaled so green equals the copy's green, the counts, H over A's 2,144 px. For (1)(c): of
# the head's own colour picture's texels, how many the grade's mask lets through (the mouth's keep left out).
# MENDED after its first run: the shown px are ROUNDED to whole levels, as a still holds them (unrounded, the model
# at f = 1 counted 2,203 where still A has 2,144: px at green 100 exactly fell to 99.99.. and were counted).
# usage: python3 b7423_model.driver.py <still A> <fit.npz> <look.json> <head.glb> <target H> <copy's R,G,B means> <out.json>
import io, json, struct, sys, time, hashlib
import numpy as np
from PIL import Image
t0 = time.time(); fa, fnpz, flook, glb, target, copym, out = sys.argv[1:8]; target = float(target); copym = [float(x) for x in copym.split(",")]
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
srgb = lambda c: 255.0 * np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 1e-12, None) ** (1 / 2.4) - 0.055)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = np.asarray(Image.open(fa).convert("RGB")).astype(np.float64); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
hx, hy, nz, smp, u, v = [full(n) for n in ("x", "y", "nz", "samples", "u", "v")]; skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; box2 = np.zeros(A.shape[:2], bool); box2[470:651, 900:1091] = True; dA = deep(A) & box1
like = skin & (hy >= -0.065) & (hy <= -0.020) & (hx >= 0.040) & (hx <= 0.085) & (nz >= 0.2)
f = open(glb, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
hm = [m for m in g["meshes"] if m["name"] == "head"][0]["primitives"][0]
im = g["images"][g["textures"][g["materials"][hm["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; bv = g["bufferViews"][im["bufferView"]]
jpg = f[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]]
own = np.asarray(Image.open(io.BytesIO(jpg)).convert("RGB")).astype(np.float64); S = own.shape[0]
ss = lambda a, b, x: (lambda q: q * q * (3 - 2 * q))(np.clip((x - a) / (b - a), 0, 1))
def maskof(tl): return ss(0.14, 0.26, tl @ np.array([0.2126, 0.7152, 0.0722])) * ss(0.03, 0.09, tl[..., 0] - tl[..., 2])
tc = np.clip((u * S).astype(int), 1, S - 2); tr = np.clip((v * S).astype(int), 1, S - 2); acc = np.zeros(A.shape[:2] + (3,))
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1): acc += own[tr + dy, tc + dx]
mask = maskof(lin((acc / 9.0)[skin])); pm = maskof(lin(own)); lv = lin(own) @ np.array([0.2126, 0.7152, 0.0722])
look = json.load(open(flook)); gain = np.array(look["grade"]["gain"], float); lift = np.array(look["grade"]["lift"], float); ex = float(look["exposure"])
Min = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mout = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
rrt = lambda x: (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081)
def irrt(y):
    y = np.clip(y, 0, 0.99); a = 1 - 0.983729 * y; b = 0.0245786 - 0.4329510 * y; c = -(0.000090537 + 0.238081 * y)
    return (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
show = lambda s: srgb(np.clip(np.clip(rrt(np.clip((s * ex / 0.6) @ Min.T, 0, None)) @ Mout.T, 0, 1) * gain + lift, 0, 1))
back = lambda p: irrt(np.clip((lin(p) - lift) / gain, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6 / ex
s0 = back(A[skin]); r1 = lambda a: [round(float(x), 1) for x in a]
def H(P, m):
    l = lin(P[m]).mean(0); return round(float(l[0] / l[1]), 4)
def at(fv):
    P = A.copy(); s = s0.copy(); s[:, 0] *= 1 - mask + mask * fv; P[skin] = np.round(show(s)); fm = P[like].mean(0)
    return {"f": fv, "H_frontCheek": H(P, like), "frontCheekMeans": r1(fm), "frontCheekMeansScaledToTheCopysGreen": r1(fm * copym[1] / fm[1]), "H_As2144": H(P, dA), "firstBoxDeepRed": int((deep(P) & box1).sum()),
            "ofAs2144Stay": int((deep(P) & dA).sum()), "widerBoxDeepRed": int((deep(P) & box2).sum()), "firstBoxMeans": r1(P[box1].mean(0)), "meansOnAs2144": r1(P[dA].mean(0))}
rows = [at(round(0.79 - 0.01 * i, 2)) for i in range(40)]; lim = round(target * 1.05, 4)
named = next((r for r in rows if r["H_frontCheek"] <= lim), None)
rep = {"target": target, "within5PercentAtOrUnder": lim, "copysMeans": copym, "named": named, "inTheRange0.50To0.79": bool(named and 0.50 <= named["f"] <= 0.79),
       "asItStands_f1": at(1.0), "at0.8": at(0.8), "sweepHFrontCheek": {str(r["f"]): r["H_frontCheek"] for r in rows},
       "theHeadsPicture": {"sha256_8": hashlib.sha256(jpg).hexdigest()[:8], "size": [own.shape[1], own.shape[0]], "texels": int(pm.size), "maskOver0.5": int((pm > 0.5).sum()), "maskUnder0.01": int((pm < 0.01).sum()),
                           "darkTexelsLevelUnder0.14": int((lv < 0.14).sum()), "ofTheDarkWithMaskOver0.01": int(((lv < 0.14) & (pm > 0.01)).sum()), "meshes": [m["name"] for m in g["meshes"]], "materialOfHead": g["materials"][hm["material"]].get("name")}}
if named:
    sc = named["frontCheekMeansScaledToTheCopysGreen"]; rep["means"] = {"redLessTheCopys": round(sc[0] - copym[0], 1), "blueLessTheCopys": round(sc[2] - copym[2], 1), "stands": bool(abs(sc[0] - copym[0]) <= 10 and abs(sc[2] - copym[2]) <= 15.6)}
rep["seconds"] = round(time.time() - t0, 1); json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
