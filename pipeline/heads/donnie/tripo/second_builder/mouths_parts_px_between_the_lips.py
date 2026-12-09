#!/usr/bin/env python3
"""mouths_parts_px_between_the_lips.py: a print, read-only: in a trace of a still over the mouth, the px that a part of the MOUTH
draws (not the head's skin): how many, of which part, in which columns and rows, how tall, how light against the skin px next
above and under. Written for the list's line "the shut line's flecks" (both readers of sheet m343), after this builder found
that the box of the print 483fc3d02 (712,512 to 894,532) ends above the middle of the shut line at the closed smile. It changes
nothing and judges nothing.

    python3 -B second_builder/mouths_parts_px_between_the_lips.py --still S.png --trace T.json [--box x0,y0,x1,y1] [--split-x 845]
        [--says "..."] --out OUT.json

T.json is trace_box.py's of S.png (the sha256 is checked). A px's KIND: the name of the draw that draws it; for the draw "head"
the greatest _PART of the triangle's three points (0 the head's skin, 1 teeth_upper, 2 teeth_lower, 3 tongue, 4 gums,
5 mouth_interior, 6 hair). A MOUTH px: its kind is a draw whose name begins teeth, tongue, gums or mouth, or the head's part 1
to 5. --box (x1, y1 outside) narrows the px read; without it the whole trace is read. Lum = 0.299 R + 0.587 G + 0.114 B of the
still's 8-bit px. Given: mouth px by kind; the columns that hold one; the runs of neighbour columns (first and last column, top
and foot row, px); the tallest column; the px left of --split-x and at or right of it; the median Lum of the mouth px; for each
column's top mouth px the Lum less that of the px next above when that is the head's skin (the median of these), and the same
for the foot px and the px next under. numpy, PIL."""
import argparse, collections, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--box', default=''); ap.add_argument('--split-x', type=int, default=845)
ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still), 'the trace is not of this still'; im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); L = 0.299 * im[..., 0] + 0.587 * im[..., 1] + 0.114 * im[..., 2]
NAMES = {0: "the head's skin", 1: 'teeth_upper', 2: 'teeth_lower', 3: 'tongue', 4: 'gums', 5: 'mouth_interior', 6: 'hair'}
def kind(p):
    d = p.get('drawnByThatRule')
    if not d: return 'no triangle'
    return d['draw'] if d['draw'] != 'head' else "the head's part %d (%s)" % (max(d['parts']), NAMES.get(max(d['parts']), '?')) if max(d['parts']) else "the head's skin"
mouth = lambda k: k.startswith(('teeth', 'tongue', 'gums', 'mouth')) or (k.startswith("the head's part") and k.split()[3] in '12345')
box = [int(v) for v in a.box.split(',')] if a.box else None; K = {}
for p in T['px']:
    x, y = p['at']
    if box and not (box[0] <= x < box[2] and box[1] <= y < box[3]): continue
    K[(x, y)] = kind(p)
M = {q: k for q, k in K.items() if mouth(k)}; cols = collections.defaultdict(list)
for (x, y) in M: cols[x].append(y)
runs = []; xs = sorted(cols)
for x in xs:
    if runs and x == runs[-1][1] + 1: runs[-1][1] = x
    else: runs.append([x, x])
runs = [dict(columnsFromTo=[r0, r1], rowsFromTo=[min(min(cols[x]) for x in range(r0, r1 + 1)), max(max(cols[x]) for x in range(r0, r1 + 1))], px=sum(len(cols[x]) for x in range(r0, r1 + 1)),
             tallestColumnPx=max(len(cols[x]) for x in range(r0, r1 + 1))) for r0, r1 in runs]
up, dn = [], []
for x, ys in cols.items():
    t, f = min(ys), max(ys)
    if K.get((x, t - 1)) == "the head's skin": up.append(L[t, x] - L[t - 1, x])
    if K.get((x, f + 1)) == "the head's skin": dn.append(L[f, x] - L[f + 1, x])
med = lambda v: round(float(np.median(v)), 1) if len(v) else None
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip(); xy = sorted(K)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/mouths_parts_px_between_the_lips.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__, still=dict(file=os.path.basename(a.still), sha256=sha(a.still)),
           trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace), head=T.get('head'), shapesLaid=T.get('shapesLaid'), camera=T.get('camera')), boxAsked=box, pxRead=len(K),
           pxReadFromTo=dict(x=[min(q[0] for q in xy), max(q[0] for q in xy)], y=[min(q[1] for q in xy), max(q[1] for q in xy)]) if xy else None, pxByKind=dict(collections.Counter(K.values())),
           mouthPx=len(M), mouthPxByKind=dict(collections.Counter(M.values())), columnsWithAMouthPx=len(cols), tallestColumnPx=max((len(v) for v in cols.values()), default=0), splitX=a.split_x,
           mouthPxLeftOfTheSplit=sum(1 for q in M if q[0] < a.split_x), mouthPxAtOrRightOfTheSplit=sum(1 for q in M if q[0] >= a.split_x), medianLumOfTheMouthPx=med([L[y, x] for x, y in M]),
           medianLumOfTheTopPxLessTheSkinPxAbove=med(up), columnsReadForThat=len(up), medianLumOfTheFootPxLessTheSkinPxUnder=med(dn), columnsReadForThis=len(dn), runsOfColumns=runs,
           px=[dict(at=[x, y], kind=M[(x, y)], lum=round(float(L[y, x]), 1)) for x, y in sorted(M)], checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print(json.dumps({k: out[k] for k in ('mouthPx', 'mouthPxByKind', 'columnsWithAMouthPx', 'tallestColumnPx', 'mouthPxLeftOfTheSplit', 'mouthPxAtOrRightOfTheSplit', 'medianLumOfTheMouthPx', 'medianLumOfTheTopPxLessTheSkinPxAbove', 'medianLumOfTheFootPxLessTheSkinPxUnder')}), [(r['columnsFromTo'], r['rowsFromTo'], r['px']) for r in runs])
