#!/usr/bin/env python3
"""copysliver.py [copy.png] [x0,y0,x1,y1]: B3916 (3), the copy's lower sliver read on a /tmp copy of F1 (never the file under references/approved).
In the box of the laughing mouth (default 1620,460,1910,610 of the 2,400 by 1,792 sheet), a px is tooth-pale by three rules, loosest to tightest
(Lum over 150 / 165 / 180, with saturation (max-min)/max under 0.30 / 0.25 / 0.20), and by three rules that take teeth in the lip's shade too (Lum over
45 / 45 / 60 with saturation under 0.40 / 0.36 / 0.44: the lip's skin over the row reads 0.42 to 0.54, the shaded teeth 0.33 to 0.40); the pale px are parted into the upper row (joined pieces whose middle
lies in the box's upper part, over the opening's dark) and the lower sliver (under it). For each rule: the upper row's seen width (columns holding a
pale px of it), its height (median and greatest count of pale px in a column), the sliver's the same, the two shares, and the columns' ends. No draw."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/apcopy/F1.png'
if '/references/approved/' in __import__('os').path.realpath(src): sys.exit('STOPPED: a file under references/approved (B3428 (3)); copy it to /tmp')
box = tuple(int(v) for v in sys.argv[2].split(',')) if len(sys.argv) > 2 else (1620, 460, 1910, 610)
a = np.asarray(Image.open(src).convert('RGB').crop(box)).astype(float); lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]; sat = (a.max(2) - a.min(2)) / np.maximum(a.max(2), 1)
dark = lum < 60; l, n = ndi.label(dark); big = l == (1 + int(np.argmax(ndi.sum(dark, l, range(1, n + 1))))); ys, xs = np.nonzero(big); ymid = (ys.min() + ys.max()) / 2
print(f"{src} box {box}: the opening's dark (Lum under 60, the largest joined piece) {int(big.sum())} px, x {xs.min() + box[0]} to {xs.max() + box[0]}, y {ys.min() + box[1]} to {ys.max() + box[1]}")
grown = ndi.binary_dilation(big, iterations=6)
for L, S in ((150, 0.30), (165, 0.25), (180, 0.20), (45, 0.40), (45, 0.36), (60, 0.44)):
    pale = (lum > L) & (sat < S); l2, n2 = ndi.label(pale, np.ones((3, 3))); up = np.zeros_like(pale); lo = np.zeros_like(pale)
    for i, sl in enumerate(ndi.find_objects(l2)):
        m = l2[sl] == i + 1
        if m.sum() < 6 or not (grown[sl] & m).any(): continue          # a piece counts where it touches the opening's dark (within 6 px)
        cy = sl[0].start + np.nonzero(m)[0].mean()
        (up if cy < ymid else lo)[sl] |= m
    def say(m):
        cols = m.sum(0); c = np.nonzero(cols)[0]
        if not len(c): return 0, 0, 0, 'none'
        ys = np.nonzero(m)[0]; return len(c), float(np.median(cols[c])), int(cols.max()), f"x {c.min() + box[0]} to {c.max() + box[0]} ({c.max() - c.min() + 1} px end to end), y {ys.min() + box[1]} to {ys.max() + box[1]}, {int(m.sum())} px"
    wu, hu, gu, su = say(up); wl, hl, gl, sl_ = say(lo)
    print(f"  Lum over {L}, saturation under {S}: upper row {wu} columns, height median {hu:g} greatest {gu} px, {su} | lower sliver {wl} columns, height median {hl:g} greatest {gl} px, {sl_} | width share {wl / max(wu, 1):.3f}, height share (medians) {hl / max(hu, 1e-9):.3f}")
