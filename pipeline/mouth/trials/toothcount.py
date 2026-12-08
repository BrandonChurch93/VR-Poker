#!/usr/bin/env python3
"""toothcount.py <tooth still> <mask still> [x0,y0,x1,y1] : the count of upper teeth seen in a still of toothhead.py's head (each tooth of the upper row a flat
colour of its own), read at the px where maskhead.py's still of the same head, pose and frame holds the upper row's red. A colour holding 20 px or more is listed; it is named a tooth where it is one of the nine shown colours
MEASURED for teeth 1 to 9 (a colour not among them is listed unnamed: a tooth 10 to 12 or a mix at an edge); the check printed is that the named teeth run in
their order along x. Prints each tooth's px, its share of the widest tooth's px, and the counts at 'any px',
at 5 %, 10 % and 20 % of the widest. Exit 0 always: a reading, not a row."""
import sys, json, numpy as np
from PIL import Image
from collections import Counter
t = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); m = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
if len(sys.argv) > 3:
    x0, y0, x1, y1 = map(int, sys.argv[3].split(',')); t = t[y0:y1, x0:x1]; m = m[y0:y1, x0:x1]
up = np.abs(m - np.array([255, 15, 19])).sum(2) < 40; c = Counter(map(tuple, t[up]))
# the colours the bench shows for the stored ones (its tone curve is not a plain 2.2), MEASURED on Sal's base, rough, take F1.03 frame 124, front and seat alike
SHOWN = {(255, 15, 19): 1, (0, 0, 220): 2, (246, 185, 54): 3, (85, 183, 218): 4, (218, 0, 221): 5, (255, 26, 181): 6, (200, 131, 7): 7, (0, 129, 189): 8, (148, 0, 189): 9}
rows = []; other = 0
for k, n in c.items():
    if n < 20: other += n; continue
    ys, xs = np.nonzero((t == np.array(k)).all(2) & up); rows.append({'tooth': SHOWN.get(tuple(int(a) for a in k), None), 'shown': [int(a) for a in k], 'px': int(n), 'middleX': round(float(xs.mean()), 1)})
rows.sort(key=lambda r: r['middleX']); big = max(r['px'] for r in rows); named = [r['tooth'] for r in rows if r['tooth']]
for r in rows: r['shareOfWidest'] = round(r['px'] / big, 3)
mono = all(b > a for a, b in zip(named, named[1:])) or all(b < a for a, b in zip(named, named[1:]))
print(json.dumps({'still': sys.argv[1], 'upperRowPx': int(up.sum()), 'pxOfColoursUnder20px': other, 'namedTeethInOrderAlongX': mono, 'teeth': rows,
                  'count': {'20px': len(rows), '5%': sum(r['shareOfWidest'] >= .05 for r in rows), '10%': sum(r['shareOfWidest'] >= .10 for r in rows), '20%': sum(r['shareOfWidest'] >= .20 for r in rows)}}))
