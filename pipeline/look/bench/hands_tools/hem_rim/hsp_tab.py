# hsp_tab.py PRINT: a table from hsp.sh's print: per stretch, the last 3 px over the cuff as it stands, shade off, turn off, both off, the
# share of the dark each gives back, the rim as it stands and with both off, and the cuff's median in steps of 255.
import re, sys
d = {}
for l in open(sys.argv[1]):
    m = re.match(r'(\S+)\s+(left|right), (\w+)\s+last 3 px ([\d.]+) = ([\d.]+) \| rim ([\d.]+) = ([\d.]+) \| cuff ([\d.]+) \| sleeve ([\d.]+) \| of the dark given back (\S+)', l)
    if m: d[(m.group(1), m.group(2) + ', ' + m.group(3))] = [float(m.group(i)) for i in (4, 5, 6, 7, 8, 9)] + [m.group(10)]
names = [k[1] for k in d if k[0] == 'as_it_stands']
for n in names:
    a, s, t, b = (d[(x, n)] for x in ('as_it_stands', 'shade', 'turn', 'both'))
    print('%-14s cuff %.1f | last 3 px: stands %.3f, shade off %.3f (%s), turn off %.3f (%s), both off %.3f (%s) | left with both off %d in 100 | rim: stands %.3f, both off %.3f | last 3 px in steps: %.1f, both off %.1f' % (n, a[4], a[0], s[0], s[6], t[0], t[6], b[0], b[6], round(100 * (1 - b[0]) / (1 - a[0])) if b[0] < 1 else 0, a[2], b[2], a[1], b[1]))
seg = [n for n in names if 'whole' not in n]
for x in ('as_it_stands', 'shade', 'turn', 'both'):
    v = [d[(x, n)][0] for n in seg]; print('%-12s the six stretches: last 3 px %.3f to %.3f; inside 0.936 to 1.168 on %d of 6' % (x, min(v), max(v), sum(0.936 <= y <= 1.168 for y in v)))
