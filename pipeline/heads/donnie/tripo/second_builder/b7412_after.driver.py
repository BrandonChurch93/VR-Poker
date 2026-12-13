# B7412 (5), AFTER THE START: run X's still beside still A: deep red counts in the first and the wider box, how many
# of A's 2,144 stay, H (px made linear by the sRGB curve, mean over the box, mean red over mean green) over A's
# 2,144 px and at the lit front cheek (the fit's px in item 279's mesh box), the first box's mean; and the pair of
# the first box, A left, X right, 4 black px between, at drawn size and at three times (nearest px).
# usage: python3 b7412_after.driver.py <still A> <still X> <fit.npz> <out.json> <pair 1x.png> <pair 3x.png>
import hashlib, json, sys
import numpy as np
from PIL import Image
fa, fx, fnpz, out, p1, p3 = sys.argv[1:7]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(fa); X = rd(fx); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
hx, hy, nz, smp = [full(n) for n in ("x", "y", "nz", "samples")]; skin = smp > 0
like = skin & (hy >= -0.065) & (hy <= -0.020) & (hx >= 0.040) & (hx <= 0.085) & (nz >= 0.2)
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; box2 = np.zeros(A.shape[:2], bool); box2[470:651, 900:1091] = True; dA = deep(A) & box1
r1 = lambda a: [round(float(x), 1) for x in a]
def H(P, m):
    l = lin(P[m]).mean(0); return round(float(l[0] / l[1]), 4)
def cnt(P):
    return {"first": int((deep(P) & box1).sum()), "wider": int((deep(P) & box2).sum()), "ofAs2144Stay": int((deep(P) & dA).sum()), "enterFirst": int((deep(P) & box1 & ~dA).sum()),
            "H_As2144": H(P, dA), "H_litFrontCheek": H(P, like), "firstBoxMean": r1(P[box1].mean(0)), "meanOnAs2144": r1(P[dA].mean(0)), "meanOnLitFrontCheek": r1(P[like].mean(0)), "litFrontCheekPx": int(like.sum())}
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
rep = {"A": cnt(A), "X": dict(cnt(X), file=fx.split("/")[-1], sha256=sha(fx), pxDifferFromA=int((np.abs(X - A).max(2) > 0).sum()), pxDifferFromAOutsideTheFitsRegion=int((np.abs(X - A).max(2) > 0).sum() - (np.abs(X - A).max(2) > 0)[Y0:Y1 + 1, C0:C1 + 1].sum()))}
a = A[520:591, 940:1041].astype(np.uint8); x = X[520:591, 940:1041].astype(np.uint8)
pair = np.concatenate([a, np.zeros((71, 4, 3), np.uint8), x], 1); im = Image.fromarray(pair); im.save(p1)
im.resize((pair.shape[1] * 3, pair.shape[0] * 3), Image.NEAREST).save(p3)
rep["pair"] = {"what": "the first box (px 940..1040 by 520..590): still A on the left, run X on the right, 4 black px between", "1x": [p1.split("/")[-1], sha(p1), list(im.size)], "3x": [p3.split("/")[-1], sha(p3), [pair.shape[1] * 3, pair.shape[0] * 3]]}
json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
