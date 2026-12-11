#!/usr/bin/env python3
"""two_stills_one_box_side_by_side_at_drawn_size_and_four_times.py (second builder; B6272 (2)): ONE plain picture of one box
of two stills of one size. Top row: the box of A, then the box of B, each px as drawn. Bottom row: the same two boxes with
each px drawn --times by --times (default 4) as a square of that one colour: NO smoothing, no sharpening, no change of any
colour. A always stands at the left and B at the right; between and around them a flat grey (128, 128, 128) of --gap px.
The picture carries no word, no mark and no label. A record beside it (--out PNG -> PNG.record.json) names the stills, their
sha256, the box and the places of the four panels. It judges nothing and says nothing of what an eye sees.

    python3 -B two_stills_one_box_side_by_side_at_drawn_size_and_four_times.py --a A.png --b B.png --box x0,y0,x1,y1
        [--times 4] [--gap 16] [--says TEXT] --out PICTURE.png
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--box', required=True); ap.add_argument('--times', type=int, default=4); ap.add_argument('--gap', type=int, default=16)
ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__)); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; k = a.times; g = a.gap
A = np.asarray(Image.open(a.a).convert('RGB')); B = np.asarray(Image.open(a.b).convert('RGB')); assert A.shape == B.shape, 'the two stills are not of one size'
ca = A[y0:y1, x0:x1]; cb = B[y0:y1, x0:x1]; h, w = ca.shape[:2]; big = lambda c: np.repeat(np.repeat(c, k, axis=0), k, axis=1)
W = 3 * g + 2 * w * k; H = 3 * g + h + h * k; out = np.full((H, W, 3), 128, np.uint8); panels = {}
def put(name, c, x, y): out[y:y + c.shape[0], x:x + c.shape[1]] = c; panels[name] = dict(x=int(x), y=int(y), w=int(c.shape[1]), h=int(c.shape[0]))
put('aAsDrawn', ca, g, g); put('bAsDrawn', cb, 2 * g + w * k, g); put('aEachPxTimes%d' % k, big(ca), g, 2 * g + h); put('bEachPxTimes%d' % k, big(cb), 2 * g + w * k, 2 * g + h)
Image.fromarray(out).save(a.out); back = np.asarray(Image.open(a.out).convert('RGB'))
pa = panels['aEachPxTimes%d' % k]; pb = panels['bEachPxTimes%d' % k]
check = dict(aAsDrawnIsTheStillsBoxPxForPx=bool(np.array_equal(back[g:g + h, g:g + w], ca)), bAsDrawnIsTheStillsBoxPxForPx=bool(np.array_equal(back[g:g + h, 2 * g + w * k:2 * g + w * k + w], cb)),
             aEnlargedHoldsNoColourButItsPxs=bool(np.array_equal(back[pa['y']:pa['y'] + h * k:k, pa['x']:pa['x'] + w * k:k], ca) and np.array_equal(back[pa['y'] + k - 1:pa['y'] + h * k:k, pa['x'] + k - 1:pa['x'] + w * k:k], ca)),
             bEnlargedHoldsNoColourButItsPxs=bool(np.array_equal(back[pb['y']:pb['y'] + h * k:k, pb['x']:pb['x'] + w * k:k], cb) and np.array_equal(back[pb['y'] + k - 1:pb['y'] + h * k:k, pb['x'] + k - 1:pb['x'] + w * k:k], cb)))
git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
rec = dict(tool='pipeline/heads/donnie/tripo/second_builder/two_stills_one_box_side_by_side_at_drawn_size_and_four_times.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
           a=dict(file=os.path.basename(a.a), sha256=sha(a.a), standsAt='the left'), b=dict(file=os.path.basename(a.b), sha256=sha(a.b), standsAt='the right'), stillsPx=[int(A.shape[1]), int(A.shape[0])], box=[x0, y0, x1, y1],
           times=k, gapPx=g, between='flat grey 128, 128, 128', smoothing='none: each px is one square of its own colour', panels=panels, readBackFromTheWrittenPicture=check, picture=dict(file=os.path.basename(a.out), px=[int(W), int(H)], sha256=sha(a.out), bytes=os.path.getsize(a.out)))
json.dump(rec, open(a.out + '.record.json', 'w'), indent=1); print(os.path.basename(a.out), W, 'x', H, 'px', rec['picture']['bytes'], 'B', rec['picture']['sha256'][:8], '| read back:', json.dumps(check))
