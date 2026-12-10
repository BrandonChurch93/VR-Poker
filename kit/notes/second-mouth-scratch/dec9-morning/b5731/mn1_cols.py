#!/usr/bin/env python3
"""mn1_cols.py <base laugh close> <trial laugh close> <base spoken close> <trial spoken close>   (B5745: every column's px today and on the trial)
Prints, with the reader of mn1_bars.py itself (its lines up to the bars are run as they stand, so the teeth, the opening, lip(c), low(c) and show are the same):
laugh close, every column of the upper teeth piece from mid - 0.14 W to mid + 0.14 W: x, k, lip y, low y, show px on the base and on the trial;
spoken close, every column of the upper teeth piece: x, show px on the base and on the trial. No bar is read here."""
import sys, os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mn1_bars.py')).read(); exec(src[:src.index("A = sys.argv[1:]")])
A = sys.argv[1:]; bl, tl, bs, ts = (read(A[0], CLOSE), read(A[1], CLOSE), read(A[2], CLOSE), read(A[3], CLOSE))
print(f"LAUGH CLOSE (cut 642,443 to 962,661). base W {bl['W']} mid x {bl['mid']}; trial W {tl['W']} mid x {tl['mid']}")
print("    x      k   base lip low show | trial lip low show | show's change")
for c in range(bl['mid'] - int(0.14 * bl['W']), bl['mid'] + int(0.14 * bl['W']) + 1):
    b = (bl['lip'][c], bl['low'][c], show(bl, c)) if c in bl['low'] else None; t = (tl['lip'][c], tl['low'][c], show(tl, c)) if c in tl['low'] else None
    print(f"  {c:3d} {(c - bl['mid']) / bl['W']:+.3f}   " + (f"{b[0]:8d} {b[1]:3d} {b[2]:4d}" if b else "       -   -    -") + " | " + (f"{t[0]:9d} {t[1]:3d} {t[2]:4d}" if t else "        -   -    -") + " | " + (f"{t[2] - b[2]:+d}" if b and t else "-"))
print(f"SPOKEN CLOSE (the same cut). base W {bs['W']} mid x {bs['mid']}, upper teeth x {bs['x'][0]}-{bs['x'][1]}; trial W {ts['W']} mid x {ts['mid']}, upper teeth x {ts['x'][0]}-{ts['x'][1]}")
print("  x: base show / trial show, every column")
cs = sorted(set(bs['low']) | set(ts['low'])); line = []
for c in cs:
    line.append(f"{c}: {show(bs, c) if c in bs['low'] else '-'}/{show(ts, c) if c in ts['low'] else '-'}")
    if len(line) == 10: print("  " + "  ".join(line)); line = []
if line: print("  " + "  ".join(line))
low3 = lambda r: [c for c in sorted(r['low']) if show(r, c) < 3]; print(f"columns under 3 px: base {low3(bs)}, trial {low3(ts)}")
