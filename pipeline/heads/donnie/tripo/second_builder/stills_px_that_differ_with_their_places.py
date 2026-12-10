#!/usr/bin/env python3
# stills_px_that_differ_with_their_places.py (second builder; B5822 (2), second read).
# WHAT: for each pair of stills of one size: how many px differ at all (any of red, green, blue), how many by more than 8, 16 and 32 of
# 255 in some channel, the greatest difference, the box of the px that differ, how many of them stand left and right of a column
# (--split, default the middle), and the places of the px that differ when they are at most --list (default 60), each with its greatest
# difference. Reads only; says nothing of what an eye sees. Writes valid JSON with --out.
#   python3 -B stills_px_that_differ_with_their_places.py --pair NAME=A.png,B.png [--pair ...] [--split X] [--list N] [--says TEXT] [--out J]
import argparse, hashlib, json
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--pair', action='append', required=True); ap.add_argument('--split', type=int); ap.add_argument('--list', type=int, default=60); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rows = []
for pr in a.pair:
    name, rest = pr.split('=', 1); pa, pb = rest.split(',')
    A = np.asarray(Image.open(pa).convert('RGB')).astype(np.int16); B = np.asarray(Image.open(pb).convert('RGB')).astype(np.int16)
    if A.shape != B.shape: raise SystemExit('sizes differ: ' + name)
    d = np.abs(A - B).max(axis=2); ys, xs = np.nonzero(d); sp = a.split if a.split is not None else A.shape[1] // 2
    r = dict(pair=name, a=pa, b=pb, aSha256=sha(pa), bSha256=sha(pb), px=[int(A.shape[1]), int(A.shape[0])], pxThatDiffer=int(len(xs)), over8=int((d > 8).sum()), over16=int((d > 16).sum()), over32=int((d > 32).sum()),
             greatest=int(d.max()), box=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, splitAtColumn=sp, leftOfTheSplit=int((xs < sp).sum()), rightOfTheSplit=int((xs >= sp).sum()),
             over8LeftOfTheSplit=int((d[:, :sp] > 8).sum()), over8RightOfTheSplit=int((d[:, sp:] > 8).sum()))
    if len(xs) <= a.list: r['places'] = [[int(x), int(y), int(d[y, x])] for x, y in zip(xs, ys)]
    rows.append(r)
    print(name, '| differ', r['pxThatDiffer'], '| >8', r['over8'], '| >16', r['over16'], '| >32', r['over32'], '| greatest', r['greatest'], '| box', r['box'], '| left, right of column', sp, ':', r['leftOfTheSplit'], r['rightOfTheSplit'], '| >8 left, right:', r['over8LeftOfTheSplit'], r['over8RightOfTheSplit'])
if a.out: json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/stills_px_that_differ_with_their_places.py', says=a.says, rows=rows), open(a.out, 'w'), indent=1)
