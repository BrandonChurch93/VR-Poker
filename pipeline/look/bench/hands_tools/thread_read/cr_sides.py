# cr_sides.py: from t_cloth_rows.txt, by each twin row: the cloth (thread left out) on the hem's side of the row's line and on the far
# side, 2 and 3 px off it (mean of the two lines) and 4 and 5 px off, over the box's cloth; to say whether the dark by a row lies on
# both sides alike or on one. A table from a print; no picture opened.
import re
names, rows = [], []
import sys
for l in open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/wp/thr2/t_cloth_rows.txt'):   # the print to read (default: the eight cuffs')
    if ': part' in l: names.append(l.split(':')[0])
    if 'line by line' in l: rows.append([(int(i.split()[0]), float(i.split()[1]), float(i.split()[2]), '<-row' in i) for i in l.split('): ')[1].split(' | ')])
for n, r in zip(names, rows):
    v = {k: x for k, x, _, _ in r}; out = []
    for rk in [k for k, _, _, isrow in r if isrow]:
        m = lambda ks: sum(v[k] for k in ks) / len(ks)
        out.append('row at %d px: hem\'s side %.2f (2, 3 px off), %.2f (4, 5); far side %.2f, %.2f; on the line %.2f' % (rk, m((rk - 2, rk - 3)), m((rk - 4, rk - 5)), m((rk + 2, rk + 3)), m((rk + 4, rk + 5)), v[rk]))
    print('%s: %s' % (n, '; '.join(out)))
