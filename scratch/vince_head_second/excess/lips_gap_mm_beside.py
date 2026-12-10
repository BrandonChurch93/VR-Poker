#!/usr/bin/env python3
"""lips_gap_mm_beside.py  a sum beside lips_gap_mm.py's print: film's dark run in mm by seat column against the seat still's luma by column
as line12_r2_columns.print.txt has it (its six blocks of x 637..647 in the print's order: film y 365, 366, 367; rough y 364, 365, 366).
It was FIRST RUN from the command line at 10:56 AM MT, Dec 10, before it stood on scratch; said to the lead in Report 211. It reads two
prints and nothing else."""
import re, numpy as np
lum = {}; sec = 0
for l in open("/tmp/vh/why/line12_r2_columns.print.txt"):
    m = re.match(r"\s+x (\d+) \| still luma\s+([\d.]+)", l)
    if m:
        x = int(m.group(1))
        if x == 637: sec += 1
        lum.setdefault(sec, {})[x] = float(m.group(2))
gap = {}; t = None
for l in open("/tmp/vh/band/lips_gap_mm.out"):
    if l.startswith("== "): t = l.split()[1]
    m = re.match(r"\s+x (\d+) \| \d+ \((\d+)\) \|\s+([\d.nan]+) px,\s+([\d.nan]+) mm", l)
    if m: gap.setdefault(t, {})[int(m.group(1))] = (int(m.group(2)), float(m.group(4)))
for s in sorted(lum): print("line12_r2_columns.print.txt, block %d of x 637..647, still luma: %s" % (s, " ".join("%.1f" % lum[s][x] for x in sorted(lum[s]))))
xs = list(range(637, 648)); g = np.array([gap["film"][x][1] for x in xs])
for s in sorted(lum):
    L = np.array([lum[s][x] for x in xs]); print("film's dark run in mm, x 637..647: %s | against block %d's still luma: r = %+.2f" % (" ".join("%.2f" % v for v in g), s, np.corrcoef(g, L)[0, 1]))
