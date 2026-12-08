#!/usr/bin/env python3
"""farpo_paint.py <mask dir> <plain dir> <stem> <out.png> <label> [x0,y0,x1,y1]: B3776's picture. Top row the part mask's stills (base, factor 1, factor 2), bottom row
the lit ones, each the same crop at 3 times nearest neighbour; a yellow ring at every px that differs from its row's base by more than 8. No draw."""
import sys, numpy as np
from PIL import Image, ImageDraw
md, pd, stem, out, label = sys.argv[1:6]; x0, y0, x1, y1 = map(int, (sys.argv[6] if len(sys.argv) > 6 else '360,420,700,660').split(',')); K = 3
L = lambda p: Image.open(p).convert('RGB')
W, H = (x1 - x0) * K, (y1 - y0) * K; sheet = Image.new('RGB', (W * 3 + 20, H * 2 + 70), (24, 24, 24)); d = ImageDraw.Draw(sheet)
for r, (dr, nm) in enumerate(((md, 'part mask'), (pd, 'lit'))):
    b = L(f'{dr}/{stem}_base.png'); bn = np.asarray(b).astype(int)
    for c, (t, tn) in enumerate((('base', 'the base (one draw, no offset)'), ('split_po1', 'factor 1, units 0'), ('split_po2', 'factor 2, units 0'))):
        im = L(f'{dr}/{stem}_{t}.png'); df = np.abs(np.asarray(im).astype(int) - bn).max(2) > 8; ox, oy = c * (W + 10), 30 + r * (H + 30)
        sheet.paste(im.crop((x0, y0, x1, y1)).resize((W, H), Image.NEAREST), (ox, oy)); n = 0
        for y, x in zip(*np.nonzero(df)):
            if x0 <= x < x1 and y0 <= y < y1: n += 1; cx, cy = ox + (x - x0) * K + K // 2, oy + (y - y0) * K + K // 2; d.ellipse((cx - 9, cy - 9, cx + 9, cy + 9), outline=(255, 235, 0), width=1)
        d.text((ox + 4, oy - 14), f'{nm}: {tn}' + (f' ({n} px ringed: differ from the base by more than 8)' if c else ''), fill=(235, 235, 235))
d.text((4, 2), label, fill=(255, 235, 0)); sheet.save(out); print(out, sheet.size)
