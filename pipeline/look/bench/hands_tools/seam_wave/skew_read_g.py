# skew_read.py DIR STILL...: the hem's line found again on each still by one tool, then the twin rows' place in W by stretches
# (hem_rows.py --rows on the first, middle and last three points of each line, as thr_seg.py cuts them).
# The line: at each x of lines400.txt's whole lines, in each of the 9 columns about it, the row of the steepest fall of luma downward
# (blur 2 px) within 12 px of the old line; the median of the nine. Printed: how far each found point lies from the old line's, the rows'
# place on each stretch, and the spread of the first and of the second row's place over the three stretches of a cuff.
import sys, re, subprocess, numpy as np
from PIL import Image
from scipy import ndimage as ndi
d = sys.argv[1]; old = {}
for l in open('/tmp/wp/thr2/lines400.txt'):
    n, p = l.strip().split('|')
    if n.endswith('whole'): old[n.split(',')[0]] = [tuple(float(v) for v in q.split(',')) for q in p.split(';')]
for st in sys.argv[2:]:
    f = '%s/%s.png' % (d, st); L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]; g = ndi.gaussian_filter(L, 2); args = []
    for side in ('left', 'right'):
        xs = [p[0] for p in old[side]]; ys = [p[1] for p in old[side]]; new = []
        for x, y in old[side]:
            c = []
            for xx in range(int(x) - 4, int(x) + 5):
                y0 = int(round(np.interp(xx, xs, ys))); col = g[y0 - 12:y0 + 13, xx]; c.append(y0 - 12 + int(np.argmin(np.diff(col))) + 0.5)
            new.append((int(x), float(np.median(c))))
        print('%s %s: the found line less the old, px: %s' % (st, side, ' '.join('%+.1f' % (b[1] - a[1]) for a, b in zip(old[side], new))))
        p = ['%d,%.1f' % q for q in new]; k = len(p); m = max(3, (k + 2) // 3)
        for tag, seg in (('first', p[:m]), ('middle', p[(k - m) // 2:(k - m) // 2 + m]), ('last', p[k - m:])): args.append('%s|%s %s, %s|%s|225' % (f, st, side, tag, ';'.join(seg)))
    o = subprocess.run([sys.executable, '/tmp/wp/thr2/hem_rows_g.py'] + args + ['--rows'], capture_output=True, text=True).stdout; rows = {}; name = None; open('%s/rawg_%s.txt' % (d, st), 'w').write(o)
    for l in o.splitlines():
        mm = re.match(r'(\S+) (left|right), (\w+): .*rim ([0-9.]+) at .*last 3 px ([0-9.]+);.*teeth ([0-9.]+)', l)
        if mm: name = (mm.group(2), mm.group(3)); head = (float(mm.group(4)), float(mm.group(5)), float(mm.group(6))); continue
        if l.startswith('   rows: ') and name:
            w = [float(x) for x in re.findall(r'= ([0-9.]+) W in', l)]; rows.setdefault(name[0], []).append((name[1], w, head))
            print('   %s %s, %s: rows %s W in | rim %.3f, last 3 px %.3f, teeth %.3f' % (st, name[0], name[1], ', '.join('%.3f' % x for x in w), head[0], head[1], head[2])); name = None
    for side, r in rows.items():
        a = [x[1][0] for x in r if x[1]]; b = [x[1][1] for x in r if len(x[1]) > 1]
        print('%s %s: first row %.3f to %.3f W in, spread %.3f over %d stretches | second row %s | both rows found on %d of %d stretches' % (st, side, min(a), max(a), max(a) - min(a), len(a), ('%.3f to %.3f, spread %.3f over %d' % (min(b), max(b), max(b) - min(b), len(b))) if b else 'not found', len(b), len(r)))
