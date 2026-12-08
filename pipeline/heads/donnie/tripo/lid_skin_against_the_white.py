#!/usr/bin/env python3
"""lid_skin_against_the_white.py: READS ONE STILL (or a copy of the approved picture under /tmp). Per eye (a span of columns in the
cell, where the dark disc stands): the lower lid's skin = the px --from..--to px under the lowest px darker than --dark Lum in each
column, within --rows of the cell; the white of the eye = the px in the same rows window (8 px taller upward) and 30 px wider to
each side whose Lum is at least --white and whose channels lie within --grey of each other. It prints each one's mean colour and Lum
and lid minus white. No bar. What it cannot say: whether the eye sees a lid; which part (light, picture, shape) carries a number.

    python3 lid_skin_against_the_white.py --picture S.png --cell 430,235,869,420 --columns "90,134;319,362" --rows 30,52 [--from 1 --to 8] [--out r.json]"""
import argparse, json
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--cell', required=True); ap.add_argument('--columns', required=True); ap.add_argument('--rows', required=True)
ap.add_argument('--dark', type=float, default=120); ap.add_argument('--from', dest='f', type=int, default=1); ap.add_argument('--to', type=int, default=8); ap.add_argument('--white', type=float, default=140); ap.add_argument('--grey', type=float, default=45); ap.add_argument('--out'); a = ap.parse_args()
cell = [int(v) for v in a.cell.split(',')]; r0, r1 = [int(v) for v in a.rows.split(',')]
A = np.asarray(Image.open(a.picture).convert('RGB').crop((cell[0], cell[1], cell[2] + 1, cell[3] + 1))).astype(float); L = 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]
lum = lambda c: round(float(0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]), 1); eyes = []
for span in a.columns.split(';'):
    c0, c1 = [int(v) for v in span.split(',')]; lid = []
    for x in range(c0, c1 + 1):
        ys = np.nonzero(L[r0:r1 + 1, x] < a.dark)[0]
        if len(ys): e = int(ys.max()) + r0; lid.append(A[e + a.f:e + a.to + 1, x].reshape(-1, 3))
    lid = np.concatenate(lid); reg = A[max(r0 - 8, 0):r1 + 1, max(c0 - 30, 0):c1 + 31].reshape(-1, 3); Lr = 0.299 * reg[:, 0] + 0.587 * reg[:, 1] + 0.114 * reg[:, 2]; wh = reg[(Lr >= a.white) & (reg.max(1) - reg.min(1) < a.grey)]
    e = dict(columns=[c0, c1], lidPx=len(lid), lidRgb=[round(float(v)) for v in lid.mean(0)], lidLum=lum(lid.mean(0)), whitePx=len(wh), whiteRgb=[round(float(v)) for v in wh.mean(0)] if len(wh) else None, whiteLum=lum(wh.mean(0)) if len(wh) else None)
    e['lidMinusWhiteLum'] = round(e['lidLum'] - e['whiteLum'], 1) if len(wh) else None; eyes.append(e)
    print(a.picture.split('/')[-1], [c0, c1], '| lid', e['lidRgb'], 'Lum', e['lidLum'], '| white', e['whiteRgb'], 'Lum', e['whiteLum'], 'px', e['whitePx'], '| lid minus white', e['lidMinusWhiteLum'])
if a.out: json.dump(dict(reader='pipeline/heads/donnie/tripo/lid_skin_against_the_white.py', picture=a.picture, cell=cell, rows=[r0, r1], dark=a.dark, lidPxUnderTheEdge=[a.f, a.to], white=a.white, grey=a.grey, eyes=eyes), open(a.out, 'w'), indent=1)
