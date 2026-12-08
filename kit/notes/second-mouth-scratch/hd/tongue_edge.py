# tongue_edge.py <still.png> <painted still.png> <unpainted still of the painted head> <box> <name>: how the tongue's side edges fall into the
# hollow in a still. The tongue's field is where the painted and unpainted stills of the same shape differ by over 40 levels. For every px row
# of the field at least 20 px wide, the lum profile is read from 14 px inside the field's left end to 10 px outside it, and the same at the
# right end; told: the largest step of lum between two neighbouring px, and how many px the profile takes from 90 to 10 percent of the
# way between its inside level (the median of px 9 to 14 inside) and its outside level (the median of px 6 to 10 outside). Scratch.
import sys, numpy as np
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[4].split(','))
W = np.array([0.2126, 0.7152, 0.0722])
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)[y0:y1, x0:x1] @ W
g = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)[y0:y1, x0:x1]; b = np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(float)[y0:y1, x0:x1]
m = np.abs(g - b).max(2) > 40
steps, widths, diffs = [], [], []
for y in range(m.shape[0]):
    xs = np.nonzero(m[y])[0]
    if len(xs) < 20: continue
    for end, sgn in ((xs.min(), -1), (xs.max(), 1)):
        cols = end - sgn * 14 + sgn * np.arange(25)          # 14 px inside ... the end ... 10 px outside
        if cols.min() < 0 or cols.max() >= m.shape[1]: continue
        p = a[y, cols]; inside = np.median(p[:6]); outside = np.median(p[20:])
        d = inside - outside
        if d < 15: continue                                   # no edge to speak of in this row
        t = (p - outside) / d
        i90 = np.nonzero(t < 0.9)[0]; i10 = np.nonzero(t < 0.1)[0]
        if len(i90) == 0 or len(i10) == 0: continue
        steps.append(np.abs(np.diff(p)).max()); widths.append(int(i10[0] - i90[0])); diffs.append(d)
steps = np.array(steps); widths = np.array(widths)
print('%s: %d edge profiles; largest one-px step of lum: median %.0f, 90th centile %.0f, max %.0f; px from 90 to 10 percent: median %d, 10th centile %d; inside minus outside lum median %.0f' % (
    sys.argv[5], len(steps), np.median(steps), np.percentile(steps, 90), steps.max(), np.median(widths), np.percentile(widths, 10), np.median(diffs)))
