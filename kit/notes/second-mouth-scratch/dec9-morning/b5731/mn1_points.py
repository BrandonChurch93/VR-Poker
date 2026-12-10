#!/usr/bin/env python3
"""mn1_points.py: B5731 (2), a read with no build, for the words of the trial mn1. On the base fit's piece (/tmp/s104/mouth/built/piece.<tier>.npz, piece mm,
x his left, y up, origin the middle of the upper front teeth's biting edge) the points of part 1 (the upper row) within REACH piece mm of the midline whose
height stands under the notch's line: line(x) = edge + DEPTH * (1 - |x| / REACH), edge = the least y of that crown's lower ring (0.15 at his left, 0.08 at
his right). Printed: index, x, y, the line there, the rise, in piece mm and in head-file mm (height x 1.75, width x 1.25). Nothing is written."""
import numpy as np
DEPTH, REACH = 1.17, 1.6
for t in ('film', 'rough'):
    z = np.load(f'/tmp/s104/mouth/built/piece.{t}.npz'); v = z['v']; p = z['part']
    m = (p == 1) & (np.abs(v[:, 0]) < REACH) & (v[:, 2] > -8) & (v[:, 1] < 3)
    print(f"{t}: {int((p == 1).sum())} points in part 1; {int(m.sum())} within {REACH} piece mm ({REACH * 1.25:.2f} mm head file) of the midline under y 3")
    tot = 0
    for i in sorted(np.nonzero(m)[0], key=lambda i: v[i, 0]):
        x, y = float(v[i, 0]), float(v[i, 1]); edge = 0.15 if x > 0 else 0.08; ln = edge + DEPTH * (1 - abs(x) / REACH); rise = max(0.0, ln - y); tot += rise > 0
        print(f"  {i:4d} x {x:+.2f} ({x * 1.25:+.2f}) y {y:.2f} line {ln:.2f} rise {rise:.2f} piece = {rise * 1.75:.2f} mm head file{'' if rise > 0 else '  (stands over the line: not moved)'}")
    print(f"  {tot} points would rise")
