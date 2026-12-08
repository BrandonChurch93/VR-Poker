#!/usr/bin/env python3
"""fardots_ticks_paint.py <out.png> <label=mask.png,nomask.png> ...: a picture of fardots_any.py's count for several far frames: for each pair the part mask's still cut
round the opening and the dots (the same rule: the piece shows where the pair differs by more than 8 in a channel; the opening is the largest joined piece of that,
holes filled, grown 2 px; a dot is a px where the piece shows outside it), at 3 times, each dot ringed in yellow. No draw."""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
tiles = []
for k in sys.argv[2:]:
    lab, r = k.split('='); m, nm = r.split(','); a = np.asarray(Image.open(m).convert('RGB')).astype(int); b = np.asarray(Image.open(nm).convert('RGB')).astype(int)
    show = np.abs(a - b).max(2) > 8; l, n = ndi.label(show, np.ones((3, 3))); big = l == (int(np.argmax(ndi.sum(show, l, range(1, n + 1)))) + 1); op = ndi.binary_dilation(ndi.binary_fill_holes(big), iterations=2); dots = show & ~op
    ys, xs = np.nonzero(show); x0, x1, y0, y1 = max(xs.min() - 12, 0), xs.max() + 12, max(ys.min() - 12, 0), ys.max() + 12; S = 3
    t = Image.fromarray(a[y0:y1 + 1, x0:x1 + 1].astype(np.uint8)).resize(((x1 - x0 + 1) * S, (y1 - y0 + 1) * S), Image.NEAREST); d = ImageDraw.Draw(t)
    for y, x in zip(*np.nonzero(dots)): d.rectangle([(x - x0) * S - 3, (y - y0) * S - 3, (x - x0) * S + S + 2, (y - y0) * S + S + 2], outline=(255, 230, 0))
    c = Image.new('RGB', (max(t.width, 330), t.height + 20), 'white'); c.paste(t, (0, 20)); ImageDraw.Draw(c).text((3, 4), f"{lab}: dots {int(dots.sum())}", fill='black'); tiles.append(c)
w = max(t.width for t in tiles); h = max(t.height for t in tiles); sheet = Image.new('RGB', (2 * w + 8, ((len(tiles) + 1) // 2) * (h + 8)), 'white')
for i, t in enumerate(tiles): sheet.paste(t, ((i % 2) * (w + 8), (i // 2) * (h + 8)))
sheet.save(sys.argv[1]); print(sheet.size)
