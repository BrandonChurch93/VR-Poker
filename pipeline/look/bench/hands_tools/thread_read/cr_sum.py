# cr_sum.py: from t_cloth_rows.txt (cloth_rows.py read), by each twin row: the lowest line of cloth (thread left out) within 0.030 W of the row,
# and how many lines in a run through it lie under 0.95 of the box's cloth (px, W, mm at 69 mm a W); and the rim's highest line.
import re
names, Ws, rows = [], [], []
import sys
for l in open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/wp/thr2/t_cloth_rows.txt'):   # the print to read (default: the eight cuffs')
    if ': part' in l: names.append(l.split(':')[0]); Ws.append(float(re.search(r'W (\d+)', l).group(1)))
    if 'line by line' in l: rows.append([(int(i.split()[0]), float(i.split()[1]), '<-row' in i) for i in l.split('): ')[1].split(' | ')])
for n, W, r in zip(names, Ws, rows):
    v = {k: x for k, x, _ in r}; out = []
    for rk in [k for k, _, isrow in r if isrow]:
        near = [k for k in v if abs(k - rk) <= 0.030 * W]; lo = min(near, key=lambda k: v[k]); a = b = lo
        while a - 1 in v and v[a - 1] < 0.95: a -= 1
        while b + 1 in v and v[b + 1] < 0.95: b += 1
        wd = (b - a + 1) if v[lo] < 0.95 else 0
        out.append('row at %d px: lowest %.2f at %+d px; under 0.95 over %d px (%.3f W, %.1f mm)' % (rk, v[lo], lo - rk, wd, wd / W, wd / W * 69))
    first = [k for k, _, isrow in r if isrow][0]; rim = max(x for k, x, _ in r if k < first)
    print('%s: rim %.2f; %s' % (n, rim, '; '.join(out)))
