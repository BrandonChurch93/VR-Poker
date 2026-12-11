#!/usr/bin/env python3
"""points_own_colour_by_row_kind_on_a_head_file.py: a READER of one head file. It changes nothing and judges nothing.

    python3 -B second_builder/points_own_colour_by_row_kind_on_a_head_file.py --glb HEAD.glb --json HEAD.json [--out r.json]

In the head's draw of HEAD.glb: COLOR_0 of each point (glbio.read_mesh's `C`, 0 to 1; the mean of red, green and blue). The rows
(triangles) are of two kinds by HEAD.json: those under fit.linings.trianglesThatOwnTexels own texels (skin), the others own none
(lining). Written: how many points read under 0.1, from 0.1 to under 0.9, and 0.9 or over; the same split for the points used by
skin rows only, by lining rows only and by both; and how many skin rows and lining rows have 3, 2, 1 or 0 points under 0.1.
No still, no trace, no draw: the file's own numbers. It does not say what the page draws."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
HJ = json.load(open(a.json)); assert HJ['sha256'] == sha(a.glb), 'the json is of another head file'; own = HJ['fit']['linings']['trianglesThatOwnTexels']
J, B = glbio.load(a.glb); M = glbio.read_mesh(J, B, 'head'); T = M['T']; c = np.asarray(M['C'], float)[:, :3].mean(axis=1); n = len(c)
skin = np.zeros(n, bool); lin = np.zeros(n, bool); skin[T[:own].ravel()] = True; lin[T[own:].ravel()] = True
split = lambda m: dict(points=int(m.sum()), under0p1=int((c[m] < 0.1).sum()), from0p1ToUnder0p9=int(((c[m] >= 0.1) & (c[m] < 0.9)).sum()), at0p9OrOver=int((c[m] >= 0.9).sum()))
dark = c < 0.1; rows = lambda t: {str(k): int((dark[t].sum(axis=1) == k).sum()) for k in (3, 2, 1, 0)}
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/points_own_colour_by_row_kind_on_a_head_file.py', head=dict(file=a.glb, sha256=sha(a.glb)), trianglesThatOwnTexels=own, rowsInAll=int(len(T)),
           allPoints=split(np.ones(n, bool)), pointsOfSkinRowsOnly=split(skin & ~lin), pointsOfLiningRowsOnly=split(lin & ~skin), pointsOfBoth=split(skin & lin), pointsOfNoRow=split(~skin & ~lin),
           skinRowsByHowManyPointsUnder0p1=rows(T[:own]), liningRowsByHowManyPointsUnder0p1=rows(T[own:]))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
for k in ('allPoints', 'pointsOfSkinRowsOnly', 'pointsOfLiningRowsOnly', 'pointsOfBoth', 'skinRowsByHowManyPointsUnder0p1', 'liningRowsByHowManyPointsUnder0p1'): print(out['head']['sha256'][:8], k, json.dumps(out[k]))
