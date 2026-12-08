#!/usr/bin/env python3
"""f1mouth.py: on a COPY of the approved sheet F1 (/tmp/f1copy/F1.png, its upper right face, the laugh), the px inside
the open mouth by what they read as: upper teeth, lower teeth, the dark behind; lum (Rec. 709 weights on the 8-bit values) and colour."""
from PIL import Image
import numpy as np, json
from scipy import ndimage as ni
im = np.array(Image.open('/tmp/f1copy/F1.png').convert('RGB')).astype(float)
x0, y0, x1, y1 = 1640, 470, 1900, 590
c = im[y0:y1, x0:x1]; R, G, B = c[..., 0], c[..., 1], c[..., 2]
lum = 0.2126 * R + 0.7152 * G + 0.0722 * B; mx = c.max(2); mn = c.min(2); sat = (mx - mn) / np.maximum(mx, 1)
dark0 = (lum < 60) & (sat > 0.6) & ((G - B) < 0.18 * R + 3)        # red-black; the cigar's brown has G well over B
dark0[:, 1850 - x0:] = False                                          # the cigar and its shadow stand to the right of x 1850
lab, n = ni.label(dark0); seed = lab[530 - y0, 1760 - x0]; dark = lab == seed
teeth0 = ((sat < 0.40) & (lum > 80) & (np.arange(c.shape[0])[:, None] < 545 - y0)) | ((sat < 0.30) & (lum > 110))
lab2, n2 = ni.label(teeth0); near = ni.binary_dilation(dark, iterations=4)
keep = [k for k in range(1, n2 + 1) if (near & (lab2 == k)).sum() > 0 and (lab2 == k).sum() < 6000]
teeth = np.isin(lab2, keep)
ys = np.nonzero(dark)[0]; mid = (ys.min() + ys.max()) / 2
ty, tx = np.nonzero(teeth); up = np.zeros_like(teeth); lo = np.zeros_like(teeth)
for k in keep:
    m = lab2 == k; (up if np.nonzero(m)[0].mean() < mid else lo)[m] = True
out = {}
def row(name, m):
    out[name] = dict(px=int(m.sum()), lumMean=round(float(lum[m].mean()), 1), lumP10=round(float(np.percentile(lum[m], 10)), 1), lumP50=round(float(np.percentile(lum[m], 50)), 1),
                     lumP90=round(float(np.percentile(lum[m], 90)), 1), rgbMean=[round(float(c[m][:, i].mean())) for i in range(3)]) if m.sum() else dict(px=0)
row('upper teeth', up); row('lower teeth', lo); row('the dark behind (all)', dark)
row('the dark, lum 12 and under', dark & (lum <= 12)); row('the dark, lum over 12', dark & (lum > 12))
yy, xx = np.nonzero(dark); out['box of the dark'] = [int(xx.min() + x0), int(yy.min() + y0), int(xx.max() + x0), int(yy.max() + y0)]
# the dark by thirds of its height
h = np.linspace(yy.min(), yy.max() + 1, 4)
for i, nm in enumerate(('top third', 'middle third', 'bottom third')):
    m = dark & (np.arange(c.shape[0])[:, None] >= h[i]) & (np.arange(c.shape[0])[:, None] < h[i + 1]); row('the dark, ' + nm, m)
print(json.dumps(out, indent=0)); json.dump(out, open('/tmp/f1copy/f1mouth.json', 'w'))
v = c.copy().astype(np.uint8); cls = v.copy(); cls[up] = (255, 0, 0); cls[lo] = (0, 255, 0); cls[dark & (lum <= 12)] = (255, 255, 255); cls[dark & (lum > 12)] = (255, 255, 0)
Image.fromarray(np.concatenate([v, cls], 0)).resize((c.shape[1] * 4, c.shape[0] * 8), Image.NEAREST).save('/tmp/f1copy/f1mouth_classes.png')
