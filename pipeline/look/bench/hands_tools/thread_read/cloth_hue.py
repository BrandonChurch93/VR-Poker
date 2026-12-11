# cloth_hue.py: the HUE of the cloth's dark by the twin rows, with the thread left out, on stills kept in /tmp and on /tmp copies of the
# approved pictures (the approved files are not opened; no draw). A read: no bar is called MET by it and no bar is moved.
#   python3 cloth_hue.py "STILL|NAME|x,y;...|W|F0|F1" ...      (cloth_rows.py read's own arguments)
# Geometry, edge, rows, box and the thread's px exactly as cloth_rows.py has them (its lines 14 to 32 are run as they stand, and the
# thread's cut is its line 47). By each twin row, on the lowest line of cloth within 0.030 W of the row (the line cr_sum.py and (RF1)
# read): the cloth's mean red, green and blue, each over the box's cloth's own; then the cloth's red less blue there and in the box (of
# 255) and the step between them; and blue's fall over red's fall ((1 - blue's share) / (1 - red's share): 1 is a dark that takes the
# same share of each, under 1 a dark that spares the blue).
import sys, numpy as np
src = open('/tmp/wp/thr2/cloth_rows.py').read().split('\n'); exec('\n'.join(src[11:32]))
for a in sys.argv[1:]:
    f, name, pts, W, f0, f1 = a.split('|'); W = float(W); px, dist, al = lay(f, pts, W); p, d, lu, rb, e, r1, r2, box, span = bands(px, dist, al, W, float(f0), float(f1))
    cb = np.median(p[box], 0); q = rb[box]; tb = np.median(p[box][q >= np.quantile(q, 0.97)], 0); cut = ((cb[0] - cb[2]) + (tb[0] - tb[2])) / 2; th = rb >= cut
    refc = p[box & ~th].mean(0); ref = lu[box & ~th].mean(); di = np.floor(d + 0.5).astype(int); out = []
    for rk in (r1, r2):
        v = {}
        for k in range(0, int(r2 + 0.070 * W) + 1):
            m = di == k; c = m & ~th
            if c.sum() >= 0.1 * m.sum() and abs(k - rk) <= 0.030 * W: v[k] = lu[c].mean() / ref
        lo = min(v, key=lambda k: v[k]); c = (di == lo) & ~th; col = p[c].mean(0); sh = col / refc
        out.append('row at %d px, lowest line %+d px (luma %.2f): red %.2f green %.2f blue %.2f of the box\'s cloth\'s; red less blue there %+.1f, in the box %+.1f, step %+.1f; blue\'s fall over red\'s %s'
                   % (rk, lo - rk, v[lo], sh[0], sh[1], sh[2], col[0] - col[2], refc[0] - refc[2], (col[0] - col[2]) - (refc[0] - refc[2]), '%.2f' % ((1 - sh[2]) / (1 - sh[0])) if sh[0] < 0.97 else 'not read (red falls under 3 in 100)'))
    print('%s: box\'s cloth %.0f, %.0f, %.0f; %s' % (name, refc[0], refc[1], refc[2], '; '.join(out)))
