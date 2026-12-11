# hem_zero_two.py: B6072 (4), on paper. The lay of /tmp/wp/hem2/hem_bars.py (the copies' numbers behind the hem's bars were laid by it; hem_rows.py
# carries the same lay), line for line, read with its own zero (the grid's: the 0.5 px step whose fall is steepest, plus 0.25) and with the zero
# taken between the grid's lines (a curve of the second order through the fall's three steps, as hem_rows_g.py's HEM_ZERO=sub). Neither tool's file
# is touched. Arguments as hem_bars.py: "FILE|name|x,y;...|W". With --controls, two more stills of each are made IN MEMORY (no file written): the
# picture times 0.80 in a band on the cuff's side, (A) 8 to 14 px and (B) 4 to 10 px off the hem's line as the tool lays it on the still itself.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

def lay(L, P, W):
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
    def slid(fit, S=S):
        return np.stack([np.interp(t + fit[i], t, S[:, i]) for i in range(S.shape[1])], 1)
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
    p1 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); z = np.where(np.abs(t) <= 8)[0][:-1]; dz = np.diff(p1); iz = z[np.argmin(dz[z])]
    zg = t[iz] + 0.25
    zs = t[iz] + 0.25 + 0.5 * 0.5 * (dz[iz - 1] - dz[iz + 1]) / (dz[iz - 1] - 2 * dz[iz] + dz[iz + 1])
    out = {}
    for k, zero in (('grid', zg), ('sub', zs)):
        f = fit + zero; A = slid(f); prof = np.median(A, axis=1)
        cuff = np.median(prof[(t <= -0.06 * W) & (t >= -0.18 * W)])
        ri = np.where((t >= -0.045 * W) & (t <= 0))[0]; rim_i = ri[np.argmax(prof[ri])]; rim = prof[rim_i]
        last3 = prof[(t >= -3) & (t < 0)].mean()
        out[k] = dict(fit=f, cuff=cuff, rim=rim, rim_at=t[rim_i], last3=last3, place=float(np.mean(f)))
    return dict(t=t, S=S, x=x, y=y, nx=nx, ny=ny, tx=tx, ty=ty, slid=slid, **out)

def band(L, r, lo, hi, share=0.80):
    # the px whose distance from the hem's line (as the tool's own lay places it on this still, the grid's zero) lies from lo to hi px on the cuff's side
    f = r['grid']['fit']; ex = r['x'] + f * r['nx']; ey = r['y'] + f * r['ny']
    x0, x1 = int(ex.min() - hi - 4), int(ex.max() + hi + 4); y0, y1 = int(ey.min() - hi - 4), int(ey.max() + hi + 4)
    x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(L.shape[1] - 1, x1), min(L.shape[0] - 1, y1)
    yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; px = xx.ravel().astype(float); py = yy.ravel().astype(float)
    d2 = (px[:, None] - ex[None, :]) ** 2 + (py[:, None] - ey[None, :]) ** 2; i = np.argmin(d2, axis=1)
    dn = (px - ex[i]) * r['nx'][i] + (py - ey[i]) * r['ny'][i]; dt = (px - ex[i]) * r['tx'][i] + (py - ey[i]) * r['ty'][i]
    m = (dn <= -lo) & (dn >= -hi) & (np.abs(dt) <= 1.0)
    L2 = L.copy(); L2[yy.ravel()[m], xx.ravel()[m]] *= share
    return L2, int(m.sum())

def line(name, still, r, base=None, extra=''):
    g, s = r['grid'], r['sub']
    mv = ''
    if base is not None:
        bg, bs = base['grid'], base['sub']
        mv = (' | moves from the copy itself: the line\'s place %+.2f px (grid), %+.2f px (between); last 3 px %+.3f = %+.1f levels (grid), %+.3f = %+.1f levels (between); rim %+.3f (grid), %+.3f (between)'
              % (g['place'] - bg['place'], s['place'] - bs['place'], g['last3'] / g['cuff'] - bg['last3'] / bg['cuff'], g['last3'] - bg['last3'], s['last3'] / s['cuff'] - bs['last3'] / bs['cuff'], s['last3'] - bs['last3'],
                 g['rim'] / g['cuff'] - bg['rim'] / bg['cuff'], s['rim'] / s['cuff'] - bs['rim'] / bs['cuff']))
    print('%s, %s: cuff %.1f | the zero between the lines lies %+.3f px from the grid\'s | rim %.3f = %.1f (grid), %.3f = %.1f (between) | last 3 px %.3f = %.1f (grid), %.3f = %.1f (between), differ %+.3f = %+.1f levels%s%s'
          % (name, still, g['cuff'], s['place'] - g['place'], g['rim'] / g['cuff'], g['rim'], s['rim'] / s['cuff'], s['rim'], g['last3'] / g['cuff'], g['last3'], s['last3'] / s['cuff'], s['last3'],
             s['last3'] / s['cuff'] - g['last3'] / g['cuff'], s['last3'] - g['last3'], mv, extra))

for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, pts, W = a.split('|'); W = float(W); P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')])
    L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]
    r = lay(L, P, W); line(name, 'the copy itself', r)
    if '--controls' in sys.argv:
        t = r['t']; A0 = r['slid'](r['grid']['fit'], r['S'])
        for nm, lo, hi in (('control (A), dark 8 to 14 px off', 8, 14), ('control (B), dark 4 to 10 px off', 4, 10)):
            L2, npx = band(L, r, lo, hi); r2 = lay(L2, P, W); A2 = r2['slid'](r['grid']['fit'], r2['S']); df = np.abs(A2 - A0) > 0.01
            def cnt(a, b): return int(df[(t >= a) & (t <= b)].sum())
            near = np.where(df.any(axis=1))[0]; nearest = float(np.min(np.abs(t[near]))) if len(near) else float('nan')
            line(name, nm, r2, r, ' | px darkened %d; the strip\'s samples that differ, by the copy\'s own lay: within 3 px of the line %d, within 6 px %d, on the sleeve\'s side %d; the nearest %.1f px off' % (npx, cnt(-3, 3), cnt(-6, 6), cnt(0.01, 99), nearest))
