"""B4932 (c) bar 3: px of the lit still that differ AT ALL (any channel, any step) between two stills, by the part the trial's parts' still gives each px.
usage: anypx.py <base still.png> <trial still.png>"""
import sys, numpy as np
from PIL import Image
from collections import Counter
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
a, b = (np.array(Image.open(f).convert('RGB')).astype(int) for f in sys.argv[1:3]); M = np.array(Image.open(sys.argv[2][:-4] + '.parts.png').convert('RGB')).astype(int)
Mb = np.array(Image.open(sys.argv[1][:-4] + '.parts.png').convert('RGB')).astype(int)
d = np.abs(a - b).max(2); ys, xs = np.nonzero(d)
def part(c):
    for n, p in PAL.items():
        if max(abs(int(u) - v) for u, v in zip(c, p)) < 14: return n
    return 'mixed'
by = {}
for y, x in zip(ys, xs): by.setdefault(part(M[y, x]), []).append((y, x, d[y, x]))
print(f"{sys.argv[2].split('/')[-2]}/{sys.argv[2].split('/')[-1]} against {sys.argv[1].split('/')[-2]}: lit px differing at all {len(ys)}; the parts' stills differ in {int((np.abs(M - Mb).max(2) > 0).sum())} px")
low = np.abs(M - np.array(PAL['lower row'])).max(2) < 14
for n, v in sorted(by.items(), key=lambda kv: -len(kv[1])):
    v = np.array(v); touch = sum(1 for y, x, _ in v if low[max(0, y - 1):y + 2, max(0, x - 1):x + 2].any())
    print(f"   {n}: {len(v)} px, x {v[:, 1].min()}..{v[:, 1].max()}, y {v[:, 0].min()}..{v[:, 0].max()}, greatest step {v[:, 2].max()}, median step {int(np.median(v[:, 2]))}; of them touching a px of the lower row's paint (8 neighbours): {touch}")
