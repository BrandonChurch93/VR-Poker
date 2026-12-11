# trg_tab.py PRINT: trough_tab.py's sums on a print given by name (hem_rows.py --rows): for each cuff the rows' places, the least luma from
# 0.020 W on the hem's side of the first row to 0.020 W past the second, the greatest there, the one over the other, the least between the rows.
import re, sys
L = open(sys.argv[1]).read().splitlines()
for i, l in enumerate(L):
    if l.startswith('   rows:'):
        name = L[i - 1].split(':')[0]; w = [float(x) for x in re.findall(r'= ([\d.]+) W in', l)]; lu = [float(x) for x in L[i + 2].split()[1:]]
        a, b = min(w) - 0.020, max(w) + 0.020; seg = [lu[k] for k in range(len(lu)) if a - 1e-9 <= k * 0.005 <= b + 1e-9]
        between = [lu[k] for k in range(len(lu)) if min(w) + 0.015 <= k * 0.005 <= max(w) - 0.015]
        print('%-26s rows %.3f, %.3f W in | least %.2f | greatest %.2f | least over greatest %.3f | least between the rows %.2f' % (name, min(w), max(w), min(seg), max(seg), min(seg) / max(seg), min(between) if between else float('nan')))
