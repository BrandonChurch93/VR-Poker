#!/usr/bin/env python3
"""lip_point_off_middle.py: where the point of bare lip under the mustache stands against the mouth's middle, over the mouth's
width, on a still of the laugh and on a copy of F3 (numpy, PIL, scipy; no render, nothing judged). Written for B4088.

    python3 -B second_builder/lip_point_off_middle.py --still NAME=S.png [--still ...] [--cell 580,440,1020,680] [--seed 800,555]
        --copy /tmp/ap/F3.png [--copy-cell 1580,400,2020,640] [--copy-seed 1796,525] [--says "..."] --out OUT.json

WHY: blind reader m2 on sheet m283 (the lead's B4088): in all three columns and not in the copy, the point of bare lip under the
mustache stands left of the mouth's middle by 0.09 to 0.15 W. His own rule is not in hand; this is THE SECOND BUILDER'S rule, made
on the columns of reader vq7's method (lip_edge_hang.py's text: Lum = 0.299 R + 0.587 G + 0.114 B; tooth px G/R >= 0.74 and Lum >=
80 and R < 245; dark px Lum < 60; the opening = the joined tooth-or-dark region that holds --seed; W = its width; the upper teeth
= the tooth patches beginning in the upper 45% of the opening's box; in a column the lip is found going up from the tooth top, the
first run of 3 lip-like px (R >= 100, R - B >= 55, not tooth), then up while lip-like with one px of break allowed; the foot = the
row above the lip's top px, the mustache's foot):
  THE POINT = the columns, among those within 0.30 W of the midpoint between the opening's two corner columns, whose lip top row
  is the highest or one px under it; its place is the mean of those columns. off = (the point's place - the midpoint) / W; under 0
  is toward the picture's left. The run's first and last column, the lip's height there and the median lip height of the other
  columns read are given beside it.
The copy is a COPY of F3 outside the tree (never a file inside references/approved/). Places are the cell's own px."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def read(path, cell, seed):
    x0, y0, x1, y1 = cell; sx, sy = seed[0] - x0, seed[1] - y0
    im = np.asarray(Image.open(path).convert('RGB').crop((x0, y0, x1, y1))).astype(float); R, G, B = im[..., 0], im[..., 1], im[..., 2]; L = 0.299 * R + 0.587 * G + 0.114 * B
    tooth = (G / np.maximum(R, 1) >= 0.74) & (L >= 80) & (R < 245); dark = L < 60; liplike = (R >= 100) & (R - B >= 55) & ~tooth
    if not dark[sy, sx]: return {'why': 'the seed is no dark px (Lum %.1f)' % L[sy, sx]}
    lab, _ = ndimage.label(tooth | dark); op = lab == lab[sy, sx]; ys, xs = np.nonzero(op); cl, cr, ot, ob = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()); W = cr - cl + 1; mid = (cl + cr) / 2.0
    tl, _ = ndimage.label(tooth & op); upper = np.zeros(op.shape, bool)
    for k, sl in enumerate(ndimage.find_objects(tl), 1):
        if sl[0].start <= ot + 0.45 * (ob - ot): upper |= tl == k
    C = []
    for x in range(cl, cr + 1):
        yy = np.nonzero(upper[:, x])[0]
        if not len(yy) or abs(x - mid) > 0.30 * W: continue
        y = int(yy[0]) - 1; low = None
        while y - 2 >= 0:
            if liplike[y, x] and liplike[y - 1, x] and liplike[y - 2, x]: low = y; break
            y -= 1
        if low is None: continue
        top = low
        while top - 1 >= 0 and (liplike[top - 1, x] or (top - 2 >= 0 and liplike[top - 2, x])): top -= 1
        while not liplike[top, x]: top += 1
        C.append((x, top, low - top + 1))
    if len(C) < 0.4 * W: return {'why': 'the lip was read in %d columns of the central 0.60 W (%d px)' % (len(C), W), 'W': W}
    C = np.array(C); t = int(C[:, 1].min()); pt = C[C[:, 1] <= t + 1]; rest = C[C[:, 1] > t + 1]; place = float(pt[:, 0].mean())
    return {'W': W, 'cornerColumns': [cl, cr], 'cornersMidpoint': mid, 'columnsRead': int(len(C)), 'pointsLipTopRow': t, 'pointsColumnsFromTo': [int(pt[:, 0].min()), int(pt[:, 0].max())], 'pointsColumns': int(len(pt)),
            'pointsPlace': round(place, 1), 'offPx': round(place - mid, 1), 'offOverW': round((place - mid) / W, 3), 'lipPxAtThePoint': int(pt[:, 2].max()), 'medianLipPxOfTheOtherColumns': float(np.median(rest[:, 2])) if len(rest) else None}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--still', action='append', required=True); ap.add_argument('--cell', default='580,440,1020,680'); ap.add_argument('--seed', default='800,555')
    ap.add_argument('--copy', required=True); ap.add_argument('--copy-cell', default='1580,400,2020,640'); ap.add_argument('--copy-seed', default='1796,525'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); o = ap.parse_args()
    if '/references/' in os.path.abspath(o.copy) or any('/references/' in os.path.abspath(s.split('=', 1)[1]) for s in o.still): sys.exit('the copy and the stills must stand outside the tree')
    ints = lambda s: [int(v) for v in s.split(',')]; git = lambda *c: subprocess.run(['git', '-C', HERE] + list(c), capture_output=True, text=True).stdout
    doc = {'tool': 'pipeline/heads/donnie/tripo/second_builder/lip_point_off_middle.py', 'toolSha256': sha(os.path.abspath(__file__)), 'says': o.says,
           'rules': "the second builder's, on the columns of reader vq7's method, as this tool's text writes them; reader m2's own rule is not in hand",
           'checkout': {'commit': git('rev-parse', 'HEAD').strip(), 'filesThatDifferFromTheCommit': len([l for l in git('status', '--short').splitlines() if l.strip()])},
           'copy': {'still': os.path.basename(o.copy), 'sha256': sha(o.copy), 'cell': ints(o.copy_cell), 'seed': ints(o.copy_seed), 'reading': read(o.copy, ints(o.copy_cell), ints(o.copy_seed))},
           'cell': ints(o.cell), 'seed': ints(o.seed), 'stills': {}}
    for s in o.still:
        name, path = s.split('=', 1); d = {'still': os.path.basename(path), 'sha256': sha(path)}; rec = path + '.record.json'
        if os.path.exists(rec):
            r = json.load(open(rec)); d.update(head=r.get('head'), drawerAsked=r.get('drawerAsked'), pageCheckout=r.get('checkout'), face=r.get('face'), camera=r.get('camera'), px=r.get('px'))
        d['reading'] = read(path, ints(o.cell), ints(o.seed)); doc['stills'][name] = d
    json.dump(doc, open(o.out, 'w'), indent=1, allow_nan=False)
    for k, r in [('copy', doc['copy']['reading'])] + [(k, d['reading']) for k, d in doc['stills'].items()]:
        print(k + ':', 'W', r.get('W'), 'point at', r.get('pointsColumnsFromTo'), 'off', r.get('offPx'), 'px =', r.get('offOverW'), 'W; lip px there', r.get('lipPxAtThePoint'), 'others', r.get('medianLipPxOfTheOtherColumns'), r.get('why', ''))


main()
