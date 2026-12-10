#!/usr/bin/env python3
"""prof.py <name=png:x0,y0,x1,y1> ...: B5731 (1), a read with no build. Classes and opening as cols.py (teethlip.py's rules).
Corners = the opening's end columns, y = mean y of the opening in the end 2 columns; the corners' line joins them.
For columns at mid + k W: lipEdge = the first px of the upper teeth piece in that column (the upper lip's lower edge where no dark stands between;
band = dark or other px between the last red px above and that first tooth px); teethLow = the last px of the upper teeth piece; show = teethLow - lipEdge + 1;
lipTop = the first row under the upper teeth where a run of red px 0.15 W long or longer begins = the lower lip's upper edge (the tongue's red runs are shorter; at the row's ends, where no lower tooth shows, the run may be the inside's own red and is no lip);
under = lipTop - teethLow - 1 (px between the upper teeth's lower edge and the lower lip's upper edge), split lower teeth / red (tongue) / the rest (dark).
Each is the median of 3 neighbouring columns. Printed in px, over W, and (edges) as px under the corners' line over W."""
import sys, math, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
KS = [round(-0.36 + 0.04 * i, 2) for i in range(19)]
med = lambda v: sorted(v)[len(v) // 2]
for k in sys.argv[1:]:
    name, rest = k.split('='); f, bx = rest.split(':'); X0, Y0, X1, Y1 = map(int, bx.split(','))
    a = np.asarray(Image.open(f).convert('RGB')).astype(float)[Y0:Y1, X0:X1]; R, G, B = a[..., 0], a[..., 1], a[..., 2]; H, Wd = R.shape
    lum = 0.299 * R + 0.587 * G + 0.114 * B; l7 = 0.2126 * R + 0.7152 * G + 0.0722 * B; mx = a.max(2); mn = a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    d = np.maximum(mx - mn, 1e-9); hue = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60
    teeth = (hue >= 17) & (hue <= 45) & (sat < 0.47) & (lum >= 90); l, n = ndi.label(teeth); objs = ndi.find_objects(l); size = [int((l[sl] == i).sum()) for i, sl in enumerate(objs, 1)]
    up = max((i for i, sl in enumerate(objs, 1) if sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < H and sl[1].stop < Wd and sl[0].stop - sl[0].start < 0.3 * H), key=lambda i: size[i - 1])
    U = l == up; ys, xs = np.nonzero(U)
    dl, dn = ndi.label((lum < 50) | U, structure=np.ones((3, 3))); op = dl == dl[ys[0], xs[0]]; oys, oxs = np.nonzero(op); x0, x1 = int(oxs.min()), int(oxs.max()); W = x1 - x0 + 1; mid = (x0 + x1) >> 1
    cy = lambda cs: float(np.mean([y for c in cs for y in np.nonzero(op[:, c])[0]]))
    yl, yr = cy([x0, x0 + 1]), cy([x1 - 1, x1]); line = lambda c: yl + (yr - yl) * (c - x0) / (x1 - x0)
    red = (G < 0.75 * R) & (l7 >= 50) & ~teeth
    print(f"{name}: W {W} px (corners x {x0} y {yl:.1f}, x {x1} y {yr:.1f}), mid x {mid}; upper teeth piece x {xs.min()}-{xs.max()} = {(xs.max() - xs.min() + 1) / W:.3f} W, {int(U.sum())} px")
    print("   k     x  lipEdge teethLow show show/W band | dark tongue lowTeeth under under/W lipTop | lipEdge and teethLow and lipTop under the corners' line, over W")
    for kk in KS:
        rows = []
        for dc in (-1, 0, 1):
            c = int(math.floor(mid + kk * W + 0.5)) + dc; u = np.nonzero(U[:, c])[0]
            if not len(u): continue
            t, lo = int(u.min()), int(u.max()); y = t - 1; band = 0
            while y >= 0 and not red[y, c]: band += 1; y -= 1
            y = lo + 1; need = int(math.ceil(0.15 * W))
            while y < H and not red[y:y + need, c].all(): y += 1
            seg = slice(lo + 1, y); low = int(teeth[seg, c].sum()); tong = int(red[seg, c].sum()); dark = (y - lo - 1) - low - tong
            rows.append((t, lo, lo - t + 1, band, dark, tong, low, y - lo - 1, y, c))
        if not rows: print(f"  {kk:+.2f}  no upper tooth px"); continue
        m = [med([r[i] for r in rows]) for i in range(10)]; c = m[9]; ln = line(c)
        print(f"  {kk:+.2f} {c:4d}  {m[0]:4d} {m[1]:7d} {m[2]:5d} {m[2] / W:6.3f} {m[3]:4d} | {m[4]:4d} {m[5]:5d} {m[6]:7d} {m[7]:6d} {m[7] / W:6.3f} {m[8]:5d} | {(m[0] - ln) / W:+.3f} {(m[1] + 1 - ln) / W:+.3f} {(m[8] - ln) / W:+.3f}")
