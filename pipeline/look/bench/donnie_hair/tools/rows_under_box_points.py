#!/usr/bin/env python3
"""The points of every row drawn under a box of a game still (Donnie, B2585 (3): a zone kept under the crown). A reading; nothing is made but the json.

  python3 -B rows_under_box_points.py --head head.glb --boxes still.png@x0,y0,x1,y1[+still2.png@x0,y0,x1,y1...] --json out.json [--grow 6] [--mesh head] [--hair 6]

For each still (its own record beside it) and box, grown by --grow px on every side: the three-point rows of the --mesh draw that lie in front under a px of the
grown box (tools/still_rows.py `stand`, `raster`: the nearest front-facing row), of every kind (all hair, hair and skin, skin, other). THE LIST is every point of
those rows and every point standing at the same place as one of them. A count or slope changed at a point NOT on the list changes no px of the boxes as far as
rows are drawn flat from their own three points; the draw's own count of px that differ is the proof, not this list.
TOLD: by box the rows under it and their points; the list, and of it the points on an all-hair row; the list's box in mm.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from still_rows import stand, raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--boxes', required=True); ap.add_argument('--json', required=True); ap.add_argument('--grow', type=int, default=6)
    ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); J, B = g.load(a.head); M = g.read_mesh(J, B, a.mesh); T = M['T']; P = M['P'].astype(float); part = np.round(M['part'].ravel())
    place = {}; pid = np.array([place.setdefault(tuple(np.round(p, 6)), len(place)) for p in P]); held = np.zeros(len(P), bool); told = []
    for b in a.boxes.split('+'):
        still, box = b.split('@'); x0, y0, x1, y1 = [int(v) for v in box.split(',')]; gb = [x0 - a.grow, y0 - a.grow, x1 + a.grow, y1 + a.grow]; rec = json.load(open(still + '.record.json'))
        if 'cameraOfThisStill' not in rec: rec['cameraOfThisStill'] = {'aim': rec['camera']['aimM'], 'fov': rec['camera']['fovDeg']}
        ids = raster(stand(M, rec), T, gb); rows = np.unique(ids[ids >= 0]); pts = np.unique(T[rows]); held[pts] = True
        told.append({'still': os.path.basename(still), 'stillSha256': sha(still), 'box': [x0, y0, x1, y1], 'grownBox': gb, 'pxOnNoRow': int((ids < 0).sum()), 'rowsUnder': int(len(rows)),
                     'ofThemAllHair': int((part[T[rows]] == a.hair).all(1).sum()), 'points': int(len(pts))})
    held = np.isin(pid, np.unique(pid[held])); onhair = np.zeros(len(P), bool); onhair[np.unique(T[(part[T] == a.hair).all(1)])] = True; Ph = P[held] * 1000
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rows_under_box_points.py', 'head': a.head, 'headSha256': sha(a.head), 'growPx': a.grow, 'boxes': told,
           'pointsOnTheList': int(held.sum()), 'ofThemOnAnAllHairRow': int((held & onhair).sum()), 'theListsBoxMm_xyz_leastThenMost': [[round(float(v), 1) for v in Ph.min(0)], [round(float(v), 1) for v in Ph.max(0)]],
           'points': [int(v) for v in np.nonzero(held)[0]]}
    json.dump(out, open(a.json, 'w'), indent=1); print({k: v for k, v in out.items() if k != 'points'})

if __name__ == '__main__': main()
