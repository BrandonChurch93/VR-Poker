# cloth_rows.py: the cloth by the twin rows with the THREAD LEFT OUT, on stills kept in /tmp and on /tmp copies of the approved pictures
# (the approved files are not opened; no draw). A read: no bar is called MET by it and no bar is moved.
#   python3 cloth_rows.py find "STILL|NAME|x,y;...|W|BOXPX|EDGE|ROW1|ROW2|TIGHT"   finds the part of the line (F0, F1, steps of 0.01) that gives the
#        recorded print of thread_band.py back (box px, edge, rows, the tight span's cloth over the box's); prints every part that does
#   python3 cloth_rows.py read "STILL|NAME|x,y;...|W|F0|F1"                         the read, on the part given
# Geometry, edge, rows and bands exactly as thread_band.py lays them (one span for "tight"). New here: a px is THREAD when its red less blue
# lies over the half way between the box's cloth (median of all the box's px) and its thread (median of its 3 in 100 px highest in red less
# blue); the cloth is the rest. Printed: the control (the tool's own measure, to set beside the record); the span's cloth over the box's cloth
# with the thread left out; the cloth clear of the rows between them; and line by line from the seen edge inward (1 px a line) the cloth's mean
# luma over the box's cloth's, with the thread's share of the line.
import sys, numpy as np
from PIL import Image
L = np.array([0.2126, 0.7152, 0.0722])
def lay(f, pts, W):
    P = np.array([[float(v) for v in p.split(',')] for p in pts.split(';')]); im = np.asarray(Image.open(f).convert('RGB')).astype(float)
    seg = np.diff(P, axis=0); sl = np.hypot(seg[:, 0], seg[:, 1]); cum = np.concatenate([[0], np.cumsum(sl)]); Ltot = cum[-1]
    reach = int(0.30 * W) + 20; x0, x1 = int(P[:, 0].min()) - reach, int(P[:, 0].max()) + reach; y0, y1 = int(P[:, 1].min()) - reach, int(P[:, 1].max()) + reach
    x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, im.shape[1]), min(y1, im.shape[0]); Y, X = np.mgrid[y0:y1, x0:x1]
    best = np.full(X.shape, 1e9); dist = np.zeros(X.shape); along = np.zeros(X.shape)
    for i, ((ax, ay), (dx, dy)) in enumerate(zip(P[:-1], seg)):
        t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1); qx, qy = ax + t * dx, ay + t * dy; d = np.hypot(X - qx, Y - qy)
        s = np.sign((X - ax) * dy - (Y - ay) * dx); m = d < best; best[m] = d[m]; dist[m] = (d * s)[m]; along[m] = (cum[i] + t * sl[i])[m]
    crop = im[y0:y1, x0:x1]; near = np.abs(dist) <= 0.30 * W + 21
    return crop[near], dist[near], along[near] / Ltot
def bands(px, dist, al, W, f0, f1):
    inpart = (al > f0) & (al < f1); p, d = px[inpart], dist[inpart]; lu = p @ L; rb = p[:, 0] - p[:, 2]; di = np.floor(d + 0.5).astype(int)
    def prof(v, lo, hi): return np.array([v[di == k].mean() if (di == k).any() else np.nan for k in range(lo, hi)])
    pl = prof(lu, -20, 21); step = [(pl[k + 1:k + 4].mean() - pl[k - 3:k].mean(), k - 20) for k in range(3, len(pl) - 4)]; e = max(step)[1]
    pr = prof(rb, e + int(0.02 * W), e + int(0.24 * W) + 1); base = e + int(0.02 * W); pk = [k for k in range(1, len(pr) - 1) if pr[k] >= pr[k - 1] and pr[k] > pr[k + 1]]; pk.sort(key=lambda k: -pr[k])
    r1 = pk[0]; r2 = next(k for k in pk[1:] if abs(k - r1) >= 0.04 * W); r1, r2 = sorted((r1, r2)); r1, r2 = r1 + base - e, r2 + base - e
    box = (d - e >= r1 - 0.031 * W) & (d - e <= r2 + 0.070 * W); span = (d - e >= r1 - 0.020 * W) & (d - e <= r2 + 0.020 * W)
    return p, d - e, lu, rb, e, r1, r2, box, span
mode = sys.argv[1]
for a in sys.argv[2:]:
    if mode == 'find':
        f, name, pts, W, n, e0, a1, a2, tg = a.split('|'); W = float(W); px, dist, al = lay(f, pts, W); hits = []
        for i0 in range(0, 90):
            for i1 in range(i0 + 5, 101):
                try: p, d, lu, rb, e, r1, r2, box, span = bands(px, dist, al, W, i0 / 100, i1 / 100)
                except Exception: continue
                if (e, r1, r2) != (int(e0), int(a1), int(a2)) or abs(box.sum() - int(n)) > 60: continue
                t = (np.median(p[span], 0) @ L) / (np.median(p[box], 0) @ L); hits.append((abs(box.sum() - int(n)) + 1000 * abs(t - float(tg)), i0 / 100, i1 / 100, int(box.sum()), t))
        hits.sort(); print(name + ' (recorded: box %s px, tight over box %s): ' % (n, tg) + '; '.join('%.2f to %.2f gives %d px, %.3f' % h[1:] for h in hits[:4]) if hits else name + ': no part found'); sys.stdout.flush()
    else:
        f, name, pts, W, f0, f1 = a.split('|'); W = float(W); px, dist, al = lay(f, pts, W); p, d, lu, rb, e, r1, r2, box, span = bands(px, dist, al, W, float(f0), float(f1))
        cb = np.median(p[box], 0); q = rb[box]; tb = np.median(p[box][q >= np.quantile(q, 0.97)], 0); cut = ((cb[0] - cb[2]) + (tb[0] - tb[2])) / 2; th = rb >= cut
        ref = lu[box & ~th].mean(); mid = (d >= r1 + 0.020 * W) & (d <= r2 - 0.020 * W)
        print('%s: part %s to %s; W %.0f; edge %+d; rows %d and %d px in; box %d px' % (name, f0, f1, W, e, r1, r2, box.sum()))
        print('   control, the tool\'s own measure: the span\'s cloth over the box\'s %.3f; T1 box %.3f' % ((np.median(p[span], 0) @ L) / (cb @ L), (tb @ L) / (cb @ L)))
        print('   the thread left out: the span\'s cloth over the box\'s %.3f; the cloth clear of the rows between them %.3f; thread\'s share: box %.3f, span %.3f' % (lu[span & ~th].mean() / ref, lu[mid & ~th].mean() / ref if (mid & ~th).any() else float('nan'), th[box].mean(), th[span].mean()))
        def t1(sel):   # the thread (median of the band's 3 in 100 px highest in red less blue) over the band's cloth with the thread left out (median colour)
            q2 = rb[sel]; t = np.median(p[sel][q2 >= np.quantile(q2, 0.97)], 0); c = np.median(p[sel & ~th], 0); return (t @ L) / (c @ L), t @ L, c @ L
        print('   the thread over the cloth with the thread left out of the cloth: box %.3f (thread %.1f, cloth %.1f); span %.3f (thread %.1f, cloth %.1f)' % (t1(box) + t1(span)))
        di = np.floor(d + 0.5).astype(int); row = []
        for k in range(0, int(r2 + 0.070 * W) + 1):
            m = di == k; c = m & ~th; row.append('%d %.3f %.2f%s' % (k, lu[c].mean() / ref if c.sum() >= 0.1 * m.sum() else float('nan'), th[m].mean(), ' <-row' if k in (r1, r2) else ''))
        print('   line by line (px in from the seen edge, the cloth over the box\'s cloth, the thread\'s share): ' + ' | '.join(row))
