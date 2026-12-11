#!/usr/bin/env python3
"""two_stills_cropped_alike_at_1x.py: it takes two stills of one camera (--a, --b), says how many px differ and the box that holds them, and
with --box x,y,w,h and --out-a, --out-b writes the same box cut from each, px for px (no scaling, no filter, nothing drawn on them).
With --split-at X it says the differing px left of column X and from X on apart, each with its own box.
It names no bar and says nothing of how a head looks. No file is changed, none written but the two cuts and --record.

    python3 -B two_stills_cropped_alike_at_1x.py --a A.png --b B.png [--box x,y,w,h --out-a A.cut.png --out-b B.cut.png] [--record r.json]
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--box'); ap.add_argument('--out-a'); ap.add_argument('--out-b'); ap.add_argument('--record'); ap.add_argument('--says', default=''); ap.add_argument('--split-at', type=int); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
A = np.asarray(Image.open(a.a).convert('RGB')).astype(np.int16); B = np.asarray(Image.open(a.b).convert('RGB')).astype(np.int16); assert A.shape == B.shape, 'the two stills are not of one size'
df = np.abs(A - B).max(axis=2); ys, xs = np.where(df > 0)
def box(xs_, ys_): return None if not len(xs_) else [int(xs_.min()), int(ys_.min()), int(xs_.max() - xs_.min() + 1), int(ys_.max() - ys_.min() + 1)]
OUT = dict(px=[int(A.shape[1]), int(A.shape[0])], pxThatDiffer=int(len(xs)), theBoxThatHoldsThem=box(xs, ys), greatestDifferenceOf255=int(df.max()), pxThatDifferByOver8Of255=int((df > 8).sum()))
if a.split_at is not None: l_ = xs < a.split_at; OUT['leftOfColumn%d' % a.split_at] = dict(pxThatDiffer=int(l_.sum()), box=box(xs[l_], ys[l_])); OUT['fromColumn%dOn' % a.split_at] = dict(pxThatDiffer=int((~l_).sum()), box=box(xs[~l_], ys[~l_]))
if a.box:
    x, y, w, h = [int(v) for v in a.box.split(',')]; assert a.out_a and a.out_b and x >= 0 and y >= 0 and x + w <= A.shape[1] and y + h <= A.shape[0]
    Image.open(a.a).convert('RGB').crop((x, y, x + w, y + h)).save(a.out_a); Image.open(a.b).convert('RGB').crop((x, y, x + w, y + h)).save(a.out_b); m = df[y:y + h, x:x + w]
    OUT['cut'] = dict(box=[x, y, w, h], scaling='none, px for px', pxThatDifferInTheBox=int((m > 0).sum()), outA=dict(file=os.path.basename(a.out_a), sha256=sha(a.out_a)), outB=dict(file=os.path.basename(a.out_b), sha256=sha(a.out_b)))
print(OUT, flush=True)
if a.record:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/two_stills_cropped_alike_at_1x.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])),
                   a=dict(file=os.path.basename(a.a), sha256=sha(a.a)), b=dict(file=os.path.basename(a.b), sha256=sha(a.b)), **OUT), open(a.record, 'w'), indent=1)
