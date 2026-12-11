# thr_seg_tab.py: a table from thr_seg.py's print (no picture opened): per cuff, over its three stretches, the span of the first row's place,
# the rim, the last 3 px and the least by the rows; then the copies' twelve stretches beside ours' twelve.
import re, sys
L = open('/tmp/wp/thr2/t_thr_seg_rows.txt').read().splitlines(); by = {}
for i, l in enumerate(L):
    if 'px of edge' in l:
        name, tag = l.split(':')[0].rsplit(', ', 1); g = lambda p: float(re.search(p, l).group(1)); w = [float(x) for x in re.findall(r'= ([\d.]+) W in', L[i + 1])]; lu = [float(x) for x in L[i + 3].split()[1:]]
        a, b = min(w) - 0.020, max(w) + 0.020; seg = [lu[k] for k in range(len(lu)) if a - 1e-9 <= k * 0.005 <= b + 1e-9]
        by.setdefault(name, []).append((tag, min(w), g(r'rim ([\d.]+)'), g(r'last 3 px ([\d.]+)'), min(seg), g(r'cuff lum ([\d.]+)'), g(r'rim ([\d.]+)') * g(r'cuff lum ([\d.]+)')))
sp = lambda v: '%.3f to %.3f' % (min(v), max(v))
for n, r in by.items(): print('%-26s first row %s W in | rim %s | last 3 px %s | least by the rows %s | cuff %.1f to %.1f | rim in steps of 255 %.1f to %.1f' % (n[:26], sp([x[1] for x in r]), sp([x[2] for x in r]), sp([x[3] for x in r]), sp([x[4] for x in r]), min(x[5] for x in r), max(x[5] for x in r), min(x[6] for x in r), max(x[6] for x in r)))
for nm, sel in (('the copies, 12 stretches', [x for n, r in by.items() if not n.startswith('ours') for x in r]), ('ours, 12 stretches', [x for n, r in by.items() if n.startswith('ours') for x in r])):
    print('%-26s rim %s | last 3 px %s | least by the rows %s' % (nm, sp([x[2] for x in sel]), sp([x[3] for x in sel]), sp([x[4] for x in sel])))
    mid = [x for x in sel if x[0] == 'middle']; print('%-26s rim %s | last 3 px %s | least by the rows %s' % ('   the middles alone', sp([x[2] for x in mid]), sp([x[3] for x in mid]), sp([x[4] for x in mid])))
