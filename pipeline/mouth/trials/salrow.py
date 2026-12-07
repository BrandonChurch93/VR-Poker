#!/usr/bin/env python3
"""salrow.py <label> [x0,y0,x1,y1]: B2890 (1), read from salrow.sh's three stills (plain, part mask, part mask without the skin) of Sal on film at D2.10's peak
from the front at 13.3 degrees upright, 1080 x 1080 px. Parts by the mask's colour (islands.py's palette). Printed:
  the upper row's px seen (mask) and its px with the skin left out (noskin): the difference is what the skin covers (the cigar hides the same px in both);
  at the midline (the picture's middle column, x 540: the view aims at his mouth) and at the left third (a third of the mouth's width in from the picture's
  left corner, the width taken as twice the left corner's distance from the midline since the cigar hides the right corner): the upper lip's edge (the last
  skin px over the opening), the upper row's top and lower edge with the skin left out, the edge against the lip (px below the lip's edge, minus = hidden
  above it), the row's px seen and covered in that column;
  the pale px of the plain still inside the opening's box (Lum 120 or more, sat under 0.45) by part: which part the readers' pale wedge is."""
import sys, numpy as np
from PIL import Image
l = sys.argv[1]; box = tuple(int(v) for v in sys.argv[2].split(',')) if len(sys.argv) > 2 else (225, 452, 825, 722); O = '/tmp/mouth-proof/salrow'
ld = lambda n: np.array(Image.open(f'{O}/{l}{n}/sal_film_front_D2.10_f35.png').convert('RGB')).astype(float)
P, M, N = ld(''), ld('mask'), ld('noskin')
pal = {'skin': (209, 190, 190), 'upper': (254, 14, 18), 'lower': (158, 222, 86), 'tongue': (242, 218, 102), 'gum': (254, 38, 222), 'lining': (238, 218, 218), 'behind': (160, 222, 218)}
names = list(pal); C = np.array([pal[n] for n in names], float)
def cls(A):
    d = np.linalg.norm(A[:, :, None, :] - C[None, None], axis=3); c = d.argmin(2); c[d.min(2) > 30] = -1; return c
cm, cn = cls(M), cls(N); x0, y0, x1, y1 = box; U = names.index('upper'); LO = names.index('lower'); S = names.index('skin')
inb = np.zeros(cm.shape, bool); inb[y0:y1, x0:x1] = True
um, un = (cm == U) & inb, (cn == U) & inb
# the two tooth rows share nothing but place: the row named upper by the palette is checked to lie over the one named lower
yu = np.nonzero(un)[0].mean() if un.any() else -1; yl = np.nonzero((cn == LO) & inb)[0].mean() if ((cn == LO) & inb).any() else -1
print(f"SALROW {l}: box {box}; mask's px in the box by part {({k: int(((cm == j) & inb).sum()) for j, k in enumerate(names)})}, other {int(((cm == -1) & inb).sum())}; without the skin {({k: int(((cn == j) & inb).sum()) for j, k in enumerate(names)})}; upper row's mean y {yu:.0f}, lower row's {yl:.0f}")
print(f"SALROW {l}: UPPER ROW seen {int(um.sum())} px, with the skin left out {int(un.sum())} px: the skin covers {int(un.sum() - (um & un).sum())} px ({(1 - (um & un).sum() / max(un.sum(), 1)):.2f} of it); LOWER ROW seen {int(((cm == LO) & inb).sum())} px, with the skin left out {int(((cn == LO) & inb).sum())} px")
piece = np.isin(cm, [names.index(k) for k in ('upper', 'lower', 'tongue', 'gum', 'lining')]) & inb
xs = np.nonzero(piece.any(0))[0]; xm = 540; xL = int(xs.min()); xt = int(round(xL + (2 * (xm - xL)) / 3))
print(f"SALROW {l}: the opening's left corner (first column with the piece seen) x {xL}; midline x {xm}; left third x {xt}; the upper row with the skin left out spans x {np.nonzero(un.any(0))[0].min()}-{np.nonzero(un.any(0))[0].max()}, seen x {(np.nonzero(um.any(0))[0].min() if um.any() else -1)}-{(np.nonzero(um.any(0))[0].max() if um.any() else -1)}")
xR = int(np.nonzero(un.any(0))[0].max()); cu = um[:, xL:xR + 1].sum(0)
print(f"SALROW {l}: ACROSS: of the {xR - xL + 1} columns from the left corner x {xL} to the row's end at the cigar x {xR}, the upper row is seen 7 px or more tall (3 px of a 640 px close still) in {int((cu >= 7).sum())} ({(cu >= 7).mean():.2f}), 1 px or more in {int((cu >= 1).sum())} ({(cu >= 1).mean():.2f}); median height where seen {int(np.median(cu[cu > 0])) if (cu > 0).any() else 0} px; left of the midline (x {xL} to {xm}): 7 px or more in {int((um[:, xL:xm].sum(0) >= 7).sum())} of {xm - xL} columns")
for nm, x in (('midline', xm), ('left third', xt)):
    for dx in (0,):
        colp = np.nonzero(piece[:, x])[0]; coln = np.nonzero(un[:, x])[0]; colm = np.nonzero(um[:, x])[0]
        if not len(colp): print(f"SALROW {l}: {nm} x {x}: no px of the piece seen in this column"); continue
        top = colp.min(); sk = np.nonzero((cm[:top, x] == S))[0]; lip = int(sk.max()) if len(sk) else -1
        if not len(coln): print(f"SALROW {l}: {nm} x {x}: upper lip's edge y {lip}; no upper row in this column even with the skin left out"); continue
        print(f"SALROW {l}: {nm} x {x}: upper lip's edge y {lip}; the upper row with the skin left out y {coln.min()}-{coln.max()} ({len(coln)} px tall); its lower edge stands {coln.max() - lip:+d} px against the lip's edge (plus = below it, shown); seen {len(colm)} px (y {(colm.min() if len(colm) else -1)}-{(colm.max() if len(colm) else -1)}), covered by the skin {len(coln) - len(np.intersect1d(coln, colm))} px; what is seen there in the mask under the lip's edge: {names[cm[lip + 1, x]] if cm[lip + 1, x] >= 0 else 'no part (the cigar or the room)'}; plain rgb under the edge {P[lip + 1:lip + 6, x].mean(0).round(0).astype(int).tolist()}")
lum = P @ np.array([.299, .587, .114]); sat = (P.max(2) - P.min(2)) / np.maximum(P.max(2), 1); pale = (lum >= 120) & (sat < 0.45) & inb & (cm != S) & (cm != names.index('behind'))
by = {k: int((pale & (cm == j)).sum()) for j, k in enumerate(names) if (pale & (cm == j)).any()}; by['no part (the cigar or the room)'] = int((pale & (cm == -1)).sum())
ys, xs2 = np.nonzero(pale & (cm == U))
print(f"SALROW {l}: PALE px not on the skin in the box (Lum 120 or more, sat under 0.45): {int(pale.sum())} by part {by}" + (f"; the pale px of the upper row x {xs2.min()}-{xs2.max()}, y {ys.min()}-{ys.max()}, tallest column {int((pale & (cm == U)).sum(0).max())} px, rgb {P[pale & (cm == U)].mean(0).round(0).astype(int).tolist()}" if len(ys) else ''))
