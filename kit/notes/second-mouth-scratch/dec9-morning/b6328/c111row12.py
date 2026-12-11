#!/usr/bin/env python3
# c111row12.py <log>: a read at rest of the log's own c103 column print (the outline's columns at each cut: x, top y,
# end y, sum of Lum as lit, ...) beside the page's taper line (row 12: the row as lit, a tenth at each end over the
# middle tenth). Prints the outline's own column heights by tenths at each cut, the mean Lum by tenths at cut 127, the
# end columns one by one, and what left height the bar's band asks at the page's middle. Draws nothing, moves no bar.
import re, sys
log = open(sys.argv[1], errors='replace').read().split('\n')
ln = [l for l in log if '[mouthpage SCRATCH c103 columns] film' in l][0]
tp = [l for l in log if l.startswith('[mouthpage] film taper on')][0]
m = re.search(r'x (\d+) to (\d+), a tenth (\d+) columns: left ([\d.]+) px, right ([\d.]+) px, middle ([\d.]+) px: ([\d.]+) and ([\d.]+) \(the copy ([\d.]+) and ([\d.]+) px over ([\d.]+) px: ([\d.]+) and ([\d.]+), within ([\d.]+)\)', tp)
rf, rl, tk = int(m.group(1)), int(m.group(2)), int(m.group(3))
L, R, M = float(m.group(4)), float(m.group(5)), float(m.group(6))
cl, cr, band = float(m.group(12)), float(m.group(13)), float(m.group(14))
print('the page\'s taper line: the row as lit on box x %d to %d (%d columns), tenths of %d: left %.1f, right %.1f, middle %.1f px: %.3f and %.3f; the copy %.3f and %.3f, band %.2f' % (rf, rl, rl - rf + 1, tk, L, R, M, L / M, R / M, cl, cr, band))
print('the band at the page\'s middle of %.1f px: left %.2f to %.2f px (now %.1f: %.1f to %.1f px too tall); right %.2f to %.2f px (now %.1f)' % (M, (cl - band) * M, (cl + band) * M, L, L - (cl + band) * M, L - (cl - band) * M, (cr - band) * M, (cr + band) * M, R))
print('the band at the page\'s left of %.1f px: the middle would stand at %.1f to %.1f px (now %.1f)' % (L, L / (cl + band), L / (cl - band), M))
X0 = 642
cuts = re.findall(r'cut (\d+): ((?:\d+ \d+ \d+ [\d.]+ \d+ \d+ \d+(?:, )?)+)', ln)
for cut, body in cuts:
    cols = [tuple(float(v) for v in c.split()) for c in body.split(', ') if c.strip()]
    by = {int(c[0]) - X0: c for c in cols}
    xs = sorted(by)
    tall = {x: int(by[x][2] - by[x][1] + 1) for x in xs}
    def mean(v): return sum(v) / max(1, len(v))
    def tenths(first, last):
        v = [tall.get(x, 0) for x in range(first, last + 1)]
        k = max(1, round(len(v) * 0.1)); a = (len(v) - k) >> 1
        return mean(v[:k]), mean(v[-k:]), mean(v[a:a + k]), k
    ol, orr, om, k = tenths(xs[0], xs[-1])
    pl, pr, pm, k2 = tenths(rf, rl)
    print('cut %s: the outline on box x %d to %d (%d columns); its own tenths of %d: left %.1f, right %.1f, middle %.1f px: %.3f and %.3f; on the page\'s columns x %d to %d, tenths of %d: left %.1f, right %.1f, middle %.1f px: %.3f and %.3f' % (
        cut, xs[0], xs[-1], len(xs), k, ol, orr, om, ol / om, orr / om, rf, rl, k2, pl, pr, pm, pl / pm, pr / pm))
    if cut == '127':
        lum = {x: by[x][3] / tall[x] for x in xs}
        v = [lum.get(x, 0) for x in range(rf, rl + 1)]; a = (len(v) - k2) >> 1
        print('cut 127: mean Lum as lit of the outline\'s px by the page\'s tenths: left %.1f, right %.1f, middle %.1f' % (mean(v[:k2]), mean(v[-k2:]), mean(v[a:a + k2])))
        print('cut 127: the left tenth column by column (box x: height, top y to end y, mean Lum): ' + ', '.join('%d: %d, %d to %d, %.0f' % (x, tall[x], by[x][1], by[x][2], lum[x]) for x in range(rf, rf + k2)))
        print('cut 127: the right tenth column by column: ' + ', '.join('%d: %d, %d to %d, %.0f' % (x, tall[x], by[x][1], by[x][2], lum[x]) for x in range(rl - k2 + 1, rl + 1)))
        print('cut 127: the middle tenth column by column: ' + ', '.join('%d: %d, %d to %d, %.0f' % (x, tall[x], by[x][1], by[x][2], lum[x]) for x in range(rf + a, rf + a + k2)))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
