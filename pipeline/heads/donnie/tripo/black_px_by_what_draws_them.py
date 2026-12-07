#!/usr/bin/env python3
"""black_px_by_what_draws_them.py: a READER (B2851 (7)). The px of a still that stand at 0,0,0, counted by what trace_box.py's trace
says is drawn there: the draw, for the head's draw whether the row owns texels (skin) or not (the head's own lining), for another draw
its part (_PART) where it has one, and which way the row faces. With --paint, a still of mouth_draws_trial.py's paint copy (the mouth's
node drawn magenta) from the same camera: each count is split by whether the px is magenta there.

    python3 black_px_by_what_draws_them.py --still S.png --trace T.json --json HEAD.json [--paint P.png] --out r.json

The box is the trace's own. It judges nothing. What it cannot say: why a row is drawn black (its paint, its light or its shadow)."""
import argparse, json, os, hashlib, collections
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--json', required=True); ap.add_argument('--paint'); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still), 'the trace is of another still'
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; im = np.asarray(Image.open(a.still).convert('RGB')).astype(int); pa = np.asarray(Image.open(a.paint).convert('RGB')).astype(int) if a.paint else None
mag = lambda c: c[0] > 200 and c[2] > 200 and c[1] < 90
C = collections.Counter(); M = collections.Counter(); box = [10 ** 9, 10 ** 9, -1, -1]; n = 0; rowsOf = collections.defaultdict(collections.Counter)
for p in T['px']:
    x, y = p['at']; box = [min(box[0], x), min(box[1], y), max(box[2], x), max(box[3], y)]
    if im[y, x].any(): continue
    n += 1; r = p.get('drawnByThatRule') or {}
    if not r: k = 'no triangle'
    elif r['draw'] == 'head': k = ("the head's draw, a row that owns texels (skin)" if r['triangleRow'] < own else "the head's draw, a row that owns no texels (the head's own lining)") + ', seen from its ' + r['faces']
    else: k = 'the draw %s%s, seen from its %s' % (r['draw'], '' if r.get('parts') is None else ', part %s' % r['parts'], r['faces'])
    C[k] += 1; rowsOf[k][r.get('triangleRow')] += 1
    if pa is not None and mag(pa[y, x]): M[k] += 1
out = dict(tool='pipeline/heads/donnie/tripo/black_px_by_what_draws_them.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace)),
           head=T['head'], shapesLaid=T.get('shapesLaid'), camera=T.get('camera'), box=box, pxTraced=len(T['px']), pxAt000=n,
           byWhatIsDrawnThere={k: dict(px=v, **(dict(magentaInThePaintCopy=M[k], notMagenta=v - M[k]) if pa is not None else {}), rowsWithTheMostPx={str(r): c for r, c in rowsOf[k].most_common(6)}) for k, v in C.most_common()})
if pa is not None: out['paint'] = dict(file=os.path.basename(a.paint), sha256=sha(a.paint)); out['pxAt000MagentaInThePaintCopy'] = sum(M.values()); out['pxAt000NotMagenta'] = n - sum(M.values())
json.dump(out, open(a.out, 'w'), indent=1); print(json.dumps({k: v for k, v in out.items() if k not in ('shapesLaid', 'camera')})[:2600])
