#!/usr/bin/env python3
# The letters on a bottle's label in a picture: each line's width and height in pixels, to a part of a pixel.
#   python3 letters.py <picture> --window x0,y0,x1,y1
# The window is a part of the picture that holds the label's lines of letters and mostly the label's ground.
# The ground's colour is the most common colour in the window; the ground is the largest patch of pixels near
# that colour, with its holes filled; the ink of a pixel inside it is how far it is from the ground's lightness
# towards the darkest pixel's (0..1; under 0.15 counts as none). The lines of letters lean in the picture (the
# face is seen from the side): the picture is sheared up and down by the lean that makes the rows' ink sums
# sharpest, so each line lies level. A line is a run of rows whose ink is over a tenth of the fullest row's; its
# top, bottom, left and right are where the row sums (column sums) cross a quarter of the line's fullest row
# (column), read between pixels on a straight line. Width is along the lean. Prints JSON. Renders nothing.
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage

def crossing(v, level, from_start):
    idx = list(range(len(v))) if from_start else list(range(len(v) - 1, -1, -1))
    prev = None
    for i in idx:
        if v[i] >= level:
            if prev is None: return float(i)
            a, b = v[prev], v[i]
            return prev + (i - prev) * ((level - a) / (b - a) if b != a else 0.0)
        prev = i
    return None

def sheared(ink, lean):
    h, w = ink.shape
    out = np.zeros_like(ink)
    for x in range(w):
        out[:, x] = ndimage.shift(ink[:, x], -lean * (x - w / 2), order=1, mode="constant", cval=0.0)
    return out

def measure(path, window):
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float64)
    x0, y0, x1, y1 = window
    sub = im[y0:y1, x0:x1]
    q = (sub // 16).astype(np.int64)
    keys = q[..., 0] * 4096 + q[..., 1] * 64 + q[..., 2]
    vals, counts = np.unique(keys, return_counts=True)
    mode = vals[counts.argmax()]
    ground_rgb = sub[keys == mode].mean(axis=0)
    near = np.sqrt(((sub - ground_rgb) ** 2).sum(axis=2)) < 36
    lab, n = ndimage.label(near)
    sizes = ndimage.sum(near, lab, range(1, n + 1))
    patch = ndimage.binary_fill_holes(lab == (int(np.argmax(sizes)) + 1))
    patch = ndimage.binary_erosion(patch, iterations=2)
    lum = sub @ np.array([0.2126, 0.7152, 0.0722])
    ground = float(np.median(lum[near]))
    dark = float(lum[patch].min())
    ink = np.clip((ground - lum) / (ground - dark), 0, 1) * patch
    ink[ink < 0.15] = 0
    leans = np.arange(-0.30, 0.3001, 0.005)
    score = [float((sheared(ink, s).sum(axis=1) ** 2).sum()) for s in leans]
    lean = float(leans[int(np.argmax(score))])
    lev = sheared(ink, lean)
    rows = lev.sum(axis=1)
    on = rows > 0.1 * rows.max()
    runs, y = [], 0
    while y < len(on):
        if on[y]:
            e = y
            while e < len(on) and on[e]: e += 1
            if e - y >= 3: runs.append((y, e))
            y = e
        else: y += 1
    lines = []
    along = (1 + lean * lean) ** 0.5
    for (a, e) in runs:
        a2, e2 = max(0, a - 2), min(len(rows), e + 2)
        rr = rows[a2:e2]
        top, bot = crossing(rr, 0.25 * rr.max(), True), crossing(rr, 0.25 * rr.max(), False)
        cols = lev[a2:e2].sum(axis=0)
        left, right = crossing(cols, 0.25 * cols.max(), True), crossing(cols, 0.25 * cols.max(), False)
        wd, ht = (right - left + 1) * along, bot - top + 1
        lines.append({"width": round(wd, 2), "height": round(ht, 2), "widthOverHeight": round(wd / ht, 4), "left": round(x0 + left, 2), "top": round(y0 + a2 + top, 2), "ink": round(float(lev[a2:e2].sum()), 1)})
    return {"picture": "/".join(path.split("/")[-3:]), "window": window, "groundColour": [round(float(c)) for c in ground_rgb], "patchPixels": int(patch.sum()), "lean": round(lean, 3), "lines": lines}

if __name__ == "__main__":
    win = [int(n) for n in sys.argv[sys.argv.index("--window") + 1].split(",")]
    print(json.dumps(measure(sys.argv[1], win)))
