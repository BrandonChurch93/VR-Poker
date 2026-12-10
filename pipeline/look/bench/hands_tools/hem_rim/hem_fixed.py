"""hem_fixed.py DIR W STILL... : read (b) of B5943. The four lines of the right cuff at frame 833 (hemtab.py's) are walked on DIR/as_it_stands.png
by hem_bars.py's own way (the same lines of code), and every STILL is then read at THOSE places (the edge found on the still as it stands, not on
each still: with a part off the steepest fall can lie elsewhere). For each still, the mean of the four lines:
  last 3   the mean luma of the 3 px in from the edge, over the cuff's median of the same still, and as luma
  dark     how much of the dark it gives back: (last 3 / cuff with the part off - as it stands) / (1 - as it stands)
  and the profile over the cuff's at 0.030, 0.020, 0.010, 0.005 W in, the edge, 0.005 and 0.010 W out."""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
D, W = sys.argv[1], float(sys.argv[2]); stills = sys.argv[3:]
LINES = ['1502,1190;1685,1130', '1495,1182;1675,1118', '1498,1186;1680,1124', '1500,1192;1683,1132']
if os.path.exists('/tmp/wp/hemr/line4.txt'): LINES[3] = open('/tmp/wp/hemr/line4.txt').read().strip()
lum = lambda f: np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]
def walk(L, pts):
    P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')])
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
    tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
    nx, ny = -ty, tx
    R = 0.20 * W; t = np.arange(-R - 10, R + 10.25, 0.5)
    strip = lambda M: ndi.map_coordinates(M, [y[None, :] + t[:, None] * ny[None, :], x[None, :] + t[:, None] * nx[None, :]], order=1, mode='nearest')
    S = strip(L)
    g = ndi.gaussian_filter1d(S, 4.0, axis=0); d = np.diff(g, axis=0); k0 = int(np.argmin(np.abs(t))); win = slice(k0 - 32, k0 + 32)
    raw = (np.argmin(d[win], axis=0) - 32) * 0.5; col = np.arange(len(raw), dtype=float); keep = np.ones(len(raw), bool)
    for _ in range(4):
        co = np.polyfit(col[keep], raw[keep], 2); fit = np.polyval(co, col); keep = np.abs(raw - fit) <= max(1.5, 1.5 * np.std(raw[keep] - fit[keep]))
    slid = lambda S, fit: np.stack([np.interp(t + fit[i], t, S[:, i]) for i in range(S.shape[1])], 1)
    def smooth(raw):
        keep = np.ones(len(raw), bool)
        for _ in range(4):
            co = np.polyfit(col[keep], raw[keep], 2); f2 = np.polyval(co, col); keep = np.abs(raw - f2) <= max(1.5, 1.5 * np.std(raw[keep] - f2[keep]))
        return f2
    A = slid(S, fit); near = np.abs(t) <= 14; lags = np.arange(-12, 13)
    for _ in range(2):
        p0 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); G = ndi.gaussian_filter1d(A, 2.0, axis=0)
        best = np.array([lags[np.argmin([np.mean((np.roll(G[:, i], -k)[near] - p0[near]) ** 2) for k in lags])] for i in range(A.shape[1])]) * 0.5
        fit = fit + smooth(best); A = slid(S, fit)
    p1 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); z = np.where(np.abs(t) <= 8)[0][:-1]; zero = t[z[np.argmin(np.diff(p1)[z])]] + 0.25
    fit = fit + zero
    return t, (lambda M: np.median(slid(strip(M), fit), axis=1))
base = lum('%s/as_it_stands.png' % D); walks = [walk(base, p) for p in LINES]; F = [-0.030, -0.020, -0.010, -0.005, 0.0, 0.005, 0.010]
def read(f):
    L = lum(f); out = []
    for t, prof_of in walks:
        prof = prof_of(L); cuff = np.median(prof[(t <= -0.06 * W) & (t >= -0.18 * W)]); sleeve = np.median(prof[(t >= 0.06 * W) & (t <= 0.18 * W)]); l3 = prof[(t >= -3) & (t < 0)].mean()
        out.append([l3 / cuff, l3, cuff, sleeve] + list(np.interp(np.array(F) * W, t, prof) / cuff))
    return np.array(out)
b = read('%s/as_it_stands.png' % D); b0 = b[:, 0].mean()
print('still | last 3 px over the cuff (four lines; mean) | last 3 px luma | cuff luma | sleeve luma | of the dark given back | profile over the cuff at ' + ', '.join('%+.3f' % f for f in F) + ' W')
for s in ['as_it_stands'] + stills:
    r = read('%s/%s.png' % (D, s)); m = r.mean(0)
    print('%s | %s; %.3f | %.1f | %.1f | %.1f | %s | %s' % (s, ', '.join('%.3f' % v for v in r[:, 0]), m[0], m[1], m[2], m[3], '-' if s == 'as_it_stands' else '%.0f in 100' % (100 * (m[0] - b0) / (1 - b0)), ' '.join('%.2f' % v for v in m[4:])))
