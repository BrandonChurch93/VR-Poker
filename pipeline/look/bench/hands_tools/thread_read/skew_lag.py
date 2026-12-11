# skew_lag.py PRINT...: no picture opened. From hem_rows.py --rows prints (a head line, then "rows:", "rb", "lu" lines per stretch): how far
# the rows' pattern slides against the hem's edge between stretches of one cuff, with no picking of tops. The red less blue across the cuff
# (0 to 0.200 W in, steps of 0.005 W, laid to steps of 0.001 W), from 0.040 W in, less its own mean; the first and the last stretch slid
# against the middle one within 0.060 W either way; the slide of the greatest likeness (and that likeness, 1 is the same shape).
import sys, numpy as np
for f in sys.argv[1:]:
    L = open(f).read().splitlines(); by = {}
    for i, l in enumerate(L):
        if 'px of edge' in l:
            name, tag = l.split(':')[0].rsplit(', ', 1); rb = np.array([float(x) for x in L[i + 2].split()[1:]]); by.setdefault(name, {})[tag] = np.interp(np.arange(0, 0.2001, 0.001), np.arange(0, 0.2001, 0.005), rb)
    for name, s in by.items():
        if not all(t in s for t in ('first', 'middle', 'last')): continue
        out = []
        for t in ('first', 'last'):
            best = (-9, 0)
            for lag in range(-60, 61):
                a = s['middle'][40:201]; b = np.interp(np.arange(40, 201) + lag, np.arange(201), s[t]); a = a - a.mean(); b = b - b.mean(); c = float((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))
                if c > best[0]: best = (c, lag)
            out.append('%s against the middle: slid %+.3f W (likeness %.2f)' % (t, best[1] * 0.001, best[0]))
        print('%-34s %s' % (name[:34], ' | '.join(out)))
