#!/usr/bin/env python3
"""off_by_point_by_sum_under_two_sets_of_rows_no_file_made.py (second builder; Dec 11, after B6635): A READER BY SUM, BY POINT.
NO head file is made; the only file written is its own record (--out). Run from the folder above with PYTHONPATH=. :

    python3 -B second_builder/off_by_point_by_sum_under_two_sets_of_rows_no_file_made.py --head TIER.glb --json TIER.json \
        --shapes '{"jawOpen": 0.6, ..}' --name N --rows-a none|a,b|all --rows-b none|a,b|all [--box=-45,-110,45,-70] [--ends=x0,y0,x1,y1 ..] --out r.json

The arithmetic is that of my shaded_normal_under_a_face_if_named_shapes_carried_rows_by_sum_no_file_made.py (45b5fd76c), its
lines copied and not changed (they are the first builder's shape_normals.py's own: stored, shaded, wanted, off, the points the face
moves by 0.05 mm or more), done twice on one file at one face: with the rows of --rows-a given in memory, and with those of
--rows-b. That tool says counts; this one sets the two offs beside each other point by point, as my
off_by_point_on_two_files_with_his_arithmetic.py does for two files. It is a sum, not a draw: it says nothing of a px, judges
nothing and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--name', required=True)
ap.add_argument('--rows-a', required=True); ap.add_argument('--rows-b', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--ends', action='append', default=[])
ap.add_argument('--out', required=True); a = ap.parse_args()
J, B = glbio.load(a.head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
assert not any('NORMAL' in t for t in pr.get('targets', [])), 'this sum is for a file whose shapes carry POSITION alone'
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS); mm = P0 * 1000
def box(s):
    x0, y0, x1, y1 = [float(v) for v in s.split(',')]
    return (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
inbox = box(a.box)
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def wanted_under(P1):
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    w = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_)
    return np.where(s_ < 1e-9, N0, w), n1
sh = json.loads(a.shapes); face = {s: w for s, w in sh.items() if s in names and w}
def off_with(rows_arg):
    given = [] if rows_arg == 'none' else (list(face) if rows_arg == 'all' else [s for s in rows_arg.split(',') if s in face])
    P1 = P0.copy(); dN = np.zeros_like(N0); rows = {}
    for s, w in face.items():
        d = glbio.acc(J, B, pr['targets'][names.index(s)]['POSITION']).astype(float); P1 += w * d
        if s in given:
            ws, ns = wanted_under(P0 + d); keep = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, ns) > 5)
            dN += w * np.where(keep[:, None], ws - N0, 0.0); rows[s] = int(keep.sum())
    shaded = N0 + dN; shaded /= np.maximum(np.linalg.norm(shaded, axis=1, keepdims=True), 1e-12); wanted, n1 = wanted_under(P1)
    return ang(shaded, wanted), skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05), rows
oa, moved, ra = off_with(a.rows_a); ob, moved_b, rb = off_with(a.rows_b); assert (moved == moved_b).all()
def said(sel):
    m = moved & sel; A = oa[m]; Bo = ob[m]; g = Bo - A; idx = np.flatnonzero(m)
    r = dict(pointsTheFaceMoves=int(m.sum()), over10OnA=int((A > 10).sum()), over10OnB=int((Bo > 10).sum()),
             over10OnBAndNotOnA=int(((Bo > 10) & ~(A > 10)).sum()), over10OnAAndNotOnB=int(((A > 10) & ~(Bo > 10)).sum()),
             over20OnA=int((A > 20).sum()), over20OnB=int((Bo > 20).sum()), over45OnA=int((A > 45).sum()), over45OnB=int((Bo > 45).sum()),
             over90OnA=int((A > 90).sum()), over90OnB=int((Bo > 90).sum()))
    for d in (1, 5, 10, 20, 45): r['furtherOffOnBByOver%dDeg' % d] = int((g > d).sum())
    for d in (1, 5, 10, 20, 45): r['nearerOnBByOver%dDeg' % d] = int((g < -d).sum())
    if len(A):
        r.update(largestOffOnA=round(float(A.max()), 1), largestOffOnB=round(float(Bo.max()), 1), greatestGainOnBDeg=round(float(g.max()), 1), greatestLossOnBDeg=round(float(g.min()), 1))
        i = idx[int(np.argmax(Bo))]; r['pointOfLargestOffOnB'] = dict(point=int(i), restMm=[round(float(v), 2) for v in mm[i]], offOnA=round(float(oa[i]), 1), offOnB=round(float(ob[i]), 1))
    return r
ends = {e: box(e) for e in a.ends}; anyend = np.zeros(len(P0), bool)
for m in ends.values(): anyend |= m
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY, BY POINT; no head file made; it calls nothing MET', head=os.path.basename(a.head),
           headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), face=a.name, shapes=face,
           a=dict(rows=a.rows_a, shapesGivenARowInMemory=ra, rowsGiven=int(sum(ra.values()))), b=dict(rows=a.rows_b, shapesGivenARowInMemory=rb, rowsGiven=int(sum(rb.values()))),
           boxMm=[float(v) for v in a.box.split(',')], allOfTheHead=said(np.ones(len(P0), bool)), inTheBox=said(inbox), outsideTheBox=said(~inbox),
           ends={e: said(inbox & m) for e, m in ends.items()}, inTheBoxAndInNoEnd=said(inbox & ~anyend))
json.dump(out, open(a.out, 'w'), indent=1)
print(out['headSha256'][:8], a.name, '| box', json.dumps({k: v for k, v in out['inTheBox'].items() if k != 'pointOfLargestOffOnB'}))
