#!/usr/bin/env python3
"""ROW X (the cross on the crown): of the light's change over the hair in a box of a still, the share that runs ALONG the strands.
Combed strands change across themselves and little along; beads, a weave or a cross change along them as well.

  python3 -B crown_along_share.py --stills name=still.png[,name=still.png...] --box x0,y0,x1,y1 [--json out.json] [--fine 1.0] [--broad 10] [--hairLum 100] [--hairRed 140]

Hair px: lum under --hairLum and red under --hairRed, the mask worn in by 3 px (the outline is left out). Lum's slope is read with a bell of --fine px.
The strands' way at each px is the weaker axis of the slopes' tensor gathered with a bell of --broad px over the hair. Printed for each still:
alongShare = sum (slope . strandsWay)^2 / sum |slope|^2 over the hair px; the same over the px whose broad tensor is plainly one-way (its two axes 2 to 1 or more);
the fine tensor's (bell 2.5 px) one-wayness (l1 - l2) / (l1 + l2), mean weighed by the slope's strength; the hair px read.

A still given as name=part.png@lit.png (added for SB2 by parts: stills drawn with --part normals or normalsShape, whose colour is a normal and not a light):
the hair px, the strands' way and the one-wayness are taken from lit.png (the same frame's lit still) as above; the SLOPE is part.png's own, of each of its three
8-bit numbers, their squares summed. alongShare is then the share of the NORMAL's change that runs along the strands the lit still shows. The page's grade lies on
a normals still (tools/normals_still_angle.py); it is NOT undone here, so the share is of the graded numbers. Without @ the tool does what it did.
"""
import sys, os, json, argparse, hashlib
import numpy as np
import scipy.ndimage as nd
from PIL import Image

def read(path, box, a):
    part = None
    if '@' in path: part, path = path.split('@', 1)
    im = np.asarray(Image.open(path).convert('RGB')).astype(float); x0, y0, x1, y1 = box; pad = int(4 * a.broad); X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(im.shape[1], x1 + pad), min(im.shape[0], y1 + pad)
    c = im[Y0:Y1, X0:X1]; L = c @ np.array([0.2126, 0.7152, 0.0722]); hair = (L < a.hairLum) & (c[..., 0] < a.hairRed); hair = nd.binary_erosion(hair, iterations=3)
    gx = nd.gaussian_filter(L, a.fine, order=(0, 1)); gy = nd.gaussian_filter(L, a.fine, order=(1, 0)); w = hair.astype(float)
    T = lambda s: [nd.gaussian_filter(v * w, s) for v in (gx * gx, gx * gy, gy * gy)]
    jxx, jxy, jyy = T(a.broad); th = 0.5 * np.arctan2(2 * jxy, jxx - jyy); tx, ty = -np.sin(th), np.cos(th)                 # th: the strong axis (across the strands); the strands' way is square to it
    d = np.sqrt((jxx - jyy) ** 2 + 4 * jxy ** 2); l1 = (jxx + jyy + d) / 2; l2 = (jxx + jyy - d) / 2; oneway = l1 >= 2 * np.maximum(l2, 1e-12)
    fxx, fxy, fyy = T(2.5); fd = np.sqrt((fxx - fyy) ** 2 + 4 * fxy ** 2); fc = fd / np.maximum(fxx + fyy, 1e-12)
    inb = np.zeros_like(hair); inb[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = True; m = hair & inb; e = gx * gx + gy * gy; al = (gx * tx + gy * ty) ** 2; mo = m & oneway
    if part:
        pc = np.asarray(Image.open(part).convert('RGB')).astype(float)[Y0:Y1, X0:X1]; e = 0; al = 0
        for k in range(3): px_ = nd.gaussian_filter(pc[..., k], a.fine, order=(0, 1)); py_ = nd.gaussian_filter(pc[..., k], a.fine, order=(1, 0)); e = e + px_ * px_ + py_ * py_; al = al + (px_ * tx + py_ * ty) ** 2
    where = {}
    if a.where:      # B2361, the px of SB2 with no plain way: where they lie and what they carry; and where in the box the change along the strands lies
        os.makedirs(a.where, exist_ok=True); no = m & ~oneway; ys, xs = np.nonzero(no); band = lambda sel: round(float(al[sel].sum() / max(e[sel].sum(), 1e-12)), 4) if sel.any() else None
        yy, xx = np.mgrid[0:hair.shape[0], 0:hair.shape[1]]; yy = yy + Y0; xx = xx + X0
        where = {'pxWithNoPlainWay': int(no.sum()), 'theirBox_x0_y0_x1_y1': [int(xs.min()) + X0, int(ys.min()) + Y0, int(xs.max()) + X0 + 1, int(ys.max()) + Y0 + 1] if len(xs) else None,
                 'theirShareOfTheBoxsChangeAlong': round(float(al[no].sum() / max(al[m].sum(), 1e-12)), 4), 'theirShareOfTheBoxsWholeChange': round(float(e[no].sum() / max(e[m].sum(), 1e-12)), 4), 'theirAlongShare': band(no), 'theirMeanLum': round(float(L[no].mean()), 2) if no.any() else None,
                 'theirCountByBandOf10Lines': {str(y): int((no & (yy >= y) & (yy < y + 10)).sum()) for y in range(y0, y1, 10)}, 'theirCountByBandOf10Columns': {str(x): int((no & (xx >= x) & (xx < x + 10)).sum()) for x in range(x0, x1, 10)},
                 'alongShareByBandOf10Lines': {str(y): [band(m & (yy >= y) & (yy < y + 10)), int((m & (yy >= y) & (yy < y + 10)).sum())] for y in range(y0, y1, 10)},
                 'alongShareByBandOf10Columns': {str(x): [band(m & (xx >= x) & (xx < x + 10)), int((m & (xx >= x) & (xx < x + 10)).sum())] for x in range(x0, x1, 10)},
                 'shareOfTheBoxsChangeAlongByBandOf10Lines': {str(y): round(float(al[m & (yy >= y) & (yy < y + 10)].sum() / max(al[m].sum(), 1e-12)), 4) for y in range(y0, y1, 10)}}
        k = 6; crop = c[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0].copy(); nb = no[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]; big = np.repeat(np.repeat(crop, k, 0), k, 1); nbig = np.repeat(np.repeat(nb, k, 0), k, 1)
        edge = nbig & ~nd.binary_erosion(nbig, iterations=1); big[edge] = (0, 255, 0); f = os.path.join(a.where, '%s.noPlainWay.x%d.png' % (os.path.basename(path).split('.rough')[0], k)); Image.fromarray(np.clip(big, 0, 255).astype(np.uint8)).save(f); where['painted'] = os.path.basename(f); where['paintedHow'] = 'the box made %d times larger (nearest), the px with no plain way outlined green' % k
    return {**({'where': where} if where else {}), 'still': os.path.basename(path), 'stillSha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), **({'slopeOf': os.path.basename(part), 'slopeOfSha256': hashlib.sha256(open(part, 'rb').read()).hexdigest(), 'slopeOfFolder': os.path.basename(os.path.dirname(part))} if part else {}), 'hairPx': int(m.sum()), 'alongShare': round(float(al[m].sum() / max(e[m].sum(), 1e-12)), 4),
            'hairPxWhereTheWayIsPlain': int(mo.sum()), 'alongShare_whereTheWayIsPlain': round(float(al[mo].sum() / max(e[mo].sum(), 1e-12)), 4), 'fineOneWayness_weighedMean': round(float((fc[m] * e[m]).sum() / max(e[m].sum(), 1e-12)), 4),
            'meanSlopeStrength': round(float(np.sqrt(e[m]).mean()), 3)}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json'); ap.add_argument('--fine', type=float, default=1.0); ap.add_argument('--broad', type=float, default=10.0)
    ap.add_argument('--hairLum', type=float, default=100); ap.add_argument('--hairRed', type=float, default=140); ap.add_argument('--where', help='a folder: for each still, where the px with no plain way lie (count, box, bands of 10 lines and columns, what share of the change along the strands they carry), the along share by bands, and a painted crop'); a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/crown_along_share.py', 'box': box, 'finePx': a.fine, 'broadPx': a.broad, 'hairPx': 'lum under %g and red under %g, worn in 3 px' % (a.hairLum, a.hairRed), 'stills': {}}
    for kv in a.stills.split(','):
        n, p = kv.split('=', 1); out['stills'][n] = read(p, box, a); s = out['stills'][n]; print(n, '| alongShare', s['alongShare'], '| where the way is plain', s['alongShare_whereTheWayIsPlain'], 'on', s['hairPxWhereTheWayIsPlain'], 'of', s['hairPx'], 'px | fine one-wayness', s['fineOneWayness_weighedMean'], '| slope', s['meanSlopeStrength'])
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
