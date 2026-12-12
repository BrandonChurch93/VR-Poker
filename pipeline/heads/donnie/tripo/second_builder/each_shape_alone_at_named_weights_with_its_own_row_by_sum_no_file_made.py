#!/usr/bin/env python3
"""each_shape_alone_at_named_weights_with_its_own_row_by_sum_no_file_made.py (second builder; Dec 11, after B6776): a READER BY SUM.
NO head file is made, no trial; the only file written is its own record (--out). Run from the folder above:

    PYTHONPATH=. python3 -B second_builder/each_shape_alone_at_named_weights_with_its_own_row_by_sum_no_file_made.py \
        --head TIER.glb --json TIER.json --weights 1,0.5,0.25 [--box=-45,-110,45,-70] --out O.json

A NEW FILE; no reader of mine is changed. For EACH shape the file names, ALONE (no other shape stands), at each weight of --weights:
the sum of my points_further_off_than_with_no_rows_under_a_face_for_two_sets_of_rows_by_sum_no_file_made.py (those lines are copied:
the row the shape is given IN MEMORY, shaded = stored + weight x row made one long, wanted, off, the points the face moves by 0.05 mm
or more), with NO rows and with the shape's own row. In --box of rest places it counts the points moved, the points over 10 degrees
off with no rows and with the row, and the points further off (off with the row over off with no rows by more than 10 degrees). It
is a sum, not a draw: it says nothing of a px, of no frame of a line file and of no two shapes together; it supposes no cause,
judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--weights', required=True)
ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); a = ap.parse_args()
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
W = [float(x) for x in a.weights.split(',')]; per = {}; tot = {str(w): dict(pointsMoved=0, over10NoRows=0, over10WithItsRow=0, furtherOff=0, shapesWithAPointFurtherOff=0) for w in W}
for i, s in enumerate(names):
    d = glbio.acc(J, B, pr['targets'][i]['POSITION']).astype(float)
    ws, ns = wanted_under(P0 + d); keep = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, ns) > 5); row = np.where(keep[:, None], ws - N0, 0.0)
    per[s] = dict(pointsGivenARowInMemory=int(keep.sum()), byWeight={})
    for w in W:
        P1 = P0 + w * d; sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
        if sel.any():
            wanted, _ = wanted_under(P1); sh = N0 + w * row; sh /= np.maximum(np.linalg.norm(sh, axis=1, keepdims=True), 1e-12)
            o0 = ang(N0[sel], wanted[sel]); o1 = ang(sh[sel], wanted[sel]); c = dict(pointsMoved=int(sel.sum()), over10NoRows=int((o0 > 10).sum()), over10WithItsRow=int((o1 > 10).sum()), furtherOff=int((o1 > o0 + 10).sum()))
        else: c = dict(pointsMoved=0, over10NoRows=0, over10WithItsRow=0, furtherOff=0)
        per[s]['byWeight'][str(w)] = c
        for k in c: tot[str(w)][k] += c[k]
        tot[str(w)]['shapesWithAPointFurtherOff'] += 1 if c['furtherOff'] else 0
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(),
           boxMm=[x0, y0, x1, y1], shapesRead=len(names), weights=W, summedOverTheShapesByWeight=tot, byShape=per)
json.dump(out, open(a.out, 'w'), indent=1)
print(out['headSha256'][:8], 'shapes', len(names), json.dumps(tot))
