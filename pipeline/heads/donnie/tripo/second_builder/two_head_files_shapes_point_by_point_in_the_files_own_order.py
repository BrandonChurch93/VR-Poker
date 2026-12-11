#!/usr/bin/env python3
"""two_head_files_shapes_point_by_point_in_the_files_own_order.py: a READER of two head files, fitted or not. Changes nothing.

    python3 -B second_builder/two_head_files_shapes_point_by_point_in_the_files_own_order.py --a A.glb --b B.glb [--out r.json]

A READ OF TWO FILES' NUMBERS: it calls nothing MET, draws nothing, and does not say how a face looks.
For the draw `head` of each file: its sha256 and bytes, its points, its rows, its shapes' names.
Then, ONLY if the two draws hold the same count of points: point by point IN THE FILES' OWN ORDER (no matching by place):
  rest       the largest difference of place (mm) and how many points differ by more than 0.001 mm;
  each shape that both files name: the largest difference of the shape's move (mm) over all points of the draw (skin, lining and
             any piece alike: no mark is read), how many points differ by more than 0.001 mm, and the box of those points' REST
             places in A (mm: x, y, z from and to);
  the shapes named in one file alone.
If the counts of points differ it says so and compares nothing. It does NOT say which builder or which step made a difference."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--out'); a = ap.parse_args()
def read(p):
    J, B = glbio.load(p); H = glbio.read_mesh(J, B, 'head'); raw = open(p, 'rb').read()
    return H, dict(file=os.path.basename(p), sha256=hashlib.sha256(raw).hexdigest(), bytes=len(raw), points=int(len(H['P'])), rows=int(len(H['T'])), shapes=len(H['names']))
HA, ia = read(a.a); HB, ib = read(a.b)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__),
           firstLine="A READ OF TWO FILES' NUMBERS: it calls nothing MET. Points in the files' own order; not how a face looks.",
           a=ia, b=ib, sameCountOfPoints=ia['points'] == ib['points'])
na, nb = list(HA['names']), list(HB['names'])
out['shapesInAOnly'] = [n for n in na if n not in nb]; out['shapesInBOnly'] = [n for n in nb if n not in na]
if out['sameCountOfPoints']:
    d = np.linalg.norm((np.asarray(HA['P'], float) - np.asarray(HB['P'], float)), axis=1) * 1000.0
    out['rest'] = dict(largestMm=round(float(d.max()), 4), pointsOver0p001Mm=int((d > 0.001).sum()))
    sh = {}
    for n in na:
        if n not in nb: continue
        d = np.linalg.norm(np.asarray(HA['S'][na.index(n)], float) - np.asarray(HB['S'][nb.index(n)], float), axis=1) * 1000.0
        k = d > 0.001
        if k.any():
            R = np.asarray(HA['P'], float)[k] * 1000.0
            sh[n] = dict(largestMm=round(float(d.max()), 4), pointsOver0p001Mm=int(k.sum()),
                         restBoxOfThosePointsInAMm=dict(x=[round(float(R[:, 0].min()), 1), round(float(R[:, 0].max()), 1)], y=[round(float(R[:, 1].min()), 1), round(float(R[:, 1].max()), 1)],
                                                         z=[round(float(R[:, 2].min()), 1), round(float(R[:, 2].max()), 1)]))
    out['shapesInBoth'] = len([n for n in na if n in nb]); out['shapesThatDiffer'] = len(sh); out['byShapeThatDiffers'] = sh
print(json.dumps(out, indent=1))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
