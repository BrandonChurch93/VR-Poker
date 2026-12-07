#!/usr/bin/env python3
"""Does the normals' lean beside the hair carry the rim of row RM? A RECKONING, not a draw.

  python3 -B rim_light_by_normals.py --whole his=still.png,name=still.png --noShine his=..,name=.. --normals his=..,name=.. --texels his=px.json,name=px.json
        --box x0,y0,x1,y1 [--near 2,4] [--far 8,14] [--fitFrom 5] [--json out.json]

For every skin px of the texels' box that stands at least --fitFrom px from any hair px on its line (skin and hair as tools/front_rim_row.py says them, on the
whole still), the light is taken as the plain light's still's lum over the lum of the colour picture between its four texels there (tools/px_colour_texels.py).
One straight rule is fitted over those px of ALL the stills together: light = c0 + c1 R + c2 G + c3 B of the normals' still (0 to 255). The normals' still's colours are the page's grade of
0.5 + 0.5 n, so the rule is one on the still's own colours and tells no degrees. Told: the rule, how much
of the light's spread it carries (R squared) for all and for each still, and then, on row RM's own lines and px (front_rim_row.read's edges), for each still:
the light as measured near and far, the light the rule gives from the normals near and far, and near less far of both; and the same with each still's near
normals swapped for the other's (what his lean would give on the other head's far light). The near px are NOT in the fit when --fitFrom is over --near's last.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
W = np.array([0.2126, 0.7152, 0.0722])

def main():
    ap = argparse.ArgumentParser()
    for k in ('whole', 'noShine', 'normals', 'texels', 'box'): ap.add_argument('--' + k, required=True)
    ap.add_argument('--near', default='2,4'); ap.add_argument('--far', default='8,14'); ap.add_argument('--fitFrom', type=int, default=5); ap.add_argument('--hairLum', type=float, default=60); ap.add_argument('--json'); a = ap.parse_args()
    box = [int(v) for v in a.box.split(',')]; n0, n1 = [int(v) for v in a.near.split(',')]; f0, f1 = [int(v) for v in a.far.split(',')]; d = lambda s: dict(kv.split('=', 1) for kv in s.split(','))
    wh, ns, nm, tx = d(a.whole), d(a.noShine), d(a.normals), d(a.texels); D = {}; X = []; Y = []; who = []
    for n in wh:
        im = np.asarray(Image.open(wh[n]).convert('RGB')).astype(float); L = im @ W; hair = L < a.hairLum; skin = (im[..., 0] > 110) & (im[..., 0] - im[..., 2] > 30) & (im[..., 1] > 90)
        S = np.asarray(Image.open(ns[n]).convert('RGB')).astype(float) @ W; N = np.asarray(Image.open(nm[n]).convert('RGB')).astype(float); tj = json.load(open(tx[n])); bx = tj['box']
        C = np.full(L.shape, np.nan)
        for q in tj['px']:
            if 'colourBetweenTexels_luma' in q: C[q['y'], q['x']] = q['colourBetweenTexels_luma']
        k = a.fitFrom; hh = hair.copy()
        for s in range(1, k):
            hh[:, s:] |= hair[:, :-s]; hh[:, :-s] |= hair[:, s:]
        ok = skin & ~hh & ~np.isnan(C) & (C > 100); ys, xs = np.nonzero(ok); X.append(N[ys, xs]); Y.append(S[ys, xs] / C[ys, xs]); who += [n] * len(ys)
        edges = []
        for y in range(box[1], box[3]):                          # front_rim_row.read's own edge: the first hair px from the left with 3 hair px behind, skin on all far px, no hair on the near px
            for x in range(box[0], box[2]):
                if not hair[y, x]: continue
                if x - f1 >= 0 and hair[y, x:x + 3].all() and skin[y, x - f1:x - f0 + 1].all() and not hair[y, x - n1:x - n0 + 1].any(): edges.append((y, x))
                break
        D[n] = dict(S=S, N=N, C=C, edges=edges, fitPx=int(len(ys)), sha={'whole': hashlib.sha256(open(wh[n], 'rb').read()).hexdigest(), 'noShine': hashlib.sha256(open(ns[n], 'rb').read()).hexdigest(), 'normals': hashlib.sha256(open(nm[n], 'rb').read()).hexdigest()}, head=tj['headSha256'])
    X = np.concatenate(X); Y = np.concatenate(Y); who = np.array(who); A = np.c_[np.ones(len(X)), X]; c, *_ = np.linalg.lstsq(A, Y, rcond=None); r2 = lambda m: round(float(1 - ((Y[m] - A[m] @ c) ** 2).sum() / ((Y[m] - Y[m].mean()) ** 2).sum()), 3)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rim_light_by_normals.py', 'box': box, 'near': [n0, n1], 'far': [f0, f1], 'fitFromPxOffHair': a.fitFrom, 'rule_c0_cR_cG_cB': [round(float(v), 5) for v in c], 'rSquared_all': r2(np.ones(len(Y), bool)),
           'normalsOfTheFitPx_least_most_RGB': [[float(v) for v in X.min(0)], [float(v) for v in X.max(0)]], 'stills': {}}
    for n, q in D.items():
        e = q['edges']; pick = lambda arr, k0, k1: np.array([[arr[y, x - k] for k in range(k0, k1 + 1)] for y, x in e]); o = {'headSha256': q['head'], 'stillsSha256': q['sha'], 'fitPx': q['fitPx'], 'rSquared': r2(who == n), 'lines': len(e)}
        for nm_, (k0, k1) in (('near', (n0, n1)), ('far', (f0, f1))):
            Cc = pick(q['C'], k0, k1); Ss = pick(q['S'], k0, k1); Nn = pick(q['N'], k0, k1); g = ~np.isnan(Cc) & (Cc > 0); o[nm_] = {'px': int(g.sum()), 'light_measured': round(float((Ss[g] / Cc[g]).mean()), 4),
                'light_byTheRule': round(float((np.c_[np.ones(g.sum()), Nn[g]] @ c).mean()), 4), 'normals_mean': [round(float(v), 1) for v in Nn[g].mean(0)], 'colour_mean': round(float(Cc[g].mean()), 2), 'plainLum_mean': round(float(Ss[g].mean()), 2)}
        o['nearOverFar_measured'] = round(o['near']['light_measured'] / o['far']['light_measured'], 4); o['nearOverFar_byTheRule'] = round(o['near']['light_byTheRule'] / o['far']['light_byTheRule'], 4); out['stills'][n] = o
    names = list(D)
    for n in names:                                              # the other still's near normals put on this still's far light and near colour: the rim it would then read, in lum
        for m in names:
            if m == n: continue
            o = out['stills'][n]; om = out['stills'][m]; gain = om['nearOverFar_byTheRule'] / o['nearOverFar_byTheRule']
            o['withTheNearLeanOf_' + m] = {'nearOverFar_byTheRule': om['nearOverFar_byTheRule'], 'plainLumNear_reckoned': round(o['near']['plainLum_mean'] * gain, 2), 'rimLessSkin_reckoned': round(o['near']['plainLum_mean'] * gain - o['far']['plainLum_mean'], 2),
                                           'rimLessSkin_asItStands': round(o['near']['plainLum_mean'] - o['far']['plainLum_mean'], 2)}
    for k in ('rule_c0_cR_cG_cB', 'rSquared_all', 'normalsOfTheFitPx_least_most_RGB'): print(k, out[k])
    for n, o in out['stills'].items(): print(n, '|', {k: o[k] for k in o if k not in ('stillsSha256', 'headSha256')})
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
