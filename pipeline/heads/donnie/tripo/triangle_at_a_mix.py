#!/usr/bin/env python3
"""triangle_at_a_mix.py: a READER (B2419 (4)). For named triangle rows of a head file's draw `head`: each one's points, where they stand
at rest (mm, the head's frame), how far a mix of shapes carries each (mm), which other triangles use each point, and whether another
triangle stands on the same three places at rest with the other winding (a doubled row of turn_out.py). It changes nothing and judges nothing.

    python3 triangle_at_a_mix.py --glb HEAD.glb --rows 18674,1149 --mix '{"jawOpen":0.6,...}' [--out r.json]
"""
import argparse, hashlib, json, os, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--mix', default='{}'); ap.add_argument('--out'); a = ap.parse_args()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
m = glbio.read_mesh(*glbio.load(a.glb), 'head'); P = np.asarray(m['P']) * 1000.0; T = np.asarray(m['T']); S = np.asarray(m['S']) * 1000.0; names = m['names']; mix = json.loads(a.mix)
move = sum(w * S[names.index(k)] for k, w in mix.items()) if mix else np.zeros_like(P)
key = {}
for i, t in enumerate(T): key.setdefault(tuple(sorted(tuple(np.round(P[p], 3)) for p in t)), []).append(i)
out = dict(tool='pipeline/heads/donnie/tripo/triangle_at_a_mix.py', head=os.path.basename(a.glb), headSha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), pointsOfTheDraw=len(P), trianglesOfTheDraw=len(T), mix=mix, rows={})
for r in [int(v) for v in a.rows.split(',')]:
    t = T[r]; same = [i for i in key[tuple(sorted(tuple(np.round(P[p], 3)) for p in t))] if i != r]
    out['rows'][str(r)] = dict(points=[int(p) for p in t], restMm=[P[p].round(2).tolist() for p in t], movedByTheMixMm=[move[p].round(2).tolist() for p in t], atTheMixMm=[(P[p] + move[p]).round(2).tolist() for p in t],
        middleAtRestMm=P[t].mean(0).round(2).tolist(), middleMovedByTheMixMm=move[t].mean(0).round(2).tolist(),
        otherTrianglesThatUseEachPoint=[[int(i) for i in np.where((T == p).any(1))[0] if i != r] for p in t], otherTrianglesOnTheSameThreePlacesAtRest=same)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
for r, v in out['rows'].items(): print(r, 'points', v['points'], 'middle at rest', v['middleAtRestMm'], 'moved', v['middleMovedByTheMixMm'], 'same places:', v['otherTrianglesOnTheSameThreePlacesAtRest'], 'others on its points:', [len(x) for x in v['otherTrianglesThatUseEachPoint']])
