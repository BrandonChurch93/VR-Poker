#!/usr/bin/env python3
"""points_further_off_than_with_no_rows_under_a_face_for_two_sets_of_rows_by_sum_no_file_made.py (second builder; Dec 11, after B6776):
a READER BY SUM. NO head file is made, no trial; the only file written is its own record (--out). Run from the folder above:

    PYTHONPATH=. python3 -B second_builder/points_further_off_than_with_no_rows_under_a_face_for_two_sets_of_rows_by_sum_no_file_made.py \
        --head TIER.glb --json TIER.json --shapes '{"jawOpen": 0.6, ..}' --name N --rows-first a,b,c --rows-second a,b,c,d [--box=..] --out r.json

A NEW FILE; no reader of mine is changed. Its sum is my shaded_normal_under_a_face_if_named_shapes_carried_rows_by_sum_no_file_made.py's
(the row a named shape is given IN MEMORY, the page's rule shaded = stored + the sum of weight x row made one long, wanted, off, the
points the face moves by 0.05 mm or more; those lines are copied), done three times for one face: with NO rows, with --rows-first and
with --rows-second. ADDED: it sets point beside point. In --box of rest places, over the skin points the face moves, it counts the
points whose off with a set of rows is over their off with no rows by more than 10 degrees (further off), for each set; how many
points are further off under both sets, under the first alone, under the second alone; the points over 10 degrees under each set and
how many are over 10 under one and not the other; and it lists the further-off points of each set (index, rest place in mm, the three
offs). It is a sum, not a draw: it says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--name', required=True)
ap.add_argument('--rows-first', required=True); ap.add_argument('--rows-second', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); a = ap.parse_args()
J, B = glbio.load(a.head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
assert not any('NORMAL' in t for t in pr.get('targets', [])), 'this sum is for a file whose shapes carry POSITION alone'
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS); x0, y0, x1, y1 = [float(v) for v in a.box.split(',')]; mm = P0 * 1000
inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def wanted_under(P1):
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    w = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_)
    return np.where(s_ < 1e-9, N0, w), n1
sh = json.loads(a.shapes); face = {s: w for s, w in sh.items() if s in names and w}
P1 = P0.copy(); D = {}
for s, w in face.items():
    D[s] = glbio.acc(J, B, pr['targets'][names.index(s)]['POSITION']).astype(float); P1 += w * D[s]
wanted, n1 = wanted_under(P1); moved = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05); sel = moved & inbox
def off_with(rows_arg):
    given = [] if rows_arg == 'none' else [s for s in rows_arg.split(',') if s in face]
    dN = np.zeros_like(N0); rows = {}
    for s in given:
        ws, ns = wanted_under(P0 + D[s]); keep = skin & (np.linalg.norm(D[s], axis=1) > 1e-9) & (ang(n0, ns) > 5)
        dN += face[s] * np.where(keep[:, None], ws - N0, 0.0); rows[s] = int(keep.sum())
    shaded = N0 + dN; shaded /= np.maximum(np.linalg.norm(shaded, axis=1, keepdims=True), 1e-12)
    return ang(shaded, wanted), rows
o0, _ = off_with('none'); o1, r1 = off_with(a.rows_first); o2, r2 = off_with(a.rows_second)
f1 = sel & (o1 > o0 + 10); f2 = sel & (o2 > o0 + 10); t1 = sel & (o1 > 10); t2 = sel & (o2 > 10)
def told(o):
    v = o[sel]
    return dict(over10=int((v > 10).sum()), over20=int((v > 20).sum()), meanOffDeg=round(float(v.mean()), 2) if len(v) else None, largestOffDeg=round(float(v.max()), 1) if len(v) else None)
pts = lambda m: [dict(point=int(i), restMm=[round(float(c), 2) for c in mm[i]], offNoRows=round(float(o0[i]), 1), offFirst=round(float(o1[i]), 1), offSecond=round(float(o2[i]), 1)) for i in np.nonzero(m)[0]]
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(),
           face=a.name, shapes=face, boxMm=[x0, y0, x1, y1], pointsOfTheBoxTheFaceMoves=int(sel.sum()),
           rowsFirst=dict(shapesGivenARowInMemory=r1, **told(o1)), rowsSecond=dict(shapesGivenARowInMemory=r2, **told(o2)), noRows=told(o0),
           furtherOffThanWithNoRowsByOver10Deg=dict(first=int(f1.sum()), second=int(f2.sum()), both=int((f1 & f2).sum()), firstAlone=int((f1 & ~f2).sum()), secondAlone=int((f2 & ~f1).sum())),
           over10=dict(underBoth=int((t1 & t2).sum()), underTheFirstAlone=int((t1 & ~t2).sum()), underTheSecondAlone=int((t2 & ~t1).sum())),
           pointsFurtherOffUnderTheFirst=pts(f1), pointsFurtherOffUnderTheSecond=pts(f2))
json.dump(out, open(a.out, 'w'), indent=1)
print(out['headSha256'][:8], a.name, 'moved in the box', out['pointsOfTheBoxTheFaceMoves'], '| no rows', json.dumps(out['noRows']), '| first', json.dumps(told(o1)), '| second', json.dumps(told(o2)),
      '| further off', json.dumps(out['furtherOffThanWithNoRowsByOver10Deg']), '| over 10', json.dumps(out['over10']))
