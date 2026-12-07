"""Rows SL and SH on the side hair (B1987 (4), Donnie): the lines counted going DOWN the side hair, and the px of shine, on stills of the game, against Brandon's
file's own numbers on its still of the same frame. A reading; nothing is made.

  python3 -B side_hair_rows.py --his his.png --stills 'name=still.png[,...]' --box x0,y0,x1,y1 --json out.json
        [--deep 4] [--shine 80] [--within 0.25] [--skinR 110] [--skinRB 30] [--skinG 90] [--shrink 2] [--hairRB 60] [--marks out.jpg]

Hair px: seat_hair_light.py's rule (NOT (r over --skinR and r - b over --skinRB and g over --skinG)) on the still's own 8-bit values, shrunk by --shrink px. Each
still is read on ITS OWN hair px of the box (the two heads' hair does not end at the same px), and every count is given per 100 or per 1,000 of them.
ADDED AFTER THE FIRST READ (every 1.0-roughness kind read the same 1,306 shine px: they were shaded skin and ear, g under 90, which that rule calls hair): a hair px
must also have r - b under --hairRB (60): the shaded skin and ear read r - b of 80 and more, the hair and its shine under 60. The first read's numbers are void.
Luma = 0.299 r + 0.587 g + 0.114 b, no smoothing.
A LINE CROSSED going down: a hair px whose luma is under the px two above and the px two below by --deep or more and is not over either of the px one above and
one below (the dark middle of a groove), all five being hair px; one is counted for each run of such px in a column. LINES PER 100 PX DOWN: the lines crossed in
all columns over the hair px read, times 100. The same going ACROSS (rows) is told beside, and the two's ratio (which way the lines lie).
EVENNESS: the gaps (px) between one line and the next down a column, pooled: their middle, and their spread over their mean (the smaller, the more even: grooves
ruled at one pitch); told beside, no bar.
SHINE PX: hair px with luma over --shine, per 1,000 hair px; and their count.
ROW SL (mine until the lead names a bar): the still's lines per 100 px down within --within (a quarter) of his file's.
ROW SH (mine until the lead names a bar): the still's shine px per 1,000 between half and twice his file's.
"""
import os, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--marks'); ap.add_argument('--levels', default='')
    ap.add_argument('--deep', type=float, default=4); ap.add_argument('--shine', type=float, default=80); ap.add_argument('--within', type=float, default=0.25)
    ap.add_argument('--skinR', type=float, default=110); ap.add_argument('--skinRB', type=float, default=30); ap.add_argument('--skinG', type=float, default=90); ap.add_argument('--shrink', type=int, default=2); ap.add_argument('--hairRB', type=float, default=60)
    a = ap.parse_args(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
    def lines(Y, m):
        """valleys going down the columns of Y on mask m: (count, gaps list, valley picture)"""
        v = np.zeros_like(m); ok = m[2:-2] & m[:-4] & m[4:] & m[1:-3] & m[3:-1]; c = Y[2:-2]
        v[2:-2] = ok & (c <= Y[:-4] - a.deep) & (c <= Y[4:] - a.deep) & (c <= Y[1:-3]) & (c <= Y[3:-1])
        start = v & ~np.vstack([np.zeros((1, v.shape[1]), bool), v[:-1]]); gaps = []
        for x in range(v.shape[1]):
            ys = np.where(start[:, x])[0]
            if len(ys) > 1: gaps.extend(np.diff(ys).tolist())
        return int(start.sum()), np.array(gaps, float), v
    def read(p):
        im = np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]; hair = ~((im[..., 0] > a.skinR) & (im[..., 0] - im[..., 2] > a.skinRB) & (im[..., 1] > a.skinG)) & (im[..., 0] - im[..., 2] < a.hairRB)
        m = nd.binary_erosion(hair, iterations=a.shrink) if a.shrink else hair; Y = im @ [0.299, 0.587, 0.114]; n = int(m.sum())
        down, gaps, v = lines(Y, m); across, gapsA, vA = lines(Y.T, m.T); sh = m & (Y > a.shine)
        r = p + '.record.json'; j = json.load(open(r)) if os.path.exists(r) else {}
        out = {'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'head': (j.get('head') or {}).get('file'), 'headSha256': (j.get('head') or {}).get('sha256'), 'hairPxRead': n,
               'linesDown': down, 'linesPer100PxDown': round(100 * down / n, 2), 'linesPer100PxAcross': round(100 * across / n, 2), 'downOverAcross': round(down / max(across, 1), 2),
               'gapDown_middlePx': round(float(np.median(gaps)), 1) if len(gaps) else None, 'gapDown_spreadOverMean': round(float(gaps.std() / gaps.mean()), 3) if len(gaps) else None, 'gapsDown': int(len(gaps)),
               'shinePx': int(sh.sum()), 'shinePxPer1000': round(1000 * sh.sum() / n, 2), 'meanLuma': round(float(Y[m].mean()), 2)}
        if a.levels:   # B2129 (3): the split of SH by levels: hair px over each luma, the largest and the 99th percentile, where the shine px lie
            ys_, xs_ = np.where(sh); out['hairPxOverLuma'] = {str(int(t)): int((m & (Y > t)).sum()) for t in [float(q) for q in a.levels.split(',')]}
            out['largestLuma'] = round(float(Y[m].max()), 1) if n else None; out['luma99th'] = round(float(np.percentile(Y[m], 99)), 1) if n else None
            out['shinePxBoxInTheStill'] = [int(xs_.min()) + x0, int(ys_.min()) + y0, int(xs_.max()) + x0, int(ys_.max()) + y0] if len(ys_) else None; out['shinePxLines'] = int(len(set(ys_.tolist())))
            out['shinePxLumaLeastMost'] = [round(float(Y[sh].min()), 1), round(float(Y[sh].max()), 1)] if len(ys_) else None
        return out, im, v, sh
    his, hi, hv, hs = read(a.his); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/side_hair_rows.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'deep': a.deep, 'shineLumaOver': a.shine, 'rows': {'SL': 'lines per 100 px down within %g of his' % a.within, 'SH': 'shine px per 1,000 between half and twice his'}, 'his': his, 'kinds': {}}
    cells = [('his', hi, hv, hs)]; pick = ('hairPxRead', 'linesPer100PxDown', 'linesPer100PxAcross', 'downOverAcross', 'gapDown_middlePx', 'gapDown_spreadOverMean', 'shinePx', 'shinePxPer1000')
    print('his', [his[q] for q in pick])
    for s in a.stills.split(','):
        n, p = s.split('=', 1); k, im, v, sh = read(p)
        k['SL_overHis'] = round(k['linesPer100PxDown'] / his['linesPer100PxDown'], 3) if his['linesPer100PxDown'] else None; k['SL_met'] = bool(k['SL_overHis'] is not None and abs(k['SL_overHis'] - 1) <= a.within)
        k['SH_overHis'] = round(k['shinePxPer1000'] / his['shinePxPer1000'], 3) if his['shinePxPer1000'] else None; k['SH_met'] = bool(k['SH_overHis'] is not None and 0.5 <= k['SH_overHis'] <= 2)
        out['kinds'][n] = k; cells.append((n, im, v, sh)); print(n, [k[q] for q in pick], 'SL', k['SL_overHis'], k['SL_met'], 'SH', k['SH_overHis'], k['SH_met'])
    json.dump(out, open(a.json, 'w'), indent=1)
    if a.marks:
        w, h = x1 - x0, y1 - y0; sheet = Image.new('RGB', (w * len(cells), h * 2))
        for i, (n, im, v, sh) in enumerate(cells):
            mk = im.copy(); mk[v] = [0, 255, 255]; mk[sh] = [255, 255, 0]; sheet.paste(Image.fromarray(im.astype(np.uint8)), (w * i, 0)); sheet.paste(Image.fromarray(mk.astype(np.uint8)), (w * i, h))
        sheet.save(a.marks, quality=88)

if __name__ == '__main__': main()
