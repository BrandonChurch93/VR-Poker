#!/usr/bin/env python3
"""plum.py <stills dir> <tier> <view> <face> [--man sal]: every part of the piece by the part mask (builtmouth.py's palette) on the plain still of the same view:
px, mean lum (0.299 r + 0.587 g + 0.114 b), 90th percentile, px over lum 120 (a white block reads as that), and the mean rgb. Only px at most 220 px in x and
90 px in y from the middle (the median) of the piece's own px are read."""
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]; man = 'sal'
if '--man' in a: i = a.index('--man'); man = a[i + 1]; del a[i:i + 2]
d, t, v, f = a[:4]
p = np.array(Image.open(f'{d}/{man}_{t}_{v}_{f}plain.png').convert('RGB')).astype(float); m = np.array(Image.open(f'{d}/{man}_{t}_{v}_{f}mask.png').convert('RGB')).astype(float)
lum = p @ np.array([0.299, 0.587, 0.114])
pal = {'upper': (250, 10, 18), 'lower': (150, 218, 84), 'tongue': (243, 220, 98), 'gum': (255, 39, 221), 'hollow': (239, 219, 219)}
sel = {k: np.linalg.norm(m - np.array(c, float), axis=2) < 14 for k, c in pal.items()}
anyp = sel['upper'] | sel['lower'] | sel['tongue'] | sel['gum']
if not anyp.sum(): print(d.split('/')[-1], t, v, f, 'no px of the piece'); sys.exit()
ys, xs = np.nonzero(anyp); cx, cy = np.median(xs), np.median(ys); Y, X = np.mgrid[:lum.shape[0], :lum.shape[1]]; box = (abs(X - cx) <= 220) & (abs(Y - cy) <= 90)
out = [f'{d.split("/")[-1]} {t} {v} {f}:']
for k, s in sel.items():
    s = s & box
    if not s.sum(): out.append(f'{k} 0 px'); continue
    l = lum[s]; c = p[s].mean(0)
    out.append(f'{k} {int(s.sum())} px lum {l.mean():.1f} p90 {np.percentile(l, 90):.1f} over120 {int((l > 120).sum())} rgb {c[0]:.0f},{c[1]:.0f},{c[2]:.0f}')
print(' | '.join(out))
