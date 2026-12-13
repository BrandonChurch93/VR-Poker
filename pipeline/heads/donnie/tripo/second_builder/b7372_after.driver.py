# B7372 (6): AFTER THE START, the counts beside still A's, the box's mean colour beside each, and the pair of
# pictures of the first box (A beside run G) at drawn size and at three times (nearest px, no smoothing).
# usage: python3 b7372_after.driver.py <still A> <folder of the runs> <out.json> <pair 1x.png> <pair 3x.png>
import glob, hashlib, json, sys
import numpy as np
from PIL import Image
fa, d, out, p1, p3 = sys.argv[1:6]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(fa); box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True
box2 = np.zeros(A.shape[:2], bool); box2[470:651, 900:1091] = True; dA = deep(A) & box1
r1 = lambda a: [round(float(x), 1) for x in a]
def cnt(p):
    l = lin(p[dA]); return {"first": int((deep(p) & box1).sum()), "wider": int((deep(p) & box2).sum()), "ofAsStillDeep": int((deep(p) & dA).sum()),
            "enterFirst": int((deep(p) & box1 & ~dA).sum()), "firstBoxMean": r1(p[box1].mean(0)), "widerBoxMean": r1(p[box2].mean(0)), "medianOnAs": r1(np.median(p[dA], 0)),
            "medianLinearRedOverGreenOnAs": round(float(np.median(l[:, 0] / np.maximum(l[:, 1], 1e-9))), 4)}
rep = {"boxes": {"first": [940, 1040, 520, 590], "wider": [900, 1090, 470, 650]}, "A": cnt(A), "runs": {}}
for r in "GK":
    f = sorted(glob.glob(f"{d}/rest.{r}.film.night.later.s3.t*.png"))
    if not f: rep["runs"][r] = "NOT DRAWN"; continue
    P = rd(f[0]); c = cnt(P); c["file"] = f[0].split("/")[-1]; c["sha256"] = hashlib.sha256(open(f[0], "rb").read()).hexdigest(); c["pxDifferFromA"] = int((np.abs(P - A).max(2) > 0).sum()); rep["runs"][r] = c
    if r == "G":
        a = A[520:591, 940:1041].astype(np.uint8); g = P[520:591, 940:1041].astype(np.uint8)
        pair = np.concatenate([a, np.zeros((71, 4, 3), np.uint8), g], 1); im = Image.fromarray(pair); im.save(p1)
        im.resize((pair.shape[1] * 3, pair.shape[0] * 3), Image.NEAREST).save(p3)
        rep["pair"] = {"what": "the first box (px 940..1040 by 520..590): still A on the left, run G on the right, 4 black px between", "1x": [p1.split("/")[-1], hashlib.sha256(open(p1, "rb").read()).hexdigest(), list(im.size)], "3x": [p3.split("/")[-1], hashlib.sha256(open(p3, "rb").read()).hexdigest(), [pair.shape[1] * 3, pair.shape[0] * 3]]}
json.dump(rep, open(out, "w"), indent=1); print(json.dumps(rep))
