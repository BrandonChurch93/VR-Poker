#!/usr/bin/env python3
"""points_own_colour_by_part_on_a_fitted_file.py: a READER of one FITTED head file. It changes nothing and judges nothing.

    python3 -B second_builder/points_own_colour_by_part_on_a_fitted_file.py --glb FITTED.glb [--out r.json]

A READ OF A FITTED FILE: it calls nothing MET and is not laid beside a read of a head file not fitted.
In the head's draw of FITTED.glb: each point's mark _PART (pipeline/mouth/fit_mouth.py's: 0 the head's skin as handed to the fit,
1 to 5 the fit's piece, 6 hair where the draw holds it) and its COLOR_0 (glbio.read_mesh's `C`, 0 to 1; the mean of red, green
and blue). Written for each mark: points, how many read under 0.1, from 0.1 to under 0.9, 0.9 or over, and their mean. And for
the rows (triangles): by the marks of their three points (one mark, or 'mixed'), how many have 3, 2, 1 or 0 points under 0.1.
No still, no trace, no draw: the file's own numbers. It does not say what the page draws."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbio.load(a.glb); M = glbio.read_mesh(J, B, 'head'); assert 'part' in M, 'the head\'s draw carries no _PART: not a fitted file'
T = M['T']; c = np.asarray(M['C'], float)[:, :3].mean(axis=1); part = np.round(np.asarray(M['part'], float).reshape(len(c), -1)[:, 0]).astype(int); dark = c < 0.1
pts = {str(p): dict(points=int((part == p).sum()), under0p1=int((dark & (part == p)).sum()), from0p1ToUnder0p9=int(((c >= 0.1) & (c < 0.9) & (part == p)).sum()), at0p9OrOver=int(((c >= 0.9) & (part == p)).sum()),
                    mean=round(float(c[part == p].mean()), 3)) for p in sorted(set(part.tolist()))}
tp = part[T]; one = (tp == tp[:, :1]).all(axis=1); key = np.where(one, tp[:, 0], -1); k3 = dark[T].sum(axis=1)
rows = {('mixed' if p < 0 else str(p)): dict(rows=int((key == p).sum()), **{'with%dUnder0p1' % k: int(((key == p) & (k3 == k)).sum()) for k in (3, 2, 1, 0)}) for p in sorted(set(key.tolist()))}
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/points_own_colour_by_part_on_a_fitted_file.py', firstLine='A READ OF A FITTED FILE: it calls nothing MET.', head=dict(file=a.glb, sha256=sha(a.glb)),
           pointsInAll=int(len(c)), rowsInAll=int(len(T)), pointsByMark=pts, rowsByTheirPointsMarks=rows)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(out['head']['sha256'][:8], 'points', len(c), 'rows', len(T))
for p, v in pts.items(): print('  mark', p, json.dumps(v))
for p, v in rows.items(): print('  rows', p, json.dumps(v))
