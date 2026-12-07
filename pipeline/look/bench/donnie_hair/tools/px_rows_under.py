#!/usr/bin/env python3
"""Row SS (Donnie): which ROW of the file lies under each px of a box of a game still, and how that row stands to the eye. A reading; nothing is made.

  python3 -B px_rows_under.py --head head.glb --still still.png --box x0,y0,x1,y1 --json out.json [--lit 50] [--dark 15] [--mesh head] [--hair 6]

The rows are stood as the still's own record says (tools/still_rows.py `stand`). For each px centre of the box, among the rows that cover it:
the NEAREST FRONT-facing row, the next front-facing row behind it and the gap between the two in mm along the eye's line, and whether a BACK-facing row
lies nearer than the nearest front one (and by how many mm). Lum = 0.299 r + 0.587 g + 0.114 b of the still's own px; lit = over --lit, dark = under --dark.
TOLD per row under the box: its points, its area in mm2, whether all its points are hair, its px in the box and how many of them are lit and dark and their
mean lum, the row's LEAST HEIGHT on the still in px (its shortest altitude as drawn: under 1 px the page's raster may miss it px by px), the angle of the
row's face off EDGE-ON to the eye at its middle (0 = seen edge-on, 90 = seen flat), and for each point the angle between its stored normal and the line
from it to the eye (over 90 = the normal looks away from the eye).
TOLD per px line: one letter a px for the nearest front row (the letters' rows are listed; '.' = no row), a second line of the lum class (# lit, - dark,
+ between), a third of the gap to the next front row behind (0 = under 0.5 mm, 1 = under 1.5 mm ... 9 = 8.5 mm or more, space = none behind), and a fourth
marking with b the px where a back-facing row lies nearer than the nearest front row.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from still_rows import stand

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)

def eye_and_points(M, rec):
    f = unit(np.array(rec['asDrawn']['headsForwardInTheRoom'], float)); c = np.array(rec['asDrawn']['centreInTheRoomM']); c0 = np.array(rec['centreInTheHeadFileM'])
    x = unit(np.cross([0, 1, 0], f)); y = np.cross(f, x); R = np.stack([x, y, f], 1); return np.array(rec['camera']['placeM'], float), (M['P'].astype(float) - c0) @ R.T + c, R

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--lit', type=float, default=50); ap.add_argument('--dark', type=float, default=15); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; J, B = g.load(a.head); M = g.read_mesh(J, B, a.mesh); T = M['T']; N = unit(M['N']); part = M['part'].ravel(); rec = json.load(open(a.still + '.record.json'))
    if 'cameraOfThisStill' not in rec: rec['cameraOfThisStill'] = {'aim': rec['camera']['aimM'], 'fov': rec['camera']['fovDeg']}
    S = stand(M, rec); eye, Pw, R = eye_and_points(M, rec); Nw = N @ R.T; H, W = y1 - y0, x1 - x0
    near = -np.ones((H, W), int); zn = np.full((H, W), 1e9); second = -np.ones((H, W), int); zs = np.full((H, W), 1e9); back = -np.ones((H, W), int); zbk = np.full((H, W), 1e9)
    for t, (i, j, k) in enumerate(T):
        p = S[[i, j, k]]; mn = np.floor(p[:, :2].min(0)).astype(int); mx = np.ceil(p[:, :2].max(0)).astype(int)
        if mx[0] < x0 or mx[1] < y0 or mn[0] >= x1 or mn[1] >= y1 or (p[:, 2] <= 0).any(): continue
        d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
        if d == 0: continue
        xs = np.arange(max(mn[0], x0), min(mx[0] + 1, x1)); ys = np.arange(max(mn[1], y0), min(mx[1] + 1, y1))
        if not len(xs) or not len(ys): continue
        X, Y = np.meshgrid(xs + 0.5, ys + 0.5); w1 = ((X - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (Y - p[0, 1])) / d; w2 = ((p[1, 0] - p[0, 0]) * (Y - p[0, 1]) - (X - p[0, 0]) * (p[1, 1] - p[0, 1])) / d; w0 = 1 - w1 - w2
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); zz = w0 * p[0, 2] + w1 * p[1, 2] + w2 * p[2, 2]; yy = ys[:, None] - y0 + 0 * xs[None, :]; xx = xs[None, :] - x0 + 0 * ys[:, None]
        if d > 0:                                                  # a back face (the px's y runs down)
            m = ins & (zz < zbk[yy, xx]); zbk[yy[m], xx[m]] = zz[m]; back[yy[m], xx[m]] = t; continue
        m1 = ins & (zz < zn[yy, xx]); m2 = ins & ~m1 & (zz < zs[yy, xx])
        zs[yy[m1], xx[m1]] = zn[yy[m1], xx[m1]]; second[yy[m1], xx[m1]] = near[yy[m1], xx[m1]]; zn[yy[m1], xx[m1]] = zz[m1]; near[yy[m1], xx[m1]] = t
        zs[yy[m2], xx[m2]] = zz[m2]; second[yy[m2], xx[m2]] = t
    L = (np.asarray(Image.open(a.still).convert('RGB')).astype(float) @ [0.299, 0.587, 0.114])[y0:y1, x0:x1]
    ids = [int(t) for t in np.unique(near[near >= 0])]; letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; let = {t: letters[q % len(letters)] for q, t in enumerate(ids)}; rows = {}
    for t in ids:
        tri = T[t]; p = S[tri][:, :2]; e = [np.linalg.norm(p[(q + 1) % 3] - p[q]) for q in range(3)]; ar = abs((p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])) / 2
        Pt = Pw[tri]; fn = unit(np.cross(Pt[1] - Pt[0], Pt[2] - Pt[0])); mid = Pt.mean(0); m = near == t
        rows[str(t)] = {'letter': let[t], 'points': [int(v) for v in tri], 'allHair': bool((part[tri] == a.hair).all()), 'areaMm2': round(float(np.linalg.norm(np.cross(Pt[1] - Pt[0], Pt[2] - Pt[0])) / 2 * 1e6), 2),
                        'pxInTheBox': int(m.sum()), 'litPx': int((L[m] > a.lit).sum()), 'darkPx': int((L[m] < a.dark).sum()), 'meanLum': round(float(L[m].mean()), 1),
                        'leastHeightOnTheStillPx': round(float(2 * ar / max(e)), 2), 'pointsPx': [[round(float(v[0]), 1), round(float(v[1]), 1)] for v in p],
                        'faceOffEdgeOnDeg': round(float(90 - np.degrees(np.arccos(np.clip(abs(fn @ unit(eye - mid)), 0, 1)))), 1),
                        'pointNormalsToTheEyeDeg': [round(float(np.degrees(np.arccos(np.clip(Nw[v] @ unit(eye - Pw[v]), -1, 1)))), 1) for v in tri]}
    lines = {}
    for yy in range(H):
        gap = (zs[yy] - zn[yy]) * 1000
        lines[str(y0 + yy)] = {'rows': ''.join(let[t] if t >= 0 else '.' for t in near[yy]), 'lum': ''.join('#' if v > a.lit else '-' if v < a.dark else '+' for v in L[yy]),
                               'gapBehindMm': ''.join(' ' if second[yy, q] < 0 or near[yy, q] < 0 else str(int(min(9, round(gap[q])))) for q in range(W)),
                               'backFaceNearer': ''.join('b' if back[yy, q] >= 0 and (near[yy, q] < 0 or zbk[yy, q] < zn[yy, q]) else ' ' for q in range(W))}
    on = near >= 0; lit = L > a.lit; dk = L < a.dark; bn = (back >= 0) & (~on | (zbk < zn))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/px_rows_under.py', 'head': a.head, 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'still': os.path.basename(a.still), 'stillSha256': hashlib.sha256(open(a.still, 'rb').read()).hexdigest(),
           'box': [x0, y0, x1, y1], 'litOverLum': a.lit, 'darkUnderLum': a.dark, 'px': int(on.size), 'pxWithAFrontRow': int(on.sum()), 'litPx': int(lit.sum()), 'darkPx': int(dk.sum()),
           'litPxWithABackFaceNearer': int((lit & bn).sum()), 'darkPxWithABackFaceNearer': int((dk & bn).sum()), 'litPxWithNoFrontRow': int((lit & ~on).sum()), 'darkPxWithNoFrontRow': int((dk & ~on).sum()),
           'rows': rows, 'lines': lines}
    json.dump(out, open(a.json, 'w'), indent=1)
    print({k: out[k] for k in ('px', 'pxWithAFrontRow', 'litPx', 'darkPx', 'litPxWithABackFaceNearer', 'darkPxWithABackFaceNearer', 'litPxWithNoFrontRow', 'darkPxWithNoFrontRow')})
    for k, v in rows.items(): print(k, v)
    for k, v in lines.items(): print(k, 'rows ', v['rows']); print(k, 'lum  ', v['lum']); print(k, 'gap  ', v['gapBehindMm']); print(k, 'back ', v['backFaceNearer'])

if __name__ == '__main__': main()
