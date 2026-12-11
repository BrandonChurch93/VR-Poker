# reads at rest for the paper of B6239 (3) and the one line of B6240 (3). No draw, nothing made, no file changed.
#  PART 1: how far a lift of the paint by 12 to 13 Lum moves the two colour shares of the light's mask that gradeopen.py reckoned
#          from the head's paint (its flat laying and samples, run as they stand).
#  PART 2: the lip's band over the lip's box, as lit and with the paint alone, from c104's kept rows.
#  PART 3: row 1's dark px over the tooth tops (c102's px list, kept in c103's log): the light file's "open" at their rest place,
#          by rows155b.py's laying from the fitted near eye (run as it stands up to its fit).
# Usage: paper39.py <film glb> <c103 log> <c104 log>
import re, sys
import numpy as np
np.seterr(all='ignore')
log3 = open(sys.argv[2]).read(); log4 = open(sys.argv[3]).read()

print('PART 1, the mask\'s two colour shares under a lift of the paint (gradeopen.py\'s own checks print first)')
n1 = {}
exec(open('/tmp/l99/gradeopen.py').read().split("inb = lambda")[0], n1)
paint, vis, skin, X, Y, bx, ss, WL = n1['paint'], n1['vis'], n1['skin'], n1['X'], n1['Y'], n1['bx'], n1['ss'], n1['WL']
X0, Y0 = n1['X0'], n1['Y0']
inb = lambda x0, x1, y0, y1: vis & skin & (X >= X0 + x0) & (X <= X0 + x1) & (Y >= Y0 + y0) & (Y <= Y0 + y1)
enc = lambda v: np.where(v <= 0.0031308, 12.92 * v, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - 0.055)
dec = lambda e: np.where(e <= 0.04045, e / 12.92, ((np.clip(e, 0, None) + 0.055) / 1.055) ** 2.4)
E = enc(paint)
ways = (('as the file holds it', paint), ('each channel up by 12.5 of 255', dec(E + 12.5 / 255)), ('each channel times 1.094', dec(E * 1.094)))


def shares(v, s):
    a = ss(0.14, 0.26, v[s] @ WL); c = ss(0.03, 0.09, v[s, 0] - v[s, 2])
    return a.mean(), c.mean(), (a * c).mean(), (a * c).min()


for name, box in (("the lip's top band", bx[:4]), ("the lip's box", bx[4:])) + tuple(('row y %d of the box in the band\'s columns' % y, (bx[0], bx[1], y, y)) for y in range(156, 161)):
    s = inb(*box)
    if not s.any():
        print('  %s: no skin sample seen' % name); continue
    print('  %s (%d samples): ' % (name, int(s.sum())) + '; '.join('%s: Lum share %.3f, red-less-blue share %.3f, both %.3f (least %.3f)' % ((w,) + shares(v, s)) for w, v in ways))

print('PART 2, the band over the box, from c104\'s kept rows')
line = [l for l in log4.split('\n') if '[mouthpage SCRATCH c104]' in l][0]
rows = {}
for m in re.finditer(r'y (\d+): lit ([\d.]+), readers ([\d.]+), paint ([\d.]+), skin (\d+)', line):
    rows[int(m.group(1)) - Y0] = (float(m.group(2)), float(m.group(3)), float(m.group(4)))
ltop = int(re.search(r"the lip's top at y (\d+)", log3).group(1))
mean = lambda ys, k: sum(rows[y][k] for y in ys) / len(ys)
band = list(range(ltop + 2, ltop + 10)); box = list(range(bx[6], bx[7] + 1))
rl, rp = mean(band, 1) / mean(box, 1), mean(band, 2) / mean(box, 2)
print('  the band (y %d to %d): readers %.2f, page\'s weights %.2f, paint alone %.2f; the box (y %d to %d): readers %.2f, page\'s %.2f, paint alone %.2f'
      % (band[0], band[-1], mean(band, 1), mean(band, 0), mean(band, 2), box[0], box[-1], mean(box, 1), mean(box, 0), mean(box, 2)))
print('  band over box: as lit (readers) %.3f (row 8\'s number; its bar 1.18 within 0.05); the paint alone %.3f; as lit over the paint %.3f' % (rl, rp, rl / rp))
print('  a model, not measured (lit = paint times light): with the paint level from band to box the row would read %.3f; to read 1.13 the paint\'s band would have to stand %.3f over its box' % (rl / rp, 1.13 / (rl / rp)))
print('  the paint alone falls short of the lit: band lit over paint %.3f, box lit over paint %.3f (page\'s weights)' % (mean(band, 0) / mean(band, 2), mean(box, 0) / mean(box, 2)))
for sh in (1, 2, 3):
    b2 = [y - sh for y in band]
    if all(y in rows for y in b2):
        print('  the band laid %d row%s higher (y %d to %d), a sum only: readers %.2f (row 7 wants 164.1 to 181.6, the teeth held at 170.0)' % (sh, '' if sh == 1 else 's', b2[0], b2[-1], mean(b2, 1)))

print('PART 3, row 1\'s dark px over the tooth tops: the light file\'s open at their rest place (rows155b.py\'s draws and fit print first)')
n2 = {}
exec(open('/tmp/l99/rows155b.py').read().split("ALL = list(")[0], n2)
head, low, up, p, lay, CMAP = n2['head'], n2['low'], n2['up'], n2['p'], n2['lay'], None
CENTRE, RADII = np.array([0.0, -0.084, 0.010]), np.array([0.036, 0.012, 0.018])   # typed from lights.ts at bcbbbe7c, line 168; read only
m = re.search(r'the dark over the tooth tops, px by px \((\d+) px;[^:]*: (.*)', log3)
px = [(int(a), int(b), int(o), int(l), int(q)) for a, b, o, l, q in re.findall(r'(\d+),(\d+): parts \d+ \d+ \d+; outline (\d+); lit (\d+); paint (\d+)', m.group(2).split('\n')[0])]
above = [q for q in px if q[2] <= 127]
print('  px in the kept list: %d; above the outline (the outline picture\'s Lum 127 or under): %d' % (len(px), len(above)))


def cast_px(d, pts, cull=True):
    sx, sy, sz, C = lay(d, p[0], p[1], p[2]); idx = d['idx']
    a0, a1, a2 = idx[:, 0], idx[:, 1], idx[:, 2]
    xs = np.stack([sx[a0], sx[a1], sx[a2]]); ys = np.stack([sy[a0], sy[a1], sy[a2]])
    ok = (xs.max(0) >= pts[:, 0].min()) & (xs.min(0) <= pts[:, 0].max()) & (ys.max(0) >= pts[:, 1].min()) & (ys.min(0) <= pts[:, 1].max()) & (np.stack([sz[a0], sz[a1], sz[a2]]).min(0) > 0)
    if cull and not d['two']:
        nrm = np.cross(d['Q'][a1] - d['Q'][a0], d['Q'][a2] - d['Q'][a0]); ok &= ((C - d['Q'][a0]) * nrm).sum(1) > 0
    T = np.flatnonzero(ok)
    if not len(T): return np.full(len(pts), -1), np.zeros((len(pts), 3)), np.full(len(pts), np.inf)
    a0, a1, a2 = idx[T, 0], idx[T, 1], idx[T, 2]; qx = pts[:, 0][:, None]; qy = pts[:, 1][:, None]
    p0x, p0y, p1x, p1y, p2x, p2y = sx[a0], sy[a0], sx[a1], sy[a1], sx[a2], sy[a2]
    den = (p1y - p2y) * (p0x - p2x) + (p2x - p1x) * (p0y - p2y); den = np.where(np.abs(den) < 1e-12, np.nan, den)
    w0 = ((p1y - p2y) * (qx - p2x) + (p2x - p1x) * (qy - p2y)) / den; w1 = ((p2y - p0y) * (qx - p2x) + (p0x - p2x) * (qy - p2y)) / den; w2 = 1 - w0 - w1
    zq = np.where((w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6), w0 * sz[a0] + w1 * sz[a1] + w2 * sz[a2], np.inf)
    j = np.argmin(zq, axis=1); r = np.arange(len(j)); hit = np.isfinite(zq[r, j])
    return np.where(hit, T[j], -1), np.stack([w0[r, j], w1[r, j], w2[r, j]], axis=1), np.where(hit, zq[r, j], np.inf)


offs = [(dx, dy) for dy in (-1, 0, 1) for dx in (-1, 0, 1)]
pts = np.array([(x + 0.5 + dx, y + 0.5 + dy) for (x, y, _, _, _) in above for dx, dy in offs], float)
res = {d['name']: cast_px(d, pts) for d in (head, low, up)}


def top_at(i):
    cand = [(res[nm][2][i], nm) for nm in ('head', 'teeth_lower', 'teeth_upper') if res[nm][0][i] >= 0]
    if not cand: return 'nothing', None, None
    _, nm = min(cand)
    if nm != 'head': return nm, None, None
    t, w = res['head'][0][i], res['head'][1][i]; tri = head['idx'][t]; ps = head['part'][tri]
    rp = (head['P'][tri] * w[:, None]).sum(0)
    o = float(n1['ss'](0.75, 1.15, np.linalg.norm((rp - CENTRE) / RADII)))
    return ('skin' if (ps == 0).all() else 'piece %s' % ''.join(str(int(v)) for v in ps)), o, rp


cen = [top_at(k * 9 + 4) for k in range(len(above))]
nskin = sum(1 for c in cen if c[0] == 'skin')
print('  CHECK P3, seen first: of the %d px, by my laying the top as drawn is an all-skin triangle of the head at %d (c102\'s print: skin 16 of 16 at 23 of 26); CHECK %s (23 or more).'
      % (len(above), nskin, 'HOLDS' if nskin >= 23 else 'FAILS'))
tops = {}
for c in cen: tops[c[0]] = tops.get(c[0], 0) + 1
print('  tops at the px\'s middle: ' + ', '.join('%s %d' % kv for kv in sorted(tops.items(), key=lambda kv: -kv[1])))
oc = np.array([c[1] for c in cen if c[0] == 'skin'])
if len(oc):
    print('  open at the middle of the %d skin px: shut (0) %d, part open %d, whole open (1) %d; mean %.3f, least %.3f, most %.3f'
          % (len(oc), int((oc <= 0).sum()), int(((oc > 0) & (oc < 1)).sum()), int((oc >= 1).sum()), oc.mean(), oc.min(), oc.max()))
print('  px by px (x,y of the picture: Lum as lit, Lum of the paint alone; top; open at the middle; open least to most over the px and its 8 neighbours where skin; rest x, y, z in mm):')
for k, (x, y, _, l, q) in enumerate(above):
    nb = [top_at(k * 9 + j) for j in range(9)]; os_ = [c[1] for c in nb if c[0] == 'skin']
    c = cen[k]
    print('   %d,%d: %d, %d; %s; %s; %s; %s' % (x, y, l, q, c[0], ('%.3f' % c[1]) if c[1] is not None else 'none', ('%.3f to %.3f' % (min(os_), max(os_))) if os_ else 'none',
                                              ('%.1f, %.1f, %.1f' % tuple(1000 * c[2])) if c[2] is not None else 'none'))
