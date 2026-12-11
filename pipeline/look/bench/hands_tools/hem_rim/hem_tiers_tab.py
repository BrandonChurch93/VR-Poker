# hem_tiers_tab.py: a table from prints already made (hemr's t_rows_400.txt, t_rows_833.txt, t_rows_1500.txt: hem_rows.py on the right cuff,
# both tiers, three or four lines a frame; no picture opened). Per frame and tier, the mean over the lines of: the rim over the cuff's
# median (the bar's own number), the rim over the sleeve's median, the cuff over the sleeve, and the last 3 px by both; then film less rough.
import re
for F in (400, 833, 1500):
    m = {}
    for l in open('/tmp/wp/hemr/t_rows_%d.txt' % F):
        if 'px of edge' not in l: continue
        t = l.split()[1]; g = lambda p: float(re.search(p, l).group(1)); c, s, r, l3 = g(r'cuff lum ([\d.]+)'), g(r'sleeve ([\d.]+)'), g(r'rim ([\d.]+)'), g(r'last 3 px ([\d.]+)')
        m.setdefault(t, []).append((r, r * c / s, c / s, l3, l3 * c / s, c, s, r * c))
    av = {t: [sum(x[j] for x in v) / len(v) for j in range(8)] for t, v in m.items()}
    for t in ('rough', 'film'): print('frame %4d %-5s (%d lines): rim over the cuff %.3f | rim over the sleeve %.3f | cuff over the sleeve %.3f | last 3 px over the cuff %.3f | over the sleeve %.3f | cuff %.1f, sleeve %.1f, rim %.1f steps of 255' % ((F, t, len(m[t])) + tuple(av[t])))
    print('frame %4d film less rough: rim over the cuff %+.3f | rim over the sleeve %+.3f | cuff over the sleeve %+.3f | last 3 px over the cuff %+.3f | over the sleeve %+.3f' % ((F,) + tuple(av['film'][j] - av['rough'][j] for j in range(5))))
