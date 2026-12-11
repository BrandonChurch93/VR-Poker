#!/usr/bin/env python3
# codes.py: sums on paper. It draws nothing and changes nothing. It reads one kept print (c105read.out).
# The step is laststep.py's (src/core/sampler.ts lines 83 to 106 and config/look.json at bcbbbe7c), copied.
# use: python3 codes.py /tmp/l99/c105read.out
import re, sys

EXPOSURE = 1.0
GAIN = (1.13, 0.93, 0.93)
LIFT = (0.0, 0.0, 0.0)
SAT = 1.0
IN = ((0.59719, 0.35458, 0.04823), (0.07600, 0.90834, 0.01566), (0.02840, 0.13383, 0.83777))
OUT = ((1.60475, -0.53108, -0.07367), (-0.10208, 1.10813, -0.00605), (-0.00327, -0.07276, 1.07602))
NAMES = ["none", "hollow", "gums", "lower teeth", "tongue", "another draw", "upper teeth", "skin"]


def to_srgb(c):
    c = min(1.0, max(0.0, c))
    return 255.0 * (c * 12.92 if c < 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055)


def fit(v):
    a = v * (v + 0.0245786) - 0.000090537
    b = v * (0.983729 * v + 0.4329510) + 0.238081
    return a / b


def step_lin(lin):
    c = [max(0.0, x) * EXPOSURE / 0.6 for x in lin]
    c = [sum(IN[r][k] * c[k] for k in range(3)) for r in range(3)]
    c = [fit(x) for x in c]
    c = [min(1.0, max(0.0, sum(OUT[r][k] * c[k] for k in range(3)))) for r in range(3)]
    c = [c[k] * GAIN[k] + LIFT[k] for k in range(3)]
    luma = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    c = [luma + (x - luma) * SAT for x in c]
    return [to_srgb(x) for x in c]


# the eight colours as the test lays them (linear 0 or 1), by the code the test means
FLAT = {0: (0, 0, 0), 1: (0, 0, 1), 2: (0, 1, 0), 3: (0, 1, 1), 4: (1, 0, 0), 5: (1, 0, 1), 6: (1, 1, 0), 7: (1, 1, 1)}
BACK = {q: step_lin(c) for q, c in FLAT.items()}


def way_a(c):
    return (4 if c[0] > 127 else 0) + (2 if c[1] > 127 else 0) + (1 if c[2] > 127 else 0)


def way_b(c):
    return (4 if c[0] > 200 else 0) + (2 if c[1] > 127 else 0) + (1 if c[2] > 127 else 0)


def way_c(c):
    return min(BACK, key=lambda q: sum((c[k] - BACK[q][k]) ** 2 for k in range(3)))


WAYS = (("(a) each channel cut at 127, the test's own", way_a), ("(b) R cut at 200, G and B at 127", way_b), ("(c) the nearest of the eight read-back colours", way_c))

w = BACK[7]
ok = all(abs(w[k] - (239, 219, 219)[k]) <= 3 for k in range(3))
print("THE CHECK, seen first: the sum gives flat white as %s; the test's own print reads 239, 219, 219: %s."
      % (", ".join("%.0f" % v for v in w), "CHECK HOLDS" if ok else "CHECK FAILS, the rest is not leaned on"))
print("PART 1, the eight flat colours through the step, read each way (the code the test means first):")
for q in range(8):
    c = BACK[q]
    print("  %d %s: reads back %s; %s" % (q, NAMES[q], ", ".join("%.0f" % v for v in c),
                                         "; ".join("%s %d %s" % (n[:3], f(c), "as meant" if f(c) == q else "NOT as meant") for n, f in WAYS)))
for n, f in WAYS:
    print("  %s: flat colours read as meant: %d of 8" % (n, sum(1 for q in range(8) if f(BACK[q]) == q)))
print("PART 2, c105's 70 px (y 155 and 156 of the box, x 181 to 215): does the reading name the draw on top at the px's middle?")
pat = re.compile(r"^\s+(\d+),(\d+): (\d+) (\d+) (\d+); (\d+) (\d+) (\d+); (\d+) (\d+) (\d+); (\S+)( \d+)? ")
px = []
for line in open(sys.argv[1]):
    m = pat.match(line)
    if not m:
        continue
    parts = tuple(int(m.group(k)) for k in (3, 4, 5))
    top = m.group(12)
    marks = (m.group(13) or "").strip()
    if top.startswith("teeth_lower"):
        want = 3
    elif top.startswith("head") and marks == "000":
        want = 7
    else:
        want = -1
    px.append((int(m.group(1)), int(m.group(2)), parts, want, top + (" " + marks if marks else "")))
print("  px read: %d; top as drawn the lower teeth's node at %d, the head's skin at %d, another at %d"
      % (len(px), sum(1 for p in px if p[3] == 3), sum(1 for p in px if p[3] == 7), sum(1 for p in px if p[3] == -1)))
for n, f in WAYS:
    hit = [p for p in px if f(p[2]) == p[3]]
    off = [p for p in px if f(p[2]) != p[3]]
    t = sum(1 for p in hit if p[3] == 3)
    s = sum(1 for p in hit if p[3] == 7)
    print("  %s: names the top draw at %d of %d (lower teeth %d, skin %d)" % (n, len(hit), len(px), t, s))
    if 0 < len(off) <= 12:
        print("    not named at: " + "; ".join("%d,%d (%d %d %d) called %s, top %s" % (p[0], p[1], p[2][0], p[2][1], p[2][2], NAMES[f(p[2])], NAMES[p[3]] if p[3] >= 0 else p[4]) for p in off))
print("PART 3, a px that is half one flat colour and half another (mixed before the step), read each way; 28 pairs:")
third = {n: [] for n, _ in WAYS}
for i in range(8):
    for j in range(i + 1, 8):
        mix = step_lin([(FLAT[i][k] + FLAT[j][k]) / 2 for k in range(3)])
        for n, f in WAYS:
            q = f(mix)
            if q != i and q != j:
                third[n].append("%s + %s reads %s as %s" % (NAMES[i], NAMES[j], ",".join("%.0f" % v for v in mix), NAMES[q]))
for n, _ in WAYS:
    print("  %s: half mixes called by a third name: %d of 28" % (n, len(third[n])))
    for t in third[n]:
        print("    " + t)
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
