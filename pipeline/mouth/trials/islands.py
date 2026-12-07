#!/usr/bin/env python3
"""islands.py <plain still> <part mask still> <x0,y0,x1,y1> [name]: bar 4 and B2676 (4), what the red pieces round Vince's lower lip are made of. In the mouth's
box each px is given its part by the mask (redrow.py's colours). The piece's px (upper, lower, tongue, gum, lining) are joined into pieces; the largest is the
opening; every other piece is an ISLAND: the piece seen through the head's skin, away from the opening (bar 4 reads 0 px). Printed for each island of 4 px or
more: its px by part, its box and its mean colour in the plain still. Then UNDER THE LOWER ROW: in the columns where the lower row shows, the px from the row's
foot down 40 px that the plain still shows lit and red (lum 40 or more, red over 1.3 times green), by part: the piece's lining and gum, or the head's skin."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
plain, mask, box = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3].split(',')]; name = sys.argv[4] if len(sys.argv) > 4 else plain.split('/')[-1]
P = np.array(Image.open(plain).convert('RGB').crop(box)).astype(float); M = np.array(Image.open(mask).convert('RGB').crop(box)).astype(float)
pal = {'skin': (209, 190, 190), 'upper': (254, 14, 18), 'lower': (158, 222, 86), 'tongue': (242, 218, 102), 'gum': (254, 38, 222), 'lining': (238, 218, 218), 'behind': (160, 222, 218)}
names = list(pal); C = np.array([pal[n] for n in names], float)
D = ((M[:, :, None, :] - C[None, None, :, :]) ** 2).sum(-1); cls = np.argmin(D, -1); other = D.min(-1) > 30 ** 2
piece = np.isin(cls, [names.index(k) for k in ('upper', 'lower', 'tongue', 'gum', 'lining')]) & ~other
lab, n = ndimage.label(piece, structure=np.ones((3, 3))); sizes = ndimage.sum(piece, lab, range(1, n + 1)); big = 1 + int(np.argmax(sizes)); out = []; tot = 0
for i in range(1, n + 1):
    if i == big or sizes[i - 1] < 4: continue
    m = lab == i; ys, xs = np.nonzero(m); tot += int(m.sum())
    out.append(f"{int(m.sum())} px {({k: int((m & (cls == j)).sum()) for j, k in enumerate(names) if (m & (cls == j)).any()})} at x {xs.min() + box[0]}-{xs.max() + box[0]}, y {ys.min() + box[1]}-{ys.max() + box[1]}, rgb {P[m].mean(0).round(0).astype(int).tolist()}")
lum = 0.2126 * P[..., 0] + 0.7152 * P[..., 1] + 0.0722 * P[..., 2]; red = (lum >= 40) & (P[..., 0] > 1.3 * P[..., 1]); lo = (cls == names.index('lower')) & ~other; under = np.zeros_like(red)
for x in range(P.shape[1]):
    l = np.nonzero(lo[:, x])[0]
    if len(l): under[l.max() + 1:l.max() + 41, x] = True
by = {k: int((under & red & (cls == j) & ~other).sum()) for j, k in enumerate(names)}; by['an edge or a thing of the room'] = int((under & red & other).sum())
print(f"ISLANDS {name}: the opening {int(sizes[big - 1])} px; ISLANDS {len(out)}, {tot} px: " + ('; '.join(out) if out else 'none') + f". UNDER THE LOWER ROW, lit and red by part: {by}")
