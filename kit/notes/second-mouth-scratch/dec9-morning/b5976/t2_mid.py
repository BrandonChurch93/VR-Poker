#!/usr/bin/env python3
"""SCRATCH t2_mid.py <glbio dir> <label=film glb>...: line 5 of my list by files AT REST (the notch, film; mn1b's bar (ii) 19 px against 18
on the opening's middle column x 193 to 195, while the notch's own column is x 191 to 193). No draw; nothing is written. Head-file mm.
Where the opening's middle stands beside the upper row's middle, sideways:
 (a) the lips' loop copies (part-5 points of the head's draw that stand on a skin point): the two corners (least and greatest x), their middle;
     the upper lip's lowest copy and the lower lip's highest copy on |x| < 6 (the lips' own middle as the file has it);
 (b) the upper row: its box's middle in x, and the notch's top column (the highest stretch of the lower edge on |x| < 3);
 (c) the lower row: its box's middle in x;
 (d) the node mouth's x and the fit's origin x (given as the third argument on, name=value).
This is the rest alone; the page reads the laugh close up from the seat at 26.3 degrees, and says so."""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
for kv in sys.argv[2:]:
    n, p = kv.split('=', 1); g, b = glbio.load(p)
    def pts(name):
        D = glbio.read_draw(g, b, name); P = D['attrs']['POSITION'].astype(float)
        return (P * 1000.0 if np.abs(P).max() < 2.0 else P), D
    HP, H = pts('head'); part = H['attrs']['_PART'].reshape(-1).astype(int)
    skin = HP[part == 0]; p5 = np.nonzero(part == 5)[0]; d = np.array([np.linalg.norm(skin - HP[i], axis=1).min() for i in p5]); Q = HP[p5[d < 1e-3]]
    cR = Q[np.argmin(Q[:, 0])]; cL = Q[np.argmax(Q[:, 0])]; midx = 0.5 * (cR[0] + cL[0]); ymid = 0.5 * (cR[1] + cL[1])
    near = Q[np.abs(Q[:, 0] - midx) < 6]; up = near[near[:, 1] > np.median(near[:, 1])]; lo = near[near[:, 1] <= np.median(near[:, 1])]
    print('%s: loop copies %d; corners x %.2f (his right, y %.2f) and %.2f (his left, y %.2f); their middle x %.2f' % (n, len(Q), cR[0], cR[1], cL[0], cL[1], midx))
    if len(up): print('   upper lip copies within 6 mm of that middle: %d, x %.2f to %.2f, mean x %.2f; the lowest stands at x %.2f' % (len(up), up[:, 0].min(), up[:, 0].max(), up[:, 0].mean(), up[np.argmin(up[:, 1]), 0]))
    if len(lo): print('   lower lip copies within 6 mm of that middle: %d, x %.2f to %.2f, mean x %.2f; the highest stands at x %.2f' % (len(lo), lo[:, 0].min(), lo[:, 0].max(), lo[:, 0].mean(), lo[np.argmax(lo[:, 1]), 0]))
    P, U = pts('teeth_upper'); T = U['idx'].reshape(-1, 3); zf = P[np.abs(P[:, 0]) < 9][:, 2].max(); A = P[T]; S = []
    for i, j in ((0, 1), (1, 2), (2, 0)):
        for t in np.linspace(0, 1, 9): S.append(A[:, i] * (1 - t) + A[:, j] * t)
    S = np.concatenate(S); S = S[S[:, 2] > zf - 4.0]; xs = np.arange(-3.0, 3.0, 0.25)
    e = np.array([S[(S[:, 0] >= x) & (S[:, 0] < x + 0.25), 1].min() if ((S[:, 0] >= x) & (S[:, 0] < x + 0.25)).any() else np.nan for x in xs]); k = int(np.nanargmax(e))
    print('   upper row: box x %.2f to %.2f, middle %.2f; the notch\'s top at x %.2f to %.2f (y %.2f), by columns of 0.25 mm' % (P[:, 0].min(), P[:, 0].max(), 0.5 * (P[:, 0].min() + P[:, 0].max()), xs[k], xs[k] + 0.25, e[k]))
    notch = xs[k] + 0.125
    try:
        L, _ = pts('teeth_lower'); print('   lower row: box x %.2f to %.2f, middle %.2f' % (L[:, 0].min(), L[:, 0].max(), 0.5 * (L[:, 0].min() + L[:, 0].max())))
    except Exception as ex: print('   lower row: not read (%s)' % type(ex).__name__)
    mn = np.array(next(x for x in g['nodes'] if x.get('name') == 'mouth')['translation']) * 1000
    print('   node mouth x %.2f; skin points %d, box x %.2f to %.2f, middle %.2f' % (mn[0], len(skin), skin[:, 0].min(), skin[:, 0].max(), 0.5 * (skin[:, 0].min() + skin[:, 0].max())))
    print('   SIDEWAYS: the notch stands %.2f mm from the corners\' middle (over 0: to his left of it), %.2f mm from the node mouth' % (notch - midx, notch - mn[0]))
