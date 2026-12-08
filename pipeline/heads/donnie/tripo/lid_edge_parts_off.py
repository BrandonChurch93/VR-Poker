#!/usr/bin/env python3
"""lid_edge_parts_off.py: a DIAGNOSTIC on COPIES of film (B3007 (2): the hard edge at the lower lid at his laugh, by parts, one part off
at a time). It writes, under /tmp only, copies of the film head with ONE part of the head's draw changed round both eyes (the head's
points within --within mm of a ball's middle at rest, the middles of donnie-head.film.json's fit.lids.theRimOnHisLidLine):

    --part normals : those points' normals are made again from the triangles' own faces at rest (area-weighted, points that share a
                     place counted as one), so nothing of the file's own normals is left across the lid's edge;
    --part picture : those points' TEXCOORD_0 all take the place of ONE of them (the one nearest --texel-at mm under the ball's
                     middle), so the colour picture gives one colour to the whole region and has no edge of its own there;
    --part paint   : those points' COLOR_0 are all set to 1,1,1,1.

    python3 lid_edge_parts_off.py --glb film.glb --json donnie-head.film.json --part normals --out /tmp/x/n.film.glb [--within 34]

No point, row or shape is moved. The copies are for reading one still each and are named to no one. What it cannot say: what a px
shows (lid_level_runs.py reads the still)."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--part', required=True, choices=['normals', 'picture', 'paint'])
ap.add_argument('--within', type=float, default=34.0); ap.add_argument('--texel-at', type=float, default=30.0); ap.add_argument('--out', required=True); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('copies go under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
lids = json.load(open(a.json))['fit']['lids']['theRimOnHisLidLine']; J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P']).astype(np.float64); T = np.asarray(m['T']).reshape(-1, 3); m2 = dict(m); said = {}
for eye, e in lids.items():
    c = np.array(e['ballsMiddleMm']) / 1000; near = np.nonzero(np.linalg.norm(P - c, axis=1) < a.within / 1000)[0]
    if a.part == 'normals':
        place = {}; rep = np.array([place.setdefault(tuple(np.round(p, 6)), i) for i, p in enumerate(P)]); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); acc = np.zeros_like(P)
        for k in range(3): np.add.at(acc, rep[T[:, k]], fn)
        n = acc[rep]; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); N = np.asarray(m2['N']).copy(); old = N[near].astype(np.float64); N[near] = n[near].astype(N.dtype); m2['N'] = N
        said[eye] = dict(points=int(len(near)), meanTurnDeg=round(float(np.degrees(np.arccos(np.clip((old * n[near]).sum(1), -1, 1))).mean()), 2))
    elif a.part == 'picture':
        UV = np.asarray(m2['UV']).copy(); one = near[np.argmin(np.linalg.norm(P[near] - (c + np.array([0, -a.texel_at / 1000, 0])), axis=1))]; UV[near] = UV[one]; m2['UV'] = UV; said[eye] = dict(points=int(len(near)), allTakeTheTexelOfPoint=int(one))
    else:
        C = np.asarray(m2['C']).copy(); said[eye] = dict(points=int(len(near)), meanPaintBefore=[round(float(x), 3) for x in np.asarray(C[near], dtype=np.float64).mean(0)]); C[near] = np.array([1, 1, 1, 1], dtype=np.float64).astype(C.dtype) if C.dtype.kind == 'f' else np.iinfo(C.dtype).max; m2['C'] = C
J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
print(json.dumps(dict(tool='pipeline/heads/donnie/tripo/lid_edge_parts_off.py', read=sha(a.glb), part=a.part, withinMm=a.within, eyes=said, wrote=dict(file=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out)))))
