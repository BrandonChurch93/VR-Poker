#!/usr/bin/env python3
# c106read.py: reads kept prints at rest (B6253 (4)). Makes nothing, draws nothing, changes no file.
# use: c106read.py <new log> <c105 log>
# Run on c105's log twice over (new = c105) it gives the forecast's base: what the kept px lists say under the new cut.
import re, sys

new = open(sys.argv[1]).read().split('\n')
old = open(sys.argv[2]).read().split('\n')
NAMES = ["none", "hollow", "gums", "lower teeth", "tongue", "another draw", "upper teeth", "skin"]
PIECE = (1, 2, 3, 4, 6)
FL = [(0, 0, 0), (0, 0, 220), (156, 221, 86), (162, 220, 219), (255, 15, 19), (255, 39, 221), (242, 219, 102), (239, 219, 219)]
DARK = 40.0


def code(c, rcut):
    return (4 if c[0] > rcut else 0) + (2 if c[1] > 127 else 0) + (1 if c[2] > 127 else 0)


def two(c):
    return not any(all(abs(c[k] - f[k]) <= 6 for k in range(3)) for f in FL)


def said(by):
    return ", ".join("%s %d" % (NAMES[k], n) for k, n in enumerate(by) if n) or "none"


def rows_of(lines):
    out = []
    for l in lines:
        m = re.match(r'^ +(✓|×)  browser  (.*?)( \d+ms)?$', l)
        if m:
            out.append((m.group(1), re.sub(r' \d+ms$', '', m.group(2))))
    return out


def first(lines, key):
    for l in lines:
        if key in l:
            return l
    return ''


a, b = rows_of(new), rows_of(old)
fa, pa = sum(1 for r in a if r[0] == '×'), sum(1 for r in a if r[0] == '✓')
print("CHECK 1, seen first: the new log prints %d rows, %d failed and %d passed (c105: %d rows, %d failed). CHECK %s (16 rows)."
      % (len(a), fa, pa, len(b), sum(1 for r in b if r[0] == '×'), "HOLDS" if len(a) == 16 else "FAILS"))
bm = {t: m for m, t in b}
turned = 0
for n, (m, t) in enumerate(a, 1):
    was = bm.get(t)
    if was is None:
        # a title may carry a number that changed; match by the title's first 60 letters
        for m2, t2 in b:
            if t2[:60] == t[:60]:
                was = m2
    flag = "" if was == m else "  <-- THE MARK DIFFERS FROM c105 (%s)" % was
    if was != m:
        turned += 1
    print("  row %2d %s %s%s" % (n, "RED  " if m == '×' else "green", t[:110], flag))
print("  rows whose mark differs from c105: %d" % turned)
for tag in ("mouthpage SCRATCH c105", "mouthpage SCRATCH c104", "mouthpage SCRATCH c102", "mouthhold SCRATCH c103"):
    lo, ln = first(old, tag), first(new, tag)
    print("CHECK 2 (%s): c105's own line prints again letter for letter: %s" % (tag, "yes" if lo and lo.strip() == ln.strip() else "NO"))

print("PART A, each row's own line in the two logs (c105 = the cut at 127; the new log = the cut at 200):")
keyed = {}
for l in old:
    m = re.search(r'\[(mouthpage|mouthhold)\] film(.*)', l)
    if m:
        keyed.setdefault(m.group(1) + m.group(2)[:58], []).append(m.group(2))
seen = {}
for l in new:
    m = re.search(r'\[(mouthpage|mouthhold)\] film(.*)', l)
    if not m:
        continue
    k = m.group(1) + m.group(2)[:58]
    j = seen.get(k, 0)
    seen[k] = j + 1
    was = keyed.get(k, [])
    w = was[j] if j < len(was) else None
    if w is not None and w.strip() == m.group(2).strip():
        print("  SAME to the letter: %s" % m.group(2).strip()[:250])
    else:
        print("  DIFFERS, at 127: %s" % (w.strip()[:900] if w else "no such line"))
        print("           at 200: %s" % m.group(2).strip()[:900])


def band(dark_piece, two_piece, two_other):
    return dark_piece - two_piece, dark_piece + two_other


print("PART B, row 15, the hold's corner boxes px by px (the new log's c106 print):")
line = first(new, "mouthhold SCRATCH c106")
px = re.findall(r'([RL]) (\d+),(\d+): parts (\d+) (\d+) (\d+); lit ([\d.]+) (dark|light)', line)
if not px:
    print("  no such print in this log")
for side, name in (("R", "the picture's right"), ("L", "the picture's left")):
    p = [(tuple(int(v) for v in q[3:6]), 0.0 if q[7] == 'dark' else 255.0, float(q[6])) for q in px if q[0] == side]
    if not p:
        continue
    for rcut in (127, 200):
        by = [0] * 8
        dby = [0] * 8
        for c, L, _ in p:
            by[code(c, rcut)] += 1
            if L < DARK:
                dby[code(c, rcut)] += 1
        dp = sum(dby[k] for k in PIECE)
        print("  %s, the cut at %d: %d px: %s; under Lum 40: %s; dark px of the mouth's piece %d" % (name, rcut, len(p), said(by), said(dby), dp))
    t = [q for q in p if two(q[0])]
    td = [q for q in t if q[1] < DARK]
    tp = sum(1 for q in td if code(q[0], 200) in PIECE)
    dp = sum(1 for q in p if q[1] < DARK and code(q[0], 200) in PIECE)
    lo, hi = band(dp, tp, len(td) - tp)
    print("    px that hold two draws %d; of them under Lum 40: %d (called the piece at 200: %d, called other: %d); the band on the row's number at 200: %d to %d (bar 0)"
          % (len(t), len(td), tp, len(td) - tp, lo, hi))
    for c, _, L in td:
        print("      a dark two-draw px: parts %d %d %d, Lum %.1f, called %s at 127 and %s at 200" % (c[0], c[1], c[2], L, NAMES[code(c, 127)], NAMES[code(c, 200)]))

print("PART C, row 16, the hold's line above the tooth tops, its dark px (the c103 print of the new log):")
line = first(new, "mouthhold SCRATCH c103")
px = [tuple(int(v) for v in q) for q in re.findall(r'\d+,\d+: parts (\d+) (\d+) (\d+); lit \d+', line)]
for rcut in (127, 200):
    by = [0] * 8
    for c in px:
        by[code(c, rcut)] += 1
    print("  the cut at %d: %d px: %s; of the mouth's piece %d" % (rcut, len(px), said(by), sum(by[k] for k in PIECE)))
t = [c for c in px if two(c)]
tp = sum(1 for c in t if code(c, 200) in PIECE)
dp = sum(1 for c in px if code(c, 200) in PIECE)
print("    px that hold two draws %d (called the piece at 200: %d, called other: %d); the band on the row's number at 200: %d to %d"
      % (len(t), tp, len(t) - tp, dp - tp, dp + len(t) - tp))
for c in t[:12]:
    print("      a two-draw px: parts %d %d %d, called %s at 127 and %s at 200" % (c[0], c[1], c[2], NAMES[code(c, 127)], NAMES[code(c, 200)]))

print("PART D, row 1, the dark px over the tooth tops (the c102 print of the new log); the row's number reads no code:")
line = first(new, "mouthpage SCRATCH c102")
px = [tuple(int(v) for v in q) for q in re.findall(r'\d+,\d+: parts (\d+) (\d+) (\d+); outline', line)]
for rcut in (127, 200):
    by = [0] * 8
    for c in px:
        by[code(c, rcut)] += 1
    print("  the cut at %d: %d px: %s" % (rcut, len(px), said(by)))
t = [c for c in px if two(c)]
print("    px that hold two draws %d; the band on the row's number: %d to %d (bar 0)" % (len(t), len(px) - len(t), len(px)))

print("PART E, the outline's runs, the lip's band and box (the new log's c106 print):")
line = first(new, "mouthpage SCRATCH c106")
if not line:
    print("  no such print in this log")
else:
    body = line.split("read back): ", 1)[-1]
    for part in body.split(" | "):
        print("  " + part.strip()[:420])
    m = {}
    for key in ("the lip's top band", "the lip's box", "the upper teeth's outline"):
        q = re.search(re.escape(key) + r".*?(\d+) px, two draws at (\d+); mean Lum ([\d.]+), without them ([\d.]+)", body)
        if q:
            m[key] = (int(q.group(1)), int(q.group(2)), float(q.group(3)), float(q.group(4)))
    if len(m) == 3:
        tb, lb, tt = m["the lip's top band"], m["the lip's box"], m["the upper teeth's outline"]
        r7 = [tt[2] / tb[2], tt[3] / tb[3], tt[3] / tb[2], tt[2] / tb[3]]
        r8 = [tb[2] / lb[2], tb[3] / lb[3], tb[3] / lb[2], tb[2] / lb[3]]
        print("  row 7, teeth over the lip's top band: %.3f with every px, %.3f without the two-draw px; the band %.3f to %.3f (the copy 0.986 within 0.05)"
              % (r7[0], r7[1], min(r7), max(r7)))
        print("  row 8, the band over the lip's box: %.3f with every px, %.3f without the two-draw px; the band %.3f to %.3f (the copy 1.18 within 0.05)"
              % (r8[0], r8[1], min(r8), max(r8)))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
