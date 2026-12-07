#!/usr/bin/env python3
"""The rows' lum bounds as SHARES between hair's and skin's lum (B2318 (3), Vince), in place of constants set on another tree.

  python3 -B lum_bounds_share.py --ref his.unpatched.png --refBox x0,y0,x1,y1 --stills name=still.png[,...] --box x0,y0,x1,y1 [--consts 40,60,105,140] [--json out.json]

Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values (the lum of rows GD, RS, HD and HO).
WHERE HAIR AND SKIN LIE on a still, with no bound given: over the px of a box that holds the hairline (hair above, skin below, nothing else), the split of the
lum's histogram that parts it into two classes with the most spread between them (Otsu's, on whole lum steps 0 to 255); hair's lum H = the middle lum of the
px under the split, skin's lum S = the middle lum of the px at or over it. Told too: the split, the px on each side, the tenth and ninetieth lum of each side.
THE SHARE of a constant c on the still it was set on (--ref, in --refBox): (c - H0) / (S0 - H0).
THE BOUND on another still: H + share * (S - H), H and S read on THAT still in --box. A bound is a real number; a row compares lum with it as it did with the constant.
Rows that take it: tools/edge_half_dark_mo2.py, edge_half_dark_columns.py, dent_glint_row.py, skin_streak_row.py, each by --shares ref.png:x0,y0,x1,y1 --hairSkinBox x0,y0,x1,y1.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
LUMW = np.array([0.299, 0.587, 0.114])

def hair_skin(path, box):
    x0, y0, x1, y1 = box; L = (np.asarray(Image.open(path).convert('RGB')).astype(float)[y0:y1, x0:x1] @ LUMW).ravel()
    h = np.bincount(np.clip(np.floor(L), 0, 255).astype(int), minlength=256).astype(float); p = h / h.sum(); w = np.cumsum(p); mu = np.cumsum(p * np.arange(256)); mt = mu[-1]
    with np.errstate(divide='ignore', invalid='ignore'): sb = (mt * w - mu) ** 2 / (w * (1 - w))
    sb[~np.isfinite(sb)] = -1; t = int(np.argmax(sb)) + 1; lo = L[L < t]; hi = L[L >= t]
    return {'box': list(box), 'split': t, 'hairPx': int(len(lo)), 'skinPx': int(len(hi)), 'H': round(float(np.median(lo)), 2), 'S': round(float(np.median(hi)), 2),
            'hair_10th_90th': [round(float(v), 1) for v in np.percentile(lo, [10, 90])], 'skin_10th_90th': [round(float(v), 1) for v in np.percentile(hi, [10, 90])]}

def shares_of(ref, refBox, consts=(40, 60, 105, 140)):
    r = hair_skin(ref, refBox); return {c: (c - r['H']) / (r['S'] - r['H']) for c in consts}, r

def bounds_on(path, box, shares):
    r = hair_skin(path, box); return {c: r['H'] + s * (r['S'] - r['H']) for c, s in shares.items()}, r

def from_args(sharesArg, boxArg, consts=(40, 60, 105, 140)):
    """--shares ref.png:x0,y0,x1,y1 and --hairSkinBox x0,y0,x1,y1 -> a function still -> (bounds {const: lum}, what was read), and what to write in a json."""
    ref, rb = sharesArg.rsplit(':', 1); rb = [int(v) for v in rb.split(',')]; hb = [int(v) for v in boxArg.split(',')]; sh, r0 = shares_of(ref, rb, consts)
    told = {'tool': 'pipeline/look/bench/donnie_hair/tools/lum_bounds_share.py', 'ref': ref, 'refSha256': hashlib.sha256(open(ref, 'rb').read()).hexdigest(), 'refRead': r0, 'sharesOfTheConstants': {str(c): round(s, 4) for c, s in sh.items()}, 'hairSkinBoxOnEachStill': hb}
    def on(path):
        b, r = bounds_on(path, hb, sh); return b, {'read': r, 'bounds': {str(c): round(v, 2) for c, v in b.items()}}
    return on, told

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--ref', required=True); ap.add_argument('--refBox', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--consts', default='40,60,105,140'); ap.add_argument('--json'); a = ap.parse_args()
    consts = tuple(float(v) for v in a.consts.split(',')); on, told = from_args(a.ref + ':' + a.refBox, a.box, consts); told['stills'] = {}
    print('ref | H %.2f S %.2f split %d | shares' % (told['refRead']['H'], told['refRead']['S'], told['refRead']['split']), told['sharesOfTheConstants'])
    for kv in a.stills.split(','):
        n, p = kv.split('=', 1); b, t = on(p); t['stillSha256'] = hashlib.sha256(open(p, 'rb').read()).hexdigest(); told['stills'][n] = t
        print(n, '| H %.2f S %.2f split %d | hair px %d skin px %d | bounds' % (t['read']['H'], t['read']['S'], t['read']['split'], t['read']['hairPx'], t['read']['skinPx']), t['bounds'])
    if a.json: json.dump(told, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
