#!/usr/bin/env python3
"""dark_px_of_a_trace.py: which rows and vertices draw the px under a Lum in a box of a trace_box.py trace (a READER).

    python3 dark_px_of_a_trace.py --trace T.json --box x0,y0,x1,y1 [--lum 120] [--out R.json]

The box is inclusive. For the px under the Lum and for the others of the box it says: how many, by draw, the rows and vertices with
the most px, the median of how far the rows lean up (degrees) and face the camera, the mean Lum of the head's own picture there and
the mean Lum drawn. It changes nothing and judges nothing."""
import argparse, json, collections
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--box', required=True); ap.add_argument('--lum', type=float, default=120.0); ap.add_argument('--out'); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; d = json.load(open(a.trace)); lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
W = [p for p in d['px'] if x0 <= p['at'][0] <= x1 and y0 <= p['at'][1] <= y1 and p.get('drawnByThatRule')]
def say(P):
    if not P: return dict(px=0)
    rows = collections.Counter((p['drawnByThatRule']['draw'], p['drawnByThatRule']['triangleRow']) for p in P); vs = collections.Counter(v for p in P if p['drawnByThatRule']['draw'] == 'head' for v in p['drawnByThatRule']['points'])
    H = [p['drawnByThatRule'] for p in P if p['drawnByThatRule']['draw'] == 'head']; med = lambda k: round(float(np.median([r[k] for r in H])), 1) if H else None
    return dict(px=len(P), byDraw=dict(collections.Counter(p['drawnByThatRule']['draw'] for p in P)), rows=len(rows), rowsWithTheMostPx=[[k[0], k[1], n] for k, n in rows.most_common(12)], vertices=len(vs), verticesWithTheMostPx=vs.most_common(14),
                leansUpDegMedian=med('leansUpDeg'), facesTheCameraMedian=med('facesTheCamera'), meanLumOfTheHeadsOwnPictureThere=round(float(np.mean([lum(r['coloursOfTheHeadsOwnPictureThere']) for r in H])), 1) if H else None, meanLumDrawn=round(float(np.mean([lum(p['colour']) for p in P])), 1))
out = dict(tool='pipeline/heads/donnie/tripo/dark_px_of_a_trace.py', still=d.get('still'), head=d.get('head'), box=[x0, y0, x1, y1], lumUnder=a.lum, pxOfTheBoxTraced=len(W), under=say([p for p in W if lum(p['colour']) < a.lum]), others=say([p for p in W if lum(p['colour']) >= a.lum]))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(out))
