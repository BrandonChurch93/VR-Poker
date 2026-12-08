#!/usr/bin/env python3
"""rows_stretch_at_a_mix.py: a reader (B2957 (5)). For named rows (triangles) of the head's draw it says each row's three vertices,
its area in mm2 at rest and at a mix, and each vertex's place in mm at the mix; with --what it takes the rows from a box_px_what.py
json's "skinDrawnInsideTheOpening" (rows with the most px) and says the px beside each.

    python3 rows_stretch_at_a_mix.py --glb X.glb --mix jawOpen=0.6,mouthSmileLeft=1 (--rows 3799,1113 | --what what.json) [--out r.json]

It writes no glb. What it cannot say: what a px shows."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--mix', required=True); ap.add_argument('--rows'); ap.add_argument('--what'); ap.add_argument('--out'); a = ap.parse_args()
mix = {k.split('=')[0]: float(k.split('=')[1]) for k in a.mix.split(',')}
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); P = np.asarray(m['P'], float); S = np.asarray(m['S'], float); T = np.asarray(m['T']).reshape(-1, 3)
W = P + sum(w * S[names.index(k)] for k, w in mix.items()); px = {}
if a.what:
    w = json.load(open(a.what))['skinDrawnInsideTheOpening']; px = {int(k): v for k, v in w['rowsWithTheMostPx'].items()}; rows = list(px)
else: rows = [int(r) for r in a.rows.split(',')]
area = lambda X, t: float(np.linalg.norm(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]]))) / 2 * 1e6
out = [dict(row=r, px=px.get(r), vertices=[int(v) for v in T[r]], mm2AtRest=round(area(P, T[r]), 2), mm2AtTheMix=round(area(W, T[r]), 2),
            placesAtTheMixMm=[[round(float(c) * 1000, 1) for c in W[v]] for v in T[r]], placesAtRestMm=[[round(float(c) * 1000, 1) for c in P[v]] for v in T[r]]) for r in rows]
rep = dict(tool='pipeline/heads/donnie/tripo/rows_stretch_at_a_mix.py', head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()), mix=mix, what=os.path.basename(a.what) if a.what else None, rows=out)
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
for o in out: print(o['row'], o['px'], o['vertices'], o['mm2AtRest'], '->', o['mm2AtTheMix'], 'z at the mix mm', [p[2] for p in o['placesAtTheMixMm']])
