"""hem_fixed_seg.py DIR W LINESFILE STILL... : hem_fixed.py's read (the same lines of code for the walk), on lines given by name in a file
("name|x,y;x,y;..." a line), each printed alone. The edge is found on DIR/as_it_stands.png and kept for every STILL (with a part off the
steepest fall can lie elsewhere). For each line and still: the last 3 px over the cuff's median of the same still, the rim (the highest
within 0.045 W in, over the cuff's), both also in steps of 255, the cuff's and the sleeve's medians, and how much of the dark the part
gives back: (last 3 with the part off - as it stands) / (1 - as it stands)."""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
D, W = sys.argv[1], float(sys.argv[2]); stills = sys.argv[4:]
NAMED = [l.strip().split('|') for l in open(sys.argv[3]) if '|' in l]; LINES = [p for _, p in NAMED]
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
        prof = prof_of(L); cuff = np.median(prof[(t <= -0.06 * W) & (t >= -0.18 * W)]); sleeve = np.median(prof[(t >= 0.06 * W) & (t <= 0.18 * W)]); l3 = prof[(t >= -3) & (t < 0)].mean(); rim = prof[(t <= 0) & (t >= -0.045 * W)].max()
        out.append([l3 / cuff, l3, cuff, sleeve, rim / cuff, rim])
    return np.array(out)
b = read('%s/as_it_stands.png' % D)
for s in ['as_it_stands'] + stills:
    r = read('%s/%s.png' % (D, s))
    for k, (name, _) in enumerate(NAMED):
        print('%-16s %-22s last 3 px %.3f = %.1f | rim %.3f = %.1f | cuff %.1f | sleeve %.1f | of the dark given back %s' % (s, name, r[k, 0], r[k, 1], r[k, 4], r[k, 5], r[k, 2], r[k, 3], '-' if s == 'as_it_stands' else '%.0f in 100' % (100 * (r[k, 0] - b[k, 0]) / (1 - b[k, 0]))))
