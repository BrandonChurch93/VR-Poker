#!/usr/bin/env python3
"""ROWS ST (the stem before the ear at 1x, B2318 (6) and (7)): its lum, the pale rim at its front edge and under its foot, and its length, in a box of a 1x still.

  python3 -B stem_1x_rows.py --stills his=still.png,name=still.png[,...] --box x0,y0,x1,y1 [--hairLum 60] [--near 1,2] [--far 5,9] [--json out.json]

Hair px: lum under --hairLum. Skin px: red over 110, red less blue over 30, green over 90 (tools/front_rim_row.py's own words).
On each line y of the box: the front edge is the first hair px from the left with 2 more hair px behind it; the back edge is the last hair px of the line in
the box with 2 hair px before it. The SPAN of the line is every px from the front edge to the back edge, hair or not (his file's lit strands inside stay in).
STL (the stem's lum): over all span px of all lines: mean and middle lum, the share under lum 20, the share over lum 40, the px counted.
STF (the front rim): on the lines where the px --far's first to last out to the left of the front edge are all skin: mean lum of the px --near's first to
last out less the mean lum of the far px; mean and middle over the lines, the lines read, and the mean lum at each px out from 2 inside to the far's last.
STB (the rim under the foot): on each column x of the box the foot is the lowest hair px with 2 hair px above it whose px --far's first to last below are all
skin: mean lum of the near px below less the far px below; mean and middle over the columns, the columns read, the mean lum 1 to 3 px below the foot.
STN (the length): the lowest line of the box that has a span of 3 px or more (the foot's line y), and the same less his file's.
--footWithin n (added after the first reading): STB reads only the columns whose lowest hair px lies within n px of the foot's line (STN's), so the slanted
back edge by the ear is left out. No bar is set here.
A still given as name=part.png@lit.png (added for STL by parts): the edges, spans, hair and skin px are lit.png's; every lum told is part.png's at the same px
(a still of the same frame drawn with tools/game_three_views.mjs --part noShine or noPlain).
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image

def read(path, box, a):
    part = None
    if '@' in path: part, path = path.split('@', 1)      # name=part.png@lit.png: edges, spans and skin from lit.png; every lum told is part.png's at the same px
    im = np.asarray(Image.open(path).convert('RGB')).astype(float); L = im @ np.array([0.2126, 0.7152, 0.0722]); x0, y0, x1, y1 = box
    hair = L < a.hairLum; skin = (im[..., 0] > 110) & (im[..., 0] - im[..., 2] > 30) & (im[..., 1] > 90); n0, n1 = a.near; f0, f1 = a.far
    span = []; front = []; footY = None; Lw = L
    if part: L = np.asarray(Image.open(part).convert('RGB')).astype(float) @ np.array([0.2126, 0.7152, 0.0722])      # hair and skin above were set from the lit still already
    for y in range(y0, y1):
        h = hair[y, x0:x1]; run = h[:-2] & h[1:-1] & h[2:]; ix = np.nonzero(run)[0]
        if not len(ix): continue
        xf = x0 + int(ix[0]); xb = x0 + int(ix[-1]) + 2
        if xb - xf + 1 >= 3: footY = y
        span.extend(L[y, xf:xb + 1].tolist())
        if xf - f1 >= 0 and skin[y, xf - f1:xf - f0 + 1].all():
            front.append((y, xf, float(L[y, xf - n1:xf - n0 + 1].mean()), float(L[y, xf - f1:xf - f0 + 1].mean())))
    foot = []
    for x in range(x0, x1):
        h = hair[y0:y1, x]; run = h[:-2] & h[1:-1] & h[2:]; iy = np.nonzero(run)[0]
        if not len(iy): continue
        yb = y0 + int(iy[-1]) + 2
        if yb + f1 < L.shape[0] and skin[yb + f0:yb + f1 + 1, x].all():
            foot.append((x, yb, float(L[yb + n0:yb + n1 + 1, x].mean()), float(L[yb + f0:yb + f1 + 1, x].mean()), float(L[yb + 1:yb + 4, x].mean())))
    if a.footWithin is not None and footY is not None: foot = [f for f in foot if abs(f[1] - footY) <= a.footWithin]      # only the columns that end at the foot itself, not at the slanted back edge by the ear
    s = np.array(span); fr = np.array(front) if front else np.zeros((0, 4)); ft = np.array(foot) if foot else np.zeros((0, 5)); r2 = lambda v: round(float(v), 2)
    return {'lumReadOn': (os.path.basename(os.path.dirname(part)) + '/' + os.path.basename(part)) if part else None, 'lumReadOnSha256': hashlib.sha256(open(part, 'rb').read()).hexdigest() if part else None, 'still': os.path.basename(path), 'stillSha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(),
            'STL': {'spanPx': int(len(s)), 'lum_mean': r2(s.mean()) if len(s) else None, 'lum_middle': r2(np.median(s)) if len(s) else None, 'shareUnderLum20': round(float((s < 20).mean()), 4) if len(s) else None, 'shareOverLum40': round(float((s > 40).mean()), 4) if len(s) else None},
            'STF': {'linesRead': int(len(fr)), 'rimLessSkin_mean': r2((fr[:, 2] - fr[:, 3]).mean()) if len(fr) else None, 'rimLessSkin_middle': r2(np.median(fr[:, 2] - fr[:, 3])) if len(fr) else None, 'rimLum_mean': r2(fr[:, 2].mean()) if len(fr) else None, 'skinLum_mean': r2(fr[:, 3].mean()) if len(fr) else None,
                    'linesY_first_last': [int(fr[:, 0].min()), int(fr[:, 0].max())] if len(fr) else None,
                    'meanLumByPxOut_2InsideToFarsLast': [r2(np.mean([L[int(y), int(x) - k] for y, x in fr[:, :2]])) for k in range(-2, f1 + 1)] if len(fr) else None},
            'STB': {'columnsRead': int(len(ft)), 'rimLessSkin_mean': r2((ft[:, 2] - ft[:, 3]).mean()) if len(ft) else None, 'rimLessSkin_middle': r2(np.median(ft[:, 2] - ft[:, 3])) if len(ft) else None, 'lum1To3PxBelowTheFoot_mean': r2(ft[:, 4].mean()) if len(ft) else None,
                    'skinLum_mean': r2(ft[:, 3].mean()) if len(ft) else None, 'columnsX_first_last': [int(ft[:, 0].min()), int(ft[:, 0].max())] if len(ft) else None, 'footY_least_most': [int(ft[:, 1].min()), int(ft[:, 1].max())] if len(ft) else None},
            'STN': {'footsLineY': footY}}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--hairLum', type=float, default=60)
    ap.add_argument('--near', default='1,2'); ap.add_argument('--far', default='5,9'); ap.add_argument('--footWithin', type=int); ap.add_argument('--json'); a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; a.near = [int(v) for v in a.near.split(',')]; a.far = [int(v) for v in a.far.split(',')]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/stem_1x_rows.py', 'box': box, 'hairPx': 'lum under %g' % a.hairLum, 'skinPx': 'red over 110, red less blue over 30, green over 90', 'nearPxOut': a.near, 'farPxOut': a.far, 'footWithin': a.footWithin, 'stills': {}}
    for kv in a.stills.split(','):
        n, p = kv.split('=', 1); s = read(p, box, a); out['stills'][n] = s
    hy = out['stills'].get('his', {}).get('STN', {}).get('footsLineY')
    for n, s in out['stills'].items():
        s['STN']['lessHis_px'] = (s['STN']['footsLineY'] - hy) if hy is not None and s['STN']['footsLineY'] is not None else None
        print(n, '| STL', s['STL'], '| STF', {k: s['STF'][k] for k in ('linesRead', 'rimLessSkin_mean', 'rimLessSkin_middle', 'rimLum_mean', 'skinLum_mean')}, '| STB', s['STB'], '| STN', s['STN'])
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
