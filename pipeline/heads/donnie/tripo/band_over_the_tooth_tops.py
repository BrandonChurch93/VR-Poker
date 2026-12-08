#!/usr/bin/env python3
"""band_over_the_tooth_tops.py: a READER (B3213 (3)). On one still of the laugh, in every column of --box, from the top down: the
tooth's top is the first px of Lum 90 or more with green over red 0.70 or more (the teeth as the page lights them; the lips lie under
0.70) that has a lip's px above it in the box (Lum 60 or more, green over red under 0.70). The band is the one run of px under Lum
--dark (40) right above the tooth's top. Written: the columns with a tooth's top, of them the columns that hold a band (1 px or more),
the band's px, its greatest and median height in px, its mean Lum, the mean Lum of the 3 px right above the tooth's top in all columns,
and the teeth's top fifth against their bottom fifth (mean Lum of the first and the last fifth of the tooth's own run, down to the
first px under Lum 60, in each column). A column whose run is over --reach px (25) is left out and counted apart: there the run is the
open mouth's hollow over a lower tooth, not the band. It changes nothing and judges nothing.

    python3 -B band_over_the_tooth_tops.py --still S.png --box 700,515,885,615 [--dark 40] [--reach 25] [--out r.json]
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--dark', type=float, default=40.0); ap.add_argument('--reach', type=int, default=25); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
lum = im @ np.array([0.2126, 0.7152, 0.0722]); gr = im[..., 1] / np.maximum(im[..., 0], 1.0); tooth = (lum >= 90) & (gr >= 0.70); lip = (lum >= 60) & (gr < 0.70); cols = []; out = []
for x in range(x0, x1):
    c = lum[y0:y1, x]; tt = np.nonzero(tooth[y0:y1, x])[0]
    if not len(tt): continue
    t = int(tt[0])
    if t < 3 or not lip[y0:y0 + t, x].any(): continue
    s = t
    while s > 0 and c[s - 1] < a.dark: s -= 1
    if t - s > a.reach: out.append(x); continue
    te = t
    while te < len(c) and c[te] >= 60: te += 1
    run = c[t:te]; f = max(1, len(run) // 5)
    cols.append(dict(x=x, bandPx=t - s, bandLum=round(float(c[s:t].mean()), 1) if t > s else None, lumOfThe3PxAbove=round(float(c[t - 3:t].mean()), 1), toothsTopY=y0 + t, toothPx=te - t, topFifthLum=round(float(run[:f].mean()), 1), bottomFifthLum=round(float(run[-f:].mean()), 1)))
band = [c for c in cols if c['bandPx'] >= 1]; h = [c['bandPx'] for c in band]
rep = dict(tool='pipeline/heads/donnie/tripo/band_over_the_tooth_tops.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), record=(json.load(open(a.still + '.record.json')) if os.path.exists(a.still + '.record.json') else None), box=[x0, y0, x1, y1], darkIsLumUnder=a.dark, reachPx=a.reach, columnsLeftOutForARunOverTheReach=len(out),
           columnsWithATeethsTop=len(cols), columnsWithABand=len(band), bandPx=int(sum(h)), bandsGreatestHeightPx=int(max(h)) if h else 0, bandsMedianHeightPx=float(np.median(h)) if h else 0.0, bandsMeanLum=round(float(np.average([c['bandLum'] for c in band], weights=h)), 1) if h else None,
           lumOfThe3PxAboveTheToothsTop=round(float(np.mean([c['lumOfThe3PxAbove'] for c in cols])), 1) if cols else None, teethTopFifthLum=round(float(np.mean([c['topFifthLum'] for c in cols])), 1) if cols else None, teethBottomFifthLum=round(float(np.mean([c['bottomFifthLum'] for c in cols])), 1) if cols else None, columns=cols)
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k not in ('columns', 'record', 'tool')}))
