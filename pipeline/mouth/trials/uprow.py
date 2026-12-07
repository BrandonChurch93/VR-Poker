#!/usr/bin/env python3
"""uprow.py <plain part mask> <no-lips part mask> <mm per px> [x0,x1] [name]: B2666 (4), where the upper row's lower edge stands against the upper lip's edge,
from two stills of the same view and tick (maskhead.py's colours; the second with the lips' skin left out by nolips.py). A column at a time where the no-lips
mask shows the upper row (red): TIP = the row's lowest px there; LIP = the upper lip's edge = the topmost px of the row that the plain mask still shows there, or, where it shows none
of the row, the foot of the run of px under the tip that are skin in the plain mask and not in the no-lips mask (the lip that stands before the row). SHOWS =
TIP less LIP in px and mm (over 0: the row hangs that far under the lip's edge; under 0: the lip's edge stands that far under the tips and the row is hidden
there). Columns where the row is hidden by another thing (his cigar) are counted apart. Also the px of the row seen in each mask."""
import sys, numpy as np
from PIL import Image
A = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); B = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); mm = float(sys.argv[3])
x0, x1 = [int(v) for v in sys.argv[4].split(',')] if len(sys.argv) > 4 else (0, A.shape[1]); name = sys.argv[5] if len(sys.argv) > 5 else sys.argv[1]
red = lambda m: np.linalg.norm(m - np.array([255., 15., 19.]), axis=2) < 30
skin = lambda m: np.linalg.norm(m - np.array([209., 190., 190.]), axis=2) < 30
rA, rB, lipwas = red(A), red(B), skin(A) & ~skin(B)
rows = []; other = 0
for x in range(x0, x1):
    ys = np.nonzero(rB[:, x])[0]
    if len(ys) < 3: continue
    top, tip = ys.min(), ys.max(); seen = np.nonzero(rA[top:tip + 1, x])[0]
    if len(seen): rows.append((x, tip - top + 1, tip - (top + seen.min()) + 1, len(seen))); continue
    if not lipwas[tip, x]: other += 1; continue          # hidden there by another thing (his cigar), not by the lip
    y = tip
    while y + 1 < A.shape[0] and lipwas[y + 1, x]: y += 1
    rows.append((x, tip - top + 1, -(y - tip + 1), 0))
R = np.array(rows, float); mid = R[np.abs(R[:, 0] - R[:, 0].mean()) < 0.3 * (R[:, 0].max() - R[:, 0].min())]
q = lambda v: f"{np.median(v) * mm:+.1f} mm ({np.percentile(v, 10) * mm:+.1f} to {np.percentile(v, 90) * mm:+.1f}; {np.median(v):+.0f} px)"
print(f"UPROW {name}: {len(R)} columns x {int(R[0, 0])}-{int(R[-1, 0])}, {mm:.3f} mm a px; the row in the no-lips mask {int(rB[:, x0:x1].sum())} px, in the plain mask {int(rA[:, x0:x1].sum())} px; the row's height by column {q(R[:, 1])}; SHOWS, whole row {q(R[:, 2])}; SHOWS, the middle six tenths {q(mid[:, 2])}; columns where the lip's edge stands at or under the tips {int((R[:, 2] <= 0).sum())}, hidden by another thing {other}; SHOWS over the row's height {np.median(R[:, 2]) / np.median(R[:, 1]):.2f}; seen px by column in the plain mask, median {np.median(R[:, 3]):.0f}")
