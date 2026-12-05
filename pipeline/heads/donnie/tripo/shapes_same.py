"""shapes_same.py: every shape of two head files compared at the points that remain (a point remains when the other file has a point of the head's draw within --near mm of it at rest).
    python3 shapes_same.py --a before.glb --b after.glb [--near 0.005] [--show jawOpen,mouthSmileLeft]
"""
import argparse, json, sys, os
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--a'); ap.add_argument('--b'); ap.add_argument('--near', type=float, default=0.005); ap.add_argument('--within', type=float, default=0.01); a = ap.parse_args()
mm = 1000.0; Ja, Ba = glbio.load(a.a); Jb, Bb = glbio.load(a.b); out = dict(a=a.a, b=a.b, nearMm=a.near, withinMm=a.within, meshes={})
for mesh in [m['name'] for m in Jb['meshes'] if m.get('extras', {}).get('targetNames') or any('targets' in p for p in m['primitives'])]:
    A = glbio.read_mesh(Ja, Ba, mesh); B = glbio.read_mesh(Jb, Bb, mesh); d, j = cKDTree(A['P'] * mm).query(B['P'] * mm); keep = d <= a.near
    rows = {}; over = []
    for i, n in enumerate(B['names']):
        if n not in A['names']: rows[n] = 'not in a'; continue
        sa = A['S'][list(A['names']).index(n)][j[keep]] * mm; sb = B['S'][i][keep] * mm; la = np.linalg.norm(sa, axis=1); lb = np.linalg.norm(sb, axis=1); df = np.linalg.norm(sa - sb, axis=1)
        allb = np.linalg.norm(B['S'][i] * mm, axis=1); alla = np.linalg.norm(A['S'][list(A['names']).index(n)] * mm, axis=1)
        rows[n] = dict(largestMoveAtThePointsThatRemainMm=[round(float(la.max()), 3), round(float(lb.max()), 3)], largestMoveOfAllMm=[round(float(alla.max()), 3), round(float(allb.max()), 3)], mostApartMm=round(float(df.max()), 3), pointsApartOverTheBar=int((df > a.within).sum()))
        if df.max() > a.within: over.append(n)
    out['meshes'][mesh] = dict(pointsA=int(len(A['P'])), pointsB=int(len(B['P'])), pointsThatRemain=int(keep.sum()), shapes=len(B['names']), shapesWithAPointApartOverTheBar=over, rows=rows)
print(json.dumps(out, indent=1))
