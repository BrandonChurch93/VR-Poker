#!/usr/bin/env python3
"""lip_edge_hang.py: on one cell of a still, the upper lip's height over the upper teeth's seen height at the middle, and how far
the lip's lower edge hangs at the middle against its height near the two ends of the teeth row (numpy, PIL; no render, nothing
judged). Written for B3990 (2).

    python3 -B lip_edge_hang.py STILL.png --cell x0,y0,x1,y1 --seed x,y [--ends 0.05,0.15] [--out R.json]

THE LIP OVER THE TEETH is the reader vq7's method on sheet m269, taken from his own answer (its part 1, HOW READ; the lead sent
the answer whole at 1:02 PM MT, Dec 8), at his main setting, on the cell alone (--cell: the still's px cut as the sheet cut it,
x1 and y1 not in it; --seed a dark px of the opening, the still's px):
  Lum = 0.299 R + 0.587 G + 0.114 B. Tooth px: G/R >= 0.74 and Lum >= 80 and R < 245. Dark px: Lum < 60.
  Opening: the joined region of tooth-or-dark px that holds --seed (4-joined). W = its width from its leftmost to its rightmost px.
  Upper teeth: tooth patches of the opening that begin in the upper 45% of the opening's box. In each column: tooth top yT = the
  highest such px; teeth height = the joined tooth run from yT down.
  Lip in a column: going up from the tooth top, the first run of 3 lip-like px; the lip then runs up while px are lip-like (one
  px of break allowed). Lip-like: R >= 100, R - B >= 55, not tooth. Lip height = the px above the lip's top px (the mustache's
  foot) to the lip's lowest lip-like px, that px counted.
  The middle (M): the median over the columns within 0.05 W of the midpoint between the mouth's corners. Lip over teeth = the
  median lip height over the median teeth height there; (R) the same over the whole teeth row.
THE HANG is the reader ty8's line on the same sheet ('lip lower edge at the middle against its height near the two ends of the
teeth row, over W, + = the middle hangs lower'); his answer does not say which columns are near the ends nor which row is the
lip's lower edge, so these two are THIS builder's choices and the number may differ from his by them: the edge = vq7's lowest
lip-like px of the column; near an end = the columns from 0.05 W to 0.15 W inside that end of the teeth row; the middle = (M).
hang = (median edge row at the middle - the mean of the two ends' median edge rows) / W. The tooth top's hang is given beside it."""
import argparse, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('still'); ap.add_argument('--cell', required=True); ap.add_argument('--seed', required=True); ap.add_argument('--out'); ap.add_argument('--ends', default='0.05,0.15')
a = ap.parse_args(); x0, y0, x1, y1 = (int(v) for v in a.cell.split(',')); sx, sy = (int(v) for v in a.seed.split(',')); sx -= x0; sy -= y0
assert '/references/' not in a.still
im = np.asarray(Image.open(a.still).convert('RGB').crop((x0, y0, x1, y1))).astype(float); R, G, B = im[..., 0], im[..., 1], im[..., 2]; L = 0.299 * R + 0.587 * G + 0.114 * B
tooth = (G / np.maximum(R, 1) >= 0.74) & (L >= 80) & (R < 245); dark = L < 60; liplike = (R >= 100) & (R - B >= 55) & ~tooth
if not dark[sy, sx]: sys.exit('--seed is no dark px (Lum %.1f)' % L[sy, sx])
lab, _ = ndimage.label(tooth | dark); op = lab == lab[sy, sx]; ys, xs = np.nonzero(op); cl, cr, ot, ob = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()); W = cr - cl + 1; mid = (cl + cr) / 2.0
tl, n = ndimage.label(tooth & op); upper = np.zeros(op.shape, bool)
for k, sl in enumerate(ndimage.find_objects(tl), 1):
    if sl[0].start <= ot + 0.45 * (ob - ot): upper |= tl == k
def column(x):
    yy = np.nonzero(upper[:, x])[0]
    if not len(yy): return None
    yT = int(yy[0]); e = yT
    while e + 1 < op.shape[0] and tooth[e + 1, x]: e += 1
    y = yT - 1; low = None
    while y - 2 >= 0:
        if liplike[y, x] and liplike[y - 1, x] and liplike[y - 2, x]: low = y; break
        y -= 1
    if low is None: return {'x': x, 'toothTop': yT, 'teeth': e - yT + 1, 'lip': None, 'edge': None}
    top = low
    while top - 1 >= 0 and (liplike[top - 1, x] or (top - 2 >= 0 and liplike[top - 2, x])): top -= 1
    while not liplike[top, x]: top += 1
    return {'x': x, 'toothTop': yT, 'teeth': e - yT + 1, 'lip': low - top + 1, 'edge': low, 'foot': top - 1}
C = [column(x) for x in range(cl, cr + 1)]; C = [c for c in C if c]; tx0, tx1 = C[0]['x'], C[-1]['x']
med = lambda cs, k: None if not [c[k] for c in cs if c.get(k) is not None] else float(np.median([c[k] for c in cs if c.get(k) is not None]))
M = [c for c in C if abs(c['x'] - mid) <= 0.05 * W]; ea, eb = (float(v) for v in a.ends.split(',')); EL = [c for c in C if tx0 + ea * W <= c['x'] <= tx0 + eb * W]; ER = [c for c in C if tx1 - eb * W <= c['x'] <= tx1 - ea * W]
def hang(k):
    m, l, r = med(M, k), med(EL, k), med(ER, k)
    return None if None in (m, l, r) else round((m - (l + r) / 2) / W, 4)
ratio = lambda cs: None if not med(cs, 'lip') or not med(cs, 'teeth') else round(med(cs, 'lip') / med(cs, 'teeth'), 3)
rep = {'tool': 'pipeline/heads/donnie/tripo/second_builder/lip_edge_hang.py', 'still': a.still, 'cell': [x0, y0, x1, y1], 'placesAreTheCellsOwnPx': True, 'W': W, 'cornerColumns': [cl, cr], 'cornersMidpoint': mid,
       'teethRowColumns': [tx0, tx1], 'columnsOfTheTeethRow': len(C),
       'atTheMiddleM': {'columns': len(M), 'footRow': med(M, 'foot'), 'lipPx': med(M, 'lip'), 'toothTopRow': med(M, 'toothTop'), 'teethPx': med(M, 'teeth'), 'lipOverTeeth': ratio(M),
                        'lipOverW': None if med(M, 'lip') is None else round(med(M, 'lip') / W, 4), 'teethOverW': round(med(M, 'teeth') / W, 4)},
       'overTheWholeRowR': {'lipPx': med(C, 'lip'), 'teethPx': med(C, 'teeth'), 'lipOverTeeth': ratio(C)},
       'edgeRows': {'leftEnd': med(EL, 'edge'), 'middle': med(M, 'edge'), 'rightEnd': med(ER, 'edge')}, 'toothTopRows': {'leftEnd': med(EL, 'toothTop'), 'middle': med(M, 'toothTop'), 'rightEnd': med(ER, 'toothTop')},
       'endsFromToPartsOfWInsideTheTeethRowsEnd': [ea, eb], 'hangOverW': {'theLipsLowestLipLikePx': hang('edge'), 'theToothTop': hang('toothTop')}}
print(json.dumps(rep))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
