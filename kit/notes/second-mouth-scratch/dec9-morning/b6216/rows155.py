# a read at rest, from the head's file alone (no draw, nothing made, no file changed): what the head's own draw holds on top at the
# rows over the lip's top in the band's columns at the peak, by gradeopen.py's laying (its lines up to its CHECK 4 are run as they
# stand, so its four checks print again first), set beside c104's kept print of the same rows.
# Usage: rows155.py <film glb> <c103 log> <c104 log>
import re, sys
import numpy as np
src = open('/tmp/l99/gradeopen.py').read().split("inb = lambda")[0]
exec(src)
log4 = open(sys.argv[3]).read()
line = [l for l in log4.split('\n') if '[mouthpage SCRATCH c104]' in l][0]
drawn = {}
for m in re.finditer(r'y (\d+): lit ([\d.]+), readers ([\d.]+), paint ([\d.]+), skin (\d+) of (\d+), laid (\d+), open \S+ least \S+ shut \d+, part \d+, whole \d+, rest y (\S+), rest z ([-\d.]+)', line):
    drawn[int(m.group(1)) - Y0] = (float(m.group(2)), float(m.group(4)), int(m.group(5)), m.group(8).rstrip(','), m.group(9))
print('c104 rows read from its kept line: %d' % len(drawn))
pt = part[T3]                                   # the three points' parts of each sample's triangle
allskin = (pt == 0).all(axis=1); allpiece = (pt > 0).all(axis=1); mixed = ~allskin & ~allpiece
CMAP = {0: (1, 1, 1), 3: (1, 0, 0), 4: (0, 1, 0), 5: (0, 0, 1), 1: (1, 1, 0)}   # the test's line 430; any other part cyan
vc = np.array([CMAP.get(int(q), (0, 1, 1)) for q in part], float)
pc = (vc[T3] * bary[:, :, None]).sum(axis=1)   # the parts' colour of each sample as the card would mix it over the triangle
code = (pc[:, 0] > 0.5) * 4 + (pc[:, 1] > 0.5) * 2 + (pc[:, 2] > 0.5) * 1
enc = np.where(paint <= 0.0031308, 12.92 * paint, 1.055 * np.clip(paint, 0, None) ** (1 / 2.4) - 0.055)
plum = 255 * (np.clip(enc, 0, 1) @ WL)          # the paint alone as the bare draw shows it (not tone mapped), page's weights
x0, x1 = bx[0], bx[1]
print('mixed triangles (points of skin and of the piece in one triangle) near the mouth: %d of %d' % (int(mixed[np.unique(tri_of, return_index=True)[1]].sum()), len(tris)))
print("ROWS, the band's columns x %d to %d of the box, by the head's file (my laying) and by c104's draw:" % (x0, x1))
print('  y: on top of the 35 px: all-skin / mixed / piece / nothing of the head; px whose top reads white (code 7); paint Lum of what is on')
print('     top (mean); rest y, z mm of the top || c104: skin px, paint, lit, rest y, rest z')
miss = []
for y in range(ltop - 7, ltop + 5):
    n = dict(skin=0, mixed=0, piece=0, none=0); white = 0; pl = []; ry = []; rz = []; codes = {}
    for x in range(x0, x1 + 1):
        s = np.flatnonzero((X == X0 + x) & (Y == Y0 + y))
        if not len(s):
            n['none'] += 1; continue
        t = s[np.argmax(peak3[s, 2])]
        n['skin' if allskin[t] else 'mixed' if mixed[t] else 'piece'] += 1
        white += int(code[t] == 7); codes[int(code[t])] = codes.get(int(code[t]), 0) + 1
        pl.append(plum[t]); ry.append(rest[t, 1]); rz.append(rest[t, 2])
    d = drawn.get(y)
    print('  y %d: %d / %d / %d / %d; white %d (codes %s); paint %s; rest y %s, z %s || %s'
          % (y, n['skin'], n['mixed'], n['piece'], n['none'], white, ' '.join('%d:%d' % kv for kv in sorted(codes.items())),
             ('%.1f' % np.mean(pl)) if pl else 'none', ('%.1f' % (1000 * np.mean(ry))) if ry else 'none', ('%.1f' % (1000 * np.mean(rz))) if rz else 'none',
             ('skin %d, paint %.1f, lit %.1f, rest y %s, z %s' % (d[2], d[1], d[0], d[3], d[4])) if d else 'not printed by c104'))
    if d and ltop <= y <= ltop + 4 and pl:
        miss.append(abs(np.mean(pl) - d[1]))
print("CHECK 5 (the laying against the draw): at the lip's top and the 4 rows under it my paint Lum stands from c104's by %s; CHECK %s (within 8 on each)."
      % (', '.join('%.1f' % v for v in miss), 'HOLDS' if miss and max(miss) <= 8 else 'FAILS'))
print('the lower teeth: the head file names these nodes with a draw: %s' % ', '.join(sorted(nd.get('name', '?') for nd in g['nodes'] if 'mesh' in nd)))
