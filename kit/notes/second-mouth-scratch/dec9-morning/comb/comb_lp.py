#!/usr/bin/env python3
"""SCRATCH comb_lp.py: arithmetic, no build, no bar. On the trial head p5h (side faces' share 0.5): the least light the page's RIGHT end band can take
from any refit of the ends' shade's right curve while the comb's scene row counts 0 (no inside column under 0.25 of the row's median).
The comb's row is exact (the test's own px, points and lamps; a column's light is linear in the points' gains). The page's band is the rule of
page_forecast.py (Lum x gain ratio ^ (1 / 2.2), checked there on two built curves to 0.6 in 100). Stops stand every STEP mm (argument, default 1.0) from 10 mm out, with three more at 25.25, 25.5, 25.75; a point's gain is the curve at its own |x|.
Search: a linear programme on the comb's rows, the band's light made linear again at each round (6 rounds, 3 starts). The least FOUND, not a proof."""
import sys, json, numpy as np
from PIL import Image
from scipy.optimize import linprog
D = json.load(open('dump_p5h.rough.json')); P = np.load('/tmp/pit/mouthP/built/piece.rough.npz'); xm = P['v'][P['part'] == 1][:, 0].astype(float)
lum = np.array(D['points']['lum']); OLD = {"left": [[16, 1.0], [19, 0.85], [27, 0.6]], "right": [[14, 1.0], [18, 0.7], [24, 0.7], [26.5, 0.3]]}
def gcurve(curve, mm):
    mm = np.asarray(mm, float); out = np.ones(len(mm))
    for side, pick in (('left', mm < 0), ('right', mm >= 0)):
        st = curve.get(side)
        if st: out[pick] = np.interp(np.abs(mm[pick]), [q[0] for q in st], [q[1] for q in st])
    return out
g_old = gcurve(OLD, xm); lum0 = lum / g_old
px = np.array(D['px'], float); x = px[:, 0].astype(int); a, b, c = (px[:, k].astype(int) for k in (3, 4, 5)); w0, w1 = px[:, 6], px[:, 7]; w2 = 1 - w0 - w1; lit = px[:, 9]
STEP = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0; START = 10.0; ux = np.unique(np.concatenate([np.arange(START, 27.01, STEP), [25.25, 25.5, 25.75, 27.1]])); J = len(ux)
var = xm > START - STEP; idx = np.where(var, 0, -1)
def mix(mm):  # a point's gain as a mix of the stops' gains and of 1 (inward of the first stop, over STEP mm)
    wj = np.zeros(J); one = 0.0
    if mm <= ux[0] - STEP: one = 1.0
    elif mm < ux[0]: t = (mm - (ux[0] - STEP)) / STEP; wj[0] = t; one = 1 - t
    elif mm >= ux[-1]: wj[-1] = 1.0
    else: j = np.searchsorted(ux, mm, side='right') - 1; t = (mm - ux[j]) / (ux[j + 1] - ux[j]); wj[j] = 1 - t; wj[j + 1] = t
    return wj, one
MIX = [mix(m) for m in xm]
cols = np.unique(x); n = len(cols); ENDS, LIT = 4, 0.25
A = np.zeros((n, J)); a0 = np.zeros(n)
for k, q in enumerate(cols):
    s = x == q; m = s.sum()
    for vv, ww in ((a[s], w0[s]), (b[s], w1[s]), (c[s], w2[s])):
        contrib = lit[s] * ww * lum0[vv] / m
        for v_, c_ in zip(vv, contrib):
            if idx[v_] < 0: a0[k] += c_ * (g_old[v_] if xm[v_] < 0 else 1.0)
            else: A[k] += c_ * MIX[v_][0]; a0[k] += c_ * MIX[v_][1]
inside = (np.arange(n) >= ENDS) & (np.arange(n) < n - ENDS)
def comb(g):
    col = A @ g + a0; med = np.sort(col)[n >> 1]; r = col / med; return int((inside & (r < LIT)).sum()), float(r[inside].min()), med, cols[inside & (r < LIT)]
g_asbuilt = np.interp(ux, [q[0] for q in OLD['right']], [q[1] for q in OLD['right']])
print('stops', J, 'from', ux[0], 'to', ux[-1], 'mm; the comb as built by this reckoning:', comb(g_asbuilt)[:2], 'columns', comb(g_asbuilt)[3], '; right side unshaded:', comb(np.ones(J))[:2])
# the page's band
K = np.load('/tmp/s90/w4_rough_laugh.pose.json.kinds.npz'); box = K['box']; up = K['major'][:-1, :-1] == 30
im = np.asarray(Image.open('/tmp/s89/st/p5h_rough_laugh_seat26.3.png').convert('RGB')).astype(float)[box[1]:box[3], box[0]:box[2]]; Lp = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
pc = np.where(up.any(0))[0]; N = len(pc); n6 = round(N / 6); third = N // 3; mm_of = lambda q: xm.min() + (xm.max() - xm.min()) * (q - pc[0]) / (pc[-1] - pc[0])
ys, xs = np.where(up); pmm = mm_of(xs); pL = Lp[ys, xs]; ci = np.searchsorted(pc, xs)
band = ci >= N - n6; mid = (ci >= third) & (ci < N - third); Mlum = pL[mid].mean(); Rb = pL[band].mean()
print(f'page band: columns {N}, band {n6} (from {mm_of(pc[N - n6]):.1f} mm), my read as built right {Rb:.1f} over middle {Mlum:.1f} = {Rb / Mlum:.3f} (the page\'s own 0.884); the middle third reaches to {mm_of(pc[N - third - 1]):.1f} mm')
go = gcurve(OLD, pmm)
def B_of(mm):
    r_ = [mix(m_) for m_ in mm]; return np.array([q[0] for q in r_]), np.array([q[1] for q in r_])
Bb, oneb = B_of(pmm[band]); cb = pL[band] / go[band] ** (1 / 2.2)
def page_right(g): return 0.884 * ((cb * (Bb @ g + oneb) ** (1 / 2.2)).mean() / Mlum) / (Rb / Mlum)
print(f'check: the as-built curve by this rule gives right {page_right(g_asbuilt):.3f}; right side unshaded {page_right(np.ones(J)):.3f}')
med0 = comb(np.ones(J))[2]
# the page's row 2 (no column inside the row, 6 at each end left out, under 0.8 of the row's median): a column's Lum under a curve = its Lum unshaded x gain ^ (1 / 2.2)
colL = np.array([pL[ci == k].mean() for k in range(N)]); medP = np.sort(colL)[N >> 1]; cmm = mm_of(pc); cgo = gcurve(OLD, cmm)
print(f'page row 2 by my read of the seat\'s still as built: columns inside under 0.8 of the median {int(((colL < 0.8 * medP) & (np.arange(N) >= 6) & (np.arange(N) < N - 6)).sum())} (the page\'s own on its front still: 0)')
R2 = []
for k in range(N):
    if k < 6 or k >= N - 6 or cmm[k] <= START - STEP: continue
    need = min(1.0, (0.8 * 1.004 * medP / (colL[k] / cgo[k] ** (1 / 2.2))) ** 2.2); wj, one = mix(cmm[k]); R2.append((wj, need - one))
ROW2 = '--row2' in sys.argv
def solve(mono, g_start, floor=0.02):
    g = g_start.copy()
    for rnd in range(8):
        grad = ((cb * (1 / 2.2) * np.maximum(Bb @ g + oneb, 1e-3) ** (1 / 2.2 - 1))[:, None] * Bb).sum(0)
        med = comb(g)[2]
        Aub = [-A[k] for k in range(n) if inside[k]]; bub = [-(LIT * 1.004 * med - a0[k]) for k in range(n) if inside[k]]
        if mono:
            for j in range(J - 1): r_ = np.zeros(J); r_[j] = -1; r_[j + 1] = 1; Aub.append(r_); bub.append(0.0)
        if ROW2:
            for wj, nd in R2: Aub.append(-wj); bub.append(-nd)
        res = linprog(grad, A_ub=np.array(Aub), b_ub=np.array(bub), bounds=[(floor, 1.0)] * J, method='highs')
        if not res.success: return None
        g = res.x
    return g
for mono in (True, False):
    best = None
    for st in (np.ones(J), g_asbuilt, np.full(J, 0.5)):
        g = solve(mono, st)
        if g is None: continue
        r = page_right(g); cc = comb(g)
        if cc[0] == 0 and (best is None or r < best[0]): best = (r, g, cc)
    if best is None: print('monotone' if mono else 'any shape', ': no curve found'); continue
    r, g, cc = best
    print(('with the page\'s row 2 kept, ' if ROW2 else '') + f'{"gain never rising outward" if mono else "any shape of curve"}: the least right band found {r:.3f} (bar 0.72); comb {cc[0]} columns, least inside {cc[1]:.3f}; curve, mm:gain ' + ' '.join(f'{u:.1f}:{v:.2f}' for u, v in zip(ux, g)))
    json.dump({"left": OLD['left'], "right": [[float(ux[0] - STEP), 1.0]] + [[float(u), float(max(0.02, round(v, 4)))] for u, v in zip(ux, g)]}, open(f'/tmp/s91/lp_{"mono" if mono else "any"}_{STEP}.json', 'w'))
