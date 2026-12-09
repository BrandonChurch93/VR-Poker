#!/usr/bin/env python3
"""eye_opening_px_by_the_draw.py: a READER. It holds no bar and judges nothing.

Which draw of the head file shows at each px that dark_over_the_opening.py (the reader of B3297 (4)) takes as an eye's
opening on a still: the reader's own mask of one box (its dark px and its white px, by its own rules, run as it stands)
laid over trace_box.py's trace of the same box of the same still (held_px_trace.py's rule for the triangle the page drew).

    python3 -B eye_opening_px_by_the_draw.py --still S.png --trace T.json --box x0,y0,x1,y1 [--says WORDS] --out J.json

T.json is trace_box.py's output for S.png and the same box. Counted: the opening's px by the draw (and by the head's
_PART where the draw is the head's), dark and white apart; the same for the tallest column; for every column the px of
the opening and how many of them a ball draws. A px the trace gives no triangle for is counted as "nothing traced".
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
for k in ('still', 'trace', 'box', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--says', default=''); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.dirname(H); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
tm = tempfile.mktemp(suffix='.png'); tj = tempfile.mktemp(suffix='.json')
r = subprocess.run([sys.executable, '-B', os.path.join(D, 'dark_over_the_opening.py'), '--picture', a.still, '--boxes', 'eye=' + a.box, '--mask', tm, '--out', tj], capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr[-800:])
reading = json.load(open(tj))['eyes']['eye']; M = np.asarray(Image.open(tm).convert('L')); os.remove(tm); os.remove(tj)
assert M.shape == (y1 - y0, x1 - x0), (M.shape, a.box)
T = json.load(open(a.trace)); assert sha(a.still) == T['still']['sha256'] if isinstance(T.get('still'), dict) and 'sha256' in T['still'] else True, 'the trace is of another still'
by = {}
for p in T['px']:
    x, y = p['at']; d = p.get('drawnByThatRule')
    if d is None: name = 'nothing traced'
    else:
        name = d['draw']
        if d.get('parts') is not None: name += ' ' + '/'.join(sorted(set(str(q) for q in d['parts']))) if isinstance(d['parts'], (list, tuple)) else ' ' + str(d['parts'])
    by[(x, y)] = name
def count(cells):
    o = {}
    for (x, y), kind in cells:
        n = by.get((x, y), 'not in the trace'); o.setdefault(n, dict(dark=0, white=0))[kind] += 1
    return dict(sorted(o.items(), key=lambda kv: -(kv[1]['dark'] + kv[1]['white'])))
cells = [((x0 + j, y0 + i), 'dark' if M[i, j] == 0 else 'white') for i in range(M.shape[0]) for j in range(M.shape[1]) if M[i, j] != 128]
isball = lambda n: n.startswith('eyeball')
cols = {}
for (x, y), kind in cells: cols.setdefault(x, []).append((y, kind, by.get((x, y), 'not in the trace')))
tall = max(cols, key=lambda x: (len(cols[x]), -x)) if cols else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/eye_opening_px_by_the_draw.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says,
    still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace), head=T.get('head'), pxTraced=len(T['px'])), box=[x0, y0, x1, y1],
    theReadersOwnReadingOfThisBox=reading, openingPx=len(cells), openingPxByTheDraw=count(cells),
    openingPxABallDraws=sum(1 for c in cells if isball(by.get(c[0], ''))), openingPxNoBallDraws=sum(1 for c in cells if not isball(by.get(c[0], ''))),
    tallestColumn=None if tall is None else dict(x=tall, px=len(cols[tall]), pxABallDraws=sum(1 for c in cols[tall] if isball(c[2])), byTheDraw=count([((tall, y), k) for y, k, n in cols[tall]]),
        fromTheTopDown=[[y, k, n] for y, k, n in sorted(cols[tall])]),
    columns=[dict(x=x, px=len(cols[x]), pxABallDraws=sum(1 for c in cols[x] if isball(c[2]))) for x in sorted(cols)],
    tallestColumnOfBallPxAlone=max((sum(1 for c in cols[x] if isball(c[2])) for x in cols), default=0))
json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(dict(still=out['still']['file'], openingPx=out['openingPx'], aBallDraws=out['openingPxABallDraws'], noBallDraws=out['openingPxNoBallDraws'], byTheDraw=out['openingPxByTheDraw'],
    tallestColumn=None if tall is None else dict(x=tall, px=out['tallestColumn']['px'], aBallDraws=out['tallestColumn']['pxABallDraws']), tallestColumnOfBallPxAlone=out['tallestColumnOfBallPxAlone'])))
