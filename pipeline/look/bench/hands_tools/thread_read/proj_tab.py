# proj_tab.py TIER: no picture opened. From t_proj_thread_TIER.txt: (1) the still's top nearest each row the geometry lays, and how far apart
# they are; (2) by the geometry, the first row's way from the hem's ring and the gap between the rows, where the cuff faces the eye by 0.60
# or more and where by less.
import re, sys, numpy as np
tier = sys.argv[1]; side = None; d1, d2, hi, lo = [], [], {}, {}
for l in open('/tmp/wp/thr2/t_proj_thread_%s.txt' % tier):
    if l.startswith(tier): side = l.split(':')[0]; continue
    p = [x.strip() for x in l.split('|')]
    if len(p) < 4: continue
    f = float(p[1]); g = [None if x.strip() == 'none' else float(x) for x in p[2].split(',')]; tops = [float(x) for x in re.findall(r'([0-9.]+) \(\+', p[3])]
    for k, dd in ((0, d1), (1, d2)):
        if g[k] is not None and tops:
            t = min(tops, key=lambda x: abs(x - g[k]))
            if abs(t - g[k]) < 0.03: dd.append(t - g[k])
            else: print('   %s x %s facing %.2f: no top of the still within 0.030 W of the geometry\'s %s row at %.3f (tops: %s)' % (side, p[0], f, ('first', 'second')[k], g[k], p[3][:60]))
    b = hi if f >= 0.60 else lo
    if g[0] is not None: b.setdefault(side, []).append((g[0], None if g[1] is None else g[1] - g[0]))
print('%s: the still\'s top less the geometry\'s row: first row %+.3f to %+.3f W (%d corners), second row %+.3f to %+.3f W (%d corners)' % (tier, min(d1), max(d1), len(d1), min(d2), max(d2), len(d2)))
for name, b in (('facing 0.60 or more', hi), ('facing under 0.60', lo)):
    for s, r in b.items():
        gp = [x[1] for x in r if x[1] is not None]; print('   %s, %s: %d corners | first row %.3f to %.3f W from the ring at v 0.1920 | the gap between the rows %s' % (s, name, len(r), min(x[0] for x in r), max(x[0] for x in r), ('%.3f to %.3f W (%d corners; at %d the second row is not met)' % (min(gp), max(gp), len(gp), len(r) - len(gp))) if gp else 'not met'))
