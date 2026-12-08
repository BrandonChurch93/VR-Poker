#!/usr/bin/env python3
"""opening.py <picture> <x0,y0,x1,y1> <name>: a READER beside cell_read.py, for B2469 (2). In cell_read.py's band of 25 columns, row by row down:
the upper teeth's seen height (cell_read.py's count of rows), the lower teeth's (rows under the inside at lum 60 or more with red less green under 50,
before the lower lip), where the lower lip begins (the first of 3 rows in a row at lum 60 or more with red less green 50 or more, under the inside),
the opening (rows from under the upper lip's last row to the row over the lower lip's first), and the upper teeth's share of the opening. It judges nothing."""
import sys, json, subprocess, numpy as np
from PIL import Image
pic, box, name = sys.argv[1:4]
d = json.loads(subprocess.run(['python3', '/tmp/hd/cell_read.py', pic, box, name], capture_output=True, text=True).stdout)
b = tuple(int(v) for v in box.split(',')); c0, c1 = d['bandColumns']
im = np.asarray(Image.open(pic).convert('RGB').crop(b)).astype(float)[:, c0:c1 + 1]; med = np.median(im, axis=1)
lum = med @ np.array([0.2126, 0.7152, 0.0722]); rg = med[:, 0] - med[:, 1]
lip_last = d['upperLipRows'][1]; top = lip_last + 1 + d['rim']['rows']; n = d['upperTeeth']['rows']; start = (d['inside']['rows'][1] + 1) if d['inside'].get('rows') else top + n
lipish = (lum >= 60) & (rg >= 50); low = None
for r in range(start, len(lum) - 2):
    if lipish[r] and lipish[r + 1] and lipish[r + 2]: low = r; break
lower = int(((lum[start:low] >= 60) & (rg[start:low] < 50)).sum()) if low is not None else None
opening = (low - (lip_last + 1)) if low is not None else None
print(f"{name} | upper lip's last row {lip_last} | rim {d['rim']['rows']} | upper teeth {n} rows (from {top}) | inside {d['inside'].get('count')} rows | lower teeth {lower} rows | lower lip from row {low} | opening {opening} rows | upper teeth's share of the opening {n / opening:.3f}" if opening else f"{name} | no lower lip found under row {start}")
