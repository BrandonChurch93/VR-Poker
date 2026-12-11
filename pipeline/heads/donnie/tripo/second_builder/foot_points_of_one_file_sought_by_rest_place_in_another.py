#!/usr/bin/env python3
"""foot_points_of_one_file_sought_by_rest_place_in_another.py: a READER (numpy; no render, nothing judged).

    python3 -B second_builder/foot_points_of_one_file_sought_by_rest_place_in_another.py --record FOOT.json --name NAME --a A.glb --b B.glb --out OUT.json

FOOT.json is a record of lip_foot_by_points.py; NAME is one of its heads, read on file A. For each foot point of that head at the
record's peak and hold (face x -30, -15, 0, 15, 30), in draw 'head': the nearest point of file B's draw 'head' by REST place (mm),
how far it is at rest, and how far the two stand apart at the record's own face (rest + the face's weights times each file's own
shapes; a shape a file lacks counts 0). Printed and written; nothing is judged. Written for B6512 (the lip's foot on the join's
film beside its raw file). It reads points, not px."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--record', required=True); ap.add_argument('--name', required=True); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
for p in (a.a, a.b): assert '/references/' not in os.path.abspath(p)
rec = json.load(open(a.record)); head = rec['heads'][a.name]; assert head['sha256'] == sha(a.a), 'the record is not of file A'
def load(path):
    J, B = glbedit.load(path); m = glbedit.read(J, B, 'head'); return np.asarray(m['P'], np.float64) * 1000, np.asarray(m['S'], np.float64) * 1000, list(m['names'])
PA, SA, NA = load(a.a); PB, SB, NB = load(a.b)
def at(P, S, N, face): return P + sum(v * S[N.index(n)] for n, v in face.items() if n in N)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/foot_points_of_one_file_sought_by_rest_place_in_another.py', record=os.path.basename(a.record), name=a.name,
           a=dict(sha256=sha(a.a), points=int(len(PA))), b=dict(sha256=sha(a.b), points=int(len(PB))), faces={})
for fname in ('peak', 'hold'):
    face = rec['faces'][fname]; FA = at(PA, SA, NA, face); FB = at(PB, SB, NB, face); rows = {}
    for x, cell in head[fname].items():
        i = cell['point']; d = np.linalg.norm(PB - PA[i], axis=1); j = int(np.argmin(d))
        rows[x] = dict(pointInA=int(i), restYMmInA=round(float(PA[i, 1]), 2), nearestInB=j, mmApartAtRest=round(float(d[j]), 3), mmApartAtTheFace=round(float(np.linalg.norm(FB[j] - FA[i])), 3), yAtTheFaceInA=round(float(FA[i, 1]), 2), yAtTheFaceInB=round(float(FB[j, 1]), 2))
    out['faces'][fname] = rows
    print(fname, 'at rest:', [rows[x]['mmApartAtRest'] for x in rows], 'at the face:', [rows[x]['mmApartAtTheFace'] for x in rows])
json.dump(out, open(a.out, 'w'), indent=1); print('wrote', a.out)
