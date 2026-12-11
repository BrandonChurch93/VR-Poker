#!/usr/bin/env python3
"""stills_px_near_black_and_darker_or_lighter_in_a_box.py (second builder): a PRINT, read-only. For each pair of stills of
one size, inside a box (x0,y0,x1,y1; x1 and y1 outside): the px that are NEAR BLACK (red, green and blue all not over --black,
default 8) in A, in B, in B alone, in A alone; the px whose greatest channel difference is over --over (default 32), and of
them how many are darker in B and how many lighter (Lum = 0.2126 R + 0.7152 G + 0.0722 B); and the --list (default 8) px
of greatest difference with their place and both colours. It judges nothing and says nothing of what an eye sees.

    python3 -B stills_px_near_black_and_darker_or_lighter_in_a_box.py --pair NAME=A.png,B.png,x0,y0,x1,y1 [--pair ...]
        [--black 8] [--over 32] [--list 8] [--says TEXT] --out r.json
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--pair', action='append', required=True); ap.add_argument('--black', type=int, default=8); ap.add_argument('--over', type=int, default=32); ap.add_argument('--list', type=int, default=8); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__)); LUM = np.array([0.2126, 0.7152, 0.0722])
git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
doc = dict(tool='pipeline/heads/donnie/tripo/second_builder/stills_px_near_black_and_darker_or_lighter_in_a_box.py', says=a.says, nearBlackIsEveryChannelNotOver=a.black, differenceOver=a.over,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])), pairs={})
for spec in a.pair:
    name, body = spec.split('=', 1); fa, fb, x0, y0, x1, y1 = body.split(','); x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    A = np.asarray(Image.open(fa).convert('RGB')).astype(int); B = np.asarray(Image.open(fb).convert('RGB')).astype(int); assert A.shape == B.shape, 'the two stills are of one size'
    A = A[y0:y1, x0:x1]; B = B[y0:y1, x0:x1]; na = A.max(axis=2) <= a.black; nb = B.max(axis=2) <= a.black; d = np.abs(A - B).max(axis=2); la = A @ LUM; lb = B @ LUM; big = d > a.over
    order = np.argsort(-d, axis=None, kind='stable')[:a.list]; ys, xs = np.unravel_index(order, d.shape)
    r = dict(a=dict(file=os.path.basename(fa), sha256=sha(fa)), b=dict(file=os.path.basename(fb), sha256=sha(fb)), box=[x0, y0, x1, y1], pxInTheBox=int(d.size), pxThatDiffer=int((d > 0).sum()),
             nearBlackInA=int(na.sum()), nearBlackInB=int(nb.sum()), nearBlackInBAlone=int((nb & ~na).sum()), nearBlackInAAlone=int((na & ~nb).sum()),
             pxDifferingByOver=int(big.sum()), ofThemDarkerInB=int((big & (lb < la)).sum()), ofThemLighterInB=int((big & (lb > la)).sum()),
             thePxOfGreatestDifference=[dict(x=int(x) + x0, y=int(y) + y0, difference=int(d[y, x]), inA=[int(v) for v in A[y, x]], inB=[int(v) for v in B[y, x]]) for y, x in zip(ys, xs)])
    doc['pairs'][name] = r
    print('%s | box %s | differ %d | near black A %d, B %d; in B alone %d, in A alone %d | over %d: %d, darker in B %d, lighter in B %d | greatest %s' % (name, r['box'], r['pxThatDiffer'], r['nearBlackInA'], r['nearBlackInB'], r['nearBlackInBAlone'], r['nearBlackInAAlone'], a.over, r['pxDifferingByOver'], r['ofThemDarkerInB'], r['ofThemLighterInB'], [(p['x'], p['y'], p['difference'], p['inA'], p['inB']) for p in r['thePxOfGreatestDifference'][:3]]))
json.dump(doc, open(a.out, 'w'), indent=1)
