# B6207 (5): a paper by sum from c103's kept print. No draw, no make, no file changed. Every input is read from the log's own lines
# (the rows' failure lines and their print lines); the bars are the test's own at bcbbbe7c, typed here from its lines 184 to 264.
import re, sys
log = open(sys.argv[1]).read()


def num(pat, n=1):
    m = re.search(pat, log)
    if not m:
        raise SystemExit('not in the log: ' + pat)
    return [float(m.group(i + 1)) for i in range(n)]


teeth, band = num(r"the upper teeth stand at ([\d.]+) and the lip's top band at ([\d.]+)", 2)
band2, box = num(r"the lip's top band stands at ([\d.]+) and its box at ([\d.]+)", 2)
bx0, bx1, by0, by1, qx0, qx1, qy0, qy1 = [int(v) for v in num(r"film lip's fall on [^:]+: the top band x (\d+) to (\d+), y (\d+) to (\d+) at a mean Lum of [\d.]+ over the box x (\d+) to (\d+), y (\d+) to (\d+)", 8)]
assert band == band2
bandRows, boxRows = by1 - by0 + 1, qy1 - qy0 + 1
shared = max(0, min(by1, qy1) - max(by0, qy0) + 1)
print('INPUTS from the log: teeth %.1f, band %.1f (x %d to %d, y %d to %d: %d rows), box %.1f (x %d to %d, y %d to %d: %d rows); rows of the band inside the box: %d'
      % (teeth, band, bx0, bx1, by0, by1, bandRows, box, qx0, qx1, qy0, qy1, boxRows, shared))
C7, W7, C8, W8 = 0.986, 0.05, 1.18, 0.05
r7, r8 = teeth / band, band / box
print('row 7: %.3f against %.3f within %.2f: off %.3f, outside by %.3f' % (r7, C7, W7, abs(r7 - C7), abs(r7 - C7) - W7))
print('row 8: %.3f against %.3f within %.2f: off %.3f, outside by %.3f' % (r8, C8, W8, abs(r8 - C8), abs(r8 - C8) - W8))
print('ONE CHANGE (i), the band\'s mean alone:')
a7, b7 = teeth / (C7 + W7), teeth / (C7 - W7)
print('  row 7 inside with the band at %.1f to %.1f (up by %.1f to %.1f), the teeth held at %.1f' % (a7, b7, a7 - band, b7 - band, teeth))
a8, b8 = (C8 - W8) * box, (C8 + W8) * box
print('  row 8 inside with the band at %.1f to %.1f (up by %.1f to %.1f), IF the box held at %.1f' % (a8, b8, a8 - band, b8 - band, box))
print('  both, the box held: band %.1f to %.1f (up by %.1f to %.1f)' % (max(a7, a8), min(b7, b8), max(a7, a8) - band, min(b7, b8) - band))
f = shared / boxRows
# every px of the band up by d: the box rises by f*d. row 8: (band+d)/(box+f*d) inside C8 +- W8
lo8 = ((C8 - W8) * box - band) / (1 - (C8 - W8) * f); hi8 = ((C8 + W8) * box - band) / (1 - (C8 + W8) * f)
lo, hi = max(lo8, a7 - band), min(hi8, b7 - band)
print('  but %d of the box\'s %d rows are the band\'s own: every px of the band up by d lifts the box by %.3f d.' % (shared, boxRows, f))
print('  then row 8 inside for d %.1f to %.1f, row 7 for d %.1f to %.1f; both for d %.1f to %.1f: band %.1f to %.1f, box %.1f to %.1f; the window %.1f Lum wide'
      % (lo8, hi8, a7 - band, b7 - band, lo, hi, band + lo, band + hi, box + f * lo, box + f * hi, hi - lo))
print('ONE CHANGE (ii), the teeth\'s mean alone: row 7 inside with the teeth at %.1f to %.1f (down by %.1f to %.1f); row 8 reads no teeth: stays %.3f'
      % ((C7 - W7) * band, (C7 + W7) * band, teeth - (C7 + W7) * band, teeth - (C7 - W7) * band, r8))
g = (boxRows - shared) / boxRows
print('ONE CHANGE (iii), the box\'s rows under the band alone (%d of %d): row 8 inside with the box at %.1f to %.1f: those rows down by %.1f to %.1f; row 7 stays %.3f'
      % (boxRows - shared, boxRows, band / (C8 + W8), band / (C8 - W8), (box - band / (C8 - W8)) / g, (box - band / (C8 + W8)) / g, r7))

# the ends: heights in px from the log's own lines of rows 5, 9 and 12 (put right: the first run took my reader's sixths and third, not the rows' own bands)
L6, R6, M3 = num(r"film ends' height on [^:]+: left ([\d.]+) px, right ([\d.]+) px, middle ([\d.]+) px", 3)
L8, R8, M8 = num(r"film outer 8 in 100 on [^:]+: the outermost \d+ columns ([\d.]+) and ([\d.]+) px against the middle's ([\d.]+) px", 3)
p5 = num(r"the end bands stand ([\d.]+) \(left\) and ([\d.]+) \(right\)", 2); p9 = num(r"the outermost 8 in 100 stand ([\d.]+) \(left\) and ([\d.]+) \(right\)", 2)
p12 = num(r"the end tenths stand ([\d.]+) \(left\) and ([\d.]+) \(right\)", 2)
assert M8 == M3
tl, tr, tm = num(r"film taper on [^:]+: the row as lit on x \d+ to \d+, a tenth \d+ columns: left ([\d.]+) px, right ([\d.]+) px, middle ([\d.]+) px", 3)
worst = max(abs(L6 / M3 - p5[0]), abs(R6 / M3 - p5[1]), abs(L8 / M3 - p9[0]), abs(R8 / M3 - p9[1]), abs(tl / tm - p12[0]), abs(tr / tm - p12[1]))
print('CHECK: the six ratios from the log\'s printed heights against the log\'s own printed ratios: the worst differs by %.4f (the heights are printed to 0.1 px)' % worst)
if worst > 0.004:
    raise SystemExit('the check fails: nothing below is said')
print('THE ENDS, heights in px: end bands %.2f %.2f, middle %.2f; outer 8 in 100 %.2f %.2f; tenths as lit %.1f %.1f, middle tenth %.1f' % (L6, R6, M3, L8, R8, tl, tr, tm))
print('row 5 (at or under 0.61, 0.76): %.3f %.3f; outside by %.3f and %.3f; the left sixth %.2f px too tall, the right %.2f, the middle held'
      % (L6 / M3, R6 / M3, L6 / M3 - 0.61, R6 / M3 - 0.76, L6 - 0.61 * M3, R6 - 0.76 * M3))
print('row 9 (0.39 and 0.64 within 0.06): %.3f %.3f; outside by %.3f and %.3f; left %.2f to %.2f px too tall, right %.2f to %.2f, the middle held'
      % (L8 / M3, R8 / M3, L8 / M3 - 0.45, R8 / M3 - 0.70, L8 - 0.45 * M3, L8 - 0.33 * M3, R8 - 0.70 * M3, R8 - 0.58 * M3))
print('row 12 (0.443 and 0.697 within 0.06): %.3f %.3f; left outside by %.3f: the left tenth %.2f to %.2f px too tall; right inside while the right tenth is %.2f to %.2f px'
      % (tl / tm, tr / tm, tl / tm - 0.503, tl - 0.503 * tm, tl - 0.383 * tm, 0.637 * tm, 0.757 * tm))


def lift(e, m, lo, hi):   # every column shorter by s px: (e-s)/(m-s) inside lo..hi
    return ((e - hi * m) / (1 - hi), (e - lo * m) / (1 - lo))


print('ONE CHANGE (iv), every column shorter by the same s px (a model, not measured):')
s5 = max(lift(L6, M3, 0, 0.61)[0], lift(R6, M3, 0, 0.76)[0])
a, b = lift(L8, M3, 0.33, 0.45); c, d = lift(R8, M3, 0.58, 0.70)
e, g2 = lift(tl, tm, 0.383, 0.503); h, i = lift(tr, tm, 0.637, 0.757)
print('  row 5 inside from s %.2f; row 9 left for s %.2f to %.2f, right %.2f to %.2f: both %.2f to %.2f' % (s5, a, b, c, d, max(a, c), min(b, d)))
print('  row 12 left inside for s %.2f to %.2f; row 12 right (inside now) leaves at s over %.2f' % (e, g2, i))
print('  so no one s serves: rows 5 and 9 want %.2f to %.2f, where row 12\'s right is outside and its left is outside (over %.2f)' % (max(a, c, s5), min(b, d), g2))

# row 13
lg, rg, mouth = num(r"outward of its ends (\d+) and (\d+) px of a mouth of (\d+) px", 3)
rowpx = mouth - lg - rg
print('row 13 (0.097, 0.168, row 0.735, each within 0.04): left %.3f inside; right %.3f outside by %.3f; the row %.3f outside by %.3f'
      % (lg / mouth, rg / mouth, 0.128 - rg / mouth, rowpx / mouth, rowpx / mouth - 0.775))
ks = [k for k in range(0, 40) if abs((rg + k) / mouth - 0.168) <= 0.04 and abs((rowpx - k) / mouth - 0.735) <= 0.04]
print('  ONE CHANGE (v), k px of the row\'s right end turned to dark, the mouth\'s %d px held: all three inside for k %d to %d' % (mouth, ks[0], ks[-1]))
