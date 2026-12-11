# reads c102's kept print at rest and lays the page's own grade over flat colours, to say what part of each of the 33 px
# the tooth, the skin and the hollow hold. Makes nothing, draws nothing, steps no knob, changes no file.
# The grade is copied from the page's sampler as it stands at bcbbbe7c (src/core/sampler.ts lines 83 to 106) with the numbers of
# config/look.json at bcbbbe7c (exposure 1.0, tone curve aces, gain 1.13 0.93 0.93, lift 0, saturation 1). Film draws 16 samples a px
# (config/showcase.json tiers.film.samples), summed in linear light before the grade.
# The flat colours, linear: tooth 1 1 0 in the parts' picture and 1 1 1 in the outline picture; skin 1 1 1; hollow 0 0 1.
import re, sys
EXPOSURE, GAIN = 1.0, (1.13, 0.93, 0.93)
IN = ((0.59719, 0.07600, 0.02840), (0.35458, 0.90834, 0.13383), (0.04823, 0.01566, 0.83777))      # columns
OUT = ((1.60475, -0.10208, -0.00327), (-0.53108, 1.10813, -0.07276), (-0.07367, -0.00605, 1.07602))  # columns
def mul(cols, v): return tuple(sum(cols[k][i] * v[k] for k in range(3)) for i in range(3))
def fit(v):
    a = v * (v + 0.0245786) - 0.000090537
    b = v * (0.983729 * v + 0.4329510) + 0.238081
    return a / b
def srgb(c): return c * 12.92 if c < 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
def grade(lin):
    c = tuple(max(v, 0.0) * EXPOSURE / 0.6 for v in lin)
    c = mul(IN, c); c = tuple(fit(v) for v in c); c = mul(OUT, c)
    c = tuple(min(max(v, 0.0), 1.0) for v in c)
    c = tuple(c[i] * GAIN[i] for i in range(3))
    return tuple(255.0 * srgb(min(max(v, 0.0), 1.0)) for v in c)
def lum(rgb): return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]  # the page weights, as the test and c102 print (mouthpage line 453)

white = grade((1, 1, 1))
print('CHECK, seen first: flat white through the grade prints %.1f %.1f %.1f; the page printed 239 219 219 at 23 px.' % white)
ok = all(abs(white[i] - (239, 219, 219)[i]) <= 1.0 for i in range(3))
print('CHECK %s (each channel within 1).' % ('HOLDS' if ok else 'FAILS'))
print('flat black through the grade: %.1f %.1f %.1f; the tooth, flat white in the outline picture, Lum %.1f; the tooth in the parts picture (1 1 0): %.1f %.1f %.1f; the hollow (0 0 1): %.1f %.1f %.1f' % (grade((0, 0, 0)) + (lum(white),) + grade((1, 1, 0)) + grade((0, 0, 1))))
if not ok:
    print('The check fails: no share is printed.'); sys.exit(0)

l = [x for x in open('/tmp/l99/page_c102.film.log').read().split('\n') if x.startswith('[mouthpage SCRATCH c102] film')][0]
cl = [x for x in open('/tmp/l99/page_c102.film.log').read().split('\n') if x.startswith('[mouthpage SCRATCH c99] film')][0]
tops = {int(m.group(1)): int(m.group(2)) for m in re.finditer(r"x (\d+): \d+ px, y \d+ to \d+; the outline's run y (\d+) to", cl)}
N = 16
table = {}
for t in range(N + 1):
    for s in range(N + 1 - t):
        h = N - t - s
        p = grade(((t + s) / N, (t + s) / N, (s + h) / N))
        o = lum(grade((t / N, t / N, t / N)))
        table[(t, s, h)] = (p, o)
rows = []
for part in l.split('): ', 1)[1].split(' | '):
    m = re.match(r'(\d+),(\d+): parts (\d+) (\d+) (\d+); outline (\d+); lit (\d+); paint (\d+)', part)
    x, y, pr, pg, pb, out, lit, pl = [int(v) for v in m.groups()]
    best = sorted(((max(abs(p[0] - pr), abs(p[1] - pg), abs(p[2] - pb), abs(o - out)), k) for k, (p, o) in table.items()))
    where = 'inside' if y >= tops[x] else ('next above' if y == tops[x] - 1 else 'above')
    rows.append((x, y, where, best[0][1], best[0][0], best[1][1], best[1][0], lit, pl))
print('x,y where | tooth skin hollow in sixteenths, the nearest fit and its greatest miss in a channel (of 255) | the next nearest and its miss | Lum lit, Lum paint alone')
for x, y, where, k, e, k2, e2, lit, pl in sorted(rows):
    print('%d,%d %-10s | %2d %2d %2d  miss %4.1f | %2d %2d %2d  miss %4.1f | %3d %3d' % (x, y, where, k[0], k[1], k[2], e, k2[0], k2[1], k2[2], e2, lit, pl))
for name in ('inside', 'next above', 'above'):
    sub = [r for r in rows if r[2] == name]
    print('%s (%d px): tooth %d to %d sixteenths; skin %d to %d; hollow %d to %d; the fit\'s miss %.1f to %.1f; fits within 4: %d of %d' % (
        name, len(sub), min(r[3][0] for r in sub), max(r[3][0] for r in sub), min(r[3][1] for r in sub), max(r[3][1] for r in sub),
        min(r[3][2] for r in sub), max(r[3][2] for r in sub), min(r[4] for r in sub), max(r[4] for r in sub), sum(1 for r in sub if r[4] <= 4), len(sub)))
print('all 33: fits within 4 at %d; skin 16 of 16 at %d; tooth 0 at %d' % (sum(1 for r in rows if r[4] <= 4), sum(1 for r in rows if r[3][1] == 16), sum(1 for r in rows if r[3][0] == 0)))
