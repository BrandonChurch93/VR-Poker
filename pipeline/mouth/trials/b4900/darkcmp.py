#!/usr/bin/env python3
"""darkcmp.py <view words> <lit still of file 1> <lit still of file 2>: B4900 (3), a trace, no mend. Dark px (lit red under 80 and green under 30) in the box of
the mouth's paints (the parts still's upper row, lower row, tongue, gums, hollow) grown by 12 px, in each of two stills of the same view, with the part the
parts still beside each (<name>.parts.png, flat part colours) names at that px. Printed: per still the dark px by part; then the px dark in ONE still alone,
grouped into joined pieces (8 neighbours), each piece with its box, its px, the part in each still, the lit colour in each still, and how many of the piece's
rim px (1 px around) carry the lower row's paint; and the dark pieces of 1 to 6 px that stand in BOTH stills with at least 2 rim px of the lower row."""
import sys, numpy as np
from PIL import Image
from collections import Counter
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
def part(c):
    for n, p in PAL.items():
        if max(abs(int(a) - b) for a, b in zip(c, p)) < 14: return n
    return 'mixed'
def near(m, c): return np.abs(m - np.array(c)).max(2) < 14
def pieces(mask):
    seen = np.zeros(mask.shape, bool); out = []
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; pc = []
        while st:
            a, b = st.pop(); pc.append((a, b))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    q = (a + dy, b + dx)
                    if 0 <= q[0] < mask.shape[0] and 0 <= q[1] < mask.shape[1] and mask[q] and not seen[q]: seen[q] = True; st.append(q)
        out.append(pc)
    return out
def grow(a, n=1):
    q = a.copy()
    for _ in range(n):
        p = q.copy(); p[1:] |= q[:-1]; p[:-1] |= q[1:]; p[:, 1:] |= q[:, :-1]; p[:, :-1] |= q[:, 1:]; p[1:, 1:] |= q[:-1, :-1]; p[:-1, :-1] |= q[1:, 1:]; p[1:, :-1] |= q[:-1, 1:]; p[:-1, 1:] |= q[1:, :-1]; q = p
    return q
words, f1, f2 = sys.argv[1:4]; L = [np.array(Image.open(f).convert('RGB')).astype(int) for f in (f1, f2)]; M = [np.array(Image.open(f[:-4] + '.parts.png').convert('RGB')).astype(int) for f in (f1, f2)]
mouth = np.zeros(L[0].shape[:2], bool)
for m in M:
    for n in ('upper row', 'lower row', 'tongue', 'gums'): mouth |= near(m, PAL[n])
ys, xs = np.nonzero(mouth); box = np.zeros_like(mouth); box[ys.min() - 12:ys.max() + 13, xs.min() - 12:xs.max() + 13] = True
print(f"{words}: the box x {xs.min() - 12}..{xs.max() + 12}, y {ys.min() - 12}..{ys.max() + 12}")
dark = [(l[..., 0] < 80) & (l[..., 1] < 30) & box for l in L]; low = [near(m, PAL['lower row']) for m in M]
for i in (0, 1): print(f"   file {i + 1}: dark px {int(dark[i].sum())}, by part {dict(Counter(part(M[i][y, x]) for y, x in zip(*np.nonzero(dark[i]))))}; lower row px {int(low[i].sum())}")
for i in (0, 1):
    only = dark[i] & ~dark[1 - i]; ps = pieces(only); print(f"   dark in file {i + 1} alone: {int(only.sum())} px in {len(ps)} piece(s)")
    for pc in sorted(ps, key=lambda p: -len(p)):
        a = np.array(pc); pm = np.zeros_like(only); pm[a[:, 0], a[:, 1]] = True; rim = grow(pm) & ~pm
        y, x = pc[len(pc) // 2]
        print(f"      {len(pc)} px, x {a[:, 1].min()}..{a[:, 1].max()}, y {a[:, 0].min()}..{a[:, 0].max()}: part in file 1 {dict(Counter(part(M[0][p]) for p in pc))}, in file 2 {dict(Counter(part(M[1][p]) for p in pc))}; lit at x {x}, y {y}: file 1 {tuple(int(v) for v in L[0][y, x])}, file 2 {tuple(int(v) for v in L[1][y, x])}; rim px {int(rim.sum())}, of them the lower row's {int((rim & low[i]).sum())}, the skin's {int((rim & near(M[i], PAL['skin'])).sum())}")
both = dark[0] & dark[1]; n = 0
for pc in pieces(both):
    if len(pc) > 6: continue
    a = np.array(pc); pm = np.zeros_like(both); pm[a[:, 0], a[:, 1]] = True; rim = grow(pm) & ~pm
    if (rim & low[0]).sum() < 2: continue
    n += 1; y, x = pc[0]; print(f"   dark in both, {len(pc)} px at x {a[:, 1].min()}..{a[:, 1].max()}, y {a[:, 0].min()}..{a[:, 0].max()}: part {dict(Counter(part(M[0][p]) for p in pc))}; lit file 1 {tuple(int(v) for v in L[0][y, x])}, file 2 {tuple(int(v) for v in L[1][y, x])}; rim px of the lower row {int((rim & low[0]).sum())} of {int(rim.sum())}")
print(f"   small dark pieces in both stills beside the lower row: {n}")
