#!/usr/bin/env python3
"""A HAND IN A PICTURE: FINGER LENGTH OVER THE PALM'S BREADTH AS SEEN, AND THE FOLDS ALONG EACH FINGER (the lead's B3133).

  python3 pipeline/look/bench/hands_tools/finger_read.py --image <picture> --breadth "x,y x,y"
      --finger "name tipx,tipy basex,basey" [--finger ...] [--out <png>] [--json <file>]

Give only /tmp copies of approved pictures (rule 3).

--breadth: two rough ends of the hand's breadth at the knuckles, as the picture shows it.
--finger:  a rough tip and a rough base (the knuckle, or the web where the knuckle is not seen; say which in the name).
Every rough tip and breadth's end is moved along its own line, at most SEARCH px either way, to the strongest step
of colour there (the skin's edge); a point written with "!" after it stays where it is given (an edge behind glass).
A base is never moved. Lengths are then plain distances in the picture's pixels: they hold what the eye's angle does to
the hand, so they are a reading of the picture, not of the hand's build (for that: the file's own cut, prop.py's
numbers in the report).

Folds: the lightness along the finger's line from base to tip, averaged over the middle half of its breadth there
(BAND_PX either side), less its own running median over a quarter of the length. A fold is a dip at least FOLD_LEVELS
under that median and no wider than a tenth of the length, away from the two ends (END_SHARE). The script prints each
dip's place (share of the way from base to tip) and depth, so the count can be checked against the picture.
"""
import argparse, json
import numpy as np
from PIL import Image, ImageDraw

SEARCH = 12
FOLD_LEVELS = 6.0
END_SHARE = 0.08

def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]

def sample(img, x, y):
    h, w = img.shape[:2]; x = min(max(x, 0), w - 1.001); y = min(max(y, 0), h - 1.001)
    x0, y0 = int(x), int(y); fx, fy = x - x0, y - y0
    return (img[y0, x0] * (1 - fx) * (1 - fy) + img[y0, x0 + 1] * fx * (1 - fy) + img[y0 + 1, x0] * (1 - fx) * fy + img[y0 + 1, x0 + 1] * fx * fy)

def edge(img, p, toward):
    """p moved along the line p -> toward (and back) to the strongest step of colour within SEARCH px"""
    d = np.array(toward, float) - np.array(p, float); d /= np.hypot(*d) + 1e-9
    best, at = -1.0, 0
    for s in range(-SEARCH, SEARCH + 1):
        a = np.mean([sample(img, *(np.array(p) + d * (s - k))) for k in (1, 2, 3)], axis=0)
        b = np.mean([sample(img, *(np.array(p) + d * (s + k))) for k in (1, 2, 3)], axis=0)
        g = float(np.abs(a - b).sum())
        if g > best: best, at = g, s
    return tuple(np.array(p, float) + d * at)

def pt(s): return tuple(float(v) for v in s.rstrip("!").split(","))
def held(s): return s.endswith("!")

ap = argparse.ArgumentParser(); ap.add_argument("--image", required=True); ap.add_argument("--breadth", required=True)
ap.add_argument("--finger", action="append", default=[]); ap.add_argument("--out"); ap.add_argument("--json"); ap.add_argument("--band", type=float, default=0)
A = ap.parse_args()
im = Image.open(A.image).convert("RGB"); img = np.asarray(im).astype(float); L = lum(img)
bs = A.breadth.split(); b0, b1 = [pt(s) for s in bs]
b0e = b0 if held(bs[0]) else edge(img, b0, b1); b1e = b1 if held(bs[1]) else edge(img, b1, b0); breadth = float(np.hypot(b1e[0] - b0e[0], b1e[1] - b0e[1]))
res = {"image": A.image, "size": list(im.size), "breadthPx": round(breadth, 1), "fingers": []}
dr = ImageDraw.Draw(im); dr.line([b0e, b1e], fill=(0, 255, 255), width=1)
for f in A.finger:
    name, tips, bases = f.rsplit(" ", 2); tip, base = pt(tips), pt(bases)
    tipe = tip if held(tips) else edge(img, tip, base); v = np.array(tipe) - np.array(base); n = float(np.hypot(*v)); u = v / n; across = np.array([-u[1], u[0]])
    band = A.band or max(2.0, 0.07 * n)
    prof = np.array([np.mean([sample(L[..., None], *(np.array(base) + u * t + across * o))[0] for o in np.linspace(-band, band, 7)]) for t in np.arange(0, n, 1.0)])
    k = max(5, int(n * 0.25) | 1); pad = np.pad(prof, k // 2, mode="edge"); med = np.array([np.median(pad[i:i + k]) for i in range(len(prof))]); hp = prof - med
    folds = []; i = int(END_SHARE * n)
    while i < len(hp) - int(END_SHARE * n):
        if hp[i] <= -FOLD_LEVELS:
            j = i
            while j < len(hp) and hp[j] <= -FOLD_LEVELS / 2: j += 1
            i0 = i
            while i0 > 0 and hp[i0 - 1] <= -FOLD_LEVELS / 2: i0 -= 1
            if (j - i0) <= max(3, 0.1 * n): folds.append({"at": round((i0 + j) / 2 / n, 2), "depth": round(float(-hp[i0:j].min()), 1), "widthPx": j - i0})
            i = j
        else: i += 1
    res["fingers"].append({"name": name, "lengthPx": round(n, 1), "overBreadth": round(n / breadth, 2), "folds": folds, "profileSpan": round(float(prof.max() - prof.min()), 1)})
    dr.line([tuple(base), tipe], fill=(255, 0, 255), width=1)
    for fo in folds:
        c = np.array(base) + u * fo["at"] * n; dr.line([tuple(c - across * band), tuple(c + across * band)], fill=(255, 255, 0), width=1)
print(f"{A.image}: breadth {res['breadthPx']} px")
for f in res["fingers"]:
    print(f"  {f['name']}: length {f['lengthPx']} px, over the breadth {f['overBreadth']}; folds {len(f['folds'])} " + " ".join(f"({d['at']}: {d['depth']})" for d in f["folds"]) + f"; lightness along it spans {f['profileSpan']}")
if A.out: im.save(A.out)
if A.json: json.dump(res, open(A.json, "w"), indent=1)
