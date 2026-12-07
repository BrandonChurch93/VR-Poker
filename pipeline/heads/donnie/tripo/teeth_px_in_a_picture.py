#!/usr/bin/env python3
"""teeth_px_in_a_picture.py: counts the tooth-coloured px of a picture's box, by groups (B2807: "what F3's copy shows of the lower row
from its own angle (a count, from a /tmp copy)"). The picture is a COPY under /tmp; nothing under references/ is opened.

    python3 teeth_px_in_a_picture.py --picture /tmp/copy.png --box x0,y0,x1,y1 [--least 40] [--green 0.86] [--blue 0.55] [--lum 150] [--out r.json]

A px is tooth-coloured when its green is at least --green of its red, its blue at least --blue of its red and its luminance (0.2126 R +
0.7152 G + 0.0722 B) is over --lum. Read on F3's copy: lit tooth 0.89 to 0.92 of red, shaded tooth 0.77, lip 0.56 to 0.68, tongue 0.35,
skin 0.81: so with --green under 0.82 the box must lie inside the lips, or skin is counted. Groups
are 4-joined; a group under --least px is left out and counted apart. For each group: its px, its box, its middle column, the px on each
side of the box's middle column of all groups together, the widest row and the count of dips in that row's luminance under 0.9 of the
row's middle (the dark lines between teeth), so teeth = dips + 1 along that row. What it cannot say: whose angle a picture was drawn
from, or mm.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--box', required=True); ap.add_argument('--least', type=int, default=40); ap.add_argument('--green', type=float, default=0.86); ap.add_argument('--blue', type=float, default=0.55); ap.add_argument('--lum', type=float, default=150); ap.add_argument('--out'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.picture), 'a copy under /tmp, never the approved file'
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; im = np.asarray(Image.open(a.picture).convert('RGB'), np.float64)[y0:y1, x0:x1]
R, G, B = im[..., 0], im[..., 1], im[..., 2]; L = 0.2126 * R + 0.7152 * G + 0.0722 * B; M = (G >= a.green * R) & (B >= a.blue * R) & (L > a.lum)
lab, n = ndimage.label(M); groups = []; small = 0
for i in range(1, n + 1):
    g = lab == i; c = int(g.sum())
    if c < a.least: small += c; continue
    ys, xs = np.nonzero(g); row = int(np.bincount(ys).argmax()); cols = xs[ys == row]; lum = L[row, cols.min():cols.max() + 1]; low = lum < 0.9 * np.median(lum); dips = int((low[1:] & ~low[:-1]).sum())
    groups.append(dict(px=c, box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0], middleColumn=round(float(xs.mean()) + x0, 1), widestRow=dict(y=row + y0, fromX=int(cols.min()) + x0, toX=int(cols.max()) + x0, px=int(len(cols)), dipsUnder09OfItsMiddleLuminance=dips), xs=xs + x0))
groups.sort(key=lambda g: g['box'][1])
if groups:
    mid = (min(g['box'][0] for g in groups) + max(g['box'][2] for g in groups)) / 2
    for g in groups: xs = g.pop('xs'); g['pxLeftOfAllGroupsMiddleColumn'] = int((xs < mid).sum()); g['pxRightOfIt'] = int((xs >= mid).sum())
out = dict(tool='pipeline/heads/donnie/tripo/teeth_px_in_a_picture.py', picture=dict(file=os.path.basename(a.picture), sha256=hashlib.sha256(open(a.picture, 'rb').read()).hexdigest(), size=list(Image.open(a.picture).size)), box=[x0, y0, x1, y1], rule='G >= %g R, B >= %g R, luminance > %g; 4-joined groups' % (a.green, a.blue, a.lum), leastPx=a.least,
           allGroupsMiddleColumn=mid if groups else None, pxOfAllGroups=sum(g['px'] for g in groups), columnsOfAllGroups=[min(g['box'][0] for g in groups), max(g['box'][2] for g in groups)] if groups else None, groupsFromTheTopDown=groups, pxInGroupsUnderTheLeast=small)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(out)[:1800])
