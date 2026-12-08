#!/usr/bin/env python3
"""ball_surface_move.py: a READER. How far a ball's seen surface moves between two head files that differ by a turn of the ball about its
own middle (numpy). The lead's B2150 (2): "the most its surface moves at the opening for that turn, in mm". It changes nothing.

    python3 ball_surface_move.py --before A.glb --after B.glb [--out r.json]

Per ball: its points are read in the head's frame (the node's place and turn laid on), seen straight from the front; on a grid of 0.25 mm
the ball's front (the greatest z of its triangles over that place) is read in both files. The opening here is taken as the places within
16 mm to either side and 7 mm above and below the ball's own middle (the named pair's openings read 31.7 to 32.1 mm wide and 13.7 mm high,
eye_opening.py); that box is this reader's own and is said, not measured from the skin. Said: the most and the middle the front moves
toward or away from the eye over that box (mm), where the most stands, the same at the box's rim alone (its outer 1 mm, where the lids
meet the ball), the ball's radii (least, middle, most over its points), and by how much the node's own turn differs (0 when the turn was
put into the ball's points, as eye_axis.py does; how far the ball was turned is in eye_axis.py's own record).
"""
import argparse, hashlib, json, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--before', required=True); ap.add_argument('--after', required=True); ap.add_argument('--out'); a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def quat(q):
    x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def ball(path, name):
    J, B = glbio.load(path); n = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][n['mesh']]['primitives'][0]
    P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float) * 1000; T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int); R = quat(n['rotation']) if 'rotation' in n else np.eye(3); c = np.array(n['translation'], float) * 1000
    return P @ R.T + c, T, c, R, np.linalg.norm(P, axis=1)
def front(P, T, c):
    xs = c[0] - 16 + (np.arange(129)) * 0.25; ys = c[1] - 7 + (np.arange(57)) * 0.25; X, Y = np.meshgrid(xs, ys); Z = np.full(X.shape, -1e9)
    for t in T:
        p0, p1, p2 = P[t]; d = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1])
        if abs(d) < 1e-12 or max(p0[0], p1[0], p2[0]) < xs[0] or min(p0[0], p1[0], p2[0]) > xs[-1] or max(p0[1], p1[1], p2[1]) < ys[0] or min(p0[1], p1[1], p2[1]) > ys[-1]: continue
        u = ((X - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (Y - p0[1])) / d; v = ((p1[0] - p0[0]) * (Y - p0[1]) - (X - p0[0]) * (p1[1] - p0[1])) / d; inn = (u >= 0) & (v >= 0) & (u + v <= 1); z = p0[2] + u * (p1[2] - p0[2]) + v * (p2[2] - p0[2]); Z = np.where(inn & (z > Z), z, Z)
    return X, Y, Z
rep = dict(tool='pipeline/heads/donnie/tripo/ball_surface_move.py', before=dict(file=os.path.basename(a.before), sha256=sha(a.before)), after=dict(file=os.path.basename(a.after), sha256=sha(a.after)), box='16 mm to either side and 7 mm above and below the ball\'s middle, seen from the front, grid 0.25 mm; the reader\'s own box, not read from the skin', balls={})
for name in ('eyeball_L', 'eyeball_R'):
    P0, T0, c0, R0, r0 = ball(a.before, name); P1, T1, c1, R1, r1 = ball(a.after, name); X, Y, Z0 = front(P0, T0, c0); _, _, Z1 = front(P1, T1, c0); ok = (Z0 > -1e8) & (Z1 > -1e8); D = np.where(ok, Z1 - Z0, 0.0); i = np.unravel_index(np.abs(D).argmax(), D.shape)
    rim = np.zeros(D.shape, bool); rim[:4] = rim[-4:] = True; rim[:, :4] = rim[:, -4:] = True; Rr = R1 @ R0.T
    rep['balls'][name] = dict(middleMovedMm=round(float(np.linalg.norm(c1 - c0)), 4), theNodesOwnTurnDiffersByDeg=round(float(np.degrees(np.arccos(np.clip((np.trace(Rr) - 1) / 2, -1, 1)))), 2), radiiMm=dict(least=round(float(r0.min()), 2), middle=round(float(np.median(r0)), 2), most=round(float(r0.max()), 2)),
        frontMovesOverTheBoxMm=dict(most=round(float(np.abs(D[ok]).max()), 2), mostIsAtMmFromTheBallsMiddle=[round(float(X[i] - c0[0]), 2), round(float(Y[i] - c0[1]), 2)], mostSigned=round(float(D[i]), 2), middle=round(float(np.median(np.abs(D[ok]))), 3), placesMovedOver=dict(mm0_1=int((np.abs(D[ok]) > 0.1).sum()), mm0_25=int((np.abs(D[ok]) > 0.25).sum()), mm0_5=int((np.abs(D[ok]) > 0.5).sum()), of=int(ok.sum()))),
        frontMovesAtTheBoxsRimMm=dict(most=round(float(np.abs(D[ok & rim]).max()), 2), middle=round(float(np.median(np.abs(D[ok & rim]))), 3)))
    print(name, json.dumps(rep['balls'][name]))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
