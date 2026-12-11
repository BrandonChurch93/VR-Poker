# lay_steps.py A.png B.png: WHERE the hem tool's lay parts between two stills (hem_rows.py's lines 30 to 55 run as they stand, with each step's
# result kept): step 1 the steepest fall in each column (16 px each way, 2 px blur) and the curve through them; step 2 each column laid on the
# median of all (14 px each way, lags 6 px), twice; step 3 the zero (the median's steepest fall within 8 px). No draw; a read.
import sys, numpy as np
from PIL import Image
import scipy.ndimage as ndi
def lay(f, pts, W):
    P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')])
    RGB = np.asarray(Image.open(f).convert('RGB'), dtype=float); L = RGB @ [0.2126, 0.7152, 0.0722]
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
    tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
    nx, ny = -ty, tx
    R = 0.20 * W; t = np.arange(-R - 10, R + 10.25, 0.5)
    S = ndi.map_coordinates(L, [y[None, :] + t[:, None] * ny[None, :], x[None, :] + t[:, None] * nx[None, :]], order=1, mode='nearest')
    g = ndi.gaussian_filter1d(S, 4.0, axis=0); d = np.diff(g, axis=0); k0 = int(np.argmin(np.abs(t))); win = slice(k0 - 32, k0 + 32)
    raw = (np.argmin(d[win], axis=0) - 32) * 0.5; col = np.arange(len(raw), dtype=float); keep = np.ones(len(raw), bool)
    for _ in range(4):
        co = np.polyfit(col[keep], raw[keep], 2); fit = np.polyval(co, col); keep = np.abs(raw - fit) <= max(1.5, 1.5 * np.std(raw[keep] - fit[keep]))
    out = {'raw': raw.copy(), 'fit1': fit.copy(), 'S': S, 't': t}
    def slid(fit):
        return np.stack([np.interp(t + fit[i], t, S[:, i]) for i in range(S.shape[1])], 1)
    def smooth(raw):
        keep = np.ones(len(raw), bool)
        for _ in range(4):
            co = np.polyfit(col[keep], raw[keep], 2); f2 = np.polyval(co, col); keep = np.abs(raw - f2) <= max(1.5, 1.5 * np.std(raw[keep] - f2[keep]))
        return f2
    A = slid(fit); near = np.abs(t) <= 14; lags = np.arange(-12, 13); bs = []
    for _ in range(2):
        p0 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); G = ndi.gaussian_filter1d(A, 2.0, axis=0)
        best = np.array([lags[np.argmin([np.mean((np.roll(G[:, i], -k)[near] - p0[near]) ** 2) for k in lags])] for i in range(A.shape[1])]) * 0.5
        bs.append(best.copy()); fit = fit + smooth(best); A = slid(fit)
    out['best1'], out['best2'], out['fit2'] = bs[0], bs[1], fit.copy()
    p1 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); z = np.where(np.abs(t) <= 8)[0][:-1]; zero = t[z[np.argmin(np.diff(p1)[z])]] + 0.25
    out['zero'] = zero; out['fit3'] = fit + zero; out['p1'] = p1; return out
for l in open('/tmp/wp/thr2/lines400.txt'):
    if ', whole|' not in l: continue
    name, pts = l.strip().split('|'); a = lay(sys.argv[1], pts, 225.0); b = lay(sys.argv[2], pts, 225.0); t = a['t']
    ds = np.abs(a['S'] - b['S']); far = np.abs(t)[:, None] * np.ones_like(ds); nearest = far[ds > 0].min() if (ds > 0).any() else float('nan')
    print('%s: %d columns; the strips differ nearest %.1f px from the hand line | step 1, the steepest fall: %d columns part (greatest %.1f px), the curve parts by %.2f px at most | '
          'step 2, the match on the median: round 1 %d columns part (greatest %.1f px), round 2 %d; the curve then parts by %.2f px at most | step 3, the zero: %.2f and %.2f px | '
          'the whole lay parts by %.2f to %.2f px (mean %.2f)' % (name.split(',')[0], len(a['raw']), nearest, (a['raw'] != b['raw']).sum(), np.abs(a['raw'] - b['raw']).max(), np.abs(a['fit1'] - b['fit1']).max(),
          (a['best1'] != b['best1']).sum(), np.abs(a['best1'] - b['best1']).max(), (a['best2'] != b['best2']).sum(), np.abs(a['fit2'] - b['fit2']).max(), a['zero'], b['zero'],
          (b['fit3'] - a['fit3']).min(), (b['fit3'] - a['fit3']).max(), (b['fit3'] - a['fit3']).mean()))
