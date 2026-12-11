# reader x1's own nine tooth rules (his answer's line 28): left sixth and right sixth over middle third, each rule.
# Reads the reader's answer at rest; prints ratios only, no px value of the picture.
import re
L = open('/tmp/r69/x1_m525.txt').read().split('\n')
line = [l for l in L if l.startswith('MEASURED: (a) to (d) with the tooth numbers moved')][0]
body = line.split('with px counts): ', 1)[1]
rows = []
for part in body.split(' | '):
    m = re.match(r'([0-9.]+), ([0-9]+): x ([0-9]+) to ([0-9]+); ([0-9]+); ([0-9]+);.*?; ([0-9.]+) \(([0-9]+)\), ([0-9.]+) \(([0-9]+)\), ([0-9.]+) \(([0-9]+)\)', part)
    g, y, x0, x1, w, px, l, ln, mi, mn, r, rn = m.groups()
    rows.append((g, y, int(x0), int(x1), float(l) / float(mi), float(r) / float(mi)))
    print('G over R %s, Y %s: row x %s to %s; left sixth over middle third %.3f; right sixth over middle third %.3f' % (g, y, x0, x1, float(l) / float(mi), float(r) / float(mi)))
print('rules read', len(rows))
print('left: least %.3f greatest %.3f; right: least %.3f greatest %.3f' % (min(r[4] for r in rows), max(r[4] for r in rows), min(r[5] for r in rows), max(r[5] for r in rows)))
same = [r for r in rows if r[2] == 96 and r[3] in (213, 214)]
print('the rules whose row keeps its ends at x 96 and x 213 or 214: %d; left %.3f to %.3f; right %.3f to %.3f' % (len(same), min(r[4] for r in same), max(r[4] for r in same), min(r[5] for r in same), max(r[5] for r in same)))
print('my bars paper: left no less than 0.910 and no more than 0.980; right no less than 0.691 and no more than 0.750 (0.712 by four rules)')
