#!/usr/bin/env python3
"""restrow.py <plain still at rest> <part mask still at rest> <x0,y0,x1,y1> [name] [lum]: B2566 (6), the bright red pieces between the lips at rest. In the
mouth's box the px that the plain still shows bright (lum <lum> or more, default 100, where the skin round the mouth reads 30 to 60) and red (red over 1.3
times green) are counted by the part the mask gives them (redrow.py's colours): BRIGHT BY PART. The piece's share is the bar: THE PIECE'S (upper, lower,
tongue, gum, lining) is 0 px where nothing of the piece is lit between closed lips; the skin's px are the head's and the light's. Also printed: every px of the
piece that shows at rest, lit or not (THE PIECE SHOWS), and the box of the bright px."""
import sys, numpy as np
from PIL import Image
plain, mask, box = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3].split(',')]; name = sys.argv[4] if len(sys.argv) > 4 else plain.split('/')[-1]; thr = float(sys.argv[5]) if len(sys.argv) > 5 else 100.0
P = np.array(Image.open(plain).convert('RGB').crop(box)).astype(float); M = np.array(Image.open(mask).convert('RGB').crop(box)).astype(float)
pal = {'skin': (209, 190, 190), 'upper': (254, 14, 18), 'lower': (158, 222, 86), 'tongue': (242, 218, 102), 'gum': (254, 38, 222), 'lining': (238, 218, 218), 'behind': (160, 222, 218)}
names = list(pal); C = np.array([pal[n] for n in names], float)
D = ((M[:, :, None, :] - C[None, None, :, :]) ** 2).sum(-1); cls = np.argmin(D, -1); other = D.min(-1) > 30 ** 2
lum = 0.2126 * P[..., 0] + 0.7152 * P[..., 1] + 0.0722 * P[..., 2]; br = (lum >= thr) & (P[..., 0] > 1.3 * P[..., 1])
by = {k: int((br & (cls == i) & ~other).sum()) for i, k in enumerate(names)}; by['a thing of the room or an edge'] = int((br & other).sum())
piece = sum(by[k] for k in ('upper', 'lower', 'tongue', 'gum', 'lining')); shows = {k: int(((cls == i) & ~other).sum()) for i, k in enumerate(names) if k in ('upper', 'lower', 'tongue', 'gum', 'lining')}
ys, xs = np.where(br); bb = 'x %d-%d, y %d-%d' % (xs.min() + box[0], xs.max() + box[0], ys.min() + box[1], ys.max() + box[1]) if len(ys) else 'none'
print(f"RESTROW {name}: bright and red {int(br.sum())} px ({bb}); BRIGHT BY PART {by}; THE PIECE'S {piece} px; THE PIECE SHOWS {sum(shows.values())} px {shows}")
