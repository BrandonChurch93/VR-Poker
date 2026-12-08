#!/usr/bin/env python3
"""lining_ring_takes_the_loops_move.py: a TRIAL on a COPY (B2902, B2947 (6), B2957 (4): film's skin inside the opening at his laugh).
Read first, on film at the laugh's peak: points of the head's own lining that hang on the lip loop by one triangle (the lining's first
ring) take moves in the laugh's shapes that differ from the moves of the loop points they hang from, so the ring's triangles stand out
in front of the loop and box_px_what.py counts skin px between two px of the opening.
In each named shape, each named ring point (and every point of the head's draw that shares its place at rest, the named loop points
left out) takes the mean of the moves of the loop points named for it.

    python3 lining_ring_takes_the_loops_move.py --glb IN.glb --shapes jawOpen,mouthSmileLeft --ring "V:a,b,c;V:a" --out /tmp/OUT.glb [--report r.json]

It moves no point at rest, no row, no normal, no shape it is not given, and no draw but the head's. It says which points changed in
each shape and by how much. What it cannot say: what a px shows."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--ring', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
if os.path.abspath(a.out).startswith(os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', 'references'))): sys.exit('never under references/')
shapes = a.shapes.split(','); nb = {int(z.split(':')[0]): [int(v) for v in z.split(':')[1].split(',')] for z in a.ring.split(';')}
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); S0 = np.asarray(m['S']); S = S0.copy(); P = np.asarray(m['P']); said = {}
for k in shapes:
    i = names.index(k); ch = {}
    for v, ss in nb.items():
        new = S[i][ss].mean(0); same = np.nonzero(np.abs(P - P[v]).max(1) < 1e-6)[0]
        for q in same:
            if q in ss: continue
            S[i][q] = new
            ch[int(q)] = round(float(np.linalg.norm(S[i][q].astype(float) - S0[i][q].astype(float))) * 1000, 3)
    ch = {q: d for q, d in ch.items() if d > 0}; said[k] = dict(pointsChanged=len(ch), mostMm=max(ch.values(), default=0.0), points=ch)
m2 = dict(m); m2['S'] = S.astype(S0.dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
other = [float(np.abs(S[i].astype(float) - S0[i].astype(float)).max()) for i, k in enumerate(names) if k not in shapes]
rep = dict(tool='pipeline/heads/donnie/tripo/lining_ring_takes_the_loops_move.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), shapes=shapes, ring={str(k): v for k, v in nb.items()}, byShape=said,
           mostAnyOtherShapeChanged=max(other, default=0.0), pointsAtRestMoved=0, wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), everyOtherDrawsBytesSame='not read here: glb_rows_diff.py reads it')
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k != 'byShape'}), {k: (v['pointsChanged'], v['mostMm']) for k, v in said.items()})
