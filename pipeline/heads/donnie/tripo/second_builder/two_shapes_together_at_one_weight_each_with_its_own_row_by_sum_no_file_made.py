#!/usr/bin/env python3
"""two_shapes_together_at_one_weight_each_with_its_own_row_by_sum_no_file_made.py (second builder; Dec 11, after B6776):
a READER BY SUM. NO head file is made, no trial; the only file written is its own record (--out). Run from the folder above:

    PYTHONPATH=. python3 -B second_builder/two_shapes_together_at_one_weight_each_with_its_own_row_by_sum_no_file_made.py \\
        --head TIER.glb --json TIER.json [--weight 1.0] [--box=..] --out r.json

A NEW FILE; no reader of mine is changed. Its sum is my each_shape_alone_at_named_weights_with_its_own_row_by_sum_no_file_made.py's
(the row a shape is given IN MEMORY from the shape alone at weight 1, the page's rule shaded = stored + the sum of weight x row made
one long, wanted, off, the points moved by 0.05 mm or more; those lines are copied). ADDED: it lays every two different shapes of
the file TOGETHER at --weight, each with its own row, and no other shape. For each two it counts, in --box of rest places, over the
skin points the two move: the points over 10 degrees off with no rows and with the two rows, and the points further off (off with
the rows over off with no rows by more than 10 degrees). It keeps the sums over all the twos, the sums by shape (over the twos a
shape stands in) and the twos that hold a point further off. It is a sum, not a draw: it says nothing of a px, of no frame of a line
file and of no three shapes together; it supposes no cause, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--weight', type=float, default=1.0)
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
w = a.weight; D = []; R = []
for i, s in enumerate(names):
    d = glbio.acc(J, B, pr['targets'][i]['POSITION']).astype(float)
    ws, ns = wanted_under(P0 + d); keep = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, ns) > 5); D.append(d); R.append(np.where(keep[:, None], ws - N0, 0.0))
tot = dict(twosRead=0, pointsMoved=0, over10NoRows=0, over10WithTheTwoRows=0, furtherOff=0, twosWithAPointFurtherOff=0); by = {s: dict(furtherOff=0, twosWithAPointFurtherOff=0) for s in names}; held = []
for i in range(len(names)):
    for j in range(i + 1, len(names)):
        P1 = P0 + w * (D[i] + D[j]); sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox; tot['twosRead'] += 1
        if not sel.any(): continue
        wanted, _ = wanted_under(P1); sh = N0 + w * (R[i] + R[j]); sh /= np.maximum(np.linalg.norm(sh, axis=1, keepdims=True), 1e-12)
        o0 = ang(N0[sel], wanted[sel]); o1 = ang(sh[sel], wanted[sel]); f = int((o1 > o0 + 10).sum())
        tot['pointsMoved'] += int(sel.sum()); tot['over10NoRows'] += int((o0 > 10).sum()); tot['over10WithTheTwoRows'] += int((o1 > 10).sum()); tot['furtherOff'] += f
        if f:
            tot['twosWithAPointFurtherOff'] += 1; held.append(dict(first=names[i], second=names[j], pointsMoved=int(sel.sum()), over10NoRows=int((o0 > 10).sum()), over10WithTheTwoRows=int((o1 > 10).sum()), furtherOff=f))
            for s in (names[i], names[j]): by[s]['furtherOff'] += f; by[s]['twosWithAPointFurtherOff'] += 1
held.sort(key=lambda r: -r['furtherOff'])
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(),
           boxMm=[x0, y0, x1, y1], shapesRead=len(names), weight=w, summedOverTheTwos=tot, byShapeOverTheTwosItStandsIn=by, twosThatHoldAPointFurtherOff=held)
json.dump(out, open(a.out, 'w'), indent=1)
print(out['headSha256'][:8], 'shapes', len(names), json.dumps(tot)); print('most', [(r['first'], r['second'], r['furtherOff']) for r in held[:5]])
