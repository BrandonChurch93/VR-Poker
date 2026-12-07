#!/usr/bin/env python3
"""builtmouth.py <plain still> <mask still>: inside the open mouth of the built head, px by part (the mask's flat colours), with the lum
(Rec. 709 weights on the 8-bit values) and the colour of the plain still at the same px."""
import sys, json, numpy as np
from PIL import Image
p = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float)
pal = {'skin (grey)': (208, 191, 191), 'upper teeth, _PART 1': (250, 10, 18), 'lower teeth, _PART 2': (150, 218, 84), 'tongue, _PART 3': (243, 220, 98),
       'gums, _PART 4': (255, 39, 221), 'the hollow, _PART 5': (239, 219, 219), 'skin seen from behind': (160, 218, 218)}
names = list(pal); P = np.array([pal[k] for k in names], float)
d = np.linalg.norm(m[:, :, None, :] - P[None, None], axis=3); k = d.argmin(2); near = d.min(2) < 14
lum = 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]
box = [int(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
inb = np.zeros(k.shape, bool)
if box: inb[box[1]:box[3] + 1, box[0]:box[2] + 1] = True
else: inb[:] = True
out = {}
for i, nm in enumerate(names):
    if i == 0: continue
    s = (k == i) & near & inb
    out[nm] = dict(px=int(s.sum())) if not s.sum() else dict(px=int(s.sum()), lumMean=round(float(lum[s].mean()), 1), lumP10=round(float(np.percentile(lum[s], 10)), 1), lumP50=round(float(np.percentile(lum[s], 50)), 1),
                   lumP90=round(float(np.percentile(lum[s], 90)), 1), rgbMean=[round(float(p[s][:, j].mean())) for j in range(3)])
print(json.dumps(out)); 
