# lay_parts.py "AS_IT_STANDS.png|FED.png|name|x,y;...|W" ...: B6095 (2), on paper, no draw. Which samples each of the three reads of the hem's
# last 3 px counts, and where the tool's count parts from the other two. The lay below is hem_rows_g.py's own lines 31 to 58, copied word for word
# into a function (neither tool's file is touched). The three reads of the FED still:
#   the tool as it stands: the lay found afresh on the fed still, the zero on the grid (the 0.5 px step of the median across whose fall is steepest, +0.25);
#   the kept lay: the lay found on the as-it-stands still (slides and zero), laid on the fed still;
#   the one rule: the lay found afresh on the fed still, the zero taken between the grid's lines.
# Each counts the median across the columns of 6 lines (t -3.0 to -0.5 px in 0.5 px steps) of every column: 6 x columns samples, slid by that read's lay.
# Printed: the zero and the slides of each lay; fed less as it stands, column by column; the six lines of each read; and the tool's read with the
# OTHER zero put under its own slides (which part of the difference is the zero's step, which the slides').
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def lay(f, pts, W, SW=32, NW=14.0, NL=12):
    P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')])
    RGB = np.asarray(Image.open(f).convert('RGB'), dtype=float); L = RGB @ [0.2126, 0.7152, 0.0722]
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
    tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
    nx, ny = -ty, tx
    R = 0.20 * W; t = np.arange(-R - 10, R + 10.25, 0.5)
    S = ndi.map_coordinates(L, [y[None, :] + t[:, None] * ny[None, :], x[None, :] + t[:, None] * nx[None, :]], order=1, mode='nearest')
    g = ndi.gaussian_filter1d(S, 4.0, axis=0); d = np.diff(g, axis=0); k0 = int(np.argmin(np.abs(t))); win = slice(k0 - SW, k0 + SW)
    raw = (np.argmin(d[win], axis=0) - SW) * 0.5; col = np.arange(len(raw), dtype=float); keep = np.ones(len(raw), bool)
    for _ in range(4):
        co = np.polyfit(col[keep], raw[keep], 2); fit = np.polyval(co, col); keep = np.abs(raw - fit) <= max(1.5, 1.5 * np.std(raw[keep] - fit[keep]))
    def slid(fit):
        return np.stack([np.interp(t + fit[i], t, S[:, i]) for i in range(S.shape[1])], 1)
    def smooth(raw):
        keep = np.ones(len(raw), bool)
        for _ in range(4):
            co = np.polyfit(col[keep], raw[keep], 2); f2 = np.polyval(co, col); keep = np.abs(raw - f2) <= max(1.5, 1.5 * np.std(raw[keep] - f2[keep]))
        return f2
    A = slid(fit); near = np.abs(t) <= NW; lags = np.arange(-NL, NL + 1)
    for _ in range(2):
        p0 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); G = ndi.gaussian_filter1d(A, 2.0, axis=0)
        best = np.array([lags[np.argmin([np.mean((np.roll(G[:, i], -k)[near] - p0[near]) ** 2) for k in lags])] for i in range(A.shape[1])]) * 0.5
        fit = fit + smooth(best); A = slid(fit)
    p1 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); z = np.where(np.abs(t) <= 8)[0][:-1]; dz = np.diff(p1); iz = z[np.argmin(dz[z])]
    zg = t[iz] + 0.25; zs = t[iz] + 0.25 + 0.5 * 0.5 * (dz[iz - 1] - dz[iz + 1]) / (dz[iz - 1] - 2 * dz[iz] + dz[iz + 1])
    return dict(t=t, S=S, slides=fit, zg=zg, zs=zs, slid=slid, falls=dz[iz - 2:iz + 3], W=W)
def read(L, fit):
    A = L['slid'](fit); t = L['t']; W = L['W']; prof = np.median(A, axis=1); cuff = np.median(prof[(t <= -0.06 * W) & (t >= -0.18 * W)])
    k = (t >= -3) & (t < 0); ri = np.where((t >= -0.045 * W) & (t <= 0))[0]
    return prof[k], prof[k].mean(), cuff, prof[ri].max(), prof[(t >= -5) & (t <= 2)]
f6 = lambda a: ' '.join('%.1f' % v for v in a)
for a in sys.argv[1:]:
    fa, ff, name, pts, W = a.split('|'); W = float(W); A, F = lay(fa, pts, W), lay(ff, pts, W); n = len(F['slides'])
    ds = F['slides'] - A['slides']
    print('%s: %d columns along the hem\'s line, 6 lines each: %d samples in each read\'s count' % (name, n, 6 * n))
    print('   AS IT STANDS: the zero on the grid %+.2f px, between the grid\'s lines %+.3f; the five falls about the steepest step (steps of 255 for each 0.5 px): %s' % (A['zg'], A['zs'], f6(A['falls'])))
    print('   FED:          the zero on the grid %+.2f px, between the grid\'s lines %+.3f; the five falls about the steepest step: %s' % (F['zg'], F['zs'], f6(F['falls'])))
    print('   the slides (before the zero), fed less as it stands, by column: %+.3f to %+.3f px, mean %+.3f; columns that differ by over 0.05 px: %d of %d' % (ds.min(), ds.max(), ds.mean(), int((np.abs(ds) > 0.05).sum()), n))
    print('   the zero, fed less as it stands: on the grid %+.2f px (the tool); between the lines %+.3f px (the one rule)' % (F['zg'] - A['zg'], F['zs'] - A['zs']))
    a6, am, ac, ar, _ = read(A, A['slides'] + A['zg']); print('   as it stands by the tool:           last 3 px %.1f steps (six lines, from -3.0 to -0.5 px: %s); cuff %.1f; rim %.1f' % (am, f6(a6), ac, ar))
    a6s, ams, _, _, _ = read(A, A['slides'] + A['zs']); print('   as it stands by the one rule:       last 3 px %.1f steps (%s)' % (ams, f6(a6s)))
    for nm, fit in (('fed by the tool as it stands', F['slides'] + F['zg']), ('fed by the kept lay', A['slides'] + A['zg']), ('fed by the one rule', F['slides'] + F['zs']),
                    ('fed, the tool\'s own slides with the as-it-stands zero', F['slides'] + A['zg']), ('fed, the as-it-stands slides with the tool\'s fed zero', A['slides'] + F['zg'])):
        v6, vm, vc, vr, wide = read(F, fit); print('   %-52s last 3 px %.1f steps (%s); cuff %.1f; rim %.1f; less as it stands by the tool %+.1f' % (nm + ':', vm, f6(v6), vc, vr, vm - am))
    _, _, _, _, wide = read(F, A['slides'] + A['zg']); print('   the fed still\'s median across by the kept lay, from -5.0 to +2.0 px in 0.5 px steps: %s' % f6(wide))
    print('   so a zero moved by one grid step (0.5 px) takes one line off one end of the six and adds one at the other: the line at -3.5 px against the line at -0.5 px, or the line at -3.0 against +0.0')
