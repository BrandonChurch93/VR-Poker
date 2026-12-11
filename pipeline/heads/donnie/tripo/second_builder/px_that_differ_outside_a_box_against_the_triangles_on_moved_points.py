#!/usr/bin/env python3
"""px_that_differ_outside_a_box_against_the_triangles_on_moved_points.py: a READER (second builder). It changes nothing and judges nothing.

    python3 -B px_that_differ_outside_a_box_against_the_triangles_on_moved_points.py --a-still A.png --b-still B.png --a-head A.glb --b-head B.glb
        --record STILL.png.record.json --box x0,y0,x1,y1 [--shapes '{"viseme_aa": 1, "jawOpen": 0.749}'] [--px 1600,900] [--report r.json]

WHY: two stills of two head files differ in some px outside a box. This says whether those px lie on the triangles the difference
between the two FILES touches. The points of the draw `head` whose rest place differs between head A and head B are the moved points;
the triangles of the draw `head` that hold one of them are laid into the picture by the camera's numbers of the still's record (as
px_from_the_seat_drawn_by_the_triangles_on_a_point.py lays them), with the shapes of --shapes laid on, once by A's places and once by
B's. For every px that differs between the two stills outside the box: the least distance (px) from its middle to one of those
triangles, in A's places or B's (0 when the middle lies in one). It prints how many of them lie in a triangle, within 1 px, within 2
px, and further; the box of the moved points in the picture without the shapes and with them; and how far the shapes carry the moved
points in the picture (px, the least and the greatest). Places alone: no page, no light, and no word on which triangle is in front.
"""
import argparse, hashlib, json, math, os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
for d in (H, os.path.dirname(H), os.environ.get('TRIPO_DIR', '')):
    if d and os.path.exists(os.path.join(d, 'glbio.py')): sys.path.insert(0, d); break
import glbio
ap = argparse.ArgumentParser()
for n in ('a-still', 'b-still', 'a-head', 'b-head', 'record', 'box'): ap.add_argument('--' + n, required=True)
ap.add_argument('--shapes', default='{}'); ap.add_argument('--px', default='1600,900'); ap.add_argument('--report', default=''); g = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); sh = json.loads(g.shapes); W, Hh = [int(v) for v in g.px.split(',')]; x0, y0, x1, y1 = [int(v) for v in g.box.split(',')]
def head(p):
    J, B = glbio.load(p); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
    nd = [n for n in J['nodes'] if n.get('mesh') == mi][0]
    if any(k in nd for k in ('rotation', 'scale', 'matrix')): print('the node of the draw head carries a turn or a scale; stopped'); sys.exit(2)
    off = np.array(nd.get('translation', [0, 0, 0]), float); P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); P1 = P0.copy()
    for s, w in sh.items():
        if s in names and w: P1 += w * glbio.acc(J, B, pr['targets'][names.index(s)]['POSITION']).astype(float)
    return (P0 + off) * 1000.0, (P1 + off) * 1000.0, glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
A0, A1, TA = head(g.a_head); B0, B1, TB = head(g.b_head)
if A0.shape != B0.shape or TA.shape != TB.shape or (TA != TB).any(): print('the two files do not hold the same points and triangles in the draw head; stopped'); sys.exit(2)
mv = np.nonzero(np.linalg.norm(A0 - B0, axis=1) > 1e-6)[0]; on = np.nonzero(np.isin(TA, mv).any(1))[0]
R = json.load(open(g.record)); fov = R['camera']['fovDeg']; f = (Hh / 2) / math.tan(math.radians(fov) / 2)
C = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000; fw = (A_ - C) / np.linalg.norm(A_ - C); rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); upv = np.cross(rt, fw)
Mx = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; Rm = Mx[:3, :3]; tm = Mx[:3, 3] * 1000
def proj(P):
    Wd = P @ Rm.T + tm - C; z = Wd @ fw; return np.c_[W / 2 + f * (Wd @ rt) / z, Hh / 2 - f * (Wd @ upv) / z]
a = np.asarray(Image.open(g.a_still).convert('RGB')).astype(int); b = np.asarray(Image.open(g.b_still).convert('RGB')).astype(int); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d)
out = (xs < x0) | (xs > x1) | (ys < y0) | (ys > y1); q = np.c_[xs[out] + 0.5, ys[out] + 0.5]
def seg(p, u, v):
    e = v - u; t = np.clip(((p - u) * e).sum(1) / max(float((e * e).sum()), 1e-12), 0, 1); return np.linalg.norm(p - (u + t[:, None] * e), axis=1)
def dist(p, S2):
    best = np.full(len(p), np.inf)
    for t in S2[TA[on]]:
        (ax, ay), (bx, by), (cx, cy) = t; ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); dd = np.minimum(np.minimum(seg(p, t[0], t[1]), seg(p, t[1], t[2])), seg(p, t[2], t[0]))
        if abs(ar) > 1e-12:
            w0 = ((bx - p[:, 0]) * (cy - p[:, 1]) - (by - p[:, 1]) * (cx - p[:, 0])) / ar; w1 = ((cx - p[:, 0]) * (ay - p[:, 1]) - (cy - p[:, 1]) * (ax - p[:, 0])) / ar; dd = np.where((w0 >= 0) & (w1 >= 0) & (1 - w0 - w1 >= 0), 0.0, dd)
        best = np.minimum(best, dd)
    return best
pa0, pa1, pb0, pb1 = proj(A0), proj(A1), proj(B0), proj(B1); dm = np.minimum(dist(q, pa1), dist(q, pb1)) if len(q) else np.zeros(0)
bx = lambda S2: [round(float(v), 2) for v in (S2[mv][:, 0].min(), S2[mv][:, 1].min(), S2[mv][:, 0].max(), S2[mv][:, 1].max())]; car = np.linalg.norm(pa1[mv] - pa0[mv], axis=1)
tb = lambda S2: [round(float(v), 2) for v in (S2[TA[on]][:, :, 0].min(), S2[TA[on]][:, :, 1].min(), S2[TA[on]][:, :, 0].max(), S2[TA[on]][:, :, 1].max())]
r = dict(tool='pipeline/heads/donnie/tripo/second_builder/px_that_differ_outside_a_box_against_the_triangles_on_moved_points.py', record=os.path.basename(g.record), fovDeg=fov, shapes=sh, box=[x0, y0, x1, y1],
         a=dict(still=os.path.basename(g.a_still), stillSha256=sha(g.a_still), headSha256=sha(g.a_head)), b=dict(still=os.path.basename(g.b_still), stillSha256=sha(g.b_still), headSha256=sha(g.b_head)),
         movedPoints=int(len(mv)), trianglesThatHoldOne=int(len(on)), pxThatDiffer=int(len(xs)), ofThemOutsideTheBox=int(out.sum()),
         outsideInATriangle=int((dm == 0).sum()), outsideWithin1Px=int(((dm > 0) & (dm <= 1)).sum()), outsideWithin2Px=int(((dm > 1) & (dm <= 2)).sum()), outsideFurther=int((dm > 2).sum()), greatestDistancePx=round(float(dm.max()), 3) if len(dm) else 0.0,
         movedPointsBoxPxWithoutTheShapesInA=bx(pa0), movedPointsBoxPxWithTheShapesInA=bx(pa1), theirTrianglesBoxPxWithoutTheShapesInA=tb(pa0), theirTrianglesBoxPxWithTheShapesInA=tb(pa1), theirTrianglesBoxPxWithTheShapesInB=tb(pb1),
         theShapesCarryTheMovedPointsPx=[round(float(car.min()), 3), round(float(car.max()), 3)])
print({k: r[k] for k in ('movedPoints', 'trianglesThatHoldOne', 'pxThatDiffer', 'ofThemOutsideTheBox', 'outsideInATriangle', 'outsideWithin1Px', 'outsideWithin2Px', 'outsideFurther', 'greatestDistancePx')})
print(' moved points box px: without the shapes', r['movedPointsBoxPxWithoutTheShapesInA'], 'with', r['movedPointsBoxPxWithTheShapesInA'], '; their triangles box: without', r['theirTrianglesBoxPxWithoutTheShapesInA'], 'with', r['theirTrianglesBoxPxWithTheShapesInA'], '; the shapes carry them px', r['theShapesCarryTheMovedPointsPx'])
if g.report: json.dump(r, open(g.report, 'w'), indent=1)
