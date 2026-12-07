#!/usr/bin/env python3
"""redrow.py <plain still> <part mask still> <x0,y0,x1,y1> [name]: B2566 (6), the red pieces between the lips. In the mouth's box of the two stills (the same
view, the same face; the mask by maskhead.py) each px is given the nearest of the mask's colours (within 30 levels; the rest is a thing of the room or an edge's mix): skin, upper teeth, lower teeth,
tongue, gum, lining, skin seen from behind. Printed: px of the piece's gum showing (GUM; and those of them lit and red), px of its lining that the plain still shows lit and red (LINING LIT: lum 40 or more, red over
1.3 times green), and beside them, not the piece's, px of the head's own skin lit and red that stand under the upper teeth's top row and over the lower
teeth's foot inside the opening's columns (SKIN IN THE OPENING). The copy's mouth shows neither gum nor lit lining."""
import sys, numpy as np
from PIL import Image
plain, mask, box = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3].split(',')]; name = sys.argv[4] if len(sys.argv) > 4 else plain.split('/')[-1]
P = np.array(Image.open(plain).convert('RGB').crop(box)).astype(float); M = np.array(Image.open(mask).convert('RGB').crop(box)).astype(float)
pal = {'skin': (209, 190, 190), 'upper': (254, 14, 18), 'lower': (158, 222, 86), 'tongue': (242, 218, 102), 'gum': (254, 38, 222), 'lining': (238, 218, 218), 'behind': (160, 222, 218)}
# the colours as the game's tone curve gives the mask's flat ones (read off the stills; maskhead.py paints 128 grey, red, green, yellow, magenta, white, cyan)
names = list(pal); C = np.array([pal[n] for n in names], float)
D = ((M[:, :, None, :] - C[None, None, :, :]) ** 2).sum(-1); cls = np.argmin(D, -1); other = D.min(-1) > 30 ** 2  # other: a thing of the room, or a px mixed at an edge
lum = 0.2126 * P[..., 0] + 0.7152 * P[..., 1] + 0.0722 * P[..., 2]; red = (lum >= 40) & (P[..., 0] > 1.3 * P[..., 1])
n = {k: int(((cls == i) & ~other).sum()) for i, k in enumerate(names)}
gum = int(((cls == names.index('gum')) & ~other).sum()); gumlit = int(((cls == names.index('gum')) & red & ~other).sum()); lin = int(((cls == names.index('lining')) & red & ~other).sum())
up = (cls == names.index('upper')) & ~other; lo = (cls == names.index('lower')) & ~other; skin = (cls == names.index('skin')) & red & ~other; inside = 0
for x in range(P.shape[1]):
    u = np.where(up[:, x])[0]; l = np.where(lo[:, x])[0]
    if len(u) and len(l): inside += int(skin[u.min():l.max() + 1, x].sum())
print(f"REDROW {name}: px by part {n}; GUM {gum} px, of them lit and red {gumlit}; LINING LIT {lin} px; SKIN IN THE OPENING {inside} px (the head's, between the upper row's top and the lower row's foot)")
