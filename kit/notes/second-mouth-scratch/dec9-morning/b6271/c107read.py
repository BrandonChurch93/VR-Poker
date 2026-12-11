#!/usr/bin/env python3
# c107read.py: draw against draw, read at rest (B6271). Makes nothing, draws nothing, changes no file.
# use: c107read.py <new log> <old log>
import re, sys

new = open(sys.argv[1]).read().split('\n')
old = open(sys.argv[2]).read().split('\n')


def rows_of(lines):
    out = []
    for l in lines:
        m = re.match(r'^ +(✓|×)  browser  (.*?)( \d+ms)?$', l)
        if m:
            out.append((m.group(1), re.sub(r' \d+ms$', '', m.group(2))))
    return out


def prints(lines):
    out = []
    for l in lines:
        m = re.search(r'\[(mouthpage|mouthhold)( SCRATCH c\d+)?\] film.*', l)
        if m:
            out.append(m.group(0).strip())
    return out


a, b = rows_of(new), rows_of(old)
print("CHECK 1, seen first: %s prints %d rows, %d failed and %d passed; %s prints %d rows, %d failed. CHECK %s (16 rows each)."
      % (sys.argv[1].split('/')[-1], len(a), sum(1 for r in a if r[0] == '×'), sum(1 for r in a if r[0] == '✓'),
         sys.argv[2].split('/')[-1], len(b), sum(1 for r in b if r[0] == '×'), "HOLDS" if len(a) == 16 and len(b) == 16 else "FAILS"))
turned = 0
for n in range(max(len(a), len(b))):
    ma = a[n][0] if n < len(a) else '?'
    mb = b[n][0] if n < len(b) else '?'
    same_title = n < len(a) and n < len(b) and a[n][1] == b[n][1]
    st = {'×': 'RED', '✓': 'green', '?': 'absent'}
    if ma != mb:
        turned += 1
    print("  row %2d: %s in the new draw, %s in the old; the row's words %s%s" % (n + 1, st[ma], st[mb], "the same" if same_title else "DIFFER", "" if ma == mb else "  <-- STATE NOT KEPT"))
print("  rows that did not keep their state from draw to draw: %d" % turned)

pa, pb = prints(new), prints(old)
sb = {}
for l in pb:
    sb[l] = sb.get(l, 0) + 1
same, differ = 0, []
for l in pa:
    if sb.get(l, 0) > 0:
        sb[l] -= 1
        same += 1
    else:
        differ.append(l)
gone = [l for l, n in sb.items() for _ in range(n)]
print("PRINT LINES ([mouthpage] and [mouthhold] film lines, the side prints with them): new %d, old %d; the same to the letter %d; only in the new %d; only in the old %d"
      % (len(pa), len(pb), same, len(differ), len(gone)))
for l in differ:
    print("  only in the new: %s" % l[:230])
for l in gone:
    print("  only in the old: %s" % l[:230])

for l in pa:
    if 'SCRATCH c107' in l:
        print("ROW 13's DARK GAPS, px by px (the new log's c107 print; box x and y):")
        body = l.split("the row's own): ", 1)[-1]
        for side in body.split(" | "):
            head, _, rws = side.partition(" px: ")
            print("  " + head + " px")
            gaps = []
            for r in rws.split("; "):
                print("     " + r)
                g = re.search(r'gap (\d+)', r)
                if g:
                    gaps.append(int(g.group(1)))
            gaps.sort()
            if gaps:
                print("     the reader's own middle of the %d gaps: %s px (least %d, most %d)" % (len(gaps), (gaps[(len(gaps) - 1) >> 1] + gaps[len(gaps) >> 1]) / 2, gaps[0], gaps[-1]))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
