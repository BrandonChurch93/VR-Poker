#!/usr/bin/env python3
"""edge_width_by_columns.py (B5733 (3)): how wide an edge is in a still, in numbers that do not hang on the picture's brightness.

    python3 -B edge_width_by_columns.py --picture P.png --band name=x0,y0,x1,y1 [--band ...] [--mm-a-px 0.5863] [--says TEXT] [--out r.json]

Per column of a band (x0,y0 to x1,y1, the last column and row left out), on Lum = 0.2126 R + 0.7152 G + 0.0722 B down the column:
  span      the column's 90th percentile less its 10th;
  step      the greatest difference between two px one above the other (its size, either way);
  share     step / span: 1 is the whole span crossed between two px, a small share is a slow change;
  width     span / step, in px: the edge's width if it ran everywhere as steep as at its steepest;
  row       where the column crosses the middle of its span (between the px pair of the greatest step, by a straight line).
Over the columns whose span is --min-span or more: the medians of share and width, and the mean size of the row's change from one column
to the next (how much the edge's line goes up and down along its run). The tool has no bar and says nothing of how an edge looks.
"""
import argparse, hashlib, json, sys
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--band', action='append', required=True); ap.add_argument('--min-span', type=float, default=20.0)
ap.add_argument('--mm-a-px', type=float); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
A = np.asarray(Image.open(a.picture).convert('RGB')).astype(np.float64); L = A @ np.array([0.2126, 0.7152, 0.0722]); res = []
for b in a.band:
    name, box = b.split('='); x0, y0, x1, y1 = [int(v) for v in box.split(',')]; l = L[y0:y1, x0:x1]
    span = np.percentile(l, 90, axis=0) - np.percentile(l, 10, axis=0); d = l[1:] - l[:-1]; k = np.abs(d).argmax(axis=0); cols = np.arange(l.shape[1]); step = np.abs(d)[k, cols]
    ok = span >= a.min_span; mid = (np.percentile(l, 90, axis=0) + np.percentile(l, 10, axis=0)) / 2
    up, dn = l[k, cols], l[k + 1, cols]; fr = np.clip((mid - up) / np.where(dn - up == 0, 1, dn - up), 0, 1); row = y0 + k + fr
    rr = row[ok]; adj = ok[1:] & ok[:-1]; jump = np.abs(row[1:] - row[:-1])[adj]
    r = {'name': name, 'box': [x0, y0, x1, y1], 'columns': int(l.shape[1]), 'columnsWithTheSpan': int(ok.sum()), 'medianSpanLum': round(float(np.median(span[ok])), 2), 'medianGreatestStepLum': round(float(np.median(step[ok])), 2),
         'medianShareOfTheSpanInTheGreatestStep': round(float(np.median(step[ok] / span[ok])), 3), 'medianWidthPx': round(float(np.median(span[ok] / step[ok])), 2),
         'meanChangeOfTheEdgesRowFromColumnToColumnPx': round(float(jump.mean()), 3) if len(jump) else None, 'columnsWhoseRowChangesByAHalfPxOrMore': int((jump >= 0.5).sum()), 'columnPairsRead': int(len(jump)), 'medianRow': round(float(np.median(rr)), 2)}
    if a.mm_a_px: r['medianWidthMm'] = round(r['medianWidthPx'] * a.mm_a_px, 3)
    res.append(r); print(json.dumps(r))
if a.out:
    json.dump({'tool': 'edge_width_by_columns.py', 'says': a.says, 'picture': {'file': a.picture, 'sha256': hashlib.sha256(open(a.picture, 'rb').read()).hexdigest(), 'px': [A.shape[1], A.shape[0]]}, 'minSpan': a.min_span, 'mmAPx': a.mm_a_px, 'bands': res}, open(a.out, 'w'), indent=1)
