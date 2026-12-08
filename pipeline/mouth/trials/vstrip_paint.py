#!/usr/bin/env python3
"""vstrip_paint.py <out.png> <name=dir> ...: a picture of vstrip.py's print. For the front cell of each tier of each dir: the lit still's mouth at 3 times, and beside it the same
with the strip's dark px painted: blue where the part mask's still shows the skin's flat colour within 12, orange elsewhere (a part of the piece, or a px mixed at an edge). No draw."""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
skinc = np.array((208, 191, 191.)); upc = np.array((255, 15, 19.)); tiles = []
for k in sys.argv[2:]:
    name, d = k.split('=')
    for tier in ('rough', 'film'):
        a = np.asarray(Image.open(f'{d}/vince_{tier}_front_mask.png').convert('RGB')).astype(float); pl = np.asarray(Image.open(f'{d}/vince_{tier}_front_plain.png').convert('RGB')).astype(float)
        lum = pl @ [0.299, 0.587, 0.114]; head = np.abs(a - pl).max(2) > 10; skin = np.linalg.norm(a - skinc, axis=2) < 12; up = np.linalg.norm(a - upc, axis=2) < 40
        l, n = ndi.label(head & ~skin); cnt = ndi.sum(up, l, range(1, n + 1)); op = l == (int(np.argmax(cnt)) + 1); up &= op
        xs = np.nonzero(op.any(0))[0]; ys_ = np.nonzero(op.any(1))[0]; W = int(xs[-1] - xs[0] + 1); ux = np.nonzero(up.any(0))[0]; x0, x1 = ux[0] + 0.3 * (ux[-1] - ux[0]), ux[0] + 0.7 * (ux[-1] - ux[0]); win = max(3, int(round(0.05 * W)))
        out = pl.copy(); ns = npc = 0
        for x in ux[(ux >= x0) & (ux <= x1)]:
            ys = np.nonzero(up[:, x])[0]
            for y in range(max(ys.min() - win, 0), ys.min()):
                if lum[y, x] < 60:
                    if skin[y, x]: out[y, x] = (40, 110, 255); ns += 1
                    else: out[y, x] = (255, 140, 0); npc += 1
        bx = (max(xs[0] - 20, 0), max(ys_[0] - 45, 0), xs[-1] + 20, ys_[-1] + 20)
        for im, cap in ((pl, f'{name} {tier} front, lit'), (out, f'{name} {tier}: dark px: skin flat {ns} blue, other {npc} orange')):
            t = Image.fromarray(im.astype(np.uint8)).crop(bx); t = t.resize((t.width * 2, t.height * 2), Image.NEAREST); c = Image.new('RGB', (t.width, t.height + 22), 'white'); c.paste(t, (0, 22)); ImageDraw.Draw(c).text((4, 5), cap, fill='black'); tiles.append(c)
w = max(t.width for t in tiles); h = max(t.height for t in tiles); sheet = Image.new('RGB', (2 * w + 6, (len(tiles) // 2) * (h + 6)), 'white')
for i, t in enumerate(tiles): sheet.paste(t, ((i % 2) * (w + 6), (i // 2) * (h + 6)))
sheet.save(sys.argv[1]); print(sheet.size)
