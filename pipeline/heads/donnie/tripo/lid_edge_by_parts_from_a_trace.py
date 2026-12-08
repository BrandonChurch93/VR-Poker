#!/usr/bin/env python3
"""lid_edge_by_parts_from_a_trace.py: a READER (B3007 (2)). From trace_box.py's json of a box over the lower lid's edge under the dark
part of the ball, it says, per px above and below the edge, what each part gives there. THE EDGE in a column is the reader ka7's: the
lowest px whose Lum (0.299 r + 0.587 g + 0.114 b) is --lum (120) or more with a px under --lum right above it. For px -2 .. +3 from
it (0 is the first px at or over --lum), the mean over the columns of: the still's Lum; the Lum of the head's own colour picture at
that px (the trace's coloursOfTheHeadsOwnPictureThere; head px only); the still's Lum over the picture's Lum (what paint, light and
tone make of the picture there); how many degrees the drawn normal leans up; how far it faces the camera (1 = straight at it); and
which draw the px is of. It lays no bar and says nothing of how the lid looks.

    python3 lid_edge_by_parts_from_a_trace.py --trace tr.json --columns x0,x1 [--lum 120] [--out r.json]"""
import argparse, collections, json
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--columns', required=True); ap.add_argument('--lum', type=float, default=120.0); ap.add_argument('--out'); a = ap.parse_args()
t = json.load(open(a.trace)); g = {tuple(p['at']): p for p in t['px']}; lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; x0, x1 = [int(v) for v in a.columns.split(',')]
ys = sorted({y for (_, y) in g}); agg = collections.defaultdict(list); pair = collections.Counter(); cols = 0
for x in range(x0, x1 + 1):
    col = [g[(x, y)] for y in ys if (x, y) in g]; e = None
    for i in range(1, len(col)):
        if lum(col[i - 1]['colour']) < a.lum <= lum(col[i]['colour']): e = i
    if e is None: continue
    cols += 1; pair[col[e - 1]['drawnByThatRule']['draw'] + ' above, ' + col[e]['drawnByThatRule']['draw'] + ' at the edge'] += 1
    for k in range(-2, 4):
        if 0 <= e + k < len(col):
            d = col[e + k]['drawnByThatRule']; pc = d.get('coloursOfTheHeadsOwnPictureThere'); pl = lum(pc) if d['draw'] == 'head' and isinstance(pc, list) and len(pc) >= 3 and not isinstance(pc[0], list) else None
            agg[k].append((lum(col[e + k]['colour']), pl, d.get('leansUpDeg'), d.get('facesTheCamera'), d['draw']))
mean = lambda v: None if not [x for x in v if x is not None] else round(float(np.mean([x for x in v if x is not None])), 2)
rows = {}
for k in sorted(agg):
    z = agg[k]; s, p = mean([q[0] for q in z if q[1] is not None]), mean([q[1] for q in z])
    rows['%+d' % k] = dict(stillsLum=mean([q[0] for q in z]), picturesLumOnHeadPx=p, stillsLumOverThePicturesOnHeadPx=None if not p else round(s / p, 3), normalLeansUpDeg=mean([q[2] for q in z]), facesTheCamera=mean([q[3] for q in z]), pxByDraw=dict(collections.Counter(q[4] for q in z)))
rep = dict(tool='pipeline/heads/donnie/tripo/lid_edge_by_parts_from_a_trace.py', trace=dict(still=t['still'], head=t['head'], camera=t['camera']), columns=[x0, x1], columnsWithAnEdge=cols, lumUnder=a.lum, drawsAcrossTheEdge=dict(pair), pxFromTheEdge=rows)
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
print(json.dumps(dict(columnsWithAnEdge=cols, drawsAcrossTheEdge=dict(pair)))); 
for k, r in rows.items(): print(k, r['stillsLum'], r['picturesLumOnHeadPx'], r['stillsLumOverThePicturesOnHeadPx'], r['normalLeansUpDeg'], r['facesTheCamera'], r['pxByDraw'])
