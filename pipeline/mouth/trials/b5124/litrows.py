"""B5124 (2): the teeth's level by the LIT part alone. For a row of teeth: lit = its px with Lum at or over a share of the row's own high percentile; two
rules, the two readers' of sheet m422: rule 1 = 0.80 of the row's 90th percentile (ka7), rule 2 = 0.85 of its 95th (vq7). Printed for each rule: the upper
row's lit median Lum, the lower row's lit median Lum, lower lit over upper lit; beside, not barred: each row's shaded median and lit share.
THE ROWS. The copy of F2 (/tmp/apcopy/F2.png, a copy; never the approved file): rowspread.py's rule (Lum 110 or more, S under 0.32, R - G under 45, joined
pieces; the upper row the largest piece wholly inside the box 1730,536,1878,568, the lower row the piece in its box 1746,578,1826,602). A still: the px
whose parts picture carries the row's pure paint (upper (255,15,19), lower (156,221,86), within 14 on every channel).
usage (from /tmp/mouth-proof/vparts): litrows.py [<label>/<still without .png> ...]; prints the copy first. Last line of each: JSON."""
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import label
RULES = (("rule 1 (0.80 of the 90th)", 0.80, 90), ("rule 2 (0.85 of the 95th)", 0.85, 95))
def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def part(v, share, pct):
    t = share * np.percentile(v, pct); lit = v >= t
    return dict(litMedian=round(float(np.median(v[lit])), 1), shadedMedian=round(float(np.median(v[~lit])), 1) if (~lit).any() else None, litShare=round(float(lit.mean()), 3), px=int(len(v)))
def say(name, a, up, low):
    out = {"name": name}; vu, vl = lum(a)[up], lum(a)[low]
    for n, share, pct in RULES:
        u, l = part(vu, share, pct), part(vl, share, pct); r = round(l["litMedian"] / u["litMedian"], 3); out[n] = dict(upper=u, lower=l, lowerLitOverUpperLit=r)
        print(f"{name}; {n}: upper lit {u['litMedian']}, lower lit {l['litMedian']}, lower lit over upper lit {r}; beside: upper shaded {u['shadedMedian']}, lit share {u['litShare']} of {u['px']} px; lower shaded {l['shadedMedian']}, lit share {l['litShare']} of {l['px']} px")
    print(json.dumps(out)); return out
if __name__ == '__main__':
    c = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB')).astype(float); x0, y0, x1, y1 = 1650, 480, 1940, 648; a = c[y0:y1, x0:x1]
    mx, mn = a.max(2), a.min(2); t = (lum(a) >= 110) & ((mx - mn) / np.maximum(mx, 1) < 0.32) & (a[..., 0] - a[..., 1] < 45)
    lab, n = label(t, structure=np.ones((3, 3))); sizes = np.bincount(lab.ravel()); sizes[0] = 0
    lowbox = np.zeros_like(t); lowbox[578 - y0:602 - y0, 1746 - x0:1826 - x0] = True; low = (lab == np.bincount(lab[lowbox & t]).argmax()) & lowbox; up = None
    for k in np.argsort(-sizes)[:6]:
        ys, xs = np.nonzero(lab == k)
        if k and ys.min() >= 536 - y0 and ys.max() < 568 - y0 and xs.min() >= 1730 - x0 and xs.max() < 1878 - x0: up = lab == k; break
    say("the copy of F2", a, up, low)
    PU, PL = np.array((255, 15, 19)), np.array((156, 221, 86))
    for s in sys.argv[1:]:
        a = np.array(Image.open(s + '.png').convert('RGB')).astype(float); M = np.array(Image.open(s + '.parts.png').convert('RGB')).astype(int)
        say(s, a, np.abs(M - PU).max(2) < 14, np.abs(M - PL).max(2) < 14)
