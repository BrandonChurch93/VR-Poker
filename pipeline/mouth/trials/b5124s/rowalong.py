"""B5124 (5), the spread trial, a fact before its bars: the upper row's Lum ALONG the row. The row's px are cut into ten equal parts of its own x span
(part 1 = the picture's left end, part 10 = its right end); printed for each: px, median Lum. Then: the middle (parts 4 to 7) median, each end's
(parts 1, 2 and parts 9, 10) median, each end over the middle, and the row's 10th and 90th percentile and their span (rowspread.py's number).
THE ROWS as in b5124/litrows.py: the copy of F2 (/tmp/apcopy/F2.png, a copy; never the approved file) by rowspread.py's tooth rule and box; a still by
the parts picture's pure paint of the upper row (255,15,19), within 14 on every channel.
usage (from /tmp/mouth-proof/vparts): rowalong.py [<label>/<still without .png> ...]; prints the copy first. Last line of each: JSON."""
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import label
def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def say(name, a, up):
    ys, xs = np.nonzero(up); v = lum(a)[up]; x0, x1 = xs.min(), xs.max() + 1
    k = np.minimum(((xs - x0) * 10) // (x1 - x0), 9)
    px = [int((k == i).sum()) for i in range(10)]; med = [round(float(np.median(v[k == i])), 1) if px[i] else None for i in range(10)]
    mid = float(np.median(v[(k >= 3) & (k <= 6)])); le = float(np.median(v[k <= 1])); ri = float(np.median(v[k >= 8]))
    p10, p90 = np.percentile(v, 10), np.percentile(v, 90)
    out = dict(name=name, px=int(len(v)), xSpan=[int(x0), int(x1 - 1)], tenthsPx=px, tenthsMedian=med, middle=round(mid, 1), leftEnd=round(le, 1), rightEnd=round(ri, 1),
               leftOverMiddle=round(le / mid, 3), rightOverMiddle=round(ri / mid, 3), p10=round(float(p10), 1), p90=round(float(p90), 1), span=round(float(p90 - p10), 1))
    print(f"{name}: upper row {len(v)} px, x {x0}..{x1 - 1}; median Lum by tenths, left to right: {med} (px {px}); middle {out['middle']}, left end {out['leftEnd']} "
          f"({out['leftOverMiddle']} of the middle), right end {out['rightEnd']} ({out['rightOverMiddle']}); 10th {out['p10']}, 90th {out['p90']}, span {out['span']}")
    print(json.dumps(out)); return out
if __name__ == '__main__':
    c = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB')).astype(float); x0, y0, x1, y1 = 1650, 480, 1940, 648; a = c[y0:y1, x0:x1]
    mx, mn = a.max(2), a.min(2); t = (lum(a) >= 110) & ((mx - mn) / np.maximum(mx, 1) < 0.32) & (a[..., 0] - a[..., 1] < 45)
    lab, n = label(t, structure=np.ones((3, 3))); sizes = np.bincount(lab.ravel()); sizes[0] = 0; up = None
    for k in np.argsort(-sizes)[:6]:
        ys, xs = np.nonzero(lab == k)
        if k and ys.min() >= 536 - y0 and ys.max() < 568 - y0 and xs.min() >= 1730 - x0 and xs.max() < 1878 - x0: up = lab == k; break
    say("the copy of F2", a, up)
    PU = np.array((255, 15, 19))
    for s in sys.argv[1:]:
        a = np.array(Image.open(s + '.png').convert('RGB')).astype(float); M = np.array(Image.open(s + '.parts.png').convert('RGB')).astype(int)
        say(s, a, np.abs(M - PU).max(2) < 14)
