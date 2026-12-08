#!/usr/bin/env python3
"""teethlip.py <name=png:x0,y0,x1,y1> ...: the lead's B3747 (2), the upper teeth's mean Lum over the lower lip's, read on a picture that holds no
nodes (the copy, from a copy in /tmp; never the approved folder). It is the rule of the row "film: his upper teeth as lit stand over his lower lip
as the copy's do" in tests/world.donnie.mouthpage.test.ts (reader m2's rule on sheet m245, written out), with the teeth found by their colour where
the page finds them by its nodes:
  Lum = 0.299 R + 0.587 G + 0.114 B (the readers' weights); a teeth-coloured px = hue 17 to 45 degrees, sat (max-min)/max under 0.47, Lum 90 or over;
  the upper teeth = the largest 4-joined piece of teeth-coloured px that touches no edge of the box and stands under 0.3 of the box's height tall
                    (on the page: the teeth_upper node's outline);
  the lower teeth = the largest 4-joined piece of teeth-coloured px that lies wholly under the upper teeth's lowest px at their 7 middle columns, its
                    centre within a third of the upper teeth's width of their middle (on the page: the teeth_lower node's px in the parts' picture);
  the opening     = the upper teeth and the dark (Lum under 50) 8-joined to them inside the box; W = its width;
  the lip's top   = in each of the opening's 7 middle columns the row under the lowest px of the lower teeth (under the opening's lowest px where the
                    column holds none, or where the opening reaches lower); the median of the 7;
  the crease      = the darkest row (mean Lum of the 7 columns) in the 0.35 W px under the lip's top; the lip's height = crease less top;
  the lip box     = the middle fifth of W wide, the middle 0.7 of the lip's height.
Printed: boxes, px, both means, the ratio, and the ratio by the page rows' other Lum weights (0.2126, 0.7152, 0.0722) beside it, with no bar."""
import sys, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
rnd = lambda v: int(math.floor(v + 0.5))
for k in sys.argv[1:]:
    name, rest = k.split('='); f, bx = rest.split(':'); X0, Y0, X1, Y1 = map(int, bx.split(','))
    a = np.asarray(Image.open(f).convert('RGB')).astype(float)[Y0:Y1, X0:X1]; R, G, B = a[..., 0], a[..., 1], a[..., 2]; H, Wd = R.shape
    lum = 0.299 * R + 0.587 * G + 0.114 * B; mx = a.max(2); mn = a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    d = np.maximum(mx - mn, 1e-9); hue = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60
    teeth = (hue >= 17) & (hue <= 45) & (sat < 0.47) & (lum >= 90); l, n = ndi.label(teeth); objs = ndi.find_objects(l); size = [int((l[sl] == i).sum()) for i, sl in enumerate(objs, 1)]
    up = max((i for i, sl in enumerate(objs, 1) if sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < H and sl[1].stop < Wd and sl[0].stop - sl[0].start < 0.3 * H), key=lambda i: size[i - 1])
    U = l == up; ys, xs = np.nonzero(U); umid = (xs.min() + xs.max()) // 2; ulow = int(np.nonzero(U[:, umid - 3:umid + 4])[0].max()); uw = xs.max() - xs.min() + 1
    under = [i for i, sl in enumerate(objs, 1) if i != up and sl[0].start > ulow and abs(ndi.center_of_mass(l == i)[1] - umid) < uw / 3]
    Lw = (l == max(under, key=lambda i: size[i - 1])) if under else np.zeros_like(U); lys, lxs = np.nonzero(Lw)
    dl, dn = ndi.label((lum < 50) | U, structure=np.ones((3, 3))); op = dl == dl[ys[0], xs[0]]; oys, oxs = np.nonzero(op); W = int(oxs.max() - oxs.min() + 1); mid = int((oxs.min() + oxs.max()) >> 1); tops = []; lowcols = 0
    for c in range(mid - 3, mid + 4):
        lo = np.nonzero(Lw[:, c])[0]; o = np.nonzero(op[:, c])[0]; low = int(lo.max()) if len(lo) else -1; opn = int(o.max()) if len(o) else -1; lowcols += low >= 0
        tops.append((max(low, opn) if low >= 0 else opn) + 1)
    top = sorted(tops)[3]; reach = rnd(0.35 * W); rows = lum[top:min(H, top + reach), mid - 3:mid + 4].sum(1); crease = top + int(np.argmin(rows)); h = crease - top
    bx0, bx1, by0, by1 = rnd(mid - W / 10), rnd(mid + W / 10), rnd(top + 0.15 * h), rnd(top + 0.85 * h); box = (slice(by0, by1 + 1), slice(bx0, bx1 + 1)); lum2 = 0.2126 * R + 0.7152 * G + 0.0722 * B
    print(f"{name}: upper teeth x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}, {int(U.sum())} px, mean Lum {lum[U].mean():.1f}; lower teeth " + (f"x {lxs.min()}-{lxs.max()} y {lys.min()}-{lys.max()}, {int(Lw.sum())} px, mean Lum {lum[Lw].mean():.1f}" if len(lxs) else "none") + f"; opening x {oxs.min()}-{oxs.max()}, W {W}; lip's top y {top} (the 7: {tops}; lower teeth in {lowcols} of 7), crease y {crease}, height {h}; lip box x {bx0}-{bx1} y {by0}-{by1}, mean Lum {lum[box].mean():.1f}; UPPER TEETH OVER LOWER LIP {lum[U].mean() / lum[box].mean():.3f} (no bar, by the weights 0.2126, 0.7152, 0.0722: {lum2[U].mean() / lum2[box].mean():.3f})")
