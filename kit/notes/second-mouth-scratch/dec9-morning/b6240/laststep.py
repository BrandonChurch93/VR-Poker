#!/usr/bin/env python3
# laststep.py: a sum on paper. It draws nothing and changes nothing. It reads one kept print (c105read.out).
# The step is the grade's quad of src/core/sampler.ts at bcbbbe7c, lines 83 to 106, with config/look.json's numbers
# at bcbbbe7c: exposure 1.0, toneCurve aces, gain 1.13, 0.93, 0.93, lift 0, saturation 1.
# use: python3 laststep.py /tmp/l99/c105read.out
import re, sys

EXPOSURE = 1.0
GAIN = (1.13, 0.93, 0.93)
LIFT = (0.0, 0.0, 0.0)
SAT = 1.0
IN = ((0.59719, 0.35458, 0.04823), (0.07600, 0.90834, 0.01566), (0.02840, 0.13383, 0.83777))
OUT = ((1.60475, -0.53108, -0.07367), (-0.10208, 1.10813, -0.00605), (-0.00327, -0.07276, 1.07602))
NAMES = ["none of his head's draws", "hollow", "gums", "lower teeth", "tongue", "another draw of his head", "upper teeth", "skin"]


def to_lin(v):
    c = v / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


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


def step(rgb255):
    return step_lin([to_lin(v) for v in rgb255])


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def code(c):
    return (4 if c[0] > 127 else 0) + (2 if c[1] > 127 else 0) + (1 if c[2] > 127 else 0)


def back(target):
    """the colour of the file (0..255, sRGB) that the step turns into target; a damped walk; returns colour and miss"""
    x = [float(v) for v in target]
    for _ in range(4000):
        y = step(x)
        d = [target[k] - y[k] for k in range(3)]
        if max(abs(v) for v in d) < 0.01:
            break
        x = [min(255.0, max(0.0, x[k] + 0.5 * d[k])) for k in range(3)]
    y = step(x)
    return x, max(abs(target[k] - y[k]) for k in range(3))


def said(c):
    return ", ".join("%.0f" % v for v in c)


print("THE STEP, as the lines at bcbbbe7c read: c times exposure / 0.6; the ACES fit (input matrix, the curve, output matrix,")
print("  cut to 0..1); times gain %s; plus lift %s; saturation %s; cut to 0..1; to sRGB." % (GAIN, LIFT, SAT))
white = step((255, 255, 255))
ok = all(abs(white[k] - (239, 219, 219)[k]) <= 3 for k in range(3))
print("THE CHECK, seen first: the sum gives flat white as %s; the test's own print reads 239, 219, 219; within 3 on each channel: %s."
      % (said(white), "CHECK HOLDS" if ok else "CHECK FAILS, the rest is not leaned on"))
print("PART 1, the seven flat colours of the parts' picture through the step, and the code the test's cut at 127 gives each:")
flats = [("skin, white", (255, 255, 255), 7), ("tongue, red", (255, 0, 0), 4), ("gums, green", (0, 255, 0), 2), ("hollow, blue", (0, 0, 255), 1),
         ("part 1 of the head and the upper teeth's node, yellow", (255, 255, 0), 6), ("the lower teeth's node and the head's other parts, cyan", (0, 255, 255), 3),
         ("any other draw, magenta", (255, 0, 255), 5)]
wrong = 0
for name, c, want in flats:
    y = step(c)
    q = code(y)
    if q != want:
        wrong += 1
    print("  %s: reads back %s; code %d (%s); the test means code %d (%s): %s" % (name, said(y), q, NAMES[q], want, NAMES[want], "as meant" if q == want else "NOT as meant"))
print("  flat colours whose code is not the one the test means: %d of 7" % wrong)
cy = step((0, 255, 255))
print("  cyan against the page: the sum %s; c105 printed 162, 220, 219 over the lower teeth's node; apart by %s"
      % (said(cy), said([abs(cy[k] - (162, 220, 219)[k]) for k in range(3)])))
print("PART 2, a grey of the file through the step (Lum before, Lum after, the lift):")
for g in range(100, 251, 10):
    y = step((g, g, g))
    print("  %d: %.1f (%s), lift %+.1f" % (g, lum(y), said(y), lum(y) - g))
print("PART 3, c105's own px walked back through the step (the colour of the file that the step would turn into the drawn paint):")
skin, teeth = [], []
pat = re.compile(r"^\s+(\d+),(\d+): (\d+) (\d+) (\d+); (\d+) (\d+) (\d+); (\d+) (\d+) (\d+); (\S+)( \d+)? ")
for line in open(sys.argv[1]):
    m = pat.match(line)
    if not m:
        continue
    parts = tuple(int(m.group(k)) for k in (3, 4, 5))
    paint = tuple(int(m.group(k)) for k in (9, 10, 11))
    top = m.group(12)
    if top.startswith("teeth_lower") and parts[0] <= 163:
        teeth.append(paint)
    elif top.startswith("head") and all(abs(parts[k] - (239, 219, 219)[k]) <= 2 for k in range(3)):
        skin.append(paint)
for name, px in (("the lip's skin (top as drawn the head's skin, the parts' picture flat white)", skin), ("the lower teeth's node (the parts' picture's R at 163 or under)", teeth)):
    if not px:
        print("  %s: 0 px read" % name)
        continue
    befores, afters, worst = [], [], 0.0
    for p in px:
        x, miss = back(p)
        worst = max(worst, miss)
        befores.append(lum(x))
        afters.append(lum(p))
    n = len(px)
    mb, ma = sum(befores) / n, sum(afters) / n
    lifts = [afters[k] - befores[k] for k in range(n)]
    print("  %s: %d px; the drawn paint's Lum mean %.1f (%.1f to %.1f); walked back, the file's Lum mean %.1f (%.1f to %.1f); the step's lift mean %+.1f (%+.1f to %+.1f); the walk's worst miss %.2f of 255"
          % (name, n, ma, min(afters), max(afters), mb, min(befores), max(befores), ma - mb, min(lifts), max(lifts), worst))
print("  set against: rows155 printed the file's paint 11.9 to 13.3 UNDER the drawn paint on the lip (rows y 158 to 162 of the box);")
print("  rows155b printed the file's paint over the lower teeth's node as 244.9 (y 150 to 154) and 241.5 (y 155) where the draw gave 217.0.")
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
