#!/usr/bin/env python3
"""SCRATCH q4stops.py: see q4stops.words.txt. A PAPER: sums over numbers already on file (q2ends.out, a13.out, a15.out, c101.out, the page's logs).
It reads no film, draws nothing, makes nothing. Every line it prints is a RECKONING unless it repeats a number on file."""
import math
RULES = ('P', 'C60', 'C95', 'X', 'Z')
# q2ends.out, the laugh, the seat's eye: the copy, bcbbbe7c's film, the tip's film
LEFT = dict(P=(0.932, 0.867, 0.952), C60=(0.912, 0.845, 0.946), C95=(0.919, 0.872, 0.951), X=(0.978, 0.873, 0.948), Z=(0.931, 0.848, 0.947))
RIGHT = dict(P=(0.700, 0.741, 0.890), C60=(0.693, 0.712, 0.880), C95=(0.710, 0.748, 0.894), X=(0.747, 0.730, 0.894), Z=(0.709, 0.714, 0.881))
G_SEAT = dict(left=0.712, right=0.580); G_FRONT = dict(left=0.701, right=0.581)   # a13.out: the key's mean gain on the end bands, bcbbbe7c's film
PAGE = dict(left=(0.827, 0.908, 0.84), right=(0.701, 0.869, 0.72))               # the page's logs, from the front: bcbbbe7c's, the tip's, the old bar
print("1. HOW THE STILLS ANSWER THE KEY. The tip's film stands in for bcbbbe7c's with no key (it holds none; the middles read 180.6 and 181.9 by rule P).")
print("   k is the power in: reading with the key = reading without it x (mean gain) to the k. In step would be k = 1.")
K = {}
for end, T in (('left', LEFT), ('right', RIGHT)):
    K[end] = {r: math.log(T[r][1] / T[r][2]) / math.log(G_SEAT[end]) for r in RULES}
    print('   the %s end, from the seat, mean gain %.3f: %s' % (end, G_SEAT[end], '; '.join('%s %.3f over %.3f, k %.2f' % (r, T[r][1], T[r][2], K[end][r]) for r in RULES)))
KP = {e: math.log(PAGE[e][0] / PAGE[e][1]) / math.log(G_FRONT[e]) for e in ('left', 'right')}
print('   the page, from the front by its outline: left %.3f over %.3f at mean gain %.3f, k %.2f; right %.3f over %.3f at %.3f, k %.2f' % (PAGE['left'][0], PAGE['left'][1], G_FRONT['left'], KP['left'], PAGE['right'][0], PAGE['right'][1], G_FRONT['right'], KP['right']))
allk = [v for e in K for v in K[e].values()] + list(KP.values()); klo, khi = min(allk), max(allk); print('   all twelve: k %.2f to %.2f. Not one is near 1.' % (klo, khi))
print("2. a15.page's P4 AGAIN. It took k = 1 and said the 9 left px would read 84 to 90 with no key. By the k the stills give:")
L9 = [50, 50, 50, 51, 51, 53, 54, 57, 59]; g9 = [0.554, 0.567, 0.580, 0.5945, 0.6075, 0.621, 0.634, 0.647, 0.6605]
for k in (klo, khi):
    v = [l / g ** k for l, g in zip(L9, g9)]; print('   k %.2f: %s; under 70 (dark): %d of 9; at 90 or more (lit): %d of 9' % (k, ' '.join('%.0f' % x for x in v), sum(x < 70 for x in v), sum(x >= 90 for x in v)))
R4 = [66, 54, 47, 40]; g4 = [0.518, 0.5085, 0.4995, 0.478]
for k in (klo, khi):
    v = [l / g ** k for l, g in zip(R4, g4)]; print('   the 4 at the right, k %.2f: %s; under 70: %d of 4' % (k, ' '.join('%.0f' % x for x in v), sum(x < 70 for x in v)))
print('3. THE END COLUMNS. A px under a gain of g reads g to the k of its reading with no key. A px now under 90 would be lit with no key if it reads now at or over:')
for nm, g in (('page x 774, gain 0.531', 0.531), ('page x 905, gain 0.450', 0.450)): print('   %s: Lum %.0f (k %.2f) to %.0f (k %.2f)' % (nm, 90 * g ** khi, khi, 90 * g ** klo, klo))
print('4. THE LEFT STOPS THAT WOULD SET bcbbbe7c\'s LEFT END AT THE COPY\'S, from the seat, by each rule with its own k:')
need = {}
for r in RULES:
    c, b, t = LEFT[r]
    if c >= t: print('   %s: the copy %.3f stands over the tip\'s %.3f with no key at all: no stop reaches it.' % (r, c, t)); continue
    need[r] = (c / t) ** (1 / K['left'][r]); print('   %s: the copy %.3f of the tip\'s %.3f: a mean gain of %.3f on the left band (it is %.3f now)' % (r, c, t, need[r], G_SEAT['left']))
lo, hi = min(need.values()), max(need.values()); print('   by %d rules of 5: a mean gain of %.2f to %.2f.' % (len(need), lo, hi))
w = (0.83 - 0.712) / (0.83 - 0.53); print('   The band\'s mean sits %.3f of the way from the middle stop (0.83) to the end stop (0.53) now (a13.out: 0.712).' % w)
for m, e in ((0.95, 0.82), (0.93, 0.78), (0.97, 0.87)):
    mean = m - (m - e) * w; pg = PAGE['left'][1] * (m - (m - e) * (0.83 - G_FRONT['left']) / 0.30) ** KP['left']
    print('   stops left [[11.0, 1.0], [17.5, %.2f], [26.7, %.2f]]: mean gain from the seat %.3f; the page\'s left reading by its own k: %.3f (old bar at most %.2f: %s)' % (m, e, mean, pg, PAGE['left'][2], 'RED' if pg > PAGE['left'][2] else 'green'))
print('5. THE 13 TOP-ROW PX UNDER SUCH STOPS (0.95, 0.82): the left 9 would read, k %.2f to %.2f:' % (klo, khi))
gn = [0.95 - (0.95 - 0.82) * (abs(x) - 17.5) / (26.7 - 17.5) for x in (-26.0, -25.6, -25.2, -24.75, -24.35, -23.9, -23.5, -23.1, -22.7)]
for k in (klo, khi):
    v = [l * (n / g) ** k for l, n, g in zip(L9, gn, g9)]; print('   k %.2f: %s; under 70 (dark): %d of 9' % (k, ' '.join('%.0f' % x for x in v), sum(x < 70 for x in v)))
