#!/usr/bin/env python3
"""stills_px_differing_where_and_joined.py: a PRINT, read-only (B4742): WHERE the px lie that differ between two stills of the
same size by more than --over, outside a box, how great each difference is, and whether they are joined. It changes nothing.

    python3 -B second_builder/stills_px_differing_where_and_joined.py --pair NAME=A.png,B.png,x0,y0,x1,y1 [--pair ..] [--over 8] [--greatest-bar 24] [--joined-bar 4] [--says ".."] --out r.json

THE BAR (B4742, the lead's, written here before the px are read): they pass if none differs by more than --greatest-bar (24)
and no --joined-bar (4) of them are joined.
A px's difference: the greatest of the differences of its red, green and blue (0 to 255). The box is x0,y0 to x1,y1, both
edges inside. PER PAIR: both stills' sha256; every differing px outside the box as [x, y, difference] (at most 400 listed);
the greatest difference; the groups of joined px, read twice: joined by a side alone, and joined by a side or a corner; the
size of the largest group either way and each group's box. A bar on joined px is read on the wider kind (side or corner).
numpy and PIL.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--pair', action='append', required=True); ap.add_argument('--over', type=int, default=8); ap.add_argument('--greatest-bar', type=int, default=24)
ap.add_argument('--joined-bar', type=int, default=4); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def groups(pts, corner):
    left = set(pts); out = []
    nb = [(1, 0), (-1, 0), (0, 1), (0, -1)] + ([(1, 1), (1, -1), (-1, 1), (-1, -1)] if corner else [])
    while left:
        s = [left.pop()]; g = []
        while s:
            p = s.pop(); g.append(p)
            for dx, dy in nb:
                q = (p[0] + dx, p[1] + dy)
                if q in left: left.remove(q); s.append(q)
        out.append(sorted(g))
    return sorted(out, key=lambda g: (-len(g), g[0]))
rows = []
for p in a.pair:
    name, rest = p.split('=', 1); A, Bp, x0, y0, x1, y1 = rest.split(','); x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    ia = np.asarray(Image.open(A).convert('RGB')).astype(int); ib = np.asarray(Image.open(Bp).convert('RGB')).astype(int); assert ia.shape == ib.shape, 'the stills differ in size'
    d = np.abs(ia - ib).max(2); inb = np.zeros(d.shape, bool); inb[y0:y1 + 1, x0:x1 + 1] = True; ys, xs = np.nonzero((d > a.over) & ~inb)
    pts = [(int(x), int(y)) for x, y in zip(xs, ys)]; gs, gc = groups(pts, False), groups(pts, True)
    box = lambda g: [min(q[0] for q in g), min(q[1] for q in g), max(q[0] for q in g), max(q[1] for q in g)]
    great = max([int(d[y, x]) for x, y in pts], default=0); big = len(gc[0]) if gc else 0
    rows.append(dict(pair=name, a=dict(file=os.path.basename(A), sha256=sha(A)), b=dict(file=os.path.basename(Bp), sha256=sha(Bp)), px=[int(d.shape[1]), int(d.shape[0])], box=[x0, y0, x1, y1], overThe=a.over,
                     pxDifferingOutsideTheBox=len(pts), thePx=[[x, y, int(d[y, x])] for x, y in sorted(pts)][:400], greatestDifference=great,
                     joinedByASide=dict(groups=len(gs), largest=len(gs[0]) if gs else 0, groupsOfTwoOrMore=[dict(px=len(g), box=box(g)) for g in gs if len(g) > 1]),
                     joinedByASideOrACorner=dict(groups=len(gc), largest=big, groupsOfTwoOrMore=[dict(px=len(g), box=box(g)) for g in gc if len(g) > 1]),
                     bar=dict(noneOver=a.greatest_bar, noGroupOf=a.joined_bar, greatestIsOverTheBar=great > a.greatest_bar, aGroupOfTheBarOrMore=big >= a.joined_bar)))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/stills_px_differing_where_and_joined.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, pairs=rows,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False)
for r in rows: print(r['pair'], 'px', r['pxDifferingOutsideTheBox'], 'greatest', r['greatestDifference'], 'largest joined by side', r['joinedByASide']['largest'], 'by side or corner', r['joinedByASideOrACorner']['largest'], 'groups', [(g['px'], g['box']) for g in r['joinedByASideOrACorner']['groupsOfTwoOrMore']][:6])
