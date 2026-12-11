# thread_colour_line.py "STILL|NAME|x,y;x,y;...|X0|X1|SEARCH" ...: the thread's colour on a cuff at any frame, by thread_colour_bars.py's
# own measure (thread = the median of the px whose red less blue is in the top 3 in 100; cloth = the median of all the px taken; the same
# bars), on a band laid along the hem's seen edge instead of a box set by hand for frame 400.
# The seen edge: by column, within SEARCH px of the pinned line, the row where the 3 px above are most brighter than the 3 px below
# (the cuff's rim over the shade on the sleeve), a running median over 7 columns of every second column.
# The band: 14 to 52 px above that edge in columns X0 to X1. At frame 400 the box of thread_colour_bars.py (1715..1765, 1130..1168)
# lies 10 to 48 px above the pinned line and the pinned line 3 to 4 px above the seen edge, so 14 to 52 is the box's own place.
# A seventh field, the cuff's W over 225, scales the band and its moves for a cuff seen smaller (the left cuff at frames 833 and 1500).
# Printed for the band as it lies and moved 4 px down and 4 px up, since the cloth's median moves with how much of the pale lip the band holds.
# TCL=--mask writes a picture of what was taken (for my own eye; never pushed). A read: no bar is called MET on it.
import sys, os, numpy as np, colorsys
from PIL import Image
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
BARS = {'T1': (1.37, 1.61), 'hue': (0, 21), 'sat': (0.27, 0.44), 'r/g': (1.34, 1.40), 'g/b': (1.00, 1.27)}
for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, pts, x0, x1, search, *sc = a.split('|'); x0, x1, search = int(x0), int(x1), int(search); sc = float(sc[0]) if sc else 1.0   # sc: the cuff's W over 225, for a cuff seen smaller
    P = np.array([[float(v) for v in p.split(',')] for p in pts.split(';')])
    im = np.asarray(Image.open(f).convert('RGB')).astype(float); lu = lum(im.transpose(2, 0, 1))
    xs = np.arange(x0 - 12, x1 + 13, 2); ys = []
    for x in xs:
        y0 = np.interp(x, P[:, 0], P[:, 1]); col = lu[:, x - 2:x + 3].mean(1)
        ys.append(max((col[y - 3:y].mean() - col[y + 1:y + 4].mean(), y) for y in range(int(y0) - search, int(y0) + search + 1))[1] + 0.5)
    ys = np.array(ys); sm = np.array([np.median(ys[max(0, i - 3):i + 4]) for i in range(len(ys))]); off = sm - np.interp(xs, P[:, 0], P[:, 1])
    Y, X = np.mgrid[int(sm.min()) - 62:int(sm.max()) + 8, x0:x1]; up = np.interp(X, xs, sm) - Y   # px above the seen edge, by column
    res = []
    for d in (0, 4 * sc, -4 * sc):   # the band moved d px down
        sel = (up >= 14 * sc - d) & (up <= 52 * sc - d); p = im[Y[sel], X[sel]]; rb = p[:, 0] - p[:, 2]; t = np.median(p[rb >= np.quantile(rb, 0.97)], 0); c = np.median(p, 0)
        h, s, _ = colorsys.rgb_to_hsv(*(t / 255)); res.append((len(p), t, c, {'T1': lum(t) / lum(c), 'hue': h * 360, 'sat': s, 'r/g': t[0] / t[1], 'g/b': t[1] / t[2]}))
        if d == 0 and '--mask' in os.environ.get('TCL', ''):
            o = im[Y[:, 0].min():Y[:, 0].max() + 1, x0:x1].copy(); o[sel] = o[sel] * 0.6 + 80; k = np.zeros(sel.shape, bool); k[sel] = rb >= np.quantile(rb, 0.97); o[k] = (0, 255, 0)
            Image.fromarray(o.astype('uint8')).resize((o.shape[1] * 4, o.shape[0] * 4), Image.NEAREST).save(os.path.dirname(f) + '/mask_%s.png' % name.replace(' ', '_'))
    n, t, c, v = res[0]; out = lambda v: ['%s by %.3f' % (k, (BARS[k][0] - v[k]) if v[k] < BARS[k][0] else (v[k] - BARS[k][1])) for k in v if not (BARS[k][0] <= v[k] <= BARS[k][1])]
    allout = sorted(set(sum([out(r[3]) for r in res], [])))
    print(f"{name}: edge {np.median(off):+.1f} px from the pinned line ({off.min():+.1f} to {off.max():+.1f}); {n} px; thread {t.astype(int).tolist()} luma {lum(t):.1f}; cloth {c.astype(int).tolist()} luma {lum(c):.1f}; "
          f"T1 {v['T1']:.3f} (4 px down {res[1][3]['T1']:.3f}, 4 px up {res[2][3]['T1']:.3f}); hue {v['hue']:.1f}; sat {v['sat']:.3f}; r/g {v['r/g']:.3f}; g/b {v['g/b']:.3f}; "
          f"outside as it lies: {'; '.join(out(v)) or 'none'}; outside at any of the three places: {'; '.join(allout) or 'none'}")
