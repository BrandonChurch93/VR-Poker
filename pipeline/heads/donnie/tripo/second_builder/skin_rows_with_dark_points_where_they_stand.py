#!/usr/bin/env python3
"""skin_rows_with_dark_points_where_they_stand.py: a READER of one head file. It changes nothing and judges nothing.

    python3 -B second_builder/skin_rows_with_dark_points_where_they_stand.py --glb HEAD.glb --json HEAD.json [--trace T.json ..] [--out r.json]

The rows (triangles) of the head's draw that own texels (under fit.linings.trianglesThatOwnTexels of HEAD.json) and whose three
points all read COLOR_0 under 0.1 (the mean of red, green and blue; points_own_colour_by_row_kind_on_a_head_file.py's count).
Written for each: its row number, its points, their own colour, their places at rest in mm (the file's own frame) and the row's
area in mm2. For each --trace (trace_box.py's, of this head file by sha256): how many px of the traced box the trace says are
drawn by one of those rows, and the mean Lum of those px's colour in the still. It does not say what the page draws elsewhere."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--trace', nargs='*', default=[]); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
HJ = json.load(open(a.json)); assert HJ['sha256'] == sha(a.glb), 'the json is of another head file'; own = HJ['fit']['linings']['trianglesThatOwnTexels']
J, B = glbio.load(a.glb); M = glbio.read_mesh(J, B, 'head'); T = M['T']; c = np.asarray(M['C'], float)[:, :3].mean(axis=1); P = np.asarray(M['P'], float); P = P * (1000.0 if np.abs(P).max() < 5 else 1.0)
rows = [int(i) for i in range(own) if (c[T[i]] < 0.1).all()]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/skin_rows_with_dark_points_where_they_stand.py', head=dict(file=a.glb, sha256=sha(a.glb)), trianglesThatOwnTexels=own,
           rows=[dict(row=i, points=[int(v) for v in T[i]], pointsOwnColour=[round(float(v), 3) for v in c[T[i]]], pointsAtRestMm=[[round(float(v), 1) for v in p] for p in P[T[i]]],
                      areaMm2=round(float(np.linalg.norm(np.cross(P[T[i][1]] - P[T[i][0]], P[T[i][2]] - P[T[i][0]])) / 2), 2)) for i in rows], traces=[])
for r in out['rows']: print(out['head']['sha256'][:8], 'row', r['row'], 'colour', r['pointsOwnColour'], 'at rest mm', r['pointsAtRestMm'], 'area mm2', r['areaMm2'])
S = set(rows)
for t in a.trace:
    Tr = json.load(open(t)); assert Tr['head']['sha256'] == sha(a.glb), 'the trace is of another head file'
    px = [p for p in Tr['px'] if p.get('drawnByThatRule') and p['drawnByThatRule'].get('draw') == 'head' and p['drawnByThatRule']['triangleRow'] in S]
    lum = [float(np.asarray(p['colour'], float) @ np.array([0.2126, 0.7152, 0.0722])) for p in px]; xs = [p['at'][0] for p in px]
    d = dict(trace=os.path.basename(t), still=Tr['still'], pxOfTheBoxTraced=len(Tr['px']), pxDrawnByThoseRows=len(px), theirMeanLum=round(float(np.mean(lum)), 1) if lum else None, pxUnderLum40=int(sum(1 for v in lum if v < 40)), xFromTo=[min(xs), max(xs)] if xs else None)
    out['traces'].append(d); print(d['trace'], 'px by those rows', d['pxDrawnByThoseRows'], 'mean Lum', d['theirMeanLum'], 'under 40:', d['pxUnderLum40'], 'x', d['xFromTo'])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
