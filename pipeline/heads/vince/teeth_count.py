"""Counts the upper teeth one sees on the 3x mouth pair (sheet half left, render half right).
Rule: a tooth pixel is light and pale (least of R, G, B over `--light`, and R - G under `--pale`: the skin's R - G is
about 58, a tooth's under 25). The upper row is searched between `--from-mm` and `--to-mm` under the eye line (the
picture's top row is `--top-mm`) and within `--half-span-mm` of the middle. In every column the tooth is the longest run of tooth pixels there, at least
`--least-mm` tall; a column's grey is the mean over the middle half of its run. The row of greys, less its own running
median over `--over-mm`, is smoothed over 0.5 mm. A gap is a column with no tooth, or a lowest point lying `--dip`
(grey levels of 255) under the running median. A tooth is the stretch between two gaps; stretches narrower than
`--narrow-mm` are counted apart as slivers.
usage: teeth_count.py --pair mouth_laugh_pair.png [--half 900 --gap 16 --pxmm 6 --top-mm -38]"""
import argparse, json
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--pair', required=True); ap.add_argument('--half', type=int, default=900); ap.add_argument('--gap', type=int, default=16)
ap.add_argument('--pxmm', type=float, default=6.0); ap.add_argument('--top-mm', type=float, default=-38.0)
ap.add_argument('--from-mm', type=float, default=-78.0); ap.add_argument('--to-mm', type=float, default=-99.0)
ap.add_argument('--light', type=int, default=100); ap.add_argument('--pale', type=int, default=40)
ap.add_argument('--least-mm', type=float, default=3.0); ap.add_argument('--dip', type=float, default=5.0)
ap.add_argument('--over-mm', type=float, default=8.0); ap.add_argument('--narrow-mm', type=float, default=3.0)
ap.add_argument('--half-span-mm', type=float, default=45.0)
ap.add_argument('--out')
a = ap.parse_args()
im = np.asarray(Image.open(a.pair).convert('RGB')).astype(float)
r0, r1 = int((a.top_mm - a.from_mm) * a.pxmm), int((a.top_mm - a.to_mm) * a.pxmm)

def count(h):
    h = h[r0:r1]
    tooth = (h.min(2) > a.light) & (h[:, :, 0] - h[:, :, 1] < a.pale)
    grey = h.mean(2)
    W = h.shape[1]; g = np.zeros(W); has = np.zeros(W, bool)
    for x in range(int(W / 2 - a.half_span_mm * a.pxmm), int(W / 2 + a.half_span_mm * a.pxmm)):
        ys = np.flatnonzero(tooth[:, x])
        if len(ys) == 0: continue
        runs = np.split(ys, np.flatnonzero(np.diff(ys) > 2) + 1)
        best = max(runs, key=len)
        if len(best) < a.least_mm * a.pxmm: continue
        n = len(best); mid = best[n // 4: n - n // 4]
        has[x] = True; g[x] = grey[mid, x].mean()
    xs = np.flatnonzero(has)
    if len(xs) == 0: return dict(teeth=0)
    lo, hi = int(xs.min()), int(xs.max())
    k = int(a.over_mm * a.pxmm)
    med = np.array([np.median(g[max(lo, x - k // 2):min(hi, x + k // 2) + 1][has[max(lo, x - k // 2):min(hi, x + k // 2) + 1]]) if has[max(lo, x - k // 2):min(hi, x + k // 2) + 1].any() else 0 for x in range(W)])
    d = np.where(has, g - med, -99.0)
    s = 3; ds = np.convolve(d, np.ones(s) / s, 'same')
    cuts = []
    x = lo
    below = (ds < -a.dip) | ~has
    x = lo
    while x <= hi:
        if below[x]:
            y = x
            while y <= hi and below[y]: y += 1
            cuts.append((x + y - 1) // 2); x = y
        else: x += 1
    merged = []
    for c in cuts:
        if merged and c - merged[-1] < 1.5 * a.pxmm: continue
        merged.append(c)
    edges = [lo] + [c for c in merged if lo + 3 < c < hi - 3] + [hi]
    widths = [round((b - c) / a.pxmm, 1) for c, b in zip(edges[:-1], edges[1:])]
    return dict(teeth=len([w for w in widths if w >= a.narrow_mm]), slivers=len([w for w in widths if w < a.narrow_mm]), widthsMm=widths,
                rowFromMm=round((lo - W / 2) / a.pxmm, 1), rowToMm=round((hi - W / 2) / a.pxmm, 1))

res = dict(pair=a.pair, rule=__doc__.split('usage')[0].strip(), sheet=count(im[:, :a.half]), render=count(im[:, a.half + a.gap:a.half * 2 + a.gap]))
print(json.dumps({k: v for k, v in res.items() if k != 'rule'}))
if a.out: json.dump(res, open(a.out, 'w'), indent=1)
