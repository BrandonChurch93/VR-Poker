#!/usr/bin/env python3
# count_b6873.py (B6873 (2)(b)): counts lines of the pushed print b6832/out/p/w6read.out. No page, no draw, no still read.
# RESULT_P_b6837.md holds one count made by hand: "6 of 6" pairs of a px and ANOTHER px's triangle left out alone, where the px is unchanged.
# This tool counts it: for each px's line of the print, the lines under it that say what was left out of the head's list, whether the line is
# marked (THE PX OWN), and the print's own word "differs from the plain: yes|no".
import hashlib, os, re
here = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(here, "..", "b6832", "out", "p", "w6read.out"); T = open(F, encoding="utf-8").read(); L = T.splitlines()
def say(s): print("count_b6873.py | " + s)
say(f"the print: b6832/out/p/w6read.out, sha {hashlib.sha256(T.encode()).hexdigest()[:16]}, {len(L)} lines")
PXL = re.compile(r"w6read_b6837\.py \|   PX \((\d+), (\d+)\), its part (.+?), its triangle (\w+):")
OUT = re.compile(r"w6read_b6837\.py \|     (part|triangle) (\d+) (?:alone )?left out of the head's list( \(THE PX OWN\))?: the px \((\d+), (\d+), (\d+)\), differs from the plain: (yes|no)")
cur = None; rows = []; npx = 0
for n, l in enumerate(L, 1):
    m = PXL.match(l)
    if m: cur = (int(m.group(1)), int(m.group(2)), m.group(4)); npx += 1; continue
    m = OUT.match(l)
    if m and cur is not None: rows.append((n, cur, m.group(1), int(m.group(2)), bool(m.group(3)), m.group(7)))
    elif not l.startswith("w6read_b6837.py |     "): cur = None
say(f"px lines read: {npx}; lines that say what was left out: {len(rows)}")
for kind in ("part", "triangle"):
    for own in (True, False):
        R = [x for x in rows if x[2] == kind and x[4] == own]
        say(f"a {kind} left out{' alone' if kind == 'triangle' else ''}, {'THE PX OWN' if own else 'not the px own (another px' + chr(39) + 's)'}: lines {len(R)}; the px differs from the plain: yes {sum(1 for x in R if x[5] == 'yes')}, no {sum(1 for x in R if x[5] == 'no')}")
for n, cur, kind, num, own, dif in rows:
    if kind == "triangle" and not own: say(f"  line {n}: px ({cur[0]}, {cur[1]}), whose own triangle is {cur[2]}, with triangle {num} left out alone: differs from the plain: {dif}")
R = [x for x in rows if x[2] == "triangle" and not x[4]]
say(f"THE COUNT: pairs of a px and ANOTHER px's triangle left out alone: {len(R)}; of them the px unchanged (the print's word 'no'): {sum(1 for x in R if x[5] == 'no')}")
