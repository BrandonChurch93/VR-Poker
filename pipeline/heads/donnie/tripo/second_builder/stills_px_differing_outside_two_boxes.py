#!/usr/bin/env python3
"""stills_px_differing_outside_two_boxes.py: a PRINT, read-only (B4655): the px of two stills of the same size that differ by
more than --over, outside TWO boxes (one at each mouth corner) and inside them. It changes nothing and judges nothing; it carries the bar it is read against.

    python3 -B second_builder/stills_px_differing_outside_two_boxes.py --pair NAME=A.png,B.png,x0,y0,x1,y1,u0,v0,u1,v1 [--pair ..] [--over 8] [--bar 0] [--says ".."] --out r.json

THE BAR (B4655, the lead's; trial_b1_bars_written_before_the_build.json (3), written before any still of the trial is read):
outside the two corners' boxes --bar (0) px differing by more than --over (8) at the hold, at the closed smile and at rest.
A px's difference: the greatest of the differences of its red, green and blue (0 to 255). Each box is x0,y0 to x1,y1, both
edges inside (stills_px_differing_outside_a_box.py's reading with a second box). PER PAIR: both stills' sha256 and, where a .record.json lies beside a still, the head file's sha256 and the face's
name from it; the px differing by more than --over outside the box and inside it; the greatest difference outside; the px
outside differing by more than 16 and 32; the box that holds the differing px outside; and the 6 cells of 40 px by 40 px
outside the box that hold the most of them. numpy and PIL.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--pair', action='append', required=True); ap.add_argument('--over', type=int, default=8); ap.add_argument('--bar', type=int, default=0); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def still(p):
    d = dict(file=os.path.basename(p), sha256=sha(p)); r = p + '.record.json'
    if os.path.exists(r):
        j = json.load(open(r)); d.update(head=j.get('head', {}).get('sha256'), face=j.get('face', {}).get('name'), tier=j.get('tier'), drawer=j.get('drawerAsked'), fovDeg=j.get('camera', {}).get('fovDeg'))
    return d
rows = []
for p in a.pair:
    name, rest = p.split('=', 1); A, Bp, *bx = rest.split(','); x0, y0, x1, y1, u0, v0, u1, v1 = [int(x) for x in bx]
    ia = np.asarray(Image.open(A).convert('RGB')).astype(int); ib = np.asarray(Image.open(Bp).convert('RGB')).astype(int); assert ia.shape == ib.shape, 'the stills differ in size'
    d = np.abs(ia - ib).max(2); inb = np.zeros(d.shape, bool); inb[y0:y1 + 1, x0:x1 + 1] = True; inb[v0:v1 + 1, u0:u1 + 1] = True; out = (d > a.over) & ~inb; ys, xs = np.nonzero(out)
    cells = {}
    for y, x in zip(ys // 40, xs // 40): cells[(int(x) * 40, int(y) * 40)] = cells.get((int(x) * 40, int(y) * 40), 0) + 1
    top = sorted(cells.items(), key=lambda kv: -kv[1])[:6]
    rows.append(dict(pair=name, a=still(A), b=still(Bp), px=[int(d.shape[1]), int(d.shape[0])], boxes=[[x0, y0, x1, y1], [u0, v0, u1, v1]], overThe=a.over, pxDifferingOutsideTheBoxes=int(out.sum()), pxDifferingInsideTheBoxes=int(((d > a.over) & inb).sum()),
                     greatestDifferenceOutside=int(d[~inb].max()), greatestDifferenceInside=int(d[inb].max()), outsideOver16=int(((d > 16) & ~inb).sum()), outsideOver32=int(((d > 32) & ~inb).sum()),
                     boxOfThePxDifferingOutside=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, cellsOf40pxWithTheMost=[dict(x=k[0], y=k[1], px=v) for k, v in top], bar=a.bar, withinTheBar=bool(out.sum() <= a.bar)))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/stills_px_differing_outside_two_boxes.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, pairs=rows,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False)
for r in rows: print(r['pair'], 'outside', r['pxDifferingOutsideTheBoxes'], 'inside', r['pxDifferingInsideTheBoxes'], 'greatest outside', r['greatestDifferenceOutside'], '>16', r['outsideOver16'], '>32', r['outsideOver32'], 'box', r['boxOfThePxDifferingOutside'], 'cells', [(c['x'], c['y'], c['px']) for c in r['cellsOf40pxWithTheMost'][:3]])
