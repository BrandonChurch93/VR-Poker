#!/usr/bin/env python3
"""rest_points_part.py: a trial head file with part of another trial's rest move taken back at named points (numpy).

    python3 rest_points_part.py --head TRIAL.glb --named NAMED.glb [--points "4695:0,4597:0.5"] [--as "7819=4696"] --out OUT.glb [--report r.json]

For each point i:part named, the rest place of the draw `head` becomes NAMED's place + part x (TRIAL's place - NAMED's place); part 0 is
the named file's place, part 1 the trial's. Nothing else of TRIAL is touched: no other point, no shape, no normal, no picture, no other
draw; the bytes are written in place. It stops if the two files' `head` draws do not have the same count of points, or if a point named
does not differ between them. --as a=b, after the parts: point a takes point b's place in OUT to the last bit (two points of one seam
that TRIAL moved by different lengths are set on one place again); it stops if a and b do not share a place in NAMED. The report says each point's place in both files and in OUT (mm) and OUT's sha256.
A builder of trials only: what OUT does to a picture is read by the readers, not here.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser()
for k in ('head', 'named', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--points', default=''); ap.add_argument('--as', dest='same', default=''); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbio.load(a.head); mi, pr = glbio.mesh(J, B, 'head'); P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(np.float64)
Jn, Bn = glbio.load(a.named); mn, prn = glbio.mesh(Jn, Bn, 'head'); N = glbio.acc(Jn, Bn, prn['attributes']['POSITION']).astype(np.float64)
if P.shape != N.shape: raise SystemExit('the two head draws do not have the same count of points')
mm = 1000.0 if np.abs(N).max() < 5 else 1.0; rows = []; Q = P.copy()
for part in [v for v in a.points.split(',') if v]:
    i, f = part.split(':'); i = int(i); f = float(f)
    if np.abs(P[i] - N[i]).max() < 1e-9: raise SystemExit('point %d does not differ between the two files' % i)
    Q[i] = N[i] + f * (P[i] - N[i]); rows.append(dict(point=i, part=f, namedMm=np.round(N[i] * mm, 3).tolist(), trialMm=np.round(P[i] * mm, 3).tolist(), outMm=np.round(Q[i] * mm, 3).tolist()))
for pair in [v for v in a.same.split(',') if v]:
    i, j = [int(v) for v in pair.split('=')]
    if np.abs(N[i] - N[j]).max() > 1e-9: raise SystemExit('points %d and %d do not share a place in the named file' % (i, j))
    was = Q[i].copy(); Q[i] = Q[j]; rows.append(dict(point=i, takesThePlaceOf=j, namedMm=np.round(N[i] * mm, 3).tolist(), trialMm=np.round(P[i] * mm, 3).tolist(), beforeMm=np.round(was * mm, 3).tolist(), outMm=np.round(Q[i] * mm, 3).tolist()))
glbio.put(J, B, pr['attributes']['POSITION'], Q); glbio.save(a.out, J, B)
rep = dict(tool='pipeline/heads/donnie/tripo/rest_points_part.py', head=os.path.basename(a.head), headSha256=sha(a.head), named=os.path.basename(a.named), namedSha256=sha(a.named),
           out=os.path.basename(a.out), outSha256=sha(a.out), bytes=os.path.getsize(a.out), points=rows, pointsThatDifferFromNamedInOut=int((np.abs(glbio.acc(*glbio.load(a.out)[:2], glbio.mesh(*glbio.load(a.out)[:2], 'head')[1]['attributes']['POSITION']).astype(np.float64) - N).max(1) > 1e-9).sum()))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep)[:900])
