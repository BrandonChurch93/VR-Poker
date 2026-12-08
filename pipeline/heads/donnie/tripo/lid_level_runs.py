#!/usr/bin/env python3
"""lid_level_runs.py: a reader (B2986: the stairs of the lower lid's edge under the dark part of the ball, by the reader ka7's rule on
sheet m90). In a picture, or in a cell cut from it (--cell x0,y0,x1,y1, ends counted), for each px column of each named run of columns
it takes the lowest px under Lum 120 (Lum = 0.299 r + 0.587 g + 0.114 b) between the rows --rows y0,y1 (so the shade under the lid's
roll is left out) and says: the edge's y by column, every level run (columns side by side with the same y) of --least px or more, the
longest, the columns that carry a half tone (a px of Lum 120 to 184 in the four px under the edge), and the mean step in Lum
over one px at the edge (the px under the edge's px less the edge's px), and the mean Lum of the px from 2 over the edge's px (-2)
to 6 under it (+6), the edge's px being 0.

    python3 lid_level_runs.py --picture P.png [--cell x0,y0,x1,y1] --columns 90,134;319,362 --rows 30,52 [--lum 120] [--least 4] [--scale-to W,H] [--out r.json]

--scale-to W,H: the cut is first brought to W x H px (Lanczos), as lot_sheet.py brings a left picture that is not the page's to the
cell's size; the reading then says so. It writes no picture. What it cannot say: how the eye looks."""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--cell'); ap.add_argument('--columns', required=True); ap.add_argument('--rows', required=True)
ap.add_argument('--lum', type=float, default=120.0); ap.add_argument('--least', type=int, default=4); ap.add_argument('--scale-to'); ap.add_argument('--out'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.picture), 'give a copy outside references/'
im = Image.open(a.picture).convert('RGB')
if a.cell: x0, y0, x1, y1 = [int(v) for v in a.cell.split(',')]; im = im.crop((x0, y0, x1 + 1, y1 + 1))
if a.scale_to: im = im.resize(tuple(int(v) for v in a.scale_to.split(',')), Image.LANCZOS)
A = np.asarray(im).astype(float); L = 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]; r0, r1 = [int(v) for v in a.rows.split(',')]; eyes = []
for c in a.columns.split(';'):
    c0, c1 = [int(v) for v in c.split(',')]; edge = {}
    for x in range(c0, c1 + 1):
        ys = np.nonzero(L[r0:r1 + 1, x] < a.lum)[0]
        if len(ys): edge[x] = int(ys.max()) + r0
    runs = []; xs = sorted(edge)
    for x in xs:
        if runs and runs[-1]['toX'] == x - 1 and runs[-1]['y'] == edge[x]: runs[-1]['toX'] = x; runs[-1]['px'] += 1
        else: runs.append(dict(fromX=x, toX=x, y=edge[x], px=1))
    half = [x for x in xs if np.any((L[edge[x] + 1:edge[x] + 5, x] >= a.lum) & (L[edge[x] + 1:edge[x] + 5, x] < 185))]
    step = [float(L[edge[x] + 1, x] - L[edge[x], x]) for x in xs]
    prof = {'%+d' % k: round(float(np.mean([L[edge[x] + k, x] for x in xs if 0 <= edge[x] + k < L.shape[0]])), 1) for k in range(-2, 7)} if xs else None
    eyes.append(dict(meanLumStepOverOnePx=round(float(np.mean(step)), 1) if step else None, columns=[c0, c1], columnsWithAnEdge=len(xs), edgeYFromTo=[min(edge.values()), max(edge.values())] if edge else None, levelRuns=[r for r in runs if r['px'] >= a.least], longestLevelRunPx=max((r['px'] for r in runs), default=0),
                     columnsWithAHalfTone=len(half), meanLumByPxFromTheEdge=prof, edgeYByColumn=[edge.get(x) for x in range(c0, c1 + 1)]))
rep = dict(tool='pipeline/heads/donnie/tripo/lid_level_runs.py', picture=dict(file=os.path.basename(a.picture), sha256=hashlib.sha256(open(a.picture, 'rb').read()).hexdigest()), cell=a.cell, scaledTo=a.scale_to, rows=[r0, r1], lumUnder=a.lum, lum='0.299 r + 0.587 g + 0.114 b', eyes=eyes)
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
for e in eyes: print(e['columns'], 'edge y', e['edgeYFromTo'], 'longest', e['longestLevelRunPx'], 'runs', [(r['fromX'], r['toX'], r['y']) for r in e['levelRuns']], 'half-tone columns', e['columnsWithAHalfTone'], 'of', e['columnsWithAnEdge'], 'mean step', e['meanLumStepOverOnePx'])
