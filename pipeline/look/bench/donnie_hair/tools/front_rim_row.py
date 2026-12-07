#!/usr/bin/env python3
"""ROW RM (the light rim where hair meets skin, B2251 (3) and (4)): along the hair's front edge in a box of a still, the lum of the skin right at the
edge less the lum of the skin farther out. In Brandon's file the skin lightens toward the hair (a rim); a head without it reads near 0.

  python3 -B front_rim_row.py --stills his=still.png,name=still.png[,...] --box x0,y0,x1,y1 [--side left] [--hairLum 60] [--near 1,3] [--far 8,14] [--lumFrom his=part.png,name=part.png] [--texels his=px.json,name=px.json] [--json out.json]

--lumFrom: the edges and the hair and skin px are found on --stills (the whole stills) and the lum told is read at the same px on another still of the
same view under the same name (a part-draw: noShine, noPlain, normals), which may not hold skin's colours itself. Told too: the mean colour (RGB) of
the near px, of the far px and of each px 1 to 8 out, on the still the lum is read on (for a normals still the colour is the page's GRADE of 0.5 + 0.5 n, not 0.5 + 0.5 n itself: degrees are read by tools/rim_lean_trial.py, which undoes the grade).

Hair px: lum under --hairLum. Skin px: red over 110, red less blue over 30, green over 90 (tools/seat_hair_light.py's own words for skin).
On each line y of the box the front edge is the first hair px met coming from --side (left: skin lies left of the hair, as in the 26.3 degree at-rest
still) that has skin on every px from --far's first to --far's last px out from it and hair on the 3 px behind it. Lines without such an edge are left out.
rim = mean lum of the px --near's first to last px out from the edge; skin = mean lum of the px --far's first to last px out. Printed for each still:
lines read, rim less skin at the mean and the middle over the lines, the most of the near px less skin (mean over lines), the mean skin lum,
and the lines where rim less skin is over 10 lum. Also told: the mean lum at each px out from the edge (2 px inside the hair to the far's last
px), the lightest px between the edge and the far px less skin (mean over lines) and how far out it stands (middle). No bar is set here (the lead's: his file's own reading on the same tree less a quarter).
--texels: tools/px_colour_texels.py's json of the same still (its box must hold the near and far px): the colour picture's own texel under each near and
far px (and each px 1 to 8 out) by the still's record: the texels' mean lum (the picture's own values, no light), near less far, and the kinds of the rows.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image

def read(path, box, a, lumPath=None, texPath=None):
    im = np.asarray(Image.open(path).convert('RGB')).astype(float); L = im @ np.array([0.2126, 0.7152, 0.0722]); x0, y0, x1, y1 = box
    hair = L < a.hairLum; skin = (im[..., 0] > 110) & (im[..., 0] - im[..., 2] > 30) & (im[..., 1] > 90); n0, n1 = a.near; f0, f1 = a.far; sg = -1 if a.side == 'left' else 1; rows = []
    if lumPath: im2 = np.asarray(Image.open(lumPath).convert('RGB')).astype(float); L2 = im2 @ np.array([0.2126, 0.7152, 0.0722])      # the edges and the hair and skin px stay the whole still's; the lum told is the other still's
    else: L2 = L; im2 = im
    for y in range(y0, y1):
        xs = range(x0, x1) if a.side == 'left' else range(x1 - 1, x0 - 1, -1)
        for x in xs:
            if not hair[y, x]: continue
            back = [x - sg * k for k in range(0, 3)]; far = [x + sg * k for k in range(f0, f1 + 1)]; near = [x + sg * k for k in range(n0, n1 + 1)]
            if min(far + back) < 0 or max(far + back) >= L.shape[1]: break
            if hair[y, back].all() and skin[y, far].all() and not hair[y, near].any():
                rows.append((y, x, float(L2[y, near].mean()), float(L2[y, near].max()), float(L2[y, far].mean())))
            break
    r = np.array(rows) if rows else np.zeros((0, 5)); d = r[:, 2] - r[:, 4]; L = L2
    rgb = lambda k0, k1: [round(float(v), 1) for v in np.mean([im2[int(y), int(x) + sg * k] for y, x in r[:, :2] for k in range(k0, k1 + 1)], axis=0)] if len(r) else None      # mean colour of the px k0 to k1 out, over the lines
    prof = [round(float(np.mean([L[int(y), int(x) + sg * k] for y, x in r[:, :2]])), 1) for k in range(-2, f1 + 1)] if len(r) else None      # mean lum by px out from the edge, -2 (hair) to the far's last
    mostAt = [int(np.argmax([L[int(y), int(x) + sg * k] for k in range(n0, f0)])) + n0 for y, x in r[:, :2]] if len(r) else []
    tex = None
    if texPath and len(r):                                       # the colour picture's own texels under the same px (tools/px_colour_texels.py's json of the same still)
        tj = json.load(open(texPath)); q = {(v['x'], v['y']): v for v in tj['px'] if 'texel' in v}; lm = lambda c: float(np.array(c, float) @ [0.2126, 0.7152, 0.0722])
        def at(k0, k1):
            vs = [q.get((int(x) + sg * k, int(y))) for y, x in r[:, :2] for k in range(k0, k1 + 1)]; got = [v for v in vs if v is not None]; kinds = {}
            for v in got: kinds[v['kind']] = kinds.get(v['kind'], 0) + 1
            return {'px': len(vs), 'pxWithARow': len(got), 'byKindOfRow': kinds, 'texelLum_mean': round(float(np.mean([lm(v['texelRgb']) for v in got])), 2) if got else None,
                    'texelRgb_mean': [round(float(c), 1) for c in np.mean([v['texelRgb'] for v in got], axis=0)] if got else None}
        tex = {'from': os.path.basename(texPath), 'head': tj['head'], 'headSha256': tj['headSha256'], 'colourPicture': tj['colourPicture'], 'near': at(n0, n1), 'far': at(f0, f1), 'byPxOut_1To8': [at(k, k) for k in range(1, 9)]}
        tex['texelLum_nearLessFar'] = round(tex['near']['texelLum_mean'] - tex['far']['texelLum_mean'], 2) if tex['near']['texelLum_mean'] is not None and tex['far']['texelLum_mean'] is not None else None
    return {'colourTexels': tex, 'still': os.path.basename(path), 'stillSha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'lumReadOn': (os.path.basename(os.path.dirname(lumPath)) + '/' + os.path.basename(lumPath)) if lumPath else None, 'lumReadOnSha256': hashlib.sha256(open(lumPath, 'rb').read()).hexdigest() if lumPath else None, 'linesRead': int(len(r)), 'linesOfTheBox': int(y1 - y0), 'meanRgb_near': rgb(n0, n1), 'meanRgb_far': rgb(f0, f1), 'meanRgbByPxOut_1To8': [rgb(k, k) for k in range(1, 9)] if len(r) else None,
            'rimLessSkin_mean': round(float(d.mean()), 2) if len(r) else None, 'rimLessSkin_middle': round(float(np.median(d)), 2) if len(r) else None,
            'mostOfTheNearPxLessSkin_mean': round(float((r[:, 3] - r[:, 4]).mean()), 2) if len(r) else None, 'skinLum_mean': round(float(r[:, 4].mean()), 2) if len(r) else None,
            'rimLum_mean': round(float(r[:, 2].mean()), 2) if len(r) else None, 'linesWhereRimLessSkinIsOver10': int((d > 10).sum()), 'edgeX_least_most': [int(r[:, 1].min()), int(r[:, 1].max())] if len(r) else None,
            'linesY_first_last': [int(r[:, 0].min()), int(r[:, 0].max())] if len(r) else None,
            'meanLumByPxOutFromTheEdge_minus2ToFarsLast': prof, 'lightestPxBeforeTheFar_pxOut_middle': float(np.median(mostAt)) if mostAt else None,
            'lightestPxBeforeTheFarLessSkin_mean': round(float(np.mean([max(L[int(y), int(x) + sg * k] for k in range(n0, f0)) for y, x in r[:, :2]]) - r[:, 4].mean()), 2) if len(r) else None}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--side', default='left', choices=['left', 'right']); ap.add_argument('--hairLum', type=float, default=60)
    ap.add_argument('--near', default='1,3'); ap.add_argument('--far', default='8,14'); ap.add_argument('--lumFrom'); ap.add_argument('--texels'); ap.add_argument('--json'); a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; a.near = [int(v) for v in a.near.split(',')]; a.far = [int(v) for v in a.far.split(',')]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/front_rim_row.py', 'box': box, 'skinLiesTo': a.side, 'hairPx': 'lum under %g' % a.hairLum, 'skinPx': 'red over 110, red less blue over 30, green over 90', 'nearPxOut': a.near, 'farPxOut': a.far, 'stills': {}}
    lf = dict(kv.split('=', 1) for kv in a.lumFrom.split(',')) if a.lumFrom else {}
    tf = dict(kv.split('=', 1) for kv in a.texels.split(',')) if a.texels else {}
    for kv in a.stills.split(','):
        n, p = kv.split('=', 1); s = read(p, box, a, lf.get(n), tf.get(n)); out['stills'][n] = s; print(n, '|', {k: s[k] for k in s if k not in ('still', 'stillSha256')})
    if 'his' in out['stills'] and out['stills']['his']['rimLessSkin_mean'] is not None:
        h = out['stills']['his']['rimLessSkin_mean']; out['hisLessAQuarter'] = round(0.75 * h, 2)
        for n, s in out['stills'].items():
            if n != 'his' and s['rimLessSkin_mean'] is not None: s['overHisLessAQuarter'] = bool(s['rimLessSkin_mean'] >= 0.75 * h)
        print('his less a quarter', out['hisLessAQuarter'], {n: s.get('overHisLessAQuarter') for n, s in out['stills'].items() if n != 'his'})
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
