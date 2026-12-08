#!/usr/bin/env python3
"""lowtops.py <picture> <x0,y0,x1,y1> <name> [map]: the lower teeth's top line in a picture, column by column across the cell. For B2504 (iii).
In each column: the dark inside is the first run of 4 px or more under lum 60 that has 3 px or more of cream right over it (within 12 px, the lip's shade lies between; cream:
lum 150 or more, red less green under 50: the upper teeth, 3 to 40 px). Under the upper teeth's last px, the lower teeth are the first run of 2 to 16 px
of pale cream (lum 165 or more, red less green under 50) that has the lip under it (within 3 px under the run: 2 px or more with red less
green 55 or more) and stands 5 px or more under the upper teeth. It prints the columns that hold lower teeth, each column's top and height, the
largest difference between two tops a tooth apart (a tooth: 1/12 of the columns that hold upper teeth, or the 5th argument; a top: the highest top within half a tooth to either side) and the tallest column over the
median height of the middle third. With `map` it prints the cell's letters (U upper, L lower, d dark, . other) for a check by eye. It judges nothing."""
import sys, json, numpy as np
from PIL import Image
pic, box, name = sys.argv[1:4]
b = tuple(int(v) for v in box.split(','))
im = np.asarray(Image.open(pic).convert('RGB').crop(b)).astype(float)
lum = im @ np.array([0.2126, 0.7152, 0.0722]); rg = im[..., 0] - im[..., 1]
cream = (lum >= 150) & (rg < 50); pale = (lum >= 165) & (rg < 50); dark = lum < 60; lip = rg >= 55
H, W = lum.shape; up = {}; lo = {}
def runs_of(m):
    out = []; y = 0
    while y < len(m):
        if m[y]:
            y0 = y
            while y < len(m) and m[y]: y += 1
            out.append((y0, y - 1))
        else: y += 1
    return out
for x in range(W):
    cr = [r for r in runs_of(cream[:, x]) if 3 <= r[1] - r[0] + 1 <= 40]; dr = [r for r in runs_of(dark[:, x]) if r[1] - r[0] + 1 >= 4]
    u = next((r for r in cr if any(0 < d[0] - r[1] <= 12 for d in dr)), None)
    if not u: continue
    up[x] = u
    for r in runs_of(pale[:, x]):
        n = r[1] - r[0] + 1
        if r[0] < u[1] + 5 or r[0] > u[1] + 80 or n < 2 or n > 16: continue
        if lip[r[1] + 1:r[1] + 4, x].sum() >= 2:
            lo[x] = r; break
ux = sorted(up); ux0, ux1 = ux[0], ux[-1]; uh = float(np.median([up[x][1] - up[x][0] + 1 for x in ux if ux0 + (ux1 - ux0) / 3 <= x <= ux1 - (ux1 - ux0) / 3]))
tooth = max(2, round(len(ux) / 12)); lx = sorted(lo)
tops = {x: lo[x][0] for x in lx}; hts = {x: lo[x][1] - lo[x][0] + 1 for x in lx}
if len(sys.argv) > 5: tooth = int(sys.argv[5])
# the tooth tops: at each column the highest top within half a tooth to either side (a gap between two teeth is no step)
half = tooth // 2
env = {x: min(tops[k] for k in range(x - half, x + half + 1) if k in tops) for x in lx}
steps = [(abs(env[x + tooth] - env[x]), x) for x in lx if x + tooth in env]; worst = max(steps) if steps else (0, -1)
p90 = float(np.percentile(list(hts.values()), 90)) if hts else None
third = (lx[-1] - lx[0] + 1) / 3 if lx else 0
mid = [hts[x] for x in lx if lx[0] + third <= x <= lx[-1] - third]
out = {"name": name, "upperColumns": [ux0, ux1], "upperColumnsHeld": len(ux), "upperMiddleHeight": uh, "toothPx": tooth, "lowerColumns": [lx[0], lx[-1]] if lx else None, "lowerColumnsHeld": len(lx),
       "worstStepOfTopsAToothApartPx": worst[0], "atColumn": worst[1], "overUpperMiddleHeight": round(worst[0] / uh, 2),
       "lowerMiddleHeight": float(np.median(mid)) if mid else None, "lowerTallest": max(hts.values()) if hts else None, "tallestAtColumn": max(hts, key=hts.get) if hts else None,
       "tallestOverMiddle": round(max(hts.values()) / float(np.median(mid)), 2) if mid else None, "height90thOverMiddle": round(p90 / float(np.median(mid)), 2) if mid else None,
       "topsEvery4": [[x, tops[x]] for x in lx[::4]], "heightsEvery4": [hts[x] for x in lx[::4]]}
print(json.dumps(out))
if len(sys.argv) > 4:
    for y in range(H):
        row = ''.join('U' if x in up and up[x][0] <= y <= up[x][1] else 'L' if x in lo and lo[x][0] <= y <= lo[x][1] else 'd' if dark[y, x] else '.' for x in range(0, W, 2))
        if 'U' in row or 'L' in row or 'd' in row: print(f'{y:3d} {row}')
