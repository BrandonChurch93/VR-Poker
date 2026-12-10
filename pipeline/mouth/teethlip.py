#!/usr/bin/env python3
"""teethlip.py <name=png:x0,y0,x1,y1> ...: the lead's B3747 (2), the upper teeth's mean Lum over the lower lip's, read on a picture that holds no
nodes (the copy, from a copy in /tmp; never the approved folder). It is the rule of the row "film: his upper teeth as lit stand over his lower lip
as the copy's do" in tests/world.donnie.mouthpage.test.ts (reader m2's rule on sheet m245, written out), with the teeth found by their colour where
the page finds them by its nodes:
  Lum = 0.299 R + 0.587 G + 0.114 B (the readers' weights); a teeth-coloured px = hue 17 to 45 degrees, sat (max-min)/max under 0.47, Lum 90 or over;
  the upper teeth = the largest 4-joined piece of teeth-coloured px that touches no edge of the box and stands under 0.3 of the box's height tall
                    (on the page: the teeth_upper node's outline);
  the opening     = the upper teeth and the dark (Lum under 50) 8-joined to them inside the box; W = its width;
  the lip's top   = in each of the opening's 7 middle columns, going down from the opening's lowest px, the row under the first run of teeth-coloured px
                    that begins within 0.35 W (the lower row as the picture shows it), under the opening's lowest px where the column holds no such
                    run; the median of the 7. The page reads it the same way on the picture as lit (not by its teeth_lower node, which shows no px
                    there at the laugh);
  the crease      = the darkest row (mean Lum of the 7 columns) in the 0.35 W px under the lip's top; the lip's height = crease less top;
  the lip box     = the middle fifth of W wide, the middle 0.7 of the lip's height.
Printed: boxes, px, both means, the ratio, and the ratio by the page rows' other Lum weights (0.2126, 0.7152, 0.0722) beside it, with no bar.
The second rule (the lead's B4766 (1), Dec 9; the band readers w1, tz4, mo2 and x1 took on sheets m371 and m372 as "the lower lip right under" the teeth):
  the lip's top band = the middle fifth of W wide, round(0.05 W) rows high (1 at the least), from the third row under the lower teeth's last row
                       (the lip's top + 2), whatever the lip's height;
  printed after the first: the band's box and mean Lum, THE UPPER TEETH OVER THE LIP'S TOP BAND, and THE LIP'S OWN FALL = the top band's mean Lum
  over the lip box's (the first rule's box), each with the other weights' number beside it. The first ratio is the product of the two."""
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
    dl, dn = ndi.label((lum < 50) | U, structure=np.ones((3, 3))); op = dl == dl[ys[0], xs[0]]; oys, oxs = np.nonzero(op); W = int(oxs.max() - oxs.min() + 1); mid = int((oxs.min() + oxs.max()) >> 1); tops = []; lowcols = 0; reach = rnd(0.35 * W); lows = []
    for c in range(mid - 3, mid + 4):
        o = np.nonzero(op[:, c])[0]; opn = int(o.max()) if len(o) else -1; y = opn + 1
        while y < min(H, opn + 1 + reach) and not teeth[y, c]: y += 1
        if y < min(H, opn + 1 + reach):
            first = y
            while y + 1 < H and teeth[y + 1, c]: y += 1
            lowcols += 1; lows.append((first, y)); tops.append(y + 1)
        else: tops.append(opn + 1)
    top = sorted(tops)[3] ; rows = lum[top:min(H, top + reach), mid - 3:mid + 4].sum(1); crease = top + int(np.argmin(rows)); h = crease - top
    bx0, bx1, by0, by1 = rnd(mid - W / 10), rnd(mid + W / 10), rnd(top + 0.15 * h), rnd(top + 0.85 * h); box = (slice(by0, by1 + 1), slice(bx0, bx1 + 1)); lum2 = 0.2126 * R + 0.7152 * G + 0.0722 * B
    print(f"{name}: upper teeth x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}, {int(U.sum())} px, mean Lum {lum[U].mean():.1f}; lower teeth (the first run of teeth-coloured px under the opening in each of the 7 middle columns) rows " + (f"{min(a for a, b in lows)}-{max(b for a, b in lows)}" if lows else "none") + f"; opening x {oxs.min()}-{oxs.max()}, W {W}; lip's top y {top} (the 7: {tops}; lower teeth in {lowcols} of 7), crease y {crease}, height {h}; lip box x {bx0}-{bx1} y {by0}-{by1}, mean Lum {lum[box].mean():.1f}; UPPER TEETH OVER LOWER LIP {lum[U].mean() / lum[box].mean():.3f} (no bar, by the weights 0.2126, 0.7152, 0.0722: {lum2[U].mean() / lum2[box].mean():.3f})")
    ty0 = top + 2; ty1 = ty0 + max(1, rnd(0.05 * W)) - 1; band = (slice(ty0, ty1 + 1), slice(bx0, bx1 + 1))
    print(f"{name}: the lip's top band x {bx0}-{bx1} y {ty0}-{ty1} ({max(1, rnd(0.05 * W))} rows, from the third row under the lower teeth), mean Lum {lum[band].mean():.1f}; THE UPPER TEETH OVER THE LIP'S TOP BAND {lum[U].mean() / lum[band].mean():.3f} (by the weights 0.2126, 0.7152, 0.0722: {lum2[U].mean() / lum2[band].mean():.3f}); THE LIP'S OWN FALL, its top band over its box, {lum[band].mean() / lum[box].mean():.3f} (by the other weights: {lum2[band].mean() / lum2[box].mean():.3f})")
