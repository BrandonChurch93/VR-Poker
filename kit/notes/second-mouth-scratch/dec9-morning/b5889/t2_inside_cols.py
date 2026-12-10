"""SCRATCH t2_inside_cols.py (B5905 (6), a read, no bar): tests/scene.donnie.mouth-inside's row "his lower row is no more than 0.58 as tall as his upper row", column by column,
from what the scratch read variant kept: inside.<set>.cols.json = per column of the middle third [x, upper first y, upper last y, upper px, lower first y, lower last y, lower px,
the part under the lower row's last px, the part over its first px, tongue px, hollow px]. Parts: 0 skin, 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 hollow.
  python3 t2_inside_cols.py <dir>"""
import sys, json, statistics as st, collections
P = {0: 'skin', 1: 'upper teeth', 2: 'lower teeth', 3: 'tongue', 4: 'gums', 5: 'hollow'}
R = {}
for s in ('rough', 'film'):
    C = json.load(open('%s/inside.%s.cols.json' % (sys.argv[1], s))); R[s] = C
    nl = [c[6] for c in C]; nu = [c[3] for c in C]; h = collections.Counter(nl)
    print('%s: %d columns, x %d to %d; upper px median %s (least %d, most %d); lower px median %s (least %d, most %d); lower over upper by the medians %.3f (bar 0.58)' % (s, len(C), C[0][0], C[-1][0], st.median(nu), min(nu), max(nu), st.median(nl), min(nl), max(nl), st.median(nl) / st.median(nu)))
    print('   lower px a column, how many columns: ' + ', '.join('%d px: %d' % (k, h[k]) for k in sorted(h)))
    print('   the lower row\'s first px y: median %s (least %d, most %d); its last px y: median %s (least %d, most %d); the upper row\'s first y median %s, last y median %s' % (st.median([c[4] for c in C]), min(c[4] for c in C), max(c[4] for c in C), st.median([c[5] for c in C]), min(c[5] for c in C), max(c[5] for c in C), st.median([c[1] for c in C]), st.median([c[2] for c in C])))
    print('   holes in the lower row (last - first + 1 - px): columns with a hole %d' % sum(1 for c in C if c[5] - c[4] + 1 != c[6]))
    print('   under the lower row\'s last px: ' + ', '.join('%s %d' % (P[k], v) for k, v in collections.Counter(c[7] for c in C).most_common()) + '; over its first px: ' + ', '.join('%s %d' % (P[k], v) for k, v in collections.Counter(c[8] for c in C).most_common()))
    print('   every 4th column (x: lower first-last/px): ' + ' '.join('%d: %d-%d/%d' % (c[0], c[4], c[5], c[6]) for c in C[::4]))
print('to meet 0.58 with the upper row as it stands: film\'s lower median may be at most %d px (it is %s); rough\'s is %s' % (int(0.58 * st.median([c[3] for c in R['film']])), st.median([c[6] for c in R['film']]), st.median([c[6] for c in R['rough']])))
