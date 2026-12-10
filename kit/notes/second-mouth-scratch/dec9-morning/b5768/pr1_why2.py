#!/usr/bin/env python3
"""SCRATCH pr1_why2.py (B5813 (3)): a read by files, no build, no draw. One cause tried: the rough tier draws ONE sample into a many-sample target
(src/capture/api.ts 322-323: samples 1, msaaSamples = tiers.rough.samples; film: its samples as jittered whole draws, msaaSamples 0; no 'centroid' in src).
In such a target a triangle that covers some of a px's sample points but not the px's middle is shaded with its colour read AT THE MIDDLE, outside the triangle:
the colour runs on past the triangle's corners, under the unlifted corners' colour (down to 0) on one side and over the lifted colour on the other.
Reckoned here: for each px, G x G points in the px (the true sample points are UNKNOWN to me), the nearest facing triangle at each, that triangle's colour read
at the px middle (weights may be under 0 or over 1), cut at 0, the mean over the points. Linear Lum x1000 of the colour alone; no light is read.
<record> <base glb> <trial glb> <base still> <trial still> [G]"""
import sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
rec, base_glb, trial_glb, base_png, trial_png = sys.argv[1:6]; G = int(sys.argv[6]) if len(sys.argv) > 6 else 4
SRC = open('/tmp/s110/hold_pit_lum2.py').read().split("\nout = {}")[0]
def load(glb):
    ns = {}; old = sys.argv; sys.argv = ['x', rec, glb]
    try: exec(SRC, ns)
    finally: sys.argv = old
    g = ns['glbio']; c = g.acc(ns['J'], ns['B'], ns['pr']['attributes']['COLOR_0']).astype(float)[:, :3]; ns['COL'] = c / (65535 if c.max() > 255 else (255 if c.max() > 1.5 else 1)); return ns
Bn, Tn = load(base_glb), load(trial_glb); Lw = np.array([0.2126, 0.7152, 0.0722]); L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float) @ Lw
LB, LT = L(base_png), L(trial_png)
c = Tn['px'][Tn['a']]; cx, cy = int(round(c[0])), int(round(c[1])); x0, y0, x1, y1 = cx - 8, cy - 12, cx + 18, cy + 14; w, h = x1 - x0, y1 - y0
liftcol = np.array([9824, 5096, 6675]) / 65535.0
def read(ns):
    I, px, z, area, sign, COL = ns['I'], ns['px'], ns['z'], ns['area'], ns['sign'], ns['COL']; lv = np.abs(COL - liftcol).max(1) < 2e-3
    A_, B_, C_ = px[I[:, 0]], px[I[:, 1]], px[I[:, 2]]; lo = np.minimum(np.minimum(A_, B_), C_); hi = np.maximum(np.maximum(A_, B_), C_)
    off = (np.arange(G) + .5) / G; SX, SY = np.meshgrid(off, off); SX, SY = SX.ravel(), SY.ravel(); S = G * G
    X = (np.arange(x0, x1)[None, :, None] + SX[None, None, :]) + np.zeros((h, 1, 1)); Y = (np.arange(y0, y1)[:, None, None] + SY[None, None, :]) + np.zeros((1, w, 1))
    XM = np.arange(x0, x1)[None, :] + .5 + np.zeros((h, 1)); YM = np.arange(y0, y1)[:, None] + .5 + np.zeros((1, w))
    zb = np.full((h, w, S), 1e9); col = np.zeros((h, w, S, 3)); wl = np.zeros((h, w, S)); out = np.zeros((h, w, S), bool)
    for k in np.nonzero((area * sign > 1e-12) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1))[0]:
        p, q, s = A_[k], B_[k], C_[k]
        def bary(X, Y):
            w0 = ((q[0] - X) * (s[1] - Y) - (q[1] - Y) * (s[0] - X)) / area[k]; w1 = ((s[0] - X) * (p[1] - Y) - (s[1] - Y) * (p[0] - X)) / area[k]; return w0, w1, 1 - w0 - w1
        w0, w1, w2 = bary(X, Y); ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); better = ins & (zz < zb)
        if not better.any(): continue
        m0, m1, m2 = bary(XM, YM); den = m0 / z[I[k, 0]] + m1 / z[I[k, 1]] + m2 / z[I[k, 2]]; pw = np.stack([m0 / z[I[k, 0]], m1 / z[I[k, 1]], m2 / z[I[k, 2]]], -1) / den[..., None]   # at the px middle, in or out of the triangle
        cm = pw @ COL[I[k]]; lm = pw @ lv[I[k]].astype(float); om = (m0 < 0) | (m1 < 0) | (m2 < 0)
        zb[better] = zz[better]; col[better] = np.broadcast_to(cm[:, :, None, :], col.shape)[better]; wl[better] = np.broadcast_to(lm[:, :, None], wl.shape)[better]; out[better] = np.broadcast_to(om[:, :, None], out.shape)[better]
    lum = np.maximum(col, 0) @ Lw * 1000
    return lum.mean(-1), lum[:, :, (S // 2 + G // 2) if G % 2 == 0 else S // 2], wl.min(-1), wl.max(-1), out.mean(-1), (np.maximum(col, 0) != col).any(-1).mean(-1)
rb = read(Bn); rt = read(Tn)
D = (LT - LB)[y0:y1, x0:x1]; lt = LT[y0:y1, x0:x1]; lb = LB[y0:y1, x0:x1]
print('window x %d to %d, y %d to %d; %d x %d points a px' % (x0, x1 - 1, y0, y1 - 1, G, G))
print('base file: px whose reckoned colour differs from its own middle read by more than 1 (x1000): %d of %d (the base holds this running-on too, where triangles\' colours differ)' % ((np.abs(rb[0] - rb[1]) > 1).sum(), w * h))
ch = (np.abs(D) > 8) | ((lt < 25) & (lb >= 25)); new = (lt < 25) & (lb >= 25)
print('PX: every px that differs by more than Lum 8 or is newly under Lum 25 (*)')
print('   x,y | drawn Lum base, trial | reckoned colour x1000: base, trial | lifted weight read at the middle over the px\'s points: least, most | share of points whose triangle does not hold the middle | share of points with a colour cut at 0')
for j, i in sorted(zip(*np.nonzero(ch)), key=lambda q: lt[q]):
    print('  %s%d,%d | %.1f, %.1f | %.1f, %.1f | %.2f, %.2f | %.2f | %.2f' % ('*' if new[j, i] else ' ', x0 + i, y0 + j, lb[j, i], lt[j, i], rb[0][j, i], rt[0][j, i], rt[2][j, i], rt[3][j, i], rt[4][j, i], rt[5][j, i]))
d = rt[0] - rb[0]
def rank(v): r = np.empty(len(v)); r[np.argsort(v, kind='stable')] = np.arange(len(v)); return r
m = ch & (lb < 40)
print('over the %d such px on the wall (base Lum under 40): drawn trial Lum against the reckoned trial colour: r = %.2f, by rank %.2f' % (m.sum(), np.corrcoef(lt[m], rt[0][m])[0, 1], np.corrcoef(rank(lt[m]), rank(rt[0][m]))[0, 1]))
print('the %d px newly under Lum 25: reckoned colour under the base\'s at %d; a lifted weight under 0 at the middle at %d; a colour cut at 0 at %d' % (new.sum(), (d[new] < -0.5).sum(), (rt[2][new] < -1e-6).sum(), (rt[5][new] > 0).sum()))
lighter = D > 8; print('the %d px lighter by more than Lum 8: reckoned colour over the base\'s at %d; over the lifted colour itself (94.8) at %d (most %.1f); a lifted weight over 1 at %d' % (lighter.sum(), (d[lighter] > 0.5).sum(), (rt[0][lighter] > 95.3).sum(), rt[0][lighter].max(), (rt[3][lighter] > 1 + 1e-6).sum()))
oth = ~ch; print('the other %d px of the window: reckoned colour differs from the base\'s by more than 1 at %d (drawn: 0 of them differ by more than Lum 8); largest reckoned rise %.1f, fall %.1f' % (oth.sum(), (np.abs(d[oth]) > 1).sum(), d[oth].max(), d[oth].min()))
