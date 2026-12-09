#!/usr/bin/env python3
"""SCRATCH comb_forecast.py <dump.rough.json> <fit.json> [curve.json ...]: arithmetic, no build, no bar.
From the scene row's own print (qdump.sh): every px of Donnie's upper row in the seat's cell at the laugh's peak, the three points under it, their weights, its paint and its
light by the three lamps. The ends' shade multiplies a point's colour by g(|x| mm of the piece); a refit multiplies the point's lum by g_new / g_old, the lamps' light stays.
Prints: the comb's row by the test's own rule (columns inside the row, SLIT_ENDS at each end left out, lit under SLIT_LIT of the row's median) for the head as it is and for
each curve given; the right and left sixths of the row's columns as a stand-in for the page's end bands (mean of paint x light over the band's px, over the middle third's)."""
import sys, json, numpy as np
D = json.load(open(sys.argv[1])); fit = json.load(open(sys.argv[2]))
P = np.load('/tmp/pit/mouthP/built/piece.rough.npz'); mm = P['v'][P['part'] == 1].astype(float)
pts = D['points']; X = np.array(pts['x']); lum = np.array(pts['lum']); assert len(X) == len(mm), (len(X), len(mm))
A = np.polyfit(mm[:, 0], X, 1); res = X - np.polyval(A, mm[:, 0])
print(f'points {len(X)}; the draw\'s x against the piece\'s x in mm, point for point in order: slope {A[0]:.6f} per mm, offset {A[1]:.5f}, worst residue {np.abs(res).max()/abs(A[0]):.3f} mm')
xm = mm[:, 0]
def gain(curve):
    g = np.ones(len(xm))
    for side, pick in (('left', xm < 0), ('right', xm >= 0)):
        st = (curve or {}).get(side)
        if not st: continue
        sx = np.array([q[0] for q in st], float); sg = np.array([q[1] for q in st], float)
        g[pick] = np.interp(np.abs(xm[pick]), sx, sg)
    return g
old = (fit.get('teethEndsShade') or {}).get('rough'); g_old = gain(old)
px = np.array(D['px'], float); x = px[:, 0].astype(int); dm = px[:, 2].astype(int); a, b, c = (px[:, k].astype(int) for k in (3, 4, 5)); w0, w1 = px[:, 6], px[:, 7]; w2 = 1 - w0 - w1; paint, lit = px[:, 8], px[:, 9]
own = dm == 1
chk = w0 * lum[a] + w1 * lum[b] + w2 * lum[c]
print(f'px of upper teeth {len(px)}, of the draw teeth_upper {int(own.sum())}; paint by the points again against the test\'s: worst difference {np.abs(chk - paint)[own].max():.2e}')
pxmm = w0 * xm[a] + w1 * xm[b] + w2 * xm[c]
SLIT_ENDS, SLIT_LIT = 4, 0.25
def row(g_new, say, table=False):
    l2 = lum * g_new / g_old; p2 = np.where(own, w0 * l2[a] + w1 * l2[b] + w2 * l2[c], paint); t = p2 * lit
    cols = np.unique(x); col = np.array([t[x == q].mean() for q in cols]); med = np.sort(col)[len(col) >> 1]
    ins = np.arange(len(cols)); ins = (ins >= SLIT_ENDS) & (ins < len(cols) - SLIT_ENDS)
    r = col / med; dark = cols[ins & (r < SLIT_LIT)]
    n6 = round(len(cols) / 6); third = len(cols) // 3
    band = lambda pick: t[np.isin(x, cols[pick])].mean()
    idx = np.arange(len(cols)); L = band(idx < n6); R = band(idx >= len(cols) - n6); M = band((idx >= third) & (idx < len(cols) - third)); whole = t.mean()
    print(f'{say}: {len(cols)} columns, {int(ins.sum())} inside; lit under {SLIT_LIT} of the median: {len(dark)} ({" ".join(str(q) for q in dark)}); under 0.35: {int((ins & (r < 0.35)).sum())}; least inside {r[ins].min():.3f}; stand-in for the page (paint x light, linear): left band {L/M:.3f}, right band {R/M:.3f} of the middle third; whole row over the middle {whole/M:.3f}')
    if table:
        print('  the right end, column: x, share of the median, mean mm of its px, least and most mm, mean old gain of its px')
        go = w0 * g_old[a] + w1 * g_old[b] + w2 * g_old[c]
        for k in range(len(cols) - 30, len(cols)):
            s = x == cols[k]
            print(f'   {cols[k]} {"in " if ins[k] else "end"} {r[k]:.3f}  mm {pxmm[s].mean():6.1f} ({pxmm[s].min():5.1f} to {pxmm[s].max():5.1f})  gain {go[s].mean():.2f}  px {int(s.sum())}  light alone {lit[s].mean()/np.median([lit[x==q].mean() for q in cols]):.3f}')
    return dict(cols=cols, r=r, ins=ins, L=L / M, R=R / M, whole=whole / M)
base = row(g_old, 'as built', table=True)
row(np.ones(len(xm)), 'no ends\' shade at all')
for f in sys.argv[3:]:
    cv = json.load(open(f)); row(gain(cv), f'curve {f} {json.dumps(cv)}')
# the floor: the least gain each point may take, over the unshaded head, while every inside column that uses it stays at SLIT_LIT of the median or over
# (the middle of the row unshaded, so the median stands); written as a curve of stops at the points' own |x|, per side. Margin 2 in 100.
def floor_curve(monotone, tail=0.02, margin=1.02):
    g1 = np.ones(len(xm)); l2 = lum / g_old; p2 = w0 * l2[a] + w1 * l2[b] + w2 * l2[c]; t = p2 * lit
    cols = np.unique(x); col = np.array([t[x == q].mean() for q in cols]); med = np.sort(col)[len(col) >> 1]
    need_v = np.zeros(len(xm))
    for k, q in enumerate(cols):
        if k < SLIT_ENDS or k >= len(cols) - SLIT_ENDS: continue
        nd = min(1.0, margin * SLIT_LIT * med / col[k]); s = x == q
        for arr in (a[s], b[s], c[s]): np.maximum.at(need_v, arr, nd)
    out = {}
    for side, pick in (('left', xm < 0), ('right', xm >= 0)):
        ax = np.round(np.abs(xm[pick]), 2); ux = np.unique(ax); gv = np.array([max(tail, need_v[pick][ax == u].max()) for u in ux])
        keep = ux >= 9.0; ux, gv = ux[keep], gv[keep]
        if monotone: gv = np.maximum.accumulate(gv[::-1])[::-1]
        out[side] = [[8.9, 1.0]] + [[float(u), float(round(v, 4))] for u, v in zip(ux, gv)]
    return out
if '--floors' in sys.argv or True:
    for nm, mono in (('floor_any', False), ('floor_monotone', True)):
        cv = floor_curve(mono); json.dump(cv, open(f'/tmp/s91/{nm}.json', 'w')); row(gain(cv), f'{nm} (stops at the points\' own x from 9 mm out; right side, mm: gain) ' + ' '.join(f'{q[0]:.1f}:{q[1]:.2f}' for q in cv['right']))
