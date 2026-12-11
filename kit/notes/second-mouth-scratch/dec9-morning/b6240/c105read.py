# reads c105's kept print at rest (B6240 (2)): px by px at the two rows over the lip's top in the band's columns, what is nearest
# the eye and what the three pictures hold there. Makes nothing, draws nothing, changes no file.
# Usage: c105read.py <c105 log> <c104 log>
import re, sys
log = open(sys.argv[1]).read().split('\n'); base = open(sys.argv[2]).read().split('\n')
X0, Y0 = 642, 443
WL = (0.2126, 0.7152, 0.0722)


def rows_of(lines):
    out = []
    for l in lines:
        m = re.match(r'^ +(✓|×)  browser  (.*?)( \d+ms)?$', l)
        if m: out.append((m.group(1), re.sub(r' \d+ms$', '', m.group(2))))
    return out


a, b = rows_of(log), rows_of(base)
fa, pa = sum(1 for r in a if r[0] == '×'), sum(1 for r in a if r[0] == '✓')
differ = len(set(a) ^ set(b))
print('CHECK 1, seen first: c105 prints %d rows, %d failed and %d passed; rows whose mark differs from c104: %d. CHECK %s.'
      % (len(a), fa, pa, differ, 'HOLDS' if (len(a) == 16 and fa == 8 and pa == 8 and differ == 0) else 'FAILS'))
l4a = [l for l in log if '[mouthpage SCRATCH c104]' in l]; l4b = [l for l in base if '[mouthpage SCRATCH c104]' in l]
same = bool(l4a and l4b and l4a[0].strip() == l4b[0].strip())
print("CHECK 2, seen first: c104's own line prints again in c105's log letter for letter: %s. CHECK %s." % ('yes' if same else 'no', 'HOLDS' if same else 'FAILS'))
hits = [l for l in log if '[mouthpage SCRATCH c105]' in l]
print('lines of c105 in the log: %d (the first is read)' % len(hits))
if not hits:
    print('No line of c105: nothing more is printed.'); sys.exit(0)
body = hits[0].split('over the px): ', 1)[1] if 'over the px): ' in hits[0] else hits[0]
parts = body.split(' | ')
print('head line: ' + parts[0])
if 'the print failed' in body:
    print('THE PRINT FAILED in the page: ' + body[:600]); sys.exit(0)
rx = re.compile(r'(\d+),(\d+): parts (\d+) (\d+) (\d+); lit (\d+) (\d+) (\d+); paint (\d+) (\d+) (\d+); outline (\d+); nearest (.*?); as drawn (.*?); next (.*?); hits (\d+)$')
px = []
for p in parts[1:]:
    m = rx.match(p.strip())
    if not m:
        print('a px that does not read: ' + p[:140]); continue
    g = m.groups()

    def lab(s):
        if s == 'nothing': return ('nothing', '', None)
        q = s.rsplit(' ', 2); return (q[0], q[1], float(q[2]))
    px.append(dict(x=int(g[0]) - X0, y=int(g[1]) - Y0, parts=tuple(int(v) for v in g[2:5]), lit=tuple(int(v) for v in g[5:8]), paint=tuple(int(v) for v in g[8:11]),
                   outline=int(g[11]), near=lab(g[12]), drawn=lab(g[13]), nxt=lab(g[14]), hits=int(g[15])))
print('px read: %d' % len(px))
lum = lambda c: sum(w * v for w, v in zip(WL, c))
code = lambda c: (4 if c[0] > 127 else 0) + (2 if c[1] > 127 else 0) + (1 if c[2] > 127 else 0)
bad = [p for p in px if p['drawn'][0].startswith('head 000') and p['drawn'][1] != 'front']
print('CHECK 3, seen first: px whose top as drawn is the head\'s all-skin triangle but whose face reads back: %d. CHECK %s.' % (len(bad), 'HOLDS' if not bad else 'FAILS'))
for y in sorted({p['y'] for p in px}):
    row = [p for p in px if p['y'] == y]
    print('ROW y %d of the box (%d px):' % (y, len(row)))
    for which, name in (('drawn', 'on top as the card draws it'), ('near', 'nearest, either face')):
        groups = {}
        for p in row: groups.setdefault(p[which][0], []).append(p)
        print('  %s:' % name)
        for k, ps in sorted(groups.items(), key=lambda kv: -len(kv[1])):
            ch = lambda f, i: (min(p[f][i] for p in ps), sum(p[f][i] for p in ps) / len(ps), max(p[f][i] for p in ps))
            pr = [ch('parts', i) for i in range(3)]
            dep = [p[which][2] for p in ps if p[which][2] is not None]
            gap = [p['nxt'][2] - p['drawn'][2] for p in ps if p['nxt'][2] is not None and p['drawn'][2] is not None]
            nx = {}
            for p in ps: nx[p['nxt'][0]] = nx.get(p['nxt'][0], 0) + 1
            print('    %s: %d px (x %d to %d); face %s; depth %s mm; the parts\' picture R %d/%.0f/%d G %d/%.0f/%d B %d/%.0f/%d (least/mean/most), code 7 at %d, flat white (239 219 219 within 2) at %d, flat cyan (R under 20, G and B over 200) at %d; lit Lum %.1f; paint Lum %.1f; outline %.0f%s'
                  % (k, len(ps), min(p['x'] for p in ps), max(p['x'] for p in ps), '/'.join(sorted({p[which][1] for p in ps})), ('%.1f to %.1f' % (min(dep), max(dep))) if dep else 'none',
                     pr[0][0], pr[0][1], pr[0][2], pr[1][0], pr[1][1], pr[1][2], pr[2][0], pr[2][1], pr[2][2], sum(1 for p in ps if code(p['parts']) == 7),
                     sum(1 for p in ps if all(abs(p['parts'][i] - (239, 219, 219)[i]) <= 2 for i in range(3))), sum(1 for p in ps if p['parts'][0] < 20 and p['parts'][1] > 200 and p['parts'][2] > 200),
                     sum(lum(p['lit']) for p in ps) / len(ps), sum(lum(p['paint']) for p in ps) / len(ps), sum(p['outline'] for p in ps) / len(ps),
                     ('; the next as drawn: %s, %.1f to %.1f mm behind' % (', '.join('%s %d' % kv for kv in sorted(nx.items(), key=lambda kv: -kv[1])), min(gap), max(gap))) if (which == 'drawn' and gap) else ''))
    print('  the row whole: lit Lum %.1f, paint Lum %.1f (c104 printed the row\'s means by the same weights)' % (sum(lum(p['lit']) for p in row) / len(row), sum(lum(p['paint']) for p in row) / len(row)))
print('THE PX, one by one (x,y of the box: parts; lit; paint; as drawn; next):')
for p in px:
    print('  %d,%d: %d %d %d; %d %d %d; %d %d %d; %s %s %s; %s %s' % ((p['x'], p['y']) + p['parts'] + p['lit'] + p['paint'] + (p['drawn'][0], p['drawn'][1], p['drawn'][2], p['nxt'][0], p['nxt'][2])))
