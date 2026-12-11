# skew_gap.py PRINT...: no picture opened. From hem_rows.py --rows prints: per stretch the tops the tool found (W in) and the way between
# the first and the last of them (the twin rows' gap as seen), then per cuff the gap's least and greatest over its three stretches.
import sys, re
for f in sys.argv[1:]:
    L = open(f).read().splitlines(); by = {}
    for i, l in enumerate(L):
        if 'px of edge' in l:
            name, tag = l.split(':')[0].rsplit(', ', 1); w = sorted(float(x) for x in re.findall(r'= ([\d.]+) W in', L[i + 1])); by.setdefault(name, []).append((tag, w))
    for name, r in by.items():
        g = [x[1][-1] - x[1][0] for x in r if len(x[1]) > 1]
        print('%-30s %s | gap %.3f to %.3f W' % (name[:30], ' ; '.join('%s %s' % (t, ', '.join('%.3f' % x for x in w)) for t, w in r), min(g), max(g)))
