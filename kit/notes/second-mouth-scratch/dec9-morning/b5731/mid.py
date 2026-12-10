#!/usr/bin/env python3
"""mid.py <name=png:x0,y0,x1,y1> ...: B5731 (1). Upper teeth piece by teethlip.py's rule; for each column from mid - 0.16 W to mid + 0.16 W:
the piece's first row (the upper lip's lower edge) and last row (the row's lower edge), column by column, and show = last - first + 1."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
for k in sys.argv[1:]:
    name, rest = k.split('='); f, bx = rest.split(':'); X0, Y0, X1, Y1 = map(int, bx.split(','))
    a = np.asarray(Image.open(f).convert('RGB')).astype(float)[Y0:Y1, X0:X1]; R, G, B = a[..., 0], a[..., 1], a[..., 2]; H, Wd = R.shape
    lum = 0.299 * R + 0.587 * G + 0.114 * B; mx = a.max(2); mn = a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    d = np.maximum(mx - mn, 1e-9); hue = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60
    teeth = (hue >= 17) & (hue <= 45) & (sat < 0.47) & (lum >= 90); l, n = ndi.label(teeth); objs = ndi.find_objects(l); size = [int((l[sl] == i).sum()) for i, sl in enumerate(objs, 1)]
    up = max((i for i, sl in enumerate(objs, 1) if sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < H and sl[1].stop < Wd and sl[0].stop - sl[0].start < 0.3 * H), key=lambda i: size[i - 1])
    U = l == up; ys, xs = np.nonzero(U)
    dl, dn = ndi.label((lum < 50) | U, structure=np.ones((3, 3))); op = dl == dl[ys[0], xs[0]]; oys, oxs = np.nonzero(op); x0, x1 = int(oxs.min()), int(oxs.max()); W = x1 - x0 + 1; mid = (x0 + x1) >> 1
    r = int(0.16 * W); cs = range(mid - r, mid + r + 1); t = [int(np.nonzero(U[:, c])[0].min()) for c in cs]; lo = [int(np.nonzero(U[:, c])[0].max()) for c in cs]
    print(f"{name}: W {W}, mid {mid}, columns {mid - r} to {mid + r}")
    print("  lip edge  " + ' '.join(f"{v:3d}" for v in t)); print("  teeth low " + ' '.join(f"{v:3d}" for v in lo)); print("  show      " + ' '.join(f"{b - a_ + 1:3d}" for a_, b in zip(t, lo)))
    sh = [b - a_ + 1 for a_, b in zip(t, lo)]; i = int(np.argmin(sh)); print(f"  least show {sh[i]} px at x {mid - r + i} (k {(i - r) / W:+.3f}); median show {sorted(sh)[len(sh) // 2]} px = {sorted(sh)[len(sh) // 2] / W:.3f} W; lip edge lowest {max(t)} highest {min(t)}; teeth low highest {min(lo)} lowest {max(lo)}")
