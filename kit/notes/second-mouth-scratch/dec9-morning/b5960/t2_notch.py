#!/usr/bin/env python3
"""SCRATCH t2_notch.py <glbio dir> <label=film glb>...: line 5 of my list by files (the notch between his two front upper teeth,
film; mn1b's bar (ii) 19 px against 18). A read by files AT REST, no draw; nothing is written. Head-file mm.
 (a) the draw teeth_upper: its lower edge as the lowest point in every 0.5 mm of x on |x| < 9 mm, front half of the row in z;
     the notch = the highest stretch of that edge between the two front teeth's tips; its depth and width;
 (b) the upper lip's lower edge at the middle: the loop's copies (part-5 points of the head's draw that stand on a skin point)
     on the upper half, the lowest y on |x| < 9 mm;
 (c) what the row shows at rest under the lip: lip edge y - tooth edge y, per column of 0.5 mm.
The page reads the laugh close up; this is the rest alone, and says so."""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
out = {}
for kv in sys.argv[2:]:
    n, p = kv.split('=', 1); g, b = glbio.load(p)
    U = glbio.read_draw(g, b, 'teeth_upper'); P = U['attrs']['POSITION'].astype(float); T = U['idx'].reshape(-1, 3)
    if np.abs(P).max() < 2.0: P = P * 1000.0
    H = glbio.read_draw(g, b, 'head'); HP = H['attrs']['POSITION'].astype(float); part = H['attrs']['_PART'].reshape(-1).astype(int)
    if np.abs(HP).max() < 2.0: HP = HP * 1000.0
    print('%s: teeth_upper points %d, triangles %d, shapes %s; box x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f' % (n, len(P), len(T), U['names'] if len(U['names']) < 4 else len(U['names']), *[v for a in range(3) for v in (P[:, a].min(), P[:, a].max())]))
    zf = P[np.abs(P[:, 0]) < 9][:, 2].max(); xs = np.arange(-9.0, 9.0, 0.5); edge = []
    # the lower edge by triangles: sample every triangle's edges finely, keep the lowest y per column among the front 4 mm in z
    A = P[T]; S = []
    for i, j in ((0, 1), (1, 2), (2, 0)):
        for t in np.linspace(0, 1, 9): S.append(A[:, i] * (1 - t) + A[:, j] * t)
    S = np.concatenate(S); S = S[(S[:, 2] > zf - 4.0)]
    for x in xs:
        m = (S[:, 0] >= x) & (S[:, 0] < x + 0.5); edge.append(S[m, 1].min() if m.any() else np.nan)
    edge = np.array(edge); out[n] = edge
    skin = HP[part == 0]; p5 = np.nonzero(part == 5)[0]; d = np.array([np.linalg.norm(skin - HP[i], axis=1).min() for i in p5]); Q = HP[p5[d < 1e-3]]
    up = Q[(np.abs(Q[:, 0]) < 12) & (Q[:, 1] > np.median(Q[:, 1]))]
    lipx = up[np.argsort(up[:, 0])]; lip = np.interp(xs + 0.25, lipx[:, 0], lipx[:, 1]) if len(lipx) > 1 else np.full(len(xs), np.nan)
    print('   the row\'s lower edge, y per 0.5 mm of x from -9 to +9 (his right to his left): ' + ' '.join('%.2f' % v for v in edge))
    mid = np.abs(xs + 0.25) < 3.0; k = int(np.nanargmax(np.where(mid, edge, -1e9))); tipR = float(np.nanmin(edge[(xs + 0.25 < xs[k]) & (xs + 0.25 > -8)])); tipL = float(np.nanmin(edge[(xs + 0.25 > xs[k] + 0.5) & (xs + 0.25 < 8)]))
    lev = max(tipR, tipL) + 0.25; wide = edge > lev; a = k
    while a > 0 and wide[a - 1]: a -= 1
    c = k
    while c < len(xs) - 1 and wide[c + 1]: c += 1
    print('   the notch: its top at x %.2f to %.2f, y %.2f; the front teeth\'s tips y %.2f (his right) and %.2f (his left); its top stands %.2f mm over the higher tip and %.2f mm over the lower tip; width at 0.25 mm over the higher tip: %.1f mm (x %.2f to %.2f)' % (xs[k], xs[k] + 0.5, edge[k], tipR, tipL, edge[k] - max(tipR, tipL), edge[k] - min(tipR, tipL), (c - a + 1) * 0.5, xs[a], xs[c] + 0.5))
    print('   the upper lip\'s lower edge at rest (loop copies on |x| < 12: %d): y at x %s = %s; in the columns: %s' % (len(lipx), np.round(lipx[:, 0], 1).tolist(), np.round(lipx[:, 1], 2).tolist(), ' '.join('%.2f' % v for v in lip)))
    show = lip - edge
    print('   lip edge y - tooth edge y at rest, per column (over 0: the tooth hangs under the lip\'s edge): ' + ' '.join('%.2f' % v for v in show))
    print('   at the notch\'s column %.2f mm; the most on |x| < 9: %.2f mm; mouth node %s mm' % (show[k], float(np.nanmax(show)), np.round(np.array(next(x for x in g['nodes'] if x.get('name') == 'mouth')['translation']) * 1000, 3).tolist()))
ks = list(out)
for i in range(1, len(ks)):
    d = out[ks[i]] - out[ks[0]]; print('%s against %s: the lower edge differs by %.3f to %.3f mm over the columns (mean %.3f)' % (ks[i], ks[0], np.nanmin(d), np.nanmax(d), np.nanmean(d)))
