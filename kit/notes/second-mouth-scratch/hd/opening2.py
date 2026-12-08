#!/usr/bin/env python3
"""opening2.py <picture> <x0,y0,x1,y1> <name>: opening.py set right. opening.py took the first 3 lit red rows under the inside for the lower
lip; in the copy of F3 those rows are the TONGUE (the lower teeth and the lip come under it), so its opening for the copy stopped 25 rows short.
Here, in cell_read.py's band of 25 columns, row by row down from the upper teeth's last row: the lower teeth are the first run of 3 or more
rows of cream (lum 160 or more with red less green under 45) within 70 rows; the dark inside is the rows under lum 60 before it, the tongue the
rows at lum 60 or more with red less green 50 or more before it; the opening is the rows from under the upper lip's last row to the lower
teeth's last row. It prints the counts and the upper teeth's share of the opening. It judges nothing."""
import sys, json, subprocess, numpy as np
from PIL import Image
pic, box, name = sys.argv[1:4]
d = json.loads(subprocess.run(['python3', '/tmp/hd/cell_read.py', pic, box, name], capture_output=True, text=True).stdout)
b = tuple(int(v) for v in box.split(',')); c0, c1 = d['bandColumns']
im = np.asarray(Image.open(pic).convert('RGB').crop(b)).astype(float)[:, c0:c1 + 1]; med = np.median(im, axis=1)
lum = med @ np.array([0.2126, 0.7152, 0.0722]); rg = med[:, 0] - med[:, 1]
lip_last = d['upperLipRows'][1]; top = lip_last + 1 + d['rim']['rows']; n = d['upperTeeth']['rows']; s = top + n
cream = (lum >= 160) & (rg < 45); a = None
for r in range(s, min(s + 70, len(lum) - 2)):
    if cream[r] and cream[r + 1] and cream[r + 2]: a = r; break
if a is None: print(f"{name} | no lower teeth found under row {s}"); sys.exit()
z = a
while z + 1 < len(lum) and cream[z + 1]: z += 1
dark = int((lum[s:a] < 60).sum()); tongue = int(((lum[s:a] >= 60) & (rg[s:a] >= 50)).sum()); other = (a - s) - dark - tongue; opening = z - lip_last
print(f"{name} | upper lip's last row {lip_last} | rim {d['rim']['rows']} | upper teeth {n} (rows {top} to {s - 1}) | dark inside {dark} (lum {lum[s:a][lum[s:a] < 60].min() if dark else 0:.0f} to {lum[s:a][lum[s:a] < 60].max() if dark else 0:.0f}) | tongue {tongue} | other {other} | lower teeth {z - a + 1} (rows {a} to {z}) | opening {opening} | upper teeth's share {n / opening:.3f} | lower over upper {(z - a + 1) / n:.2f} | between the rows {a - s}")
