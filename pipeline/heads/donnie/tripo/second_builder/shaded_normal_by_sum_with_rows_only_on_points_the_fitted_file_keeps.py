#!/usr/bin/env python3
"""shaded_normal_by_sum_with_rows_only_on_points_the_fitted_file_keeps.py: B6551 (4), a READER BY SUM beside a fitted file. NO head
file is made, no fit is run, no trial; the only file written is its own record (--out). Run from the folder above with PYTHONPATH=. :

    python3 -B second_builder/shaded_normal_by_sum_with_rows_only_on_points_the_fitted_file_keeps.py --head TIER.glb --json TIER.json
        --fitted FITTED.glb --shapes '{"jawOpen": 0.6, ..}' --name N --rows none|a,b,c|all --withhold moved|none [--box=-45,-110,45,-70] --out r.json

A READ THAT TAKES IN A FITTED FILE: it calls nothing MET and is not laid beside a read of a head file not fitted alone.
The sum is that of shaded_normal_under_a_face_if_named_shapes_carried_rows_by_sum_no_file_made.py, its lines copied below word for
word (on TIER.glb, NOT FITTED), with TWO differences. (1) A row is given in memory only on a point the fitted file KEEPS (a fitted
point of the same TEXCOORD_0 within 1e-6 that a fitted triangle uses, the rule of shape_normal_rows_in_boxes_whose_points_the_
fitted_file_keeps.py); with --withhold moved it is also withheld on a kept point that stands over 0.01 mm from its rest place in
the fitted file. (2) The counts are said twice: over all the points the face moves (as the sum's own reader says them) and over
those of them the fitted file keeps. It does not say what the page would shade on the fitted file: the fit moves the lips' rest
and takes points out, and this sum is made on the file NOT FITTED. It is a sum, not a draw: it says nothing of a px, judges
nothing and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--name', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--fitted', required=True); ap.add_argument('--withhold', required=True, choices=['moved', 'none']); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); a = ap.parse_args()
J, B = glbio.load(a.head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
assert not any('NORMAL' in t for t in pr.get('targets', [])), 'this sum is for a file whose shapes carry POSITION alone'
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS); x0, y0, x1, y1 = [float(v) for v in a.box.split(',')]; mm = P0 * 1000
inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
U0 = glbio.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(float); J2, B2 = glbio.load(a.fitted); mi2, pr2 = glbio.mesh(J2, B2, 'head')
P2 = glbio.acc(J2, B2, pr2['attributes']['POSITION']).astype(float); U2 = glbio.acc(J2, B2, pr2['attributes']['TEXCOORD_0']).astype(float)
used = np.bincount(glbio.acc(J2, B2, pr2['indices']).astype(int).ravel(), minlength=len(P2)) > 0; tree = cKDTree(U2[used]); idx = np.nonzero(used)[0]
kept = np.zeros(len(P0), bool); far = np.full(len(P0), np.nan)
for i, hits in enumerate(tree.query_ball_point(U0, 1e-6, p=np.inf)):
    if hits: kept[i] = True; far[i] = float(np.linalg.norm(P2[idx[hits]] - P0[i], axis=1).min() * 1000)
movedAtRest = kept & (far > 0.01); may = kept & ~movedAtRest if a.withhold == 'moved' else kept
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
        ws, ns = wanted_under(P0 + d); keep = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, ns) > 5) & may
        dN += w * np.where(keep[:, None], ws - N0, 0.0); rows[s] = int(keep.sum())
shaded = N0 + dN; shaded /= np.maximum(np.linalg.norm(shaded, axis=1, keepdims=True), 1e-12); wanted, n1 = wanted_under(P1)
off = ang(shaded, wanted); moved = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05)
def said(sel):
    o = off[moved & sel]
    return dict(pointsTheFaceMoves=int(len(o)), **{'offOver%dDeg' % d: int((o > d).sum()) for d in (5, 10, 20, 30)}, largestOffDeg=round(float(o.max()), 1) if len(o) else None, meanOffDeg=round(float(o.mean()), 2) if len(o) else None)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), firstLine='A READ THAT TAKES IN A FITTED FILE: it calls nothing MET. A SUM IN MEMORY; no head file made, no fit run', fitted=a.fitted, fittedSha256=hashlib.sha256(open(a.fitted, 'rb').read()).hexdigest(), withhold=a.withhold, head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(),
           face=a.name, shapes=face, shapesGivenARowInMemory=rows, rowsGiven=int(sum(rows.values())), boxMm=[x0, y0, x1, y1], allOfTheHead=said(np.ones(len(P0), bool)), inTheBox=said(inbox), allOfTheHeadOnKeptPoints=said(kept), inTheBoxOnKeptPoints=said(inbox & kept), inTheBoxOnKeptPointsNotMovedAtRest=said(inbox & kept & ~movedAtRest), inTheBoxOnKeptPointsMovedAtRest=said(inbox & movedAtRest))
json.dump(out, open(a.out, 'w'), indent=1)
print(out['headSha256'][:8], a.name, 'rows given to', len(rows), 'shapes,', out['rowsGiven'], 'rows | all', json.dumps(out['allOfTheHead']), '| box', json.dumps(out['inTheBox']))
print(out['firstLine']); print('  box, kept points', json.dumps(out['inTheBoxOnKeptPoints'])); print('  box, kept and not moved at rest', json.dumps(out['inTheBoxOnKeptPointsNotMovedAtRest'])); print('  box, kept and moved at rest', json.dumps(out['inTheBoxOnKeptPointsMovedAtRest']))
