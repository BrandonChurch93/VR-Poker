# a read at rest of c103's kept print: the mean Lum as lit (the page's weights) over the outline's px at the cut of 127 and at 194, from
# the column-by-column line. Makes nothing, draws nothing, changes no file. Row 7's own teeth mean is by the readers' weights, which
# the print does not hold; this is the page-weights mean only (the test's rowLight times 255).
import sys
log = open(sys.argv[1]).read().split('\n')
c = [x for x in log if x.startswith('[mouthpage SCRATCH c103 columns] film')][0]
own = [x for x in log if x.startswith("Donnie film, the page's still") and "the row's light" in x][0]
print('the log\'s own print of the row\'s light: ' + own.split("the row's light ")[1].split(';')[0])
for part in c.split('): ', 1)[1].split(' | '):
    k, body = part.split(': ', 1)
    cols = [col.split() for col in body.split(', ')]
    px = sum(int(v[2]) - int(v[1]) + 1 for v in cols); s = sum(float(v[3]) for v in cols)
    print('%s: %d px, the sum of Lum as lit %.1f, mean %.2f, of white %.3f' % (k, px, s, s / px, s / px / 255))
