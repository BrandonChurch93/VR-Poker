# choice_sum.py: sums BY LINE between two measured ends (the standing tree ad2d9f1e, the seam build be0330db), for the paper on a second
# build's bars. No picture opened. From t_sw2_lay.txt, seam/t_sw6.txt and SEAM_WAVE_BUILD.md's (SW1) table. It measures no share.
import re, numpy as np
V = {}
for l in open('/tmp/wp/lay/t_sw2_lay.txt'):
    m = re.match(r'\s+(standing|build) (rough|film) (left|right), \w+ against the middle, by the ([\w ]+): as found ([-+0-9.]+) W \(likeness [0-9.]+\) \| (.*)', l)
    if m: V[(m.group(1), m.group(2), m.group(3), m.group(4))] = [float(m.group(5))] + [float(x) for x in re.findall(r'([-+][0-9.]+)\[', m.group(6))]
SW1 = {('film', 'right'): (0.011, 0.002, 0.002), ('film', 'left'): (0.018, 0.008, 0.005), ('rough', 'right'): (0.016, 0.003, 0.002), ('rough', 'left'): (0.024, 0.009, 0.007)}
print('(SW1) by the line, the greatest spread, at shares of the wave out (bar beside):')
for (t, s), (ws, wb, bar) in SW1.items(): print('  %s %s: %s | bar %.3f' % (t, s, ', '.join('%.2f out %.4f' % (k, ws + k * (wb - ws)) for k in (0.0, 0.73, 0.80, 0.86, 1.0)), bar))
print('\n(SW2) by the line lay by lay (17 lays, the as-found first), inside the 0.002 W bar:')
for k in (0.73, 0.80, 0.86, 1.0):
    for tool in ('old tool', 'one rule'):
        tot = 0; n = 0; parts = []
        for tier in ('rough', 'film'):
            for side in ('right', 'left'):
                a = np.array(V[('standing', tier, side, tool)]); b = np.array(V[('build', tier, side, tool)]); assert len(a) == len(b) == 17
                x = a + k * (b - a); i = int((np.abs(x) <= 0.002 + 1e-9).sum()); tot += i; n += 17; parts.append('%s %s %d (%+.4f to %+.4f)' % (tier, side, i, x.min(), x.max()))
        print('  %.2f out, %s: %d of %d (%d in 100) | of 17: %s' % (k, tool, tot, n, round(100 * tot / n), '; '.join(parts)))
M = []
for l in open('/tmp/wp/seam/t_sw6.txt'):
    m = re.match(r'(rough|film) (left|right), (first|middle|last), by the ([\w ]+): .*\| rim ([0-9.]+) -> ([0-9.]+) \| last 3 px ([0-9.]+) -> ([0-9.]+)', l)
    if m:
        g = m.groups(); M.append((g[3], g[0], g[1], g[2], 'rim', float(g[5]) - float(g[4]))); M.append((g[3], g[0], g[1], g[2], 'last 3 px', float(g[7]) - float(g[6])))
print('\n(SW6): %d moves (build less standing); lower at all %d; lower by over 0.02: %d' % (len(M), sum(1 for x in M if x[5] < -1e-9), sum(1 for x in M if x[5] < -0.02 - 1e-9)))
for x in sorted(M, key=lambda x: x[5])[:8]: print('  %s, %s %s %s, %s: %+.3f; by the line 0.02 lower at %s of the wave out' % (x[0], x[1], x[2], x[3], x[4], x[5], ('%.2f' % (0.02 / -x[5])) if x[5] < -0.02 else 'no share'))
for k in (0.57, 0.73, 0.80, 0.86): print('  by the line at %.2f out: lower by over 0.02 on %d of %d' % (k, sum(1 for x in M if k * x[5] < -0.02 - 1e-9), len(M)))
print('  higher by over 0.02 at the build: %d of %d; the greatest %+.3f' % (sum(1 for x in M if x[5] > 0.02), len(M), max(x[5] for x in M)))
