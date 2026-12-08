#!/usr/bin/env python3
"""toothshade.py <picture> <x0,y0,x1,y1> <name>: in cell_read.py's band of 25 columns, the upper teeth's rows one by one (lum of the row's median),
each over the median of the row's middle third; and the chin's skin (the median lum of the band's rows 30 to 40 under the lower teeth's last row, by
opening2.py's rule for the lower teeth), with the upper teeth's middle over it. For B2464 (2) (d). It judges nothing."""
import sys, json, subprocess, numpy as np
from PIL import Image
pic, box, name = sys.argv[1:4]
d = json.loads(subprocess.run(['python3', '/tmp/hd/cell_read.py', pic, box, name], capture_output=True, text=True).stdout)
b = tuple(int(v) for v in box.split(',')); c0, c1 = d['bandColumns']
im = np.asarray(Image.open(pic).convert('RGB').crop(b)).astype(float)[:, c0:c1 + 1]; med = np.median(im, axis=1)
lum = med @ np.array([0.2126, 0.7152, 0.0722]); rg = med[:, 0] - med[:, 1]
top = d['upperLipRows'][1] + 1 + d['rim']['rows']; n = d['upperTeeth']['rows']; s = top + n
rows = lum[top:s]; mid = float(np.median(rows[n // 3: n - n // 3]))
cream = (lum >= 160) & (rg < 45); a = next((r for r in range(s, min(s + 70, len(lum) - 2)) if cream[r] and cream[r + 1] and cream[r + 2]), None)
z = a
while z is not None and z + 1 < len(lum) and cream[z + 1]: z += 1
chin = float(np.median(lum[z + 30: z + 41])) if z is not None and z + 41 <= len(lum) else float('nan')
print(f"{name} | upper teeth {n} rows, middle lum {mid:.0f} | rows over the middle, top down: {' '.join(f'{v / mid:.2f}' for v in rows[:8])} ... last 3: {' '.join(f'{v / mid:.2f}' for v in rows[-3:])} | first 4 rows' mean over the middle {rows[:4].mean() / mid:.2f} | chin's skin lum {chin:.0f} (rows {z + 30 if z else '-'} to {z + 40 if z else '-'}) | upper teeth's middle over the chin {mid / chin:.2f}")
