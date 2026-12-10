#!/usr/bin/env python3
"""still_as_drawn_against_the_twice_px_still_halved.py (B5719 (2)): the hard stepped edges both readers of sheet m502 name on the cells and
not on the copy: are they the page's drawer's (it draws each px from one sample) or the film's own (its paint and shape)?

    python3 -B still_as_drawn_against_the_twice_px_still_halved.py --as-drawn A.png --twice B.png --box x0,y0,x1,y1
        --band name=x0,y0,x1,y1 [--band ...] [--edge 24] [--says TEXT] [--out r.json]

A is the still as the page drew it (W x H); B is the same still (the same tree, head file, state, camera, drawer) drawn at 2W x 2H. B is
halved here: each px of the halved picture is the mean of B's 2 x 2 px (on the 8 bit numbers as they stand, each channel alone, rounded).
Counted in the box and in each band (px of A, x0,y0 to x1,y1 with the last column and row left out):
  - the px whose greatest channel difference between A and the halved B is over 0, over 8, over 24;
  - A's edge px: a px whose Lum (0.2126 R + 0.7152 G + 0.0722 B) stands --edge or more from one of its four neighbours'; and how many of
    the px differing by over 8 are an edge px or touch one (8 neighbours);
  - per column the greatest Lum step between two px one above the other, in A and in the halved B: the median over the band's columns.
A drawer's step is softened by the halving (the px differ along the edges and the step falls); a step of the file's own paint stays.
The tool has no bar and says nothing of how an edge looks. No file is changed.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--as-drawn', required=True); ap.add_argument('--twice', required=True); ap.add_argument('--box', required=True)
ap.add_argument('--band', action='append', default=[]); ap.add_argument('--edge', type=float, default=24.0); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722])
A = np.asarray(Image.open(a.as_drawn).convert('RGB')).astype(np.float64); B = np.asarray(Image.open(a.twice).convert('RGB')).astype(np.float64)
if B.shape[0] != 2 * A.shape[0] or B.shape[1] != 2 * A.shape[1]: sys.exit(f'the second still is not twice the first: {A.shape} against {B.shape}')
H = np.rint((B[0::2, 0::2] + B[1::2, 0::2] + B[0::2, 1::2] + B[1::2, 1::2]) / 4.0)
d = np.abs(A - H).max(axis=2); la = A @ LUM; lh = H @ LUM
def edges(l):
    e = np.zeros(l.shape, bool); v = np.abs(l[1:] - l[:-1]) >= a.edge; h = np.abs(l[:, 1:] - l[:, :-1]) >= a.edge
    e[1:] |= v; e[:-1] |= v; e[:, 1:] |= h; e[:, :-1] |= h; return e
ea = edges(la); near = ea.copy()
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1):
        s = np.zeros_like(ea); ys = slice(max(dy, 0), ea.shape[0] + min(dy, 0)); yd = slice(max(-dy, 0), ea.shape[0] + min(-dy, 0))
        xs = slice(max(dx, 0), ea.shape[1] + min(dx, 0)); xd = slice(max(-dx, 0), ea.shape[1] + min(-dx, 0)); s[yd, xd] = ea[ys, xs]; near |= s
def read(name, box):
    x0, y0, x1, y1 = box; D = d[y0:y1, x0:x1]; E = ea[y0:y1, x0:x1]; N = near[y0:y1, x0:x1]
    step = lambda l: float(np.median(np.abs(l[y0 + 1:y1, x0:x1] - l[y0:y1 - 1, x0:x1]).max(axis=0)))
    return dict(name=name, box=box, px=int(D.size), pxDifferingOver0=int((D > 0).sum()), pxDifferingOver8=int((D > 8).sum()), pxDifferingOver24=int((D > 24).sum()),
                greatestDifference=float(D.max()), edgePxOfTheStillAsDrawn=int(E.sum()), pxAtOrBesideAnEdgePx=int(N.sum()),
                ofThePxDifferingOver8AtOrBesideAnEdgePx=int(((D > 8) & N).sum()), ofThePxDifferingOver8AwayFromEveryEdgePx=int(((D > 8) & ~N).sum()),
                medianOverTheColumnsOfTheGreatestLumStepDownAColumn=dict(asDrawn=round(step(la), 2), twiceHalved=round(step(lh), 2)))
four = lambda t: [int(v) for v in t.split(',')]
rec = lambda p: (json.load(open(p + '.record.json')) if os.path.exists(p + '.record.json') else {})
ra, rb = rec(a.as_drawn), rec(a.twice)
st = lambda p, r: dict(file=os.path.basename(p), sha256=sha(p), px=r.get('px'), checkout=r.get('checkout'), camera=r.get('camera'), headSha256InItsRecord=(r.get('head') or {}).get('sha256'), tool=r.get('tool'), drawerAsked=r.get('drawerAsked'), face=r.get('face'))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/still_as_drawn_against_the_twice_px_still_halved.py', says=a.says,
           checkout=dict(commit=subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=HERE).stdout.strip(),
                         filesThatDifferFromTheCommit=len([l for l in subprocess.run(['git', 'status', '--short'], capture_output=True, text=True, cwd=HERE).stdout.splitlines() if l.strip()])),
           rule=dict(halving='the mean of 2 x 2 px of the twice-px still, each channel alone, on the 8 bit numbers, rounded', edgeLumStep=a.edge,
                     lum='0.2126 R + 0.7152 G + 0.0722 B', differing='the greatest channel difference of a px'),
           asDrawn=st(a.as_drawn, ra), twice=st(a.twice, rb), box=read('box', four(a.box)),
           bands=[read(b.split('=')[0], four(b.split('=')[1])) for b in a.band])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
for r in [out['box']] + out['bands']:
    m = r['medianOverTheColumnsOfTheGreatestLumStepDownAColumn']
    print(f"{r['name']} {r['box']}: {r['px']} px; differing over 0: {r['pxDifferingOver0']}, over 8: {r['pxDifferingOver8']}, over 24: {r['pxDifferingOver24']} (greatest {r['greatestDifference']:.0f}); edge px {r['edgePxOfTheStillAsDrawn']}; of the over-8 px at or beside an edge px {r['ofThePxDifferingOver8AtOrBesideAnEdgePx']}, away {r['ofThePxDifferingOver8AwayFromEveryEdgePx']}; median greatest step down a column: as drawn {m['asDrawn']}, twice halved {m['twiceHalved']}")
