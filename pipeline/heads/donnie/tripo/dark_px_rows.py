#!/usr/bin/env python3
"""dark_px_rows.py: a READER (B2488 (2)). Joins dark_px_in_box.py's count to held_px_trace.py's rows: every px of a box that is dark on
one of two stills of one camera and not on the other gets the row the page draws there on each still (numpy, PIL). It changes nothing
and judges nothing.

    python3 dark_px_rows.py --a A.png --trace-a TA.json --b B.png --trace-b TB.json --box x0,y0,x1,y1 [--dark 300]
                            [--cover-a CA.json --cover-b CB.json --mix laughPeak] [--out r.json]

A px is dark when R + G + B is under --dark (of 765), dark_px_in_box.py's rule. TA and TB are held_px_trace.py's traces of A and B (each
of its own still and head file: the sha256 is checked) and must hold every px of the box. CA and CB are doubled_rows_cover.py's readings
with --page-trace of the same traces: from them a px is marked when the row drawn there is of a doubled pair (ofAPair) or lies under the
skin at rest and is drawn over it (underTheSkinAtRest).

SAID for each px that turned dark (dark on B, not on A) and each that turned not dark (dark on A, not on B), on each still:
  colour, draw, row, faces (front or back), facesTheCamera, leansUpDeg, the head's own paint there, the drawn lum over the paint's,
  what: 'the hollow' (no triangle of the head's skin is drawn there, or its back is: the mouth's dark or the ground behind),
        'a pair's row', 'a row that lies under the skin at rest', or 'the skin' (a front row of the head's skin that owns texels).
and the counts of each 'what' and of each row. lum is 0.2126 R + 0.7152 G + 0.0722 B. The page's tone curve is not undone.
"""
import argparse, collections, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--trace-a', required=True); ap.add_argument('--trace-b', required=True)
ap.add_argument('--box', required=True); ap.add_argument('--dark', type=int, default=300); ap.add_argument('--cover-a', default=''); ap.add_argument('--cover-b', default=''); ap.add_argument('--mix', default='laughPeak'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722]); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
def side(still, trace, cover):
    im = np.asarray(Image.open(still).convert('RGB')).astype(int); T = json.load(open(trace)); assert T['still']['sha256'] == sha(still), trace + ' is not of ' + still
    px = {tuple(p['at']): p for p in T['px']}; pair = set(); under = set()
    if cover:
        C = json.load(open(cover)); assert C['headSha256'] == T['head']['sha256'], cover + ' is not of the trace\'s head file'; P = C['mixes'][a.mix]['onThePage']; assert P['still']['sha256'] == sha(still), cover + ' is not of ' + still
        pair = {tuple(q['at']) for q in P['they']}; under = {tuple(q['at']) for q in P['thosePx']}
    return dict(im=im, px=px, pair=pair, under=under, head=T['head'], still=dict(file=os.path.basename(still), sha256=sha(still)), camera=T['camera'], covered=bool(cover))
def says(S, xy):
    p = S['px'][xy]; t = p.get('drawnByThatRule'); c = [int(v) for v in S['im'][xy[1], xy[0]]]; o = dict(colour=c, lum=round(float(np.array(c) @ LUM), 1))
    if not t or t['draw'] != 'head' or t['faces'] != 'front': o.update(what='the hollow', draw=t['draw'] if t else None, row=t['triangleRow'] if t else None, faces=t['faces'] if t else None); return o
    pc = t.get('coloursOfTheHeadsOwnPictureThere'); o.update(draw=t['draw'], row=t['triangleRow'], faces=t['faces'], facesTheCamera=t.get('facesTheCamera'), leansUpDeg=t.get('leansUpDeg'), theHeadsOwnPaintThere=pc)
    if pc: o['drawnLumOverThePaints'] = round(o['lum'] / max(1e-6, float(np.array(pc[:3], float) @ LUM)), 3)
    o['what'] = "a pair's row" if xy in S['pair'] else 'a row that lies under the skin at rest' if xy in S['under'] else 'the skin'
    return o
A = side(a.a, a.trace_a, a.cover_a); B = side(a.b, a.trace_b, a.cover_b); assert A['camera'] == B['camera'], 'the two stills are of two cameras'
box = [(x, y) for y in range(y0, y1) for x in range(x0, x1)]                                                        # x1 and y1 stand outside, as in dark_px_in_box.py; assert all(q in A['px'] and q in B['px'] for q in box), 'a trace does not hold every px of the box'
dk = lambda S, q: int(S['im'][q[1], q[0]].sum()) < a.dark
def tell(pxs):
    rows = [dict(at=list(q), onA=says(A, q), onB=says(B, q)) for q in pxs]; cnt = lambda k, s: dict(collections.Counter(str(r[s][k]) for r in rows).most_common())
    lo = [r['onB']['drawnLumOverThePaints'] for r in rows if 'drawnLumOverThePaints' in r['onB']]
    return dict(px=len(rows), whatOnA=cnt('what', 'onA'), whatOnB=cnt('what', 'onB'), rowsOnA=cnt('row', 'onA'), rowsOnB=cnt('row', 'onB'),
                onBDrawnLumOverThePaintsWhereTheSkinIsDrawn=dict(least=min(lo), most=max(lo), mean=round(float(np.mean(lo)), 3)) if lo else None, they=rows)
out = dict(tool='pipeline/heads/donnie/tripo/dark_px_rows.py', a=dict(still=A['still'], head=A['head']), b=dict(still=B['still'], head=B['head']), camera=A['camera'], box=[x0, y0, x1, y1], pxOfTheBox=len(box), darkUnder=a.dark,
           marksFromDoubledRowsCover=dict(a=A['covered'], b=B['covered'], mix=a.mix if A['covered'] or B['covered'] else None),
           darkPx=dict(a=sum(dk(A, q) for q in box), b=sum(dk(B, q) for q in box)),
           turnedDark=tell([q for q in box if dk(B, q) and not dk(A, q)]), turnedNotDark=tell([q for q in box if dk(A, q) and not dk(B, q)]))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: ({kk: vv for kk, vv in v.items() if kk != 'they'} if k.startswith('turned') else v) for k, v in out.items()}))
