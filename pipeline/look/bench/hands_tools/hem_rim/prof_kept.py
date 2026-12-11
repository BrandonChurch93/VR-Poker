# prof_kept.py: hem_bars_prof.py's own lines of code for the walk and the lay (copied here; that file is not touched), with one thing added:
# the lay found on the standing still (each column's place and the zero) is KEPT and used on the other stills of the same tier and cuff,
# since on these pages the hem's edge did not move (the turn changes normals alone, the shade the colour picture alone). Printed beside:
# where each still's own walk put its zero against the kept one (px along the normal, the mean over the columns, and the greatest).
# Opens no copy of the approved pictures; the copies' least and most come from the print /tmp/wp/hemr/t_prof.txt.
import re, numpy as np
from PIL import Image
from scipy import ndimage as ndi
F = np.arange(-0.070, 0.0351, 0.005); W = 225.0
def walk(f, pts, fit=None):
    P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')])
    L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
    tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
    nx, ny = -ty, tx
    R = 0.20 * W; t = np.arange(-R - 10, R + 10.25, 0.5)
    S = ndi.map_coordinates(L, [y[None, :] + t[:, None] * ny[None, :], x[None, :] + t[:, None] * nx[None, :]], order=1, mode='nearest')
    def slid(fit): return np.stack([np.interp(t + fit[i], t, S[:, i]) for i in range(S.shape[1])], 1)
    if fit is None:
        g = ndi.gaussian_filter1d(S, 4.0, axis=0); d = np.diff(g, axis=0); k0 = int(np.argmin(np.abs(t))); win = slice(k0 - 32, k0 + 32)
        raw = (np.argmin(d[win], axis=0) - 32) * 0.5; col = np.arange(len(raw), dtype=float); keep = np.ones(len(raw), bool)
        for _ in range(4):
            co = np.polyfit(col[keep], raw[keep], 2); fit = np.polyval(co, col); keep = np.abs(raw - fit) <= max(1.5, 1.5 * np.std(raw[keep] - fit[keep]))
        def smooth(raw):
            keep = np.ones(len(raw), bool)
            for _ in range(4):
                co = np.polyfit(col[keep], raw[keep], 2); f2 = np.polyval(co, col); keep = np.abs(raw - f2) <= max(1.5, 1.5 * np.std(raw[keep] - f2[keep]))
            return f2
        A = slid(fit); near = np.abs(t) <= 14; lags = np.arange(-12, 13)
        for _ in range(2):
            p0 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); G = ndi.gaussian_filter1d(A, 2.0, axis=0)
            best = np.array([lags[np.argmin([np.mean((np.roll(G[:, i], -k)[near] - p0[near]) ** 2) for k in lags])] for i in range(A.shape[1])]) * 0.5
            fit = fit + smooth(best); A = slid(fit)
        p1 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); z = np.where(np.abs(t) <= 8)[0][:-1]; zero = t[z[np.argmin(np.diff(p1)[z])]] + 0.25
        fit = fit + zero
    A = slid(fit); prof = np.median(A, axis=1); cuff = np.median(prof[(t <= -0.06 * W) & (t >= -0.18 * W)])
    pr = prof[(t >= -26) & (t <= 14)]; pr = np.round(pr, 2) if True else pr      # the tool prints its profile to 2 places; prof.py reads that print
    tt = -26 + 0.5 * np.arange(len(pr)); cuff1 = float('%.1f' % cuff)
    return np.interp(F * W, tt, pr) / cuff1, cuff, fit, prof[(t >= -3) & (t < 0)].mean() / cuff
L400 = {'left': '923,1188.0;950,1173.5;978,1167.0;1005,1169.0;1033,1179.5;1060,1188.0;1088,1204.0;1115,1229.5', 'right': '1603,1228.0;1630,1207.0;1657,1195.0;1684,1181.0;1712,1177.0;1739,1178.0;1766,1178.0;1793,1186.5'}
PR = {}
for l in open('/tmp/wp/hemr/t_prof.txt'):
    m = re.match(r"(the copies' least|the copies' most|ours \w+ 400 \w+, as_it_stands)\s+(?:W 225 cuff\s+[\d.]+ )?\| ([\d. ]+)$", l.rstrip())
    if m and m.group(1) not in PR: PR[m.group(1)] = np.array([float(v) for v in m.group(2).split()])
lo, hi = PR["the copies' least"], PR["the copies' most"]
print('steps of W: ' + ' '.join('%+.3f' % v for v in F))
print('%-40s | ' % "the copies' least (the print)" + ' '.join('%.2f' % v for v in lo)); print('%-40s | ' % "the copies' most (the print)" + ' '.join('%.2f' % v for v in hi)); print()
def out(p): return [(k, p[k] - lo[k] if p[k] < lo[k] else p[k] - hi[k]) for k in range(22) if p[k] < lo[k] - 0.005 or p[k] > hi[k] + 0.005]
ctl = 0; rows = []
for tier in ('rough', 'film'):
    for side in ('left', 'right'):
        p, cuff, fit0, l3 = walk('/tmp/wp/thr2/of_%s/as_it_stands.png' % tier, L400[side]); q = PR['ours %s 400 %s, as_it_stands' % (tier, side)]; n = int((np.abs(np.round(p, 2) - q) < 0.005).sum()); ctl += n
        print('%-40s | ' % ('%s %s, as it stands' % (tier, side)) + ' '.join('%.2f' % v for v in p) + ' | control %d of 22' % n); rows.append(('%s %s, as it stands' % (tier, side), p, l3))
        for still in ('turn', 'shade', 'both'):
            f = '/tmp/wp/thr2/oh_%s/%s.png' % (tier, still); po, _, fito, l3o = walk(f, L400[side]); pk, cuff, _, l3k = walk(f, L400[side], fit0); d = fito - fit0
            print('%-40s | ' % ('%s %s, %s off, KEPT lay' % (tier, side, still)) + ' '.join('%.2f' % v for v in pk) + ' | its own walk lay off the kept by %+.1f px at the mean, %.1f at most; last 3 px by the kept lay %.3f, by its own walk %.3f' % (d.mean(), np.abs(d).max(), l3k, l3o))
            rows.append(('%s %s, %s off, kept lay' % (tier, side, still), pk, l3k))
print('\ncontrol in all: %d of 88' % ctl); print()
for name, p, l3 in rows:
    o = out(p); near = [d for k, d in o if 8 <= k <= 14]; past = [d for k, d in o if k >= 15]; far = [d for k, d in o if k <= 4]
    print('%-34s | outside on %2d of 22 | 0.030 W in to the edge: under on %d of 7, worst %+.2f, over on %d | past the edge: over on %d of 7 (most %+.2f), under on %d (worst %+.2f) | 0.070 to 0.050 in: over on %d of 5 (most %+.2f) | 0.045 to 0.035 in: outside on %d of 3' % (
        name, len(o), sum(1 for d in near if d < 0), min(near + [0]), sum(1 for d in near if d > 0), sum(1 for d in past if d > 0), max(past + [0]), sum(1 for d in past if d < 0), min(past + [0]), sum(1 for d in far if d > 0), max(far + [0]), sum(1 for k, d in o if 5 <= k <= 7)))
