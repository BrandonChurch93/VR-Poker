# a read at rest of c103's kept print: row 2's count (the columns inside the upper row lit under 0.8 of the columns' median, the 6 at
# each end left out; lines 489, 503, 505 and 710 of the test) at the cut of 127 and at 194, from the column-by-column line.
# Makes nothing, draws nothing, changes no file. Row 2 carries no bar on film.
import sys
SHARE, ENDS, X0 = 0.8, 6, 642
log = open(sys.argv[1]).read().split('\n')
c = [x for x in log if x.startswith('[mouthpage SCRATCH c103 columns] film')][0]
own = [x for x in log if x.startswith("Donnie film, the page's still") and "the page's count of the slits" in x][0]
print("the log's own print: " + own.split("close: ")[1][:330])


def runs(xs):
    out, i = [], 0
    while i < len(xs):
        j = i
        while j + 1 < len(xs) and xs[j + 1] == xs[j] + 1:
            j += 1
        out.append('%d+%d' % (xs[i] - X0, j - i + 1)); i = j + 1
    return ' '.join(out)


for part in c.split('): ', 1)[1].split(' | '):
    k, body = part.split(': ', 1)
    cols = []
    for col in body.split(', '):
        v = col.split(); x, top, end, s = int(v[0]), int(v[1]), int(v[2]), float(v[3])
        cols.append((x, s / (end - top + 1) / 255))
    lights = sorted(l for _, l in cols)
    med = (lights[(len(lights) - 1) >> 1] + lights[len(lights) >> 1]) / 2
    first, last = cols[0][0], cols[-1][0]
    inside = [(x, l) for x, l in cols if first + ENDS < x < last - ENDS]
    slits = [x for x, l in inside if l < SHARE * med]
    u07 = len([x for x, l in inside if l < 0.7 * med])
    print('%s: %d columns, median %.3f of white; lit under %.1f of it: %d columns (%s); under 0.7: %d' % (k, len(cols), med, SHARE, len(slits), runs(slits), u07))
