# rw_sum.py: ranges from rows_weight.py's tables (copies' eleven; ours at 833 by line and tier), for the read's words
import sys
def rd(f):
    R = []
    for l in open(f).read().splitlines()[1:]:
        p = [x.strip() for x in l.split('|')]; R.append((p[0], int(p[1].split()[0]), p[2], float(p[3]), float(p[4]), float(p[5]), float(p[6])))
    return R
C = [r for r in rd(sys.argv[1]) if r[0][:2] in ('H3', 'H4', 'H5')]; O = rd(sys.argv[2])
def rng(v): return '%.3f to %.3f' % (min(v), max(v))
print('copies 11: thread steps %d to %d of 25; tool cuff over cloth alone %s; rim %s; rim over cloth alone %s' % (min(r[1] for r in C), max(r[1] for r in C), rng([r[4] for r in C]), rng([r[5] for r in C]), rng([r[6] for r in C])))
S = C[:4]; print('the four starred: cuff over cloth %s; rim over cloth alone %s' % (rng([r[4] for r in S]), ', '.join('%.3f' % r[6] for r in S)))
for t in ('rough', 'film'):
    T = [r for r in O if t in r[0]]; print('ours %s 833: thread steps %s; cuff over cloth %s; rim %s; rim over cloth alone %s' % (t, ', '.join(str(r[1]) for r in T), ', '.join('%.3f' % r[4] for r in T), ', '.join('%.3f' % r[5] for r in T), ', '.join('%.3f' % r[6] for r in T)))
R = [r for r in O if 'rough' in r[0]]; F = [r for r in O if 'film' in r[0]]
print('gap by bar: ' + ', '.join('%.3f' % (a[5] - b[5]) for a, b in zip(R, F)) + '; gap over cloth alone: ' + ', '.join('%.3f' % (a[6] - b[6]) for a, b in zip(R, F)) + '; rows hold: ' + ', '.join('%.3f' % ((a[5] - b[5]) - (a[6] - b[6])) for a, b in zip(R, F)))
lo = min(r[6] for r in C); lo4 = min(r[6] for r in S)
for t, T in (('rough', R), ('film', F)): print('%s rim over cloth alone under the copies least %.3f by: %s; under the four least %.3f by: %s' % (t, lo, ', '.join('%.3f' % (lo - r[6]) for r in T), lo4, ', '.join('%.3f' % (lo4 - r[6]) for r in T)))
