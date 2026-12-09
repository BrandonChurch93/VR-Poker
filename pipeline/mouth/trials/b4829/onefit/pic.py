#!/usr/bin/env python3
"""pic.py <out png> <scale> <label=lit png> ...: for each lit still, the mouth's box (the parts still's teeth, tongue, gums, hollow px + 40 px) cut from the lit
still and from the parts still, side by side, at <scale>x (nearest); the rows stacked. Captions say what and where from; no judgement."""
import sys, numpy as np
from PIL import Image, ImageDraw
out, sc = sys.argv[1], int(sys.argv[2]); rows = []
PAL = [(255,15,19), (156,221,86), (242,219,102), (255,39,221), (239,219,219)]
box = None
for a in sys.argv[3:]:
    lab, p = a.split('=', 1); L = Image.open(p).convert('RGB'); Pm = Image.open(p.replace('.png', '.parts.png')).convert('RGB'); pa = np.asarray(Pm).astype(int)
    m = np.zeros(pa.shape[:2], bool)
    for c in PAL: m |= np.abs(pa - np.array(c)).max(-1) <= 6
    y, x = np.where(m)
    if box is None or lab.startswith('!'): box = (max(0, x.min() - 40), max(0, y.min() - 40), min(L.width, x.max() + 40), min(L.height, y.max() + 40))
    lab = lab.lstrip('!'); w, h = box[2] - box[0], box[3] - box[1]
    row = Image.new('RGB', (2 * w * sc + 8, h * sc + 22), (20, 20, 20))
    row.paste(L.crop(box).resize((w * sc, h * sc), Image.NEAREST), (0, 22)); row.paste(Pm.crop(box).resize((w * sc, h * sc), Image.NEAREST), (w * sc + 8, 22))
    ImageDraw.Draw(row).text((4, 4), '%s   (lit at the left, the parts at the right; %dx; box x %d..%d y %d..%d of %d px)' % (lab, sc, box[0], box[2], box[1], box[3], L.width), fill=(235, 235, 235))
    rows.append(row)
W = max(r.width for r in rows); H = sum(r.height for r in rows) + 6 * (len(rows) - 1); S = Image.new('RGB', (W, H), (20, 20, 20)); y = 0
for r in rows: S.paste(r, (0, y)); y += r.height + 6
S.save(out); print(out, S.size)
