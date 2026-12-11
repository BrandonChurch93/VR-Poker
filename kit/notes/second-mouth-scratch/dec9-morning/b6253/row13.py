#!/usr/bin/env python3
# row13.py: a read at rest of film row 13 (the corners' dark share) from kept logs. Makes nothing, draws nothing, changes no file.
# use: row13.py <log> [<log> ...]
import re, sys

for path in sys.argv[1:]:
    txt = open(path).read()
    m = re.search(r"\[mouthpage\] film corners on the trial head.*", txt)
    print("LOG %s" % path)
    if not m:
        print("  no corners line in this log")
        continue
    line = m.group(0)
    q = re.search(r"stands on x (\d+) to (\d+), (\d+) px .*? outward of its ends (\d+) and (\d+) px of a mouth of (\d+) px: ([\d.]+) and ([\d.]+) \(bars ([\d.]+) and ([\d.]+), each within ([\d.]+);.*?the row ([\d.]+) of the mouth \(the copy .*?: ([\d.]+), within ([\d.]+)\)", line)
    if not q:
        print("  the line does not parse")
        continue
    x0, x1, row, gl, gr, mouth = (int(q.group(k)) for k in range(1, 7))
    sl, sr, bl, br, tol, rs, rb, rtol = (float(q.group(k)) for k in range(7, 15))
    print("  the line: row x %d to %d, %d px; dark gaps %d and %d px; mouth %d px; shares %.3f and %.3f; row %.3f" % (x0, x1, row, gl, gr, mouth, sl, sr, rs))
    print("  CHECK the sum: %d + %d + %d = %d against the mouth's %d: %s" % (gl, row, gr, gl + row + gr, mouth, "HOLDS" if gl + row + gr == mouth else "FAILS"))
    for name, g, s, b in (("the picture's left", gl, sl, bl), ("the picture's right", gr, sr, br)):
        lo, hi = (b - tol) * mouth, (b + tol) * mouth
        state = "in" if b - tol <= s <= b + tol else "OUT"
        print("  %s: %d px, share %.3f; the bar %.3f within %.2f takes %.1f to %.1f px of this mouth: %s%s"
              % (name, g, s, b, tol, lo, hi, state, "" if state == "in" else ", %.1f px %s" % ((lo - g) if g < lo else (g - hi), "short" if g < lo else "over")))
    lo, hi = (rb - rtol) * mouth, (rb + rtol) * mouth
    state = "in" if rb - rtol <= rs <= rb + rtol else "OUT"
    print("  the row: %d px, share %.3f; the bar %.3f within %.2f takes %.1f to %.1f px of this mouth: %s%s"
          % (row, rs, rb, rtol, lo, hi, state, "" if state == "in" else ", %.1f px %s" % ((lo - row) if row < lo else (row - hi), "short" if row < lo else "over")))
    g = re.search(r"the gaps by the dark cut, left and right: (.*?); the copy (.*)$", line)
    if g:
        print("  no bar, the gaps by the dark cut: %s; the copy %s" % (g.group(1), g.group(2)[:80]))
    n = sum(1 for l in txt.split('\n') if 'SCRATCH' in l and re.search(r"corner", l) and 'mouthpage' in l)
    print("  kept SCRATCH lines of the teeth page that name a corner: %d" % n)
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
