#!/usr/bin/env python3
"""ROW XB (the crown's ripple, by blocks): tools/crown_along_share.py's along share read block by block, so that a ripple in one dim place is not
drowned by the whole box's strong combed strands (row X weighs every px by its slope's strength and reads the whole box as one number).

  python3 -B crown_ripple_blocks.py --stills his=still.png,name=still.png[,...] --box x0,y0,x1,y1 [--block 16] [--json out.json] [--fine 1.0] [--broad 10] [--hairLum 100] [--hairRed 140]

Hair px, lum's slope and the strands' way: as crown_along_share.py (the same lines). The box is cut into blocks of --block px; a block is read where at least
half its px are hair. For each block: alongShare = sum (slope . strandsWay)^2 / sum |slope|^2 over its hair px.
Printed for each still: blocks read; the blocks' along share at the middle, the 90th hundredth and the most; and, where a still named `his` is given,
the blocks over his file's own most and over his 90th hundredth, with the box of the still that the blocks over his most cover. No bar is set here.
"""
import sys, os, json, argparse, hashlib
import numpy as np
import scipy.ndimage as nd
from PIL import Image

def read(path, box, a):
    im = np.asarray(Image.open(path).convert('RGB')).astype(float); x0, y0, x1, y1 = box; pad = int(4 * a.broad); X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(im.shape[1], x1 + pad), min(im.shape[0], y1 + pad)
    c = im[Y0:Y1, X0:X1]; L = c @ np.array([0.2126, 0.7152, 0.0722]); hair = (L < a.hairLum) & (c[..., 0] < a.hairRed); hair = nd.binary_erosion(hair, iterations=3)
    gx = nd.gaussian_filter(L, a.fine, order=(0, 1)); gy = nd.gaussian_filter(L, a.fine, order=(1, 0)); w = hair.astype(float)
    jxx, jxy, jyy = [nd.gaussian_filter(v * w, a.broad) for v in (gx * gx, gx * gy, gy * gy)]; th = 0.5 * np.arctan2(2 * jxy, jxx - jyy); tx, ty = -np.sin(th), np.cos(th)
    e = gx * gx + gy * gy; al = (gx * tx + gy * ty) ** 2; blocks = []
    for by in range(y0, y1 - a.block + 1, a.block):
        for bx in range(x0, x1 - a.block + 1, a.block):
            s = (slice(by - Y0, by - Y0 + a.block), slice(bx - X0, bx - X0 + a.block)); m = hair[s]
            if m.sum() * 2 < a.block * a.block: continue
            blocks.append((bx, by, float(al[s][m].sum() / max(e[s][m].sum(), 1e-12)), float(L[s][m].mean())))
    return {'still': os.path.basename(path), 'stillSha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'blocks': blocks}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--block', type=int, default=16); ap.add_argument('--json'); ap.add_argument('--fine', type=float, default=1.0)
    ap.add_argument('--broad', type=float, default=10.0); ap.add_argument('--hairLum', type=float, default=100); ap.add_argument('--hairRed', type=float, default=140); a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/crown_ripple_blocks.py', 'box': box, 'blockPx': a.block, 'finePx': a.fine, 'broadPx': a.broad, 'hairPx': 'lum under %g and red under %g, worn in 3 px; a block is read where half its px or more are hair' % (a.hairLum, a.hairRed), 'stills': {}}
    R = {}
    for kv in a.stills.split(','):
        n, p = kv.split('=', 1); R[n] = read(p, box, a)
    hm = h90 = None
    if 'his' in R: v = np.array([b[2] for b in R['his']['blocks']]); hm = float(v.max()); h90 = float(np.percentile(v, 90))
    for n, r in R.items():
        v = np.array([b[2] for b in r['blocks']]); s = {'still': r['still'], 'stillSha256': r['stillSha256'], 'blocksRead': int(len(v)), 'alongShare_middle': round(float(np.median(v)), 4), 'alongShare_90th': round(float(np.percentile(v, 90)), 4), 'alongShare_most': round(float(v.max()), 4)}
        if hm is not None:
            ov = [b for b in r['blocks'] if b[2] > hm]; s['blocksOverHisMost'] = len(ov); s['blocksOverHis90th'] = int((v > h90).sum()); s['hisMost'] = round(hm, 4); s['his90th'] = round(h90, 4)
            s['boxOfTheBlocksOverHisMost'] = [min(b[0] for b in ov), min(b[1] for b in ov), max(b[0] for b in ov) + a.block, max(b[1] for b in ov) + a.block] if ov else None
            s['blocksOverHisMost_x_y_share_meanLum'] = [[b[0], b[1], round(b[2], 4), round(b[3], 1)] for b in sorted(ov, key=lambda b: -b[2])[:40]]
        out['stills'][n] = s; print(n, '|', {k: s[k] for k in s if k not in ('still', 'stillSha256', 'blocksOverHisMost_x_y_share_meanLum')})
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
