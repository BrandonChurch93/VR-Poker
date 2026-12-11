# a read at rest of c103's kept print, for the gap paper's row 13: the outline's columns at the two ends at the test's cut of 127
# (x from the box's left edge at 642, px tall, mean Lum as lit by the page's weights), and the outline's lowest px.
# Makes nothing, draws nothing, changes no file. Row 13's own row is grown through px (Lum over 100, green over 0.7 of red), which
# the print does not hold px by px; a column's mean says only how far the column as a whole stands over 100.
import sys
X0, Y0 = 642, 443
log = open(sys.argv[1]).read().split('\n')
c = [x for x in log if x.startswith('[mouthpage SCRATCH c103 columns] film')][0]
body = c.split('): ', 1)[1].split(' | ')[0].split(': ', 1)[1]
cols = []
for col in body.split(', '):
    v = col.split(); cols.append((int(v[0]), int(v[1]), int(v[2]), float(v[3])))
print('columns %d, x %d to %d of the box; the lowest px at y %d of the box' % (len(cols), cols[0][0] - X0, cols[-1][0] - X0, max(e for _, _, e, _ in cols) - Y0))
mid = cols[len(cols) // 2 - 6:len(cols) // 2 + 7]
print('the 13 middle columns: mean Lum %.1f' % (sum(s for _, _, _, s in mid) / sum(e - t + 1 for _, t, e, _ in mid)))
for name, part in (('RIGHT END, outermost first', cols[::-1][:18]), ('LEFT END, outermost first', cols[:14])):
    print(name + ' (x, px tall, mean Lum): ' + ', '.join('%d %d %.0f' % (x - X0, e - t + 1, s / (e - t + 1)) for x, t, e, s in part))
