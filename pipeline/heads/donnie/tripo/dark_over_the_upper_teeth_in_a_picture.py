#!/usr/bin/env python3
"""dark_over_the_upper_teeth_in_a_picture.py: a READER of a picture (B2878 (2): "what the copy of F3's laughing mouth shows ... the
height in px of anything under Lum 60 between the lip and the upper teeth"). The picture is a still of the page or a COPY under /tmp;
nothing under references/ is opened. It changes nothing and judges nothing.

    python3 dark_over_the_upper_teeth_in_a_picture.py --picture P.png --box x0,y0,x1,y1 [--lum 60] [--near 3] [--reach 12] [--run-reach 40] [--out r.json]

The box holds the upper row of teeth and the lip over it, not the lower row. A px is tooth-coloured by teeth_px_in_a_picture.py's rule
(G >= --green R, B >= --blue R, luminance over --tooth-lum; luminance = 0.2126 R + 0.7152 G + 0.0722 B). In each column of the box that
holds a tooth-coloured px, the TOOTH TOP is the topmost one. THE DARK there: the unbroken run of px under --lum, going up, that starts
within --near px over the tooth top; its height is the column's height (0 when no such run; a run is followed no further than --run-reach px, so it can run on through a lip and a mustache that are themselves under --lum). SAID: the columns with a tooth top, the
columns with a dark run, the px of all runs, the heights (middle of the columns that have one, most), the runs' mean colour, and, for
every column with a tooth top, the darkest luminance within --reach px over it (least, middle, most over the columns). What it cannot
say: what draws the dark, or mm."""
import argparse, hashlib, json, os, statistics
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--box', required=True); ap.add_argument('--lum', type=float, default=60); ap.add_argument('--near', type=int, default=3); ap.add_argument('--reach', type=int, default=12); ap.add_argument('--run-reach', type=int, default=40)
ap.add_argument('--green', type=float, default=0.72); ap.add_argument('--blue', type=float, default=0.55); ap.add_argument('--tooth-lum', type=float, default=120); ap.add_argument('--out'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.picture), 'a copy under /tmp, never the approved file'
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; full = np.asarray(Image.open(a.picture).convert('RGB'), np.float64); R, G, B = full[..., 0], full[..., 1], full[..., 2]; L = 0.2126 * R + 0.7152 * G + 0.0722 * B
tooth = (G >= a.green * R) & (B >= a.blue * R) & (L > a.tooth_lum); cols = []; runs = []; dark = []; cells = []
for x in range(x0, x1):
    ys = [y for y in range(y0, y1) if tooth[y, x]]
    if not ys: continue
    yt = ys[0]; above = [(y, L[y, x]) for y in range(yt - 1, max(yt - 1 - a.run_reach, -1), -1)]; dark.append(min(l for y, l in above[:a.reach])); h = 0
    start = next((i for i, (y, l) in enumerate(above[:a.near]) if l < a.lum), None)
    if start is not None:
        i = start
        while i < len(above) and above[i][1] < a.lum: cells.append((x, above[i][0])); h += 1; i += 1
    cols.append(x); runs.append(h)
have = [h for h in runs if h]; col = np.array([full[y, x] for x, y in cells]) if cells else None
doc = dict(tool='pipeline/heads/donnie/tripo/dark_over_the_upper_teeth_in_a_picture.py', picture=dict(file=os.path.basename(a.picture), sha256=hashlib.sha256(open(a.picture, 'rb').read()).hexdigest(), size=[full.shape[1], full.shape[0]]), box=[x0, y0, x1, y1],
           rule='tooth: G >= %s R, B >= %s R, luminance > %s; dark: luminance < %s in an unbroken run going up that starts within %d px over the tooth top; the run followed %d px at most; darkest read within %d px over it' % (a.green, a.blue, a.tooth_lum, a.lum, a.near, a.run_reach, a.reach),
           columnsWithAToothTop=len(cols), theirSpan=[cols[0], cols[-1] + 1] if cols else None, columnsWithADarkRun=len(have), pxOfTheDarkRuns=sum(have), heightPx=dict(middleOfTheColumnsThatHaveOne=(statistics.median(have) if have else 0), most=(max(have) if have else 0), columnsByHeight={str(k): have.count(k) for k in sorted(set(have))}),
           meanColourOfTheDarkRuns=([round(float(v), 1) for v in col.mean(0)] if col is not None else None), darkestLuminanceOverTheToothTop=dict(least=round(min(dark), 1), middle=round(statistics.median(dark), 1), most=round(max(dark), 1)) if dark else None)
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
print(json.dumps({k: v for k, v in doc.items() if k not in ('tool', 'rule')}))
