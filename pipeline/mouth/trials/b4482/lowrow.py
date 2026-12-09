#!/usr/bin/env python3
"""lowrow.py <label=still.png> ...: the lead's B4482 (5), Vince's lower row as a trial "with bars first: height over the upper row's at least 0.35, px over the
upper row's at least 0.15, one unbroken strip, your own through count 0". This tool reads the first three from a lit still and the parts picture beside it
(<still>.parts.png, proofP.mjs --parts); the through count is through.py's. No draw.
The opening = the joined patch of the mouth's parts that holds the upper row (vopen.py's rule and colours). In it, for the upper row (part 1) and the lower row
(part 2): px; the columns it stands in; its height = the median over those columns of the px of that part in the column (and the tallest column, and the box);
then the lower row's height over the upper row's, its px over the upper row's, its width over the upper row's, and its PIECES = joined patches of lower-row px
(8 neighbours) of 4 px or more, each with its px and columns, plus the columns between its first and last where no lower-row px stands (a break).
Bars printed MET / NOT MET by the numbers alone: height at least 0.35 by the median column AND by the box (lowest less highest row of px of each; B4500 (4)), px at least 0.15, 1 piece and 0 columns of break."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'lining': (239, 219, 219), 'part 6': (245, 192, 61), 'part 7': (217, 0, 221), 'skin from behind': (90, 221, 221)}
NAMES = list(PAL); MOUTH = [NAMES.index(n) for n in ('upper row', 'lower row', 'tongue', 'gum', 'lining')]
def row(s):
    cols = np.nonzero(s.any(0))[0]; h = s.sum(0)[cols]; ys = np.nonzero(s.any(1))[0]
    return int(s.sum()), int(cols.min()), int(cols.max()), float(np.median(h)), int(h.max()), int(ys.min()), int(ys.max()), cols
for a in sys.argv[1:]:
    lab, p = a.split('=', 1); lit = np.asarray(Image.open(p).convert('RGB')).astype(int); pa = np.asarray(Image.open(p[:-4] + '.parts.png').convert('RGB')).astype(int)
    d = np.stack([np.sqrt(((pa - np.array(c)) ** 2).sum(-1)) for c in PAL.values()], -1); k = d.argmin(-1)
    k = np.where(abs(lit - pa).max(-1) <= 12, -1, np.where(d.min(-1) > 60, -2, k))
    m = np.isin(k, MOUTH) | (k == -2); lb, n = ndi.label(m); up = k == 1
    op = lb == max(range(1, n + 1), key=lambda i: (up & (lb == i)).sum()); U = op & (k == 1); Lo = op & (k == 2)
    if not Lo.any(): print(f'{lab}: no lower-row px in the opening'); continue
    un, ux0, ux1, uh, uhm, uy0, uy1, _ = row(U); ln, lx0, lx1, lh, lhm, ly0, ly1, lc = row(Lo)
    pl, pn = ndi.label(Lo, structure=np.ones((3, 3))); pcs = [(int((pl == i).sum()), int(np.nonzero((pl == i).any(0))[0].min()), int(np.nonzero((pl == i).any(0))[0].max())) for i in range(1, pn + 1)]
    big = sorted([q for q in pcs if q[0] >= 4], key=lambda q: q[1]); brk = (lx1 - lx0 + 1) - len(lc)
    print(f'{lab}: upper row {un} px, x {ux0} to {ux1} ({ux1 - ux0 + 1}), y {uy0} to {uy1}, height median {uh:.1f} px (tallest column {uhm}); lower row {ln} px, x {lx0} to {lx1} ({lx1 - lx0 + 1}), y {ly0} to {ly1}, height median {lh:.1f} px (tallest column {lhm})')
    hr, pr, hb = lh / uh, ln / un, (ly1 - ly0 + 1) / (uy1 - uy0 + 1)
    print(f'   height over the upper row\'s: by the median column {hr:.3f}, by the box {ly1 - ly0 + 1} over {uy1 - uy0 + 1} = {hb:.3f} (bar 0.35 by both, B4500 (4): {"MET" if min(hr, hb) >= 0.35 else "NOT MET"}); px over the upper row\'s {pr:.3f} (bar 0.15: {"MET" if pr >= 0.15 else "NOT MET"}); width over the upper row\'s {(lx1 - lx0 + 1) / (ux1 - ux0 + 1):.3f}')
    print(f'   pieces of 4 px or more: {len(big)} ({"; ".join(f"{q[0]} px, x {q[1]} to {q[2]}" for q in big)}); smaller: {len(pcs) - len(big)}; columns of break between its ends: {brk} (one unbroken strip: {"MET" if len(big) == 1 and brk == 0 else "NOT MET"})')
