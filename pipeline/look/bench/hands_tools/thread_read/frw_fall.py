# frw_fall.py PRINT...: from prints of cr_sides.py (no picture opened): by cuff and row, the fall from as_it_stands of the hem's side and the far
# side (2 and 3 px off the row) and of the row's own line, at each depth.
import re, sys
v = {}
for p in sys.argv[1:]:
    for l in open(p):
        if "hem's side" not in l: continue
        t, n, c = l.split(':')[0].split()[:3]
        v[(t, n, c)] = list(zip(re.findall(r"hem's side (\d\.\d\d)", l), re.findall(r"far side (\d\.\d\d)", l), re.findall(r"on the line (\d\.\d\d)", l)))
for (t, n, c), rows in sorted(v.items()):
    if n == 'as_it_stands': continue
    b = v[(t, 'as_it_stands', c)]
    print('%s %s %s: ' % (t, n, c) + '; '.join('row %d: hem\'s side %+.2f, far side %+.2f, on the line %+.2f (banks apart %.2f)' % (i + 1, float(r[0]) - float(b[i][0]), float(r[1]) - float(b[i][1]), float(r[2]) - float(b[i][2]), abs((float(r[0]) - float(b[i][0])) - (float(r[1]) - float(b[i][1])))) for i, r in enumerate(rows)))
