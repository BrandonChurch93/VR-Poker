# reads c104's kept print at rest (B6216 (3)): the lip's rows y by y in the band's columns, and beside each row the light file's
# "open" for the skin px in it. Makes nothing, draws nothing, changes no file. Usage: c104read.py <c104 log> <c103 log>
import re, sys
log = open(sys.argv[1]).read().split('\n')
base = open(sys.argv[2]).read().split('\n')
X0, Y0 = 642, 443   # the test's box, its line 171


def rows_of(lines):
    out = []
    for l in lines:
        m = re.match(r'^ +(✓|×)  browser  (.*?)( \d+ms)?$', l)
        if m: out.append((m.group(1), re.sub(r' \d+ms$', '', m.group(2))))
    return out


a, b = rows_of(log), rows_of(base)
fa, pa = sum(1 for r in a if r[0] == '×'), sum(1 for r in a if r[0] == '✓')
differ = len(set(a) ^ set(b))
print('CHECK 1, seen first: c104 prints %d rows, %d failed and %d passed; c103 printed %d; rows whose mark differs from c103: %d. CHECK %s.'
      % (len(a), fa, pa, len(b), differ, 'HOLDS' if (len(a) == 16 and fa == 8 and pa == 8 and differ == 0) else 'FAILS'))
hits = [l for l in log if '[mouthpage SCRATCH c104]' in l]
print('lines of c104 in the log: %d (the first is read)' % len(hits))
if not hits:
    print('No line of c104: nothing more is printed.'); sys.exit(0)
body = hits[0].split('): ', 1)[1] if '): ' in hits[0] else hits[0]
parts = body.split(' | ')
print('head line: ' + parts[0])
if 'the print failed' in body:
    print('THE PRINT FAILED in the page: ' + body[:400]); sys.exit(0)
rx = re.compile(r'y (\d+): lit ([\d.]+), readers ([\d.]+), paint ([\d.]+), skin (\d+) of (\d+), laid (\d+), open (\S+), least (\S+), shut (\d+), part (\d+), whole (\d+), rest y (\S+), rest z (\S+)')
rows = []
for p in parts[1:]:
    m = rx.match(p.strip())
    if not m:
        print('a row that does not read: ' + p[:120]); continue
    g = m.groups()
    rows.append(dict(y=int(g[0]) - Y0, lit=float(g[1]), rd=float(g[2]), paint=float(g[3]), skin=int(g[4]), n=int(g[5]), laid=int(g[6]),
                     open=g[7], least=g[8], shut=int(g[9]), part=int(g[10]), whole=int(g[11]), ry=g[12].rstrip(','), rz=g[13]))
by = {r['y']: r for r in rows}
said = [l for l in log if 'the lower lip' in l and 'the upper teeth a mean Lum' in l]
m = re.search(r'the lower lip (\d+(?:\.\d+)?) in the box x (\d+) to (\d+), y (\d+) to (\d+).*?the lip\'s top at y (\d+).*?the crease at y (\d+)', said[0]) if said else None
bm = None
for l in log:
    q = re.search(r"the lip's top band at ([\d.]+)", l)
    if q: bm = float(q.group(1)); break
if m and bm is not None:
    lipsaid, bx0, bx1, by0, by1, top, crease = float(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4)), int(m.group(5)), int(m.group(6)), int(m.group(7))
    band_rows = [by[y]['rd'] for y in range(top + 2, top + 2 + max(1, round(0.05 * 166))) if y in by]
    box_rows = [by[y]['rd'] for y in range(by0, by1 + 1) if y in by]
    bmean = sum(band_rows) / max(1, len(band_rows)); xmean = sum(box_rows) / max(1, len(box_rows))
    ok = len(band_rows) == 8 and abs(bmean - bm) <= 0.15 and abs(xmean - lipsaid) <= 0.6
    print("CHECK 2, seen first: the band's %d rows (y %d to %d of the box) give by the readers' weights %.2f, the log's own row says %.1f; the "
          "lip's box rows y %d to %d give %.2f, the log says %.0f (it prints no decimal; c103 kept 151.0). CHECK %s."
          % (len(band_rows), top + 2, top + 9, bmean, bm, by0, by1, xmean, lipsaid, 'HOLDS' if ok else 'FAILS'))
    print("the lip's top y %d, the crease y %d, the columns x %d to %d of the box" % (top, crease, bx0, bx1))
else:
    top = crease = None
    print('CHECK 2 cannot be made: the log\'s own lines on the lip were not found.')
print('ROWS (y of the box; mean Lum as lit by the page\'s weights, by the readers\' weights, the paint alone; skin px of the 35; laid on a')
print('skin triangle; open mean, least; shut, part, whole; rest y mm, rest z mm):')
for r in rows:
    tag = ''
    if top is not None:
        tag = 'band' if top + 2 <= r['y'] <= top + 9 else ''
        if r['y'] == top: tag = "the lip's top"
        if r['y'] == crease: tag = (tag + ' the crease').strip()
    print('  y %3d: %6.1f %6.1f %6.1f  skin %2d  laid %2d  open %s least %s  %d/%d/%d  y %s z %s  %s'
          % (r['y'], r['lit'], r['rd'], r['paint'], r['skin'], r['laid'], r['open'], r['least'], r['shut'], r['part'], r['whole'], r['ry'], r['rz'], tag))
sk = [r for r in rows if r['laid'] > 0]
if top is not None:
    for name, lo, hi in (("the band", top + 2, top + 9), ("the lip from its top to the crease", top, crease)):
        rr = [r for r in sk if lo <= r['y'] <= hi]
        n = sum(r['laid'] for r in rr); s = sum(r['skin'] for r in rows if lo <= r['y'] <= hi)
        if n:
            mean = sum(float(r['open']) * r['laid'] for r in rr) / n
            print('%s: skin px %d, laid %d; shut %d, part open %d, whole open %d; mean open %.3f; least %.3f'
                  % (name, s, n, sum(r['shut'] for r in rr), sum(r['part'] for r in rr), sum(r['whole'] for r in rr), mean, min(float(r['least']) for r in rr)))
        else:
            print('%s: no skin px laid' % name)
    lo = [r for r in rows if top + 2 <= r['y'] <= top + 9]; hi = [r for r in rows if crease - 8 <= r['y'] <= crease - 1]
    if lo and hi:
        f = lambda rr, k: sum(r[k] for r in rr) / len(rr)
        print("the fall from the band's 8 rows to the 8 rows over the crease: as lit (readers) %.1f to %.1f; the paint alone %.1f to %.1f"
              % (f(lo, 'rd'), f(hi, 'rd'), f(lo, 'paint'), f(hi, 'paint')))
