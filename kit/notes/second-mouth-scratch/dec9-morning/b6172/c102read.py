# reads c102's print from the page's log (at rest): the 33 dark px over the tooth tops, px by px.
# Shares at a px, from the page's own pictures: tooth = the outline picture's Lum / 255; skin = the parts' red / 255 less tooth;
# hollow = the parts' blue / 255 less skin; what is left over is printed as "rest". Holds only if skin, tooth and hollow alone stand there.
import re, sys
LOG = '/tmp/l99/page_c102.film.log'
OLD = '/tmp/l99/page_c101.film.log'
def line_with(path, tag):
    hits = [l for l in open(path).read().split('\n') if l.startswith(tag)]
    assert len(hits) == 1, (path, tag, len(hits))
    return hits[0]
def columns(path):
    l = line_with(path, '[mouthpage SCRATCH c99] film')
    body = l.split('columns): ', 1)[1]
    cols = {}
    for part in body.split(' | '):
        m = re.match(r"x (\d+): (\d+) px, y (\d+) to (\d+); the outline's run y (\d+) to (\d+); .*?; Lum top down ([0-9 ]+)", part)
        x, n, y0, y1, top, end, lums = m.groups()
        cols[int(x)] = dict(y0=int(y0), y1=int(y1), top=int(top), end=int(end), lum=[int(v) for v in lums.split()])
    return cols
new_cols, old_cols = columns(LOG), columns(OLD)
same_cols = new_cols == old_cols
print('the columns print (c99 lines) in this draw and in c101: %s (%d columns)' % ('the same' if same_cols else 'DIFFER', len(new_cols)))
l = line_with(LOG, '[mouthpage SCRATCH c102] film')
body = l.split('): ', 1)[1]
px = []
for part in body.split(' | '):
    m = re.match(r'(\d+),(\d+): parts (\d+) (\d+) (\d+); outline (\d+); lit (\d+); paint (\d+) \((\d+) (\d+) (\d+)\)', part)
    px.append([int(v) for v in m.groups()])
print('px printed', len(px))
lit_same = 0
rows = []
for x, y, pr, pg, pb, out, lit, pl, r, g, b in px:
    c = new_cols[x]
    where = 'inside' if y >= c['top'] else ('next above' if y == c['top'] - 1 else 'above')
    oldlit = old_cols[x]['lum'][y - old_cols[x]['y0']] if x in old_cols and old_cols[x]['y0'] <= y <= old_cols[x]['y1'] else None
    if oldlit is not None and abs(oldlit - lit) <= 1: lit_same += 1
    t = out / 255.0; s = pr / 255.0 - t; h = pb / 255.0 - s; rest = 1 - t - s - h
    rows.append((x, y, where, pr, pg, pb, out, lit, pl, r, g, b, t, s, h, rest))
print('Lum as lit within 1 of c101 at %d of %d px' % (lit_same, len(px)))
print('x,y where | parts R G B | outline | lit | paint Lum (R G B, G over R) | tooth skin hollow rest')
for x, y, where, pr, pg, pb, out, lit, pl, r, g, b, t, s, h, rest in sorted(rows):
    print('%d,%d %-10s | %3d %3d %3d | %3d | %3d | %3d (%3d %3d %3d, %.2f) | %.2f %.2f %.2f %.2f' % (x, y, where, pr, pg, pb, out, lit, pl, r, g, b, g / max(r, 1), t, s, h, rest))
def cnt(sel, f): return sum(1 for r in rows if sel(r) and f(r)), sum(1 for r in rows if sel(r))
above = lambda r: r[2] != 'inside'
nxt = lambda r: r[2] == 'next above'
ins = lambda r: r[2] == 'inside'
print('COUNTS: inside %d, next above %d, further above %d' % (cnt(ins, lambda r: True)[0], cnt(nxt, lambda r: True)[0], cnt(lambda r: r[2] == 'above', lambda r: True)[0]))
print('FORECAST 1, above the outline: outline Lum 127 or less at %d of %d; under 64 at %d of %d (said 18 or more of 26)' % (cnt(above, lambda r: r[6] <= 127) + cnt(above, lambda r: r[6] < 64)))
print('FORECAST 2, the row next above: outline Lum under 64 at %d of %d (said 9 or more of 13)' % cnt(nxt, lambda r: r[6] < 64))
print("FORECAST 3, the row next above: the parts' blue 190 or more at %d of %d (said 8 or more of 13)" % cnt(nxt, lambda r: r[5] >= 190))
print('FORECAST 4, the row next above: Lum with the paint alone 110 to 180 at %d of %d (said each)' % cnt(nxt, lambda r: 110 <= r[8] <= 180))
print('FORECAST 5, inside the outline: outline Lum 128 to 191 at %d of %d (said 5 or more of 7)' % cnt(ins, lambda r: 128 <= r[6] <= 191))
for name, sel in (('inside', ins), ('next above', nxt), ('further above', lambda r: r[2] == 'above')):
    sub = [r for r in rows if sel(r)]
    if not sub: continue
    def rng(k): return '%.2f to %.2f' % (min(r[k] for r in sub), max(r[k] for r in sub))
    def irng(k): return '%d to %d' % (min(r[k] for r in sub), max(r[k] for r in sub))
    print('%s (%d px): tooth %s; skin %s; hollow %s; rest %s; Lum lit %s; Lum paint alone %s; paint under 70 at %d' % (
        name, len(sub), rng(12), rng(13), rng(14), rng(15), irng(7), irng(8), sum(1 for r in sub if r[8] < 70)))
