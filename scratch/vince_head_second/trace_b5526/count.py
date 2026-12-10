#!/usr/bin/env python3
"""count.py <before.png> <after.png> [label]: the first mouth's rule (rq3's: R over 180 and R over G over 1.9) in his close cell
(still px = cell px + (235, 195), cell 720 x 450) and his places (ldmeasure2.py at 2f33e012, word for word): all the cell; the left
corner (cell x under 320, off the line); the right corner (cell x 440 and over, off the line); the line under the middle lower teeth
(cell x 336..399, y 268..278); elsewhere. Before = the carried pair's still, after = the second make's. Reads two stills; draws nothing."""
import sys, numpy as np
from PIL import Image
A = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)[195:645, 235:955]; B = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(float)[195:645, 235:955]
rule = lambda x: (x[..., 0] > 180) & (x[..., 0] / np.maximum(x[..., 1], 1) > 1.9); oa, ob = rule(A), rule(B)
yy, xx = np.mgrid[0:450, 0:720]; line = (yy >= 268) & (yy <= 278) & (xx >= 336) & (xx <= 399)
d = np.abs(A - B).max(2); print(f"{sys.argv[3] if len(sys.argv) > 3 else ''}: cell px that differ at all {int((d > 0).sum())}, by more than one level {int((d > 1).sum())}, greatest {int(d.max())}")
for nm, m in (("ALL the cell", np.ones(oa.shape, bool)), ("the left corner", (xx < 320) & ~line), ("the right corner", (xx >= 440) & ~line), ("the line under the lower teeth", line), ("elsewhere", (xx >= 320) & (xx < 440) & ~line)):
    new = ob & ~oa & m; s = f"   {nm}: carried {int((oa & m).sum())} px, second make {int((ob & m).sum())} px; new by the rule {int(new.sum())}, gone {int((oa & ~ob & m).sum())}"
    ch = m & (d > 1)
    if ch.any(): s += f"; on the {int(ch.sum())} px that move by more than one level: R rises on {int((B[ch][:, 0] > A[ch][:, 0]).sum())}, falls on {int((B[ch][:, 0] < A[ch][:, 0]).sum())}; middle ({', '.join(str(int(v)) for v in np.median(A[ch], 0))}) -> ({', '.join(str(int(v)) for v in np.median(B[ch], 0))})"
    if new.any(): s += f"; the new px read middle ({', '.join(str(int(v)) for v in np.median(A[new], 0))}) -> ({', '.join(str(int(v)) for v in np.median(B[new], 0))}), R rose on {int((B[new][:, 0] > A[new][:, 0]).sum())}"
    print(s)
