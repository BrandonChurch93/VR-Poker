#!/usr/bin/env python3
# row1fall.py <base log> <trial log>: a read at rest of film row 1's dark px in two kept logs (the c102 print's px lists).
# Says which px left the count, which stayed and which came. Makes nothing, draws nothing, changes no file.
import re, sys

FL = [(0, 0, 0), (0, 0, 220), (156, 221, 86), (162, 220, 219), (255, 15, 19), (255, 39, 221), (242, 219, 102), (239, 219, 219)]
NAMES = ["none", "hollow", "gums", "lower teeth", "tongue", "another draw", "upper teeth", "skin"]


def code(c):
    return (4 if c[0] > 200 else 0) + (2 if c[1] > 127 else 0) + (1 if c[2] > 127 else 0)


def flat(c):
    return any(all(abs(c[k] - f[k]) <= 6 for k in range(3)) for f in FL)


def px(path):
    for l in open(path, errors='replace'):
        if 'mouthpage SCRATCH c102' in l:
            out = {}
            for x, y, r, g, b, o, lit in re.findall(r'(\d+),(\d+): parts (\d+) (\d+) (\d+); outline (\d+); lit (\d+)', l):
                out[(int(x), int(y))] = ((int(r), int(g), int(b)), int(o), int(lit))
            return out
    return {}


def ends(path):
    for l in open(path, errors='replace'):
        m = re.search(r'upper row (\d+) columns, x (\d+) to (\d+)', l)
        if m:
            return int(m.group(1)), int(m.group(2)), int(m.group(3))
    return None


a, b = px(sys.argv[1]), px(sys.argv[2])
ea, eb = ends(sys.argv[1]), ends(sys.argv[2])
print("base : %d px listed; the outline %s" % (len(a), "%d columns, page x %d to %d" % ea if ea else "not found"))
print("trial: %d px listed; the outline %s" % (len(b), "%d columns, page x %d to %d" % eb if eb else "not found"))
gone = sorted(k for k in a if k not in b)
came = sorted(k for k in b if k not in a)
both = sorted(k for k in a if k in b)
print("px in both lists %d; only in the base %d; only in the trial %d" % (len(both), len(gone), len(came)))
if eb:
    out_left = [k for k in gone if k[0] < eb[1]]
    print("of the %d only in the base: %d stand in columns left of the trial's outline (page x under %d); %d stand inside it"
          % (len(gone), len(out_left), eb[1], len(gone) - len(out_left)))


def tell(tag, keys, src):
    by = {}
    for k in keys:
        c, o, lit = src[k]
        nm = NAMES[code(c)] + ("" if flat(c) else ", a mix") + ("; in the outline's run" if o > 0 else "; above the outline")
        by.setdefault(nm, []).append((k, lit))
    for nm, v in sorted(by.items(), key=lambda t: -len(t[1])):
        xs = sorted(set(k[0] for k, _ in v))
        print("  %s: %d px, %s; page x %d to %d in %d columns; Lum as lit %d to %d" % (tag, len(v), nm, xs[0], xs[-1], len(xs), min(l for _, l in v), max(l for _, l in v)))


tell("only in the base", gone, a)
tell("in both", both, a)
tell("only in the trial", came, b)
d = [abs(a[k][2] - b[k][2]) for k in both]
if d:
    print("the px in both: Lum as lit differs by at most %d between the two draws" % max(d))
cols = sorted(set(k[0] for k in list(a) + list(b)))
print("by column, page x: base px | trial px")
for x in cols:
    print("  x %d: %d | %d" % (x, sum(1 for k in a if k[0] == x), sum(1 for k in b if k[0] == x)))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
