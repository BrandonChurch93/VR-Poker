#!/usr/bin/env python3
"""his_file_surfaces_crossed_along_z_in_boxes.py: a READER of Brandon's Tripo file, only read, placed in the head's frame by
his_surface.py (his own module, unchanged). numpy; no draw, no make. It changes nothing, judges nothing and calls nothing MET.
Run from the folder above:

    PYTHONPATH=. python3 -B second_builder/his_file_surfaces_crossed_along_z_in_boxes.py --his /tmp/tripo/donnie_head_tripo_5b6fceb5.glb \
        --place cut.json [--box NAME=x0,y0,x1,y1 ...] [--step-mm 1.0] --out r.json

For every line parallel to z through a box's grid (x and y in mm in the head's frame, every --step-mm, the half step in from the
box's sides): how many of his triangles the line crosses (a line through a triangle's inside or on its edge by the sign test
below; triangles on edge to the line, of no area in x and y, are left out). Per box: the lines, how many cross 0, 1, 2, 3, 4 and 5
or more times; and for lines with 4 or more crossings, the quartiles of how far behind the foremost crossing (largest z) the
second and the third lie, in mm. A whole closed skin with nothing inside it is crossed twice by such a line (front and back); a
second pair of crossings says a surface inside or folded behind. The count cannot say WHAT a surface inside is (a mouth's inside,
a fold of the lips, a loose scrap). Boxes default: the lips' box and a box above the eyes for a like count."""
import argparse, json, numpy as np, his_surface
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--place', required=True); ap.add_argument('--box', action='append')
ap.add_argument('--step-mm', type=float, default=1.0); ap.add_argument('--out', required=True); a = ap.parse_args()
P, T, how = his_surface.placed(a.his, a.place)
boxes = dict(b.split('=') for b in (a.box or ['the lips box=-45,-110,45,-70', 'a box above the eyes=-30,25,30,55']))
A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/his_file_surfaces_crossed_along_z_in_boxes.py', his=how, stepMm=a.step_mm,
           hisBoundsMm=[[round(float(v), 1) for v in P.min(0)], [round(float(v), 1) for v in P.max(0)]], boxes={})
for name, s in boxes.items():
    x0, y0, x1, y1 = [float(v) for v in s.split(',')]
    xs = np.arange(x0 + a.step_mm / 2, x1, a.step_mm); ys = np.arange(y0 + a.step_mm / 2, y1, a.step_mm)
    lo = np.minimum(np.minimum(A[:, :2], B[:, :2]), C[:, :2]); hi = np.maximum(np.maximum(A[:, :2], B[:, :2]), C[:, :2])
    near = np.nonzero((hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1))[0]
    hits = [[[] for _ in xs] for _ in ys]
    for t in near:
        a2, b2, c2 = A[t], B[t], C[t]; den = (b2[1] - c2[1]) * (a2[0] - c2[0]) + (c2[0] - b2[0]) * (a2[1] - c2[1])
        if abs(den) < 1e-12: continue
        i0, i1 = np.searchsorted(xs, lo[t, 0]), np.searchsorted(xs, hi[t, 0], 'right'); j0, j1 = np.searchsorted(ys, lo[t, 1]), np.searchsorted(ys, hi[t, 1], 'right')
        for j in range(j0, j1):
            for i in range(i0, i1):
                w0 = ((b2[1] - c2[1]) * (xs[i] - c2[0]) + (c2[0] - b2[0]) * (ys[j] - c2[1])) / den
                w1 = ((c2[1] - a2[1]) * (xs[i] - c2[0]) + (a2[0] - c2[0]) * (ys[j] - c2[1])) / den; w2 = 1 - w0 - w1
                if w0 >= 0 and w1 >= 0 and w2 >= 0: hits[j][i].append(float(w0 * a2[2] + w1 * b2[2] + w2 * c2[2]))
    counts = np.array([[len(h) for h in row] for row in hits]); n = counts.size
    hist = {str(k): int((counts == k).sum()) for k in range(5)}; hist['5 or more'] = int((counts >= 5).sum())
    second, third = [], []
    for row in hits:
        for h in row:
            if len(h) >= 4: z = sorted(h, reverse=True); second.append(z[0] - z[1]); third.append(z[0] - z[2])
    q = lambda v: [round(float(x), 2) for x in np.percentile(v, [0, 25, 50, 75, 100])] if v else None
    out['boxes'][name] = dict(boxMm=[x0, y0, x1, y1], lines=int(n), trianglesNearTheBox=int(len(near)), linesByCrossings=hist, shareCrossedTwice=round(hist['2'] / n, 4),
                              linesWith4OrMore=int((counts >= 4).sum()), share4OrMore=round(float((counts >= 4).sum()) / n, 4),
                              mmBehindTheForemostOfTheSecondCrossingQuartiles=q(second), mmBehindTheForemostOfTheThirdCrossingQuartiles=q(third))
    print(name, out['boxes'][name])
json.dump(out, open(a.out, 'w'), indent=1); print('his bounds mm', out['hisBoundsMm'], 'points', how['points'], 'triangles', how['triangles'], how['sha256'][:8])
