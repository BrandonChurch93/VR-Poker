# row_line.py "STILL.png|name|x,y;...|W|f0|f1" ...: B6104 (4), on paper, no draw. Which px the row's tool (cloth_rows.py, as it stands: its own lines
# are run from its own file up to its "mode" line; the file is not touched) counts and drops in each 1 px line about the first row: the line's px,
# how many the tool calls THREAD (red less blue at or over its cut), how many it keeps as cloth, its rule (a line reads a number only when its cloth
# is 1 in 10 of its px or more), the number the tool prints, and beside it, in no bar: the few cloth px' mean, the thread px' mean, all px' mean.
import sys, numpy as np
src = open('/tmp/wp/thr2/cloth_rows.py').read(); argv = sys.argv; sys.argv = [argv[0], 'read']; exec(src[:src.index('mode = sys.argv[1]')]); sys.argv = argv
for a in sys.argv[1:]:
    f, name, pts, W, f0, f1 = a.split('|'); W = float(W); px, dist, al = lay(f, pts, W); p, d, lu, rb, e, r1, r2, box, span = bands(px, dist, al, W, float(f0), float(f1))
    cb = np.median(p[box], 0); q = rb[box]; tb = np.median(p[box][q >= np.quantile(q, 0.97)], 0); cut = ((cb[0] - cb[2]) + (tb[0] - tb[2])) / 2; th = rb >= cut
    ref = lu[box & ~th].mean(); di = np.floor(d + 0.5).astype(int)
    print('%s: rows %d and %d px in; box %d px; red less blue: the box\'s cloth %.1f, its thread %.1f, the cut %.1f; the box\'s cloth (thread left out) %.1f steps' % (name, r1, r2, box.sum(), cb[0] - cb[2], tb[0] - tb[2], cut, ref))
    for k in range(r1 - 4, r1 + 6):
        m = di == k; c = m & ~th; t = m & th; n = int(m.sum()); nc = int(c.sum())
        print('   line %2d px in%s: %3d px, thread %3d, cloth %3d (share %.2f; the rule needs %4.1f cloth px) | the tool prints %s | in no bar: cloth px %s, thread px %s, all px %.3f; red less blue of the line, median %.1f, lowest %.1f' % (
            k, ' (row)' if k == r1 else '      ', n, int(t.sum()), nc, t.sum() / max(n, 1), 0.1 * n, ('%.3f' % (lu[c].mean() / ref)) if nc >= 0.1 * n else 'no number',
            ('%.3f' % (lu[c].mean() / ref)) if nc else 'none', ('%.3f' % (lu[t].mean() / ref)) if t.any() else 'none', lu[m].mean() / ref, np.median(rb[m]), rb[m].min()))
