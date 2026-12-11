#!/usr/bin/env python3
"""shaded_normal_at_named_points_under_a_face_if_named_shapes_carried_rows_by_sum_no_file_made.py: B6551 (4), a READER BY SUM,
the same sum as shaded_normal_under_a_face_if_named_shapes_carried_rows_by_sum_no_file_made.py (45b5fd76c, its lines copied whole)
with --points added: for each named point of the head's draw its rest place (mm), whether it is skin, how far the face moves it
(mm), the turn of the surface there (deg) and its off (deg). NO head file is
made, no trial; the only file written is its own record (--out). Run from the folder above with PYTHONPATH=. :

    python3 -B second_builder/shaded_normal_at_named_points_under_a_face_if_named_shapes_carried_rows_by_sum_no_file_made.py --points 1,2,3 \
        --head TIER.glb --json TIER.json --shapes '{"jawOpen": 0.6, ..}' --name N --rows none|a,b,c|all [--box=-45,-110,45,-70] --out r.json

WHAT IT SUMS: the first builder's shape_normals.py's own numbers (its lines are copied: stored, shaded, wanted, off, the points the
face moves by 0.05 mm or more, the counts over 5, 10, 20, 30 degrees, the mean, in all of the head's skin and in --box of rest
places), with ONE difference: the shapes named in --rows are given, IN MEMORY, the row normals_into_shapes.py's words describe: for
a skin point whose surface that shape alone at weight 1 turns by over 5 degrees, the row is (stored turned by the smallest turn
that takes the surface's own normal at rest onto its normal under that shape alone) less stored; every other point's row is 0.
The page's rule is kept: shaded = stored + the sum over the face's shapes of weight x row, made one long. The head file itself
carries no NORMAL in a shape and is not changed. --rows none gives shape_normals.py's own numbers for the file as it stands.
It is a sum, not a draw: it says nothing of a px, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--name', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); ap.add_argument('--points', required=True); a = ap.parse_args()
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
given = [] if a.rows == 'none' else (list(face) if a.rows == 'all' else [s for s in a.rows.split(',') if s in face])
P1 = P0.copy(); dN = np.zeros_like(N0); rows = {}
for s, w in face.items():
    d = glbio.acc(J, B, pr['targets'][names.index(s)]['POSITION']).astype(float); P1 += w * d
    if s in given:
        ws, ns = wanted_under(P0 + d); keep = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, ns) > 5)
        dN += w * np.where(keep[:, None], ws - N0, 0.0); rows[s] = int(keep.sum())
shaded = N0 + dN; shaded /= np.maximum(np.linalg.norm(shaded, axis=1, keepdims=True), 1e-12); wanted, n1 = wanted_under(P1)
off = ang(shaded, wanted); moved = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05)
def said(sel):
    o = off[moved & sel]
    return dict(pointsTheFaceMoves=int(len(o)), **{'offOver%dDeg' % d: int((o > d).sum()) for d in (5, 10, 20, 30)}, largestOffDeg=round(float(o.max()), 1) if len(o) else None, meanOffDeg=round(float(o.mean()), 2) if len(o) else None)
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(),
           face=a.name, shapes=face, shapesGivenARowInMemory=rows, rowsGiven=int(sum(rows.values())), boxMm=[x0, y0, x1, y1], allOfTheHead=said(np.ones(len(P0), bool)), inTheBox=said(inbox))
turn = ang(n0, n1); out['points'] = [dict(point=p, restMm=[round(float(v), 2) for v in mm[p]], skin=bool(skin[p]), movedMm=round(float(np.linalg.norm(P1[p] - P0[p]) * 1000), 2), turnDeg=round(float(turn[p]), 1), offDeg=round(float(off[p]), 1)) for p in [int(x) for x in a.points.split(',')]]
json.dump(out, open(a.out, 'w'), indent=1)
print('  points [point, turn, off]:', [[q['point'], q['turnDeg'], q['offDeg']] for q in out['points']])
print(out['headSha256'][:8], a.name, 'rows given to', len(rows), 'shapes,', out['rowsGiven'], 'rows | all', json.dumps(out['allOfTheHead']), '| box', json.dumps(out['inTheBox']))
