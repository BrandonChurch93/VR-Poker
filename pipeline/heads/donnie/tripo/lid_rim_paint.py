#!/usr/bin/env python3
"""lid_rim_paint.py: a TRIAL on a COPY of film under /tmp (B3007 (2): the lower lid's edge at his laugh reads as one step of 143 Lum
over one px where the copy of F3 reads 34 and 62; with the normals, the colour picture, the paint or the lid's shape off the step
stays, and the colour picture's Lum is level over the four px under the edge: no part carries a half tone there).
The lower lids' rim points (points of skin rows that also carry a row of the head's own lining, within --within mm of a ball's middle,
at least --under mm under it at rest) have their COLOR_0 (r, g, b) multiplied by --times; the skin points one edge away from them by
--next. Points that share a place take the same. No point, row, shape, normal or picture is changed.
IT CHANGES THE SKIN'S PAINT AT REST (B970): a trial for readers only, named to no one, not to be landed without the lead's word.

    python3 lid_rim_paint.py --glb film.glb --json donnie-head.film.json --times 0.6 --next 0.85 --out /tmp/x/p.film.glb [--report r.json]"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--times', type=float, required=True); ap.add_argument('--next', type=float, default=1.0)
ap.add_argument('--within', type=float, default=30.0); ap.add_argument('--under', type=float, default=3.5); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('copies go under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
j = json.load(open(a.json))['fit']; own = j['linings']['trianglesThatOwnTexels']; lids = j['lids']['theRimOnHisLidLine']
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P']).astype(np.float64); T = np.asarray(m['T']).reshape(-1, 3); C = np.asarray(m['C']).copy()
place = {}; rep = np.array([place.setdefault(tuple(np.round(p, 6)), i) for i, p in enumerate(P)]); skin = set(rep[np.unique(T[:own])].tolist()); lin = set(rep[np.unique(T[own:])].tolist()); both = skin & lin; said = {}
nb = {}
for t in rep[T[:own]]:
    for x in range(3):
        for y in range(3):
            if t[x] != t[y]: nb.setdefault(int(t[x]), set()).add(int(t[y]))
f = np.ones(len(P))
for eye, e in lids.items():
    c = np.array(e['ballsMiddleMm']) / 1000; rim = sorted(v for v in both if np.linalg.norm(P[v] - c) < a.within / 1000 and P[v][1] < c[1] - a.under / 1000)
    ring = sorted({q for v in rim for q in nb.get(v, ())} - set(rim) - lin)
    for v in ring: f[rep == v] = a.next
    for v in rim: f[rep == v] = a.times
    said[eye] = dict(rimPoints=len(rim), pointsOneEdgeAway=len(ring), rimsYFromToMm=[round(float(P[rim, 1].min()) * 1000, 1), round(float(P[rim, 1].max()) * 1000, 1)], rimsXFromToMm=[round(float(P[rim, 0].min()) * 1000, 1), round(float(P[rim, 0].max()) * 1000, 1)])
C2 = C.astype(np.float64); C2[:, :3] *= f[:, None]; m2 = dict(m); m2['C'] = (np.round(C2) if C.dtype.kind in 'ui' else C2).astype(C.dtype)
J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
rep_ = dict(tool='pipeline/heads/donnie/tripo/lid_rim_paint.py', read=dict(sha256=sha(a.glb)), times=a.times, next=a.next, eyes=said, pointsWhosePaintChanged=int((f != 1).sum()), changesTheSkinsPaintAtRest=True, wrote=dict(file=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep_, open(a.report, 'w'), indent=1)
print(json.dumps(rep_))
