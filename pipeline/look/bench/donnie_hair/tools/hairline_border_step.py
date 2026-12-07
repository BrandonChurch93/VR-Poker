#!/usr/bin/env python3
"""ROW GL (B1878 (5), Vince): the step of light across the island's border, in lum, against the same place on his file. A reading; nothing is made.

  python3 -B hairline_border_step.py --stills 'name=still.png:head.glb[,...]' --his his.still.png --rows rows.json --box x0,y0,x1,y1 --json out.json
        [--over 30] [--hair 6] [--marks out.jpg]

Each still is one of tools/game_three_views.mjs and is read with the head file it was drawn from (tools/still_rows.py stands the head's rows by the still's
record and keeps the nearest front-facing row of every px of --box). THE ISLAND: the named all-hair rows of the hairline (--rows: "rows", "rowPlacesMm"; the
reader stops if they do not lie on the head within 0.01 mm). ITS BORDER, AS SEEN: every two px side by side (across or down) of which one lies on a row of the
island and the other on an all-hair row outside it; the hairline's own edge against the skin is not part of it.
THE STEP at such a place: |lum one px further inside the island - lum one px further outside| (3 px apart, past the still's own smoothing; both must still lie
on their own side), lum = 0.2126 r + 0.7152 g + 0.0722 b on the still's 8-bit values. The same px of --his (his file drawn by the same camera) give his step.
THE ROW, two parts, both against his file at the same places:
  GL1  the places whose step is over --over lum: no more than his file has;
  GL2  the mean step: no more than his file's mean step.
It exits 0 when both are met on every still and 1 when either is not. Told beside: the step 1 px apart, the greatest step, the places by left / middle / right
third of the border's own span across, and the count of places.
--marks: the first still's box at three times the size, the border's places green, those over --over magenta.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr

def lum(png, box):
    x0, y0, x1, y1 = box; return np.asarray(Image.open(png).convert('RGB')).astype(float)[y0:y1, x0:x1] @ [0.2126, 0.7152, 0.0722]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--his', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--box', required=True)
    ap.add_argument('--json', required=True); ap.add_argument('--over', type=float, default=30); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--marks'); a = ap.parse_args()
    box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; R = json.load(open(a.rows)); rows = np.array(R['rows'], np.int64); Lh = lum(a.his, box)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_border_step.py', 'box': box, 'rowsFile': os.path.basename(a.rows), 'overLum': a.over, 'his': os.path.basename(a.his), 'hisSha256': hashlib.sha256(open(a.his, 'rb').read()).hexdigest(), 'stills': {}}
    allMet = True
    for k, s in enumerate(a.stills.split(',')):
        name, rest = s.split('=', 1); png, glb = rest.rsplit(':', 1); rec = json.load(open(png + '.record.json')); J, B = g.load(glb); M = g.read_mesh(J, B, 'head'); T = M['T']; P = M['P'].astype(float) * 1000
        off = float(np.abs(P[T[rows]] - np.array(R['rowPlacesMm'], float).reshape(-1, 3, 3)).max()) if rows.max() < len(T) else float('inf')
        if off > 1e-2: print('STOP: the rows of %s do not lie on %s (largest gap %.3f mm)' % (a.rows, glb, off)); sys.exit(2)
        allh = (M['part'].ravel()[T] == a.hair).all(1); isl = np.zeros(len(T), bool); isl[rows] = True
        ids = sr.raster(sr.stand(M, rec), T, box); ok = ids >= 0; c = np.clip(ids, 0, None); I = ok & isl[c]; O = ok & allh[c] & ~isl[c]; L = lum(png, box); H, W = L.shape
        inn, outp = [], []                                                                                        # (y, x) one px further inside, one px further outside
        for dy, dx in ((0, 1), (1, 0)):
            for sgn in (1, -1):                                                                                   # the island's px at p, the outside px at p + sgn * d
                ys, xs = np.where(I); ny, nx = ys + sgn * dy, xs + sgn * dx; m = (ny >= 0) & (ny < H) & (nx >= 0) & (nx < W); ys, xs, ny, nx = ys[m], xs[m], ny[m], nx[m]; m = O[ny, nx]; ys, xs, ny, nx = ys[m], xs[m], ny[m], nx[m]
                iy, ix, oy, ox = ys - sgn * dy, xs - sgn * dx, ny + sgn * dy, nx + sgn * dx; m = (iy >= 0) & (iy < H) & (ix >= 0) & (ix < W) & (oy >= 0) & (oy < H) & (ox >= 0) & (ox < W)
                ys, xs, ny, nx, iy, ix, oy, ox = (v[m] for v in (ys, xs, ny, nx, iy, ix, oy, ox)); m = I[iy, ix] & O[oy, ox]
                inn.append(np.stack([iy[m], ix[m], ys[m], xs[m]], 1)); outp.append(np.stack([oy[m], ox[m], ny[m], nx[m]], 1))
        inn = np.concatenate(inn); outp = np.concatenate(outp); n = len(inn)
        e = {'still': os.path.basename(png), 'stillSha256': hashlib.sha256(open(png, 'rb').read()).hexdigest(), 'head': os.path.basename(glb), 'headSha256': hashlib.sha256(open(glb, 'rb').read()).hexdigest(), 'forward': rec['asDrawn']['headsForwardInTheRoom'], 'fovDeg': rec['camera']['fovDeg'],
             'rowsLargestGapMm': round(off, 4), 'pxOnTheIsland': int(I.sum()), 'placesOnTheBorder': int(n)}
        if n:
            st = np.abs(L[inn[:, 0], inn[:, 1]] - L[outp[:, 0], outp[:, 1]]); sh = np.abs(Lh[inn[:, 0], inn[:, 1]] - Lh[outp[:, 0], outp[:, 1]]); s1 = np.abs(L[inn[:, 2], inn[:, 3]] - L[outp[:, 2], outp[:, 3]]); h1 = np.abs(Lh[inn[:, 2], inn[:, 3]] - Lh[outp[:, 2], outp[:, 3]])
            xs = inn[:, 3]; lo, hi = xs.min(), xs.max() + 1; th = [(xs >= lo + i * (hi - lo) / 3) & (xs < lo + (i + 1) * (hi - lo) / 3) for i in range(3)]
            gl1 = int((st > a.over).sum()) <= int((sh > a.over).sum()); gl2 = float(st.mean()) <= float(sh.mean())
            e.update({'GL1': {'asks': 'places stepping over %g lum: no more than his file' % a.over, 'this': int((st > a.over).sum()), 'his': int((sh > a.over).sum()), 'met': gl1},
                      'GL2': {'asks': 'the mean step no more than his file\'s', 'this': round(float(st.mean()), 2), 'his': round(float(sh.mean()), 2), 'met': gl2},
                      'greatestStep_this_his': [round(float(st.max()), 1), round(float(sh.max()), 1)], 'ninetiethHundredth_this_his': [round(float(np.percentile(st, 90)), 1), round(float(np.percentile(sh, 90)), 1)],
                      'onePxApart_mean_this_his': [round(float(s1.mean()), 2), round(float(h1.mean()), 2)], 'onePxApart_over_this_his': [int((s1 > a.over).sum()), int((h1 > a.over).sum())],
                      'meanLumInside_outside_this': [round(float(L[inn[:, 0], inn[:, 1]].mean()), 1), round(float(L[outp[:, 0], outp[:, 1]].mean()), 1)], 'meanLumInside_outside_his': [round(float(Lh[inn[:, 0], inn[:, 1]].mean()), 1), round(float(Lh[outp[:, 0], outp[:, 1]].mean()), 1)],
                      'byThirdsAcross_places_overThis_overHis_meanThis_meanHis': [[int(m.sum()), int((st[m] > a.over).sum()), int((sh[m] > a.over).sum()), round(float(st[m].mean()), 2) if m.any() else None, round(float(sh[m].mean()), 2) if m.any() else None] for m in th],
                      'bordersSpanAcross_x': [int(x0 + lo), int(x0 + hi - 1)], 'placesOver_x_first_last': [int(x0 + xs[st > a.over].min()), int(x0 + xs[st > a.over].max())] if (st > a.over).any() else None,
                      'placesOver_y_first_last': [int(y0 + inn[:, 2][st > a.over].min()), int(y0 + inn[:, 2][st > a.over].max())] if (st > a.over).any() else None, 'met': gl1 and gl2})
            allMet = allMet and gl1 and gl2
            if a.marks and k == 0:
                m = np.asarray(Image.open(png).convert('RGB'))[y0:y1, x0:x1].copy(); m[inn[:, 2], inn[:, 3]] = (0, 220, 0); b = st > a.over; m[inn[b, 2], inn[b, 3]] = (255, 0, 255); Image.fromarray(m).resize(((x1 - x0) * 3, (y1 - y0) * 3), Image.NEAREST).save(a.marks, quality=90)
        else: e['met'] = None; allMet = False
        out['stills'][name] = e
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({n: {k: v for k, v in s.items() if k not in ('stillSha256', 'headSha256', 'forward')} for n, s in out['stills'].items()}, indent=0)); sys.exit(0 if allMet else 1)

if __name__ == '__main__': main()
