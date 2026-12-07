#!/usr/bin/env python3
"""Where the strands' lines turn (SB2's corner and foot, Donnie; after B2361): for the px of a box of a game still, what the FILE says the strands' way is there.
A reading; nothing is written but the json.

  python3 -B px_flow_way.py --head head.glb --still still.png --box x0,y0,x1,y1 --json out.json [--inner x0,y0,x1,y1] [--cell 10] [--mesh head] [--hair 6]

Each px is laid on the nearest front-facing row of the --mesh draw (tools/still_rows.py `stand`, `raster`: the still's own record). At the px, mixed by its place in
the row: the place P in the file's frame, the stored point normal N, the strand count's slope G (`_FLOWG`; the count `_FLOW` rises ACROSS the strands, so the
strands run along N x G on the surface). The strands' way ON THE STILL is the px direction from P to P + 1 mm of that way, as an angle 0..180 from the still's
x axis, anticlockwise as seen (0 = level, 90 = upright).
TOLD: per cell of --cell px: the mean way (the mean of doubled angles) and the px on all-hair rows; over the box, over --inner and over the box less --inner: the
all-hair px, the rows and points under them, the places' box in mm, the mean way and its spread (the spread of doubled angles, halved, degrees), the mean rate |G|
(the count a metre) and its least and most. THE TURN AT EACH EDGE between two points of an all-hair row under the box: the angle between the two points' own ways
on the surface (N x G, sign left out) and between their two normals; the 12 edges that turn most, with the px of their middles. An edge's turn is the file's own
corner; a turn of the normals with no turn of the way is the shape's fold.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from still_rows import stand, raster

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)

def mean_way(a):
    if not len(a): return None, None
    z = np.exp(2j * np.radians(a)).mean(); return round(float(np.degrees(np.angle(z)) / 2 % 180), 1), round(float(np.degrees(np.sqrt(max(0.0, -2 * np.log(max(abs(z), 1e-12))))) / 2), 1)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--inner'); ap.add_argument('--cell', type=int, default=10); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); T = M['T']; P = M['P']; N = unit(M['N']); part = M['part'].ravel()
    if '_FLOWG' not in pr['attributes']: print('STOP: the head carries no point row _FLOWG'); sys.exit(2)
    G = g.acc(J, B, pr['attributes']['_FLOWG']).astype(np.float64); rec = json.load(open(a.still + '.record.json'))
    if 'cameraOfThisStill' not in rec: rec['cameraOfThisStill'] = {'aim': rec['camera']['aimM'], 'fov': rec['camera']['fovDeg']}
    S = stand(M, rec); ids = raster(S, T, [x0, y0, x1, y1]); allhair = (part[T] == a.hair).all(1); way3 = unit(np.cross(N, G)); M2 = dict(M); M2['P'] = P + 0.001 * way3; S2 = stand(M2, rec)
    H, W = ids.shape; ang = np.full((H, W), np.nan); rate = np.full((H, W), np.nan); place = np.full((H, W, 3), np.nan)
    for yy in range(H):
        for xx in range(W):
            t = ids[yy, xx]
            if t < 0 or not allhair[t]: continue
            p = S[T[t]][:, :2]; c = np.array([xx + x0 + 0.5, yy + y0 + 0.5]); d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
            w1 = ((c[0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (c[1] - p[0, 1])) / d; w2 = ((p[1, 0] - p[0, 0]) * (c[1] - p[0, 1]) - (c[0] - p[0, 0]) * (p[1, 1] - p[0, 1])) / d; w = np.array([1 - w1 - w2, w1, w2])
            Pp = w @ P[T[t]]; Np = unit(w @ N[T[t]]); Gp = w @ G[T[t]]; wy = unit(np.cross(Np, Gp)); Mq = {'P': np.stack([Pp, Pp + 0.001 * wy])}; q = stand(Mq, rec); dv = q[1, :2] - q[0, :2]
            ang[yy, xx] = np.degrees(np.arctan2(-dv[1], dv[0])) % 180; rate[yy, xx] = np.linalg.norm(Gp); place[yy, xx] = Pp
    ok = ~np.isnan(ang); inner = np.zeros_like(ok)
    if a.inner: ix0, iy0, ix1, iy1 = [int(v) for v in a.inner.split(',')]; inner[max(iy0 - y0, 0):iy1 - y0, max(ix0 - x0, 0):ix1 - x0] = True
    def tell(m):
        m = m & ok
        if not m.any(): return {'allHairPx': 0}
        mw, sp = mean_way(ang[m]); rows = np.unique(ids[m]); pts = np.unique(T[rows]); pl = place[m] * 1000
        return {'allHairPx': int(m.sum()), 'rows': int(len(rows)), 'points': int(len(pts)), 'placesBoxMm_xyz_leastThenMost': [[round(float(v), 1) for v in pl.min(0)], [round(float(v), 1) for v in pl.max(0)]], 'meanWayDeg': mw, 'spreadOfTheWayDeg': sp,
                'meanRate': round(float(rate[m].mean()), 3), 'leastRate': round(float(rate[m].min()), 3), 'mostRate': round(float(rate[m].max()), 3)}
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/px_flow_way.py', 'head': a.head, 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'still': os.path.basename(a.still), 'stillSha256': hashlib.sha256(open(a.still, 'rb').read()).hexdigest(),
           'box': [x0, y0, x1, y1], 'inner': a.inner, 'pxOnNoAllHairRow': int((~ok).sum()), 'theBox': tell(np.ones_like(ok)), 'inner_': tell(inner), 'theBoxLessInner': tell(~inner), 'cells': {}}
    for cy in range(0, H, a.cell):
        line = []
        for cx in range(0, W, a.cell):
            m = np.zeros_like(ok); m[cy:cy + a.cell, cx:cx + a.cell] = True; m &= ok; mw, sp = mean_way(ang[m]); line.append([mw, sp, int(m.sum())])
        out['cells'][str(y0 + cy)] = line
    rows = np.unique(ids[ok]); ed = {}
    for t in rows:
        for i, j in ((0, 1), (1, 2), (2, 0)):
            p, q = sorted((int(T[t][i]), int(T[t][j]))); ed[(p, q)] = 1
    turns = []
    for p, q in ed:
        tw = float(np.degrees(np.arccos(min(1.0, abs(float(way3[p] @ way3[q])))))); tn = float(np.degrees(np.arccos(max(-1.0, min(1.0, float(N[p] @ N[q])))))); mid = (S[p, :2] + S[q, :2]) / 2
        turns.append({'points': [p, q], 'turnOfTheWayDeg': round(tw, 1), 'turnOfTheNormalsDeg': round(tn, 1), 'lengthMm': round(float(np.linalg.norm(P[p] - P[q]) * 1000), 2), 'middlePx': [round(float(mid[0]), 1), round(float(mid[1]), 1)], 'rates': [round(float(np.linalg.norm(G[p])), 3), round(float(np.linalg.norm(G[q])), 3)]})
    tw = np.array([e['turnOfTheWayDeg'] for e in turns]); out['edges'] = {'count': len(turns), 'meanTurnOfTheWayDeg': round(float(tw.mean()), 2), 'over10Deg': int((tw > 10).sum()), 'over20Deg': int((tw > 20).sum()), 'over45Deg': int((tw > 45).sum()), 'mostTurning12': sorted(turns, key=lambda e: -e['turnOfTheWayDeg'])[:12]}
    json.dump(out, open(a.json, 'w'), indent=1)
    for k in ('theBox', 'inner_', 'theBoxLessInner'): print(k, out[k])
    print('cells (mean way deg / px), lines down, columns across:')
    for y, line in out['cells'].items(): print(' ', y, ' '.join('%5s/%-3d' % (c[0], c[2]) for c in line))
    print('edges', {k: v for k, v in out['edges'].items() if k != 'mostTurning12'})
    for e in out['edges']['mostTurning12']: print('  ', e)

if __name__ == '__main__': main()
