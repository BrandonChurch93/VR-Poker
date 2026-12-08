#!/usr/bin/env python3
"""dark_over_the_tooth_tops_by_owner.py: a READER (B3158 (4)). On ONE still of a head file that carries the draw `teeth_upper`, in each
column of --columns the first px from the top of --box that `teeth_upper` draws at Lum 90 or more is taken as the tooth's top, and the px
under Lum 70 in one run right above it are counted and named by what draws them (trace_box.py's trace of the box, checked by sha256):
a skin row of the head (a row that owns texels: under --own), a lining row of the head, or another draw. The rule is the second mouth's
browser row's (tests/world.donnie.mouthpage.test.ts at f883e76f); this is NOT that row: the still is ring_still.mjs's of the scratch
page, and its count is not the row's count. It says which rows carry the dark px; it changes nothing and judges nothing.

    python3 -B dark_over_the_tooth_tops_by_owner.py --still S.png --trace T.json --own 7241 --columns 742,861 [--out r.json]
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--own', type=int, required=True); ap.add_argument('--columns', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still), 'the trace is of another still'
im = np.asarray(Image.open(a.still).convert('RGB')).astype(np.float64); L = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
who = {(p['at'][0], p['at'][1]): p['drawnByThatRule'] for p in T['px']}; ys = sorted(set(k[1] for k in who)); x0, x1 = [int(v) for v in a.columns.split(',')]
kind = lambda o: 'nothing' if not o or not o.get('draw') else (('a skin row' if o['triangleRow'] < a.own else 'a lining row') if o['draw'] == 'head' else 'the draw ' + o['draw'])
cols = []; byKind = {}; byRow = {}; noTooth = 0
for x in range(x0, x1):
    top = next((y for y in ys if (x, y) in who and (who[(x, y)] or {}).get('draw') == 'teeth_upper' and L[y, x] >= 90), None)
    if top is None: noTooth += 1; continue
    run = []; y = top - 1
    while (x, y) in who and L[y, x] < 70: run.append(y); y -= 1
    if (x, y) not in who and run: raise SystemExit('a dark run leaves the traced box at column %d' % x)
    if not run: continue
    cols.append(dict(x=x, toothsTopY=top, darkPx=len(run)))
    for y in run:
        o = who[(x, y)]; k = kind(o); byKind[k] = byKind.get(k, 0) + 1
        if k == 'a skin row': byRow[str(o['triangleRow'])] = byRow.get(str(o['triangleRow']), 0) + 1
rep = dict(tool='pipeline/heads/donnie/tripo/dark_over_the_tooth_tops_by_owner.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=T.get('head'), rule='tooth top: first px drawn by teeth_upper at Lum 90 or more; dark: px under Lum 70 in one run right above it',
           columnsRead=[x0, x1], columnsWithNoToothPx=noTooth, darkPx=sum(c['darkPx'] for c in cols), columnsWithDarkPx=len(cols), tallestRunPx=max([c['darkPx'] for c in cols] or [0]), darkPxByWhatDrawsThem=byKind,
           skinRowsWithTheirDarkPx=dict(sorted(byRow.items(), key=lambda q: -q[1])), columns=cols)
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
print(json.dumps({k: rep[k] for k in ('darkPx', 'columnsWithDarkPx', 'tallestRunPx', 'columnsWithNoToothPx', 'darkPxByWhatDrawsThem', 'skinRowsWithTheirDarkPx')}))
