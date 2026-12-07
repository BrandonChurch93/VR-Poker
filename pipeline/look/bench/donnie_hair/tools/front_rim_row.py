#!/usr/bin/env python3
"""ROW RM (the light rim where hair meets skin, B2251 (3) and (4)): along the hair's front edge in a box of a still, the lum of the skin right at the
edge less the lum of the skin farther out. In Brandon's file the skin lightens toward the hair (a rim); a head without it reads near 0.

  python3 -B front_rim_row.py --stills his=still.png,name=still.png[,...] --box x0,y0,x1,y1 [--side left] [--hairLum 60] [--near 1,3] [--far 8,14] [--json out.json]

Hair px: lum under --hairLum. Skin px: red over 110, red less blue over 30, green over 90 (tools/seat_hair_light.py's own words for skin).
On each line y of the box the front edge is the first hair px met coming from --side (left: skin lies left of the hair, as in the 26.3 degree at-rest
still) that has skin on every px from --far's first to --far's last px out from it and hair on the 3 px behind it. Lines without such an edge are left out.
rim = mean lum of the px --near's first to last px out from the edge; skin = mean lum of the px --far's first to last px out. Printed for each still:
lines read, rim less skin at the mean and the middle over the lines, the most of the near px less skin (mean over lines), the mean skin lum,
and the lines where rim less skin is over 10 lum. Also told: the mean lum at each px out from the edge (2 px inside the hair to the far's last
px), the lightest px between the edge and the far px less skin (mean over lines) and how far out it stands (middle). No bar is set here (the lead's: his file's own reading on the same tree less a quarter).
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image

def read(path, box, a):
    im = np.asarray(Image.open(path).convert('RGB')).astype(float); L = im @ np.array([0.2126, 0.7152, 0.0722]); x0, y0, x1, y1 = box
    hair = L < a.hairLum; skin = (im[..., 0] > 110) & (im[..., 0] - im[..., 2] > 30) & (im[..., 1] > 90); n0, n1 = a.near; f0, f1 = a.far; sg = -1 if a.side == 'left' else 1; rows = []
    for y in range(y0, y1):
        xs = range(x0, x1) if a.side == 'left' else range(x1 - 1, x0 - 1, -1)
        for x in xs:
            if not hair[y, x]: continue
            back = [x - sg * k for k in range(0, 3)]; far = [x + sg * k for k in range(f0, f1 + 1)]; near = [x + sg * k for k in range(n0, n1 + 1)]
            if min(far + back) < 0 or max(far + back) >= L.shape[1]: break
            if hair[y, back].all() and skin[y, far].all() and not hair[y, near].any():
                rows.append((y, x, float(L[y, near].mean()), float(L[y, near].max()), float(L[y, far].mean())))
            break
    r = np.array(rows) if rows else np.zeros((0, 5)); d = r[:, 2] - r[:, 4]
    prof = [round(float(np.mean([L[int(y), int(x) + sg * k] for y, x in r[:, :2]])), 1) for k in range(-2, f1 + 1)] if len(r) else None      # mean lum by px out from the edge, -2 (hair) to the far's last
    mostAt = [int(np.argmax([L[int(y), int(x) + sg * k] for k in range(n0, f0)])) + n0 for y, x in r[:, :2]] if len(r) else []
    return {'still': os.path.basename(path), 'stillSha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'linesRead': int(len(r)), 'linesOfTheBox': int(y1 - y0),
            'rimLessSkin_mean': round(float(d.mean()), 2) if len(r) else None, 'rimLessSkin_middle': round(float(np.median(d)), 2) if len(r) else None,
            'mostOfTheNearPxLessSkin_mean': round(float((r[:, 3] - r[:, 4]).mean()), 2) if len(r) else None, 'skinLum_mean': round(float(r[:, 4].mean()), 2) if len(r) else None,
            'rimLum_mean': round(float(r[:, 2].mean()), 2) if len(r) else None, 'linesWhereRimLessSkinIsOver10': int((d > 10).sum()), 'edgeX_least_most': [int(r[:, 1].min()), int(r[:, 1].max())] if len(r) else None,
            'linesY_first_last': [int(r[:, 0].min()), int(r[:, 0].max())] if len(r) else None,
            'meanLumByPxOutFromTheEdge_minus2ToFarsLast': prof, 'lightestPxBeforeTheFar_pxOut_middle': float(np.median(mostAt)) if mostAt else None,
            'lightestPxBeforeTheFarLessSkin_mean': round(float(np.mean([max(L[int(y), int(x) + sg * k] for k in range(n0, f0)) for y, x in r[:, :2]]) - r[:, 4].mean()), 2) if len(r) else None}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--side', default='left', choices=['left', 'right']); ap.add_argument('--hairLum', type=float, default=60)
    ap.add_argument('--near', default='1,3'); ap.add_argument('--far', default='8,14'); ap.add_argument('--json'); a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; a.near = [int(v) for v in a.near.split(',')]; a.far = [int(v) for v in a.far.split(',')]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/front_rim_row.py', 'box': box, 'skinLiesTo': a.side, 'hairPx': 'lum under %g' % a.hairLum, 'skinPx': 'red over 110, red less blue over 30, green over 90', 'nearPxOut': a.near, 'farPxOut': a.far, 'stills': {}}
    for kv in a.stills.split(','):
        n, p = kv.split('=', 1); s = read(p, box, a); out['stills'][n] = s; print(n, '|', {k: s[k] for k in s if k not in ('still', 'stillSha256')})
    if 'his' in out['stills'] and out['stills']['his']['rimLessSkin_mean'] is not None:
        h = out['stills']['his']['rimLessSkin_mean']; out['hisLessAQuarter'] = round(0.75 * h, 2)
        for n, s in out['stills'].items():
            if n != 'his' and s['rimLessSkin_mean'] is not None: s['overHisLessAQuarter'] = bool(s['rimLessSkin_mean'] >= 0.75 * h)
        print('his less a quarter', out['hisLessAQuarter'], {n: s.get('overHisLessAQuarter') for n, s in out['stills'].items() if n != 'his'})
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
