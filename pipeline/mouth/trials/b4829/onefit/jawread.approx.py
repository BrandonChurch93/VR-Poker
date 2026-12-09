#!/usr/bin/env python3
"""jawread.py <tool dir> <unfitted head glb> [x0 x1 y0 y1 mm] ...: B4845 (2). Prints what fit_mouth_first.jaw_model reads from an UNFITTED head's skin:
the points riding the jaw, the turn at jawOpen 1, the chin's step; and the same with the skin inside a box (rest x, y in mm) left out. Reads only."""
import sys, math, numpy as np
sys.path.insert(0, sys.argv[1])
import glbio
from fit_mouth_first import kabsch
def read(P, D, keep, label):
    mag = np.linalg.norm(D, axis=1); top = np.percentile(mag[keep], 99.0); J = keep & (mag > 0.6 * top)
    R, t = kabsch(P[J], P[J] + D[J]); res = (P[J] @ R.T + t) - (P[J] + D[J])
    ang = math.degrees(math.acos(max(-1, min(1, (np.trace(R) - 1) / 2)))); C = keep & (mag > 0.85 * top) & (mag <= top)
    print('  %-34s skin read %5d; 99th centile step %.2f mm; riding %4d; turn %.2f deg; fit rms %.3f mm; chin points %3d, chin step (%.2f, %.2f, %.2f) mm' % (label, int(keep.sum()), top * 1000, int(J.sum()), ang, float(np.sqrt((res ** 2).sum(1).mean())) * 1000, int(C.sum()), *(D[C].mean(0) * 1000)))
    return J
for src in sys.argv[2:3]:
    g, b = glbio.load(src); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; P = A['POSITION']; names = d['names']
    part = np.round(A['_PART'][:, 0]).astype(int) if '_PART' in A else np.zeros(len(P), int)
    D = d['targets'][names.index('jawOpen')]; skin = part == 0
    print(src); print('  points %d, skin (part 0) %d; rest x %.1f..%.1f, y %.1f..%.1f mm' % (len(P), int(skin.sum()), *(P[:, 0].min() * 1000, P[:, 0].max() * 1000, P[:, 1].min() * 1000, P[:, 1].max() * 1000)))
    J0 = read(P, D, skin, 'all the skin (part 0)')
    if len(sys.argv) >= 7:
        x0, x1, y0, y1 = (float(v) / 1000 for v in sys.argv[3:7])
        box = (P[:, 0] >= x0) & (P[:, 0] <= x1) & (P[:, 1] >= y0) & (P[:, 1] <= y1)
        print('  box x %.1f..%.1f, y %.1f..%.1f mm: skin points in it %d, of them riding %d' % (x0 * 1000, x1 * 1000, y0 * 1000, y1 * 1000, int((box & skin).sum()), int((box & J0).sum())))
        read(P, D, skin & ~box, 'the skin outside the box')
