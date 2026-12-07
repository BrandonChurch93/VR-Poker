"""ROW MV, the stem in motion (B2361 (2), Donnie): how much a px of the stem's hair changes from one frame to the next while the head moves a little, read on
stills of one kind drawn one after another with the head a small step farther each time (tools/game_three_views.mjs, a camera's sixth number). A sharper read of
the strand tile can flicker in a headset where one still shows nothing; this row is what a still cannot say.

  python3 -B stem_motion_row.py --kinds name=f0.png+f1.png+...,name=... --box x0,y0,x1,y1 [--hairLum 60] [--inset 2] --json out.json

THE PX: on the FIRST frame, in each line of --box, the span from the first to the last run of 3 hair px (lum under --hairLum), as tools/stem_1x_rows.py's STL,
less --inset px at each end (the edge's own px move with the head on every kind and are not the strands' flicker); the two lowest lines of the span are left out.
The same px are read on every frame.
TOLD per kind: the px read; the mean over px and over the steps of the change of lum from one frame to the next (absolute); the same as a share of the px's mean
lum over the frames; the largest mean change of one px; the share of the px whose mean change is over 1 lum and over 3 lum; the mean lum (the row STL's own px,
inset); and the change of the box's MEAN lum from frame to frame (a whole-stem pulse, which the eye reads as a shimmer of the patch).
"""
import sys, json, argparse, hashlib
import numpy as np
from PIL import Image
W3 = np.array([0.2126, 0.7152, 0.0722])

def lum(p): return np.asarray(Image.open(p).convert('RGB')).astype(float) @ W3

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--kinds', required=True); ap.add_argument('--box', required=True); ap.add_argument('--hairLum', type=float, default=60.0); ap.add_argument('--inset', type=int, default=2); ap.add_argument('--dropLines', type=int, default=2, help='the lowest lines of the span left out (2; more for a long travel, so that no px read leaves the hair)'); ap.add_argument('--json', required=True); ap.add_argument('--shiftBox', help='x0,y0,x1,y1: also tell how far the picture moved in this box from the first frame to the second and to the last, in px, and the range of the stem box mean lum over the frames'); a = ap.parse_args()
    x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; out = {'tool': 'pipeline/look/bench/donnie_hair/tools/stem_motion_row.py', 'box': [x0, y0, x1, y1], 'hairLum': a.hairLum, 'insetPx': a.inset, 'lowestLinesLeftOut': a.dropLines, 'kinds': {}}
    for kv in a.kinds.split(','):
        name, fs = kv.split('=', 1); fs = fs.split('+'); L = [lum(f) for f in fs]; hair = L[0] < a.hairLum; m = np.zeros(L[0].shape, bool); lines = []
        for y in range(y0, y1):
            h = hair[y, x0:x1]; run = h[:-2] & h[1:-1] & h[2:]; ix = np.nonzero(run)[0]
            if not len(ix): continue
            xf = x0 + int(ix[0]) + a.inset; xb = x0 + int(ix[-1]) + 2 - a.inset
            if xb >= xf: lines.append((y, xf, xb))
        for y, xf, xb in lines[:len(lines) - a.dropLines]: m[y, xf:xb + 1] = True
        S = np.stack([l[m] for l in L]); d = np.abs(np.diff(S, axis=0)); per = d.mean(0); mean = S.mean(0); box = S.mean(1)
        out['kinds'][name] = {'frames': len(fs), 'shareOfThePxReadThatAreHairOnTheLastFrame': round(float((L[-1][m] < a.hairLum).mean()), 4), 'onEveryFrame': round(float(np.all(S < a.hairLum, axis=0).mean()), 4), 'stills': [f.split('/')[-1] for f in fs], 'stillsSha256': [hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16] for f in fs], 'pxRead': int(m.sum()),
                              'MV_meanChangeOfAPx_lumAFrame': round(float(d.mean()), 4), 'MV_asShareOfThePxMeanLum': round(float(d.mean() / max(1e-9, S.mean())), 5), 'largestMeanChangeOfOnePx': round(float(per.max()), 3),
                              'shareOfPxChangingOver1Lum': round(float((per > 1).mean()), 4), 'shareOfPxChangingOver3Lum': round(float((per > 3).mean()), 4), 'meanLum': round(float(S.mean()), 3),
                              'theBoxMeanLum_byFrame': [round(float(v), 3) for v in box], 'theBoxMeanLum_meanChangeAFrame': round(float(np.abs(np.diff(box)).mean()), 4)}
        if a.shiftBox:      # how far the picture really moved: the last frame against the first, least squares on lum smoothed by 3 px (shift = -d . slope / slope^2), in px, x then y; y under 0 = the picture moved up
            import scipy.ndimage as nd
            sx0, sy0, sx1, sy1 = [int(v) for v in a.shiftBox.split(',')]; A0 = nd.gaussian_filter(L[0], 3); gy, gx = np.gradient(A0); gx = gx[sy0:sy1, sx0:sx1]; gy = gy[sy0:sy1, sx0:sx1]; M = np.array([[(gx * gx).sum(), (gx * gy).sum()], [(gx * gy).sum(), (gy * gy).sum()]]); sh = []
            for q in (1, len(L) - 1): dd = (nd.gaussian_filter(L[q], 3) - A0)[sy0:sy1, sx0:sx1]; sh.append([round(float(v), 4) for v in np.linalg.solve(M, -np.array([(dd * gx).sum(), (dd * gy).sum()]))])
            B = [nd.gaussian_filter(l, 3) for l in L]; tot = np.zeros(2)     # B2399 (3), a long travel: the shift summed frame by frame (each step small, so the least squares holds), each on its own frame's slopes
            for q in range(1, len(L)):
                gy_, gx_ = np.gradient(B[q - 1]); gx_ = gx_[sy0:sy1, sx0:sx1]; gy_ = gy_[sy0:sy1, sx0:sx1]; dd = (B[q] - B[q - 1])[sy0:sy1, sx0:sx1]
                tot += np.linalg.solve(np.array([[(gx_ * gx_).sum(), (gx_ * gy_).sum()], [(gx_ * gy_).sum(), (gy_ * gy_).sum()]]), -np.array([(dd * gx_).sum(), (dd * gy_).sum()]))
            out['kinds'][name]['shiftSummedFrameByFrame_px_xy'] = [round(float(v), 4) for v in tot]; t = np.arange(len(box)); fit = np.polyval(np.polyfit(t, box, 1), t)
            out['kinds'][name]['theBoxMeanLum_wobbleAboutAStraightLine_rmsAsShareOfItsMean'] = round(float(np.sqrt(((box - fit) ** 2).mean()) / max(1e-9, box.mean())), 5); out['kinds'][name]['theBoxMeanLum_lastLessFirstAsShareOfItsMean'] = round(float((box[-1] - box[0]) / max(1e-9, box.mean())), 4)
            out['kinds'][name]['shiftBox'] = [sx0, sy0, sx1, sy1]; out['kinds'][name]['shiftOfFrame1_px_xy'] = sh[0]; out['kinds'][name]['shiftOfTheLastFrame_px_xy'] = sh[1]
            out['kinds'][name]['theBoxMeanLum_rangeOverTheFrames'] = round(float(box.max() - box.min()), 3); out['kinds'][name]['theBoxMeanLum_rangeAsShareOfItsMean'] = round(float((box.max() - box.min()) / max(1e-9, box.mean())), 4)
        k = out['kinds'][name]; print(name, {q: k[q] for q in k if q not in ('stills', 'stillsSha256', 'theBoxMeanLum_byFrame')})
    json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
