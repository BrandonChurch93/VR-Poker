#!/usr/bin/env python3
"""line_above_the_tooth_tops.py: a READER (B3227 (2)). On one still of the laugh, in every column of --box, from the top down: the
tooth's top is the first px of the first run of --run (6) px of Lum 90 or more with green over red 0.70 or more (the teeth as the page
lights them; the lips lie under 0.70) that has a lip's px above it in the box (Lum 60 or more, green over red under 0.70). The run is
asked because the lit rim of the upper lip (1 to 3 px, e.g. 255,192,166 on film) reads tooth-like where it stands in the box; the
columns whose first tooth-like px is not the tooth's top are counted apart. A column holds THE LINE when any of the --above (4) px
right above the tooth's top is under Lum --dark (40). Written: the columns with a tooth's top, the columns that hold the line, the
line's px, the columns whose px right above the top is itself dark (the line touches the tooth) and the least Lum of those 4 px in
each column. band_over_the_tooth_tops.py (B3213 (3)) is another reader and is not changed by this one. It changes nothing and judges
nothing.

    python3 -B line_above_the_tooth_tops.py --still S.png --box 700,515,885,615 [--dark 40] [--run 6] [--above 4] [--out r.json]
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--dark', type=float, default=40.0); ap.add_argument('--run', type=int, default=6); ap.add_argument('--above', type=int, default=4); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
lum = im @ np.array([0.2126, 0.7152, 0.0722]); gr = im[..., 1] / np.maximum(im[..., 0], 1.0); tooth = (lum >= 90) & (gr >= 0.70); lip = (lum >= 60) & (gr < 0.70); cols = []; notfirst = 0
for x in range(x0, x1):
    c = lum[y0:y1, x]; tc = tooth[y0:y1, x]; tt = np.nonzero(tc)[0]
    t = next((int(y) for y in tt if y + a.run <= len(tc) and tc[y:y + a.run].all()), None)
    if t is None or t < a.above or not lip[y0:y0 + t, x].any(): continue
    notfirst += int(t != int(tt[0])); up = c[t - a.above:t]
    cols.append(dict(x=x, toothsTopY=y0 + t, lineDarkPx=int((up < a.dark).sum()), leastLumAbove=round(float(up.min()), 1), thePxRightAboveIsDark=bool(c[t - 1] < a.dark)))
line = [c for c in cols if c['lineDarkPx'] >= 1]
rep = dict(tool='pipeline/heads/donnie/tripo/line_above_the_tooth_tops.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), record=(json.load(open(a.still + '.record.json')) if os.path.exists(a.still + '.record.json') else None), box=[x0, y0, x1, y1], darkIsLumUnder=a.dark, toothsTopIsTheFirstRunOfPx=a.run, pxReadAboveTheTop=a.above,
           columnsWithATeethsTop=len(cols), columnsWhoseFirstToothLikePxIsNotTheToothsTop=notfirst, columnsWithALine=len(line), linesDarkPx=int(sum(c['lineDarkPx'] for c in line)), columnsWhereThePxRightAboveIsDark=int(sum(c['thePxRightAboveIsDark'] for c in cols)),
           medianOfTheLeastLumAbove=round(float(np.median([c['leastLumAbove'] for c in cols])), 1) if cols else None, leastOfTheLeastLumAbove=round(float(min(c['leastLumAbove'] for c in cols)), 1) if cols else None, columns=cols)
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k not in ('columns', 'record', 'tool')}))
