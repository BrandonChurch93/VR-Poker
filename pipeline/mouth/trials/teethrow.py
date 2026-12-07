#!/usr/bin/env python3
"""teethrow.py <stills dir> <tier> <view> <face> [--mid x] [--tooth px]: B2296 (3)'s row. On the part mask of the drawn
picture (the same view of the same file as the plain still, builtmouth.py's palette) the lower row's px are counted column
by column, once with the tongue in (<face>mask.png) and once with the tongue's triangles left out (<face>notongue.png,
notongue.py). The two lower middle teeth are the columns `tooth` px each side of the piece's middle line `mid` (MEASURED
on P9's tongue, which stands even about the piece's middle: x 457..621 from the front and 499..580 at the seat on
9b9243fd7; a lower middle tooth reads 30 px wide from the front at 13.3 degrees and 15 at the seat at 26.3). A tooth's
height is the median of its columns' counts. The row holds when each tooth's height with the tongue in is 0.8 or more of
its height with none; under 3 px with none the tooth gives no reading (the lip hides it, not the tongue)."""
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]; opt = {}
for k in ('--mid', '--tooth'):
    if k in a: i = a.index(k); opt[k] = float(a[i + 1]); a = a[:i] + a[i + 2:]
d, t, v, f = a[:4]; mid = opt.get('--mid', {'front': 539.0, 'seat': 539.5}[v]); w = int(opt.get('--tooth', {'front': 30, 'seat': 15}[v]))
def low(tag):
    m = np.array(Image.open(f"{d}/sal_{t}_{v}_{f}{tag}.png").convert('RGB')).astype(float)
    return np.linalg.norm(m - np.array((150, 218, 84), float), axis=2) < 14
import os
A = low('mask'); out = []; ok = True; read = False
if not os.path.exists(f"{d}/sal_{t}_{v}_{f}notongue.png"):
    hs = [float(np.median(A[:, x0:x1].sum(0))) for x0, x1 in ((int(round(mid)) - w, int(round(mid))), (int(round(mid)), int(round(mid)) + w))]
    print(f"TEETHROW {t} {v} {f}: with the tongue alone (no still with none): picture-left tooth {hs[0]:.0f} px, picture-right tooth {hs[1]:.0f} px; lower row's px {int(A.sum())}"); sys.exit(0)
B = low('notongue')
for nm, x0, x1 in (('picture-left', int(round(mid)) - w, int(round(mid))), ('picture-right', int(round(mid)), int(round(mid)) + w)):
    ha, hb = A[:, x0:x1].sum(0), B[:, x0:x1].sum(0); ma, mb = float(np.median(ha)), float(np.median(hb))
    ys = np.nonzero(B[:, x0:x1].any(1))[0]; top = int(ys.min()) if len(ys) else -1
    if mb < 3: out.append(f"{nm} tooth (x {x0}..{x1 - 1}) {ma:.0f} px with the tongue, {mb:.0f} px with none: no reading")
    else:
        read = True; r = ma / mb; ok &= r >= 0.8
        out.append(f"{nm} tooth (x {x0}..{x1 - 1}) {ma:.0f} px with the tongue, {mb:.0f} px with none (top y {top}), share {r:.2f}")
print(f"TEETHROW {t} {v} {f}: " + '; '.join(out) + f"; lower row's px {int(A.sum())} with the tongue, {int(B.sum())} with none: " + (('MET' if ok else 'NOT MET') if read else 'NO READING'))
