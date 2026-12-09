#!/usr/bin/env python3
# partsprint.py <lit still> <parts still> <name:x0,y0,x1,y1> ...: B5188 (6), the print by part masks, no build. For each box of the still (x1, y1 inside):
# px by the parts still's paint. A px whose parts paint is one of the six flat paints is the head file's mesh, that part; a px whose parts paint is the lit
# still's own colour (the parts still paints only meshes that carry _PART; all else is drawn lit as in the still) is no mesh of the head file's.
import sys, json, collections
import numpy as np
from PIL import Image
PURE = {'skin (part 0, the head)': (208,191,191), 'upper row': (255,15,19), 'lower row': (156,221,86), 'tongue': (242,219,102), 'gums': (255,39,221), 'hollow': (239,219,219)}
lit = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int); par = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int)
names = list(PURE); P = np.array([PURE[n] for n in names])
dist = np.abs(par[:, :, None, :] - P[None, None]).max(-1); near = dist.argmin(-1); dmin = dist.min(-1)
same = np.abs(par - lit).max(-1)
cls = np.where(dmin <= 2, near, np.where(same <= 2, 6, np.where(dmin <= 40, 7, 8)))  # 6 = as lit (no head mesh), 7 = a blend at an edge, 8 = other
LAB = names + ['as the lit still (no mesh of the head file)', 'edge blend of two paints', 'other']
out = {}
for a in sys.argv[3:]:
    n, b = a.split(':'); x0, y0, x1, y1 = map(int, b.split(','))
    c = cls[y0:y1 + 1, x0:x1 + 1]; L = lit[y0:y1 + 1, x0:x1 + 1]
    row = {'box': [x0, y0, x1, y1], 'px': int(c.size)}
    for k in range(9):
        m = c == k
        if m.any():
            lum = (0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2])[m]
            row[LAB[k]] = {'px': int(m.sum()), 'litMean': [int(round(v)) for v in L[m].mean(0)], 'litLumMin': int(lum.min()), 'litLumMax': int(lum.max())}
    out[n] = row
print(json.dumps(out, indent=1))
