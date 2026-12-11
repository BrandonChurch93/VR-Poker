"""A print of fold_width.py as one table a row a read (for the words; no measure of its own): python3 fw_tab2.py PRINT"""
import re, sys
names = []; rows = {}; ctl = {}
for ln in open(sys.argv[1]):
    m = re.match(r'(.+?): W (\d+) px \| control, the tool itself: ([\d.]+) deg, ([\d.]+) % rms, share along ([\d.]+) \|.*: ([\d.]+)$', ln.strip())
    if m: cur = m.group(1); names.append(cur); rows[cur] = []; ctl[cur] = m.groups()[1:]; continue
    m = re.search(r'keeps most at ([\d.]+) W \| +([\d.]+) % rms .*bands +([\d.]+) deg off the axis, one-wayed ([\d.]+), share along ([\d.]+)', ln)
    if m: rows[cur].append([float(x) for x in m.groups()])
for n in names:
    c = ctl[n]; print('| %s | %s, %s, %s | %s |' % (n, c[1], c[2], c[4], ' | '.join('%.1f %%, %.1f, %.2f' % (r[1], r[2], r[3]) for r in rows[n][1:])))
for side in ('right', 'left'):
    a = rows[[n for n in names if n.startswith('as it stands') and n.endswith(side)][0]]; b = rows[[n for n in names if n.startswith('the broad') and n.endswith(side)][0]]
    print(side, 'left over standing at 0.19, 0.31, 0.51 W:', ', '.join('%.2f' % (b[i][1] / a[i][1]) for i in (2, 3, 4)), '| over the least copy (2.7, 2.9, 2.4):', ', '.join('%.2f' % (b[i][1] / c) for i, c in ((2, 2.7), (3, 2.9), (4, 2.4))))
