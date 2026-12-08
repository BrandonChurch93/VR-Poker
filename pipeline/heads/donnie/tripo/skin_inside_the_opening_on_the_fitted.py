#!/usr/bin/env python3
"""skin_inside_the_opening_on_the_fitted.py: a READER (B3407 (2)): box_px_what.py's count THE SKIN DRAWN INSIDE THE OPENING (B2686 (3),
the lead's row B2488 (3)) read on a head file that carries a FITTED mouth (the join's public/assets/men/donnie-head.rough.glb), where
box_px_what.py's own kinds (made for this folder's file: rows that own texels, the head's own lining, the pairs) do not hold.
It changes nothing and judges nothing.

    python3 -B skin_inside_the_opening_on_the_fitted.py --still S.png --trace T.json --glb FITTED.glb --box x0,y0,x1,y1 [--run 10] [--piece 3] [--out r.json]

T is trace_box.py's trace of S with FITTED (checked by sha256) over the whole box. WHAT A PX IS, by the triangle the page draws there
(the nearest triangle that faces the camera in the one-sided draw head, the nearest of either side in another draw):
  'no triangle'     nothing of the head file
  "the mouth's piece"  a triangle of the draw head with a vertex of _PART 1 to 5 (the fitted piece: teeth, tongue, gums, inside), or
                    any other draw of the file (teeth_upper, teeth_lower, mouth)
  'the skin'        a triangle of the draw head whose vertices all carry _PART 0 or 6 (the head as it was handed to the fit)
THE OPENING: the px that are not the skin and not 'no triangle', joined by a side or a corner; the largest such piece.
THE SKIN DRAWN INSIDE THE OPENING, box_px_what.py's rule word for word: a run of px of the skin, at most --run (10) px long, between
two px of the opening on a line, a column or a diagonal; the runs' px joined into groups by a side or a corner; groups of at least
--piece (3) px are counted. Said: the px, the groups' boxes, the skin's triangles with the most px, the px by runs of 6, 10, 14."""
import argparse, collections, hashlib, json, os
import numpy as np
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--box', required=True); ap.add_argument('--run', type=int, default=10); ap.add_argument('--piece', type=int, default=3); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still) and T['head']['sha256'] == sha(a.glb), 'the trace is of another still or head file'
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; H, Wd = y1 - y0, x1 - x0; kind = np.zeros((H, Wd), int); row = np.full((H, Wd), -1); col = np.zeros((H, Wd, 3)); seen = 0   # 0 no triangle, 1 skin, 2 piece
for p in T['px']:
    x, y = p['at']
    if not (x0 <= x < x1 and y0 <= y < y1): continue
    seen += 1; n = p.get('drawnByThatRule'); col[y - y0, x - x0] = p['colour']
    if not n: continue
    if n['draw'] == 'head' and all(q in (0, 6) for q in n['parts']): kind[y - y0, x - x0] = 1; row[y - y0, x - x0] = n['triangleRow']
    else: kind[y - y0, x - x0] = 2
assert seen == H * Wd, 'the trace does not hold every px of the box'
lab, n = ndimage.label(kind == 2, structure=np.ones((3, 3), int)); sizes = ndimage.sum(kind == 2, lab, range(1, n + 1)); oid = int(np.argmax(sizes)) + 1; op = lab == oid; sk = kind == 1
def runs_inside(W):
    hit = np.zeros_like(op)
    for dx, dy in ((1, 0), (0, 1), (1, 1), (1, -1)):
        for y, x in zip(*np.nonzero(op)):
            cells = []
            for k in range(1, W + 2):
                xx, yy = x + dx * k, y + dy * k
                if not (0 <= xx < Wd and 0 <= yy < H): cells = None; break
                if op[yy, xx]: break
                if not sk[yy, xx] or k > W: cells = None; break
                cells.append((yy, xx))
            for c in cells or []: hit[c] = True
    lb, m = ndimage.label(hit, structure=np.ones((3, 3), int)); groups = []; small = 0
    for i in range(1, m + 1):
        ys, xs = np.nonzero(lb == i)
        if len(ys) < a.piece: small += len(ys); continue
        groups.append(list(zip(ys.tolist(), xs.tolist())))
    return sorted(groups, key=lambda v: -len(v)), small
gr, small = runs_inside(a.run); v = [c for g in gr for c in g]; ys, xs = np.nonzero(op)
rep = dict(tool='pipeline/heads/donnie/tripo/skin_inside_the_opening_on_the_fitted.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), box=[x0, y0, x1, y1],
           pxByKind={'no triangle': int((kind == 0).sum()), 'the skin': int(sk.sum()), "the mouth's piece": int((kind == 2).sum())}, theOpening=dict(box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0 + 1, int(ys.max()) + y0 + 1], px=int(op.sum()), otherPiecesPx=int((kind == 2).sum() - op.sum())),
           skinDrawnInsideTheOpening=dict(runsOfAtMostPx=a.run, groupsOfAtLeastPx=a.piece, px=len(v), pxInSmallerGroupsNotCounted=small,
               groups=[dict(px=len(g), box=[min(c[1] for c in g) + x0, min(c[0] for c in g) + y0, max(c[1] for c in g) + x0 + 1, max(c[0] for c in g) + y0 + 1]) for g in gr],
               meanColour=[round(float(c), 1) for c in np.array([col[c] for c in v]).mean(0)] if v else None, trianglesWithTheMostPx=dict(collections.Counter(str(int(row[c])) for c in v).most_common(8)),
               pxByRunsOfAtMostPx={str(W): sum(len(g) for g in runs_inside(W)[0]) for W in (6, 10, 14)}))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k not in ('tool',)}))
