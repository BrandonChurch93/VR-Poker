#!/usr/bin/env python3
"""lip_column.py: on one picture (a page still, or a /tmp copy of an approved sheet), the lips and the teeth's rows down one column of px (reads only; numpy, PIL, scipy).

    python3 lip_column.py --still S.png --x X --y0 Y0 --y1 Y1 [--half 2] [--dark 70] [--inside-rows 10] [--mustache-box x0,y0,x1,y1 --mustache-lum 60 [--mustache-r-b 45] [--mustache-pick 0]] [--report r.json]

Never hand it a file in references/approved: copy the sheet to /tmp first (rule 3). The column is the mean of the px from X-half to X+half,
read from Y0 (in the skin over the mustache) down to Y1 (in the skin under the lower lip). Each row of the column is one of three kinds by
the picture's own values: DARK (Rec. 709 luminance under --dark), RED (not dark, and its red over its green at or over the middle between
the column's largest red-over-green among the rows that are not dark and the median red-over-green of the column's last 12 rows, which are
skin), PALE (the rest: skin and teeth). Rows of one kind that touch are a run. Named from the runs, in the order a face has them:
  the mustache: the first dark run of 4 rows or more; the mouth's inside: the first dark run of --inside-rows (10) or more after it; the
  upper lip's red: the first red run of 2 or more between those two; the upper teeth's row: the first pale run of 4 or more after the
  upper lip's red (with no upper lip's red: the first after the mustache whose mean luminance is 90 or more); the lower lip's red: the
  last red run of 4 or more; the lower teeth's row: the last pale run of 3 or more above the lower lip's red, if it is not the upper
  teeth's. The black between the upper lip and the upper teeth is the dark rows between those two runs.
With --mustache-box the mustache's width is the width of the --mustache-pick'th largest joined patch of px under --mustache-lum in that box
(and, with --mustache-r-b, whose red stands under that over their blue), and every height is also said as a part of that width (or of
--width-px, to use another picture's width of the same face at the same size, as the rest's). Every run is printed so the naming can be checked.
What it does not say: whose a row of px is, or anything of a head file.
"""
import argparse, hashlib, json
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--x', type=int, required=True); ap.add_argument('--y0', type=int, required=True); ap.add_argument('--y1', type=int, required=True)
ap.add_argument('--half', type=int, default=2); ap.add_argument('--dark', type=float, default=70.0); ap.add_argument('--mustache-box', default=''); ap.add_argument('--mustache-lum', type=float, default=60.0); ap.add_argument('--mustache-r-b', type=float, default=None)
ap.add_argument('--mustache-pick', type=int, default=0); ap.add_argument('--inside-rows', type=int, default=10); ap.add_argument('--width-px', type=float, default=None); ap.add_argument('--report', default=''); a = ap.parse_args()
assert 'references/approved' not in a.still, 'copy the sheet to /tmp first'
im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); c = im[a.y0:a.y1 + 1, a.x - a.half:a.x + a.half + 1].mean(1)
lum = c @ np.array([0.2126, 0.7152, 0.0722]); rg = c[:, 0] - c[:, 1]; dark = lum < a.dark
skin = float(np.median(rg[-12:])); top = float(rg[~dark].max()); mid = (skin + top) / 2
kind = np.where(dark, 'dark', np.where(rg >= mid, 'red', 'pale')); runs = []; s = 0
for i in range(1, len(kind) + 1):
    if i == len(kind) or kind[i] != kind[s]:
        runs.append(dict(kind=str(kind[s]), fromY=a.y0 + s, rows=i - s, meanColour=[int(round(v)) for v in c[s:i].mean(0)], meanLuminance=round(float(lum[s:i].mean()), 1), meanRedOverGreen=round(float(rg[s:i].mean()), 1))); s = i
def first(k, n, after=-1, lumAtLeast=0, skip=None): return next((i for i, r in enumerate(runs) if i > after and r['kind'] == k and r['rows'] >= n and r['meanLuminance'] >= lumAtLeast and i != skip), None)
def last(k, n, before=10 ** 9): return next((i for i in range(len(runs) - 1, -1, -1) if i < before and runs[i]['kind'] == k and runs[i]['rows'] >= n), None)
mu = first('dark', 4); ll = last('red', 4); lt = last('pale', 3, ll) if ll is not None else None
inside = next((i for i, r in enumerate(runs) if mu is not None and i > mu and r['kind'] == 'dark' and r['rows'] >= a.inside_rows), len(runs))
ul = next((i for i, r in enumerate(runs) if mu is not None and mu < i < inside and r['kind'] == 'red' and r['rows'] >= 2 and i != ll), None)
ut = first('pale', 4, ul if ul is not None else (mu if mu is not None else -1), 0 if ul is not None else 90)
if ut is not None and ll is not None and ut > ll: ut = None
gap = sum(r['rows'] for i, r in enumerate(runs) if ul is not None and ut is not None and ul < i < ut and r['kind'] == 'dark')
named = dict(mustache=runs[mu] if mu is not None else None, upperLipsRed=runs[ul] if ul is not None else None, blackRowsBetweenTheUpperLipAndTheUpperTeeth=gap, upperTeethsRow=runs[ut] if ut is not None else None,
             lowerTeethsRow=runs[lt] if lt is not None and lt != ut else None, lowerLipsRed=runs[ll] if ll is not None else None)
rows = {k: (v['rows'] if isinstance(v, dict) else (0 if v is None else v)) for k, v in named.items()}
rep = dict(tool='pipeline/heads/donnie/tripo/lip_column.py', still=a.still, stillSha256=hashlib.sha256(open(a.still, 'rb').read()).hexdigest(), columnX=a.x, half=a.half, fromY=a.y0, toY=a.y1, darkUnderLuminance=a.dark,
           redOverGreenOfTheSkinUnderTheLip=round(skin, 1), largestRedOverGreen=round(top, 1), redAtOrOver=round(mid, 1), rows=rows, named=named, runs=runs)
w = a.width_px
if a.mustache_box:
    from scipy import ndimage
    x0, y0, x1, y1 = [int(v) for v in a.mustache_box.split(',')]; b = im[y0:y1, x0:x1]; m = (b @ np.array([0.2126, 0.7152, 0.0722])) < a.mustache_lum
    if a.mustache_r_b is not None: m &= (b[..., 0] - b[..., 2]) < a.mustache_r_b
    lab, n = ndimage.label(m); sizes = ndimage.sum(m, lab, range(1, n + 1)); k = int(np.argsort(-sizes)[a.mustache_pick]) + 1; ys, xs = np.nonzero(lab == k)
    rep['mustachePatch'] = dict(box=[x0, y0, x1, y1], underLuminance=a.mustache_lum, redUnderThisOverBlue=a.mustache_r_b, pick=a.mustache_pick, px=int(len(xs)), boxPx=[int(x0 + xs.min()), int(y0 + ys.min()), int(x0 + xs.max()), int(y0 + ys.max())], widthPx=int(xs.max() - xs.min() + 1))
    if w is None: w = rep['mustachePatch']['widthPx']
if w: rep['widthPxTheHeightsAreSaidAgainst'] = w; rep['rowsAsPartsOfThatWidth'] = {k: round(v / w, 4) for k, v in rows.items()}
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: rep.get(k) for k in ('redAtOrOver', 'rows', 'widthPxTheHeightsAreSaidAgainst', 'rowsAsPartsOfThatWidth')}))
for r in runs: print('  %-4s y %4d rows %3d colour %s lum %5.1f r-g %5.1f' % (r['kind'], r['fromY'], r['rows'], r['meanColour'], r['meanLuminance'], r['meanRedOverGreen']))
