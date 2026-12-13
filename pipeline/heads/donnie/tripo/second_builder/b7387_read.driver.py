# B7387 (6): ONE READ BY FILE, NO PAGE START. (a) the mean colour of the approved copy's cheek box that answers to
# mine, read ONLY if the match stands (at least half of still A's deep red skin px lie, by the fit of item 288, in
# item 279's mesh box of his left cheek by x and y); else the copy is not opened. (b) H: px levels made linear by
# the sRGB curve, their mean over the box, mean red over mean green; beside it for the film stills, a MODEL, the
# same after the film's gain and curve are taken back. (c) nearest by |ln(H / H approved)|. For (7): the skin's
# red times f on the light's sums (a MODEL, the per-px sums of item 292). For (8): memory by the starts' records.
# usage: python3 b7387_read.driver.py <still A> <still G> <still K> <fit.npz> <look.json> <copy of F3> <record B7355> <record B7372> <out.json>
import json, sys, time
import numpy as np
from PIL import Image
t0 = time.time(); fa, fg, fk, fnpz, flook, f3, rec1, rec2, out = sys.argv[1:10]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
srgb = lambda c: 255.0 * np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 1e-12, None) ** (1 / 2.4) - 0.055)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(fa); G = rd(fg); K = rd(fk); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
hx, hy, nz, smp = [full(n) for n in ("x", "y", "nz", "samples")]; skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; dA = deep(A) & box1; dAs = dA & skin
inY = (hy >= -0.065) & (hy <= -0.020)
mL = skin & inY & (hx >= 0.040) & (hx <= 0.085); mR = skin & inY & (hx <= -0.040) & (hx >= -0.085); mLn = mL & (nz >= 0.2)
like = mLn if int(mLn.sum()) >= 300 else mL
pc = lambda a: [round(float(v), 4) for v in np.percentile(a, [10, 50, 90])]
rep = {"match": {"deepRedSkinPxOfA": int(dAs.sum()), "ofThoseInHisLeftMeshBoxByXY": int((dAs & mL).sum()), "withTheNormalToo": int((dAs & mLn).sum()), "inHisRightMeshBoxByXY": int((dAs & mR).sum()),
                 "share": round(float((dAs & mL).sum() / max(1, dAs.sum())), 4), "headXofAs_p10_50_90": pc(hx[dAs]), "headYofAs_p10_50_90": pc(hy[dAs]), "headNormalZofAs_p10_50_90": pc(nz[dAs]),
                 "likePart": {"rule": "x, y and normal" if like is mLn else "x and y alone (under 300 px with the normal)", "px": int(like.sum()), "ofThemDeepRedInA": int((like & deep(A)).sum()), "inTheFirstBox": int((like & box1).sum())}}}
rep["match"]["stands"] = bool(rep["match"]["share"] >= 0.5)
look = json.load(open(flook)); gain = np.array(look["grade"]["gain"], float); lift = np.array(look["grade"]["lift"], float); ex = float(look["exposure"])
Min = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mout = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
rrt = lambda x: (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081)
def irrt(y):
    y = np.clip(y, 0, 0.99); a = 1 - 0.983729 * y; b = 0.0245786 - 0.4329510 * y; c = -(0.000090537 + 0.238081 * y)
    return (-b + np.sqrt(b * b - 4 * a * c)) / (2 * a)
show = lambda s: srgb(np.clip(np.clip(rrt(np.clip((s * ex / 0.6) @ Min.T, 0, None)) @ Mout.T, 0, 1) * gain + lift, 0, 1))
back = lambda p: irrt(np.clip((lin(p) - lift) / gain, 0, 1) @ np.linalg.inv(Mout).T) @ np.linalg.inv(Min).T * 0.6 / ex
def H(px):
    l = lin(px).mean(0); return round(float(l[0] / l[1]), 4)
def one(P, m, model=True):
    px = P[m]; r = {"px": int(m.sum()), "meanLevels": [round(float(v), 1) for v in px.mean(0)], "H": H(px), "deepRedPx": int(deep(px).sum())}
    if model:
        s = back(px).mean(0); r["curveTakenBack_redOverGreen_MODEL"] = round(float(s[0] / s[1]), 4)
    return r
rep["b"] = {"rule": "H = mean over the box of px made linear by the sRGB curve; mean red over mean green", "stills": {}}
for nm, P in (("A as it stands", A), ("G grey bounce", G), ("K grade off", K)):
    rep["b"]["stills"][nm] = {"likePart": one(P, like), "firstBoxWhole": one(P, box1), "As2144px": one(P, dA)}
if rep["match"]["stands"]:
    F = rd(f3); fb = np.zeros(F.shape[:2], bool); fb[390:501, 640:781] = True
    rep["a"] = {"copy": f3.split("/")[-1], "size": [F.shape[1], F.shape[0]], "box": [640, 780, 390, 500], "approvedBox": one(F, fb, model=False)}
    Hap = rep["a"]["approvedBox"]["H"]; rep["c"] = {}
    for key in ("likePart", "firstBoxWhole", "As2144px"):
        d = {nm: round(float(abs(np.log(v[key]["H"] / Hap))), 4) for nm, v in rep["b"]["stills"].items()}
        rep["c"][key] = {"absLnOfHOverApproved": d, "timesApproved": {nm: round(v[key]["H"] / Hap, 4) for nm, v in rep["b"]["stills"].items()}, "nearest": min(d, key=d.get)}
else:
    rep["a"] = "THE MATCH DOES NOT STAND BY MY RULE: the copy is not opened; (a) and (c) not read"
tab = {}
for f in (0.9, 0.8, 0.7, 0.6):
    P = A.copy(); s = back(A[skin]); s[:, 0] *= f; P[skin] = show(s)
    tab[str(f)] = {"ofAs2144StayDeepRed": int((deep(P) & dA).sum()), "firstBoxDeepRed": int((deep(P) & box1).sum()), "likePart": one(P, like), "firstBoxMean": [round(float(v), 1) for v in P[box1].mean(0)]}
rep["skinsRedTimesF_MODEL"] = {"note": "only px on skin by the fit are moved (the fit's region 860..1130 by 380..720); the rest stand as in A", "f": tab}
mem = {}
for rc in (rec1, rec2):
    r = json.load(open(rc)); gz = {g["at"]: g for g in r["gauges"]}
    for k, v in r["runs"].items():
        rdy = gz.get(f"{k} ready", {}).get("memAvailableMB"); drawn = [g for a, g in gz.items() if a.startswith(f"{k} tick")]
        mem[k] = {"atReadyMB": rdy, "leastMB": v.get("leastMemAvailableMB"), "leastSecondsAfterReady": round(v["leastMemAt"] - v["readySeconds"], 1), "underReadyMB": (rdy - v["leastMemAvailableMB"]) if rdy else None,
                  "atTheStillMB": drawn[0]["memAvailableMB"] if drawn else None, "stillSecondsAfterReady": round(v["drawnSeconds"] - v["readySeconds"], 1)}
rep["memory"] = mem; rep["seconds"] = round(time.time() - t0, 1)
json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
