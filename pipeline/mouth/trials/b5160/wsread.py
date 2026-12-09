"""B5160 (3): the widest speech shape (the recipe's aaWidest baked into the rest place), the level trial (VT89) beside the one-tooth trial over it (VT90L),
film, 13.3 (seat6) and 26.3 (seat) degrees. usage: wsread.py <VT89's stills dir> <VT90L's stills dir>. Printed, both side by side: px that differ at all,
lit and parts, with their box; D = that box (lit and parts together) grown 20 px; inside D and in the whole still: the lower row's pure paint
(156,221,86) and the gums' pure paint (255,39,221), within 6 summed over the channels (lowertop.py's and endpieces.py's rule); the lit px's mean RGB on
the px of D that differ. WEAKNESS, said: the tooth's px are found by the px that differ (by (F2) no row moves but the tooth's and its gum's), so "px that
differ outside D" is 0 by its make and reads nothing."""
import sys, numpy as np
from PIL import Image
A, B = sys.argv[1:3]
for s in ('vince_film_seat6_aaWidest', 'vince_film_seat_aaWidest'):
    la, lb = [np.array(Image.open(f"{d}/{s}.png").convert('RGB')).astype(int) for d in (A, B)]
    pa, pb = [np.array(Image.open(f"{d}/{s}.parts.png").convert('RGB')).astype(int) for d in (A, B)]
    dl = np.abs(la - lb).max(2); dp = np.abs(pa - pb).max(2); m = (dl > 0) | (dp > 0)
    print(f"{s}: px differing at all: lit {int((dl > 0).sum())} (by over 8: {int((dl > 8).sum())}, greatest {int(dl.max())}), parts {int((dp > 0).sum())}")
    if not m.any(): print("   the two stills are the same px for px"); continue
    ys, xs = np.nonzero(m); x0, x1, y0, y1 = xs.min() - 20, xs.max() + 20, ys.min() - 20, ys.max() + 20
    print(f"   their box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; D = x {x0}..{x1}, y {y0}..{y1}")
    D = np.zeros_like(m); D[max(y0, 0):y1 + 1, max(x0, 0):x1 + 1] = True
    for n, p, l in (("the level trial", pa, la), ("the one-tooth trial", pb, lb)):
        lo = np.abs(p - np.array((156, 221, 86))).sum(2) <= 6; gm = np.abs(p - np.array((255, 39, 221))).sum(2) <= 6
        gy = np.nonzero(gm & D)[0]
        print(f"   {n}: lower row's paint {int(lo.sum())} px in the still, {int((lo & D).sum())} in D; gums' paint {int(gm.sum())} px in the still, {int((gm & D).sum())} in D"
              + (f" (y {gy.min()}..{gy.max()})" if len(gy) else "") + f"; lit mean RGB on the px that differ {[int(v) for v in l[m].mean(0)]}")
    lo_a = np.abs(pa - np.array((156, 221, 86))).sum(2) <= 6; lo_b = np.abs(pb - np.array((156, 221, 86))).sum(2) <= 6
    for n, lo in (("the level trial", lo_a), ("the one-tooth trial", lo_b)):
        yy, xx = np.nonzero(lo & D)
        if len(yy): print(f"   {n}: the lower row's paint in D: x {xx.min()}..{xx.max()}, y {yy.min()}..{yy.max()}; its top edge by column (first 40 columns from the right): {[int(yy[xx == c].min()) for c in sorted(set(xx))[::-1][:40]]}")
