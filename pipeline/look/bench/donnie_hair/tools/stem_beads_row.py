#!/usr/bin/env python3
"""ROW BD (beads low in the stem, B2251 (2) and (4)): in the lower third of the hair in a box of a still (the sideburn's stem), lum's step ALONG the
bands over its step ACROSS them. Level bands step across themselves and little along; beads step along as well.

  python3 -B stem_beads_row.py --stills his=still.png,name=still.png[,...] --box x0,y0,x1,y1 [--third lower] [--hairLum 60] [--fine 1.0] [--broad 10] [--json out.json]

Hair px: lum under --hairLum, the mask worn in by 2 px. The lower third: the hair px of the box whose line y lies in the last third of the lines that hold
hair there. Lum's slope is read with a bell of --fine px; the bands' way at each px is the weaker axis of the slopes' tensor gathered with a bell of
--broad px over the hair (the same lines as tools/crown_along_share.py). Printed for each still: hair px read, the lines y of the third,
stepAlongOverStepAcross = mean |slope . bandsWay| / mean |slope . acrossWay| over those px, both means, and the bands' mean way in degrees from level
(positive where they fall to the right). With a still named `his`: his reading plus 0.05 (the lead's bar) and whether each still stands at or under it.
"""
import sys, os, json, argparse, hashlib
import numpy as np
import scipy.ndimage as nd
from PIL import Image

def read(path, box, a):
    im = np.asarray(Image.open(path).convert('RGB')).astype(float); x0, y0, x1, y1 = box; pad = int(4 * a.broad); X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(im.shape[1], x1 + pad), min(im.shape[0], y1 + pad)
    L = im[Y0:Y1, X0:X1] @ np.array([0.2126, 0.7152, 0.0722]); hair = nd.binary_erosion(L < a.hairLum, iterations=2); w = hair.astype(float)
    gx = nd.gaussian_filter(L, a.fine, order=(0, 1)); gy = nd.gaussian_filter(L, a.fine, order=(1, 0))
    jxx, jxy, jyy = [nd.gaussian_filter(v * w, a.broad) for v in (gx * gx, gx * gy, gy * gy)]; th = 0.5 * np.arctan2(2 * jxy, jxx - jyy); ax, ay = np.cos(th), np.sin(th); tx, ty = -ay, ax
    inb = np.zeros_like(hair); inb[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = True; m = hair & inb; ys = np.nonzero(m.any(1))[0]
    if not len(ys): return {'still': os.path.basename(path), 'hairPx': 0}
    ya, yb = int(ys.min()), int(ys.max()) + 1; cut = {'lower': (ya + 2 * (yb - ya) // 3, yb), 'middle': (ya + (yb - ya) // 3, ya + 2 * (yb - ya) // 3), 'upper': (ya, ya + (yb - ya) // 3)}[a.third]
    t = np.zeros_like(hair); t[cut[0]:cut[1]] = True; m &= t; al = np.abs(gx * tx + gy * ty)[m]; ac = np.abs(gx * ax + gy * ay)[m]
    s2 = np.sin(2 * np.arctan2(ty, tx))[m].mean(); c2 = np.cos(2 * np.arctan2(ty, tx))[m].mean(); wayDeg = float(np.degrees(0.5 * np.arctan2(s2, c2)))
    return {'still': os.path.basename(path), 'stillSha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'hairPx': int(m.sum()), 'linesY_ofTheThird': [cut[0] + Y0, cut[1] + Y0], 'hairLinesY_inTheBox': [ya + Y0, yb + Y0],
            'stepAlongOverStepAcross': round(float(al.mean() / max(ac.mean(), 1e-12)), 4), 'stepAlong_mean': round(float(al.mean()), 3), 'stepAcross_mean': round(float(ac.mean()), 3), 'bandsWay_degFromLevel_fallingToTheRightPositive': round(wayDeg, 2),
            'meanLum': round(float(L[m].mean()), 2)}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--third', default='lower', choices=['lower', 'middle', 'upper']); ap.add_argument('--hairLum', type=float, default=60)
    ap.add_argument('--fine', type=float, default=1.0); ap.add_argument('--broad', type=float, default=10.0); ap.add_argument('--json'); a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/stem_beads_row.py', 'box': box, 'third': a.third, 'hairPx': 'lum under %g, worn in 2 px' % a.hairLum, 'finePx': a.fine, 'broadPx': a.broad, 'stills': {}}
    for kv in a.stills.split(','):
        n, p = kv.split('=', 1); s = read(p, box, a); out['stills'][n] = s; print(n, '|', {k: s[k] for k in s if k not in ('still', 'stillSha256')})
    if 'his' in out['stills'] and out['stills']['his'].get('hairPx'):
        bar = round(out['stills']['his']['stepAlongOverStepAcross'] + 0.05, 4); out['bar_hisPlus0.05'] = bar
        for n, s in out['stills'].items():
            if n != 'his' and s.get('hairPx'): s['atOrUnderTheBar'] = bool(s['stepAlongOverStepAcross'] <= bar)
        print('bar (his plus 0.05)', bar, {n: s.get('atOrUnderTheBar') for n, s in out['stills'].items() if n != 'his'})
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
