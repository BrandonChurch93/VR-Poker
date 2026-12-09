#!/usr/bin/env python3
"""rows_changed_from_a_base_by_side_and_shared.py: a READER of head files alone. For a BASE head file and files made from it
(same points), on the draw `head`: for each shape's POSITION the rows of ONE that differ from BASE, how many of them stand on
the mouth's UPPER side and how many on its LOWER side, how many move in x or z, and how many of them OTHER changes too (in the
same shape). It changes nothing and judges nothing.

    python3 -B second_builder/rows_changed_from_a_base_by_side_and_shared.py --base BASE.glb --one NAME=ONE.glb
            [--other NAME=OTHER.glb] [--says "..."] --out r.json

In the head's own frame, mm. THE PLACE: points with rest |x| under 45, y from -100 to -68 and z over 0. LOWER SIDE: a point of
the place that jawOpen at 1 (BASE's) moves down by more than half of the largest such move among the place's points with |x|
under 30 and y from -100 to -78 (lip_profile.py's rule); UPPER SIDE: the place's other points; OUTSIDE: every other point.
Rest POSITION and NORMAL of the draw are compared too (rows that differ are counted). numpy; glbio.py."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--base', required=True); ap.add_argument('--one', required=True); ap.add_argument('--other', default=''); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def head(path):
    J, B = glbio.load(path); nd = [n for n in J['nodes'] if n.get('name') == 'head'][0]; m = J['meshes'][nd['mesh']]; p = m['primitives'][0]; tn = m['extras']['targetNames']
    return dict(P=glbio.acc(J, B, p['attributes']['POSITION']).astype(float), N=glbio.acc(J, B, p['attributes']['NORMAL']).astype(float), T={k: glbio.acc(J, B, p['targets'][i]['POSITION']).astype(float) for i, k in enumerate(tn)}, TN={k: glbio.acc(J, B, p['targets'][i]['NORMAL']).astype(float) for i, k in enumerate(tn) if 'NORMAL' in p['targets'][i]})
b = head(a.base); on, op = a.one.split('=', 1); o = head(op); xn, xp = (a.other.split('=', 1) if a.other else ('', '')); x = head(xp) if xp else None
P = b['P'] * 1000; jaw = b['T']['jawOpen'] * 1000; place = (np.abs(P[:, 0]) < 45) & (P[:, 1] > -100) & (P[:, 1] < -68) & (P[:, 2] > 0); core = place & (np.abs(P[:, 0]) < 30) & (P[:, 1] < -78); lower = place & (jaw[:, 1] < 0.5 * jaw[core, 1].min()); upper = place & ~lower
shapes = {}
for k in b['T']:
    r = (o['T'][k] != b['T'][k]).any(1)
    if not r.any(): continue
    d = (o['T'][k] - b['T'][k]) * 1000; e = dict(rows=int(r.sum()), onTheUpperSide=int((r & upper).sum()), onTheLowerSide=int((r & lower).sum()), outsideThePlace=int((r & ~place).sum()), rowsThatMoveInXOrZ=int((d[:, [0, 2]] != 0).any(1).sum()), yMoveLeastMostMm=[round(float(d[r, 1].min()), 3), round(float(d[r, 1].max()), 3)], restXFromToMm=[round(float(P[r, 0].min()), 2), round(float(P[r, 0].max()), 2)])
    if x is not None: e['rowsThatTheOtherChangesToo'] = int((r & (x['T'][k] != b['T'][k]).any(1)).sum()); e['rowsTheOtherChangesInThisShape'] = int((x['T'][k] != b['T'][k]).any(1).sum())
    shapes[k] = e
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/rows_changed_from_a_base_by_side_and_shared.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, base=dict(file=os.path.basename(a.base), sha256=sha(a.base)), one=dict(name=on, file=os.path.basename(op), sha256=sha(op)), other=dict(name=xn, file=os.path.basename(xp), sha256=sha(xp)) if xp else None,
           pointsOfTheDraw=int(len(P)), upperSidePoints=int(upper.sum()), lowerSidePoints=int(lower.sum()), restPositionRowsThatDiffer=int((o['P'] != b['P']).any(1).sum()), restNormalRowsThatDiffer=int((o['N'] != b['N']).any(1).sum()), shapesNormalRowsThatDiffer=int(sum((o['TN'][k] != b['TN'][k]).any(1).sum() for k in b['TN'])), shapesWhosePositionRowsDiffer=shapes)
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False); json.load(open(a.out)); print(json.dumps({k: rep[k] for k in ('restPositionRowsThatDiffer', 'restNormalRowsThatDiffer', 'shapesNormalRowsThatDiffer', 'shapesWhosePositionRowsDiffer')})[:1200])
