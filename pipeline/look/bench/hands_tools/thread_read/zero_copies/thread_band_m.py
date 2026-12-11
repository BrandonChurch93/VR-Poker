# thread_band_m.py = thread_band.py with one more line: the MEAN of the same px the box band takes (B6072 (5)). thread_band.py stays as it is.
# thread_band.py "STILL|NAME|x,y;x,y;...|W|F0|F1" ...: the thread's luma over its cloth's (T1) and the colour's four, by the bars' own measure
# (thread = the median of the 3 in 100 px with the highest red less blue; cloth = the median of all the px taken), on a band whose place is
# NAMED the same way on every cuff, ours and the copies': from the cuff's own twin stitch rows.
# The line is the hem as pinned (walked with the cuff on the walk's left, as hem_bars.py walks it). The tool then
#   1. finds the seen edge: the one slide of the whole line along its normal, within 14 px, where the 3 px on the cuff's side are most
#      brighter than the 3 px on the sleeve's side (mean over the part of the line taken);
#   2. finds the twin rows: the two highest peaks of red less blue across the cuff, 0.02 to 0.24 W in from that edge, at least 0.04 W apart;
#   3. takes the bands, counted in W so that a cuff seen larger takes the same cloth:
#        box   : 0.031 W on the hem's side of the first row to 0.070 W past the second (the place of ours' right box at frame 400, in rows)
#        tight : 0.020 W either side of the two rows
#        box moved 0.018 W toward the hem and 0.018 W away (4 px on ours)
# F0, F1: the part of the line's length taken (0 to 1), set by eye to hold rows and cloth alone (no button, placket, skin).
# TB=--mask writes a picture of the box band (for my own eye; never pushed). A read: no bar is called MET by it and no bar is moved.
import sys, os, numpy as np, colorsys
from PIL import Image
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, pts, W, f0, f1 = a.split('|'); W, f0, f1 = float(W), float(f0), float(f1)
    P = np.array([[float(v) for v in p.split(',')] for p in pts.split(';')]); im = np.asarray(Image.open(f).convert('RGB')).astype(float)
    seg = np.diff(P, axis=0); sl = np.hypot(seg[:, 0], seg[:, 1]); cum = np.concatenate([[0], np.cumsum(sl)]); Ltot = cum[-1]
    reach = int(0.30 * W) + 20; x0, x1 = int(P[:, 0].min()) - reach, int(P[:, 0].max()) + reach; y0, y1 = int(P[:, 1].min()) - reach, int(P[:, 1].max()) + reach
    x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, im.shape[1]), min(y1, im.shape[0]); Y, X = np.mgrid[y0:y1, x0:x1]
    best = np.full(X.shape, 1e9); dist = np.zeros(X.shape); along = np.zeros(X.shape)
    for i, ((ax, ay), (dx, dy)) in enumerate(zip(P[:-1], seg)):
        t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1); qx, qy = ax + t * dx, ay + t * dy; d = np.hypot(X - qx, Y - qy)
        s = np.sign((X - ax) * dy - (Y - ay) * dx)   # plus on the walk's left (the cuff's side), y running down
        m = d < best; best[m] = d[m]; dist[m] = (d * s)[m]; along[m] = (cum[i] + t * sl[i])[m]
    crop = im[y0:y1, x0:x1]; lu = lum(crop.transpose(2, 0, 1)); rb = crop[..., 0] - crop[..., 2]; inpart = (along > f0 * Ltot) & (along < f1 * Ltot)
    def prof(v, lo, hi): return np.array([v[inpart & (dist >= d - 0.5) & (dist < d + 0.5)].mean() for d in range(lo, hi)])
    pl = prof(lu, -20, 21); step = [(pl[k + 1:k + 4].mean() - pl[k - 3:k].mean(), k - 20) for k in range(3, len(pl) - 4)]; e = max(step)[1]   # the seen edge, px from the pinned line (plus = toward the cuff)
    pr = prof(rb, e + int(0.02 * W), e + int(0.24 * W) + 1); base = e + int(0.02 * W); pk = [k for k in range(1, len(pr) - 1) if pr[k] >= pr[k - 1] and pr[k] > pr[k + 1]]; pk.sort(key=lambda k: -pr[k])
    r1 = pk[0]; r2 = next(k for k in pk[1:] if abs(k - r1) >= 0.04 * W); r1, r2 = sorted((r1, r2)); r1, r2 = r1 + base - e, r2 + base - e   # px in from the seen edge
    res = {}
    for key, lo, hi in (('box', r1 - 0.031 * W, r2 + 0.070 * W), ('tight', r1 - 0.020 * W, r2 + 0.020 * W), ('box toward the hem', r1 - 0.049 * W, r2 + 0.052 * W), ('box away', r1 - 0.013 * W, r2 + 0.088 * W)):
        sel = inpart & (dist - e >= lo) & (dist - e <= hi); p = crop[sel]; q = p[:, 0] - p[:, 2]; t = np.median(p[q >= np.quantile(q, 0.97)], 0); c = np.median(p, 0)
        h, s, _ = colorsys.rgb_to_hsv(*(t / 255)); res[key] = (len(p), t, c, lum(t) / lum(c), h * 360, s, t[0] / t[1], t[1] / t[2])
        if key == 'box': tm = p[q >= np.quantile(q, 0.97)].mean(0); ntk = int((q >= np.quantile(q, 0.97)).sum())
        if key == 'box' and '--mask' in os.environ.get('TB', ''):
            o = crop.copy(); o[sel] = o[sel] * 0.6 + 80; k = np.zeros(sel.shape, bool); k[sel] = q >= np.quantile(q, 0.97); o[k] = (0, 255, 0); ys, xs = np.nonzero(sel)
            o = o[max(ys.min() - 30, 0):ys.max() + 30, max(xs.min() - 30, 0):xs.max() + 30]; z = max(1, int(round(700 / max(o.shape[:2]))))
            Image.fromarray(o.astype('uint8')).resize((o.shape[1] * z, o.shape[0] * z), Image.NEAREST).save(os.environ.get('TB_OUT', '/tmp/wp/thr2/masks') + '/tb_%s.png' % ''.join(ch if ch.isalnum() else '_' for ch in name))
    n, t, c, T1, hue, sat, rg, gb = res['box']
    print(f"{name}: W {W:.0f}; edge {e:+d} px from the pinned line; rows {r1} and {r2} px in ({r1 / W:.3f}, {r2 / W:.3f} W); box {n} px, thread {t[0]:.0f}, {t[1]:.0f}, {t[2]:.0f} luma {lum(t):.1f}, cloth {c[0]:.0f}, {c[1]:.0f}, {c[2]:.0f} luma {lum(c):.1f}; "
          f"T1 box {T1:.3f} | tight {res['tight'][3]:.3f} | toward the hem {res['box toward the hem'][3]:.3f} | away {res['box away'][3]:.3f}; hue {hue:.1f}; sat {sat:.3f}; r/g {rg:.3f}; g/b {gb:.3f}; the tight band's cloth over the box's {lum(res['tight'][2]) / lum(c):.3f}, its thread over the box's {lum(res['tight'][1]) / lum(t):.3f}")
    print(f"   {name}: the {ntk} px taken, by the MEAN: thread {tm[0]:.1f}, {tm[1]:.1f}, {tm[2]:.1f}; r/g {tm[0] / tm[1]:.3f} (median's {rg:.3f}); g/b {tm[1] / tm[2]:.3f}; one level of the median's green is {t[0] / t[1] - t[0] / (t[1] + 1):.3f} of r/g")
