#!/usr/bin/env python3
"""drawers_differ.py: where two stills of one frame, one camera and one head file differ when they were drawn by two drawers (numpy, PIL, scipy).

    python3 drawers_differ.py --a A.png --b B.png [--box x0,y0,x1,y1] [--differ 40] [--report r.json]

A and B are stills of seat_pair.mjs or ring_still.mjs with their records beside them (STILL.png.record.json: head sha256, camera, checkout,
drawerAsked). The two must be of one head file, one camera and one checkout; that is checked. A px differs when any channel differs by more
than --differ. It writes how many px of the box differ, and each joined part of them (8 neighbours): its px, its box, the mean colour in A
and in B, and which still is the darker there. It judges nothing: it does not say which drawer is right.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ni
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--box', default=''); ap.add_argument('--differ', type=int, default=40); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def read(p):
    rec = json.load(open(p + '.record.json')) if os.path.exists(p + '.record.json') else {}
    return np.asarray(Image.open(p).convert('RGB')).astype(int), rec
A, ra = read(a.a); B, rb = read(a.b); assert A.shape == B.shape, 'the two stills are not of one size'
for k in ('camera',):
    assert ra.get(k) == rb.get(k), 'the two stills are not of one %s' % k
ha = (ra.get('head') or {}).get('sha256'); hb = (rb.get('head') or {}).get('sha256'); assert ha == hb, 'the two stills are not of one head file'
ca = (ra.get('checkout') or {}).get('commit'); cb = (rb.get('checkout') or {}).get('commit'); assert ca == cb, 'the two stills are not of one checkout'
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')] if a.box else (0, 0, A.shape[1], A.shape[0])
d = np.abs(A - B).max(2)[y0:y1, x0:x1] > a.differ; lab, k = ni.label(d, structure=np.ones((3, 3))); parts = []
for i in range(1, k + 1):
    ys, xs = np.nonzero(lab == i); ma = A[y0:y1, x0:x1][lab == i].mean(0); mb = B[y0:y1, x0:x1][lab == i].mean(0)
    parts.append(dict(px=int(len(xs)), box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0], meanInA=[round(float(v), 1) for v in ma], meanInB=[round(float(v), 1) for v in mb], darker='a' if ma.sum() < mb.sum() else 'b'))
parts.sort(key=lambda p: -p['px'])
rep = dict(tool='pipeline/heads/donnie/tripo/drawers_differ.py', a=dict(still=os.path.basename(a.a), sha256=sha(a.a), drawerAsked=ra.get('drawerAsked', 'swiftshader (written before the drawer was named in the record)')), b=dict(still=os.path.basename(a.b), sha256=sha(a.b), drawerAsked=rb.get('drawerAsked', 'swiftshader (written before the drawer was named in the record)')),
           headSha256=ha, checkout=ca, camera=ra.get('camera'), box=[x0, y0, x1, y1], differBy=a.differ, pxOfTheBox=int((x1 - x0) * (y1 - y0)), pxThatDiffer=int(d.sum()), parts=len(parts), partsLargestFirst=parts[:60])
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k != 'partsLargestFirst'})); [print(p) for p in parts[:25]]
