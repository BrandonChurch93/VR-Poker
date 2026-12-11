# a read at rest of c102's kept print, as c102shares2.py, with ONE change: the split of 16 samples is among all eight flat colours of
# the parts' picture as the test draws it (mouthpage lines 422 to 430): skin white, tongue red, gums green, hollow blue, upper teeth
# yellow, lower teeth cyan, any other draw of his head magenta, and none of his head black. Makes nothing, draws nothing, steps no knob,
# changes no file.
import re, sys
src = open('/tmp/l99/c102shares2.py').read().split('white = grade')[0]
exec(src)
NAMES = ('skin', 'tongue', 'gums', 'hollow', 'upper', 'lower', 'other', 'none')
COL = ((1, 1, 1), (1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 1, 0), (0, 1, 1), (1, 0, 1), (0, 0, 0))
N = 16
white = grade((1, 1, 1))
ok = all(abs(white[i] - (239, 219, 219)[i]) <= 1.0 for i in range(3))
print('CHECK, seen first: flat white through the grade prints %.1f %.1f %.1f; the page printed 239 219 219. CHECK %s.' % (white + ('HOLDS' if ok else 'FAILS',)))
if not ok:
    print('The check fails: no share is printed.'); sys.exit(0)
keys = {}
def walk(i, left, comp):
    if i == 7:
        c = comp + (left,)
        k = (sum(c[j] * COL[j][0] for j in range(8)), sum(c[j] * COL[j][1] for j in range(8)), sum(c[j] * COL[j][2] for j in range(8)), c[4])
        e = keys.get(k)
        if e is None: keys[k] = [1, c]
        else: e[0] += 1
        return
    for n in range(left + 1): walk(i + 1, left - n, comp + (n,))
walk(0, N, ())
print('splits of 16 samples among 8 colours: %d; what they can sum to (red, green, blue, upper teeth): %d' % (sum(v[0] for v in keys.values()), len(keys)))
graded = {k: (grade((k[0] / N, k[1] / N, k[2] / N)), lum(grade((k[3] / N,) * 3))) for k in keys}
log = open('/tmp/l99/page_c102.film.log').read().split('\n')
l = [x for x in log if x.startswith('[mouthpage SCRATCH c102] film')][0]
cl = [x for x in log if x.startswith('[mouthpage SCRATCH c99] film')][0]
tops = {int(m.group(1)): int(m.group(2)) for m in re.finditer(r"x (\d+): \d+ px, y \d+ to \d+; the outline's run y (\d+) to", cl)}
def say(c): return ', '.join('%s %d' % (NAMES[j], c[j]) for j in range(8) if c[j])
rows = []
for part in l.split('): ', 1)[1].split(' | '):
    m = re.match(r'(\d+),(\d+): parts (\d+) (\d+) (\d+); outline (\d+); lit (\d+); paint (\d+)', part)
    x, y, pr, pg, pb, out, lit, pl = [int(v) for v in m.groups()]
    best = sorted((max(abs(p[0] - pr), abs(p[1] - pg), abs(p[2] - pb), abs(o - out)), k) for k, (p, o) in graded.items())[:2]
    where = 'inside' if y >= tops[x] else 'above'
    rows.append((x, y, where, best, keys[best[0][1]]))
print('x,y where | the nearest sum, its miss (of 255), how many splits give that sum, the split | the next nearest sum\'s miss')
for x, y, where, best, (cnt, c) in sorted(rows):
    print('%d,%d %-6s | miss %.1f; %d split%s: %s | next %.1f' % (x, y, where, best[0][0], cnt, '' if cnt == 1 else 's', say(c), best[1][0]))
print('all %d px: the nearest sum has one split only at %d; the greatest miss %.1f; the least miss of a next nearest sum %.1f' % (
    len(rows), sum(1 for r in rows if r[4][0] == 1), max(r[3][0][0] for r in rows), min(r[3][1][0] for r in rows)))
for where in ('inside', 'above'):
    sub = [r for r in rows if r[2] == where]
    tot = [sum(r[4][1][j] for r in sub) for j in range(8)]
    print('%s (%d px), samples in all: %s' % (where, len(sub), ', '.join('%s %d' % (NAMES[j], tot[j]) for j in range(8) if tot[j])))
# what the test's own code for the parts (a channel over 127 sets its bit; all three set reads as skin) says of each nearest sum
code7 = sum(1 for r in rows if all(v > 127 for v in graded[r[3][0][1]][0]))
print('px whose nearest sum reads as all three channels over 127 (the test prints such a px as skin): %d of %d; of them with no skin sample: %d' % (
    code7, len(rows), sum(1 for r in rows if all(v > 127 for v in graded[r[3][0][1]][0]) and r[4][1][0] == 0)))
