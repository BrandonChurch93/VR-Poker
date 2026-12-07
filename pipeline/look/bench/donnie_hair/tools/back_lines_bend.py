"""Row BL (Donnie, B2318 (7): the lines at the back of the head): how the hair's lines BEND across a box of a still, and how many lines are crossed going down,
against Brandon's file on its own still of the same frame. A reading; nothing is made.

  python3 -B back_lines_bend.py --his his.png --stills name=still.png,... --box x0,y0,x1,y1 --json out.json [--band 10] [--sigma 1] [--deep 4] [--hairRB 60]

Hair px: hair_line_way.py's rule (not skin by r, g, r - b; r - b under --hairRB), no shrinking (the box is laid inside the hair). Luma = 0.299 r + 0.587 g + 0.114 b.
THE WAY, band by band: the box is cut into upright bands --band px wide; in each, the luma smoothed by --sigma px (smoothed on the box grown by 6 px, so no band
reads the box's rim), its slope (Sobel) summed over the band's hair px as hair_line_way.py does; the lines' way is square to the sum's main direction, in degrees from
level, positive where the lines fall to the right.
TOLD: BLc = the LARGEST STEP of the way between two neighbouring bands (a sharp corner is one large step; a curve is many small ones); the turn from the first band to
the last; each band's way and one-wayness. BLn = lines crossed going down per 100 hair px (side_hair_rows.py's rule: a hair px whose luma is under the px two above
and the px two below by --deep or more and not over the px one above or one below), no smoothing.
"""
import argparse, json, os, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
G = 6

def read(p, box, a):
    x0, y0, x1, y1 = box; im = np.asarray(Image.open(p).convert('RGB')).astype(float)[y0 - G:y1 + G, x0 - G:x1 + G]
    hair = ~((im[..., 0] > a.skinR) & (im[..., 0] - im[..., 2] > a.skinRB) & (im[..., 1] > a.skinG)) & (im[..., 0] - im[..., 2] < a.hairRB)
    Yr = im @ [0.299, 0.587, 0.114]; Y = nd.gaussian_filter(Yr, a.sigma); gx = nd.sobel(Y, axis=1); gy = nd.sobel(Y, axis=0)
    c = lambda q: q[G:-G, G:-G]; hair, gx, gy = c(hair), c(gx), c(gy); bands = []
    for b0 in range(0, x1 - x0, a.band):
        s = np.s_[:, b0:b0 + a.band]; m = hair[s]; jxx = float((gx[s] ** 2)[m].sum()); jxy = float((gx[s] * gy[s])[m].sum()); jyy = float((gy[s] ** 2)[m].sum())
        w = (0.5 * np.degrees(np.arctan2(2 * jxy, jxx - jyy)) + 180) % 180 - 90
        bands.append({'x0': x0 + b0, 'x1': min(x0 + b0 + a.band, x1), 'hairPx': int(m.sum()), 'wayDeg': round(float(w), 2), 'oneWayness': round(float(np.hypot(jxx - jyy, 2 * jxy) / max(jxx + jyy, 1e-9)), 4)})
    st = [round(float((bands[i + 1]['wayDeg'] - bands[i]['wayDeg'] + 90) % 180 - 90), 2) for i in range(len(bands) - 1)]; k = int(np.argmax(np.abs(st)))
    L = Yr[G - 2:-G - 2, G:-G], Yr[G - 1:-G - 1, G:-G], Yr[G:-G, G:-G], Yr[G + 1:-G + 1, G:-G], Yr[G + 2:-G + 2, G:-G]
    line = hair & (L[2] <= L[0] - a.deep) & (L[2] <= L[4] - a.deep) & (L[2] <= L[1]) & (L[2] <= L[3]); n = int(hair.sum())
    return {'still': os.path.basename(p), 'stillSha256': sha(p), 'hairPxRead': n, 'bands': bands, 'stepsBetweenNeighbouringBandsDeg': st,
            'BLc_largestStepDeg': abs(st[k]), 'BLc_betweenX': [bands[k]['x0'], bands[k + 1]['x1']], 'turnFirstBandToLastDeg': round(float((bands[-1]['wayDeg'] - bands[0]['wayDeg'] + 90) % 180 - 90), 2),
            'linePx': int(line.sum()), 'BLn_linesCrossedPer100HairPx': round(100.0 * float(line.sum()) / max(n, 1), 3)}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--band', type=int, default=10); ap.add_argument('--sigma', type=float, default=1); ap.add_argument('--deep', type=float, default=4)
    ap.add_argument('--skinR', type=float, default=110); ap.add_argument('--skinRB', type=float, default=30); ap.add_argument('--skinG', type=float, default=90); ap.add_argument('--hairRB', type=float, default=60); a = ap.parse_args()
    box = [int(v) for v in a.box.split(',')]; h = read(a.his, box, a)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/back_lines_bend.py', 'box_x0_y0_x1_y1': box, 'bandPx': a.band, 'row': 'BL: BLc the largest step of the way between neighbouring bands, BLn lines crossed going down per 100 hair px; no bar yet', 'his': h, 'kinds': {}}
    for s in a.stills.split(','):
        n, p = s.split('=', 1); k = read(p, box, a); k['BLc_overHis'] = round(k['BLc_largestStepDeg'] / max(h['BLc_largestStepDeg'], 1e-9), 3); k['BLn_overHis'] = round(k['BLn_linesCrossedPer100HairPx'] / max(h['BLn_linesCrossedPer100HairPx'], 1e-9), 3); out['kinds'][n] = k
    json.dump(out, open(a.json, 'w'), indent=1)
    f = lambda k: {'BLc': k['BLc_largestStepDeg'], 'atX': k['BLc_betweenX'], 'turn': k['turnFirstBandToLastDeg'], 'BLn': k['BLn_linesCrossedPer100HairPx'], 'ways': [b['wayDeg'] for b in k['bands']], 'hairPx': k['hairPxRead']}
    print(json.dumps({'his': f(h), **{n: f(k) for n, k in out['kinds'].items()}}))

if __name__ == '__main__': main()
