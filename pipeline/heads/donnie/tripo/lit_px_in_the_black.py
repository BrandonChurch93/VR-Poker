#!/usr/bin/env python3
"""lit_px_in_the_black.py: a READER (B2686 (2), with B1988 (4)). Lit px that hang in the black of the open mouth, counted on three draws of one
still and held only where they stand in at least two of the three.

    python3 lit_px_in_the_black.py --draws A.png,B.png,C.png --box x0,y0,x1,y1 [--lit 60] [--black 30] [--out r.json]

Each draw is ring_still.mjs's still with its .record.json beside it; the three must be of one head file, one drawer, one camera, one
face and one page (asserted). A px of the box (x1 and y1 stand outside) is COUNTED in a draw when its lum is --lit (60) or more and the
px next to it on two opposite sides (left and right, or above and below, or on either diagonal) both have lum under --black (30): a lit
dot or a lit line one px thick with black on both sides of it. A lit edge with black on one side only is not counted.
SAID: per draw the count; the px that stand in at least two draws of three with their colours in each draw, joined into groups (by a
side or a corner) with each group's box; the px that stand in one draw only (a number). lum is 0.2126 R + 0.7152 G + 0.0722 B.
It changes nothing, judges nothing and names no row of the head file (trace_box.py does that).
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('--draws', required=True); ap.add_argument('--box', required=True); ap.add_argument('--lit', type=float, default=60.0); ap.add_argument('--black', type=float, default=30.0); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; F = a.draws.split(','); assert len(F) == 3, 'three draws'
R = [json.load(open(f + '.record.json')) for f in F]; one = lambda g: len({json.dumps(g(r), sort_keys=True) for r in R}) == 1
assert one(lambda r: r['head']['sha256']) and one(lambda r: r['drawerAsked']) and one(lambda r: r['camera']) and one(lambda r: r['face']) and one(lambda r: r['checkout']['commit']), 'the three draws are not of one head, drawer, camera, face and page'
hits = []; ims = []
for f in F:
    im = np.asarray(Image.open(f).convert('RGB')).astype(float); L = im @ np.array([0.2126, 0.7152, 0.0722]); ims.append(im); lit = L >= a.lit; blk = L < a.black; h = np.zeros_like(lit)
    for dx, dy in ((1, 0), (0, 1), (1, 1), (1, -1)):
        h |= lit & np.roll(blk, (dy, dx), (0, 1)) & np.roll(blk, (-dy, -dx), (0, 1))
    hits.append(h[y0:y1, x0:x1])
n = sum(h.astype(int) for h in hits); two = n >= 2; lab, m = ndimage.label(two, structure=np.ones((3, 3), int)); groups = []
for i in range(1, m + 1):
    ys, xs = np.nonzero(lab == i)
    groups.append(dict(px=len(ys), box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0 + 1, int(ys.max()) + y0 + 1],
                       pxAt=[dict(at=[int(x) + x0, int(y) + y0], inDraws=int(n[y, x]), colours=[[int(v) for v in im[y + y0, x + x0]] for im in ims]) for y, x in zip(ys, xs)]))
r0 = R[0]; doc = dict(tool='pipeline/heads/donnie/tripo/lit_px_in_the_black.py', rules=dict(litIsLumOfAtLeast=a.lit, blackIsLumUnder=a.black, heldInAtLeastDrawsOf3=2), box=[x0, y0, x1, y1],
                      head=r0['head'], drawer=r0['drawerAsked'], camera=r0['camera'], face=r0['face'], page=dict(commit=r0['checkout']['commit'], filesThatDifferFromTheCommit=[r['checkout'].get('filesThatDifferFromTheCommit') for r in R]),
                      draws=[dict(file=os.path.basename(f), sha256=sha(f), counted=int(h.sum())) for f, h in zip(F, hits)], pxInAtLeastTwoDrawsOfThree=int(two.sum()), pxInOneDrawOnly=int((n == 1).sum()), groups=sorted(groups, key=lambda g: (g['box'][0], g['box'][1])))
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
print(doc['head']['sha256'][:8], doc['drawer'], 'per draw', [d['counted'] for d in doc['draws']], 'in two of three', doc['pxInAtLeastTwoDrawsOfThree'], 'in one only', doc['pxInOneDrawOnly'], [(g['box'], g['px']) for g in doc['groups']])
