#!/usr/bin/env python3
"""teeth_seen_heights_at_the_middle.py: a print, read-only (trial h1, bar 9): on a cell of a still and of a copy of the approved
picture, at the mouth's middle, the seen height of the upper teeth, of the dark under them and of the lower teeth, each over W.
It changes nothing and judges nothing.

    python3 -B second_builder/teeth_seen_heights_at_the_middle.py --still NAME=S.png [--still ...] [--cell 580,440,1020,680]
        [--seed 800,555] --copy /tmp/ap/F3.png [--copy-cell 1580,400,2020,640] [--copy-seed 1796,525] [--says "..."] --out OUT.json

THE RULE is the reader vq7's of sheet m269 as lip_edge_hang.py and lip_point_off_middle.py write it: Lum = 0.299 R + 0.587 G +
0.114 B; tooth px G/R >= 0.74 and Lum >= 80 and R < 245; dark px Lum < 60; the opening = the 4-joined region of tooth-or-dark px
that holds --seed (the still's px); W = its width; the middle = the columns within 0.05 W of the midpoint between its two corner
columns. In a column of the middle, of the opening's px alone: UPPER TEETH = the run of tooth px down from the column's highest
tooth px; LOWER TEETH = the run of tooth px up from the column's lowest tooth px (0 when that run is the upper run itself); DARK
= the column's dark px. Each is given as the median over the middle's columns, in px and over W; the column's whole height too.
The copy is a COPY of F3 outside the tree (never a file inside references/approved/). numpy, PIL, scipy."""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
from scipy import ndimage
def read(path, cell, seed):
    x0, y0, x1, y1 = cell; sx, sy = seed[0] - x0, seed[1] - y0
    im = np.asarray(Image.open(path).convert('RGB').crop((x0, y0, x1, y1))).astype(float); R, G, B = im[..., 0], im[..., 1], im[..., 2]; L = 0.299 * R + 0.587 * G + 0.114 * B
    tooth = (G / np.maximum(R, 1) >= 0.74) & (L >= 80) & (R < 245); dark = L < 60
    if not (tooth | dark)[sy, sx]: return {'why': 'the seed is no tooth or dark px (Lum %.1f)' % L[sy, sx]}
    lab, _ = ndimage.label(tooth | dark); op = lab == lab[sy, sx]; ys, xs = np.nonzero(op); cl, cr = int(xs.min()), int(xs.max()); W = cr - cl + 1; mid = (cl + cr) / 2.0; U, Lo, D, H = [], [], [], []
    for x in range(cl, cr + 1):
        if abs(x - mid) > 0.05 * W: continue
        c = np.nonzero(op[:, x])[0]; t = np.nonzero(op[:, x] & tooth[:, x])[0]; H.append(int(c.max() - c.min() + 1)); D.append(int((op[:, x] & dark[:, x]).sum()))
        if not len(t): U.append(0); Lo.append(0); continue
        y = int(t[0]); n = 0
        while y < op.shape[0] and op[y, x] and tooth[y, x]: n += 1; y += 1
        yb = int(t[-1]); m = 0
        while yb >= 0 and op[yb, x] and tooth[yb, x]: m += 1; yb -= 1
        U.append(n); Lo.append(0 if yb < int(t[0]) else m)
    med = lambda v: float(np.median(v)); g = lambda v: dict(px=med(v), overW=round(med(v) / W, 3))
    return dict(W=W, cornerColumns=[cl, cr], columnsOfTheMiddle=len(H), upperTeeth=g(U), dark=g(D), lowerTeeth=g(Lo), columnsWholeHeight=g(H))
ap = argparse.ArgumentParser(); ap.add_argument('--still', action='append', required=True); ap.add_argument('--cell', default='580,440,1020,680'); ap.add_argument('--seed', default='800,555')
ap.add_argument('--copy', required=True); ap.add_argument('--copy-cell', default='1580,400,2020,640'); ap.add_argument('--copy-seed', default='1796,525'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); o = ap.parse_args()
assert 'references/approved' not in os.path.abspath(o.copy), 'a copy outside the tree alone'; ints = lambda s: [int(v) for v in s.split(',')]; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/teeth_seen_heights_at_the_middle.py', toolSha256=sha(os.path.abspath(__file__)), says=o.says, how=__doc__,
           copy=dict(still=os.path.basename(o.copy), sha256=sha(o.copy), cell=ints(o.copy_cell), seed=ints(o.copy_seed), reading=read(o.copy, ints(o.copy_cell), ints(o.copy_seed))), cell=ints(o.cell), seed=ints(o.seed), stills={})
for s in o.still:
    n, p = s.split('=', 1); rec = p + '.record.json'; r = json.load(open(rec)) if os.path.exists(rec) else {}
    out['stills'][n] = dict(still=os.path.basename(p), sha256=sha(p), head=r.get('head'), face=(r.get('face') or {}).get('name'), camera=r.get('camera'), drawer=r.get('drawerAsked'), reading=read(p, ints(o.cell), ints(o.seed)))
out['checkout'] = dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))
json.dump(out, open(o.out, 'w'), indent=1, allow_nan=False)
for n, v in [('copy', out['copy'])] + list(out['stills'].items()):
    r = v['reading']; print(n, r.get('why') or 'W %d | upper teeth %s px = %s W | dark %s = %s W | lower teeth %s px = %s W' % (r['W'], r['upperTeeth']['px'], r['upperTeeth']['overW'], r['dark']['px'], r['dark']['overW'], r['lowerTeeth']['px'], r['lowerTeeth']['overW']))
